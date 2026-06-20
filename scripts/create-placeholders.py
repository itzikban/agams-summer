#!/usr/bin/env python3
from struct import pack
import zlib
from pathlib import Path

def make_png(w, h, r, g, b):
    def chunk(tag, data):
        return pack('>I', len(data)) + tag + data + pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw = b''.join(b'\x00' + bytes([r, g, b] * w) for _ in range(h))
    ihdr = pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')

assets = Path(__file__).resolve().parent.parent / 'public' / 'assets'
assets.mkdir(parents=True, exist_ok=True)
# agam.png is user-provided real asset; never generate or overwrite here.
qr = assets / 'qr-placeholder.png'
if not qr.exists():
    qr.write_bytes(make_png(200, 200, 240, 240, 240))
print('Created placeholder assets')
