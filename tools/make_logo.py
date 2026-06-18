#!/usr/bin/env python3
"""Erzeugt das Banner-Logo (PNG) fuer den HTML-Showcase – nur mit der Python-Standardbibliothek.

Es wird bewusst KEIN externes Paket (z.B. Pillow) benoetigt: wir schreiben die
PNG-Datei byteweise selbst und komprimieren die Bilddaten mit dem eingebauten
zlib-Modul. So zeigt das Repo nebenbei, wie ein PNG intern aufgebaut ist.
"""
import math
import struct
import zlib

W, H = 1000, 360


def lerp(a, b, t):
    return a + (b - a) * t


def pixel(x, y):
    """Liefert (r, g, b) fuer einen Bildpunkt – ein diagonaler Farbverlauf
    mit ueberlagerten 'Lichtkreisen', die an die Demo-Kacheln erinnern."""
    tx = x / W
    ty = y / H
    t = (tx + ty) / 2

    # Verlauf: Indigo -> Violett -> Tuerkis
    if t < 0.5:
        u = t / 0.5
        r = lerp(36, 124, u)
        g = lerp(31, 58, u)
        b = lerp(94, 237, u)
    else:
        u = (t - 0.5) / 0.5
        r = lerp(124, 16, u)
        g = lerp(58, 185, u)
        b = lerp(237, 181, u)

    # weiche Lichtpunkte
    for cx, cy, rad, strength in (
        (210, 120, 200, 0.45),
        (780, 250, 240, 0.40),
        (520, 90, 160, 0.30),
    ):
        d = math.hypot(x - cx, y - cy)
        if d < rad:
            glow = (1 - d / rad) ** 2 * strength
            r = lerp(r, 255, glow)
            g = lerp(g, 255, glow)
            b = lerp(b, 255, glow)

    return int(r), int(g), int(b)


def build_raw():
    raw = bytearray()
    for y in range(H):
        raw.append(0)  # Filter-Byte 'none' pro Scanline
        for x in range(W):
            r, g, b = pixel(x, y)
            raw += bytes((r, g, b))
    return bytes(raw)


def chunk(tag, data):
    out = struct.pack(">I", len(data)) + tag + data
    crc = zlib.crc32(tag + data) & 0xFFFFFFFF
    return out + struct.pack(">I", crc)


def main():
    sig = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", W, H, 8, 2, 0, 0, 0)  # 8-bit, Truecolor RGB
    idat = zlib.compress(build_raw(), 9)
    png = sig + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    with open("assets/banner.png", "wb") as f:
        f.write(png)
    print(f"assets/banner.png geschrieben ({len(png)} Bytes, {W}x{H})")


if __name__ == "__main__":
    main()
