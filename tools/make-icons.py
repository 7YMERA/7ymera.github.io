#!/usr/bin/env python3
"""Build the icon set from the owner's logo, tools/logo-source.webp (the glass \\7 over the Earth, 27 Dec 2026).
Usage: python3 tools/make-icons.py   (writes assets/icons/logo-*). Always the whole picture: the owner asked for no cropping."""
import os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(here, 'logo-source.webp')).convert('RGB')   # RGB: no metadata carried over
out = os.path.join(here, '..', 'assets', 'icons')
def full(n): return src.resize((n, n), Image.LANCZOS)
full(128).save(f'{out}/logo-128.webp', quality=92, method=6)            # page header
full(192).save(f'{out}/logo-192.png', optimize=True)                    # tabs, manifest
full(512).save(f'{out}/logo-512.png', optimize=True)                    # manifest, home screen
full(180).save(f'{out}/logo-apple.png', optimize=True)                  # iOS
full(32).save(f'{out}/logo.ico', format='ICO', sizes=[(16, 16), (32, 32)])
src.save(f'{out}/logo-readme.webp', quality=92, method=6)               # READMEs, full 1024 px
