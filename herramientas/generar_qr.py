#!/usr/bin/env python3
"""Genera assets/qr.svg y assets/qr-contacto.svg (y sus PNG, para imprimir y para las gafas)
con las direcciones `qr.url` y `epilogo.cta.url` de config.js.

Uso:  pip install segno  &&  python3 herramientas/generar_qr.py
Ejecutar de nuevo si cambia la dirección de la web (por ejemplo, al renombrar el repositorio).
"""
import re
from pathlib import Path

import segno

raiz = Path(__file__).resolve().parent.parent
cfg = (raiz / 'config.js').read_text(encoding='utf-8')
for clave, nombre in (('qr', 'qr'), ('cta', 'qr-contacto')):
    m = re.search(clave + r":\s*\{[^}]*?url:\s*'([^']+)'", cfg)
    if not m:
        print(f'Sin dirección en {clave}.url: no se genera {nombre}')
        continue
    qr = segno.make(m[1], error='m', boost_error=False, micro=False)
    qr.save(raiz / f'assets/{nombre}.svg', border=4, dark='#091324', light='#ffffff', omitsize=True)
    qr.save(raiz / f'assets/{nombre}.png', border=4, dark='#091324', light='#ffffff', scale=30)
    print(f'QR de {m[1]} guardado en assets/{nombre}.svg y .png')
