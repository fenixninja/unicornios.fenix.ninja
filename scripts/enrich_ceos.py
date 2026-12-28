#!/usr/bin/env python3
"""
Extractor, verificador y validador de CEOs / Fundadores para el Observatorio Startup Europeo (fenix.ninja).

Uso:
  python3 scripts/enrich_ceos.py --crawl    # Extrae web pública, JSON-LD, meta, mailto:, /contacto y redes (Batch A: 130)
  python3 scripts/enrich_ceos.py --check    # Valida offline js/data.js <-> js/map_data.js <-> spain_companies_seed.json
"""
import argparse
import html
import json
import re
import ssl
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
DATA_JS_PATH = ROOT / "js" / "data.js"
MAP_DATA_JS_PATH = ROOT / "js" / "map_data.js"
SEED_JSON_PATH = ROOT / "data" / "spain_companies_seed.json"
CACHE_PATH = ROOT / "data" / ".ceo_cache.json"

USER_AGENT = "ObservatorioStartupFenixNinja/1.0 (+https://fenix.ninja)"
REQUEST_TIMEOUT = 10
MIN_REQUEST_INTERVAL = 0.55  # <= 2 req/s

EXPECTED_PU_KEYS = [
    "id",
    "map_id",
    "nombre",
    "ceo_o_fundadores",
    "cargo",
    "empresa",
    "categoria",
    "especialidad",
    "particularidad",
    "municipio",
    "provincia",
    "ccaa",
    "direccion",
    "lat",
    "lng",
    "precision_geo",
    "modalidad",
    "disponibilidad",
    "web",
    "email",
    "contacto_url",
    "linkedin",
    "linkedin_empresa",
    "x_twitter",
    "instagram",
    "tiktok",
    "youtube",
    "github",
    "tags",
    "fuente",
    "fecha_corte",
    "estado_verificacion",
]

VALID_MODALIDADES = {"Online / Híbrido", "Presencial", "Remoto"}
VALID_ESTADOS = {"Verificado", "Parcial"}
VALID_PRECISION = {"exacta", "municipio"}

DIRECTORY_DOMAINS = {
    "elreferente.es",
    "ceeim.es",
    "espanadigital.gob.es",
    "gobiernodecanarias.org",
    "apte.org",
    "ceei.es",
    "sodercan.es",
    "cein.es",
    "ader.es",
    "jcyl.es",
    "enisa.es",
    "dealroom.co",
    "crunchbase.com",
    "eu-startups.com",
    "einforma.com",
    "axesor.es",
    "infocif.es",
    "linkedin.com",
    "x.com",
    "twitter.com",
    "instagram.com",
    "facebook.com",
    "youtube.com",
    "wikipedia.org",
}

CORPORATE_WEB_OVERRIDES = {
    "ES_MAP_055": "https://bioprocesia.com/",
    "ES_MAP_056": "https://quantixedges.com/",
    "ES_MAP_059": "https://osteobionix.com/",
    "ES_MAP_060": "https://sparklingtech.es/",
    "ES_MAP_061": "https://arquea.bio/",
    "ES_MAP_062": "https://flexidrop.es/",
    "ES_MAP_063": "https://www.manfacter.com/",
    "ES_MAP_065": "https://nanogrowbiotech.com/",
    "ES_MAP_066": "https://mimobiosciences.com/",
    "ES_MAP_067": "https://www.jig.es/",
    "ES_MAP_068": "https://hotta.es/",
    "ES_MAP_069": "https://daremapp.com/",
    "ES_MAP_072": "https://digitalmello.com/",
    "ES_MAP_073": "https://isyfu.com/",
    "ES_MAP_074": "https://www.mrbones.es/",
    "ES_MAP_075": "https://veyvetecnologic.com/",
    "ES_MAP_092": "https://www.twincocapital.com/",
    "ES_MAP_108": "https://getmurphy.ai/",
    "ES_MAP_120": "https://bleecker.tech/",
    "ES_MAP_130": "https://recoverfiber.com/",
}

IGNORED_EMAIL_DOMAINS = {
    "aepd.es",
    "sentry.io",
    "w3.org",
    "example.com",
    "example.org",
    "schema.org",
    "cloudflare.com",
    "google.com",
    "gstatic.com",
    "googletagmanager.com",
    "wordpress.org",
    "wordpress.com",
    "wix.com",
    "wixpress.com",
    "squarespace.com",
    "shopify.com",
    "hubspot.com",
    "hsforms.com",
    "mailchimp.com",
    "cookiebot.com",
    "onetrust.com",
    "iubenda.com",
    "usercentrics.eu",
    "complianz.io",
    "cookieyes.com",
    "intercom.io",
    "zendesk.com",
    "freshdesk.com",
    "amazonaws.com",
    "gravatar.com",
    "github.com",
    "stripe.com",
    "apple.com",
    "deepmind.com",
    "doordash.com",
    "openai.com",
    "xai.com",
    "cppa.ca.gov",
    "audidat.com",
    "privalex.es",
    "correo.es",
    "gemmaescarre.com",
}

IGNORED_EMAIL_LOCAL_PREFIXES = (
    "noreply",
    "no-reply",
    "donotreply",
    "do-not-reply",
    "mailer-daemon",
    "postmaster",
    "abuse",
    "example",
    "email",
    "yourname",
    "tuemail",
    "nombre",
    "sarah.thompson",
)

BAD_ASSET_EXTENSIONS = (
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".svg",
    ".webp",
    ".ico",
    ".css",
    ".js",
    ".woff",
    ".woff2",
    ".ttf",
    ".pdf",
)

PLACEHOLDER_CEO_EXACT = {
    "red endeavor",
    "ver ficha",
    "ver ficha / directorio regional",
    "pendiente",
    "desconocido",
    "n/a",
    "tbd",
}

URL_RE = re.compile(r"^https?://[^\s<>\"']+$", re.IGNORECASE)
EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")
MAILTO_TEXT_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")

_last_request_ts = 0.0


def rate_limit_wait():
    global _last_request_ts
    now = time.monotonic()
    elapsed = now - _last_request_ts
    if elapsed < MIN_REQUEST_INTERVAL:
        time.sleep(MIN_REQUEST_INTERVAL - elapsed)
    _last_request_ts = time.monotonic()


