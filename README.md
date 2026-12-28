<p align="center">
  <a href="https://fenix.ninja">
    <img src="src/logo_unicorn-bg.png" alt="fenix.ninja" width="96" />
  </a>
</p>

# Observatorio y Mapa Startup Europeo · fenix.ninja

> **Observatorio activo y suite de herramientas interactivas** para los distintos actores del ecosistema europeo de startups (corte diciembre 2026), con foco especial en España (**Madrid, Barcelona y Valencia**) y diseño estricto `fenix.ninja`.

- **Web (dominio propio):** [https://unicornios.fenix.ninja](https://unicornios.fenix.ninja)
- **Web (GitHub Pages):** [https://fenixninja.github.io/observatorio-startup/](https://fenixninja.github.io/observatorio-startup/)
- **Repositorio público:** [https://github.com/fenixninja/unicornios.fenix.ninja](https://github.com/fenixninja/unicornios.fenix.ninja)
- **Ecosistema:** [fenix.ninja](https://fenix.ninja) · [corporate.fenix.ninja](https://corporate.fenix.ninja)

---

## 🎯 Propósito

Transformar la inteligencia estructural, cuantitativa, regulatoria y operativa del ecosistema startup europeo en **herramientas prácticas segmentadas por actor**, alimentadas desde una única base de datos relacional con claves `ID_*` y trazabilidad explícita (`fuente_dato`, `fecha_corte`, `estado_verificacion`).

## 🛠️ Herramientas por actor del ecosistema

| Pestaña | Actor objetivo | Herramientas incluidas |
| :--- | :--- | :--- |
| **01 // Pulso & Hubs** | Todos los actores | Selector rápido de rol, KPIs macro **Europa vs. España** (incl. 10.294 empresas tech y 3.827 M€ VC 9M 2026), gráfico SVG comparativo de polos/verticales y directorio filtrable de **8 verticales y 29 startups/unicornios** referentes. |
| **02 // Mapa España** | Todos los actores | Mapa callejero interactivo (**Leaflet + MarkerCluster**) con **2.114 empresas en las 17 CC. AA. + Ceuta y Melilla** (incl. Lanzadera, BIND SPRI y Conector) en 3 capas (Emergentes/ENISA, Scaleups VC + *exits* y Tech Consolidada/*Bootstrapped*), geocodificado con **CartoCiudad IGN / OSM**. |
| **03 // Founders** | Startups & Scaleups | **Calculadora de Ronda, Dilución y *Option Pool Shuffle*** (con Prima IA y Cap Table SVG), **Matcher Público + Privado** (ENISA, CDTI NEOTEC/PID/LIC, EIC Accelerator + VCs compatibles) y **Simulador Fiscal Ley de Startups (ES)** (IS 15% y exención 50.000 €/año en *stock options*). |
| **04 // Inversores** | BAs, VCs, CVCs, Venture Debt | Directorio filtrable en **8 categorías operativas**, **Calculadora de Deducción IRPF 50% (ES) y Apalancamiento EIC (≥3,5×)**, matriz y gráfico SVG de brecha **Europa vs. EE. UU.** |
| **05 // Aceleradoras** | Aceleradoras, Campus y Universidades | Comparador interactivo de cheque, equity y *post-money* implícita (Techstars, Antler, EWOR, Startup Wise Guys, Station F, EIC, Lanzadera, Wayra, SeedRocket, Barcelona Activa) + panel del ***European Spinouts Report 2026***. |
| **06 // Lobby & EU Inc.** | Asociaciones y Policymakers | **Monitor Legislativo `EU Inc. Tracker`** (`2026/0074(COD)` · Comisión vs. Consejo en 6 pilares) y directorio filtrable de **Startups for Europe ASBL**, ESNA, ESN, EU-INC y asociaciones nacionales. |
| **07 // Eventos & Datos** | Transversal / Operaciones | **Calculadora orientativa de asistencia a 37 cumbres 2026–2027** (perfil Startup vs. VC) y **exportador CSV UTF-8** de las **9 tablas maestras** listas para importar en Google Drive / Sheets / Looker Studio. |
| **08 // Domador de Unicornio** | CEOs, fundadores y perfiles singulares | Mapa Leaflet y directorio filtrable por categoría, zona, modalidad y contacto directo con **135 perfiles verificados y paridad bidireccional** con `02 // Mapa España` (CEOs, fundadores, LinkedIn, redes sociales y contacto directo; hoja de ruta en [`docs/PLAN_PERFILES_UNICORNIO.md`](docs/PLAN_PERFILES_UNICORNIO.md)). |

---

## 🧱 Arquitectura y modelo de datos

Proyecto 100% estático (HTML5 + CSS3 + JS vanilla modular, cero dependencias de build) listo para despliegue inmediato en GitHub Pages, Cloudflare Pages o cualquier servidor HTTP.

```text
observatorio-startup/
├── index.html                  # Estructura de 8 vistas + header compacto <=64px + drawer <=1360px
├── css/
│   └── styles.css              # Sistema responsive fluido fenix-shell (360px → 2560×1440 / 4K)
├── js/
│   ├── data.js                 # Dataset verificado (corte dic. 2026) con claves ID_*
│   ├── map_data.js             # 2.114 empresas geocodificadas + 29 nodos soporte + 18 CC. AA.
│   ├── sources.js              # Bibliografía verificada (112 referencias) y atribución por sección
│   └── app.js                  # Simuladores, matcher, mapas Leaflet, SVGs y exportador CSV UTF-8
├── docs/
│   └── PLAN_PERFILES_UNICORNIO.md # Plan de paridad Fase 1 y cobertura total (Fases 2–4)
├── src/
│   └── logo_unicorn-bg.png     # Logotipo oficial fenix.ninja
├── scripts/
│   ├── geocode_spain.py        # Pipeline geo (CartoCiudad IGN / OSM) + validación --check
│   ├── enrich_ceos.py          # Enriquecimiento web/JSON-LD de CEOs Lote A + validación --check
│   └── audit_playwright.py     # Auditoría automatizada en 6 resoluciones
├── AGENTS.md                   # Reglas estrictas de identidad visual y responsive
└── README.md
```

### Tablas maestras exportables a CSV (Google Drive / Sheets)
1. `01_asociaciones_eu.csv` (`ID_ASOC` · `ID_RED_EU`)
2. `02_inversores_grupos.csv` (`ID_INV` · `ID_PAIS`, `ID_PORTFOLIO`)
3. `03_benchmarks_rondas.csv` (`ID_BENCH` · `ID_ETAPA`)
4. `04_startups_unicornios.csv` (`ID_STARTUP` · `ID_PAIS`, `ID_ACEL`, `ID_UNI`)
5. `05_aceleradoras_incubadoras.csv` (`ID_ACEL` · `ID_PAIS`, `ID_ASOC`)
6. `06_mapa_espana_geo.csv` (`ID_MAPA` · `ID_CCAA`, `ID_CAPA`)
7. `07_eventos_medios.csv` (`ID_EVENTO` · `ID_PAIS`)
8. `08_resumen_ccaa.csv` (`ID_CCAA` · `ID_PAIS`)
9. `09_domador_unicornio.csv` (`ID_PERFIL` · `ID_CCAA`, `ID_CATEGORIA`)

---

## 🎨 Identidad visual (`fenix.ninja`)
- **Paleta única:** `#0F0F0F` (fondo), `#F2F2F0` (texto), `#F25C1F` (único color de acento).
- **Tipografías:** `Ethnocentric` (títulos), `Inter` (cuerpo), `JetBrains Mono` (KPIs, botones, chips, tablas).
- **Responsive fluido (`fenix-shell`):** 5 tramos de densidad desde `360px` hasta `2560×1440` / 4K, cabecera fija `<= 64px` y navegación en *drawer* por debajo de `1360px`.

---

## 🚀 Ejecución local y verificación

```bash
# 1. Levantar servidor local
python3 -m http.server 8787 --bind 127.0.0.1

# 2. Ejecutar auditoría Playwright en las 6 resoluciones obligatorias
#    (360x800, 390x844, 768x1024, 1280x720, 1920x1080, 2560x1440)
python3 scripts/audit_playwright.py
```

Criterios verificados en la auditoría: `0px` de overflow horizontal en todas las pestañas y resoluciones, cabecera fija `<= 68px`, `0` SVGs ilegibles (`scale >= 0.55`), `0` errores JS (`pageerror`) y pruebas funcionales de simuladores y filtros.
