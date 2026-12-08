# -*- coding: utf-8 -*-
"""
批量解密 Cocos2d-x TexturePacker 加密资源 (pvr.ccz / CCZp)

密钥从 libgame.so 的静态初始化函数中提取:
    0x261bac..0x261bb4 -> ccSetPvrEncryptionKey(k0,k1,k2,k3)
    k0=0xF013C6EF  k1=0x5CA560CE  k2=0x01471215  k3=0xCA9BADA1

算法: XXTEA 变体密钥扩展 (6 轮) -> 前 512 word 全量异或, 之后每 64 word 抽稀异或
验证: 解密后前 128 word 的异或 == header.reserved (大端)
"""
import struct
import sys
import os
import zlib

M = 0xFFFFFFFF
DELTA = 0x9E3779B9
ENCLEN = 1024
SECURELEN = 512
DISTANCE = 64
CSLEN = 128
SUM_LIMIT = (DELTA * 6) & M

KEY_PARTS = [0xF013C6EF, 0x5CA560CE, 0x01471215, 0xCA9BADA1]


def build_key(kp):
    key = [0] * ENCLEN
    z = key[ENCLEN - 1]
    s = 0
    while True:
        s = (s + DELTA) & M
        e = (s >> 2) & 3
        for p in range(0, ENCLEN - 1):
            y = key[p + 1]
            B = ((kp[(p & 3) ^ e] ^ z) + (y ^ s)) & M
            A = (((y >> 3) ^ ((z << 4) & M)) + ((z >> 5) ^ ((y << 2) & M))) & M
            z = key[p] = (key[p] + (A ^ B)) & M
        y = key[0]
        B = ((kp[(ENCLEN - 1 & 3) ^ e] ^ z) + (y ^ s)) & M
        A = (((y >> 3) ^ ((z << 4) & M)) + ((z >> 5) ^ ((y << 2) & M))) & M
        z = key[ENCLEN - 1] = (key[ENCLEN - 1] + (A ^ B)) & M
        if s == SUM_LIMIT:
            break
    return key


KEY = None


def get_key():
    global KEY
    if KEY is None:
        KEY = build_key(KEY_PARTS)
    return KEY


def decrypt_ccz(buf):
    """返回 (pvr_bytes, info) 或 (None, err)"""
    if len(buf) < 16:
        return None, 'too short'
    if buf[:4] != b'CCZp':
        return None, 'not encrypted (sig=%r)' % buf[:4]

    reserved = struct.unpack_from('>I', buf, 8)[0]
    n = (len(buf) - 12) // 4
    if n == 0:
        return None, 'empty payload'
    words = list(struct.unpack_from('<%dI' % n, buf, 12))
    # 尾部不足 4 字节的余数原样保留, 否则 zlib 流会被截断
    tail = buf[12 + n * 4:]

    key = get_key()
    b = 0
    for i in range(0, min(n, SECURELEN)):
        words[i] ^= key[b]
        b = (b + 1) % ENCLEN
    i = SECURELEN
    while i < n:
        words[i] ^= key[b]
        b = (b + 1) % ENCLEN
        i += DISTANCE

    cs = 0
    for i in range(min(n, CSLEN)):
        cs ^= words[i]
    cs_ok = (cs == reserved)

    dec = struct.pack('<%dI' % n, *words) + tail
    decl_len = struct.unpack_from('>I', dec, 0)[0]
    try:
        raw = zlib.decompress(dec[4:])
    except Exception as ex:
        return None, 'zlib fail: %s (checksum %s)' % (ex, 'ok' if cs_ok else 'BAD')

    return raw, dict(cs_ok=cs_ok, decl_len=decl_len, actual=len(raw))


def main():
    src = sys.argv[1]
    dst = sys.argv[2] if len(sys.argv) > 2 else src + '_dec'
    if not os.path.isdir(src):
        print('not a dir:', src)
        return

    total = ok = skipped = failed = 0
    for root, dirs, files in os.walk(src):
        for fn in files:
            if not fn.lower().endswith('.ccz'):
                continue
            total += 1
            p = os.path.join(root, fn)
            rel = os.path.relpath(p, src)
            outp = os.path.join(dst, rel)
            # xxx.pvr.ccz -> xxx.pvr ; 其它 xxx.ccz -> xxx.pvr
            if outp.lower().endswith('.ccz'):
                outp = outp[:-4]
            if not outp.lower().endswith('.pvr'):
                outp += '.pvr'
            try:
                buf = open(p, 'rb').read()
            except Exception as ex:
                print('READ FAIL', rel, ex)
                failed += 1
                continue
            if buf[:4] != b'CCZp':
                skipped += 1
                continue
            raw, info = decrypt_ccz(buf)
            if raw is None:
                print('FAIL', rel, info)
                failed += 1
                continue
            os.makedirs(os.path.dirname(outp), exist_ok=True)
            open(outp, 'wb').write(raw)
            ok += 1
            if not info['cs_ok']:
                print('  WARN checksum mismatch but zlib ok:', rel)
            if info['decl_len'] != info['actual']:
                print('  WARN size mismatch %s: decl=%d actual=%d'
                      % (rel, info['decl_len'], info['actual']))

    print()
    print('total .ccz :', total)
    print('decrypted  :', ok)
    print('skipped    :', skipped, '(not encrypted)')
    print('failed     :', failed)
    print('output dir :', dst)


if __name__ == '__main__':
    main()
