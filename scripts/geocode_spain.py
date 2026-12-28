#!/usr/bin/env python3
"""
Geocodificador offline para el Observatorio Startup (fenix.ninja).
Lee data/spain_companies_seed.json, consulta CartoCiudad (IGN España) y
OpenStreetMap Nominatim como respaldo (con caché local en data/.geocode_cache.json),
preserva las capas/ecosistemas importados en js/map_data.js (Lanzadera, BIND,
Conector, CSV Validado, infrastructure, ccaaSummary) y los enriquecimientos de
registros seed, valida que las coordenadas pertenezcan a España y genera js/map_data.js.

Uso:
  python3 scripts/geocode_spain.py           # Geocodifica nuevas direcciones y genera js/map_data.js
  python3 scripts/geocode_spain.py --check   # Valida js/map_data.js, unicidad de IDs y cobertura sin red
"""
import argparse
import json
import math
import re
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEED_PATH = ROOT / "data" / "spain_companies_seed.json"
CACHE_PATH = ROOT / "data" / ".geocode_cache.json"
OUT_JS_PATH = ROOT / "js" / "map_data.js"

USER_AGENT = "ObservatorioStartupFenixNinja/1.0 (https://fenix.ninja)"
SEED_GEOCODERS = ("CartoCiudad IGN", "OSM Nominatim")
CATALAN_SPEAKING_CCAA = {"Cataluña", "Comunitat Valenciana", "Illes Balears"}


def in_spain_bbox(lat: float, lng: float) -> bool:
    """Valida Península + Baleares, Canarias y Ceuta/Melilla."""
    peninsula_baleares = 35.8 <= lat <= 43.9 and -9.5 <= lng <= 4.5
    canarias = 27.5 <= lat <= 29.6 and -18.3 <= lng <= -13.3
    ceuta_melilla = 35.1 <= lat <= 36.0 and -5.5 <= lng <= -2.8
    return peninsula_baleares or canarias or ceuta_melilla


def norm_name(s: str) -> str:
    s = (s or "").lower().strip()
    s = re.sub(r"\([^)]*\)", "", s)
    s = s.replace("s.l.", "").strip()
    s = re.sub(r"[^a-z0-9áéíóúñ]+", " ", s)
    return s.strip()


def load_existing_map_data() -> dict | None:
    if not OUT_JS_PATH.exists():
        return None
    text = OUT_JS_PATH.read_text(encoding="utf-8")
    prefix = "window.OBSERVATORIO_MAP_DATA = "
    idx = text.find(prefix)
    if idx == -1:
        return None
    raw = text[idx + len(prefix):].strip().rstrip(";")
    return json.loads(raw)


def fetch_json(url: str, timeout: int = 10):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8", errors="replace").strip()
        # CartoCiudad findJsonp puede devolver callback(...) si no se pasa sin callback, o JSON puro
        if raw.startswith("callback(") and raw.endswith(")"):
            raw = raw[len("callback("):-1]
        return json.loads(raw)


def geocode_cartociudad(query: str):
    qs = urllib.parse.urlencode({"q": query, "limit": 1})
    url = f"https://www.cartociudad.es/geocoder/api/geocoder/findJsonp?{qs}"
    try:
        data = fetch_json(url, timeout=8)
        if isinstance(data, list) and data:
            item = data[0]
            lat = float(item.get("lat", 0))
            lng = float(item.get("lng", 0))
            if in_spain_bbox(lat, lng):
                tip = str(item.get("type", "")).lower()
                precision = "exacta" if "portal" in tip or "calle" in tip or "address" in tip else "municipio"
                return {"lat": round(lat, 6), "lng": round(lng, 6), "precision_geo": precision, "provider": "CartoCiudad IGN"}
    except Exception:
        return None
    return None


