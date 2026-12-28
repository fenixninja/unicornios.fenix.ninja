#!/usr/bin/env python3
"""
Auditoría Playwright obligatoria (fenix.ninja) en 6 resoluciones:
360x800, 390x844, 768x1024, 1280x720, 1920x1080, 2560x1440
Verifica: 0px overflow, header <= 68px, 0 SVGs ilegibles, 0 pageerror,
carga de logo, drawer <= 1360px, mapa Leaflet España y smoke tests interactivos.
"""
import functools
import http.server
import os
import socketserver
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent

VIEWPORTS = [
    ("360x800", 360, 800),
    ("390x844", 390, 844),
    ("768x1024", 768, 1024),
    ("1280x720", 1280, 720),
    ("1920x1080", 1920, 1080),
    ("2560x1440", 2560, 1440),
]

TABS = ["pulso", "mapa", "founders", "inversores", "aceleradoras", "lobby", "eventos", "perfiles"]

FASE1_PROJECTS = [
    {"search": "Arca", "pu_id": "PU_002", "map_id": "ES_MAP_121", "expected_terms": ["Arca", "Tom Selva", "Zi Makki"]},
    {"search": "Funos", "pu_id": "PU_003", "map_id": "ES_MAP_122", "expected_terms": ["Funos", "Marc Vallhonesta"]},
    {"search": "Virtual Mike", "pu_id": "PU_004", "map_id": "ES_MAP_123", "expected_terms": ["Virtual Mike", "Laura Viloria"]},
    {"search": "YoSeYomo", "pu_id": "PU_005", "map_id": "ES_MAP_124", "expected_terms": ["YoSeYomo", "Iñaki Zubeldia", "Álvaro Campos"]},
    {"search": "Lizcore", "pu_id": "PU_006", "map_id": "ES_MAP_125", "expected_terms": ["Lizcore", "Edgar Casanovas", "Marçal Juan"]},
    {"search": "Wuanap", "pu_id": "PU_007", "map_id": "ES_MAP_126", "expected_terms": ["Wuanap", "Ignacio Cuesta"]},
    {"search": "Kōdo Factory", "pu_id": "PU_008", "map_id": "ES_MAP_127", "expected_terms": ["Kōdo Factory", "Joaquín Pedreño"]},
    {"search": "Pol Revuelta", "pu_id": "PU_001", "map_id": "ES_MAP_128", "expected_terms": ["Pol Revuelta"]},
    {"search": "Tort", "pu_id": "PU_009", "map_id": "ES_MAP_129", "expected_terms": ["Tort", "Pol González"]},
]

