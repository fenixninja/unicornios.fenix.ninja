---
description: Reglas obligatorias de diseño, responsive fluido (360px a 2560×1440/4K) y verificación para el Observatorio Startup Europeo (fenix.ninja).
---

# Reglas de Proyecto — Observatorio Startup Europeo (fenix.ninja)

## 1. Identidad visual estricta (`fenix.ninja`)
- **Paleta única:** `#0F0F0F` (fondo), `#F2F2F0` (texto principal), `rgba(242, 242, 240, 0.68)` (texto secundario) y **`#F25C1F`** (único color de acento naranja fénix).
- **Prohibido:** introducir otros colores de acento (azul, cian, verde, ámbar, rosa, morado) en CSS, HTML, SVGs o imágenes.
- **Tipografías:** `Ethnocentric` (títulos `h1–h3`), `Inter` (cuerpo), `JetBrains Mono` (botones, chips, KPIs, tablas, metadatos).
- **Cristal ahumado y textura física:** `body::before` con `src/whitenoise.png` (`220px`) + micro-rejilla `64px` (`mix-blend-mode: soft-light`), tarjetas con `--glass-blur`, `--glass-bevel` y corchetes tácticos en esquinas; subtarjetas más ligeras (`rgba(15, 15, 18, 0.36)`).
- **Cache-busting:** incrementar `?v=YYYYMMDDx` en `index.html` tras cada cambio en `css/styles.css` o `js/*.js`.

## 2. Sistema Responsive Fluido (`fenix-shell`, `360px` → `2560×1440` / 4K)
- **Contenedor fluido único:** `.container` / `.fenix-shell` con `max-width: min(1840px, 95vw)` y `overflow-x: clip` en `html, body`.
- **5 tramos de densidad:** `<=640px` (móvil), `641–1024px` (tablet), `1025–1599px` (FHD), `>=1600px` (QHD), `>=2200px` (4K/Ultrawide).
- **Header compacto (`<=64px`) + Drawer móvil/tablet (`<=1360px`)** con logo oficial `src/logo_unicorn-bg.png`.
- **Botones de navegación y filtros cuadrados:** `border-radius: 8px`.
- **SVGs y tablas legibles:** `min-width` legible en móvil dentro de `.svg-wrap` / `.table-wrap` con indicador `← desliza horizontalmente →`, pistas oscuras (`rgba(242,242,240,0.08)`).

## 3. Verificación obligatoria con Playwright
- Ejecutar `scripts/audit_playwright.py` en **6 resoluciones**: `360×800`, `390×844`, `768×1024`, `1280×720`, `1920×1080`, `2560×1440`.
- Criterios: `0px` overflow horizontal, header sticky `<= 68px`, `0` SVGs ilegibles, `0` errores JS (`pageerror`), `og:image` + `JSON-LD` + archivos SEO/AEO/GEO presentes.

## 4. SEO, AEO, GEO y OpenGraph (LinkedIn / X / Buscadores / LLMs)
- **Obligatorio en `index.html`:** `<meta property="og:image">` (`1200×630` en `src/og-cover.png`), `og:url`, `og:site_name`, `canonical`, `twitter:card="summary_large_image"`, `robots` (`index, follow, max-image-preview:large`) y `<script type="application/ld+json">` (`WebApplication` + `Dataset`).
- **Archivos en raíz:** `robots.txt`, `sitemap.xml`, `llms.txt` y `CNAME` (`unicornios.fenix.ninja`).
- Tras publicar cambios de portada, refrescar caché con **LinkedIn Post Inspector**.

## 5. Mapa Callejero Nacional (`02 // Mapa España` · Leaflet)
- **Tiles sin API key:** usar `tile.openstreetmap.org` con filtro oscuro monocromo en CSS (evitar proveedores como CartoDB que exigen API key). Ocultar `attributionControl` flotante y citar en la barra `Fuentes:`.
- **Sin sesgo territorial ni de VC:** cubrir las **17 CC. AA.** en 3 capas (`emergente_enisa`, `scaleup_vc`, `tech_consolidada`), distinguiendo `Adquirida / Filial` y `precision_geo` honesta (`exacta` vs `municipio`, sin inventar calles).
- **Marcadores y UX:** pines con logo corporativo + *fallback* SVG por vertical + 5 insignias de estatus/madurez, clusters con anillo proporcional (`#F25C1F` vs `#F2F2F0`), zoom fluido por clic o `Ctrl + rueda` y botón `Salir ✕ (Esc)` en pantalla completa.

## 6. Copywriting orientativo (no comercial)
- En herramientas de presupuesto (p. ej. Agenda de Cumbres), redactar siempre como **simulador orientativo de asistencia** (*«Voy como Startup / Inversor»*, *«Pase aprox.»*), nunca como venta directa de entradas.
