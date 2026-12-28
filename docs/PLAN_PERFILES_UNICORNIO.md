# Plan de Implementación — Paridad Bidireccional y Cobertura Total de `08 // Perfiles Unicornio`

> **Proyecto:** Observatorio y Mapa Startup Europeo (`unicornios.fenix.ninja`)  
> **Estado:** Plan previo (`/plan`) aprobado antes de editar datos/código en Fase 1  
> **Fecha de corte base:** 2026-12-28  

---

## 1. Objetivo y principio rector

Garantizar la **paridad bidireccional** entre `02 // Mapa España` (ecosistema geoespacial por empresas) y `08 // Perfiles Unicornio` (directorio y mapa de fundadores y perfiles singulares) manteniendo intacta la interfaz visual actual (`fenix-shell`), la trazabilidad verificable de fuentes y el cumplimiento estricto de `AGENTS.md`.

La ejecución se divide en **Fase 1 (paridad local de los 9 proyectos piloto, sin `git push`)** y **Fases 2–4 (escalado progresivo hasta cobertura total de las startups del observatorio)**.

---

## 2. Alcance estricto de la Fase 1 (Local · Sin `git push`)

### 2.1 Proyectos cubiertos (9 proyectos · 1 ficha por proyecto)
1. **Arca** (`https://arca.bot/`) — *Tom Selva & Zi Makki* (Barcelona)
2. **Funos** (`https://funos.es/`) — *Marc Vallhonesta* (Barcelona)
3. **Virtual Mike** (`https://virtualmike.ai/`) — *Laura Viloria* (Gandesa / Tarragona)
4. **YoSeYomo** (`https://www.yoseyomo.com/`) — *Iñaki Zubeldia & Álvaro Campos* (Valencia)
5. **Lizcore** (`https://web.lizcore.com/es/`) — *Edgar Casanovas & Marçal Juan* (Sant Pere de Vilamajor / Barcelona)
6. **Wuanap** (`https://www.wuanap.com/`) — *Ignacio Cuesta Zavala* (Madrid)
7. **Kōdo Factory** (`https://kodofactory.es/`) — *Joaquín Pedreño Lloret* (Alicante)
8. **Pol Revuelta** (`https://www.polrevuelta.com/`) — *Pol Revuelta* (Castell d'Aro / Girona)
9. **Tort** (`https://www.prefierotort.com/`) — *Pol González Ogazón* (`C/ d'Amigó 33, 08021 Barcelona`)

### 2.2 Reglas de datos, paridad y geocodificación en Fase 1
- **Paridad bidireccional exacta (`02 // Mapa España` ↔ `08 // Perfiles Unicornio`)**:
  - Los 9 proyectos deben figurar en `data/spain_companies_seed.json`, geocodificarse con `scripts/geocode_spain.py` y reflejarse en `js/map_data.js` (`ES_MAP_121`..`ES_MAP_129`, pasando de `2.107` a `2.109` empresas al incorporar a Pol Revuelta y Tort).
  - Los 9 proyectos deben contar con su ficha en `window.OBSERVATORIO_DATA.perfilesUnicornio` (`js/data.js`, `PU_001`..`PU_009`) compartiendo exactamente las mismas claves de esquema (compatibles con `downloadCSV()`), coordenadas `lat`/`lng` y ubicación verificada que su entrada homóloga en `js/map_data.js`.
  - **Tort (`ST_029`)** se incorpora también a `window.OBSERVATORIO_DATA.startups` en `01 // Pulso & Hubs` (`28` → `29` referentes).
- **Regla de ficha única y agrupación de cofundadores**:
  - En `08 // Perfiles Unicornio` se mantiene **una única ficha por proyecto**, agrupando en el mismo registro a los cofundadores cuando son dos (`Arca`: Tom Selva & Zi Makki; `YoSeYomo`: Iñaki Zubeldia & Álvaro Campos; `Lizcore`: Edgar Casanovas & Marçal Juan).
- **Verificación pública y `precision_geo` honesta**:
  - Todos los datos (dirección, vertical, bio/particularidad, hitos y contacto público: web, email, LinkedIn, YouTube) se contrastan con las URLs oficiales y sus avisos legales / políticas de privacidad / términos de contratación. Nunca se fabrican emails, redes ni calles.
  - `precision_geo` es `"exacta"` únicamente cuando consta dirección postal verificada en fuente pública oficial y se resuelve a nivel calle/portal en IGN/OSM sin *fallback* silencioso a centroide municipal (p. ej. Tort en `C/ d'Amigó 33, 08021 Barcelona`). Cuando no exista calle pública verificada (p. ej. Arca en `arca.bot`), se mantiene `"municipio"`.
- **Blindaje del pipeline `scripts/geocode_spain.py`**:
  - Preservar todos los registros bulk existentes en `js/map_data.js` (`Lanzadera`, `BIND`, `Conector`, `CSV Validado`), `infrastructure` (`29` nodos), `ccaaSummary` (`18` filas), campos `programa` y `hito_valoracion` enriquecidos del seed, y recalcular dinámicamente todos los contadores (`meta.*`, `countsByLayer`, `countsByCCAA`).
  - Proteger `apply_small_spiral_offset()` para no desplazar entradas con `precision_geo == "exacta"`, normalizar abreviaturas (`C/` → `Carrer`/`Calle`, `Calle` → `Carrer` en Cataluña si aplica) en las consultas al geocodificador, y validar unicidad del 100% de los `id` en `--check`.

### 2.3 Reglas de diseño, documentación y verificación local
- **Cumplimiento estricto de `AGENTS.md`**:
  - Paleta única `#0F0F0F` (fondo), `#F2F2F0` (texto), `rgba(242, 242, 240, 0.68)` (secundario) y `#F25C1F` (único acento naranja fénix).
  - Sistema responsive fluido `fenix-shell`, sin cambios destructivos de interfaz y manteniendo intactos los metadatos SEO/AEO/GEO (`og:image`, `canonical`, `JSON-LD`, `robots.txt`, `sitemap.xml`, `llms.txt`, `CNAME`).
  - Actualización obligatoria del *cache-busting* (`?v=20261228d`) en `index.html` tras modificar `js/*.js`.
- **Documentación sincronizada en local**:
  - Actualizar `js/sources.js` (bibliografía y sección `perfilesUnicornio`), `index.html` (cifras y `dateModified`), `README.md` y `llms.txt`.
- **Auditoría obligatoria en local**:
  - Ejecutar `python3 scripts/geocode_spain.py --check`.
  - Ejecutar `/home/fenix/Documentos/computerUse/.venv/bin/python scripts/audit_playwright.py` en las **6 resoluciones** (`360×800`, `390×844`, `768×1024`, `1280×720`, `1920×1080`, `2560×1440`), verificando los 9 proyectos tanto en `02 // Mapa España` (filtrando por `#map-search`) como en `08 // Perfiles Unicornio`.
- **Exclusión explícita de despliegue en Fase 1**:
  - **Prohibido ejecutar `git push` durante la Fase 1.** Todos los cambios permanecen en local hasta su revisión y aprobación para fases posteriores (en las que cualquier publicación futura irá únicamente a `unicornios main`).

---

## 3. Hoja de ruta de Fases Posteriores (Fases 2–4: Cobertura Total de `08 // Perfiles Unicornio`)

El objetivo tras validar la Fase 1 es poblar `08 // Perfiles Unicornio` con los perfiles de fundadores/equipos de **todas las startups del observatorio** de forma escalable, verificada y sin degradar el rendimiento del cliente estático.

### Fase 2 — Semilla curada restante (`~120` startups de `data/spain_companies_seed.json` + referentes de `js/data.js`)
- **Alcance:** Cubrir las startups curadas (`ES_MAP_001`..`ES_MAP_120`, excluyendo nodos puramente institucionales si no tienen fundador público asignable) y referentes españoles de `startups` (`ST_011`, `ST_012`, `ST_017`..`ST_021`).
- **Pipeline de verificación:** Extracción semi-automatizada de webs oficiales, avisos legales (LSSI-CE), LinkedIn corporativo/fundadores y fuentes regionales (`ENISA`, `CDTI`, `Top 101 Spain Up Nation`, `Bankinter`, `Forbes`).
- **Regla de calidad:** Agrupación de cofundadores en 1 ficha por empresa; clasificación por categorías homogéneas; registro explícito de `estado_verificacion` (`"Verificado"` vs `"Parcial"` cuando falte email/red abierta).

### Fase 3 — Cobertura masiva de ecosistemas (`~1.980+` startups de Lanzadera, BIND SPRI, Conector y Censo Regional)
- **Alcance:** Incorporar progresivamente las empresas importadas (`Lanzadera` 1.453, `BIND` 268, `Conector` 221 y `CSV Validado`) presentes en `js/map_data.js`.
- **Automatización:** Script Python de enriquecimiento incremental que consulte las fichas públicas de directorios (`lanzadera.es/proyecto/...`, `bind.spri.eus`, `conector.com`, `data/ecosistema_espana_5capas.csv`) con caché local, rate-limiting y detección de duplicados entidad-fundador.
- **Trazabilidad:** Separación clara entre fichas con contacto/fundador verificado (`Verificado`) y fichas con datos de programa/directorio pendientes de contraste legal (`Parcial`).

### Fase 4 — Escalabilidad UI/UX, enlace cruzado y despliegue controlado
- **Paginación y rendimiento:** Introducir paginación incremental en `#perfiles-list` (análoga a `LIST_PAGE_SIZE = 80` en `#map-company-list`) y carga/indexación eficiente para soportar >2.000 perfiles sin penalizar el TTI ni la memoria del navegador.
- **Navegación cruzada bidireccional:** Añadir enlace directo desde el *popup* / ficha de `02 // Mapa España` hacia la ficha correspondiente en `08 // Perfiles Unicornio` (y viceversa) mediante `ID_MAPA` ↔ `ID_PERFIL`.
- **Despliegue:** Tras superar auditoría Playwright en las 6 resoluciones y verificación final, publicar mediante `git push` únicamente a `unicornios main` y refrescar caché OpenGraph en LinkedIn Post Inspector.

---

## 4. Criterios de aceptación de la Fase 1

- [x] Plan previo (`/plan`) creado antes de las ediciones de M2/M3.
- [ ] Datos públicos verificados y trazables para los 9 proyectos (`m1_verified_9_projects.md`).
- [ ] `scripts/geocode_spain.py` blindado sin pérdida de registros bulk y `--check` OK (`2.109` empresas, `19/17` CC. AA.).
- [ ] Paridad bidireccional completa de los 9 proyectos entre `02 // Mapa España` (`ES_MAP_121`..`ES_MAP_129`) y `08 // Perfiles Unicornio` (`PU_001`..`PU_009`, 1 ficha por proyecto con cofundadores agrupados).
- [ ] `README.md`, `llms.txt`, `index.html` (`?v=20261228d`), `js/sources.js` y sección 5 de este documento actualizados.
- [ ] Auditoría Playwright (`scripts/audit_playwright.py`) aprobada en las 6 resoluciones, sin errores JS ni overflow horizontal.
- [ ] Verificación realizada íntegramente en local, sin `git push`.

---

## 5. Resultados empíricos de la Fase 1 y Plan detallado de cobertura total

### 5.1 Resultados empíricos verificados en Fase 1 (corte 2026-12-28)

La ejecución completa de la Fase 1 (M1 → M2 → M3) sobre los 9 proyectos piloto ha arrojado las siguientes métricas reales:

- **Paridad bidireccional y unicidad de ficha:** **9/9 proyectos (100%)** enlazados 1:1 entre `02 // Mapa España` (`ES_MAP_121`..`ES_MAP_129` en `js/map_data.js`) y `08 // Perfiles Unicornio` (`PU_001`..`PU_009` en `js/data.js`), manteniendo exactamente **1 ficha por proyecto** y agrupando cofundadores en 3 casos (`PU_002` Tom Selva & Zi Makki · Arca, `PU_005` Iñaki Zubeldia & Álvaro Campos · YoSeYomo, `PU_006` Edgar Casanovas & Marçal Juan · Lizcore). Además, **Tort (`ST_029`)** se integró en `01 // Pulso & Hubs` (`28` → `29` referentes).
- **Cobertura y precisión geoespacial (`scripts/geocode_spain.py`):**
  - Total en `js/map_data.js`: **`2.109` empresas** (`129` registros curados del seed + `1.980` registros bulk preservados: `1.453` Lanzadera, `268` BIND, `221` Conector y censo regional), **`29` nodos de infraestructura**, **`18` filas `ccaaSummary`**, **`19/17` territorios** (`17 CC. AA. + Ceuta y Melilla`), **`41` provincias**, con **0 regresiones** y **100% de unicidad en `id`**.
  - Precisión de los 9 proyectos piloto: **7/9 (`77,8%`) `precision_geo: "exacta"`** (Funos, YoSeYomo, Lizcore, Wuanap, Kōdo Factory, Pol Revuelta en `Passeig Castell i Mar, 22` y Tort en `C/ d'Amigó 33` resuelto a nivel portal mediante normalización `C/` → `Carrer` sin *fallback* silencioso) y **2/9 (`22,2%`) `precision_geo: "municipio"` honesta** (`Arca` por carecer de calle en `arca.bot`, y `Virtual Mike` en Gandesa por ausencia de número de portal en OSM y coexistencia con sede operativa en Barcelona).
- **Tasa empírica de verificación de fuentes públicas (`0` campos inventados):**
  - Web oficial verificada: **9/9 (100%)**.
  - Entidad legal / NIF o aviso legal / términos contrastados: **9/9 (100%)**.
  - Email público de contacto directo: **9/9 (100%)** (`info@arca.bot`, `hola@funos.es`, `hello@virtualmike.ai`, `support@yoseyomo.com`, `hello@lizcore.com`, `icuesta@wuanap.com`, `info@metasoftwarefactory.com`, `contacto@polrevuelta.com`, `info@prefierotort.com`).
  - Perfil LinkedIn público verificado: **6/9 (66,7%)** (`PU_001`..`PU_006`; `""` honesto en `PU_007`, `PU_008`, `PU_009`).
  - Canal YouTube público verificado: **5/9 (55,6%)** (`PU_001`, `PU_003`, `PU_005`, `PU_006`, `PU_007`; `""` en el resto).
- **Consistencia de esquema y documentación:**
  - Los 9 registros de `perfilesUnicornio` comparten exactamente las **21 claves** en idéntico orden para exportación limpia en `09_perfiles_unicornio.csv`, distribuidos en **8 categorías** (`perfilesUnicornioCategories`: 6 previas + `Hardware, Robótica & IoT` + `IA, LegalTech & SaaS`).
  - Bibliografía ampliada a **104 referencias** en `js/sources.js` y documentación sincronizada en `index.html` (`?v=20261228d`), `README.md` y `llms.txt`.

---

### 5.2 Plan operativo detallado para Fases 2–4 (Cobertura Total)

A partir de las tasas reales observadas en Fase 1 (100% localización de email/web vía LSSI-CE cuando la empresa está activa, ~67% LinkedIn público directo y ~22% de direcciones que requieren mantenerse en `municipio` por ausencia de portal en OSM o sede múltiple), el escalado completo se ejecutará en tres fases:

#### Fase 2 — Semilla curada restante (`ES_MAP_001`..`ES_MAP_120` · ~120 empresas)
1. **Estrategia de enriquecimiento por lotes:** Dividir `ES_MAP_001..120` en **3 lotes de ~40 startups** priorizando primero los referentes presentes en `DATA.startups` (`ST_011`, `ST_012`, `ST_017`..`ST_021`).
2. **Pipeline de extracción pública:** Script Python semi-automatizado con caché local (`data/.profile_cache.json`) que visite la `url` del seed y rutas estándar LSSI-CE (`/aviso-legal`, `/legal`, `/privacy`, `/contacto`) + JSON-LD (`Organization`/`PostalAddress`) para extraer email corporativo, razón social, domicilio verificado y enlaces sociales (`linkedin`, `youtube`).
3. **Estimación de esfuerzo y tasas esperadas:**
   - Tiempo de rastreo respetuoso (1–2 req/s, timeout 10s, reintento único): **~8–12 min** para los 120 dominios.
   - Cobertura automática estimada (extrapolada de Fase 1): **~90–95%** webs activas, **~75–85%** email público, **~65–75%** LinkedIn, **~45–55%** YouTube; el **~15–20%** con cofundadores múltiples o cambios de marca (p. ej. TravelPerk → Perk) se revisará manualmente para mantener la regla de 1 ficha por empresa.
4. **Control de calidad:** Asignar `estado_verificacion: "Verificado"` solo con fuente legal/corporativa contrastada y `"Parcial"` si falta contacto abierto o bio verificada.

#### Fase 3 — Cobertura masiva del ecosistema (`~1.980+` startups de Lanzadera, BIND SPRI, Conector y Censo Regional)
1. **Fuentes estructuradas:** Reutilizar los orígenes ya integrados en el repositorio (`data/ecosistema_espana_5capas.csv`, directorios públicos `lanzadera.es`, `bind.spri.eus`, `conector.com` y APIs públicas WP REST) evitando *scraping* agresivo innecesario.
2. **Deduplicación y fusión entidad-fundador:** Cruce determinista por dominio normalizado + nombre de empresa frente a `ES_MAP_001..129` antes de generar `PU_130+`, preservando siempre 1 ficha por empresa y agrupando cofundadores cuando el directorio liste múltiples `lider`/`founders`.
3. **Presupuestos de rate-limit y volumen:**
   - Con un límite estricto de `<= 2 req/s` por dominio y caché incremental persistente en disco, el procesamiento completo de ~1.980 dominios requiere **~25–35 min** en ejecución desatendida por lotes de 200 registros con *checkpointing*.
   - Tasa esperada de fichas completas automáticas (`"Verificado"`): **~60–75%**; el resto (**~25–40%**, p. ej. empresas adquiridas, webs caducadas o programas antiguos sin aviso legal público) quedará marcado como `"Parcial"` con `email: ""` y trazabilidad explícita al directorio de origen (`Lanzadera`, `BIND`, `Conector`).

#### Fase 4 — Escalabilidad UI/UX (`js/app.js`), enlace cruzado y despliegue
1. **Paginación y rendimiento DOM en `08 // Perfiles Unicornio`:**
   - Aplicar a `#perfiles-list` la misma paginación incremental de **`LIST_PAGE_SIZE = 80`** ya probada en `#map-company-list` (`02 // Mapa España`), evitando renderizar >2.000 tarjetas DOM simultáneas al cargar la pestaña.
   - Mantener `L.markerClusterGroup` con `chunkedLoading: true` en `#perfiles-map` para conservar tiempos de respuesta fluidos incluso con 2.100+ marcadores.
2. **Navegación cruzada bidireccional (`ID_MAPA` ↔ `ID_PERFIL`):**
   - Añadir un enlace opcional `mapId` / `perfilId` que permita saltar desde el *popup* de una empresa en `02 // Mapa España` directamente a su ficha en `08 // Perfiles Unicornio` (filtrando y abriendo su marcador) y viceversa.
3. **Validación final y despliegue controlado:**
   - Ejecutar `python3 scripts/geocode_spain.py --check` y `scripts/audit_playwright.py` en las 6 resoluciones (`360×800` a `2560×1440`) verificando `0px` overflow y `0` `pageerror`.
   - Publicar mediante `git push` exclusivamente a `unicornios main` y refrescar metadatos sociales en LinkedIn Post Inspector.
