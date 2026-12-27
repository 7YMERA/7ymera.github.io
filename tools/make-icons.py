#!/usr/bin/env python3
"""Build the icon set from the owner's logo, tools/logo-source.webp (the glass \\7 over the Earth, 27 Dec 2026).
Usage: python3 tools/make-icons.py   (writes assets/icons/logo-*). The smaller the icon, the closer the crop, so the mark stays readable."""
import os
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(here, 'logo-source.webp')).convert('RGB')   # RGB: no metadata carried over
out = os.path.join(here, '..', 'assets', 'icons')
def crop(m): return src if m >= src.width else src.crop((513 - m // 2, 512 - m // 2, 513 + m // 2, 512 + m // 2))
def square(n, m): return crop(m).resize((n, n), Image.LANCZOS)
def rounded(n, m, r=.22):
    im = square(n, m).convert('RGBA'); k = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(k).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), int(n * 4 * r), fill=255); im.putalpha(k.resize((n, n), Image.LANCZOS)); return im
square(128, 860).save(f'{out}/logo-128.webp', quality=90, method=6)     # page header (the badge rounds it)
rounded(192, 860).save(f'{out}/logo-192.png', optimize=True)            # tabs, manifest
square(512, 1024).save(f'{out}/logo-512.png', optimize=True)            # manifest, home screen
square(180, 860).save(f'{out}/logo-apple.png', optimize=True)           # iOS rounds it
rounded(32, 770, .18).save(f'{out}/logo.ico', format='ICO', sizes=[(16, 16), (32, 32)])
rounded(480, 940).save(f'{out}/logo-readme.webp', quality=90, method=6)   # READMEs
