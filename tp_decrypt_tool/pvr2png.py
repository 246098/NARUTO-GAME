# -*- coding: utf-8 -*-
"""
把解密出的 Cocos2d-x PVR 容器转成 PNG

容器结构:
  +0x00 uint32 dataOffset   像素数据偏移 (实测恒为 52)
  +0x04 uint32 width
  +0x08 uint32 height
  +0x0c uint32 mipmapCount  (实测恒为 0)
  +0x10 uint32 formatFlags  (实测恒为 0x8010 = alpha + 像素格式 0x10)
  +0x14 uint32 dataLength   = width*height*2  -> 16bpp
  +0x2c char[4] "PVR!"
  +dataOffset  裸像素数据

实测全部 1911 个文件均为 16bpp 未压缩, 0x8010 对应 RGBA4444。
"""
import struct
import sys
import os
import numpy as np
from PIL import Image


def parse(buf):
    if len(buf) < 0x34:
        return None, 'too short'
    if buf[0x2c:0x30] != b'PVR!':
        return None, 'no PVR! magic'
    off, w, h, mips, flags, dlen = struct.unpack_from('<6I', buf, 0)
    if w == 0 or h == 0:
        return None, 'zero dim'
    if off + dlen > len(buf):
        return None, 'data truncated'
    return dict(off=off, w=w, h=h, flags=flags, dlen=dlen), None


def rgba4444_to_rgba(data, w, h):
    a = np.frombuffer(data, dtype='<u2', count=w * h)
    a = a.reshape(h, w)
    r = ((a >> 12) & 0xF).astype(np.uint8)
    g = ((a >> 8) & 0xF).astype(np.uint8)
    b = ((a >> 4) & 0xF).astype(np.uint8)
    al = (a & 0xF).astype(np.uint8)
    out = np.zeros((h, w, 4), dtype=np.uint8)
    for i, c in enumerate((r, g, b, al)):
        out[..., i] = (c * 17)  # 0..15 -> 0..255
    return out


def rgb565_to_rgba(data, w, h):
    a = np.frombuffer(data, dtype='<u2', count=w * h).reshape(h, w)
    out = np.zeros((h, w, 4), dtype=np.uint8)
    r = ((a >> 11) & 0x1F).astype(np.uint8)
    g = ((a >> 5) & 0x3F).astype(np.uint8)
    b = (a & 0x1F).astype(np.uint8)
    out[..., 0] = (r << 3) | (r >> 2)
    out[..., 1] = (g << 2) | (g >> 4)
    out[..., 2] = (b << 3) | (b >> 2)
    out[..., 3] = 255
    return out


def main():
    src, dst = sys.argv[1], sys.argv[2]
    mode = sys.argv[3] if len(sys.argv) > 3 else 'rgba4444'
    conv = rgba4444_to_rgba if mode == 'rgba4444' else rgb565_to_rgba
    os.makedirs(dst, exist_ok=True)
    n = ok = skip = 0
    for root, _, files in os.walk(src):
        for fn in files:
            if not fn.lower().endswith('.pvr'):
                continue
            n += 1
            p = os.path.join(root, fn)
            buf = open(p, 'rb').read()
            info, err = parse(buf)
            if err:
                print('SKIP', fn, err)
                skip += 1
                continue
            pix = buf[info['off']:info['off'] + info['dlen']]
            need = info['w'] * info['h'] * 2
            if len(pix) < need:
                pix = pix + b'\x00' * (need - len(pix))
            arr = conv(pix, info['w'], info['h'])
            rel = os.path.relpath(p, src)
            outp = os.path.join(dst, rel[:-4] + '.png')
            os.makedirs(os.path.dirname(outp), exist_ok=True)
            Image.fromarray(arr, 'RGBA').save(outp)
            ok += 1
    print('total %d, converted %d, skipped %d -> %s' % (n, ok, skip, dst))


if __name__ == '__main__':
    main()
