"""Arma arranque/torre.html, la página con la que empiezan los equipos. Uso: python3 modulo4/cimientos/armar.py"""
import json
from pathlib import Path

AQUI = Path(__file__).resolve().parent
leer = lambda ruta: (AQUI / ruta).read_text(encoding="utf-8").strip()
# El ejemplo de Faro sale de la torre del curso: se copia a datos/ y también viaja dentro de la página.
faro = leer("../torre/ejemplo-faro.json")
(AQUI / "../arranque/datos/ejemplo-faro.json").write_text(faro, encoding="utf-8")
faro = json.dumps(json.loads(faro), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
estilo = leer("../torre/partes/estilo.css").replace("--teal", "--acento")
pagina = f"""<!DOCTYPE html>
<html lang="es-419">
<head>
<meta charset="utf-8">
<title>Torre de control</title>
<meta name="claude:search" content="Torre de control de un proyecto: indicadores, riesgos, cambios y decisiones de la semana.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&display=swap">
<style>
/* ===== PIEZA ESTILO: no la edites. referencia/aspecto.html muestra cómo se usa cada clase. ===== */
{estilo}
</style>
<style>
/* ===== TU ESTILO: el color de tu equipo y lo que agregues. ===== */
/* :root {{ --acento: #0b6169; }} */
</style>
</head>
<body>
<div id="app">
<header id="barra" class="ancho"></header>
<nav id="menu" class="ancho" aria-label="Las cuatro preguntas"></nav>
<main id="vista" class="ancho"><p class="cargando" role="status">Abriendo los datos…</p></main>
</div>
<div id="cajon"></div>
<div id="aviso" class="aviso" role="status" aria-live="polite"></div>
<script>
{leer("guardar.js")}
</script>
<script>
{leer("ayudas.js")}
</script>
<script type="application/json" id="ejemplo-faro">{faro}</script>
<script>
{leer("pruebas.js")}
</script>
<script>
// ===== TU TORRE: aquí construyes. =====
'use strict';
{leer("inicio.js")}
</script>
</body>
</html>
"""
(AQUI / "../arranque/torre.html").write_text(pagina, encoding="utf-8")
print(f"arranque/torre.html · {len(pagina) // 1024} KB")
