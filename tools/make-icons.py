#!/usr/bin/env python3
"""Build the icon set from the owner's logo, tools/logo-source.webp (the glass \\7 over the Earth, 27 Dec 2026).
Usage: python3 tools/make-icons.py   (writes assets/icons/logo-*). Always the whole picture: the owner asked for no cropping, only a soft round edge."""
import os
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(here, 'logo-source.webp')).convert('RGB')   # RGB: no metadata carried over
out = os.path.join(here, '..', 'assets', 'icons')
def full(n): return src.resize((n, n), Image.LANCZOS)
def soft(n, r=.12):
    im = full(n).convert('RGBA'); k = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(k).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), int(n * 4 * r), fill=255)
    im.putalpha(k.resize((n, n), Image.LANCZOS)); return im
full(128).save(f'{out}/logo-128.webp', quality=92, method=6)            # page header (the badge rounds it)
soft(192).save(f'{out}/logo-192.png', optimize=True)                    # tabs, manifest
full(512).save(f'{out}/logo-512.png', optimize=True)                    # manifest, home screen
full(180).save(f'{out}/logo-apple.png', optimize=True)                  # iOS rounds it
soft(32).save(f'{out}/logo.ico', format='ICO', sizes=[(16, 16), (32, 32)])
soft(1024).save(f'{out}/logo-readme.webp', quality=92, method=6)               # READMEs, full 1024 px
