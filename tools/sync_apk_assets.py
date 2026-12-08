#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
把 APK 里的原版资源同步成一个可用的素材库（不塞进 public/，避免撑爆小游戏包）

用法:
    python tools/sync_apk_assets.py report
    python tools/sync_apk_assets.py sync

数据来源:
    APK_DIR   = D:/tmp/hydr/x/assets      APK 解包目录
    PNG_DIR   = D:/tmp/hydr/out_png       已解密的图集页 (来自 tp_decrypt_tool)

产物:
    asset-library/
        sprite/<分类>/<帧名>.png    切好并还原到原始尺寸的单图（可直接用）
        atlas/<分类>/<页名>.png     原始图集页（便于重新切分）
        audio/                      音频
        font/                       位图字体 (.fnt + png)
        source/                     脚本/UI/配置（仅供还原参考）
        MANIFEST.json               完整索引
"""
import json
import os
import re
import shutil
import sys
import xml.etree.ElementTree as ET

from PIL import Image

APK_DIR = r'D:/tmp/hydr/x/assets'
PNG_DIR = r'D:/tmp/hydr/out_png'
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'asset-library')

AUDIO_EXT = {'.mp3', '.wav', '.aif', '.ogg', '.m4a'}
FONT_EXT = {'.fnt'}
SOURCE_EXT = {'.lua', '.ccbi', '.json', '.dat', '.bin', '.xml', '.tmx',
              '.properties', '.lsln', '.luaproj', '.ccb', '.xib', '.txt',
              '.css', '.html', '.template', '.plugin', '.filter', '.gzip',
              '.ver', '.alr', '.db'}
SKIP_DIR = {'__MACOSX', 'so', '360sdk_res', 'Sonnenblume'}


def num_list(s):
    return [int(x) for x in re.findall(r'-?\d+', s or '')]


def safe(name):
    name = name.replace('\\', '/').strip().strip('.')
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', '_', name)
    name = re.sub(r'\s+', '_', name)
    return name or '_unnamed'


def parse_plist(path):
    """返回 (textureBase, frames, metaSize)"""
    root = ET.parse(path).getroot()
    d = root.find('dict')
    frames = []
    tex = None
    msize = None
    for i, e in enumerate(d):
        if e.tag != 'key':
            continue
        if e.text == 'frames':
            fd = d[i + 1]
            for j in range(0, len(fd), 2):
                name = fd[j].text
                props = fd[j + 1]
                kv = {}
                for k in range(0, len(props), 2):
                    val = props[k + 1]
                    # 注意: <true/> 与 <false/> 都是空元素, text 均为 None,
                    # 必须靠 tag 区分, 不能用 .text
                    kv[props[k].text] = val.tag if val.tag in ('true', 'false') else val.text
                fr = num_list(kv.get('frame'))
                ss = num_list(kv.get('sourceSize'))
                sr = num_list(kv.get('sourceColorRect'))
                if len(fr) != 4:
                    continue
                if len(ss) != 2:
                    ss = [fr[2], fr[3]]
                if len(sr) != 4:
                    sr = [0, 0, fr[2], fr[3]]
                frames.append(dict(name=name, frame=fr, src_size=ss,
                                   src_rect=sr, rotated=(kv.get('rotated') == 'true')))
        elif e.text == 'metadata':
            md = d[i + 1]
            for k in range(0, len(md), 2):
                key = md[k].text
                if key == 'textureFileName':
                    tex = md[k + 1].text
                elif key == 'size':
                    msize = num_list(md[k + 1].text)
    if tex:
        tex = re.sub(r'\.(pvr\.ccz|ccz)$', '', tex)
        tex = os.path.splitext(tex)[0]
    return tex, frames, (tuple(msize) if msize and len(msize) == 2 else None)


def resolve_atlas(cat, tex, plist_dir=None):
    """按 plist 同级目录 -> 分类根目录 -> 递归 的顺序找图集页"""
    if not tex:
        return None
    bases = []
    if plist_dir:
        bases.append(os.path.dirname(plist_dir))
    bases.append(os.path.join(APK_DIR, cat))
    for base in bases:
        for sub in (PNG_DIR, APK_DIR):
            rel = os.path.relpath(base, APK_DIR)
            cand = os.path.join(sub, rel, tex + '.png')
            if os.path.isfile(cand):
                return cand
    # 兜底: 递归查找
    for sub in (PNG_DIR, APK_DIR):
        root = os.path.join(sub, cat)
        for r, _, fs in os.walk(root):
            if tex + '.png' in fs:
                return os.path.join(r, tex + '.png')
    return None


def scan():
    """扫描 APK 目录，返回结构化清单"""
    inv = {}
    for cat in sorted(os.listdir(APK_DIR)):
        cdir = os.path.join(APK_DIR, cat)
        if not os.path.isdir(cdir):
            continue
        entry = dict(cat=cat, plists=[], plain_png=[], audio=[], font=[], source=[],
                     atlas_pages=0, frames=0, rotated=0, missing_atlas=[])
        for root, dirs, files in os.walk(cdir):
            for fn in files:
                p = os.path.join(root, fn)
                rel = os.path.relpath(p, cdir)
                low = fn.lower()
                ext = os.path.splitext(low)[1]
                if low.endswith('.pvr.ccz') or low.endswith('.ccz'):
                    entry['atlas_pages'] += 1
                elif ext == '.plist':
                    entry['plists'].append(rel)
                elif ext == '.png':
                    entry['plain_png'].append(rel)
                elif ext in AUDIO_EXT:
                    entry['audio'].append(rel)
                elif ext in FONT_EXT:
                    entry['font'].append(rel)
                elif ext in SOURCE_EXT:
                    entry['source'].append(rel)
        inv[cat] = entry
    return inv


def do_report(inv):
    print('%-14s %8s %8s %8s %8s %8s' % ('分类', '图集页', 'plist', '帧数', '明文png', '音频'))
    print('-' * 62)
    tf = 0
    for cat, e in inv.items():
        n = len(e['plists'])
        print('%-14s %8d %8d %8s %8d %8d'
              % (cat, e['atlas_pages'], n, '-', len(e['plain_png']), len(e['audio'])))
        tf += n
    print('-' * 62)
    print('plist 总数 %d，明文 png %d，音频 %d'
          % (tf, sum(len(e['plain_png']) for e in inv.values()),
             sum(len(e['audio']) for e in inv.values())))


def do_sync():
    inv = scan()
    if os.path.isdir(OUT_DIR):
        shutil.rmtree(OUT_DIR)
    for sub in ('sprite', 'atlas', 'audio', 'font', 'source'):
        os.makedirs(os.path.join(OUT_DIR, sub), exist_ok=True)

    manifest = {'source_apk': 'hydr-1208-month-card-days.apk', 'categories': {}}
    stats = dict(sprites=0, atlases=0, audio=0, font=0, source=0, frames=0,
                 rotated=0, missing=0, fail=0, blank=0, transposed=0)

    for cat, e in inv.items():
        if cat in SKIP_DIR:
            continue
        spr_dir = os.path.join(OUT_DIR, 'sprite', cat)
        atl_dir = os.path.join(OUT_DIR, 'atlas', cat)
        cman = dict(plists=len(e['plists']), frames=0, sprites=0, atlas_pages=0,
                    missing_atlas=[], rotated=0, transposed=0, overflow=0,
                    blank_pages=0)

        # 1) 按 plist 切帧
        for pl in e['plists']:
            pl_path = os.path.join(APK_DIR, cat, pl)
            try:
                tex, frames, msize = parse_plist(pl_path)
            except Exception as ex:
                print('  plist 解析失败', cat, pl, ex)
                stats['fail'] += 1
                continue
            cman['frames'] += len(frames)
            stats['frames'] += len(frames)
            if not frames:
                continue
            atlas_path = resolve_atlas(cat, tex, pl_path)
            if not atlas_path:
                cman['missing_atlas'].append(tex)
                stats['missing'] += 1
                continue

            # 记录图集页
            ap_dst = os.path.join(atl_dir, safe(os.path.basename(atlas_path)))
            if not os.path.exists(ap_dst):
                os.makedirs(atl_dir, exist_ok=True)
                shutil.copy2(atlas_path, ap_dst)
                cman['atlas_pages'] += 1
                stats['atlases'] += 1

            im = Image.open(atlas_path).convert('RGBA')
            if im.getbbox() is None:
                # 源图集页整页透明, 无法还原
                cman['blank_pages'] = cman.get('blank_pages', 0) + 1
                stats['blank'] += 1
                continue

            pw, ph = im.size
            # 转置页: 图集在 PVR 里被整体旋转了 90 度存储
            transposed = bool(msize) and (pw, ph) == (msize[1], msize[0]) and (pw, ph) != (msize[0], msize[1])
            if transposed:
                im = im.transpose(Image.ROTATE_90)
                cman['transposed'] = cman.get('transposed', 0) + 1
                stats['transposed'] += 1
            AW, AH = im.size
            os.makedirs(spr_dir, exist_ok=True)

            for fr in frames:
                x, y, w, h = fr['frame']
                rot = fr['rotated']
                # 旋转帧在逻辑空间里宽高互换
                reg_w, reg_h = (h, w) if rot else (w, h)
                if x + reg_w > AW or y + reg_h > AH:
                    stats['fail'] += 1
                    cman['overflow'] = cman.get('overflow', 0) + 1
                    continue
                piece = im.crop((x, y, x + reg_w, y + reg_h))
                if rot and not transposed:
                    # 普通页里的旋转帧: 内容被转了 90 度, 转回来(逆时针)
                    piece = piece.transpose(Image.ROTATE_90)
                    if piece.size != (w, h):
                        piece = piece.resize((w, h), Image.NEAREST)
                    cman['rotated'] += 1
                    stats['rotated'] += 1
                elif rot and transposed:
                    cman['rotated'] += 1
                    stats['rotated'] += 1

                SW, SH = fr['src_size']
                sx, sy, _, _ = fr['src_rect']
                canvas = Image.new('RGBA', (SW, SH), (0, 0, 0, 0))
                canvas.paste(piece, (sx, sy))

                out_name = safe(fr['name']) + '.png'
                outp = os.path.join(spr_dir, out_name)
                k = 2
                while os.path.exists(outp):
                    outp = os.path.join(spr_dir, '%s_%d.png' % (safe(fr['name']), k))
                    k += 1
                canvas.save(outp)
                cman['sprites'] += 1
                stats['sprites'] += 1

        # 2) 没有 plist 覆盖的明文 png 直接拷
        covered = set()
        for pl in e['plists']:
            try:
                tex, _, _ = parse_plist(os.path.join(APK_DIR, cat, pl))
                if tex:
                    covered.add(tex + '.png')
            except Exception:
                pass
        for png in e['plain_png']:
            if png in covered:
                continue
            src = os.path.join(APK_DIR, cat, png)
            dst = os.path.join(spr_dir, safe(os.path.basename(png)))
            os.makedirs(spr_dir, exist_ok=True)
            if not os.path.exists(dst):
                shutil.copy2(src, dst)
                cman['sprites'] += 1
                stats['sprites'] += 1

        # 3) 音频 / 字体 / 源码
        for rel in e['audio']:
            dst = os.path.join(OUT_DIR, 'audio', safe(os.path.basename(rel)))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if not os.path.exists(dst):
                shutil.copy2(os.path.join(APK_DIR, cat, rel), dst)
                stats['audio'] += 1
        for rel in e['font']:
            d = os.path.join(OUT_DIR, 'font', cat)
            os.makedirs(d, exist_ok=True)
            shutil.copy2(os.path.join(APK_DIR, cat, rel), os.path.join(d, safe(os.path.basename(rel))))
            stats['font'] += 1
        for rel in e['source']:
            d = os.path.join(OUT_DIR, 'source', cat)
            os.makedirs(d, exist_ok=True)
            dst = os.path.join(d, rel.replace('\\', '/'))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if not os.path.exists(dst):
                shutil.copy2(os.path.join(APK_DIR, cat, rel), dst)
                stats['source'] += 1

        manifest['categories'][cat] = cman
        print('  %-14s 帧=%-5d 单图=%-5d 图集页=%-4d 缺图集=%d'
              % (cat, cman['frames'], cman['sprites'], cman['atlas_pages'],
                 len(cman['missing_atlas'])))

    manifest['stats'] = stats
    with open(os.path.join(OUT_DIR, 'MANIFEST.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print()
    print('=== 同步完成 ===')
    for k, v in stats.items():
        print('  %-10s %s' % (k, v))
    print('  输出目录   ', OUT_DIR)
    return stats


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'report'
    if cmd == 'report':
        do_report(scan())
    else:
        do_sync()
