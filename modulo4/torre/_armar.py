"""Junta las partes en una sola página: python3 modulo4/torre/_armar.py"""
import json
from pathlib import Path

AQUI = Path(__file__).parent
leer = lambda n: (AQUI / "partes" / n).read_text(encoding="utf-8")
ejemplo = json.dumps(json.loads((AQUI / "ejemplo-faro.json").read_text(encoding="utf-8")), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
pagina = leer("base.html")
for marca, texto in (("/*ESTILO*/", leer("estilo.css")), ("/*MOTOR*/", leer("motor.js")), ("/*EJEMPLO*/", ejemplo), ("/*ALMACEN*/", leer("almacen.js")), ("/*FORMAS*/", leer("formas.js")), ("/*PANTALLAS*/", leer("pantallas.js"))):
    if marca != "/*ESTILO*/":
        assert "</script" not in texto.lower(), marca
    pagina = pagina.replace(marca, texto, 1)
(AQUI / "torre.html").write_text(pagina, encoding="utf-8")
print("torre.html", len(pagina) // 1024, "KB")
