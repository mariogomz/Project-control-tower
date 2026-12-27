#!/usr/bin/env python3
"""Arma las seis sesiones del Módulo 4 a partir de sesiones/fuente/sN.yaml.

    python3 modulo4/sesiones/armar.py            # las seis
    python3 modulo4/sesiones/armar.py 2          # solo la 2
    python3 modulo4/sesiones/armar.py 2 --revisar  # revisa tiempos y textos sin armar

Sale en sesiones/listo/: la presentación (.pptx, con el guion en las notas), el guion (.md), la hoja
de operación (.md, con todo lo que se pega), las hojas de sala (hojas/*.png) y, al armar las seis, el
minuto a minuto (.xlsx). Los datos que faltan (enlaces, nombres) se escriben en fuente/enlaces.yaml;
mientras no estén, sale su texto de reserva y al final se dice cuántos faltan. Hace falta python-pptx, PyYAML, openpyxl, Pillow y Node con Playwright.
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import yaml
from PIL import Image, ImageFont
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_LINE
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn
from pptx.util import Emu, Inches, Pt

AQUI = Path(__file__).resolve().parent
FUENTE, SALIDA, REC = AQUI / 'fuente', AQUI / 'listo', AQUI / 'recursos'
AZUL, NOCHE, TINTA, BLANCO = '0033FF', '0A1045', '111111', 'FFFFFF'
MENTA, LILA, BARRA, GRIS = '99FFD6', 'F1F1FC', 'DDE1FD', '5B5F73'
PUNTOS = ['1A3BEE', '15C27B', 'FFC021', 'FF3B30', '5A5F9A', '0A1045']
PALABRAS_POR_MIN = 135          # ritmo de voz en vivo, con pausas
CUATRO = [('¿Vamos bien?', 'Indicadores'), ('¿Qué viene?', 'Riesgos'),
          ('¿Qué cambia?', 'Cambios'), ('¿Quién decide?', 'Decisión')]
SESIONES = ['La torre abre', '¿Vamos bien?', '¿Qué viene?', '¿Qué cambia?', '¿Quién decide?', 'Una semana real']


# ---------- medir texto (para avisar cuando no cabe) ----------
_f = {}
def _letra(pt, negrita):
    k = (round(pt * 4), negrita)
    if k not in _f:
        n = 'Poppins_700Bold' if negrita else 'Poppins_400Regular'
        for base in (Path.home() / '.fonts', Path('/usr/share/fonts')):
            for r in base.rglob(n + '*.ttf') if base.exists() else []:
                _f[k] = ImageFont.truetype(str(r), int(pt * 4)); return _f[k]
        _f[k] = None
    return _f[k]


def alto_texto(texto, ancho, pt, negrita=False, aire=1.32):
    """Alto en pulgadas de un texto partido en renglones a `ancho` pulgadas."""
    f, total = _letra(pt, negrita), 0
    for parrafo in str(texto).split('\n'):
        renglones, actual = 1, ''
        for p in parrafo.split():
            prueba = (actual + ' ' + p).strip()
            largo = f.getlength(prueba) / 4 / 72 if f else len(prueba) * pt * .55 / 72
            if largo > ancho and actual:
                renglones += 1; actual = p
            else:
                actual = prueba
        total += renglones
    return total * pt * aire / 72


def ajusta(texto, ancho, alto, pt, minimo, negrita=False):
    while pt > minimo and alto_texto(texto, ancho, pt, negrita) > alto:
        pt -= .5
    return pt, alto_texto(texto, ancho, pt, negrita) <= alto + .06


# ---------- piezas ----------
class Lamina:
    def __init__(self, deck, fondo='claro', logo='azul', encabezado=True, avisos=None, donde=''):
        self.p = deck
        self.s = deck.slides.add_slide(deck.slide_layouts[5])
        self.avisos, self.donde = avisos if avisos is not None else [], donde
        if fondo != 'blanco':
            _, rid = self.s.part.get_or_add_image_part(str(REC / f'fondo-{fondo}.jpg'))
            bg = parse_xml(f'<p:bg {nsdecls("p","a","r")}><p:bgPr><a:blipFill><a:blip r:embed="{rid}"/>'
                           '<a:stretch><a:fillRect/></a:stretch></a:blipFill><a:effectLst/></p:bgPr></p:bg>')
            self.s._element.cSld.insert(0, bg)
        self.oscuro = fondo == 'noche'
        if encabezado:
            c = BLANCO if fondo in ('noche', 'portada') else TINTA
            self.texto('FORMACIÓN DE PROFESIONALES PARA PROFESIONALES', .44, .32, 7, .3, 9, c, mono=True)
            self.texto('2027', 11.4, .32, 1.5, .3, 9, AZUL if fondo == 'portada' else c, mono=True, al='der')
        self.s.shapes.add_picture(str(REC / f'logo-{"blanco" if self.oscuro else logo}.png'),
                                  Inches(12.4), Inches(6.57), height=Inches(.5))

    def _llena(self, tf, texto, pt, color, negrita, mono, al, entre, italica=False):
        for i, linea in enumerate(str(texto).split('\n')):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.alignment = {'izq': PP_ALIGN.LEFT, 'cen': PP_ALIGN.CENTER, 'der': PP_ALIGN.RIGHT}[al]
            p.space_after = Pt(entre)
            for j, trozo in enumerate(re.split(r'\*\*(.+?)\*\*', linea)):
                if not trozo:
                    continue
                r = p.add_run(); r.text = trozo
                r.font.size, r.font.bold, r.font.italic = Pt(pt), bool(negrita or j % 2), italica
                r.font.name = 'IBM Plex Mono' if mono else 'Poppins'
                r.font.color.rgb = RGBColor.from_string(color)

    def texto(self, texto, x, y, w, h, pt=16, color=TINTA, negrita=False, mono=False, al='izq',
              vert='arr', minimo=None, entre=0, italica=False):
        if minimo:
            pt, cabe = ajusta(re.sub(r'\*\*', '', str(texto)), w - .05, h, pt, minimo, negrita)
            if not cabe:
                self.avisos.append(f'{self.donde}: no cabe «{str(texto)[:45]}…»')
        t = self.s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = t.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        tf.vertical_anchor = {'arr': MSO_ANCHOR.TOP, 'med': MSO_ANCHOR.MIDDLE, 'aba': MSO_ANCHOR.BOTTOM}[vert]
        self._llena(tf, texto, pt, color, negrita, mono, al, entre, italica)
        return t

    def titulo(self, texto, x=.58, y=.95, w=12, h=1.15, pt=36, color=None, minimo=26):
        t = self.s.shapes.title
        t.left, t.top, t.width, t.height = (Inches(v) for v in (x, y, w, h))
        tf = t.text_frame; tf.word_wrap = True
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        tf.vertical_anchor = MSO_ANCHOR.TOP
        pt, cabe = ajusta(texto, w - .05, h, pt, minimo, True)
        if not cabe:
            self.avisos.append(f'{self.donde}: título largo «{texto[:45]}…»')
        self._llena(tf, texto, pt, color or (BLANCO if self.oscuro else AZUL), True, False, 'izq', 0)
        return alto_texto(texto, w - .05, pt, True)

    def caja(self, x, y, w, h, relleno=BLANCO, borde=None, guion=False, radio=.12, forma=None):
        c = self.s.shapes.add_shape(forma or MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
        if forma is None:
            c.adjustments[0] = min(.5, radio / min(w, h))
        if relleno: c.fill.solid(); c.fill.fore_color.rgb = RGBColor.from_string(relleno)
        else: c.fill.background()
        if borde:
            c.line.color.rgb = RGBColor.from_string(borde); c.line.width = Pt(1.25)
            if guion: c.line.dash_style = MSO_LINE.DASH
        else: c.line.fill.background()
        st = c._element.find(qn('p:style'))
        if st is not None: c._element.remove(st)
        return c

    def minutos(self, n, x, y, pt=17):
        t = f'{n} minuto' + ('' if n == 1 else 's')
        w = .38 + len(t) * pt * .6 / 72
        self.caja(x, y, w, .5, MENTA, radio=.06)
        self.texto(t, x, y, w, .5, pt, NOCHE, mono=True, al='cen', vert='med')

    def bola(self, n, x, y, color, d=.5):
        self.caja(x, y, d, d, color, forma=MSO_SHAPE.OVAL)
        self.texto(str(n), x, y, d, d, 15, NOCHE if color in ('FFC021', MENTA) else BLANCO, True, al='cen', vert='med')

    def cierre(self, texto, y=6.5):
        if not texto: return
        self.caja(.6, y, 11.5, .62, BARRA, radio=.08)
        self.texto(texto, .88, y, 11, .62, 16, NOCHE, True, vert='med', minimo=12)


def lista(l, cosas, x, y, w, alto, pt=17, numeros=False, color=TINTA):
    """Renglones repartidos en `alto`; acepta «texto» o [negrita, texto]."""
    cosas = [c if isinstance(c, str) else f'**{c[0]}** {c[1]}' for c in cosas]
    while pt > 12 and sum(alto_texto(re.sub(r'\*\*', '', c), w - .55, pt) + .16 for c in cosas) > alto: pt -= .5
    for i, c in enumerate(cosas, 1):
        h = alto_texto(re.sub(r'\*\*', '', c), w - .55, pt)
        if numeros: l.texto(f'{i}.', x, y, .4, h, pt, MENTA if l.oscuro else AZUL, True)
        else: l.caja(x + .08, y + pt * .5 / 72, .11, .11, AZUL, forma=MSO_SHAPE.OVAL)
        l.texto(c, x + .45, y, w - .45, h, pt, color)
        y += h + .16
    if y - .16 > 7.05: l.avisos.append(f'{l.donde}: la lista se sale por abajo')
    return y


# ---------- tipos de lámina ----------
def portada(d, L, ses):
    l = L('portada')
    l.titulo('Sesión', .9, 1.95, 5, 1.1, 60, BLANCO)
    l.texto(f'0{ses["sesion"]}', .75, 2.7, 5, 3.9, 250, BLANCO)
    l.texto(ses['titulo'], 7.7, 4.6, 4.9, 1.6, 30, AZUL, True, minimo=20)
    return l

def bienvenida(d, L, ses):
    l = L('noche')
    l.titulo(d.get('titulo', 'Bienvenidos'), .9, 2.2, 11, 1.4, 54)
    l.texto(d.get('sub', ''), .92, 3.9, 10.5, 1.6, 22, BLANCO, minimo=16)
    return l

def frase(d, L, ses):
    l = L(d.get('fondo', 'noche'))
    if d.get('rotulo'): l.texto(d['rotulo'].upper(), .92, 1.35, 10, .4, 14, MENTA if l.oscuro else AZUL, mono=True)
    l.titulo(d['titulo'], .9, 1.9, 11.3, 3, 46, minimo=28)
    if d.get('sub'): l.texto(d['sub'], .92, 5.1, 10.8, 1.2, 20, BLANCO if l.oscuro else TINTA, minimo=14)
    return l

def mapa(d, L, ses):
    l = L(); l.titulo(d.get('titulo', 'Estás aquí'))
    if d.get('sub'): l.texto(d['sub'], .6, 1.75, 11.5, .5, 17, minimo=14)
    for i, n in enumerate(SESIONES, 1):
        x, hoy = .6 + (i - 1) * 2.04, i == ses['sesion']
        l.caja(x, 2.6, 1.9, 2.9, AZUL if hoy else (MENTA if i < ses['sesion'] else BLANCO), None if hoy else (AZUL if i > ses['sesion'] else None), True)
        c = BLANCO if hoy else NOCHE
        l.texto(f'S{i}', x + .18, 2.8, 1.5, .4, 14, c, mono=True)
        l.texto(n, x + .18, 3.3, 1.6, 1.3, 18, c, True, minimo=13)
        if hoy: l.texto('★ Estás aquí', x + .18, 4.95, 1.6, .3, 12, BLANCO, True)
        if i < ses['sesion']: l.texto('✓ listo', x + .18, 4.95, 1.6, .3, 12, NOCHE)
    l.cierre(d.get('cierre'), 5.95); return l

def cuatro(d, L, ses):
    """El marco: las cuatro preguntas. `prende` = números que hoy se encienden; `textos` = uno por pregunta."""
    l = L(); l.titulo(d.get('titulo', 'Cada semana, cuatro preguntas'))
    if d.get('sub'): l.texto(d['sub'], .6, 1.75, 11.8, .5, 17, minimo=13)
    prende = d.get('prende', [1, 2, 3, 4]); textos = d.get('textos') or [''] * 4
    for i, (q, n) in enumerate(CUATRO):
        x, on = .6 + i * 3.06, (i + 1) in prende
        l.caja(x, 2.45, 2.86, 3.55, BLANCO if on else 'EFEFF2', AZUL if on else None)
        l.bola(i + 1, x + .25, 2.7, AZUL if on else 'A5A8B8')
        l.texto(q, x + .25, 3.35, 2.5, .5, 21, AZUL if on else GRIS, True, minimo=16)
        l.texto(n, x + .25, 3.85, 2.4, .3, 12, GRIS, mono=True)
        l.texto(textos[i], x + .25, 4.3, 2.4, 1.6, 15, TINTA if on else GRIS, minimo=11.5)
    l.cierre(d.get('cierre')); return l

def tarjetas(d, L, ses):
    l = L(); l.titulo(d['titulo'])
    t = d['tarjetas']; n = len(t); top = 2.05
    if d.get('sub'): l.texto(d['sub'], .6, 1.75, 11.8, .6, 17, minimo=13); top = 2.45
    hueco = .28; w = (12.15 - hueco * (n - 1)) / n; h = (6.25 if d.get('cierre') else 6.35) - top
    for i, c in enumerate(t):
        x = .6 + i * (w + hueco); tit, txt = (c + [''])[:2] if isinstance(c, list) else (c, '')
        l.caja(x, top, w, h, LILA)
        l.bola(c[2] if isinstance(c, list) and len(c) > 2 else i + 1, x + .28, top + .25, PUNTOS[i % 6])
        pt, _ = ajusta(tit, w - .56, .85, 19, 13, True); ht = alto_texto(tit, w - .56, pt, True)
        l.texto(tit, x + .28, top + .95, w - .5, ht, pt, NOCHE, True)
        l.texto(txt, x + .28, top + 1.08 + ht, w - .54, h - ht - 1.25, 16.5, TINTA, minimo=12)
    l.cierre(d.get('cierre')); return l

def dos(d, L, ses):
    l = L(); l.titulo(d['titulo'])
    if d.get('sub'): l.texto(d['sub'], .6, 1.75, 11.8, .5, 17, minimo=13)
    for k, x, r, b in (('izquierda', .6, BLANCO, AZUL), ('derecha', 6.85, MENTA, None)):
        c = d[k]; l.caja(x, 2.45, 5.9, 3.75, r, b, True)
        l.texto(c['titulo'], x + .35, 2.7, 5.2, .5, 20, AZUL, True, minimo=15)
        lista(l, c['puntos'], x + .3, 3.35, 5.3, 2.7, 16.5)
    l.cierre(d.get('cierre')); return l

def objetivos(d, L, ses):
    l = L(); l.titulo(d.get('titulo', 'Al salir de hoy'))
    for i, o in enumerate(d['objetivos']):
        y = 2.2 + i * 1.4
        l.caja(.6, y, 11.7, 1.2, BLANCO); l.bola(i + 1, .9, y + .35, PUNTOS[i])
        l.texto(o, 1.75, y, 10.2, 1.2, 20, TINTA, vert='med', minimo=15)
    return l

def agenda(d, L, ses):
    l = L(); l.titulo(d.get('titulo', 'Agenda de hoy'))
    n = len(d['puntos']); a = min(.92, 4.9 / n)
    for i, (m, t) in enumerate(d['puntos']):
        y = 1.95 + i * a
        l.caja(.6, y, 11.7, a - .14, MENTA if 'break' not in str(t).lower() and d.get('fuerte') == i + 1 else BLANCO)
        l.texto(f'{m} min', .9, y, 1.4, a - .14, 15, AZUL, mono=True, vert='med')
        l.texto(t, 2.4, y, 9.7, a - .14, 18, TINTA, vert='med', minimo=13)
    return l

def prompt(d, L, ses):
    l = L(); l.titulo(d['titulo'], h=.75, pt=32)
    top = 1.75
    if d.get('sub'): l.texto(d['sub'], .6, 1.68, 11.8, .62, 16, minimo=13); top = 2.35
    fin = 6.0 if d.get('recuerda') else 6.4
    l.caja(.6, top, 11.7, fin - top, BLANCO, AZUL, radio=.06)
    l.texto(d['prompt'].strip(), .9, top + .2, 11.1, fin - top - .4, 19, NOCHE, minimo=12)
    if d.get('recuerda'): l.texto('**Recuerda:** ' + d['recuerda'], .6, 6.15, 11.4, .7, 16, minimo=13)
    return l

def actividad(d, L, ses):
    l = L('blanco')
    l.caja(0, 0, 4.7, 7.5, 'E9EBFF', forma=MSO_SHAPE.RECTANGLE)
    l.texto('FORMACIÓN DE PROFESIONALES PARA PROFESIONALES', .44, .32, 4.2, .3, 8, TINTA, mono=True)
    l.titulo('Actividad', .55, 1.7, 4, .75, 38); l.s.shapes._spTree.append(l.s.shapes.title._element)
    l.texto(d['titulo'], .55, 2.5, 3.9, 1.7, 26, AZUL, minimo=18)
    l.minutos(d['dura'], .55, 4.4, 20)
    l.texto('¿Cómo lo hacemos?', 5.3, 1.15, 7, .45, 20, AZUL, True)
    y = lista(l, d['pasos'], 5.3, 1.75, 7.3, 3.4, 17, True)
    if d.get('usar'):
        y = max(y + .15, 5.1)
        l.texto('¿Qué vamos a usar?', 5.3, y, 7, .45, 20, AZUL, True)
        l.texto(d['usar'], 5.3, y + .5, 6.9, 1.2, 16, minimo=12)
    return l

def ronda(d, L, ses):
    """Una ronda de trabajo. Lo que hace quien comparte pantalla y lo que hace el resto, a la vez."""
    l = L(); l.texto(f'RONDA {d["ronda"]}', .6, .95, 3, .35, 14, AZUL, mono=True)
    l.titulo(d['titulo'], y=1.25, w=9.6, h=.8, pt=32); l.minutos(d['dura'], 10.4, 1.3, 19)
    for k, x, r, b, tit in (('pantalla', .6, BLANCO, AZUL, 'Quien comparte pantalla'), ('equipo', 6.85, MENTA, None, 'El resto del equipo, al mismo tiempo')):
        l.caja(x, 2.3, 5.9, 3.95, r, b)
        l.texto(d.get(k + '_titulo', tit), x + .35, 2.5, 5.2, .45, 18, AZUL, True, minimo=14)
        lista(l, d[k], x + .3, 3.1, 5.3, 3, 16.5, True)
    l.cierre('Listo cuando: ' + d['listo']); return l

def demo(d, L, ses):
    l = L('noche'); l.texto('EN VIVO', .92, 1.15, 5, .4, 14, MENTA, mono=True)
    l.titulo(d['titulo'], .9, 1.6, 11, 1.3, 38)
    lista(l, d['pasos'], .9, 3.1, 11, 3.6, 20, True, BLANCO)
    return l

def imagen(d, L, ses):
    l = L(); al = l.titulo(d['titulo'], h=.8, pt=30)
    ruta = REC / d['imagen']
    if not ruta.exists(): l.avisos.append(f'{l.donde}: falta la imagen {d["imagen"]}'); return l
    an, alto = Image.open(ruta).size; lado = bool(d.get('notas'))
    W, H = (7.7 if lado else 11.7), 4.75; k = min(W / an, H / alto); w, h = an * k, alto * k
    l.caja(.56, 1.86, w + .08, h + .08, 'C9CCDA', radio=.04)
    pic = l.s.shapes.add_picture(str(ruta), Inches(.6), Inches(1.9), Inches(w), Inches(h))
    pic._element.nvPicPr.cNvPr.set('descr', d.get('alt', d['titulo']))
    if lado: lista(l, d['notas'], w + .95, 1.95, 12.2 - w - .85, 4.5, 16.5, True)
    if d.get('pie'): l.texto(d['pie'], .6, 6.75, 11.4, .35, 12, GRIS, minimo=10)
    return l

def tabla(d, L, ses):
    l = L(); l.titulo(d['titulo']); top = 2.0
    if d.get('sub'): l.texto(d['sub'], .6, 1.72, 11.8, .5, 16, minimo=13); top = 2.35
    filas = [d['columnas']] + d['filas']; n = len(d['columnas']); anchos = d.get('anchos') or [1] * n
    disp = 6.35 - top; a = disp / len(filas)
    t = l.s.shapes.add_table(len(filas), n, Inches(.6), Inches(top), Inches(11.7), Inches(disp)).table
    t._tbl.tblPr.find(qn('a:tableStyleId')).text = '{2D5ABB26-0587-4C30-8999-92F81FD0307C}'
    for j, w in enumerate(anchos): t.columns[j].width = Inches(11.7 * w / sum(anchos))
    pt = 16
    while pt > 11 and sum(max(alto_texto(re.sub(r'\*\*', '', str(c)), 11.7 * w / sum(anchos) - .3, pt, i == 0) for c, w in zip(f, anchos)) + .18 for i, f in enumerate(filas)) > disp: pt -= .5
    if pt <= 11: l.avisos.append(f'{l.donde}: tabla muy cargada')
    for i, f in enumerate(filas):
        t.rows[i].height = Inches(a)
        for j, c in enumerate(f):
            ce = t.cell(i, j); ce.fill.solid(); ce.fill.fore_color.rgb = RGBColor.from_string(AZUL if i == 0 else (BLANCO if i % 2 else LILA))
            ce.vertical_anchor = MSO_ANCHOR.MIDDLE; ce.margin_left = ce.margin_right = Inches(.14); ce.margin_top = ce.margin_bottom = Inches(.05)
            l._llena(ce.text_frame, c, pt, BLANCO if i == 0 else TINTA, i == 0 or j == 0, False, 'izq', 0)
    l.cierre(d.get('cierre')); return l

def control(d, L, ses):
    l = L(); l.titulo(d.get('titulo', 'Antes de seguir, revisen')); n = len(d['puntos']); a = min(.95, 4.4 / n)
    for i, c in enumerate(d['puntos']):
        y = 2.0 + i * a; l.caja(.65, y + a / 2 - .27, .4, .4, BLANCO, AZUL, radio=.05)
        l.texto(c, 1.35, y, 10.8, a - .1, 19, TINTA, vert='med', minimo=14)
    l.cierre(d.get('cierre')); return l

def pausa(d, L, ses):
    l = L('noche'); l.titulo(d['titulo'], .9, 2.1, 11, 1.2, 54)
    l.minutos(d['dura'], .92, 3.55, 22)
    if d.get('sub'): l.texto(d['sub'], .92, 4.5, 10.5, 1.7, 22, BLANCO, minimo=15)
    return l

def numero(d, L, ses):
    """Un número grande con su explicación y su fuente."""
    l = L(); l.titulo(d['titulo'], h=.8, pt=30)
    l.texto(d['numero'], .55, 2.1, 6, 2.7, 130 if len(d['numero']) < 5 else 84, AZUL, True, vert='med')
    l.texto(d['texto'], 6.9, 2.4, 5.4, 3.2, 22, TINTA, vert='arr', minimo=15)
    if d.get('fuente'): l.texto('Fuente: ' + d['fuente'], .6, 6.75, 11.4, .35, 11, GRIS, minimo=9)
    return l

TIPOS = {f.__name__: f for f in (portada, bienvenida, frase, mapa, cuatro, tarjetas, dos, objetivos, agenda, prompt,
                                 actividad, ronda, demo, imagen, tabla, control, pausa, numero)}


# ---------- tiempos y guion ----------
def reloj(m):
    s = round(m * 60); return f'{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}'

def palabras_dichas(g):
    return len(re.sub(r'\[[^\]]*\]', ' ', g).split())

def datos():
    """Los datos por llenar, de fuente/enlaces.yaml."""
    return yaml.safe_load((FUENTE / 'enlaces.yaml').read_text('utf8'))

def dato(d):
    return str(d.get('valor') or '').strip() or str(d['reserva']).strip()

def llenar(x, ds, usadas, avisos, n):
    """Cambia cada {{clave}} por su valor o, si todavía no hay, por su texto de reserva."""
    if isinstance(x, dict): return {k: llenar(v, ds, usadas, avisos, n) for k, v in x.items()}
    if isinstance(x, list): return [llenar(v, ds, usadas, avisos, n) for v in x]
    if not isinstance(x, str): return x
    if re.search(r'\[comprobar antes', x, re.I): avisos.append(f'S{n}: queda un «[Comprobar antes…]» en: {x.strip()[:60]}')
    def una(m):
        if m[1] not in ds: avisos.append(f'S{n}: {{{{{m[1]}}}}} no está en enlaces.yaml'); return m[0]
        if m[1] not in usadas: usadas.append(m[1])
        return dato(ds[m[1]])
    return re.sub(r'\{\{\s*(\w+)\s*\}\}', una, x)

def leer(n):
    avisos, usadas = [], []
    ses = llenar(yaml.safe_load((FUENTE / f's{n}.yaml').read_text('utf8')), datos(), usadas, avisos, n); ses['datos'] = usadas
    bloques = {b['id']: b for b in ses['bloques']}; t = 0; suma = {k: 0 for k in bloques}; orden = []
    for i, l in enumerate(ses['laminas'], 1):
        d = f'S{n} lámina {i} ({l.get("tipo")})'
        if l.get('tipo') not in TIPOS: avisos.append(f'{d}: tipo desconocido'); continue
        if l.get('bloque') not in bloques: avisos.append(f'{d}: bloque desconocido {l.get("bloque")}'); continue
        if not l.get('guion'): avisos.append(f'{d}: sin guion')
        l['n'], l['inicio'] = i, t; t += l['min']; suma[l['bloque']] += l['min']
        if l['bloque'] not in orden: orden.append(l['bloque'])
        elif orden[-1] != l['bloque']: avisos.append(f'{d}: el bloque {l["bloque"]} aparece partido')
        p = palabras_dichas(l.get('guion', ''))
        if p / PALABRAS_POR_MIN > l['min'] * 1.1: avisos.append(f'{d}: {p} palabras no caben en {l["min"]} min')
    for l in ses['laminas']:
        if l.get('tipo') in ('actividad', 'ronda', 'demo', 'pausa') and not l.get('operacion'):
            avisos.append(f'S{n} lámina {l.get("n")} ({l["tipo"]}): falta operacion')
        if re.search(r'(de|en) (tus|las|sus) notas|chat general', l.get('guion', '') + str(l.get('operacion', '')), re.I):
            avisos.append(f'S{n} lámina {l.get("n")}: remite a unas notas o al chat general; pon el texto en chat')
    if not ses.get('preparar'): avisos.append(f'S{n}: falta la lista preparar')
    for k, b in bloques.items():
        if abs(suma[k] - b['min']) > .01: avisos.append(f'S{n} bloque {k}: las láminas suman {suma[k]:g} y el bloque dice {b["min"]}')
    if orden != list(bloques): avisos.append(f'S{n}: el orden de los bloques no es el de las láminas')
    if abs(t - 120) > .01: avisos.append(f'S{n}: suma {t:g} minutos, no 120')
    return ses, avisos

def extra(d):
    t = f'\n\nOPERACIÓN: {d["operacion"].strip()}' if d.get('operacion') else ''
    if d.get('chat'): t += f'\n\n{"ANUNCIO A TODAS LAS SALAS" if d.get("chat_a") == "salas" else "PEGAR EN EL CHAT"}:\n{d["chat"].strip()}'
    return t

def hora(m):
    s = 19 * 60 + 30 + m; return f'{int(s // 60)}:{int(s % 60):02d}'

def operacion(ses):
    """La hoja de quien opera la clase: preparación, qué hacer y qué pegar, en orden y con hora."""
    n = ses['sesion']; md = [f'# Sesión {n}: {ses["titulo"]} · hoja de operación\n', '## Antes de clase\n']
    md += [f'{i}. {p}' for i, p in enumerate(ses.get('preparar', []), 1)]
    if ses.get('datos'):
        ds = datos(); md.append('\n## Datos de esta sesión\n\nSe llenan en `fuente/enlaces.yaml`. Donde dice FALTA, sale el texto de reserva.\n')
        md += [f'- {ds[k]["que"]} ' + (f'**{dato(ds[k])}**' if str(ds[k].get("valor") or "").strip() else f'**FALTA.** Lo da: {ds[k]["quien"]}. Reserva: «{dato(ds[k])}»') for k in ses['datos']]
    md.append('\n## Durante la clase\n')
    for d in ses['laminas']:
        texto = d.get('chat') or (d.get('prompt') if d.get('tipo') == 'prompt' else None)
        if not texto and not d.get('operacion'): continue
        md.append(f'### {hora(d["inicio"])} · lámina {d["n"]} · {d.get("titulo") or d["tipo"].capitalize()}\n')
        if d.get('operacion'): md.append(d['operacion'].strip() + '\n')
        if texto: md.append(('Anuncio a todas las salas' if d.get('chat_a') == 'salas' else 'Pegar en el chat') + f':\n\n```text\n{texto.strip()}\n```\n')
    return '\n'.join(md)

def hojas(ses):
    """Las hojas de sala salen de las láminas de cada actividad: no hay un segundo texto que mantener."""
    r = []
    for b in ses['bloques']:
        ls = [l for l in ses['laminas'] if l.get('bloque') == b['id']]
        acts = [l for l in ls if l['tipo'] == 'actividad']
        if not any(l['tipo'] == 'ronda' and not str(l.get('ronda', '')).startswith('del grupo') for l in ls): continue  # lo que se hace en grupo no lleva hoja de sala
        r.append({'sesion': ses['sesion'], 'titulo': acts[0]['titulo'] if acts else b['nombre'], 'dura': f'{b["min"]:g}',
                  'archivo': str(SALIDA / 'hojas' / f'M4-S{ses["sesion"]}-{b["id"]}.png'),
                  'partes': [{k: l[k] for k in ('prompt', 'ronda', 'titulo', 'dura', 'pantalla', 'equipo', 'listo', 'pantalla_titulo', 'equipo_titulo') if k in l}
                             for l in ls if l['tipo'] in ('prompt', 'ronda')]})
    return r

def armar(n, solo_revisar=False):
    ses, avisos = leer(n); deck = Presentation(); deck.slide_width, deck.slide_height = Emu(12192000), Emu(6858000)
    deck.core_properties.title = f'Módulo 4 · Sesión {n}: {ses["titulo"]}'; deck.core_properties.author = 'Colectivo 23'
    md = [f'# Sesión {n}: {ses["titulo"]}\n', f'{ses.get("resultado", "")}\n']; bloque = None
    if ses.get('preparar'): md.append('## Antes de clase\n\n' + '\n'.join(f'{i}. {p}' for i, p in enumerate(ses['preparar'], 1)) + '\n')
    nombres = {b['id']: b for b in ses['bloques']}
    for d in ses['laminas']:
        if d.get('tipo') not in TIPOS or 'n' not in d: continue
        L = lambda fondo='claro', **k: Lamina(deck, fondo, encabezado=(d['tipo'] != 'actividad'), avisos=avisos, donde=f'S{n} lámina {d["n"]}', **k)
        try: l = TIPOS[d['tipo']](d, L, ses)
        except (KeyError, TypeError, ValueError) as e:
            avisos.append(f'S{n} lámina {d["n"]} ({d["tipo"]}): {type(e).__name__} {e}'); continue
        cab = f'GUION EN VIVO ({reloj(d["inicio"])} · ≈{reloj(d["min"])[2:]})'
        l.s.notes_slide.notes_text_frame.text = f'{cab}\n\n{d.get("guion", "").strip()}{extra(d)}'
        if d['bloque'] != bloque:
            bloque = d['bloque']; b = nombres[bloque]
            md.append(f'\n## {b["nombre"]} · {b["min"]} min{" · no se corta" if b.get("fijo") else ""}\n')
        nom = d.get('titulo') or (ses['titulo'] if d['tipo'] == 'portada' else d['tipo'].capitalize())
        md.append(f'### {d["n"]}. {nom}\n\n`{reloj(d["inicio"])}` · {d["min"]:g} min\n\n{d.get("guion", "").strip()}{extra(d)}\n')
    if not solo_revisar:
        SALIDA.mkdir(exist_ok=True)
        deck.save(SALIDA / f'M4-S{n}.pptx'); (SALIDA / f'M4-S{n}-guion.md').write_text('\n'.join(md), 'utf8')
        (SALIDA / f'M4-S{n}-operacion.md').write_text(operacion(ses), 'utf8'); hs = hojas(ses)
        if hs:
            (SALIDA / 'hojas').mkdir(exist_ok=True)
            with tempfile.NamedTemporaryFile('w', suffix='.json', encoding='utf8') as f:
                json.dump(hs, f); f.flush(); x = subprocess.run(['node', str(AQUI / 'hojas.js'), f.name], capture_output=True, text=True)
            if x.returncode: avisos.append(f'S{n}: no salieron las hojas de sala: {x.stderr.strip()[:200]}')
    return ses, avisos

def minuto_a_minuto(todas):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    wb = Workbook(); r = wb.active; r.title = 'Resumen'
    r.append(['Nro Sesión', 'Fecha', 'Nombre Sesión', 'Outcome Sesión', 'Temas', 'Actividades', 'Minutos de manos a la obra', 'Tarea', 'Notas'])
    for s in todas:
        r.append([s['sesion'], str(s['fecha']), s['titulo'], s['resultado'], '\n'.join(s.get('temas', [])), '\n'.join(s.get('actividades', [])),
                  sum(b['min'] for b in s['bloques'] if b.get('manos')), s.get('tarea', ''), s.get('notas', '')])
        h = wb.create_sheet(f'S{s["sesion"]}')
        h.append(['Hora', 'Duración (mins)', 'No negociable', 'Tema Macro', 'Descripción', 'Materiales']); t = 0
        for b in s['bloques']:
            ns = [l['n'] for l in s['laminas'] if l.get('bloque') == b['id']]; m = 19 * 60 + 30 + t
            h.append([f'{int(m // 60)}:{int(m % 60):02d}', b['min'], 'Sí' if b.get('fijo') else '', b['nombre'], b.get('descripcion', ''),
                      f'Slides {ns[0]}–{ns[-1]}' if len(ns) > 1 else (f'Slide {ns[0]}' if ns else '')]); t += b['min']
        h.append(['Total', t])
    for h in wb:
        for c in h[1]: c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor=AZUL)
        for f in h.iter_rows():
            for c in f: c.alignment = Alignment(wrap_text=True, vertical='top')
        for k, w in zip('ABCDEFGHI', (11, 16, 26, 44, 44, 44, 18, 44, 44) if h.title == 'Resumen' else (9, 14, 14, 34, 70, 18)): h.column_dimensions[k].width = w
        h.freeze_panes = 'A2'
    wb.save(SALIDA / 'M4-minuto-a-minuto.xlsx')

if __name__ == '__main__':
    nums = [int(a) for a in sys.argv[1:] if a.isdigit()] or [n for n in range(1, 7) if (FUENTE / f's{n}.yaml').exists()]
    todas, malos = [], 0
    for n in nums:
        s, av = armar(n, '--revisar' in sys.argv); todas.append(s); malos += len(av)
        print(f'S{n}: {len(s["laminas"])} láminas, {sum(palabras_dichas(l.get("guion", "")) for l in s["laminas"])} palabras de guion, '
              f'{sum(b["min"] for b in s["bloques"] if b.get("manos")):g} min de manos a la obra, {len(av)} avisos')
        for a in av: print('  -', a)
    if len(nums) == 6 and '--revisar' not in sys.argv: minuto_a_minuto(todas)
    faltan = [k for k, d in datos().items() if not str(d.get('valor') or '').strip()]
    print(f'Datos por llenar en fuente/enlaces.yaml: {len(faltan)}' + (f' ({", ".join(faltan)}). Mientras tanto sale su texto de reserva.' if faltan else '.'))
    sys.exit(1 if malos else 0)
