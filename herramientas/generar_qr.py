#!/usr/bin/env python3
"""Genera assets/qr.svg (y assets/qr.png, para imprimir) con la dirección `qr.url` de config.js.

Uso:  pip install segno  &&  python3 herramientas/generar_qr.py
Ejecutar de nuevo si cambia la dirección de la web (por ejemplo, al renombrar el repositorio).
"""
import re
from pathlib import Path

import segno

raiz = Path(__file__).resolve().parent.parent
m = re.search(r"qr:\s*\{\s*url:\s*'([^']+)'", (raiz / 'config.js').read_text(encoding='utf-8'))
if not m:
    raise SystemExit('No se encuentra qr.url en config.js')
qr = segno.make(m[1], error='m', boost_error=False, micro=False)
qr.save(raiz / 'assets/qr.svg', border=4, dark='#091324', light='#ffffff', omitsize=True)
qr.save(raiz / 'assets/qr.png', border=4, dark='#091324', light='#ffffff', scale=30)
print(f'QR de {m[1]} guardado en assets/qr.svg y assets/qr.png')