EXPECTED_PU_KEYS = [
    "id", "nombre", "categoria", "especialidad", "particularidad",
    "municipio", "provincia", "ccaa", "direccion", "lat", "lng",
    "modalidad", "disponibilidad", "web", "email", "linkedin", "youtube",
    "tags", "fuente", "fecha_corte", "estado_verificacion",
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def main():
    httpd, port = start_server()
    base_url = f"http://127.0.0.1:{port}/"
    failures = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        try:
            for name, width, height in VIEWPORTS:
                context = browser.new_context(viewport={"width": width, "height": height})
                page = context.new_page()
                page_errors = []
                page.on("pageerror", lambda err: page_errors.append(str(err)))

                page.goto(base_url, wait_until="networkidle")

                logo_ok = page.evaluate("""() => {
                    const img = document.querySelector('.brand-logo');
                    return !!(img && img.complete && img.naturalWidth > 0);
                }""")
                if not logo_ok:
                    failures.append(f"[{name}] Logo did not load")

                header_h = page.evaluate("""() => {
                    const h = document.querySelector('.site-header');
                    return h ? Math.round(h.getBoundingClientRect().height) : 999;
                }""")
                if header_h > 68:
                    failures.append(f"[{name}] Sticky header too tall: {header_h}px (>68px)")

                if width <= 1360:
                    if not page.is_visible("#mobile-menu-btn"):
                        failures.append(f"[{name}] Mobile menu button not visible")

                for tab in TABS:
                    if width <= 1360:
                        page.click("#mobile-menu-btn")
                        page.click(f'.nav-tab[data-tab="{tab}"]')
                    else:
                        page.click(f'.nav-tab[data-tab="{tab}"]')
                    page.wait_for_timeout(80)

                    metrics = page.evaluate("""() => {
                        const docOverflow = document.documentElement.scrollWidth - window.innerWidth;
                        const badSvgs = [];
                        document.querySelectorAll('.tab-panel.active .svg-wrap svg').forEach((svg) => {
                            const vb = svg.viewBox && svg.viewBox.baseVal;
                            const rect = svg.getBoundingClientRect();
                            if (vb && vb.width > 0 && rect.width > 0) {
                                const scale = rect.width / vb.width;
                                if (scale < 0.55) {
                                    badSvgs.push({ scale: Number(scale.toFixed(2)), w: Math.round(rect.width), vbW: vb.width });
                                }
                            }
                        });
                        return { docOverflow, badSvgs };
                    }""")

                    if metrics["docOverflow"] > 0:
                        failures.append(f"[{name}][#{tab}] Horizontal overflow: {metrics['docOverflow']}px")
                    if metrics["badSvgs"]:
                        failures.append(f"[{name}][#{tab}] Unreadable SVGs (<0.55x): {metrics['badSvgs']}")

                # Interactive smoke tests on 1280x720
                if name == "1280x720":
                    page.click("#mobile-menu-btn")
                    page.click('.nav-tab[data-tab="pulso"]')
                    page.click("#kpi-mode-es")
                    es_text = page.text_content("#kpi-grid") or ""
                    if "125.000 M€" not in es_text:
                        failures.append("[Smoke] KPI mode España did not render 125.000 M€")

                    # Mapa España Leaflet + MarkerCluster smoke test
                    page.click("#mobile-menu-btn")
                    page.click('.nav-tab[data-tab="mapa"]')
                    page.wait_for_timeout(120)
                    map_ok = page.evaluate("""() => {
                        const container = document.querySelector('#spain-leaflet-map.leaflet-container');
                        const pins = document.querySelectorAll('#spain-leaflet-map .fenix-logo-pin, #spain-leaflet-map .fenix-cluster-ring');
                        return !!(container && pins.length > 0);
                    }""")
                    if not map_ok:
                        failures.append("[Smoke] Leaflet map container or fenix logo/cluster markers did not render")

                    page.click('[data-map-zoom="9"]')
                    page.wait_for_timeout(120)
                    page.click("#map-fullscreen-btn")
                    page.wait_for_timeout(120)
                    if not page.locator("#fenix-map-wrap.is-fullscreen").count():
                        failures.append("[Smoke] Map fullscreen toggle did not activate")
                    page.click("#map-fullscreen-close")
                    page.wait_for_timeout(120)

                    page.fill("#map-search", "Ayuda T Pymes")
                    page.wait_for_timeout(80)
                    map_cards = page.locator("#map-company-list .map-item-card").count()
                    if map_cards != 1:
                        failures.append(f"[Smoke] Expected 1 card for Ayuda T Pymes, got {map_cards}")
                    page.click("#map-company-list .map-item-card")
                    page.wait_for_timeout(200)
                    popup_txt = page.text_content(".leaflet-popup-content") or ""
                    if "El Puerto de Santa María" not in popup_txt:
                        failures.append("[Smoke] Map popup did not open with El Puerto de Santa María")

                    # Fase 1: verificar los 9 proyectos en Tab 02 filtrando vía #map-search (sorteando LIST_PAGE_SIZE = 80)
                    for proj in FASE1_PROJECTS:
                        page.fill("#map-search", proj["search"])
                        page.wait_for_timeout(40)
                        card_loc = page.locator(f'#map-company-list .map-item-card[data-map-id="{proj["map_id"]}"]')
                        if card_loc.count() != 1:
                            failures.append(
                                f'[Fase1][Tab02] Expected card {proj["map_id"]} for search "{proj["search"]}", found {card_loc.count()}'
                            )
                        else:
                            card_txt = (card_loc.first.text_content() or "").lower()
                            if proj["search"].lower() not in card_txt:
                                failures.append(
                                    f'[Fase1][Tab02] Card {proj["map_id"]} missing "{proj["search"]}" in text'
                                )
                    page.fill("#map-search", "")
                    page.wait_for_timeout(50)
                    if "2109" not in (page.text_content("#map-visible-count") or ""):
                        failures.append(
                            f'[Fase1][Tab02] Clearing #map-search did not restore 2109 count (got: {page.text_content("#map-visible-count")})'
                        )

                    page.click("#mobile-menu-btn")
                    page.click('.nav-tab[data-tab="founders"]')
                    page.select_option("#calc-stage", "serieA")
                    if "Serie A" not in (page.text_content("#calc-stage-tag") or ""):
                        failures.append("[Smoke] Round calculator stage switch failed")

                    page.select_option("#match-country", "EU")
                    pub_text = page.text_content("#matcher-public-results") or ""
                    if "EIC Accelerator" not in pub_text:
                        failures.append("[Smoke] Matcher EU DeepTech/IA did not recommend EIC Accelerator")

                    page.click("#mobile-menu-btn")
                    page.click('.nav-tab[data-tab="inversores"]')
                    page.click('[data-inv-type="BAN"]')
                    ban_rows = page.locator("#investors-tbody tr").count()
                    if ban_rows != 3:
                        failures.append(f"[Smoke] Expected 3 BAN rows, got {ban_rows}")

                    page.click("#mobile-menu-btn")
                    page.click('.nav-tab[data-tab="eventos"]')
                    before = page.text_content("#event-budget-summary") or ""
                    page.click("#ev-role-vc")
                    after = page.text_content("#event-budget-summary") or ""
                    if before == after:
                        failures.append("[Smoke] Event budget toggle Startup->VC did not update")

                    page.click("#mobile-menu-btn")
                    page.click('.nav-tab[data-tab="perfiles"]')
                    page.wait_for_timeout(120)
                    perfiles_text = page.text_content("#perfiles-list") or ""
                    if "Pol Revuelta" not in perfiles_text:
                        failures.append("[Smoke] Perfiles Unicornio did not render Pol Revuelta")
                    if page.locator("#perfiles-map .leaflet-pane").count() == 0:
                        failures.append("[Smoke] Perfiles Unicornio Leaflet map did not initialize")

                    # Fase 1: verificar las 9 fichas en Tab 08 (1 por proyecto, cofundadores agrupados) y filtros
                    perfiles_cards = page.locator("#perfiles-list .map-item-card").count()
                    if perfiles_cards != 9:
                        failures.append(f"[Fase1][Tab08] Expected 9 cards in #perfiles-list, got {perfiles_cards}")
                    for proj in FASE1_PROJECTS:
                        p_loc = page.locator(f'#perfiles-list .map-item-card[data-perfil-id="{proj["pu_id"]}"]')
                        if p_loc.count() != 1:
                            failures.append(f'[Fase1][Tab08] Missing card {proj["pu_id"]} ({proj["search"]})')
                        else:
                            p_txt = (p_loc.first.text_content() or "").lower()
                            for term in proj["expected_terms"]:
                                if term.lower() not in p_txt:
                                    failures.append(
                                        f'[Fase1][Tab08] Card {proj["pu_id"]} missing expected term "{term}"'
                                    )

                    cat_target = page.evaluate("""() => {
                        const btns = Array.from(document.querySelectorAll('#perfiles-cat-filters [data-perfil-cat]'));
                        const nonAll = btns.find(b => b.dataset.perfilCat !== 'Todas' && /\\(([1-9]\\d*)\\)/.test(b.textContent || ''));
                        return nonAll ? nonAll.dataset.perfilCat : null;
                    }""")
                    if not cat_target:
                        failures.append("[Fase1][Tab08] No populated category filter button found")
                    else:
                        page.click(f'#perfiles-cat-filters [data-perfil-cat="{cat_target}"]')
                        page.wait_for_timeout(50)
                        filtered_cat_count = page.locator("#perfiles-list .map-item-card").count()
                        if filtered_cat_count < 1 or filtered_cat_count > 9:
                            failures.append(f"[Fase1][Tab08] Category filter '{cat_target}' returned {filtered_cat_count} cards")
                        page.click('#perfiles-cat-filters [data-perfil-cat="Todas"]')
                        page.wait_for_timeout(50)
                        if page.locator("#perfiles-list .map-item-card").count() != 9:
                            failures.append("[Fase1][Tab08] Resetting category filter to Todas did not restore 9 cards")

                    sample_mod = page.evaluate("""() => {
                        const list = (window.OBSERVATORIO_DATA && window.OBSERVATORIO_DATA.perfilesUnicornio) || [];
                        return list.length ? list[0].modalidad : 'Online / Híbrido';
                    }""")
                    page.select_option("#perfiles-modalidad-filter", sample_mod)
                    page.wait_for_timeout(50)
                    mod_count = page.locator("#perfiles-list .map-item-card").count()
                    if mod_count < 1 or mod_count > 9:
                        failures.append(f"[Fase1][Tab08] Modalidad filter '{sample_mod}' returned {mod_count} cards")
                    page.select_option("#perfiles-modalidad-filter", "Todas")
                    page.wait_for_timeout(50)
                    if page.locator("#perfiles-list .map-item-card").count() != 9:
                        failures.append("[Fase1][Tab08] Resetting modalidad filter to Todas did not restore 9 cards")

                    # Fase 1: paridad bidireccional de datos (OBSERVATORIO_MAP_DATA <-> OBSERVATORIO_DATA)
                    parity_errors = page.evaluate("""({ projects, expectedKeys }) => {
                        const errs = [];
                        const mapData = window.OBSERVATORIO_MAP_DATA;
                        const obsData = window.OBSERVATORIO_DATA;
                        if (!mapData || !Array.isArray(mapData.companies)) {
                            return ['Missing window.OBSERVATORIO_MAP_DATA.companies'];
                        }
                        if (!obsData || !Array.isArray(obsData.perfilesUnicornio)) {
                            return ['Missing window.OBSERVATORIO_DATA.perfilesUnicornio'];
                        }

                        const companies = mapData.companies;
                        if (companies.length !== 2109) {
                            errs.push(`Expected 2109 companies in OBSERVATORIO_MAP_DATA, got ${companies.length}`);
                        }
                        const idSet = new Set(companies.map(c => c.id));
                        if (idSet.size !== companies.length) {
                            errs.push(`Duplicate company IDs detected (${idSet.size} unique / ${companies.length} total)`);
                        }

                        const byMapId = new Map(companies.map(c => [c.id, c]));
                        const tort = byMapId.get('ES_MAP_129');
                        if (!tort) {
                            errs.push('Missing ES_MAP_129 (Tort) in OBSERVATORIO_MAP_DATA');
                        } else {
                            if (!String(tort.nombre || '').toLowerCase().includes('tort')) {
                                errs.push(`ES_MAP_129 nombre unexpected: ${tort.nombre}`);
                            }
                            if (tort.precision_geo !== 'exacta') {
                                errs.push(`ES_MAP_129 precision_geo expected 'exacta', got '${tort.precision_geo}'`);
                            }
                        }

                        const perfiles = obsData.perfilesUnicornio;
                        if (perfiles.length !== 9) {
                            errs.push(`Expected 9 perfilesUnicornio, got ${perfiles.length}`);
                        }
                        const byPuId = new Map(perfiles.map(p => [p.id, p]));
                        const pu1 = byPuId.get('PU_001');
                        if (!pu1) {
                            errs.push('Missing PU_001 in perfilesUnicornio');
                        } else {
                            const pu1Keys = Object.keys(pu1);
                            if (pu1Keys.length !== 21 || JSON.stringify(pu1Keys) !== JSON.stringify(expectedKeys)) {
                                errs.push(`PU_001 keys mismatch (${pu1Keys.length}): ${pu1Keys.join(',')}`);
                            }
                            for (const p of perfiles) {
                                const keys = Object.keys(p);
                                if (JSON.stringify(keys) !== JSON.stringify(pu1Keys)) {
                                    errs.push(`${p.id} keys do not match PU_001 for downloadCSV()`);
                                }
                            }
                        }

                        for (const proj of projects) {
                            const pu = byPuId.get(proj.pu_id);
                            const mp = byMapId.get(proj.map_id);
                            if (!pu) {
                                errs.push(`Missing ${proj.pu_id} (${proj.search}) in perfilesUnicornio`);
                                continue;
                            }
                            if (!mp) {
                                errs.push(`Missing ${proj.map_id} (${proj.search}) in OBSERVATORIO_MAP_DATA`);
                                continue;
                            }
                            const latDiff = Math.abs(Number(pu.lat) - Number(mp.lat));
                            const lngDiff = Math.abs(Number(pu.lng) - Number(mp.lng));
                            if (!Number.isFinite(latDiff) || !Number.isFinite(lngDiff) || latDiff >= 1e-6 || lngDiff >= 1e-6) {
                                errs.push(`Coordinate mismatch ${proj.pu_id} (${pu.lat},${pu.lng}) vs ${proj.map_id} (${mp.lat},${mp.lng})`);
                            }
                        }
                        return errs;
                    }""", {"projects": FASE1_PROJECTS, "expectedKeys": EXPECTED_PU_KEYS})
                    for err in parity_errors:
                        failures.append(f"[Fase1][Parity] {err}")

                    # Fase 1: estricta paleta AGENTS.md (#0F0F0F, #F2F2F0, #F25C1F) y cache-busting (?v= > 20261228c)
                    palette_and_cache_errors = page.evaluate("""() => {
                        const errs = [];
                        const parseColor = (raw) => {
                            const s = raw.trim().toLowerCase();
                            if (s.startsWith('#')) {
                                let hex = s.slice(1);
                                if (hex.length === 3 || hex.length === 4) {
                                    hex = hex.slice(0, 3).split('').map(c => c + c).join('');
                                } else if (hex.length >= 6) {
                                    hex = hex.slice(0, 6);
                                } else {
                                    return null;
                                }
                                return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
                            }
                            const m = s.match(/^rgba?\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)/);
                            if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
                            return null;
                        };
                        const isAllowedColor = (rgb) => {
                            if (!rgb) return true;
                            const [r, g, b] = rgb;
                            const spread = Math.max(r, g, b) - Math.min(r, g, b);
                            if (spread <= 8) return true; // #0F0F0F, #F2F2F0, #0F0F12 y escala de grises
                            if (r === 242 && g === 92 && b === 31) return true; // #F25C1F
                            if (r === 255 && g === 110 && b === 51) return true; // #FF6E33 hover
                            return false;
                        };
                        const colorRe = /#[0-9a-fA-F]{3,8}\\b|rgba?\\([^)]+\\)/g;
                        const badColors = [];
                        document.querySelectorAll('.tab-panel [style]').forEach(el => {
                            if (el.closest('.leaflet-tile-pane')) return;
                            const st = el.getAttribute('style') || '';
                            const matches = st.match(colorRe) || [];
                            for (const c of matches) {
                                if (!isAllowedColor(parseColor(c))) badColors.push(c);
                            }
                        });
                        document.querySelectorAll('.tab-panel svg, .tab-panel svg *').forEach(el => {
                            if (el.closest('.leaflet-tile-pane')) return;
                            for (const attr of ['fill', 'stroke', 'stop-color', 'color']) {
                                const val = el.getAttribute(attr);
                                if (!val) continue;
                                const matches = val.match(colorRe) || [];
                                for (const c of matches) {
                                    if (!isAllowedColor(parseColor(c))) badColors.push(c);
                                }
                            }
                        });
                        if (badColors.length > 0) {
                            errs.push(`Unauthorized non-AGENTS.md colors: ${Array.from(new Set(badColors)).join(', ')}`);
                        }

                        const expectedScripts = ['js/data.js', 'js/map_data.js', 'js/sources.js', 'js/app.js'];
                        const scripts = Array.from(document.querySelectorAll('script[src^="js/"]:not([src^="js/vendor/"])'));
                        const seenPaths = new Set();
                        for (const sc of scripts) {
                            const src = sc.getAttribute('src') || '';
                            const path = src.split('?')[0];
                            seenPaths.add(path);
                            const m = src.match(/\\?v=([0-9a-zA-Z]+)/);
                            if (!m) {
                                errs.push(`Missing ?v= cache-buster on ${src}`);
                            } else if (m[1] <= '20261228c') {
                                errs.push(`Cache-buster not bumped (> 20261228c) on ${src}`);
                            }
                        }
                        for (const reqPath of expectedScripts) {
                            if (!seenPaths.has(reqPath)) {
                                errs.push(`Missing expected local script ${reqPath}`);
                            }
                        }
                        return errs;
                    }""")
                    for err in palette_and_cache_errors:
                        failures.append(f"[Fase1][Standards] {err}")

                    # SEO / AEO / GEO & visual assets check
                    seo_ok = page.evaluate("""() => {
                        const ogImg = document.querySelector('meta[property="og:image"]')?.content || '';
                        const canonical = document.querySelector('link[rel="canonical"]')?.href || '';
                        const jsonld = document.querySelector('script[type="application/ld+json"]')?.textContent || '';
                        return Boolean(ogImg.includes('og-cover.png') && canonical.includes('unicornios.fenix.ninja') && jsonld.includes('Dataset'));
                    }""")
                    if not seo_ok:
                        failures.append("[Smoke] Missing og:image, canonical, or JSON-LD Dataset")
                    for req_file in ["src/og-cover.png", "src/whitenoise.png", "robots.txt", "sitemap.xml", "llms.txt", "CNAME"]:
                        if not (ROOT / req_file).exists():
                            failures.append(f"[Smoke] Missing required file: {req_file}")

                if page_errors:
                    failures.append(f"[{name}] JS pageerrors: {' | '.join(page_errors)}")

                print(f"✔ {name} · header={header_h}px · tabs={len(TABS)} · errors={len(page_errors)}")
                context.close()
        finally:
            browser.close()
            httpd.shutdown()

    if failures:
        print("\n❌ AUDIT FAILURES:")
        for f in failures:
            print(" -", f)
        sys.exit(1)

    print("\n✅ ALL 6 RESOLUTIONS + ALL 8 TABS + INTERACTIVE SMOKE & FASE 1 CHECKS PASSED!")


if __name__ == "__main__":
    main()
