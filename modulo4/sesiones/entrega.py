#!/usr/bin/env python3
"""Junta en una carpeta todo lo que se entrega del Módulo 4.

    python3 modulo4/sesiones/entrega.py                # en entrega-modulo4/, junto a modulo4/
    python3 modulo4/sesiones/entrega.py /otra/carpeta  # donde tú digas

Antes corre armar.py: aquí no se arma nada, solo se copia lo que está en listo/. Los textos (.md) salen
como páginas .html que se abren con doble clic y se imprimen. La carpeta se rehace cada vez; si la ruta
ya tiene cosas que no hizo este archivo, se detiene. Solo usa la biblioteca estándar.
"""
import html
import re
import shutil
import sys
import zipfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
M4 = AQUI.parent
LISTO = AQUI / 'listo'
MARCA = '.hecha-por-entrega'
SOBRA = {'__pycache__', '.DS_Store', 'Thumbs.db', '.git', 'node_modules'}
SESIONES = [f'M4-S{n}' for n in range(1, 7)]
TEXTOS = ['ENSAYO', 'SI-DAS-LA-CLASE-MANANA'] + [f'{s}-{t}' for s in SESIONES for t in ('guion', 'operacion')]

ESTILO = """body{font:16px/1.55 'Poppins','Segoe UI',system-ui,sans-serif;color:#111;max-width:62rem;margin:2rem auto;padding:0 1.25rem}
h1{font-size:1.7rem;line-height:1.2}h2{font-size:1.25rem;margin:2rem 0 .5rem;color:#0033ff}h3{font-size:1.05rem;margin:1.6rem 0 .3rem}
table{border-collapse:collapse;width:100%;font-size:.86rem;line-height:1.4}th,td{border:1px solid #c9cde0;padding:.4rem .5rem;text-align:left;vertical-align:top}
th{background:#f1f1fc}td:empty{height:1.6rem}pre{background:#f1f1fc;padding:.8rem 1rem;white-space:pre-wrap;font:inherit;border-radius:6px}
code{background:#f1f1fc;padding:0 .25em;border-radius:3px;font-size:.93em;overflow-wrap:anywhere}li{margin:.2rem 0}
@media print{@page{size:letter;margin:1.1cm}body{font-size:9.5pt;line-height:1.35;margin:0;padding:0;max-width:none}h1{margin:0 0 .3rem}h2{margin:.6rem 0 .2rem}
p,ul,ol{margin:.35rem 0}table{font-size:8pt;line-height:1.28}th,td{padding:.18rem .3rem}tr,pre{break-inside:avoid}h2,h3{break-after:avoid}}"""


def linea(t):
    """Negritas, código y nombres de los textos que aquí salen como página."""
    t = html.escape(re.sub(r'\b(' + '|'.join(TEXTOS) + r')\.md\b', r'\1.html', t), quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)