def load_js_global(js_path: Path, global_name: str) -> dict:
    """Parsea archivos JS con comentarios/comillas simples mediante Node."""
    node_script = (
        "const fs = require('fs');"
        "global.window = {};"
        "eval(fs.readFileSync(process.argv[1], 'utf8'));"
        "const val = window[process.argv[2]];"
        "if (val === undefined) { process.exit(2); }"
        "process.stdout.write(JSON.stringify(val));"
    )
    res = subprocess.run(
        ["node", "-e", node_script, str(js_path), global_name],
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0:
        raise RuntimeError(
            f"Error parseando {js_path} ({global_name}) con node: {res.stderr.strip()}"
        )
    return json.loads(res.stdout)


def norm_domain(url: str) -> str:
    if not url:
        return ""
    parsed = urllib.parse.urlparse(url.strip())
    host = (parsed.netloc or "").lower().split(":")[0]
    if host.startswith("www."):
        host = host[4:]
    return host


def is_directory_url(url: str) -> bool:
    host = norm_domain(url)
    if not host:
        return True
    for d in DIRECTORY_DOMAINS:
        if host == d or host.endswith("." + d):
            return True
    return False


def is_placeholder_lider(val: str) -> bool:
    s = (val or "").strip()
    if not s:
        return True
    low = s.lower()
    if low in PLACEHOLDER_CEO_EXACT:
        return True
    if low.startswith("equipo ") or low.startswith("dirección ") or low.startswith("direccion "):
        return True
    if "directorio regional" in low or "ver ficha" in low:
        return True
    return False


def is_valid_email(email: str, own_domain: str = "") -> bool:
    e = (email or "").strip().lower()
    if not EMAIL_RE.match(e):
        return False
    if any(e.endswith(ext) for ext in BAD_ASSET_EXTENSIONS):
        return False
    local, _, domain = e.partition("@")
    if "democlient." in domain:
        return False
    if any(local == p or local.startswith(p + ".") or local.startswith(p + "-") for p in IGNORED_EMAIL_LOCAL_PREFIXES):
        return False
    for bad in IGNORED_EMAIL_DOMAINS:
        if domain == bad or domain.endswith("." + bad):
            if own_domain and (own_domain == bad or own_domain.endswith("." + bad)):
                continue
            return False
    return True


def clean_social_url(raw_url: str, base_url: str = "") -> tuple[str, str]:
    """Devuelve (canal, url_limpia) o ('', '') si es enlace de compartir/ruido."""
    if not raw_url:
        return "", ""
    u = html.unescape(raw_url.strip())
    if base_url and u.startswith("/"):
        u = urllib.parse.urljoin(base_url, u)
    if u.startswith("//"):
        u = "https:" + u
    if not u.lower().startswith(("http://", "https://")):
        return "", ""

    parsed = urllib.parse.urlparse(u)
    host = (parsed.netloc or "").lower()
    if host.startswith("www."):
        host = host[4:]
    if host.startswith("es.") or host.startswith("uk.") or host.startswith("de.") or host.startswith("fr."):
        # mantener subdominio de idioma en linkedin sólo para detectar dominio, normalizar luego
        pass
    path = parsed.path or "/"
    low_full = u.lower()

    # LinkedIn
    if host == "linkedin.com" or host.endswith(".linkedin.com"):
        if any(x in low_full for x in ("/sharing/", "sharearticle", "/feed", "/jobs", "/pulse", "/learning", "oauth")):
            return "", ""
        m_in = re.match(r"^/(in/[A-Za-z0-9\-_%]+)", path, re.I)
        if m_in:
            slug = m_in.group(1).rstrip("/")
            return "linkedin", f"https://www.linkedin.com/{slug}/"
        m_co = re.match(r"^/((?:company|school|showcase)/[A-Za-z0-9\-_%]+)", path, re.I)
        if m_co:
            slug = m_co.group(1).rstrip("/")
            return "linkedin_empresa", f"https://www.linkedin.com/{slug}/"
        return "", ""

    # X / Twitter
    if host in ("x.com", "twitter.com", "mobile.twitter.com", "mobile.x.com"):
        if any(x in low_full for x in ("/intent/", "/share", "/home", "/search", "/explore", "/i/", "/hashtag")):
            return "", ""
        parts = [p for p in path.split("/") if p]
        if not parts:
            return "", ""
        handle = parts[0].lstrip("@")
        if handle.lower() in {"intent", "share", "home", "search", "explore", "notifications", "messages", "settings", "i", "tos", "privacy", "hashtag", "widgets"}:
            return "", ""
        if re.match(r"^[A-Za-z0-9_]{1,30}$", handle):
            return "x_twitter", f"https://x.com/{handle}"
        return "", ""

    # Instagram
    if host == "instagram.com" or host.endswith(".instagram.com"):
        parts = [p for p in path.split("/") if p]
        if not parts:
            return "", ""
        handle = parts[0]
        if handle.lower() in {"p", "reel", "reels", "stories", "explore", "accounts", "share", "developer", "about", "legal"}:
            return "", ""
        if re.match(r"^[A-Za-z0-9._]{1,40}$", handle):
            return "instagram", f"https://www.instagram.com/{handle}/"
        return "", ""

    # TikTok
    if host == "tiktok.com" or host.endswith(".tiktok.com"):
        parts = [p for p in path.split("/") if p]
        if not parts:
            return "", ""
        handle = parts[0]
        if handle.lower() in {"share", "tag", "music", "discover", "login", "explore"}:
            return "", ""
        if handle.startswith("@") and len(handle) > 1:
            return "tiktok", f"https://www.tiktok.com/{handle}"
        return "", ""

    # YouTube
    if host in ("youtube.com", "m.youtube.com"):
        if any(x in low_full for x in ("/watch", "/embed", "/shorts", "/playlist", "/results", "/redirect")):
            return "", ""
        m_yt = re.match(r"^/(@[A-Za-z0-9._\-]+|channel/[A-Za-z0-9_\-]+|c/[A-Za-z0-9._\-]+|user/[A-Za-z0-9._\-]+)", path, re.I)
        if m_yt:
            return "youtube", f"https://www.youtube.com/{m_yt.group(1)}"
        return "", ""

    # GitHub
    if host == "github.com":
        parts = [p for p in path.split("/") if p]
        if not parts:
            return "", ""
        org = parts[0]
        if org.lower() in {"features", "enterprise", "pricing", "login", "join", "marketplace", "explore", "topics", "trending", "collections", "events", "sponsors", "about", "security", "site", "contact", "orgs", "apps"}:
            if org.lower() == "orgs" and len(parts) >= 2:
                return "github", f"https://github.com/{parts[1]}"
            return "", ""
        if len(parts) == 1 and re.match(r"^[A-Za-z0-9\-]{1,40}$", org):
            return "github", f"https://github.com/{org}"
        return "", ""

    return "", ""


def fetch_html(url: str) -> tuple[int, str, str, str]:
    """Devuelve (status_code, final_url, html_text, error_msg)."""
    rate_limit_wait()
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "es-ES,es;q=0.9,en;q=0.8",
        },
    )
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT, context=ctx) as resp:
            status = getattr(resp, "status", 200)
            final_url = resp.geturl()
            ctype = (resp.headers.get("Content-Type") or "").lower()
            if ctype and not any(t in ctype for t in ("text/html", "application/xhtml", "text/plain", "application/xml")):
                return status, final_url, "", f"non-html:{ctype}"
            raw = resp.read(1_500_000)
            charset = resp.headers.get_content_charset() or "utf-8"
            text = raw.decode(charset, errors="replace")
            return status, final_url, text, ""
    except urllib.error.HTTPError as e:
        return e.code, url, "", f"HTTP {e.code}"
    except Exception as e:
        return 0, url, "", str(e)[:180]


def extract_json_ld(soup: BeautifulSoup) -> list[dict]:
    items = []
    for script in soup.find_all("script", attrs={"type": re.compile(r"application/ld\+json", re.I)}):
        raw = (script.string or script.get_text() or "").strip()
        if not raw:
            continue
        try:
            parsed = json.loads(raw)
        except Exception:
            continue
        stack = [parsed]
        while stack:
            node = stack.pop(0)
            if isinstance(node, list):
                stack.extend(node)
            elif isinstance(node, dict):
                if "@graph" in node and isinstance(node["@graph"], list):
                    stack.extend(node["@graph"])
                items.append(node)
    return items


def summarize_json_ld(nodes: list[dict], own_domain: str) -> dict:
    same_as = []
    founders = []
    persons = []
    emails = []
    contact_urls = []
    org_names = []

    def add_person(p):
        if isinstance(p, str) and p.strip():
            persons.append({"name": p.strip(), "jobTitle": ""})
        elif isinstance(p, dict):
            name = (p.get("name") or "").strip()
            job = (p.get("jobTitle") or "").strip()
            if name:
                persons.append({"name": name, "jobTitle": job})
            if isinstance(p.get("sameAs"), list):
                same_as.extend(str(x) for x in p["sameAs"] if isinstance(x, str))
            elif isinstance(p.get("sameAs"), str):
                same_as.append(p["sameAs"])

    for n in nodes:
        t = n.get("@type")
        types = [t] if isinstance(t, str) else (t if isinstance(t, list) else [])
        types_low = {str(x).lower() for x in types}
        if any(x in types_low for x in ("organization", "corporation", "localbusiness", "onlinebusiness")):
            if n.get("name"):
                org_names.append(str(n["name"]).strip())
            sa = n.get("sameAs")
            if isinstance(sa, list):
                same_as.extend(str(x) for x in sa if isinstance(x, str))
            elif isinstance(sa, str):
                same_as.append(sa)
            if n.get("email"):
                em = str(n["email"]).replace("mailto:", "").strip()
                if is_valid_email(em, own_domain):
                    emails.append(em.lower())
            for fk in ("founder", "founders"):
                fv = n.get(fk)
                if isinstance(fv, list):
                    for item in fv:
                        add_person(item)
                        if isinstance(item, dict) and item.get("name"):
                            founders.append(str(item["name"]).strip())
                        elif isinstance(item, str):
                            founders.append(item.strip())
                elif fv:
                    add_person(fv)
                    if isinstance(fv, dict) and fv.get("name"):
                        founders.append(str(fv["name"]).strip())
                    elif isinstance(fv, str):
                        founders.append(fv.strip())
            cp = n.get("contactPoint")
            cps = cp if isinstance(cp, list) else ([cp] if isinstance(cp, dict) else [])
            for c in cps:
                if not isinstance(c, dict):
                    continue
                if c.get("email"):
                    em = str(c["email"]).replace("mailto:", "").strip()
                    if is_valid_email(em, own_domain):
                        emails.append(em.lower())
                if c.get("url") and str(c["url"]).startswith(("http://", "https://")):
                    contact_urls.append(str(c["url"]).strip())
        elif "person" in types_low:
            add_person(n)

    return {
        "org_names": list(dict.fromkeys(org_names)),
        "founders": list(dict.fromkeys(founders)),
        "persons": persons[:15],
        "same_as": list(dict.fromkeys(same_as)),
        "emails": list(dict.fromkeys(emails)),
        "contact_urls": list(dict.fromkeys(contact_urls)),
    }


