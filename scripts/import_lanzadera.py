#!/usr/bin/env python3
"""
Importa las startups del directorio oficial de Lanzadera (wp-json/wp/v2/startups)
y las fusiona en js/map_data.js respetando las sedes reales ya verificadas y
marcando las nuevas con precision_geo='programa' (Marina de Empresas, Valencia).
"""
import html
import json
import math
import re
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAP_JS_PATH = ROOT / "js" / "map_data.js"
LANZ_CACHE_PATH = ROOT / "data" / "lanzadera_startups.json"

MARINA_LAT = 39.462222
MARINA_LNG = -0.328056


def fetch_json(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "ObservatorioStartupFenixNinja/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace")), resp.headers


def clean_html(raw: str) -> str:
    txt = re.sub(r"<[^>]+>", " ", raw or "")
    txt = html.unescape(txt)
    return re.sub(r"\s+", " ", txt).strip()


def norm(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r"\([^)]*\)", "", s)
    s = re.sub(r"[^a-z0-9áéíóúñ]+", " ", s)
    return s.strip()


def fetch_taxonomy(tax: str) -> dict[int, str]:
    out = {}
    page = 1
    while True:
        try:
            items, headers = fetch_json(f"https://lanzadera.es/wp-json/wp/v2/{tax}?per_page=100&page={page}")
        except Exception:
            break
        if not items:
            break
        for it in items:
            out[it["id"]] = html.unescape(it.get("name", ""))
        total_pages = int(headers.get("X-WP-TotalPages", "1"))
        if page >= total_pages:
            break
        page += 1
    return out


def main():
    sectores_map = fetch_taxonomy("sectores")
    modelos_map = fetch_taxonomy("modelos")
    batch_map = fetch_taxonomy("batch")

    all_posts = []
    page = 1
    while True:
        items, headers = fetch_json(f"https://lanzadera.es/wp-json/wp/v2/startups?per_page=100&page={page}")
        if not items:
            break
        all_posts.extend(items)
        total_pages = int(headers.get("X-WP-TotalPages", "1"))
        if page >= total_pages:
            break
        page += 1

    LANZ_CACHE_PATH.write_text(json.dumps(all_posts, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Descargadas {len(all_posts)} startups de lanzadera.es")

    text = MAP_JS_PATH.read_text(encoding="utf-8")
    prefix = "window.OBSERVATORIO_MAP_DATA = "
    payload = json.loads(text[text.index(prefix) + len(prefix):].strip().rstrip(";"))
    companies = payload["companies"]

    by_norm = {}
    for c in companies:
        by_norm[norm(c["nombre"])] = c

    next_idx = max(int(c["id"].split("_")[-1]) for c in companies) + 1
    tagged_existing = 0
    added = 0
    spiral_idx = 0

    for p in all_posts:
        title = clean_html(p.get("title", {}).get("rendered", ""))
        if not title:
            continue
        key = norm(title)
        existing = by_norm.get(key)
        if not existing and len(key) >= 5:
            for k, comp in by_norm.items():
                if key == k or (len(k) >= 5 and (key in k.split() or k in key.split())):
                    existing = comp
                    break

        if existing:
            existing["programa"] = "Lanzadera"
            tagged_existing += 1
            continue

        sec_names = [sectores_map.get(sid, "") for sid in p.get("sectores", []) if sectores_map.get(sid)]
        mod_names = [modelos_map.get(mid, "") for mid in p.get("modelos", []) if modelos_map.get(mid)]
        batch_names = [batch_map.get(bid, "") for bid in p.get("batch", []) if batch_map.get(bid)]

        vertical = " · ".join(sec_names[:2]) if sec_names else "Startup Lanzadera"
        excerpt = clean_html(p.get("excerpt", {}).get("rendered", ""))
        if len(excerpt) > 135:
            excerpt = excerpt[:132].rstrip() + "…"
        batch_tag = f"Lanzadera ({batch_names[0]})" if batch_names else "Lanzadera"
        mod_tag = f" · {mod_names[0]}" if mod_names else ""
        hito = f"{batch_tag}{mod_tag}" + (f" — {excerpt}" if excerpt else "")

        spiral_idx += 1
        angle = spiral_idx * 2.39996
        radius = 0.00055 * math.sqrt(spiral_idx)
        lat = round(MARINA_LAT + radius * math.sin(angle), 6)
        lng = round(MARINA_LNG + radius * math.cos(angle), 6)

        rec = {
            "id": f"ES_MAP_{next_idx:03d}",
            "nombre": title,
            "capa": "emergente_enisa",
            "programa": "Lanzadera",
            "estado": "Activa",
            "vertical": vertical,
            "municipio": "Valencia",
            "provincia": "Valencia",
            "ccaa": "Comunitat Valenciana",
            "direccion": "Marina de Empresas (Muelle de la Aduana s/n, 46024 Valencia)",
            "hito_valoracion": hito,
            "lider": "Ver ficha en lanzadera.es",
            "url": p.get("link", "https://lanzadera.es/"),
            "fuente_dato": "Lanzadera (directorio oficial)",
            "fuente_geo": "Sede programa Marina de Empresas",
            "fecha_corte": "2026-12-24",
            "estado_verificacion": "Verificado",
            "lat": lat,
            "lng": lng,
            "precision_geo": "programa",
            "geocoder": "Lanzadera / Marina de Empresas"
        }
        companies.append(rec)
        by_norm[key] = rec
        next_idx += 1
        added += 1

    ccaa_counts = Counter(c["ccaa"] for c in companies)
    layer_counts = Counter(c["capa"] for c in companies)
    prov_counts = Counter(c["provincia"] for c in companies)

    payload["meta"]["total"] = len(companies)
    payload["meta"]["totalLanzadera"] = sum(1 for c in companies if c.get("programa") == "Lanzadera")
    payload["meta"]["ccaaCubiertas"] = len(ccaa_counts)
    payload["meta"]["provinciasCubiertas"] = len(prov_counts)
    payload["meta"]["fecha_corte"] = "2026-12-24"
    payload["countsByLayer"] = dict(layer_counts)
    payload["countsByCCAA"] = dict(sorted(ccaa_counts.items()))
    payload["companies"] = companies

    js_content = (
        "/* ==========================================================================\n"
        "   Dataset Geolocalizado de España (17 CC. AA. + Ceuta y Melilla) · fenix.ninja\n"
        "   Incluye directorio activo de Lanzadera (lanzadera.es)\n"
        "   ========================================================================== */\n\n"
        "window.OBSERVATORIO_MAP_DATA = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
    )
    MAP_JS_PATH.write_text(js_content, encoding="utf-8")
    print(f"✅ Lanzadera fusionada: +{added} nuevas, {tagged_existing} existentes etiquetadas. Total en mapa: {len(companies)} empresas.")


if __name__ == "__main__":
    main()