def geocode_nominatim(query: str):
    qs = urllib.parse.urlencode({"q": query, "format": "json", "limit": 1, "countrycodes": "es"})
    url = f"https://nominatim.openstreetmap.org/search?{qs}"
    try:
        data = fetch_json(url, timeout=10)
        if isinstance(data, list) and data:
            item = data[0]
            lat = float(item.get("lat", 0))
            lng = float(item.get("lon", 0))
            if in_spain_bbox(lat, lng):
                cls = str(item.get("class", "")).lower()
                typ = str(item.get("type", "")).lower()
                is_street = cls in ("building", "highway", "amenity", "office") or typ in ("house", "building", "yes", "residential")
                return {"lat": round(lat, 6), "lng": round(lng, 6), "precision_geo": "exacta" if is_street else "municipio", "provider": "OSM Nominatim"}
    except Exception:
        return None
    return None


def _expand_street_variants(direccion: str, ccaa: str) -> list[str]:
    """Genera variantes normalizadas para abreviaturas españolas (p. ej. C/ -> Carrer/Calle) sin alterar el registro oficial."""
    variants = []
    if re.search(r"(?i)(?:^|,\s*)c/\s*", direccion):
        primary = "Carrer " if ccaa in CATALAN_SPEAKING_CCAA else "Calle "
        secondary = "Calle " if primary == "Carrer " else "Carrer "
        variants.append(re.sub(r"(?i)(^|,\s*)c/\s*", rf"\1{primary}", direccion))
        variants.append(re.sub(r"(?i)(^|,\s*)c/\s*", rf"\1{secondary}", direccion))
    variants.append(direccion)

    expanded = []
    for v in variants:
        expanded.append(v)
        if "Castell d'Aro" in v and "Castell-Platja d'Aro" not in v:
            expanded.append(v.replace("Castell d'Aro", "Castell-Platja d'Aro"))

    # Deduplicar preservando orden
    out = []
    for v in expanded:
        if v not in out:
            out.append(v)
    return out


def build_queries(item: dict) -> list[tuple[str, bool]]:
    """Devuelve lista de (query, es_direccion_calle) ordenadas de más específica a municipio."""
    direccion = (item.get("direccion") or "").strip()
    municipio = (item.get("municipio") or "").strip()
    provincia = (item.get("provincia") or "").strip()
    ccaa = (item.get("ccaa") or "").strip()

    queries = []
    has_street = bool(direccion and direccion.lower() != municipio.lower() and "," in direccion)
    if has_street:
        for d_var in _expand_street_variants(direccion, ccaa):
            queries.append((f"{d_var}, España", True))

    muni_variants = [municipio] if municipio else []
    if municipio == "Castell d'Aro":
        muni_variants.append("Castell-Platja d'Aro")

    for m_var in muni_variants:
        if m_var and provincia and m_var.lower() != provincia.lower():
            queries.append((f"{m_var}, {provincia}, España", False))
        elif m_var:
            queries.append((f"{m_var}, España", False))

    # Deduplicar preservando orden
    seen_q = set()
    unique_queries = []
    for q, is_street in queries:
        if q not in seen_q:
            seen_q.add(q)
            unique_queries.append((q, is_street))
    return unique_queries


def apply_small_spiral_offset(records: list[dict]):
    """Evita superposición exacta cuando varias empresas comparten centroide de municipio (nunca desplaza precisión 'exacta')."""
    seen = Counter()
    for r in records:
        key = (round(r["lat"], 4), round(r["lng"], 4))
        idx = seen[key]
        seen[key] += 1
        if idx > 0 and r.get("precision_geo") != "exacta":
            angle = idx * 2.39996  # ángulo áureo
            radius = 0.0022 * math.sqrt(idx)
            r["lat"] = round(r["lat"] + radius * math.sin(angle), 6)
            r["lng"] = round(r["lng"] + radius * math.cos(angle), 6)