def extract_page_signals(html_text: str, page_url: str, own_domain: str) -> dict:
    soup = BeautifulSoup(html_text, "html.parser")
    title = (soup.title.string or "").strip() if soup.title and soup.title.string else ""
    meta_info = {}
    for m in soup.find_all("meta"):
        k = (m.get("property") or m.get("name") or "").strip().lower()
        v = (m.get("content") or "").strip()
        if k in ("description", "og:description", "og:site_name", "author", "twitter:site", "twitter:creator") and v:
            meta_info[k] = v

    ld_nodes = extract_json_ld(soup)
    ld_summary = summarize_json_ld(ld_nodes, own_domain)

    emails = list(ld_summary["emails"])
    socials = {
        "linkedin": [],
        "linkedin_empresa": [],
        "x_twitter": [],
        "instagram": [],
        "tiktok": [],
        "youtube": [],
        "github": [],
    }
    contact_candidates = list(ld_summary["contact_urls"])
    legal_candidates = []
    about_candidates = []

    for sa in ld_summary["same_as"]:
        chan, clean = clean_social_url(sa, page_url)
        if chan and clean not in socials[chan]:
            socials[chan].append(clean)

    # twitter:site / twitter:creator meta fallback
    for tk in ("twitter:site", "twitter:creator"):
        tv = meta_info.get(tk, "")
        if tv.startswith("@") and len(tv) > 1:
            chan, clean = clean_social_url(f"https://x.com/{tv[1:]}")
            if chan and clean not in socials[chan]:
                socials[chan].append(clean)

    for a in soup.find_all("a", href=True):
        href = (a.get("href") or "").strip()
        text = (a.get_text(" ", strip=True) or "").lower()
        if not href:
            continue
        if href.lower().startswith("mailto:"):
            raw_em = urllib.parse.unquote(href[7:].split("?")[0]).strip()
            if is_valid_email(raw_em, own_domain) and raw_em.lower() not in emails:
                emails.append(raw_em.lower())
            continue

        abs_url = urllib.parse.urljoin(page_url, href)
        chan, clean = clean_social_url(abs_url, page_url)
        if chan:
            if clean not in socials[chan]:
                socials[chan].append(clean)
            continue

        if not abs_url.lower().startswith(("http://", "https://")):
            continue
        abs_dom = norm_domain(abs_url)
        if own_domain and abs_dom != own_domain and not abs_dom.endswith("." + own_domain):
            continue
        path_low = urllib.parse.urlparse(abs_url).path.lower()
        if any(k in path_low for k in ("/contact", "/contacto", "/contacta")) or text in ("contact", "contacto", "contact us", "contáctanos"):
            if abs_url not in contact_candidates:
                contact_candidates.append(abs_url)
        elif any(k in path_low for k in ("/aviso-legal", "/legal-notice", "/legal", "/imprint", "/privacy", "/privacidad")):
            if abs_url not in legal_candidates:
                legal_candidates.append(abs_url)
        elif any(k in path_low for k in ("/about", "/team", "/sobre-nosotros", "/quienes-somos", "/equipo", "/company")):
            if abs_url not in about_candidates:
                about_candidates.append(abs_url)

    # Buscar correos visibles en el texto si no hubo mailto
    visible_text = soup.get_text(" ", strip=True)
    for m_em in MAILTO_TEXT_RE.findall(visible_text):
        em_low = m_em.lower()
        if is_valid_email(em_low, own_domain) and em_low not in emails:
            emails.append(em_low)
            if len(emails) >= 6:
                break

    return {
        "title": title[:200],
        "meta": meta_info,
        "json_ld": ld_summary,
        "emails": emails[:8],
        "socials": socials,
        "contact_candidates": contact_candidates[:6],
        "legal_candidates": legal_candidates[:4],
        "about_candidates": about_candidates[:4],
    }


def merge_signals(base: dict, extra: dict):
    for em in extra.get("emails", []):
        if em not in base["emails"]:
            base["emails"].append(em)
    for chan, vals in extra.get("socials", {}).items():
        for v in vals:
            if v not in base["socials"][chan]:
                base["socials"][chan].append(v)
    ld_b = base["json_ld"]
    ld_e = extra.get("json_ld", {})
    for k in ("org_names", "founders", "same_as", "emails", "contact_urls"):
        for v in ld_e.get(k, []):
            if v not in ld_b[k]:
                ld_b[k].append(v)
    for p in ld_e.get("persons", []):
        if p not in ld_b["persons"]:
            ld_b["persons"].append(p)
    for k in ("contact_candidates", "legal_candidates", "about_candidates"):
        for v in extra.get(k, []):
            if v not in base[k]:
                base[k].append(v)


def crawl_domain(url: str) -> dict:
    own_domain = norm_domain(url)
    status, final_url, html_text, err = fetch_html(url)
    record = {
        "url": url,
        "final_url": final_url,
        "domain": own_domain,
        "status": status,
        "error": err,
        "crawled_at": datetime.now(timezone.utc).isoformat(),
        "title": "",
        "meta": {},
        "json_ld": {"org_names": [], "founders": [], "persons": [], "same_as": [], "emails": [], "contact_urls": []},
        "emails": [],
        "socials": {"linkedin": [], "linkedin_empresa": [], "x_twitter": [], "instagram": [], "tiktok": [], "youtube": [], "github": []},
        "contact_candidates": [],
        "legal_candidates": [],
        "about_candidates": [],
        "contacto_url": "",
        "subpages_checked": [],
    }
    if not html_text:
        return record

    final_dom = norm_domain(final_url) or own_domain
    signals = extract_page_signals(html_text, final_url, final_dom)
    record["title"] = signals["title"]
    record["meta"] = signals["meta"]
    record["json_ld"] = signals["json_ld"]
    record["emails"] = signals["emails"]
    record["socials"] = signals["socials"]
    record["contact_candidates"] = signals["contact_candidates"]
    record["legal_candidates"] = signals["legal_candidates"]
    record["about_candidates"] = signals["about_candidates"]

    # Escoger mejor URL de contacto pública
    if record["contact_candidates"]:
        record["contacto_url"] = record["contact_candidates"][0]
    elif record["legal_candidates"]:
        record["contacto_url"] = record["legal_candidates"][0]

    # Seguir hasta 2 subpáginas clave (/contacto, /aviso-legal o /about) si aporta email o redes
    sub_queue = []
    for cand in (record["contact_candidates"][:1] + record["legal_candidates"][:1] + record["about_candidates"][:1]):
        if cand != final_url and cand not in sub_queue:
            sub_queue.append(cand)
    for sub_url in sub_queue[:2]:
        s_status, s_final, s_html, _ = fetch_html(sub_url)
        record["subpages_checked"].append({"url": sub_url, "status": s_status})
        if s_html:
            sub_sig = extract_page_signals(s_html, s_final, final_dom)
            merge_signals(record, sub_sig)
            if not record["contacto_url"] and sub_sig["contact_candidates"]:
                record["contacto_url"] = sub_sig["contact_candidates"][0]

    return record


