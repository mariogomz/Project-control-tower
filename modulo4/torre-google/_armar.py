#!/usr/bin/env python3
"""Arma los cuatro archivos que se pegan en Apps Script: Codigo.gs, Pagina.html, Tarjetas.html y Fuentes.gs."""
import json, pathlib, re, subprocess, sys

AQUI = pathlib.Path(__file__).parent
TORRE, PARTES, SALE = AQUI.parent / 'torre', AQUI / 'partes', AQUI / 'para-pegar'
leer = lambda p: p.read_text(encoding='utf-8').strip() + '\n'
suya = lambda n: leer(TORRE / 'partes' / n)
mia = lambda n: leer(PARTES / n)

def codigo():
    aviso = ('// TORRE DE CONTROL en Google. Este archivo no se edita: lo tuyo va en Fuentes.gs y Tarjetas.html.\n'
             '// Primero: menú «Torre de control» de la hoja › 1. Preparar la torre.\n')
    piezas = [('El motor: calcula estado y alertas', suya('motor.js')), ('El núcleo: lo que no depende de Google', mia('nucleo.js')),
              ('La hoja como base de datos', mia('hoja.js')), ('El ciclo: leer, proponer y avisar', mia('ciclo.js')), ('La puerta: página, otras herramientas y menú', mia('puerta.js'))]
    return aviso + '\n'.join(f'// ==================== {t}\n{c}' for t, c in piezas)

def pantallas():
    """Las pantallas compartidas, sin la rama de la otra versión: aquí manda window.TORRE (inicio.js)."""
    t = suya('pantallas.js')
    for de, a in [("ia: 'Claude', chat: 'Claude', cuenta: 'Usa tu propia cuenta de Claude. La primera vez te pide permiso.'", "ia: 'la IA', chat: 'tu chat de IA', cuenta: ''"),
                  ('archivos: !window.claude,', 'archivos: true,'),
                  ("  else if (window.claude?.use) { S.sample = await window.claude.use('sample').catch(() => null); if (Almacen.modo !== 'abriendo') pintar(); }\n", '')]:
        assert t.count(de) == 1, f'pantallas.js cambió: {de[:50]}'
        t = t.replace(de, a)
    return t

def pagina():
    base = suya('base.html')
    base = re.sub(r'<meta name="claude:search"[^>]*>\n', '', base).replace('<head>\n', '<head>\n<base target="_top">\n', 1)
    ejemplo = json.dumps(json.loads(leer(TORRE / 'ejemplo-faro.json')), ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    pon = {'/*ESTILO*/': suya('estilo.css') + mia('extras.css'), '/*MOTOR*/': mia('inicio.js') + suya('motor.js'), '/*EJEMPLO*/': ejemplo, '/*ALMACEN*/': mia('nucleo.js') + mia('almacen-google.js'),
           '/*FORMAS*/': suya('formas.js'), '/*PANTALLAS*/': pantallas() + mia('conexiones.js')}
    for marca, texto in pon.items():
        assert base.count(marca) == 1, marca
        assert '</script' not in texto.lower(), f'{marca} cierra el script'
        base = base.replace(marca, texto.strip())
    assert base.rstrip().endswith('</script>\n</body>\n</html>')
    base = base.replace('</script>\n</body>', '</script>\n<!--EXTRAS-->\n</body>')
    for m in ('/*INICIO*/null', '<!--EXTRAS-->'):
        assert base.count(m) == 1, m
    assert re.search(r'^const EJEMPLO = (\{.*\});$', base, re.M), 'el ejemplo debe ir en un solo renglón'
    # Google puede cortar el texto que va detrás de // dentro de comillas invertidas (no está confirmado): mejor que no haya.
    malos = [l[:140] for l in base.splitlines() if not l.startswith('const EJEMPLO') and re.search(r'`[^`]*//[^`]*`', l)]
    assert not malos, malos
    return base

def main():
    SALE.mkdir(exist_ok=True)
    for nombre, texto in {'Codigo.gs': codigo(), 'Pagina.html': pagina(), 'Tarjetas.html': mia('Tarjetas.html'), 'Fuentes.gs': mia('Fuentes.gs')}.items():
        assert 'claude' not in texto.lower(), f'{nombre} nombra otra herramienta: ' + str([l[:120] for l in texto.splitlines() if 'claude' in l.lower()][:4])
        (SALE / nombre).write_text(texto, encoding='utf-8')
        print(f'{nombre}: {len(texto.encode()) // 1024} KB')

if __name__ == '__main__':
    main()