def merge_seed_enrichments(rec: dict, existing_seed: dict | None):
    """Preserva enriquecimientos aplicados previamente sobre registros seed (programa Lanzadera, hitos enriquecidos)."""
    if not existing_seed:
        return
    if existing_seed.get("programa") and not rec.get("programa"):
        rec["programa"] = existing_seed["programa"]

    existing_hito = (existing_seed.get("hito_valoracion") or "").strip()
    seed_hito = (rec.get("hito_valoracion") or "").strip()
    if (
        existing_hito
        and existing_hito != seed_hito
        and rec.get("fecha_corte", "") <= existing_seed.get("fecha_corte", "")
        and any(tok in existing_hito for tok in ("Val ", "Adquirida", "Serie "))
    ):
        rec["hito_valoracion"] = existing_hito


def generate_js(
    records: list[dict],
    infrastructure: list[dict] | None = None,
    ccaa_summary: list[dict] | None = None,
    existing_layers: list[dict] | None = None,
):
    ccaa_counts = Counter(r["ccaa"] for r in records)
    layer_counts = Counter(r["capa"] for r in records)
    prov_counts = Counter(r["provincia"] for r in records)
    infra_list = infrastructure or []
    summary_list = ccaa_summary or []

    latest_date = max(
        (r.get("fecha_corte", "") for r in records if r.get("fecha_corte")),
        default=date.today().isoformat(),
    )

    meta = {
        "total": len(records),
        "ccaaCubiertas": len(ccaa_counts),
        "provinciasCubiertas": len(prov_counts),
        "fecha_corte": latest_date,
        "fuentes_geo": ["CartoCiudad (IGN España)", "OpenStreetMap Nominatim", "Avisos Legales corporativos"],
        "totalInfraestructura": len(infra_list),
        "totalLanzadera": sum(
            1 for r in records if r.get("programa") == "Lanzadera" or "Lanzadera" in (r.get("geocoder") or "")
        ),
        "totalBIND": sum(
            1 for r in records if r.get("programa") == "BIND" or r.get("geocoder") == "BIND"
        ),
        "totalConector": sum(
            1 for r in records if r.get("programa") == "Conector" or r.get("geocoder") == "Conector"
        ),
    }

    layers = existing_layers or [
        {"id": "emergente_enisa", "label": "Capa A · Emergentes / ENISA", "desc": "Startups jóvenes y empresas emergentes en las 17 CC. AA."},
        {"id": "scaleup_vc", "label": "Capa B · Scaleups & VC", "desc": "Scaleups, unicornios y exits respaldados por capital riesgo."},
        {"id": "tech_consolidada", "label": "Capa C · Tech Consolidada / Bootstrapped", "desc": "Tecnológicas y SaaS consolidados sin depender de megarrondas VC."},
    ]

    payload = {
        "meta": meta,
        "layers": layers,
        "countsByLayer": dict(layer_counts),
        "countsByCCAA": dict(sorted(ccaa_counts.items())),
        "companies": records,
    }
    if infra_list:
        payload["infrastructure"] = infra_list
    if summary_list:
        payload["ccaaSummary"] = summary_list

    js_content = (
        "/* ==========================================================================\n"
        "   Dataset Geolocalizado de España (17 CC. AA. + Ceuta y Melilla) · fenix.ninja\n"
        "   Incluye catálogos públicos de Lanzadera, BIND (SPRI) y Conector\n"
        "   ========================================================================== */\n\n"
        "window.OBSERVATORIO_MAP_DATA = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
    )
    OUT_JS_PATH.write_text(js_content, encoding="utf-8")


