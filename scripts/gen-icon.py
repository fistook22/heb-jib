#!/usr/bin/env python3
"""Generate a minimal valid PNG icon for the heb-jib tray app."""
import struct, zlib, os

def make_png(w, h, get_rgb):
    def chunk(tag, data):
        buf = tag + data
        return struct.pack('>I', len(data)) + buf + struct.pack('>I', zlib.crc32(buf) & 0xFFFFFFFF)

    raw = b''.join(
        b'\x00' + b''.join(struct.pack('BBB', *get_rgb(x, y)) for x in range(w))
        for y in range(h)
    )
    return (
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
        + chunk(b'IDAT', zlib.compress(raw, 9))
        + chunk(b'IEND', b'')
    )

BG     = (22, 44, 80)
ACCENT = (59, 130, 246)
WHITE  = (230, 235, 245)

def pixel22(x, y):
    cx, cy = 11, 11
    # Rounded background fill
    if x < 2 or x > 19 or y < 2 or y > 19:
        return BG
    # "H" shape (white)
    lv = (cx - 5 <= x <= cx - 3) and (cy - 6 <= y <= cy + 6)  # left vertical
    rv = (cx + 3 <= x <= cx + 5) and (cy - 6 <= y <= cy + 6)  # right vertical
    hb = (cx - 5 <= x <= cx + 5) and (cy - 1 <= y <= cy + 1)  # horizontal bar
    if lv or rv or hb:
        return WHITE
    return ACCENT

os.makedirs(os.path.join(os.path.dirname(__file__), '..', 'resources'), exist_ok=True)
out = os.path.join(os.path.dirname(__file__), '..', 'resources', 'icon.png')
with open(out, 'wb') as f:
    f.write(make_png(22, 22, pixel22))
print(f'Icon written to {os.path.abspath(out)}')
