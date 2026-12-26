"""Convierte ejemplos/faro en el respaldo de ejemplo que carga la torre (ejemplo-faro.json)."""
import csv, json, pathlib
aqui = pathlib.Path(__file__).parent
faro = aqui.parents[1] / "ejemplos" / "faro"
def filas(r):
    with open(faro / r, encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))
def n(v):
    if v in ("", None): return None
    x = float(v); return int(x) if x.is_integer() else x
NUM = {"semana","valor","linea_base","meta","ambar","rojo","cadencia_semanas","desde_semana","probabilidad","impacto","semana_impacto","semana_prueba","semana_plan","peso","avance","semana_pronostico"}
lim = lambda f: {k: (n(v) if k in NUM else v) for k, v in f.items()}
refs = lambda t: [x for x in (t or "").split(";") if x]
m = json.loads((faro / "pos.json").read_text(encoding="utf-8"))
ficha = {k: ("\n".join(v) if isinstance(v, list) and k != "condiciones_corte" else v) for k, v in m.items() if k not in ("nota", "equipo", "permisos")}
ficha.update(id="principal", ejemplo=True, semana_vista=6)
d = {"ficha": ficha}
for c in ("indicadores", "riesgos", "supuestos"):
    d[c] = {f["id"]: lim(f) for f in filas(f"registros/{c}.csv")}
d["permisos"] = {f"P{i}": {"id": f"P{i}", **f} for i, f in enumerate(filas("registros/permisos.csv"), 1)}
d["decisiones"] = {f"D{i}": {"id": f"D{i}", **lim(f), "refs": refs(f["refs"])} for i, f in enumerate(filas("registros/decisiones.csv"), 1)}
d["hitos"] = {f["id"]: lim(f) for f in filas("plan/hitos.csv")}
d["mediciones"] = {f"{f['semana']}-{f['indicador']}": {"id": f"{f['semana']}-{f['indicador']}", **lim(f)} for f in filas("pulso/mediciones.csv")}
d["avance"] = {f"{f['semana']}-{f['hito']}": {"id": f"{f['semana']}-{f['hito']}", **lim(f)} for f in filas("pulso/hitos.csv")}
gasto = {}
for f in filas("plan/presupuesto.csv"): gasto.setdefault(f["semana"], {})["planeado"] = n(f["plan_acumulado"])
for f in filas("pulso/gasto.csv"): gasto.setdefault(f["semana"], {})["gastado"] = n(f["real_acumulado"])
d["gasto"] = {k: {"id": k, "semana": int(k), **v} for k, v in gasto.items()}
d["senales"], d["cambios"] = {}, {}
for f in filas("pulso/bitacora.csv"):
    w = int(f["semana"])
    if f["tipo"] == "senal":
        i = f"N{len(d['senales'])+1}"; d["senales"][i] = {"id": i, "semana": w, "refs": refs(f["ref"]), "texto": f["texto"], "fuente": f["fuente"]}
    elif f["tipo"] in ("supuesto", "riesgo"):
        for r in refs(f["ref"]):
            d["supuestos" if f["tipo"] == "supuesto" else "riesgos"][r].setdefault("historia", []).append({"semana": w, "estado": f["estado"], "nota": f["texto"]})
    elif f["tipo"] == "cambio":
        print("cambio en bitácora:", w, f["texto"][:150])
(aqui / "ejemplo-faro.json").write_text(json.dumps({"formato": "torre-1", "datos": d}, ensure_ascii=False, indent=1), encoding="utf-8")
print({k: len(v) for k, v in d.items()})
