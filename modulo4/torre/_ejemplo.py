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
        # La bitácora lo cuenta en un párrafo; la torre separa el impacto en sus cinco ejes.
        d["cambios"]["C1"] = {"id": "C1", "semana": w, "solicitud": "Aviso con fecha estimada y siguiente paso, alimentado por un archivo diario del despacho",
            "quien_pide": f["fuente"], "impacto_alcance": "El aviso agrega fecha estimada y siguiente paso. Primero autos y los siniestros de GIB.",
            "impacto_tiempo": "Los avisos completos pasan de la semana 8 a la 11.", "impacto_costo": "El techo sube de 400,000 a 520,000 MXN.",
            "impacto_riesgo": "Aumenta la dependencia del archivo diario del despacho (R2).", "impacto_valor": "En la prueba las llamadas bajaron 31% con fecha estimada y 9% sin ella.",
            "estado": "aprobado", "decide": "Director de Experiencia del Cliente, con visto bueno de TI", "semana_decision": 7,
            "por_que": "La integración con el despacho no estaba en el estimado y el aviso sin fecha casi no baja las llamadas.",
            "acta": "Aviso con fecha estimada. Techo de 520,000 MXN. Avisos completos en la semana 11."}
        for k in ("D3", "D4"):
            d["decisiones"][k]["refs"].append("C1")
        d["decisiones"]["D4"].update(indicador="I1", revisar=11)
        d["decisiones"]["D3"]["refs"] += ["I2", "I3", "I5"]  # el aviso nuevo se decidió para bajar llamadas, abandono y quejas
        d["decisiones"]["D3"].update(indicador="I2", revisar=11)
        ficha["versiones"] = [{"version": 2, "semana": 7, "cambio": "C1", "techo": 520000, "hito": "H7", "nueva_semana": 11, "que": "Aviso con fecha estimada. Techo de 520,000 MXN. Avisos completos en la semana 11.", "por": "Director de Experiencia del Cliente"}]
        d["peticiones"] = {"Q1": {"id": "Q1", "semana": 7, "pido": "¿Cambiamos el aviso para que diga la fecha estimada y el siguiente paso, y subimos el techo de 400,000 a 520,000 MXN?",
            "a_quien": "Director de Experiencia del Cliente", "para_cuando": 7, "refs": ["C1", "I1", "R1"],
            "opciones": "Seguir con el aviso actual: las llamadas bajan 9%\nAviso con fecha estimada: las llamadas bajan 31%, cuesta 120,000 MXN más y termina en la semana 11",
            "recomendacion": "Aviso con fecha estimada", "estado": "decidida", "semana_cierre": 7, "decision": "D3", "respuesta": "B",
            "dato": {"indicador": "I1", "valor": d["mediciones"]["7-I1"]["valor"], "semana": 7}}}
(aqui / "ejemplo-faro.json").write_text(json.dumps({"formato": "torre-1", "datos": d}, ensure_ascii=False, indent=1), encoding="utf-8")
print({k: len(v) for k, v in d.items()})
