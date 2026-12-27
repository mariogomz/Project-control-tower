#!/usr/bin/env python3
"""Arma los cuatro archivos que se pegan en Apps Script: Codigo.gs, Pagina.html, Tarjetas.html y Fuentes.gs."""
import html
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

def en_linea(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)

def a_html(md, textos):
    """Convierte la guía a página. Solo lo que la guía usa: títulos, listas, tablas, citas y párrafos."""
    sale, bloques, n = [], re.split(r'\n\s*\n', md.strip()), 0
    def celda(c, etiqueta):
        m = re.fullmatch(r'`para-pegar/([^`]+)`', c)
        if not m: return f'<{etiqueta}>{en_linea(c)}</{etiqueta}>'
        t = textos[m[1]].rstrip('\n').split('\n')
        return (f'<td><button data-copia="{m[1]}">Copiar {m[1].split(".")[0]}</button><small>Empieza con:<br><code>{html.escape(t[0].strip()[:60])}</code><br>Termina con:<br><code>{html.escape(t[-1].strip()[:60])}</code><br>El último número a la izquierda es {len(t) + 1}, en un renglón vacío.</small></td>')
    for b in bloques:
        l = b.split('\n')
        if m := re.match(r'(#+) (.*)', l[0]):
            k = len(m[1]); sale.append(f'<h{k}>{en_linea(m[2])}</h{k}>'); continue
        if l[0].startswith('|'):
            filas = [[c.strip() for c in x.strip().strip('|').split('|')] for x in l]
            sale.append('<div class="tabla"><table><thead><tr>' + ''.join(celda(c, 'th') for c in filas[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(celda(c, 'td') for c in f) + '</tr>' for f in filas[2:]) + '</tbody></table></div>'); continue
        if l[0].startswith('> '): sale.append(f'<blockquote><p>{en_linea(b[2:])}</p><button data-cita>Copiar el texto</button></blockquote>'); continue
        for signo, lista in ((r'- ', 'ul'), (r'(\d+)\. ', 'ol')):
            if re.match(signo, l[0]):
                desde = re.match(r'(\d+)', l[0]); a = f' start="{desde[1]}"' if desde and desde[1] != '1' else ''
                sale.append(f'<{lista}{a}>' + ''.join(f'<li>{en_linea(re.sub("^" + signo, "", x))}</li>' for x in l) + f'</{lista}>'); break
        else: sale.append(f'<p>{en_linea(b)}</p>')
    return '\n'.join(sale)

def guia(textos):
    """La guía con botones para copiar cada archivo: abrir Pagina.html con doble clic la muestra, no deja copiarla."""
    para_ia = leer(AQUI / 'DATOS-PARA-TU-IA.md')
    cuerpo = a_html(leer(AQUI / 'INSTALAR.md'), textos)
    for de, a in (('<code>PARA-SISTEMAS.md</code>', '<a href="#sistemas">Qué hace la torre con los datos</a>'), ('En <code>EQUIVALENCIAS.md</code>', 'En <a href="#equivalencias">La misma torre con otras herramientas</a>'), ('el texto de <code>DATOS-PARA-TU-IA.md</code> y pídelo.</p>', 'este texto y pídelo.</p>\n<p><button data-copia="DATOS-PARA-TU-IA.md">Copiar el texto para tu IA</button></p>')):
        assert cuerpo.count(de) == 1, de
        cuerpo = cuerpo.replace(de, a)
    todos = json.dumps({**textos, 'DATOS-PARA-TU-IA.md': para_ia}, ensure_ascii=False).replace('<', '\\u003c')
    return mia('guia.html').replace('<!--GUIA-->', cuerpo).replace('<!--SISTEMAS-->', a_html(leer(AQUI / 'PARA-SISTEMAS.md'), textos)).replace('<!--EQUIVALENCIAS-->', a_html(leer(AQUI / 'EQUIVALENCIAS.md'), textos)).replace('/*TEXTOS*/null', todos)

def main():
    SALE.mkdir(exist_ok=True)
    textos = {'Codigo.gs': codigo(), 'Pagina.html': pagina(), 'Tarjetas.html': mia('Tarjetas.html'), 'Fuentes.gs': mia('Fuentes.gs')}
    for nombre, texto in textos.items():
        assert 'claude' not in texto.lower(), f'{nombre} nombra otra herramienta: ' + str([l[:120] for l in texto.splitlines() if 'claude' in l.lower()][:4])
        (SALE / nombre).write_text(texto, encoding='utf-8')
        print(f'{nombre}: {len(texto.encode()) // 1024} KB')
    (AQUI / 'instalar.html').write_text(guia(textos), encoding='utf-8')

if __name__ == '__main__':
    main()
