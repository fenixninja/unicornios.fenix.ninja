#!/usr/bin/env python3
"""
Auditoría Playwright obligatoria (fenix.ninja) en 6 resoluciones:
360x800, 390x844, 768x1024, 1280x720, 1920x1080, 2560x1440
Verifica: 0px overflow, header <= 68px, 0 SVGs ilegibles, 0 pageerror,
carga de logo, drawer <= 1360px, mapa Leaflet España, 08 // Domador de Unicornio
(130 perfiles Batch A, esquema 32 claves, paginación 80->130, filtros,
búsqueda >80, cache-busting ?v=20261228e en CSS+JS y paleta AGENTS.md).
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
    "id", "map_id", "nombre", "ceo_o_fundadores", "cargo", "empresa",
    "categoria", "especialidad", "particularidad",
    "municipio", "provincia", "ccaa", "direccion", "lat", "lng", "precision_geo",
    "modalidad", "disponibilidad",
    "web", "email", "contacto_url", "linkedin", "linkedin_empresa",
    "x_twitter", "instagram", "tiktok", "youtube", "github",
    "tags", "fuente", "fecha_corte", "estado_verificacion",
]

EXPECTED_CACHE_VERSION = "20261228g"

PLACEHOLDER_CEOS = [
    "red endeavor",
    "ver ficha",
    "ver ficha / directorio regional",
    "pendiente",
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
                    if "2114" not in (page.text_content("#map-visible-count") or ""):
                        failures.append(
                            f'[Fase1][Tab02] Clearing #map-search did not restore 2114 count (got: {page.text_content("#map-visible-count")})'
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

                    # Domador de Unicornio: UI branding, heading, export button & driveSchema
                    domador_ui_errors = page.evaluate("""() => {
                        const errs = [];
                        const navBtn = document.querySelector('.nav-tab[data-tab="perfiles"]');
                        const navTxt = (navBtn?.textContent || '').trim();
                        if (navTxt !== '08 // Domador de Unicornio') {
                            errs.push(`Expected nav button '08 // Domador de Unicornio', got '${navTxt}'`);
                        }
                        const heading = (document.querySelector('#tab-perfiles .section-title')?.textContent || '').trim();
                        if (!heading.includes('Mapa Domador de Unicornio')) {
                            errs.push(`Expected heading containing 'Mapa Domador de Unicornio', got '${heading}'`);
                        }
                        if (document.body.textContent.includes('08 // Perfiles Unicornio')) {
                            errs.push("Legacy string '08 // Perfiles Unicornio' still present in DOM");
                        }
                        const exportBtn = document.querySelector('#perfiles-export-btn');
                        const exportTxt = (exportBtn?.textContent || '').trim();
                        if (exportTxt !== 'CSV Domador ↓') {
                            errs.push(`Expected #perfiles-export-btn text 'CSV Domador ↓', got '${exportTxt}'`);
                        }
                        const schema = (window.OBSERVATORIO_DATA && window.OBSERVATORIO_DATA.driveSchema) || [];
                        const domSchema = schema.find(s => s.tabla === '09_domador_unicornio');
                        if (!domSchema || domSchema.datasetKey !== 'perfilesUnicornio') {
                            errs.push("Missing driveSchema entry for '09_domador_unicornio' -> 'perfilesUnicornio'");
                        }
                        if (schema.some(s => s.tabla === '09_perfiles_unicornio')) {
                            errs.push("Legacy driveSchema entry '09_perfiles_unicornio' still present");
                        }
                        const domCsvBtn = document.querySelector('#drive-schema-grid [data-export-name="09_domador_unicornio"]');
                        if (!domCsvBtn) {
                            errs.push("Missing 09_domador_unicornio export button in #drive-schema-grid");
                        }
                        return errs;
                    }""")
                    for err in domador_ui_errors:
                        failures.append(f"[Domador][UI] {err}")

                    perfiles_text = page.text_content("#perfiles-list") or ""
                    if "Pol Revuelta" not in perfiles_text:
                        failures.append("[Smoke] Domador de Unicornio did not render Pol Revuelta")
                    if page.locator("#perfiles-map .leaflet-pane").count() == 0:
                        failures.append("[Smoke] Domador de Unicornio Leaflet map did not initialize")

                    # Domador de Unicornio: paginación inicial (80), expansión a 130 y fichas Fase 1
                    perfiles_cards = page.locator("#perfiles-list .map-item-card").count()
                    if perfiles_cards != 80:
                        failures.append(f"[Domador][Tab08] Expected initial 80 cards (LIST_PAGE_SIZE), got {perfiles_cards}")
                    more_btn = page.locator("#perfiles-list-more")
                    if more_btn.count() != 1 or not more_btn.is_visible():
                        failures.append("[Domador][Tab08] Expected #perfiles-list-more button to be visible")
                    else:
                        more_txt = more_btn.text_content() or ""
                        if "55 restantes" not in more_txt:
                            failures.append(f"[Domador][Tab08] Expected '55 restantes' on #perfiles-list-more, got '{more_txt}'")
                        more_btn.click()
                        page.wait_for_timeout(60)
                        expanded_cards = page.locator("#perfiles-list .map-item-card").count()
                        if expanded_cards != 135:
                            failures.append(f"[Domador][Tab08] Clicking #perfiles-list-more expected 135 cards, got {expanded_cards}")

                    for proj in FASE1_PROJECTS:
                        p_loc = page.locator(f'#perfiles-list .map-item-card[data-perfil-id="{proj["pu_id"]}"]')
                        if p_loc.count() != 1:
                            failures.append(f'[Domador][Tab08] Missing card {proj["pu_id"]} ({proj["search"]})')
                        else:
                            p_txt = (p_loc.first.text_content() or "").lower()
                            for term in proj["expected_terms"]:
                                if term.lower() not in p_txt:
                                    failures.append(
                                        f'[Domador][Tab08] Card {proj["pu_id"]} missing expected term "{term}"'
                                    )

                    # Búsqueda más allá del índice 80 (p.ej. Recover y Factorial) + enlaces verificados (.perfil-links a)
                    for target in [
                        {"query": "Recover", "expected": ["Recover", "Alfredo Ferre"]},
                        {"query": "Factorial", "expected": ["Factorial", "Jordi Romero"]},
                    ]:
                        page.fill("#perfiles-search", target["query"])
                        page.wait_for_timeout(60)
                        matched_info = page.evaluate("""({ expected }) => {
                            const cards = Array.from(document.querySelectorAll('#perfiles-list .map-item-card'));
                            const matchingCard = cards.find(card => {
                                const txt = (card.textContent || '').toLowerCase();
                                return expected.every(t => txt.includes(t.toLowerCase()));
                            });
                            return {
                                total: cards.length,
                                found: Boolean(matchingCard),
                                linksCount: matchingCard ? matchingCard.querySelectorAll('.perfil-links a').length : 0,
                            };
                        }""", {"expected": target["expected"]})
                        if matched_info["total"] < 1:
                            failures.append(f'[Domador][Search] Query "{target["query"]}" returned 0 cards')
                        elif not matched_info["found"]:
                            failures.append(
                                f'[Domador][Search] Query "{target["query"]}" did not match card with {target["expected"]}'
                            )
                        elif matched_info["linksCount"] < 1:
                            failures.append(
                                f'[Domador][Search] Query "{target["query"]}" card missing verified .perfil-links a channels'
                            )

                    page.fill("#perfiles-search", "")
                    page.wait_for_timeout(60)
                    if page.locator("#perfiles-list .map-item-card").count() != 80:
                        failures.append("[Domador][Search] Clearing #perfiles-search did not reset pagination to 80 cards")

                    # Filtros por categoría, zona (CCAA) y modalidad + reseteo de paginación
                    cat_target = page.evaluate("""() => {
                        const btns = Array.from(document.querySelectorAll('#perfiles-cat-filters [data-perfil-cat]'));
                        const nonAll = btns.find(b => b.dataset.perfilCat !== 'Todas' && /\\(([1-9]\\d*)\\)/.test(b.textContent || ''));
                        return nonAll ? nonAll.dataset.perfilCat : null;
                    }""")
                    if not cat_target:
                        failures.append("[Domador][Tab08] No populated category filter button found")
                    else:
                        page.click(f'#perfiles-cat-filters [data-perfil-cat="{cat_target}"]')
                        page.wait_for_timeout(50)
                        filtered_cat_count = page.locator("#perfiles-list .map-item-card").count()
                        if filtered_cat_count < 1 or filtered_cat_count > 80:
                            failures.append(f"[Domador][Tab08] Category filter '{cat_target}' returned {filtered_cat_count} rendered cards")
                        page.click('#perfiles-cat-filters [data-perfil-cat="Todas"]')
                        page.wait_for_timeout(50)
                        if page.locator("#perfiles-list .map-item-card").count() != 80:
                            failures.append("[Domador][Tab08] Resetting category filter to Todas did not restore 80 paginated cards")

                    sample_ccaa = page.evaluate("""() => {
                        const sel = document.querySelector('#perfiles-ccaa-filter');
                        if (!sel) return null;
                        const opt = Array.from(sel.options).find(o => o.value && o.value !== 'Todas');
                        return opt ? opt.value : null;
                    }""")
                    if not sample_ccaa:
                        failures.append("[Domador][Tab08] No CCAA filter option found")
                    else:
                        page.select_option("#perfiles-ccaa-filter", sample_ccaa)
                        page.wait_for_timeout(50)
                        ccaa_count = page.locator("#perfiles-list .map-item-card").count()
                        if ccaa_count < 1 or ccaa_count > 80:
                            failures.append(f"[Domador][Tab08] CCAA filter '{sample_ccaa}' returned {ccaa_count} rendered cards")
                        page.select_option("#perfiles-ccaa-filter", "Todas")
                        page.wait_for_timeout(50)
                        if page.locator("#perfiles-list .map-item-card").count() != 80:
                            failures.append("[Domador][Tab08] Resetting CCAA filter to Todas did not restore 80 paginated cards")

                    sample_mod = page.evaluate("""() => {
                        const list = (window.OBSERVATORIO_DATA && window.OBSERVATORIO_DATA.perfilesUnicornio) || [];
                        return list.length ? list[0].modalidad : 'Online / Híbrido';
                    }""")
                    page.select_option("#perfiles-modalidad-filter", sample_mod)
                    page.wait_for_timeout(50)
                    mod_count = page.locator("#perfiles-list .map-item-card").count()
                    if mod_count < 1 or mod_count > 80:
                        failures.append(f"[Domador][Tab08] Modalidad filter '{sample_mod}' returned {mod_count} rendered cards")
                    page.select_option("#perfiles-modalidad-filter", "Todas")
                    page.wait_for_timeout(50)
                    if page.locator("#perfiles-list .map-item-card").count() != 80:
                        failures.append("[Domador][Tab08] Resetting modalidad filter to Todas did not restore 80 paginated cards")

                    # Paridad bidireccional y contrato 32-claves (OBSERVATORIO_MAP_DATA <-> OBSERVATORIO_DATA)
                    parity_errors = page.evaluate("""({ projects, expectedKeys, placeholderCeos }) => {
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
                        if (companies.length !== 2114) {
                            errs.push(`Expected 2114 companies in OBSERVATORIO_MAP_DATA, got ${companies.length}`);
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
                        if (perfiles.length !== 135) {
                            errs.push(`Expected 135 perfilesUnicornio, got ${perfiles.length}`);
                        }
                        const allowedCats = new Set(obsData.perfilesUnicornioCategories || []);
                        const allowedMods = new Set(['Online / Híbrido', 'Presencial', 'Remoto']);
                        const allowedEstados = new Set(['Verificado', 'Parcial']);
                        const puIdSet = new Set();
                        const puMapIdSet = new Set();
                        const byPuId = new Map();

                        for (const p of perfiles) {
                            byPuId.set(p.id, p);
                            if (puIdSet.has(p.id)) errs.push(`Duplicate perfil id: ${p.id}`);
                            puIdSet.add(p.id);
                            if (puMapIdSet.has(p.map_id)) errs.push(`Duplicate perfil map_id: ${p.map_id}`);
                            puMapIdSet.add(p.map_id);

                            const keys = Object.keys(p);
                            if (keys.length !== 32 || JSON.stringify(keys) !== JSON.stringify(expectedKeys)) {
                                errs.push(`${p.id} keys mismatch (${keys.length}): ${keys.join(',')}`);
                            }
                            if (String(p.linkedin || '').toLowerCase().includes('/company/')) {
                                errs.push(`${p.id} has /company/ URL inside personal linkedin field: ${p.linkedin}`);
                            }
                            const ceoNorm = String(p.ceo_o_fundadores || '').trim().toLowerCase();
                            if (!ceoNorm || placeholderCeos.includes(ceoNorm)) {
                                errs.push(`${p.id} has empty or placeholder ceo_o_fundadores: '${p.ceo_o_fundadores}'`);
                            }
                            if (!allowedCats.has(p.categoria)) {
                                errs.push(`${p.id} invalid categoria: '${p.categoria}'`);
                            }
                            if (!allowedMods.has(p.modalidad)) {
                                errs.push(`${p.id} invalid modalidad: '${p.modalidad}'`);
                            }
                            if (!allowedEstados.has(p.estado_verificacion)) {
                                errs.push(`${p.id} invalid estado_verificacion: '${p.estado_verificacion}'`);
                            }

                            const mp = byMapId.get(p.map_id);
                            if (!mp) {
                                errs.push(`${p.id} references missing map_id ${p.map_id}`);
                            } else {
                                const latDiff = Math.abs(Number(p.lat) - Number(mp.lat));
                                const lngDiff = Math.abs(Number(p.lng) - Number(mp.lng));
                                if (!Number.isFinite(latDiff) || !Number.isFinite(lngDiff) || latDiff >= 1e-6 || lngDiff >= 1e-6) {
                                    errs.push(`Coordinate mismatch ${p.id} (${p.lat},${p.lng}) vs ${p.map_id} (${mp.lat},${mp.lng})`);
                                }
                                for (const field of ['municipio', 'provincia', 'ccaa', 'precision_geo']) {
                                    if (p[field] !== mp[field]) {
                                        errs.push(`Geo field '${field}' mismatch on ${p.id}: '${p[field]}' vs ${p.map_id} '${mp[field]}'`);
                                    }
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
                            if (pu.map_id !== proj.map_id) {
                                errs.push(`${proj.pu_id} expected map_id ${proj.map_id}, got ${pu.map_id}`);
                            }
                        }
                        return errs;
                    }""", {"projects": FASE1_PROJECTS, "expectedKeys": EXPECTED_PU_KEYS, "placeholderCeos": PLACEHOLDER_CEOS})
                    for err in parity_errors:
                        failures.append(f"[Domador][Parity] {err}")

                    # Estricta paleta AGENTS.md (#0F0F0F, #F2F2F0, #F25C1F) y cache-busting (?v=20261228e en CSS y JS)
                    palette_and_cache_errors = page.evaluate("""(expectedVersion) => {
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

                        const cssLink = document.querySelector('link[rel="stylesheet"][href^="css/styles.css"]');
                        if (!cssLink) {
                            errs.push('Missing stylesheet link css/styles.css');
                        } else {
                            const href = cssLink.getAttribute('href') || '';
                            const cm = href.match(/\\?v=([0-9a-zA-Z]+)/);
                            if (!cm) {
                                errs.push(`Missing ?v= cache-buster on ${href}`);
                            } else if (cm[1] !== expectedVersion) {
                                errs.push(`Expected ${href} to use ?v=${expectedVersion}, got ?v=${cm[1]}`);
                            }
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
                            } else if (m[1] !== expectedVersion) {
                                errs.push(`Expected ${src} to use ?v=${expectedVersion}, got ?v=${m[1]}`);
                            }
                        }
                        for (const reqPath of expectedScripts) {
                            if (!seenPaths.has(reqPath)) {
                                errs.push(`Missing expected local script ${reqPath}`);
                            }
                        }
                        return errs;
                    }""", EXPECTED_CACHE_VERSION)
                    for err in palette_and_cache_errors:
                        failures.append(f"[Domador][Standards] {err}")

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

    print("\n✅ ALL 6 RESOLUTIONS + ALL 8 TABS + INTERACTIVE SMOKE & DOMADOR DE UNICORNIO CHECKS PASSED!")


if __name__ == "__main__":
    main()
