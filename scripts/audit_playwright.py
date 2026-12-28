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

    print("\n✅ ALL 6 RESOLUTIONS + ALL 6 TABS + INTERACTIVE SMOKE TESTS PASSED!")


if __name__ == "__main__":
    main()
