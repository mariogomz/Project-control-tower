"""Lleva a la carpeta de rescate las piezas y las guías de la de arranque. Uso: python3 modulo4/cimientos/a-rescate.py

No toca lo que construyó el equipo en rescate/torre.html, ni su LEEME.md, ni .claude/settings.json."""
import re
import shutil
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DE, A = BASE / "arranque", BASE / "rescate"
nueva = (DE / "torre.html").read_text(encoding="utf-8")
torre = (A / "torre.html").read_text(encoding="utf-8")
PIEZAS = [
    r"/\* ===== PIEZA ESTILO.*?</style>",
    r"// PIEZA «Guardar».*?</script>",
    r"// PIEZA «Ayuda».*?</script>",
    r'<script type="application/json" id="ejemplo-faro">.*?</script>',
    r"// PIEZA «Revisión».*?</script>",
]
for p in PIEZAS:
    trozo = re.search(p, nueva, re.S).group(0)
    torre, veces = re.subn(p, lambda _: trozo, torre, count=1, flags=re.S)
    assert veces == 1, p
(A / "torre.html").write_text(torre, encoding="utf-8")
copiados = 0
for f in DE.rglob("*"):
    r = f.relative_to(DE)
    if f.is_dir() or str(r) in ("torre.html", "LEEME.md") or r.name.startswith("settings"):
        continue
    d = A / r
    if not d.exists() or d.read_bytes() != f.read_bytes():
        d.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(f, d)
        copiados += 1
print(f"rescate: {len(PIEZAS)} piezas al día, {copiados} archivos copiados")