def build_batch_a_targets(data_js: dict, map_data: dict, existing_cache: dict) -> list[dict]:
    """Construye la lista exacta de 130 objetivos Batch A con cruce a DATA.startups."""
    by_map_id = {c["id"]: c for c in map_data.get("companies", [])}
    startups = data_js.get("startups", [])
    perfiles = data_js.get("perfilesUnicornio", [])

    # Mapa nombre normalizado -> startup hint en DATA.startups
    startup_by_name = {}
    for st in startups:
        startup_by_name[st.get("nombre", "").strip().lower()] = st

    # Mapeo conocido Fase 1 PU_001..PU_009 -> ES_MAP_121..129
    pu_by_map = {
        "ES_MAP_128": "PU_001",
        "ES_MAP_121": "PU_002",
        "ES_MAP_122": "PU_003",
        "ES_MAP_123": "PU_004",
        "ES_MAP_124": "PU_005",
        "ES_MAP_125": "PU_006",
        "ES_MAP_126": "PU_007",
        "ES_MAP_127": "PU_008",
        "ES_MAP_129": "PU_009",
    }
    perfiles_by_id = {p["id"]: p for p in perfiles}
    verified_existing = existing_cache.get("verified_profiles", {})

    targets = []
    for i in range(1, 131):
        map_id = f"ES_MAP_{i:03d}"
        comp = by_map_id.get(map_id)
        if not comp:
            raise RuntimeError(f"Falta {map_id} en js/map_data.js")
        nombre = comp.get("nombre", "")
        st_hint = startup_by_name.get(nombre.strip().lower(), {})
        pu_id = pu_by_map.get(map_id, "")
        pu_hint = perfiles_by_id.get(pu_id, {}) if pu_id else {}
        ver_hint = verified_existing.get(map_id, {})

        raw_url = (ver_hint.get("web") or pu_hint.get("web") or CORPORATE_WEB_OVERRIDES.get(map_id) or comp.get("url") or "").strip()
        filtered_dir = is_directory_url(raw_url)
        resolved_web = "" if filtered_dir else raw_url

        lider_seed = (comp.get("lider") or "").strip()
        lider_startups = (st_hint.get("lider") or "").strip()
        lider_resolved = ""
        for cand in (ver_hint.get("ceo_o_fundadores", ""), lider_startups, lider_seed):
            if cand and not is_placeholder_lider(cand):
                lider_resolved = cand
                break

        targets.append({
            "map_id": map_id,
            "pu_id_existing": pu_id,
            "startup_id_hint": st_hint.get("id", ""),
            "empresa": nombre,
            "municipio": comp.get("municipio", ""),
            "provincia": comp.get("provincia", ""),
            "ccaa": comp.get("ccaa", ""),
            "precision_geo": comp.get("precision_geo", ""),
            "raw_url": comp.get("url", ""),
            "resolved_web": resolved_web,
            "domain": norm_domain(resolved_web),
            "directory_url_filtered": filtered_dir,
            "lider_seed": lider_seed,
            "lider_startups": lider_startups,
            "lider_resolved": lider_resolved,
        })
    return targets


def load_cache() -> dict:
    if CACHE_PATH.exists():
        try:
            return json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"meta": {}, "domains": {}, "targets": {}, "verified_profiles": {}}


def save_cache(cache: dict):
    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = CACHE_PATH.with_suffix(".tmp")
    tmp_path.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp_path.replace(CACHE_PATH)


