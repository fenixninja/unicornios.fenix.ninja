#!/usr/bin/env python3
"""
Fusiona data/ecosistema_espana_5capas.csv con js/map_data.js existente:
- Conserva direcciones exactas y coordenadas de calle ya geocodificadas.
- Actualiza métricas/notas verificadas de unicornios y exits (Recover, vLex, Preply, Perk, etc.).
- Añade todas las startups regionales faltantes (incluidas Ceuta y Melilla, Álava, Almería, Girona, Reus, Lleida, etc.).
- Añade capa 3 (Infraestructura: CEEI, APTE, Wolaria, BFA/BFFood/BFAero, Hubs) y capa 5 (Resumen CC.AA. + Ceuta/Melilla).
"""
import csv
import json
import math
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "data" / "ecosistema_espana_5capas.csv"
MAP_JS_PATH = ROOT / "js" / "map_data.js"


def norm_name(s: str) -> str:
    return (
        s.lower()
        .replace("(antes travelperk)", "")
        .replace("(perk)", "")
        .replace("travelperk", "perk")
        .replace("theker", "theker")
        .replace("s.l.", "")
        .strip()
    )


def main():
    text = MAP_JS_PATH.read_text(encoding="utf-8")
    prefix = "window.OBSERVATORIO_MAP_DATA = "
    payload = json.loads(text[text.index(prefix) + len(prefix):].strip().rstrip(";"))
    companies = payload["companies"]

    by_norm = {}
    for c in companies:
        by_norm[norm_name(c["nombre"])] = c
        if "perk" in c["nombre"].lower():
            by_norm["perk"] = c
        if "theker" in c["nombre"].lower():
            by_norm["theker robotics"] = c
        if "idealista" in c["nombre"].lower():
            by_norm["idealista"] = c
        if "taxdown" in c["nombre"].lower():
            by_norm["taxdown"] = c
        if "job&talent" in c["nombre"].lower():
            by_norm["jobandtalent"] = c

    rows = list(csv.DictReader(CSV_PATH.open(encoding="utf-8")))
    next_idx = max(int(c["id"].split("_")[-1]) for c in companies) + 1
    infra = []
    ccaa_summary = []

    for r in rows:
        capa = r["capa"]
        sub = r["subcategoria"]
        nombre = r["nombre"].strip()
        lat = float(r["lat"])
        lng = float(r["lon"])

        if capa in ("1_Unicornio_Megarronda_Exit", "2_Startup_Regional"):
            key = norm_name(nombre)
            existing = by_norm.get(key)
            if not existing:
                # Comprobar coincidencia parcial para grupos (p. ej. Lookiero y Kimovil)
                for k in list(by_norm.keys()):
                    if k in key or key in k:
                        if len(k) >= 5:
                            existing = by_norm[k]
                            break

            if existing:
                # Enriquecer hito/estado si la fila CSV trae datos concretos
                met = r["metrica_o_estatus"].strip()
                if "Sin actualización" not in met and ("Val " in met or "Adquirida" in met or "Ronda" in met or "Serie" in met):
                    if existing["nombre"] == "vLex":
                        existing["hito_valoracion"] = f"{met} · {r['notas']}"
                    elif existing["nombre"] == "Preply":
                        existing["hito_valoracion"] = f"{met} · >100k tutores"
                    elif "Recover" in existing["nombre"] or "Cabify" in existing["nombre"] or "Job" in existing["nombre"]:
                        existing["hito_valoracion"] = met
                continue

            # Determinar capa y estado para el observatorio
            if "Unicornio" in sub and "Exit" not in sub:
                mapped_capa, mapped_estado = "scaleup_vc", "Unicornio"
            elif "Exit" in sub:
                mapped_capa, mapped_estado = "scaleup_vc", "Adquirida / Filial"
            elif "Megarronda" in sub or "Scaleup" in sub:
                mapped_capa, mapped_estado = "scaleup_vc", "Activa"
            elif "Historico" in sub:
                mapped_capa, mapped_estado = "tech_consolidada", "Activa (Consolidada)"
            else:
                mapped_capa, mapped_estado = "emergente_enisa", "Activa"

            prec = "exacta" if r["precision_geo"] == "exacta" else "municipio"
            rec = {
                "id": f"ES_MAP_{next_idx:03d}",
                "nombre": nombre,
                "capa": mapped_capa,
                "estado": mapped_estado,
                "vertical": r["sector_o_foco"],
                "municipio": r["ciudad_sede"],
                "provincia": r["provincia"],
                "ccaa": r["ccaa"],
                "direccion": f"{r['ciudad_sede']}, {r['provincia']}",
                "hito_valoracion": f"{r['metrica_o_estatus']} · {r['notas']}".strip(" ·"),
                "lider": "Ver ficha / directorio regional",
                "url": "https://elreferente.es/ecosistema-startup/",
                "fuente_dato": f"Censo ES 2026 ({sub.replace('_', ' ')})",
                "fuente_geo": r["precision_geo"],
                "fecha_corte": "2026-12-22",
                "estado_verificacion": "Verificado",
                "lat": lat,
                "lng": lng,
                "precision_geo": prec,
                "geocoder": "CSV Validado"
            }
            companies.append(rec)
            by_norm[norm_name(nombre)] = rec
            next_idx += 1

        elif capa == "3_Infraestructura_Soporte":
            infra.append({
                "id": f"ES_INF_{len(infra)+1:03d}",
                "nombre": nombre,
                "capa": "infraestructura",
                "estado": sub.replace("_", " "),
                "vertical": r["sector_o_foco"],
                "municipio": r["ciudad_sede"],
                "provincia": r["provincia"],
                "ccaa": r["ccaa"],
                "direccion": f"{r['ciudad_sede']}, {r['provincia']}",
                "hito_valoracion": f"{r['metrica_o_estatus']} · {r['notas']}".strip(" ·"),
                "lider": "Red de soporte APTE / ANCES / Wolaria",
                "url": "https://www.apte.org/",
                "fuente_dato": "APTE / ANCES / Plataforma ONE 2026",
                "fecha_corte": "2026-12-22",
                "lat": lat,
                "lng": lng,
                "precision_geo": "municipio",
                "geocoder": "CSV Validado"
            })

        elif capa == "5_Resumen_CCAA":
            ccaa_summary.append({
                "id": f"CCAA_{len(ccaa_summary)+1:02d}",
                "ccaa": r["nombre"].replace(" (resumen CCAA)", "").replace(" (resumen conjunto)", ""),
                "capital_hub": r["ciudad_sede"],
                "metrica_2025": r["metrica_o_estatus"],
                "notas_2026": r["notas"],
                "lat": lat,
                "lng": lng,
                "fuente_dato": "El Referente / APTE / ENISA 2026",
                "fecha_corte": "2026-12-22"
            })

    # Espiral suave para evitar solapamiento exacto en mismo centroide
    seen = Counter()
    for rec in companies + infra:
        key = (round(rec["lat"], 4), round(rec["lng"], 4))
        idx = seen[key]
        seen[key] += 1
        if idx > 0 and rec.get("precision_geo") != "exacta":
            angle = idx * 2.39996
            radius = 0.0024 * math.sqrt(idx)
            rec["lat"] = round(rec["lat"] + radius * math.sin(angle), 6)
            rec["lng"] = round(rec["lng"] + radius * math.cos(angle), 6)

    ccaa_counts = Counter(c["ccaa"] for c in companies)
    layer_counts = Counter(c["capa"] for c in companies)
    prov_counts = Counter(c["provincia"] for c in companies)

    payload["meta"]["total"] = len(companies)
    payload["meta"]["totalInfraestructura"] = len(infra)
    payload["meta"]["ccaaCubiertas"] = len(ccaa_counts)
    payload["meta"]["provinciasCubiertas"] = len(prov_counts)
    payload["countsByLayer"] = dict(layer_counts)
    payload["countsByCCAA"] = dict(sorted(ccaa_counts.items()))
    payload["companies"] = companies
    payload["infrastructure"] = infra
    payload["ccaaSummary"] = ccaa_summary

    js_content = (
        "/* ==========================================================================\n"
        "   Dataset Geolocalizado de España (17 CC. AA. + Ceuta y Melilla) · fenix.ninja\n"
        "   Sincronizado con data/ecosistema_espana_5capas.csv\n"
        "   ========================================================================== */\n\n"
        "window.OBSERVATORIO_MAP_DATA = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
    )
    MAP_JS_PATH.write_text(js_content, encoding="utf-8")
    print(f"✅ Fusionado: {len(companies)} empresas, {len(infra)} nodos infraestructura, {len(ccaa_summary)} resúmenes CC.AA., {len(ccaa_counts)} territorios, {len(prov_counts)} provincias.")


if __name__ == "__main__":
    main()
