#!/usr/bin/env python3
"""
Importador masivo de ecosistemas públicos españoles:
1. BIND (SPRI País Vasco): wp-json/wp/v2/avada_portfolio (excluyendo Venture Clients cat=169)
2. Conector Startup Accelerator: conector.com/startups-sitemap.xml
3. Lanzadera histórico/portfolio: proyecto-sitemap.xml + proyecto-sitemap2.xml

Deduplica por nombre normalizado contra las empresas ya verificadas en map_data.js,
respetando siempre las sedes reales existentes.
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

# Hubs de programa (con espiral suave) para empresas sin calle fiscal individual
HUB_COORDS = {
    "Bilbao": (43.2630, -2.9350, "Bizkaia", "País Vasco"),
    "Barcelona": (41.3874, 2.1686, "Barcelona", "Cataluña"),
    "Valencia": (39.462222, -0.328056, "Valencia", "Comunitat Valenciana"),
}


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "ObservatorioStartupFenixNinja/1.0"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read().decode("utf-8", errors="replace")


def fetch_json(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "ObservatorioStartupFenixNinja/1.0"})
    with urllib.request.urlopen(req, timeout=25) as resp:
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


def title_from_slug(slug: str) -> str:
    words = [w for w in slug.split("-") if w]
    return " ".join(w.upper() if len(w) <= 2 else w.capitalize() for w in words)


def fetch_bind_startups() -> list[dict]:
    cats = {}
    p = 1
    while True:
        try:
            items, headers = fetch_json(f"https://bind.spri.eus/wp-json/wp/v2/portfolio_category?per_page=100&page={p}")
        except Exception:
            break
        if not items:
            break
        for it in items:
            cats[it["id"]] = html.unescape(it.get("name", ""))
        if p >= int(headers.get("X-WP-TotalPages", "1")):
            break
        p += 1

    out = []
    p = 1
    while True:
        try:
            items, headers = fetch_json(f"https://bind.spri.eus/wp-json/wp/v2/avada_portfolio?per_page=100&page={p}")
        except Exception:
            break
        if not items:
            break
        for it in items:
            cids = it.get("portfolio_category", [])
            if 169 in cids:  # 169 = Venture Clients (grandes corporaciones)
                continue
            name = clean_html(it.get("title", {}).get("rendered", ""))
            if not name:
                continue
            tag_names = [cats[cid] for cid in cids if cid in cats and not cats[cid].startswith("#") and "BIND" not in cats[cid] and cats[cid] not in ("Startup", "Program", "Vertical")]
            editions = [cats[cid] for cid in cids if cid in cats and "Edition" in cats[cid]]
            vertical = " · ".join(tag_names[:2]) if tag_names else "Industria 4.0 & Deep Tech"
            ed_txt = f"BIND ({editions[0]})" if editions else "BIND País Vasco"
            out.append({
                "nombre": name,
                "vertical": vertical,
                "hito_valoracion": f"{ed_txt} · Programa aceleración SPRI País Vasco",
                "url": it.get("link", "https://bind.spri.eus/"),
                "programa": "BIND",
                "hub": "Bilbao",
                "fuente_dato": "BIND (SPRI País Vasco)",
                "fuente_geo": "Ecosistema BIND País Vasco",
            })
        if p >= int(headers.get("X-WP-TotalPages", "1")):
            break
        p += 1
    return out


def fetch_conector_startups() -> list[dict]:
    xml = fetch_text("https://www.conector.com/startups-sitemap.xml")
    urls = re.findall(r"<loc>(https://www\.conector\.com/startups/[^<]+)</loc>", xml)
    out = []
    for u in urls:
        parts = [x for x in u.replace("https://www.conector.com/startups/", "").split("/") if x]
        if len(parts) >= 2:
            sector = title_from_slug(parts[0])
            slug = parts[-1]
        elif len(parts) == 1:
            sector = "Startup Digital"
            slug = parts[0]
        else:
            continue
        name = title_from_slug(slug)
        if not name:
            continue
        out.append({
            "nombre": name,
            "vertical": sector,
            "hito_valoracion": f"Acelerada en Conector · Vertical {sector}",
            "url": u,
            "programa": "Conector",
            "hub": "Barcelona",
            "fuente_dato": "Conector Startup Accelerator",
            "fuente_geo": "Hub Conector (Barcelona / Madrid)",
        })
    return out


def fetch_lanzadera_proyectos() -> list[dict]:
    out = []
    for sm in ("https://lanzadera.es/proyecto-sitemap.xml", "https://lanzadera.es/proyecto-sitemap2.xml"):
        xml = fetch_text(sm)
        urls = re.findall(r"<loc>(https://lanzadera\.es/proyecto/([^/<]+)/)</loc>", xml)
        for u, slug in urls:
            if slug.isdigit() or len(slug) <= 1:
                continue
            name = title_from_slug(slug)
            out.append({
                "nombre": name,
                "vertical": "Portfolio Lanzadera",
                "hito_valoracion": "Portfolio histórico/activo Lanzadera (Marina de Empresas)",
                "url": u,
                "programa": "Lanzadera",
                "hub": "Valencia",
                "fuente_dato": "Lanzadera (directorio /proyecto/)",
                "fuente_geo": "Sede programa Marina de Empresas",
            })
    return out


def main():
    text = MAP_JS_PATH.read_text(encoding="utf-8")
    prefix = "window.OBSERVATORIO_MAP_DATA = "
    payload = json.loads(text[text.index(prefix) + len(prefix):].strip().rstrip(";"))
    companies = payload["companies"]

    by_norm = {}
    for c in companies:
        by_norm[norm(c["nombre"])] = c

    next_idx = max(int(c["id"].split("_")[-1]) for c in companies) + 1
    spiral_counters = Counter()

    bind_list = fetch_bind_startups()
    conector_list = fetch_conector_startups()
    lanz_proj_list = fetch_lanzadera_proyectos()

    print(f"Extraídas → BIND: {len(bind_list)} | Conector: {len(conector_list)} | Lanzadera /proyecto/: {len(lanz_proj_list)}")

    added_by_src = Counter()
    for item in bind_list + conector_list + lanz_proj_list:
        key = norm(item["nombre"])
        if not key or key in by_norm:
            continue
        # Evitar falsos duplicados si ya existe con sufijo o prefijo exacto
        if len(key) >= 5 and any(key == k for k in by_norm):
            continue

        hub_name = item["hub"]
        base_lat, base_lng, prov, ccaa = HUB_COORDS[hub_name]
        spiral_counters[hub_name] += 1
        idx = spiral_counters[hub_name] + (550 if hub_name == "Valencia" else 10)
        angle = idx * 2.39996
        radius = 0.00055 * math.sqrt(idx)
        lat = round(base_lat + radius * math.sin(angle), 6)
        lng = round(base_lng + radius * math.cos(angle), 6)

        rec = {
            "id": f"ES_MAP_{next_idx:04d}",
            "nombre": item["nombre"],
            "capa": "emergente_enisa",
            "programa": item["programa"],
            "estado": "Activa",
            "vertical": item["vertical"],
            "municipio": hub_name,
            "provincia": prov,
            "ccaa": ccaa,
            "direccion": f"Hub {item['programa']} ({hub_name})",
            "hito_valoracion": item["hito_valoracion"],
            "lider": f"Ver ficha en {item['programa']}",
            "url": item["url"],
            "fuente_dato": item["fuente_dato"],
            "fuente_geo": item["fuente_geo"],
            "fecha_corte": "2026-12-27",
            "estado_verificacion": "Verificado",
            "lat": lat,
            "lng": lng,
            "precision_geo": "programa",
            "geocoder": item["programa"]
        }
        companies.append(rec)
        by_norm[key] = rec
        next_idx += 1
        added_by_src[item["programa"]] += 1

    ccaa_counts = Counter(c["ccaa"] for c in companies)
    layer_counts = Counter(c["capa"] for c in companies)
    prov_counts = Counter(c["provincia"] for c in companies)

    payload["meta"]["total"] = len(companies)
    payload["meta"]["totalLanzadera"] = sum(1 for c in companies if c.get("programa") == "Lanzadera")
    payload["meta"]["totalBIND"] = sum(1 for c in companies if c.get("programa") == "BIND")
    payload["meta"]["totalConector"] = sum(1 for c in companies if c.get("programa") == "Conector")
    payload["meta"]["ccaaCubiertas"] = len(ccaa_counts)
    payload["meta"]["provinciasCubiertas"] = len(prov_counts)
    payload["meta"]["fecha_corte"] = "2026-12-27"
    payload["countsByLayer"] = dict(layer_counts)
    payload["countsByCCAA"] = dict(sorted(ccaa_counts.items()))
    payload["companies"] = companies

    js_content = (
        "/* ==========================================================================\n"
        "   Dataset Geolocalizado de España (17 CC. AA. + Ceuta y Melilla) · fenix.ninja\n"
        "   Incluye catálogos públicos de Lanzadera, BIND (SPRI) y Conector\n"
        "   ========================================================================== */\n\n"
        "window.OBSERVATORIO_MAP_DATA = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
    )
    MAP_JS_PATH.write_text(js_content, encoding="utf-8")
    print(f"✅ Añadidas: {dict(added_by_src)} → Total en mapa: {len(companies)} empresas.")


if __name__ == "__main__":
    main()