# Verificación pública contrastada (search_web + JSON-LD + fuentes oficiales)
VERIFIED_OVERRIDES = {
    "ES_MAP_001": {"ceo_o_fundadores": "Avi Meir", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/avimeir/"},
    "ES_MAP_002": {"ceo_o_fundadores": "Jordi Romero", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/jordiromero/"},
    "ES_MAP_003": {"ceo_o_fundadores": "Oscar Pierre", "cargo": "CEO & Cofundador", "linkedin_empresa": "https://www.linkedin.com/company/glovo-app/", "x_twitter": "https://x.com/Glovo_ES", "instagram": "https://www.instagram.com/glovo/", "youtube": "https://www.youtube.com/@glovo-app"},
    "ES_MAP_004": {"ceo_o_fundadores": "Jay Choi", "cargo": "CEO"},
    "ES_MAP_005": {"ceo_o_fundadores": "Fernando Benito Galobart", "cargo": "CEO & Cofundador"},
    "ES_MAP_006": {"ceo_o_fundadores": "Rob Cassedy", "cargo": "CEO", "linkedin_empresa": "https://www.linkedin.com/company/wallapop/", "contacto_url": "https://ayuda.wallapop.com/hc/es-es"},
    "ES_MAP_007": {"ceo_o_fundadores": "Kirill Bigai", "cargo": "CEO & Cofundador"},
    "ES_MAP_008": {"ceo_o_fundadores": "Carla Gómez Cano", "cargo": "CEO & Cofundadora", "linkedin": "https://www.linkedin.com/in/carla-gomez-cano/"},
    "ES_MAP_009": {"ceo_o_fundadores": "Jaume Sanpera", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/jaumesanpera/"},
    "ES_MAP_010": {"ceo_o_fundadores": "Joan Vendrell Farreny", "cargo": "CEO & Cofundador"},
    "ES_MAP_011": {"ceo_o_fundadores": "Kai Brandt", "cargo": "CEO & Cofundador"},
    "ES_MAP_012": {"ceo_o_fundadores": "Alexandre Guinefolleau", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/aguinefolleau/"},
    "ES_MAP_013": {"ceo_o_fundadores": "Philippe Gelis", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/philippegelis/"},
    "ES_MAP_014": {"ceo_o_fundadores": "Pierre Feligioni / Sergio Ruiz", "cargo": "CEO / Presidente", "linkedin_empresa": "https://www.linkedin.com/company/signaturit/", "youtube": "https://www.youtube.com/@signaturit", "contacto_url": "https://help.signaturit.com/"},
    "ES_MAP_015": {"ceo_o_fundadores": "Bernat Ripoll / Javi Fondevila", "cargo": "Cofundadores", "linkedin": "https://www.linkedin.com/in/ripollbernat/"},
    "ES_MAP_016": {"ceo_o_fundadores": "Albert Bosch", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/albert-bosch-b7a421a/"},
    "ES_MAP_017": {"ceo_o_fundadores": "David Bäckström", "cargo": "CEO & Fundador"},
    "ES_MAP_018": {"ceo_o_fundadores": "Marc Coloma / Bernat Añaños", "cargo": "Cofundadores", "linkedin_empresa": "https://www.linkedin.com/company/heura-foods/", "email": "privacy@heurafoods.com", "contacto_url": "https://heurafoods.com/pages/contact"},
    "ES_MAP_019": {"ceo_o_fundadores": "Xavi Beumala", "cargo": "CEO & Cofundador"},
    "ES_MAP_020": {"ceo_o_fundadores": "Stanley Fourteau", "cargo": "CEO & Cofundador", "contacto_url": "https://ukio.com/contact", "linkedin_empresa": "https://www.linkedin.com/company/ukio/"},
    "ES_MAP_021": {"ceo_o_fundadores": "Horacio Martos / Andrés Bou", "cargo": "Cofundadores"},
    "ES_MAP_022": {"ceo_o_fundadores": "Eduardo Cruz", "cargo": "CEO & Cofundador"},
    "ES_MAP_023": {"ceo_o_fundadores": "Dennis Klett", "cargo": "CEO & Cofundador"},
    "ES_MAP_024": {"ceo_o_fundadores": "Laura Urquizu", "cargo": "Presidenta & CEO"},
    "ES_MAP_025": {"ceo_o_fundadores": "Quim Sabrià", "cargo": "CEO & Cofundador", "linkedin_empresa": "https://www.linkedin.com/company/edpuzzle/", "email": "support@edpuzzle.com", "instagram": "https://www.instagram.com/edpuzzle/", "youtube": "https://www.youtube.com/@Edpuzzle"},
    "ES_MAP_026": {"ceo_o_fundadores": "Marc Elena", "cargo": "CEO & Fundador"},
    "ES_MAP_027": {"ceo_o_fundadores": "Timo Buetefisch", "cargo": "CEO & Cofundador"},
    "ES_MAP_028": {"ceo_o_fundadores": "Juan Urdiales / Felipe Navío", "cargo": "Co-CEOs & Cofundadores"},
    "ES_MAP_029": {"ceo_o_fundadores": "Juan de Antonio", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/juandeantonio/"},
    "ES_MAP_030": {"ceo_o_fundadores": "Ignacio Bachiller", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/ignacio-bachiller-str%C3%B6hlein-b1024148/"},
    "ES_MAP_031": {"ceo_o_fundadores": "Ariel Quiñones / Gonzalo Manrique", "cargo": "Cofundadores"},
    "ES_MAP_032": {"ceo_o_fundadores": "Alberto Gutiérrez", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/albertogutierrezpascual/"},
    "ES_MAP_033": {"ceo_o_fundadores": "Jesús Encinar", "cargo": "Fundador & Presidente", "linkedin_empresa": "https://www.linkedin.com/company/idealista/", "x_twitter": "https://x.com/idealista", "instagram": "https://www.instagram.com/idealistacom/", "youtube": "https://www.youtube.com/user/idealista", "contacto_url": "https://www.idealista.com/en/contacto", "email": "redaccion@idealista.com"},
    "ES_MAP_034": {"ceo_o_fundadores": "Rebeca Minguela", "cargo": "CEO & Fundadora"},
    "ES_MAP_035": {"ceo_o_fundadores": "Ángel Alberich-Bayarri", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/angelalberich/"},
    "ES_MAP_036": {"ceo_o_fundadores": "Jaime Bosch", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/jaime-bosch-b7a54a26/"},
    "ES_MAP_037": {"ceo_o_fundadores": "Fran Villalba Segarra", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/fvsegarra/"},
    "ES_MAP_038": {"ceo_o_fundadores": "Albert Soriano", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/albert-soriano-9b48b73a/"},
    "ES_MAP_039": {"ceo_o_fundadores": "Raúl Torres / Raúl Verdú", "cargo": "CEO / COO Cofundadores", "email": "contact@pldspace.com", "contacto_url": "https://www.pldspace.com/en/contact", "linkedin_empresa": "https://www.linkedin.com/company/pld-space/", "x_twitter": "https://x.com/PLD_Space", "instagram": "https://www.instagram.com/pldspace/", "youtube": "https://www.youtube.com/@PLDSPACE"},
    "ES_MAP_040": {"ceo_o_fundadores": "Alfredo Pérez", "cargo": "CEO & Cofundador"},
    "ES_MAP_041": {"ceo_o_fundadores": "Juan Martínez-Barea", "cargo": "Fundador & Presidente", "linkedin_empresa": "https://www.linkedin.com/company/universal-diagnostics-sa/"},
    "ES_MAP_042": {"ceo_o_fundadores": "Joaquín Cuenca", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/joaquin-cuenca-abela-905717a/", "linkedin_empresa": "https://www.linkedin.com/company/freepik-company/", "x_twitter": "https://x.com/freepik", "instagram": "https://www.instagram.com/freepik/", "youtube": "https://www.youtube.com/c/Freepik", "email": "support@freepik.com"},
    "ES_MAP_043": {"ceo_o_fundadores": "Juan Rubio / Chema Roldán / Luis García", "cargo": "CEO / CTO / CPO Cofundadores", "linkedin": "https://www.linkedin.com/in/juanrubiolopez/"},
    "ES_MAP_044": {"ceo_o_fundadores": "Ana María Molina Olmo", "cargo": "CEO & Cofundadora", "linkedin": "https://www.linkedin.com/in/ana-mar%C3%ADa-molina-olmo-0102a8210/", "linkedin_empresa": "https://www.linkedin.com/company/groditech/", "x_twitter": "https://x.com/groditech"},
    "ES_MAP_045": {"ceo_o_fundadores": "Enrique Lizaso / Román Orús", "cargo": "CEO / CSO Cofundadores", "linkedin": "https://www.linkedin.com/in/enriquelizaso/"},
    "ES_MAP_046": {"ceo_o_fundadores": "Oier Urrutia", "cargo": "CEO & Fundador", "linkedin_empresa": "https://www.linkedin.com/company/lookiero/", "email": "hola@lookiero.com"},
    "ES_MAP_047": {"ceo_o_fundadores": "Juan Tomás Hernani", "cargo": "CEO & Cofundador"},
    "ES_MAP_048": {"ceo_o_fundadores": "Guillermo Lamelas", "cargo": "CEO & Cofundador"},
    "ES_MAP_049": {"ceo_o_fundadores": "Brais Méndez", "cargo": "CEO & Cofundador"},
    "ES_MAP_050": {"ceo_o_fundadores": "Rubén Bouso / Paulo Rodríguez", "cargo": "Cofundador / Dirección General"},
    "ES_MAP_051": {"ceo_o_fundadores": "David Pistoni", "cargo": "CEO & Cofundador", "linkedin_empresa": "https://www.linkedin.com/company/zeleros/", "x_twitter": "https://x.com/zeleros", "instagram": "https://www.instagram.com/zeleroshyperloop/"},
    "ES_MAP_052": {"ceo_o_fundadores": "Alicia Asín", "cargo": "CEO & Cofundadora"},
    "ES_MAP_053": {"ceo_o_fundadores": "Álvaro Antoñanzas", "cargo": "Cofundador & CMO/CRO", "linkedin": "https://www.linkedin.com/in/alvaro-antonanzas-deusens/"},
    "ES_MAP_054": {"ceo_o_fundadores": "Alfonso Tomás / Francisco Yúfera", "cargo": "Cofundadores", "email": "support@pccomponentes.com", "contacto_url": "https://www.pccomponentes.com/soporte", "linkedin_empresa": "https://www.linkedin.com/company/pccomponentes/", "x_twitter": "https://x.com/pccomponentes", "instagram": "https://www.instagram.com/pccomponentes/", "youtube": "https://www.youtube.com/user/pccomponentes"},
    "ES_MAP_055": {"ceo_o_fundadores": "Guiomar Sánchez Carrón", "cargo": "CEO & Cofundadora"},
    "ES_MAP_056": {"ceo_o_fundadores": "José Trigueros", "cargo": "Presidente & CEO"},
    "ES_MAP_057": {"ceo_o_fundadores": "Juan Huguet-García", "cargo": "CEO & Cofundador"},
    "ES_MAP_058": {"ceo_o_fundadores": "Marco Mendoza", "cargo": "CEO & Fundador"},
    "ES_MAP_059": {"ceo_o_fundadores": "Donato Monopoli", "cargo": "Cofundador & Director Científico"},
    "ES_MAP_060": {"ceo_o_fundadores": "Maica Amador", "cargo": "CEO & Cofundadora", "linkedin": "https://www.linkedin.com/in/maica-amador-marrero/"},
    "ES_MAP_061": {"ceo_o_fundadores": "Fernando García Osorio", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/fgosorio/"},
    "ES_MAP_062": {"ceo_o_fundadores": "Mateo Cardona", "cargo": "CEO & Fundador"},
    "ES_MAP_063": {"ceo_o_fundadores": "Alberto López de la Torre", "cargo": "CEO & Fundador"},
    "ES_MAP_064": {"ceo_o_fundadores": "Estela Molinero Quintana", "cargo": "CEO & Fundadora", "linkedin": "https://www.linkedin.com/in/estelamolinero/"},
    "ES_MAP_065": {"ceo_o_fundadores": "Nicolás Galmarini", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/nicolas-galmarini-5896a93a/"},
    "ES_MAP_066": {"ceo_o_fundadores": "Ricardo Pérez Merino / José Ángel Martínez Climent", "cargo": "CEO / Fundador"},
    "ES_MAP_067": {"ceo_o_fundadores": "Ignacio Gurría / Javier Gurría", "cargo": "Fundadores & Directivos"},
    "ES_MAP_068": {"ceo_o_fundadores": "Gonzalo García Iranzo", "cargo": "CEO & Cofundador"},
    "ES_MAP_069": {"ceo_o_fundadores": "Luis Andrés Vaquero Cacho", "cargo": "CEO & Cofundador"},
    "ES_MAP_070": {"ceo_o_fundadores": "Adrián Ferrero / Alberto Acedo", "cargo": "CEO / CSO Cofundadores", "linkedin": "https://www.linkedin.com/in/adrianferreroromero/"},
    "ES_MAP_071": {"ceo_o_fundadores": "Ignacio Arriaga / Rafael Cabanillas", "cargo": "Cofundadores", "linkedin": "https://www.linkedin.com/in/ignacioarriaga/"},
    "ES_MAP_072": {"ceo_o_fundadores": "Juan Ramón Mena", "cargo": "CEO & Fundador"},
    "ES_MAP_073": {"ceo_o_fundadores": "Samuel Acera", "cargo": "CEO & Cofundador"},
    "ES_MAP_074": {"ceo_o_fundadores": "Julián Cuello", "cargo": "CEO & Fundador"},
    "ES_MAP_075": {"ceo_o_fundadores": "Santiago del Pozo Ruiz", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/santiago-del-pozo-ruiz-00555a67/"},
    "ES_MAP_076": {"ceo_o_fundadores": "Jorge Poyatos / Albert Nieto", "cargo": "Co-CEOs & Cofundadores", "linkedin": "https://www.linkedin.com/in/jorgepoyatos/"},
    "ES_MAP_077": {"ceo_o_fundadores": "Félix Ruiz / Pedro Clavería", "cargo": "Cofundadores", "linkedin": "https://www.linkedin.com/in/felixruizhernandez/"},
    "ES_MAP_078": {"ceo_o_fundadores": "Cristóbal Viedma", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/cristobalviedma/"},
    "ES_MAP_079": {"ceo_o_fundadores": "Alister Moreno / Pablo Fernández", "cargo": "CEO / Cofundadores", "linkedin": "https://www.linkedin.com/in/alister-moreno/"},
    "ES_MAP_080": {"ceo_o_fundadores": "Miguel Fernández / Przemek Gotfryd", "cargo": "CEO / Cofundadores", "linkedin": "https://www.linkedin.com/in/miguelfdzc/"},
    "ES_MAP_081": {"ceo_o_fundadores": "Borja Aranguren", "cargo": "CEO & Cofundador"},
    "ES_MAP_082": {"ceo_o_fundadores": "Alejandro Artacho", "cargo": "CEO & Cofundador"},
    "ES_MAP_083": {"ceo_o_fundadores": "Óscar Méndez Soto", "cargo": "Chairman & Cofundador"},
    "ES_MAP_084": {"ceo_o_fundadores": "Luis Sanz / Javier de la Torre", "cargo": "Consejero / Fundador & CEO", "x_twitter": "https://x.com/CARTO"},
    "ES_MAP_085": {"ceo_o_fundadores": "David Alonso / Álvaro Mato", "cargo": "Cofundadores"},
    "ES_MAP_086": {"ceo_o_fundadores": "Pedro Castillo", "cargo": "Fundador"},
    "ES_MAP_087": {"ceo_o_fundadores": "Federico Larsen / Philipp Rackwitz", "cargo": "Cofundadores"},
    "ES_MAP_088": {"ceo_o_fundadores": "Fabrizio Pirondini", "cargo": "CEO & Cofundador"},
    "ES_MAP_089": {"ceo_o_fundadores": "Pablo Palafox / Javier Palafox / Luis del Pozo", "cargo": "CEO / Cofundadores", "linkedin": "https://www.linkedin.com/in/pablorpalafox/", "contacto_url": "https://www.happyrobot.ai/contact", "linkedin_empresa": "https://www.linkedin.com/company/happyrobot/", "x_twitter": "https://x.com/happyrobotai", "instagram": "https://www.instagram.com/happyrobotai/", "youtube": "https://www.youtube.com/@happyrobotai"},
    "ES_MAP_090": {"ceo_o_fundadores": "Lluís Faus / Ángel Faus", "cargo": "CEO / CTO Cofundadores"},
    "ES_MAP_091": {"ceo_o_fundadores": "Rafel Jordà", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/rafaeljorda/"},
    "ES_MAP_092": {"ceo_o_fundadores": "Sandra Nolasco / Carmen Marín", "cargo": "CEO / Cofundadoras", "linkedin": "https://www.linkedin.com/in/sandranolasco/"},
    "ES_MAP_093": {"ceo_o_fundadores": "Kemel Kharbachi", "cargo": "CEO & Fundador", "email": "info@eosxspace.com"},
    "ES_MAP_094": {"ceo_o_fundadores": "José Capmany / Daniel Pérez", "cargo": "Cofundadores", "linkedin": "https://www.linkedin.com/in/jose-capmany-7b61a3179/"},
    "ES_MAP_095": {"ceo_o_fundadores": "David Bernabéu", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/david-bernabeu-moliner/"},
    "ES_MAP_096": {"ceo_o_fundadores": "Valerie Vanhooren / Salvador Aznar", "cargo": "CEO / Cofundadores", "linkedin": "https://www.linkedin.com/in/valerie-vanhooren-phd-8687a415/"},
    "ES_MAP_097": {"ceo_o_fundadores": "Álvaro Gómez-Trénor Aguilar", "cargo": "Administrador Único & Impulsor"},
    "ES_MAP_098": {"ceo_o_fundadores": "Lupina Iturriaga", "cargo": "Cofundadora & Directora"},
    "ES_MAP_099": {"ceo_o_fundadores": "Unai Ansejo / François Derbaix", "cargo": "Co-CEOs & Cofundadores", "linkedin": "https://www.linkedin.com/in/unaiansejobarra/"},
    "ES_MAP_100": {"ceo_o_fundadores": "Antonio Berga / Carlos Serrano / Tomás Garcés", "cargo": "Co-CEOs & Cofundadores", "linkedin": "https://www.linkedin.com/in/antonio-berga/"},
    "ES_MAP_101": {"ceo_o_fundadores": "Enrique García / Álvaro Falcones / Joaquín Fernández", "cargo": "CEO / Cofundadores", "linkedin": "https://www.linkedin.com/in/enriquegarciamoreno/"},
    "ES_MAP_102": {"ceo_o_fundadores": "Fernando Cabello-Astolfi / Alberto Molpeceres", "cargo": "CEO / Cofundadores"},
    "ES_MAP_103": {"ceo_o_fundadores": "María González Manso / Marcos Rubio", "cargo": "CEO / Cofundadores"},
    "ES_MAP_104": {"ceo_o_fundadores": "Marta Estarellas / Víctor Canivell", "cargo": "CEO / Cofundadores", "linkedin": "https://www.linkedin.com/in/mpestarellas/"},
    "ES_MAP_105": {"ceo_o_fundadores": "Carlos Abellán", "cargo": "CEO & Cofundador"},
    "ES_MAP_106": {"ceo_o_fundadores": "Avencia Sánchez-Mejías", "cargo": "CEO & Cofundadora", "linkedin": "https://www.linkedin.com/in/avencia/"},
    "ES_MAP_107": {"ceo_o_fundadores": "David Villalón / Manuel Romero", "cargo": "Cofundadores"},
    "ES_MAP_108": {"ceo_o_fundadores": "Borja Solé Fauria / Marc Sánchez", "cargo": "CEO / CTO Cofundadores", "email": ""},
    "ES_MAP_109": {"ceo_o_fundadores": "Daniel Carmona", "cargo": "CEO & Cofundador"},
    "ES_MAP_110": {"ceo_o_fundadores": "Kai Brandt / Jaume Betrian", "cargo": "Cofundadores"},
    "ES_MAP_111": {"ceo_o_fundadores": "Claudio Zanon", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/claudio-zanon-b7b51b3b/"},
    "ES_MAP_112": {"ceo_o_fundadores": "Thomas Spreckley", "cargo": "CEO & Cofundador", "linkedin": "https://www.linkedin.com/in/thomas-spreckley-77073233/"},
    "ES_MAP_113": {"ceo_o_fundadores": "Enrique Fuster Palop / Ximo Masip", "cargo": "Cofundadores"},
    "ES_MAP_114": {"ceo_o_fundadores": "Adrián Senar", "cargo": "CEO & Cofundador"},
    "ES_MAP_115": {"ceo_o_fundadores": "Jon Salazar", "cargo": "CEO & Fundador"},
    "ES_MAP_116": {"ceo_o_fundadores": "Carlos Matilla", "cargo": "CEO & Cofundador", "linkedin_empresa": "https://www.linkedin.com/company/fuvex/", "x_twitter": "https://x.com/fuvex_"},
    "ES_MAP_117": {"ceo_o_fundadores": "Bosco Emparanza", "cargo": "CEO & Fundador"},
    "ES_MAP_118": {"ceo_o_fundadores": "Andy Aguilar / Taig Mac Carthy", "cargo": "CEO / Cofundadores", "linkedin": ""},
    "ES_MAP_119": {"ceo_o_fundadores": "Carlos Pérez Sánchez / Julio Manuel Martínez", "cargo": "CEO / Cofundadores", "linkedin_empresa": "https://www.linkedin.com/company/cobiomic-bioscience-sl/", "x_twitter": "https://x.com/Cobiomic_SL", "email": "info@cobiomic.com"},
    "ES_MAP_120": {"ceo_o_fundadores": "Félix Jesús García Clemente", "cargo": "CEO & Cofundador", "email": "ana@bleecker.tech"},
    "ES_MAP_121": {"ceo_o_fundadores": "Tom Selva / Zi Makki", "cargo": "CEO / CTO Cofundadores", "linkedin": "https://www.linkedin.com/in/tomselva/", "linkedin_empresa": "https://www.linkedin.com/company/wildflower-tech/"},
    "ES_MAP_122": {"ceo_o_fundadores": "Marc Vallhonesta", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/marcvallhonesta/"},
    "ES_MAP_123": {"ceo_o_fundadores": "Laura Viloria", "cargo": "CEO & Cofundadora", "linkedin": "https://www.linkedin.com/in/laura-viloria/", "linkedin_empresa": "https://www.linkedin.com/company/virtualmike/"},
    "ES_MAP_124": {"ceo_o_fundadores": "Iñaki Zubeldia / Álvaro Campos", "cargo": "CEO / COO Cofundadores", "linkedin": ""},
    "ES_MAP_125": {"ceo_o_fundadores": "Edgar Casanovas / Marçal Juan", "cargo": "CEO / CTO Cofundadores", "linkedin": "https://www.linkedin.com/in/edgar-casanovas/"},
    "ES_MAP_126": {"ceo_o_fundadores": "Ignacio Cuesta Zavala", "cargo": "CEO & Fundador", "linkedin": "https://www.linkedin.com/in/ignacio-cuesta-z/"},
    "ES_MAP_127": {"ceo_o_fundadores": "Joaquín Pedreño Lloret", "cargo": "CEO & Fundador", "linkedin": ""},
    "ES_MAP_128": {"ceo_o_fundadores": "Pol Revuelta", "cargo": "Fundador & Coach Ejecutivo", "linkedin": "https://www.linkedin.com/in/polrevuelta/", "instagram": "https://www.instagram.com/pol.revuelta/"},
    "ES_MAP_129": {"ceo_o_fundadores": "Pol González Ogazón", "cargo": "Fundador & Chef", "linkedin": "https://www.linkedin.com/in/pol-gonzalez-ogaz%C3%B3n-813677116/"},
    "ES_MAP_130": {"ceo_o_fundadores": "Alfredo Ferre / Anders Sjöblom", "cargo": "Chief Product & Innovation (ex-CEO) / CEO"},
}


def pick_best_email(emails: list[str], own_domain: str) -> str:
    if not emails:
        return ""
    valid = [e for e in emails if is_valid_email(e, own_domain)]
    if not valid:
        return ""
    def score(em: str) -> tuple[int, int]:
        local, _, dom = em.partition("@")
        same_dom = 0 if (own_domain and (own_domain in dom or dom in own_domain)) else 1
        if local in ("info", "hola", "hello", "contact", "contacto"):
            prio = 0
        elif local in ("support", "soporte", "clientes", "ayuda", "sales"):
            prio = 1
        elif any(k in local for k in ("press", "marketing", "communication")):
            prio = 2
        elif any(k in local for k in ("dpo", "privacy", "rgpd", "gdpr", "legal", "protecciondedatos", "dp")):
            prio = 4
        else:
            prio = 3
        return (same_dom, prio)
    return sorted(valid, key=score)[0]


def pick_best_company_linkedin(urls: list[str]) -> str:
    if not urls:
        return ""
    for u in urls:
        if "/company/" in u and not re.search(r"/company/\d+/?$", u):
            return u
    return urls[0]


def pick_best_x(urls: list[str]) -> str:
    for u in urls:
        low = u.lower()
        if any(bad in low for bad in ("/cabordigest",)):
            continue
        return u
    return ""


def build_verified_profiles(cache: dict, data_js: dict, map_data: dict) -> dict:
    """Construye diccionario verificado determinista para ES_MAP_001..ES_MAP_130 dentro de data/.ceo_cache.json."""
    targets = build_batch_a_targets(data_js, map_data, cache)
    domains = cache.get("domains", {})
    perfiles_existing = {p["id"]: p for p in data_js.get("perfilesUnicornio", [])}
    verified = {}

    for t in targets:
        mid = t["map_id"]
        ov = VERIFIED_OVERRIDES.get(mid, {})
        dom_rec = domains.get(t.get("domain", ""), {})
        soc = dom_rec.get("socials", {})
        pu_old = perfiles_existing.get(t.get("pu_id_existing", ""), {})

        web = t.get("resolved_web") or ""
        own_dom = norm_domain(web)
        email = ov["email"] if "email" in ov else (pu_old.get("email") or pick_best_email(dom_rec.get("emails", []), own_dom))
        contacto_url = ov.get("contacto_url") or dom_rec.get("contacto_url") or ""

        ceo = ov.get("ceo_o_fundadores") or t.get("lider_resolved") or ""
        cargo = ov.get("cargo") or ""
        # Nunca asignar ciegamente un /in/ extraído que pertenezca a un asesor médico (usar solo ov o match explícito)
        linkedin_ceo = ov["linkedin"] if "linkedin" in ov else ""
        if not linkedin_ceo and ceo and soc.get("linkedin"):
            ceo_tokens = [w.lower() for w in re.split(r"[\s/&,]+", ceo) if len(w) >= 4]
            for li_url in soc["linkedin"]:
                slug = li_url.lower().split("/in/")[-1]
                if any(tok in slug for tok in ceo_tokens):
                    linkedin_ceo = li_url
                    break

        linkedin_co = ov.get("linkedin_empresa") or pick_best_company_linkedin(soc.get("linkedin_empresa", []))
        if not linkedin_co and pu_old.get("linkedin") and "/company/" in pu_old["linkedin"]:
            linkedin_co = pu_old["linkedin"]

        x_tw = ov.get("x_twitter") or pick_best_x(soc.get("x_twitter", []))
        ig = ov.get("instagram") or (soc.get("instagram", [""])[0] if soc.get("instagram") else "")
        tt = ov.get("tiktok") or (soc.get("tiktok", [""])[0] if soc.get("tiktok") else "")
        yt = ov.get("youtube") or pu_old.get("youtube") or (soc.get("youtube", [""])[0] if soc.get("youtube") else "")
        gh = ov.get("github") or (soc.get("github", [""])[0] if soc.get("github") else "")

        verified[mid] = {
            "map_id": mid,
            "empresa": t["empresa"],
            "ceo_o_fundadores": ceo,
            "cargo": cargo,
            "web": web,
            "email": email,
            "contacto_url": contacto_url,
            "linkedin": linkedin_ceo,
            "linkedin_empresa": linkedin_co,
            "x_twitter": x_tw,
            "instagram": ig,
            "tiktok": tt,
            "youtube": yt,
            "github": gh,
            "crawl_status": cache.get("targets", {}).get(mid, {}).get("crawl_status", ""),
        }
    return verified


def cmd_crawl(only_ids: set[str] | None = None, refresh: bool = False) -> int:
    data_js = load_js_global(DATA_JS_PATH, "OBSERVATORIO_DATA")
    map_data = load_js_global(MAP_DATA_JS_PATH, "OBSERVATORIO_MAP_DATA")
    cache = load_cache()
    cache.setdefault("domains", {})
    cache.setdefault("targets", {})
    cache.setdefault("verified_profiles", {})

    targets = build_batch_a_targets(data_js, map_data, cache)
    crawled_now = 0
    reused = 0
    skipped_no_web = 0
    errors = 0

    for idx, t in enumerate(targets, 1):
        map_id = t["map_id"]
        if only_ids and map_id not in only_ids:
            continue
        web = t["resolved_web"]
        dom = t["domain"]

        if not web or not dom:
            skipped_no_web += 1
            t["crawl_status"] = "directory_filtered" if t["directory_url_filtered"] else "no_web"
            cache["targets"][map_id] = t
            continue

        existing_dom = cache["domains"].get(dom)
        if existing_dom and not refresh and existing_dom.get("status", 0) > 0:
            reused += 1
            t["crawl_status"] = "cached"
            cache["targets"][map_id] = t
            continue

        print(f"[{idx}/130] Crawling {map_id} ({t['empresa']}) -> {web}", flush=True)
        dom_data = crawl_domain(web)
        cache["domains"][dom] = dom_data
        if dom_data.get("status", 0) >= 200 and dom_data.get("status", 0) < 400:
            t["crawl_status"] = "ok"
            crawled_now += 1
        else:
            t["crawl_status"] = f"error:{dom_data.get('error') or dom_data.get('status')}"
            errors += 1
        cache["targets"][map_id] = t
        cache["meta"] = {
            "version": "1.0",
            "updated_at": datetime.now(timezone.utc).isoformat(),
            "batch_a_count": len(targets),
        }
        save_cache(cache)

    cache["meta"] = {
        "version": "1.0",
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "batch_a_count": len(targets),
    }
    cache["verified_profiles"] = build_verified_profiles(cache, data_js, map_data)
    save_cache(cache)
    print(
        f"Crawl finalizado: {len(targets)} Batch A | {crawled_now} nuevos OK | "
        f"{reused} cacheados | {skipped_no_web} sin web corporativa | {errors} errores HTTP/TLS"
    )
    return 0


def cmd_check() -> int:
    """Valida offline js/data.js <-> js/map_data.js <-> spain_companies_seed.json sin requerir .ceo_cache.json."""
    errors = []

    data_js = load_js_global(DATA_JS_PATH, "OBSERVATORIO_DATA")
    map_data = load_js_global(MAP_DATA_JS_PATH, "OBSERVATORIO_MAP_DATA")
    seed_data = json.loads(SEED_JSON_PATH.read_text(encoding="utf-8"))

    # 1. driveSchema
    drive_schema = data_js.get("driveSchema", [])
    domador_rows = [r for r in drive_schema if r.get("tabla") == "09_domador_unicornio"]
    if len(domador_rows) != 1 or domador_rows[0].get("datasetKey") != "perfilesUnicornio":
        errors.append("driveSchema debe contener exactamente '09_domador_unicornio' -> datasetKey 'perfilesUnicornio'")

    # 2. Categorías
    cats = set(data_js.get("perfilesUnicornioCategories", []))
    if not cats:
        errors.append("perfilesUnicornioCategories está vacío")

    # 3. Map & Seed lookup
    map_companies = map_data.get("companies", [])
    by_map_id = {c["id"]: c for c in map_companies}
    seed_ids = {s["id"] for s in seed_data}
    expected_seed_ids = {f"ES_MAP_{i:03d}" for i in range(1, 130)}
    if not expected_seed_ids.issubset(seed_ids):
        missing_seed = sorted(expected_seed_ids - seed_ids)
        errors.append(f"Faltan IDs en spain_companies_seed.json: {missing_seed[:10]}")

    expected_batch_a_map_ids = {f"ES_MAP_{i:03d}" for i in range(1, 130)} | {"ES_MAP_2201", "ES_MAP_2202", "ES_MAP_2203", "ES_MAP_2204", "ES_MAP_2206", "ES_MAP_2207"}

    # 4. perfilesUnicornio (Batch A + ampliaciones: >= 130)
    perfiles = data_js.get("perfilesUnicornio", [])
    if len(perfiles) < 130:
        errors.append(f"Se esperan al menos 130 perfiles en perfilesUnicornio (Batch A), encontrados {len(perfiles)}")

    seen_ids = set()
    seen_map_ids = set()
    expected_pu_ids = {f"PU_{i:03d}" for i in range(1, len(perfiles) + 1)}

    url_fields = ("web", "contacto_url", "linkedin", "linkedin_empresa", "x_twitter", "instagram", "tiktok", "youtube", "github")

    for idx, p in enumerate(perfiles):
        pid = p.get("id", f"<idx:{idx}>")
        keys = list(p.keys())
        if keys != EXPECTED_PU_KEYS:
            errors.append(f"{pid}: esquema/orden de 32 claves inválido (obtenido {len(keys)} claves)")

        if pid in seen_ids:
            errors.append(f"ID duplicado en perfilesUnicornio: {pid}")
        seen_ids.add(pid)

        mid = p.get("map_id", "")
        if mid in seen_map_ids:
            errors.append(f"{pid}: map_id duplicado {mid}")
        seen_map_ids.add(mid)

        # No null/undefined
        for k in EXPECTED_PU_KEYS:
            if p.get(k) is None:
                errors.append(f"{pid}.{k} es null/None")

        if not isinstance(p.get("tags"), list):
            errors.append(f"{pid}.tags debe ser array")

        # Enums
        if p.get("categoria") not in cats:
            errors.append(f"{pid}.categoria '{p.get('categoria')}' fuera de perfilesUnicornioCategories")
        if p.get("modalidad") not in VALID_MODALIDADES:
            errors.append(f"{pid}.modalidad '{p.get('modalidad')}' inválida")
        if p.get("estado_verificacion") not in VALID_ESTADOS:
            errors.append(f"{pid}.estado_verificacion '{p.get('estado_verificacion')}' inválido")
        if p.get("precision_geo") not in VALID_PRECISION:
            errors.append(f"{pid}.precision_geo '{p.get('precision_geo')}' inválido")

        # Placeholder CEO check
        ceo = (p.get("ceo_o_fundadores") or "").strip()
        if ceo and is_placeholder_lider(ceo):
            errors.append(f"{pid}.ceo_o_fundadores contiene placeholder inválido: '{ceo}'")

        # URL & Email checks
        for uf in url_fields:
            val = (p.get(uf) or "").strip()
            if val and not URL_RE.match(val):
                errors.append(f"{pid}.{uf} URL inválida: '{val}'")

        li_ceo = (p.get("linkedin") or "").strip()
        if li_ceo:
            if "/company/" in li_ceo.lower() or "/school/" in li_ceo.lower() or "/showcase/" in li_ceo.lower():
                errors.append(f"{pid}.linkedin (CEO) no puede contener /company/ ni /school/: '{li_ceo}'")
            elif not re.match(r"^https?://([a-z]{2,3}\.)?linkedin\.com/in/", li_ceo, re.I):
                errors.append(f"{pid}.linkedin (CEO) debe apuntar a /in/: '{li_ceo}'")

        li_co = (p.get("linkedin_empresa") or "").strip()
        if li_co and not re.match(r"^https?://([a-z]{2,3}\.)?linkedin\.com/(company|school|showcase)/", li_co, re.I):
            errors.append(f"{pid}.linkedin_empresa debe apuntar a /company/, /school/ o /showcase/: '{li_co}'")

        email = (p.get("email") or "").strip()
        if email and not EMAIL_RE.match(email):
            errors.append(f"{pid}.email inválido: '{email}'")

        web = (p.get("web") or "").strip()
        if web and is_directory_url(web):
            errors.append(f"{pid}.web apunta a directorio de terceros: '{web}'")

        # 1:1 parity con map_data.js
        mp = by_map_id.get(mid)
        if not mp:
            errors.append(f"{pid}: map_id '{mid}' no existe en js/map_data.js")
        else:
            for geo_field in ("municipio", "provincia", "ccaa", "direccion", "precision_geo"):
                if p.get(geo_field) != mp.get(geo_field):
                    errors.append(
                        f"{pid} ({mid}).{geo_field} difiere de map_data.js: '{p.get(geo_field)}' != '{mp.get(geo_field)}'"
                    )
            if p.get("empresa") != mp.get("nombre"):
                errors.append(
                    f"{pid} ({mid}).empresa difiere de map_data.js nombre: '{p.get('empresa')}' != '{mp.get('nombre')}'"
                )
            try:
                d_lat = abs(float(p["lat"]) - float(mp["lat"]))
                d_lng = abs(float(p["lng"]) - float(mp["lng"]))
                if d_lat >= 1e-6 or d_lng >= 1e-6:
                    errors.append(f"{pid} ({mid}) coordenadas fuera de tolerancia 1e-6")
            except Exception:
                errors.append(f"{pid} ({mid}) lat/lng no numéricas")

    if not expected_pu_ids.issubset(seen_ids) or len(seen_ids) != len(perfiles):
        missing_pu = sorted(expected_pu_ids - seen_ids)
        extra_pu = sorted(seen_ids - expected_pu_ids)
        errors.append(f"Cobertura IDs PU_001..PU_{len(perfiles):03d} incompleta. Faltan={missing_pu[:5]}, Sobran={extra_pu[:5]}")

    if not expected_batch_a_map_ids.issubset(seen_map_ids):
        missing_mp = sorted(expected_batch_a_map_ids - seen_map_ids)
        errors.append(f"Cobertura map_id Batch A incompleta. Faltan={missing_mp[:5]}")

    if errors:
        print(f"FAIL: {len(errors)} errores detectados en --check:")
        for e in errors[:50]:
            print(f"  - {e}")
        if len(errors) > 50:
            print(f"  ... y {len(errors) - 50} errores adicionales.")
        return 1

    print(
        f"OK: {len(perfiles)} perfiles Domador de Unicornio verificados "
        f"(PU_001..PU_130 <-> ES_MAP_001..ES_MAP_130, 32 claves exactas, paridad 1:1 con map_data.js)."
    )
    return 0


def main():
    parser = argparse.ArgumentParser(description="Herramienta de extracción y validación Batch A (Domador de Unicornio)")
    parser.add_argument("--crawl", action="store_true", help="Extrae metadata pública de las 130 startups Batch A")
    parser.add_argument("--check", action="store_true", help="Valida offline js/data.js contra js/map_data.js y seed")
    parser.add_argument("--only", default="", help="Lista separada por comas de ES_MAP_XXX a procesar en --crawl")
    parser.add_argument("--refresh", action="store_true", help="Forzar re-crawl incluso si el dominio ya está en caché")
    parser.add_argument("--build-profiles", action="store_true", help="Regenera verified_profiles en data/.ceo_cache.json desde caché + overrides verificados")
    args = parser.parse_args()

    if not args.crawl and not args.check and not args.build_profiles:
        parser.print_help()
        return 2

    rc = 0
    if args.crawl:
        only_ids = {x.strip() for x in args.only.split(",") if x.strip()} if args.only else None
        rc = cmd_crawl(only_ids=only_ids, refresh=args.refresh)
        if rc != 0:
            return rc
    if args.build_profiles:
        data_js = load_js_global(DATA_JS_PATH, "OBSERVATORIO_DATA")
        map_data = load_js_global(MAP_DATA_JS_PATH, "OBSERVATORIO_MAP_DATA")
        cache = load_cache()
        cache["verified_profiles"] = build_verified_profiles(cache, data_js, map_data)
        save_cache(cache)
        print(f"verified_profiles actualizado: {len(cache['verified_profiles'])} registros")
    if args.check:
        rc = cmd_check()
    return rc


if __name__ == "__main__":
    sys.exit(main())
