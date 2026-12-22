#!/usr/bin/env python3
"""
Geocodificador offline para el Observatorio Startup (fenix.ninja).
Lee data/spain_companies_seed.json, consulta CartoCiudad (IGN España) y
OpenStreetMap Nominatim como respaldo (con caché local en data/.geocode_cache.json),
valida que las coordenadas pertenezcan a España y genera js/map_data.js.

Uso:
  python3 scripts/geocode_spain.py           # Geocodifica nuevas direcciones y genera js/map_data.js
  python3 scripts/geocode_spain.py --check   # Valida js/map_data.js y cobertura sin llamadas de red
"""
import argparse
import json
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEED_PATH = ROOT / "data" / "spain_companies_seed.json"
CACHE_PATH = ROOT / "data" / ".geocode_cache.json"
OUT_JS_PATH = ROOT / "js" / "map_data.js"

USER_AGENT = "ObservatorioStartupFenixNinja/1.0 (https://fenix.ninja)"


def in_spain_bbox(lat: float, lng: float) -> bool:
    """Valida Península + Baleares, Canarias y Ceuta/Melilla."""
    peninsula_baleares = 35.8 <= lat <= 43.9 and -9.5 <= lng <= 4.5
    canarias = 27.5 <= lat <= 29.6 and -18.3 <= lng <= -13.3
    ceuta_melilla = 35.1 <= lat <= 36.0 and -5.5 <= lng <= -2.8
    return peninsula_baleares or canarias or ceuta_melilla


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


def build_queries(item: dict) -> list[tuple[str, bool]]:
    """Devuelve lista de (query, es_direccion_calle) ordenadas de más específica a municipio."""
    direccion = (item.get("direccion") or "").strip()
    municipio = (item.get("municipio") or "").strip()
    provincia = (item.get("provincia") or "").strip()
    queries = []
    has_street = bool(direccion and direccion.lower() != municipio.lower() and "," in direccion)
    if has_street:
        queries.append((f"{direccion}, España", True))
    if municipio and provincia and municipio.lower() != provincia.lower():
        queries.append((f"{municipio}, {provincia}, España", False))
    elif municipio:
        queries.append((f"{municipio}, España", False))
    return queries


def apply_small_spiral_offset(records: list[dict]):
    """Evita superposición exacta cuando varias empresas comparten centroide de municipio."""
    import math
    seen = Counter()
    for r in records:
        key = (round(r["lat"], 4), round(r["lng"], 4))
        idx = seen[key]
        seen[key] += 1
        if idx > 0:
            angle = idx * 2.39996  # ángulo áureo
            radius = 0.0022 * math.sqrt(idx)
            r["lat"] = round(r["lat"] + radius * math.sin(angle), 6)
            r["lng"] = round(r["lng"] + radius * math.cos(angle), 6)


def generate_js(records: list[dict]):
    ccaa_counts = Counter(r["ccaa"] for r in records)
    layer_counts = Counter(r["capa"] for r in records)
    prov_counts = Counter(r["provincia"] for r in records)

    payload = {
        "meta": {
            "total": len(records),
            "ccaaCubiertas": len(ccaa_counts),
            "provinciasCubiertas": len(prov_counts),
            "fecha_corte": "2026-12-22",
            "fuentes_geo": ["CartoCiudad (IGN España)", "OpenStreetMap Nominatim", "Avisos Legales corporativos"]
        },
        "layers": [
            {"id": "emergente_enisa", "label": "Capa A · Emergentes / ENISA", "desc": "Startups jóvenes y empresas emergentes en las 17 CC. AA."},
            {"id": "scaleup_vc", "label": "Capa B · Scaleups & VC", "desc": "Scaleups, unicornios y exits respaldados por capital riesgo."},
            {"id": "tech_consolidada", "label": "Capa C · Tech Consolidada / Bootstrapped", "desc": "Tecnológicas y SaaS consolidados sin depender de megarrondas VC."}
        ],
        "countsByLayer": dict(layer_counts),
        "countsByCCAA": dict(sorted(ccaa_counts.items())),
        "companies": records
    }

    js_content = (
        "/* ==========================================================================\n"
        "   Dataset Geolocalizado de España (17 CC. AA. · 3 Capas) · fenix.ninja\n"
        "   Generado por scripts/geocode_spain.py a partir de data/spain_companies_seed.json\n"
        "   ========================================================================== */\n\n"
        "window.OBSERVATORIO_MAP_DATA = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
    )
    OUT_JS_PATH.write_text(js_content, encoding="utf-8")


def run_geocode():
    seed = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}

    records = []
    for item in seed:
        rec = dict(item)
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
        records.append(rec)

    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    apply_small_spiral_offset(records)
    generate_js(records)
    print(f"✅ Geocodificadas {len(records)}/{len(seed)} empresas en {len(set(r['ccaa'] for r in records))} CC. AA. → {OUT_JS_PATH}")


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