def run_geocode():
    seed = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}
    existing_payload = load_existing_map_data() or {}
    existing_companies = existing_payload.get("companies", [])
    existing_infra = existing_payload.get("infrastructure", [])
    existing_summary = existing_payload.get("ccaaSummary", [])
    existing_layers = existing_payload.get("layers")

    existing_seed_by_id = {}
    existing_seed_by_norm = {}
    for c in existing_companies:
        if c.get("geocoder") in SEED_GEOCODERS:
            existing_seed_by_id[c["id"]] = c
            existing_seed_by_norm[norm_name(c.get("nombre", ""))] = c

    seed_records = []
    for idx, item in enumerate(seed, start=1):
        rec = dict(item)
        if not rec.get("id"):
            rec["id"] = f"ES_MAP_{idx:03d}"

        existing_match = existing_seed_by_id.get(rec["id"]) or existing_seed_by_norm.get(norm_name(rec.get("nombre", "")))
        merge_seed_enrichments(rec, existing_match)

        queries = build_queries(item)
        hit = None
        for q, is_street in queries:
            if q in cache:
                hit = cache[q]
                break
            hit = geocode_cartociudad(q)
            if not hit:
                time.sleep(1.05)
                hit = geocode_nominatim(q)
            if hit:
                if not is_street:
                    hit = dict(hit)
                    hit["precision_geo"] = "municipio"
                cache[q] = hit
                break

        if not hit:
            print(f"[WARN] No se pudo geocodificar: {item['id']} {item['nombre']} ({queries})", file=sys.stderr)
            continue

        rec["lat"] = hit["lat"]
        rec["lng"] = hit["lng"]
        rec["precision_geo"] = hit["precision_geo"]
        rec["geocoder"] = hit["provider"]
        seed_records.append(rec)

    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    apply_small_spiral_offset(seed_records)

    seed_norms = {norm_name(r.get("nombre", "")) for r in seed_records}
    preserved_non_seed = []
    for c in existing_companies:
        if c.get("geocoder") in SEED_GEOCODERS:
            continue
        if norm_name(c.get("nombre", "")) in seed_norms:
            continue
        preserved_non_seed.append(dict(c))

    # Numerar entradas no-seed preservadas de forma continua después del bloque seed
    next_id_num = max(
        len(seed_records),
        max((int(r["id"].split("_")[-1]) for r in seed_records if r["id"].split("_")[-1].isdigit()), default=len(seed_records)),
    ) + 1
    for rec in preserved_non_seed:
        rec["id"] = f"ES_MAP_{next_id_num:03d}"
        next_id_num += 1

    all_records = seed_records + preserved_non_seed
    generate_js(all_records, existing_infra, existing_summary, existing_layers)
    print(
        f"✅ Geocodificadas {len(seed_records)}/{len(seed)} seed + {len(preserved_non_seed)} ecosistema = "
        f"{len(all_records)} empresas en {len(set(r['ccaa'] for r in all_records))} CC. AA. → {OUT_JS_PATH}"
    )


def run_check():
    if not OUT_JS_PATH.exists():
        print(f"❌ No existe {OUT_JS_PATH}", file=sys.stderr)
        sys.exit(1)
    text = OUT_JS_PATH.read_text(encoding="utf-8")
    prefix = "window.OBSERVATORIO_MAP_DATA = "
    idx = text.find(prefix)
    if idx == -1:
        print("❌ Formato inválido en js/map_data.js", file=sys.stderr)
        sys.exit(1)
    raw = text[idx + len(prefix):].strip().rstrip(";")
    data = json.loads(raw)
    companies = data.get("companies", [])
    ids = [c.get("id") for c in companies]
    dup_ids = [item_id for item_id, cnt in Counter(ids).items() if cnt > 1]
    if dup_ids:
        print(f"❌ IDs duplicados en js/map_data.js: {dup_ids[:10]}", file=sys.stderr)
        sys.exit(1)
    bad = [c["id"] for c in companies if not in_spain_bbox(c["lat"], c["lng"])]
    ccaas = {c["ccaa"] for c in companies}
    if bad:
        print(f"❌ Coordenadas fuera de España: {bad}", file=sys.stderr)
        sys.exit(1)
    if len(ccaas) < 17:
        print(f"❌ Faltan CC. AA. (solo {len(ccaas)}/17)", file=sys.stderr)
        sys.exit(1)
    print(f"✅ Check OK: {len(companies)} empresas, {len(ccaas)}/17 CC. AA., todas las coordenadas dentro de España.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if args.check:
        run_check()
    else:
        run_geocode()