def pagina(md):
    """Convierte el texto sencillo que usan estas hojas: títulos, listas, tablas y mensajes para pegar."""
    r, i, sal, lista = md.split('\n'), 0, [], ''
    titulo = next((x[2:] for x in r if x.startswith('# ')), 'Módulo 4')

    def cierra():
        nonlocal lista
        if lista: sal.append(f'</{lista}>')
        lista = ''
    while i < len(r):
        x = r[i]
        punto = re.match(r'(-|\d+\.) (.*)', x)
        if x.startswith('```'):
            cierra(); j = next((k for k in range(i + 1, len(r)) if r[k].startswith('```')), len(r))
            sal.append('<pre>' + html.escape('\n'.join(r[i + 1:j]), quote=False) + '</pre>'); i = j
        elif t := re.match(r'(#{1,3}) (.*)', x):
            cierra(); n = len(t[1]); sal.append(f'<h{n}>{linea(t[2])}</h{n}>')
        elif x.startswith('|'):
            cierra(); filas = []
            while i < len(r) and r[i].startswith('|'):
                filas.append([c.strip() for c in r[i].strip().strip('|').split('|')]) if not re.fullmatch(r'[|\-: ]+', r[i]) or not filas else None
                i += 1
            ancho = len(filas[0])
            sal.append('<table>' + ''.join('<tr>' + ''.join(f'<{e}>{linea(c)}</{e}>' for c in (f + [''] * ancho)[:ancho]) + '</tr>'
                                           for f, e in zip(filas, ['th'] + ['td'] * len(filas))) + '</table>'); i -= 1
        elif punto:
            tipo = 'ul' if punto[1] == '-' else 'ol'
            if lista != tipo: cierra(); lista = tipo; sal.append(f'<{tipo}>' if tipo == 'ul' else f'<ol start="{punto[1][:-1]}">')
            sal.append(f'<li>{linea(punto[2])}</li>')
        elif x.strip():
            cierra(); sal.append(f'<p>{linea(x)}</p>')
        i += 1
    cierra()
    return (f'<!DOCTYPE html>\n<html lang="es-419"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            f'<title>{html.escape(titulo)}</title><style>{ESTILO}</style></head><body>\n' + '\n'.join(sal) + '\n</body></html>\n')


def comprime(origen, destino, nombre):
    """Un zip con una sola carpeta adentro. Incluye lo que empieza con punto (.claude)."""
    n = 0
    with zipfile.ZipFile(destino, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(origen.rglob('*')):
            if f.is_file() and not SOBRA & set(f.relative_to(origen).parts):
                z.write(f, Path(nombre) / f.relative_to(origen)); n += 1
    with zipfile.ZipFile(destino) as z:
        nombres = z.namelist()
        if z.testzip() or {x.split('/')[0] for x in nombres} != {nombre}:
            sys.exit(f'El archivo {destino.name} no quedó bien.')
        faltan = [x for x in ('torre.html', 'SPEC.md', 'CLAUDE.md') if f'{nombre}/{x}' not in nombres]
        if faltan or not any(x.startswith(f'{nombre}/.claude/skills/') for x in nombres):
            sys.exit(f'A {destino.name} le falta: {", ".join(faltan) or ".claude/skills"}.')
    return n


def main():
    if len(sys.argv) > 2 or any(a.startswith('-') for a in sys.argv[1:]): sys.exit(__doc__)
    sal = Path(sys.argv[1]).expanduser().resolve() if len(sys.argv) == 2 else M4.parent / 'entrega-modulo4'
    copias = [(M4 / 'torre/torre.html', 'torre-del-curso.html'), (M4 / 'torre/torre-borrador.html', 'torre-borrador.html'),
              (M4 / 'arranque/tu-lunes.md', 'tu-lunes.html'), (AQUI / 'ENSAYO.md', 'ENSAYO.html'),
              (AQUI / 'SI-DAS-LA-CLASE-MANANA.md', 'SI-DAS-LA-CLASE-MANANA.html'), (LISTO / 'M4-minuto-a-minuto.xlsx', 'M4-minuto-a-minuto.xlsx')]
    for s in SESIONES:
        copias += [(LISTO / f'{s}.pptx', f'presentaciones/{s}.pptx'), (LISTO / f'{s}-guion.md', f'guiones/{s}-guion.html'),
                   (LISTO / f'{s}-operacion.md', f'operacion/{s}-operacion.html')]
    copias += [(f, f'{c}/{f.name}') for c in ('hojas', 'reserva') for f in sorted((LISTO / c).glob('*.png'))]
    faltan = [str(a) for a, _ in copias if not a.is_file()] + [str(M4 / c) for c in ('arranque', 'rescate') if not (M4 / c / '.claude').is_dir()]
    faltan += [str(LISTO / c) for c in ('hojas', 'reserva') if not any((LISTO / c).glob('*.png'))]
    if faltan: sys.exit('Falta esto. Corre primero armar.py:\n  ' + '\n  '.join(faltan))
    viejos = [s for s in SESIONES if (LISTO / f'{s}.pptx').stat().st_mtime < max((AQUI / 'fuente' / x).stat().st_mtime for x in (f's{s[-1]}.yaml', 'enlaces.yaml'))]

    if sal.exists() and (not sal.is_dir() or any(sal.iterdir()) and not (sal / MARCA).is_file()):
        sys.exit(f'{sal} ya existe y tiene otras cosas. Elige otra ruta: no borro lo que no hice.')
    if sal.exists(): shutil.rmtree(sal)
    sal.mkdir(parents=True)
    (sal / MARCA).write_text('Esta carpeta la hace modulo4/sesiones/entrega.py y se rehace completa cada vez.\n', encoding='utf-8')
    for a, b in copias:
        d = sal / b; d.parent.mkdir(exist_ok=True)
        if a.suffix == '.md': d.write_text(pagina(a.read_text(encoding='utf-8')), encoding='utf-8')
        else: shutil.copyfile(a, d)
    for c, nombre in (('arranque', 'carpeta-de-arranque'), ('rescate', 'carpeta-de-rescate')):
        print(f'{nombre}.zip: {comprime(M4 / c, sal / f"{nombre}.zip", nombre)} archivos')
    print(f'{len(copias)} archivos más en {sal}')
    if viejos: print(f'Ojo: {", ".join(viejos)} es más viejo que su fuente. Corre armar.py y vuelve a correr esto.')


if __name__ == '__main__':
    main()
