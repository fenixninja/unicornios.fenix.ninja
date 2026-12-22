/* ==========================================================================
   Observatorio y Mapa Startup Europeo · fenix.ninja
   Dataset estructurado y verificado (corte diciembre 2026)
   Claves relacionales ID_* + trazabilidad (fuente_dato, fecha_corte, estado_verificacion)
   ========================================================================== */

window.OBSERVATORIO_DATA = {
  meta: {
    version: '2026.12.22',
    fechaCorte: '2026-12-22',
    alcance: 'Ecosistema Europeo de Startups · Cobertura Nacional España (17 CC. AA.)',
    salvedades: [
      'Datos 2026 de State of European Tech: proyecciones anualizadas con cierre parcial a 30 de septiembre de 2026.',
      'Las cifras varían según proveedor (Dealroom, Atomico, Bankinter, ICEX, Carta, PitchBook) por criterios de inclusión de deuda, secundarias, farmacia y sede fiscal.',
      'Solo se incluyen datos de contacto públicos verificados; los campos sin fuente abierta figuran marcados como Pendiente o Parcial para Fase 2.'
    ]
  },

  actorProfiles: [
    {
      id: 'founder',
      badge: 'ACTOR 01',
      title: 'Founders & Startups',
      subtitle: 'Pre-Seed a Growth · Solo Founders · Spin-offs',
      desc: 'Calcula dilución y option pool, encuentra la ruta ENISA + CDTI + EIC + VC y estima tu ahorro bajo la Ley de Startups.',
      targetTab: 'founders',
      tools: ['Calculadora de Ronda & Dilución', 'Matcher Público + Privado', 'Simulador Fiscal ES']
    },
    {
      id: 'investor',
      badge: 'ACTOR 02',
      title: 'Inversores & Vehículos',
      subtitle: 'Business Angels · Micro-VC · VC · CVC · Venture Debt',
      desc: 'Explora el directorio segmentado en 8 categorías, compara brechas EU vs. EE. UU. y calcula deducción IRPF + apalancamiento EIC.',
      targetTab: 'inversores',
      tools: ['Directorio 8 Categorías', 'Calculadora IRPF 50% & EIC 3,5x', 'Benchmarks EU vs. US']
    },
    {
      id: 'accelerator',
      badge: 'ACTOR 03',
      title: 'Aceleradoras & Universidades',
      subtitle: 'Programas con equity · Campus · TTOs · Spin-offs',
      desc: 'Compara cheque, equity y post-money implícita entre programas europeos y españoles, y monitoriza el motor académico Deep Tech.',
      targetTab: 'aceleradoras',
      tools: ['Comparador Equity / Ticket', 'Panel Spin-offs 2026', 'Radar Horizon / EIC']
    },
    {
      id: 'policy',
      badge: 'ACTOR 04',
      title: 'Asociaciones & Sector Público',
      subtitle: 'Startups for Europe · ESNA · Agencias · Policymakers',
      desc: 'Sigue punto por punto el pulso legislativo de EU Inc. (2026/0074(COD)), el mapa de coaliciones y las tablas exportables a Drive.',
      targetTab: 'lobby',
      tools: ['EU Inc. Tracker', 'Mapa de Coaliciones (29 países)', 'Exportador CSV Drive']
    }
  ],

  kpis: {
    europa: [
      {
        label: 'Inversión VC Europa (2026 est.)',
        value: '81.000 M$',
        delta: '+62% YoY (~73.620 M€)',
        detail: 'Segundo mejor año histórico; concentración récord en megarrondas IA y Deep Tech.',
        fuente: 'State of European Tech 2026 (corte 30 sep 2026)'
      },
      {
        label: 'Cuota Deep Tech & Life Sciences',
        value: '61%',
        delta: '41.000 M$ (+43% YoY)',
        detail: 'Frente al 41% en 2025 y 28% hace una década. Solo Deep Tech alcanza ya el 55%.',
        fuente: 'European Spinouts Report 2026 / AlbionVC'
      },
      {
        label: 'Valor Total del Ecosistema EU',
        value: '4,4 B$',
        delta: '~3,9 B€ (desde 0,9 B$ en 2017)',
        detail: 'VC como % del PIB aún en 0,17% frente al objetivo 2030 del 1% del PIB.',
        fuente: 'Atomico / Invest Europe 2026'
      },
      {
        label: 'Nuevos Fundadores (2026)',
        value: '~40.000',
        delta: '+36% YoY · >60% solo founders',
        detail: 'Europa aporta casi 3 de cada 10 nuevos fundadores del mundo.',
        fuente: 'State of European Tech 2026'
      },
      {
        label: 'Unicornios Europeos (1.000 M$+)',
        value: '413+',
        delta: '+58 nuevos en 9M 2026',
        detail: 'Frente a 42 en todo 2025. 30% de unicornios UE (2008–2021) trasladaron sede fuera.',
        fuente: 'Atomico 2025–2026 / Yale SOM 2026'
      },
      {
        label: 'IA & Computación EU vs. EE. UU.',
        value: '20.000 M$',
        delta: '×2 YoY (US: 284 B$ · CN: 35 B$)',
        detail: '13 megarrondas ≥1.000 M$ en 2026 (22.000 M$ combinados).',
        fuente: 'State of European Tech 2026'
      }
    ],
    espana: [
      {
        label: 'Valor del Ecosistema España',
        value: '125.000 M€',
        delta: '8º de Europa (×2,3 en 5 años)',
        detail: '450 startups (>3 M€ ingresos) generan 12.000 M€ en el PIB nominal.',
        fuente: 'ICEX · Spain Global Startup Hub 2026'
      },
      {
        label: 'Inversión VC España (2025 / 1S 2026)',
        value: '3.108 M€',
        delta: '1S 2026: 2.059 M€ (193 rondas)',
        detail: '2025: 376 rondas (ICEX). Proyección Atomico 2026: 2.500 M$ (+26% YoY).',
        fuente: 'ICEX 2026 / Bankinter 1S 2026 / Atomico'
      },
      {
        label: 'Unicornios Españoles (2026)',
        value: '15',
        delta: '+3 nuevos en 2026',
        detail: 'España ocupa el 4º puesto europeo en creación de nuevos fundadores en 2026.',
        fuente: 'Cinco Días / El Español (nov. 2026)'
      },
      {
        label: 'Hubs Globales: Madrid & Barcelona',
        value: '>1.000 €/hab',
        delta: 'Único país con 2 hubs top junto a DE',
        detail: 'Inversión VC acumulada desde 2020 por habitante en ambas metrópolis.',
        fuente: 'ICEX / Spanish Tech Ecosystem Report'
      },
      {
        label: 'Tercer Polo: Valencia',
        value: '229 M€',
        delta: '1.689+ startups activas (2025)',
        detail: 'Especialización creciente en Deep Tech, Climate Tech y Salud Digital.',
        fuente: 'Dealroom / ICEX 2026'
      },
      {
        label: 'Líderes Sectoriales España (2025)',
        value: '516 M€ IA',
        delta: '345 M€ Biotech · 44% megarrondas',
        detail: '15 megarrondas (>50 M€) concentraron 1.354 M€ del total anual.',
        fuente: 'ICEX · Spain Global Startup Hub 2026'
      }
    ]
  },

  hubsComparison: [
    { name: 'Europa (Total VC 2026 est.)', value: 73620, unit: 'M€', tag: '+62% YoY', note: 'Proyección 81.000 M$ (~73.620 M€)' },
    { name: 'España (VC anual 2025)', value: 3108, unit: 'M€', tag: '376 rondas', note: '1S 2026 ya alcanza 2.059 M€' },
    { name: 'Múnich (Total startup 2025)', value: 2700, unit: 'M€', tag: '1.600 M€ DeepTech', note: 'Top 3 europeo en Deep Tech' },
    { name: 'España · Software e IA (2025)', value: 516, unit: 'M€', tag: 'Vertical #1 ES', note: 'Lidera tracción en Madrid y Barcelona' },
    { name: 'España · Biotech & Salud (2025)', value: 345, unit: 'M€', tag: 'Vertical #2 ES', note: 'Fuerte tracción en spin-offs y farma' },
    { name: 'Valencia Hub (2025)', value: 229, unit: 'M€', tag: '1.689+ startups', note: '3er polo emergente de España' }
  ],

  verticals: [
    {
      id: 'ia',
      name: 'IA Generativa, Modelos y Agentes',
      shareNote: '20.000 M$ (IA + Compute EU)',
      trend: 'Boom de fundadores (40.000 en 2026; >60% solo founders); primeras rondas Seed de 1.000 M$+',
      subsectors: ['LLMs abiertos', 'AI Coding', 'Infraestructura de datos', 'Gobernanza IA'],
      leaders: ['Mistral AI (FR · 13,5–14 B$)', 'Lovable (SE · 13,3 B$ · 1M→100M ARR en 8m)', 'DeepL (DE)', 'Synthesia (UK)', 'AMI Labs (EU)']
    },
    {
      id: 'compute',
      name: 'Computación IA & Data Centers',
      shareNote: 'Capex-intensive EU',
      trend: 'Megarrondas para clústeres GPU soberanos, chips y fábricas de IA eficientes',
      subsectors: ['Clústeres GPU', 'Fábricas de IA', 'Chips de inferencia'],
      leaders: ['Nscale (UK · 14,6 B$)', 'Calcore (FR · 31 M€ Seed dic 2026)', 'Axelera AI (NL/EU · CEO Fabrizio Del Maffeo)']
    },
    {
      id: 'fintech',
      name: 'FinTech y Pagos',
      shareNote: 'Secundarias récord',
      trend: 'Consolidación y secundarias multimillonarias liderando liquidez europea',
      subsectors: ['Neobancos', 'Infraestructura pagos', 'Wealth management', 'Embedded finance'],
      leaders: ['Revolut (UK · 115 B$ jul 2026)', 'Trade Republic (DE · 14,4 B$)', 'Checkout.com (UK · 12–40 B$)', 'Monzo (UK · 8,6 B€)', 'FNZ (UK)', 'Rootline (NL)']
    },
    {
      id: 'defense',
      name: 'Defensa y Uso Dual (DefenseTech)',
      shareNote: 'Prioridad estratégica UE',
      trend: 'Cambio de paradigma: de tabú a prioridad estatal y de VC europeo',
      subsectors: ['IA militar', 'Drones autónomos', 'Sensores', 'Soberanía estratégica'],
      leaders: ['Helsing (DE · 14–18 B$)', 'Quantum Systems (DE · megarrondas)', 'Tekever (PT · unicornio)']
    },
    {
      id: 'deeptech',
      name: 'Deep Tech, Cuántica, Fusión y Espacio',
      shareNote: '55% del VC europeo',
      trend: 'Spin-offs universitarias rozan 500.000 M$ de valor acumulado en Europa',
      subsectors: ['Computación cuántica', 'Fusión nuclear', 'Lanzadores', 'Litografía'],
      leaders: ['Proxima Fusion (DE · 642 M$)', 'IQM (FI · Jan Goetz)', 'The Exploration Company (FR/DE)', 'Isar Aerospace (DE)', 'ICEYE (FI)', 'Qblox (NL)']
    },
    {
      id: 'climate',
      name: 'Climate Tech, Energía y Materiales',
      shareNote: 'Capital estratégico + público',
      trend: 'Alta dependencia de deuda verde, CVC y vehículos públicos europeos',
      subsectors: ['Baterías', 'Materiales de ánodo', 'Envases barrera plasma'],
      leaders: ['Northvolt (SE · 13,8 B$ captados)', 'IonKraft (DE · 9 M€ Serie A dic 2026)', 'CarbonX (NL · 1 M€ dic 2026)']
    },
    {
      id: 'biotech',
      name: 'Biotech, Salud Digital y Wearables',
      shareNote: '#2 en España (345 M€)',
      trend: 'Descubrimiento de fármacos con IA y dispositivos biométricos de consumo',
      subsectors: ['AI Drug Discovery', 'Rehabilitación digital', 'Wearables'],
      leaders: ['Oura (FI · 11 B$)', 'Isomorphic Labs (UK · spin-off DeepMind)', 'Breathment (DE · 1,2 M€ Seed dic 2026)']
    },
    {
      id: 'saas',
      name: 'SaaS B2B, Datos y Apps',
      shareNote: 'IA nativa > SaaS horizontal',
      trend: 'Verticales especializadas e IA nativa superan ampliamente al SaaS horizontal clásico',
      subsectors: ['Process mining', 'FP&A', 'RRHH', 'Apps móviles'],
      leaders: ['Celonis (DE · 13 B$)', 'The Access Group (UK · 12 B$)', 'Bending Spoons (IT · 4,9 B$ captados)', 'Pigment (FR)', 'Factorial (ES · Jordi Romero)', 'Zinco (ES · 23,28 M€ Serie A dic 2026)']
    }
  ],

  startups: [
    { id: 'ST_001', nombre: 'Revolut', pais: 'Reino Unido', ciudad: 'Londres', vertical: 'FinTech', estado: 'Decacornio (100B+)', valoracion: '115.000 M$ (jul 2026)', lider: 'Nikolay Storonsky / Vlad Yatsenko', fuente: 'European Business Magazine 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_002', nombre: 'Helsing', pais: 'Alemania', ciudad: 'Múnich', vertical: 'DefenseTech', estado: 'Decacornio', valoracion: '14.000–18.000 M$', lider: 'Torsten Reil / Gundbert Scherf', fuente: 'European Business Magazine 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_003', nombre: 'Nscale', pais: 'Reino Unido', ciudad: 'Londres', vertical: 'Computación IA', estado: 'Decacornio', valoracion: '14.600 M$', lider: 'Josh Payne', fuente: 'European Business Magazine 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_004', nombre: 'Trade Republic', pais: 'Alemania', ciudad: 'Berlín', vertical: 'FinTech', estado: 'Decacornio', valoracion: '14.400 M$', lider: 'Christian Hecker', fuente: 'European Business Magazine 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_005', nombre: 'Mistral AI', pais: 'Francia', ciudad: 'París', vertical: 'IA Generativa', estado: 'Decacornio', valoracion: '13.500–14.000 M$', lider: 'Arthur Mensch, Guillaume Lample, Timothée Lacroix', fuente: 'European Business Magazine 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_006', nombre: 'Lovable', pais: 'Suecia', ciudad: 'Estocolmo', vertical: 'IA Generativa', estado: 'Decacornio', valoracion: '13.300 M$ (100 M$ ARR en 8m)', lider: 'Anton Osika (Council SfE)', fuente: 'State of European Tech 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_007', nombre: 'Celonis', pais: 'Alemania', ciudad: 'Múnich', vertical: 'SaaS B2B', estado: 'Decacornio', valoracion: '13.000 M$', lider: 'Bastian Nominacher', fuente: 'EU-INC / Failory 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_008', nombre: 'Oura', pais: 'Finlandia', ciudad: 'Oulu', vertical: 'Biotech & Wearables', estado: 'Decacornio', valoracion: '11.000 M$ (1.500 M$ captados)', lider: 'Tom Hale', fuente: 'Failory 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_009', nombre: 'Monzo', pais: 'Reino Unido', ciudad: 'Londres', vertical: 'FinTech', estado: 'Unicornio', valoracion: '8.600 M€ (ronda 453 M€ dic 2026)', lider: 'TS Anil', fuente: 'EU-Startups dic 2026', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'ST_010', nombre: 'Proxima Fusion', pais: 'Alemania', ciudad: 'Múnich', vertical: 'Deep Tech', estado: 'Scaleup', valoracion: '642 M$ captados', lider: 'Francesco Sciortino (Council SfE)', fuente: 'Dealroom / Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'ST_011', nombre: 'Factorial', pais: 'España', ciudad: 'Barcelona', vertical: 'SaaS B2B', estado: 'Unicornio', valoracion: '2.500 M$ (Serie D 150 M$ · jun 2026)', lider: 'Jordi Romero (Council SfE)', fuente: 'Factorial / General Catalyst (jun 2026)', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'ST_012', nombre: 'Zinco', pais: 'España', ciudad: 'Madrid', vertical: 'SaaS B2B', estado: 'Serie A', valoracion: '23,28 M€ Serie A (25 M$ · dic 2026)', lider: 'David Alonso / Álvaro Mato', fuente: 'EU-Startups / El País dic 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'ST_013', nombre: 'IQM Quantum Computers', pais: 'Finlandia', ciudad: 'Espoo', vertical: 'Deep Tech', estado: 'Scaleup Spin-off', valoracion: 'Spin-off Aalto University', lider: 'Jan Goetz (Council SfE)', fuente: 'AlbionVC / Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'ST_014', nombre: 'The Exploration Company', pais: 'Francia / Alemania', ciudad: 'Burdeos / Múnich', vertical: 'Deep Tech', estado: 'Scaleup', valoracion: 'Espacio europeo', lider: 'Hélène Huby (Council SfE)', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'ST_015', nombre: 'Tekever', pais: 'Portugal', ciudad: 'Lisboa', vertical: 'DefenseTech', estado: 'Unicornio', valoracion: 'Unicornio PT (>1.000 M$)', lider: 'Ricardo Mendes', fuente: 'State of European Tech 2025/26', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'ST_016', nombre: 'Calcore', pais: 'Francia', ciudad: 'París', vertical: 'Computación IA', estado: 'Seed', valoracion: '31 M€ Seed (dic 2026)', lider: 'CEO Lacaille', fuente: 'EU-Startups dic 2026', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' }
  ],

  roundBenchmarks: [
    {
      id: 'preseed',
      etapa: 'Pre-Seed (SAFE / Nota)',
      traccion: 'Idea, prototipo, validación inicial, poco o nulo ingreso',
      medianaEU: 0.75,
      medianaEUText: '0,5–1,2 M€ (17,7% dilución Equidam H1 2026)',
      medianaUS: 1.5,
      medianaUSText: '250 K$–2,5 M$ (cap SAFE 10–15 M$; 93% en SAFE)',
      dilucionMediana: 15,
      dilucionText: '10–15% (hasta 17,7% EU / 26,9% US)',
      optionPoolDefault: 10,
      tiempoSiguiente: '~12–18 meses (graduación a Seed: 42% en 24m)',
      preMoneyEU: 4.0,
      aiPremiumPct: 30
    },
    {
      id: 'seed',
      etapa: 'Seed',
      traccion: 'Producto en uso, primeros clientes de pago, equipo pequeño',
      medianaEU: 1.9,
      medianaEUText: '1,9 M$ mediana EU (+27% YoY) · ES: 2,14 M€',
      medianaUS: 3.75,
      medianaUSText: '3–4,5 M$ (post-money 19,7–23,9 M$ Q2–Q3 2026)',
      dilucionMediana: 19.4,
      dilucionText: '19,4% mediana (+ pool opciones 10–15%)',
      optionPoolDefault: 12,
      tiempoSiguiente: '~7 meses más lenta que US (graduación 28% en 24m)',
      preMoneyEU: 8.5,
      aiPremiumPct: 42
    },
    {
      id: 'serieA',
      etapa: 'Serie A',
      traccion: 'Ingresos crecientes, product-market fit medible y ventas repetibles',
      medianaEU: 14.0,
      medianaEUText: '14 M$ mediana EU (+30% YoY desde 10,2 M$ en 2025)',
      medianaUS: 18.0,
      medianaUSText: '16–20 M$ (post-money 63,3–76,3 M$; IA 70–90 M$)',
      dilucionMediana: 18.7,
      dilucionText: '18,7% mediana (rango 10–30%)',
      optionPoolDefault: 10,
      tiempoSiguiente: '29 meses en Europa (vs. 20 meses en EE. UU.) hacia Serie B',
      preMoneyEU: 42.0,
      aiPremiumPct: 55
    },
    {
      id: 'serieB',
      etapa: 'Serie B',
      traccion: 'Modelo probado listo para escalar; SaaS: NDR >130% y Rule of 40',
      medianaEU: 25.0,
      medianaEUText: 'Niveles máximos 2021 (ej. Londres 24,8 M$)',
      medianaUS: 40.0,
      medianaUSText: '40 M$ (PitchBook H1 2026; post-money 166,2 M$)',
      dilucionMediana: 13.4,
      dilucionText: '13,4% mediana (16–17% según fuente)',
      optionPoolDefault: 8,
      tiempoSiguiente: '2 meses de brecha frente a EE. UU. hacia Serie C (47% grad.)',
      preMoneyEU: 115.0,
      aiPremiumPct: 45
    },
    {
      id: 'growth',
      etapa: 'Serie C / Growth',
      traccion: 'Expansión internacional, M&A, preparación IPO y secundarias',
      medianaEU: 39.8,
      medianaEUText: '39,8 M$ Serie C (2025) · 13 rondas ≥1.000 M$ en 2026',
      medianaUS: 75.0,
      medianaUSText: '74,5–75 M$ (Serie C) · 112 M$ (Serie D)',
      dilucionMediana: 11.0,
      dilucionText: '9–13% (secundarias frecuentes en unicornios)',
      optionPoolDefault: 5,
      tiempoSiguiente: 'Variable (M&A, secundaria o IPO)',
      preMoneyEU: 300.0,
      aiPremiumPct: 40
    }
  ],

  investors: [
    { id: 'INV_001', nombre: 'EBAN (European Business Angels Network)', tipo: 'BAN', sede: 'Bruselas (50+ países)', etapas: ['preseed', 'seed'], verticales: ['Generalista', 'Deep Tech', 'IA'], ticket: '130+ redes miembro · tickets ángel', contacto: 'info@eban.org', url: 'https://www.eban.org/', lideres: 'Christine Bjärkby · Sofia Garcia', fuente: 'EBAN 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'INV_002', nombre: 'Business Angels Europe (BAE)', tipo: 'BAN', sede: 'Bruselas, Bélgica', etapas: ['preseed', 'seed'], verticales: ['Generalista'], ticket: 'Confederación federaciones nacionales', contacto: 'Secretariat@businessangelseurope.com', url: 'https://www.businessangelseurope.com/', lideres: 'Reginald Vossen', fuente: 'BAE 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'INV_003', nombre: 'Bulgarian Angels Club', tipo: 'BAN', sede: 'Sofía, Bulgaria', etapas: ['preseed', 'seed'], verticales: ['Generalista', 'SaaS B2B', 'IA'], ticket: 'Red ángel líder CEE (10º aniversario)', contacto: 'Web oficial', url: 'https://www.businessangelseurope.com/', lideres: 'Milen Ivanov (Founder & CEO)', fuente: 'BAE 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Parcial' },
    { id: 'INV_004', nombre: 'EIC Fund (European Innovation Council)', tipo: 'Público', sede: 'Bruselas (25 países UE+)', etapas: ['seed', 'serieA', 'serieB'], verticales: ['Deep Tech', 'IA', 'Biotech', 'Climate Tech'], ticket: '2.000 M€ equity en 300+ startups (≥3,5× apalancamiento)', contacto: 'Portal EIC / Dealroom', url: 'https://eic.ec.europa.eu/eic-fund_en', lideres: 'Consejo EIC · Kat Borlongan (Embajadora)', fuente: 'Comisión Europea 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'INV_005', nombre: 'Kfund', tipo: 'Micro-VC / Early', sede: 'Madrid (España y Europa)', etapas: ['preseed', 'seed', 'serieA'], verticales: ['IA', 'SaaS B2B', 'FinTech', 'Deep Tech'], ticket: '100.000 € – 10 M€', contacto: 'Web oficial', url: 'https://www.kfund.vc/', lideres: 'Carina Szpilka (Founding Partner)', fuente: 'Kfund / Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'INV_006', nombre: 'Seedcamp', tipo: 'Micro-VC / Early', sede: 'Londres (Paneuropeo)', etapas: ['preseed', 'seed'], verticales: ['IA', 'SaaS B2B', 'FinTech', 'Deep Tech'], ticket: '350.000 $ – 1,25 M$ (primer cheque)', contacto: 'Web oficial', url: 'https://startupsforeurope.com/', lideres: 'Reshma Sohoni (Co-founder & MP)', fuente: 'Ugly Baby / Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'INV_007', nombre: 'Picus Capital', tipo: 'Micro-VC / Early', sede: 'Múnich (Global)', etapas: ['preseed', 'seed', 'serieA'], verticales: ['IA', 'FinTech', 'SaaS B2B', 'Climate Tech'], ticket: 'Fondo ~263 M€ (290 M$)', contacto: 'Munich Startup ref.', url: 'https://www.munich-startup.de/en/news/state-of-european-tech-2026', lideres: 'Equipo Múnich', fuente: 'Munich Startup 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Parcial' },
    { id: 'INV_008', nombre: 'Atomico', tipo: 'VC / Growth', sede: 'Londres (Paneuropeo)', etapas: ['serieA', 'serieB', 'growth'], verticales: ['IA', 'Deep Tech', 'FinTech', 'Climate Tech'], ticket: 'Multietapa y Growth · State of European Tech', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', lideres: 'Niklas Zennström · Tom Wehmeier', fuente: 'Atomico / Dealroom 2026', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'INV_009', nombre: 'EQT / Scaleup Europe Fund', tipo: 'VC / Growth', sede: 'Nórdicos / Paneuropeo', etapas: ['serieB', 'growth'], verticales: ['Deep Tech', 'IA', 'Climate Tech', 'SaaS B2B'], ticket: 'Rondas de escalado y Growth PE', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', lideres: 'Victor Englesson (Partner)', fuente: 'Dealroom / Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'INV_010', nombre: 'Eurazeo', tipo: 'VC / Growth', sede: 'París (Paneuropeo)', etapas: ['serieA', 'serieB', 'growth'], verticales: ['SaaS B2B', 'IA', 'FinTech', 'Climate Tech'], ticket: 'Inversión Growth europea', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', lideres: 'Hala Fadel (Managing Partner Growth)', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'INV_011', nombre: 'Hitachi Ventures', tipo: 'CVC', sede: 'Múnich (Global)', etapas: ['seed', 'serieA', 'serieB'], verticales: ['Deep Tech', 'Climate Tech', 'IA'], ticket: 'Fondo ~363 M€ (400 M$)', contacto: 'Munich Startup ref.', url: 'https://www.munich-startup.de/en/news/state-of-european-tech-2026', lideres: 'Corporate Venture Capital', fuente: 'Munich Startup 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Parcial' },
    { id: 'INV_012', nombre: 'Bootstrap Europe', tipo: 'Venture Debt', sede: 'Luxemburgo (Europa)', etapas: ['serieA', 'serieB', 'growth'], verticales: ['Deep Tech', 'SaaS B2B', 'IA'], ticket: '372,46 M€ captados (Fund IV deuda 183 M€ + FoF 190 M€)', contacto: 'EU-Startups ref.', url: 'https://www.eu-startups.com/', lideres: 'Portafolio: Scandit, ANYbotics, Qblox', fuente: 'EU-Startups dic 2026', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'INV_013', nombre: 'Invest International', tipo: 'Público', sede: 'Países Bajos', etapas: ['seed', 'serieA'], verticales: ['Climate Tech', 'Deep Tech'], ticket: 'Capital estatal de desarrollo (ej. 1 M€ CarbonX)', contacto: 'EU-Startups ref.', url: 'https://www.eu-startups.com/', lideres: 'Agencia estatal NL', fuente: 'EU-Startups dic 2026', fecha_corte: '2026-12-15', estado_verificacion: 'Parcial' },
    { id: 'INV_014', nombre: 'Plural / Amadeus / Revaia / firstminute / Prosus', tipo: 'VC / Growth', sede: 'Paneuropeo', etapas: ['seed', 'serieA', 'serieB', 'growth'], verticales: ['Deep Tech', 'IA', 'DefenseTech', 'SaaS B2B'], ticket: 'Coalición inversora EU-INC & Startups for Europe', contacto: 'EU-INC Supporters', url: 'https://www.eu-inc.org/supporters', lideres: 'Taavet Hinrikus · Hermann Hauser · Elina Berrebi · Brent Hoberman', fuente: 'Startups for Europe / EU-INC', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' }
  ],

  accelerators: [
    { id: 'AC_001', nombre: 'Techstars Europe', tipo: 'Aceleradora', pais: 'Paneuropea', ciudad: 'Múltiples hubs', cheque: '220.000 $', equity: '5% común + 200K$ SAFE MFN', postMoney: 'Uncapped MFN', duracion: '90 días', enfoque: 'Mentoría intensiva, demo day y red global alumni', fuente: 'Ugly Baby 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AC_002', nombre: 'Antler', tipo: 'Venture Builder', pais: 'Paneuropea', ciudad: 'Múltiples hubs', cheque: '100.000–190.000 €', equity: 'Pre-seed estándar', postMoney: 'Según hub', duracion: 'Cohorte pre-seed', enfoque: 'Formación de equipos co-founders desde cero y primer cheque', fuente: 'Mean.ceo / Ugly Baby 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AC_003', nombre: 'EWOR', tipo: 'Fellowship', pais: 'Paneuropea', ciudad: 'Remoto / Europa', cheque: 'Hasta 500.000 €', equity: '~7% implícito', postMoney: 'Hasta ~7,1 M€', duracion: 'Fellowship continuo', enfoque: 'Fundadores técnicos de altísimo potencial', fuente: 'Mean.ceo 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AC_004', nombre: 'Startup Wise Guys', tipo: 'Aceleradora', pais: 'Paneuropea (CEE)', ciudad: 'Tallin / CEE', cheque: '50.000 €', equity: '~8% implícito', postMoney: '~625.000 €', duracion: 'Programa B2B', enfoque: 'Foco en SaaS B2B temprano y Europa Central y del Este', fuente: 'Mean.ceo 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AC_005', nombre: 'Bethnal Green Ventures', tipo: 'Aceleradora', pais: 'Reino Unido', ciudad: 'Londres', cheque: '60.000 £', equity: '~7% implícito', postMoney: '~857.000 £', duracion: 'Cohorte impacto', enfoque: 'Tech for good e impacto social/climático', fuente: 'Mean.ceo 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AC_006', nombre: 'STATION F', tipo: 'Campus', pais: 'Francia', ciudad: 'París', cheque: 'Sin cheque único', equity: '0% (alquiler/programas)', postMoney: 'N/A', duracion: 'Flexible', enfoque: 'Mayor densidad comunitaria de startups, acceso corporativo e IA (Dir. Roxanne Varza)', fuente: 'Startups for Europe / Ugly Baby', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AC_007', nombre: 'EIC Accelerator', tipo: 'Público UE', pais: 'Unión Europea', ciudad: 'Bruselas (NCPs locales)', cheque: 'Grant + Equity', equity: '0% en grant + equity opcional', postMoney: 'Según coinversión', duracion: '6 cortes en 2026', enfoque: 'Deep tech de alto riesgo y escalado (≤499 empleados); soporte NCP gratuito', fuente: 'Comisión Europea / EBAN 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AC_008', nombre: 'Lanzadera', tipo: 'Aceleradora ES', pais: 'España', ciudad: 'Valencia', cheque: 'Financiación por fase', equity: '0% equity inicial', postMoney: 'N/A', duracion: 'Por fases', enfoque: 'Top 20 aceleradoras de Europa según ICEX; referente ecosistema valenciano y nacional', fuente: 'ICEX 2026 / Reverbico', fecha_corte: '2026-12-01', estado_verificacion: 'Parcial' },
    { id: 'AC_009', nombre: 'Wayra', tipo: 'Corporate ES', pais: 'España', ciudad: 'Madrid / Barcelona', cheque: 'Inversión estratégica', equity: 'Según fase', postMoney: 'Variable', duracion: 'Open Innovation', enfoque: 'Conexión startup-corporación (Telefónica) y co-autora del Spanish Tech Ecosystem Report', fuente: 'BBVA / ICEX 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AC_010', nombre: 'SeedRocket', tipo: 'Aceleradora ES', pais: 'España', ciudad: 'Barcelona / Madrid', cheque: 'Smart money mentores', equity: 'Acuerdo con mentores', postMoney: 'Variable', duracion: '6 meses + Demo Day', enfoque: 'Mentores emprendedores en activo y primeros inversores seed en España', fuente: 'Mentornity / Reverbico', fecha_corte: '2026-12-01', estado_verificacion: 'Parcial' },
    { id: 'AC_011', nombre: 'Demium / Tetuan Valley', tipo: 'Pre-aceleración ES', pais: 'España', ciudad: 'Madrid / Valencia / BCN', cheque: 'Pre-seed / ideación', equity: 'Según programa', postMoney: 'Temprana', duracion: 'Cohortes cortas', enfoque: 'Ideación, formación de co-founders y validación inicial', fuente: 'Reverbico 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Parcial' },
    { id: 'AC_012', nombre: 'Barcelona Activa', tipo: 'Público ES', pais: 'España', ciudad: 'Barcelona', cheque: 'Infraestructura y soporte', equity: '0%', postMoney: 'N/A', duracion: 'Continuo', enfoque: 'Agencia municipal, incubación pública, internacionalización y presencia en 4YFN', fuente: 'Barcelona Activa 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' }
  ],

  spinoutsMetrics: {
    valorAcumulado: '~500.000 M$',
    empleos: '220.000+',
    startups: '9.300+',
    graduadosSTEM: '1,5 M / año',
    investigadoresFTE: '2,5 M',
    gastoID_UE: '403.000 M€ (2024, +3,6%)',
    horizonEurope: '95.500 M€ (2021–27) → propuesta 175.000 M€ (2028–34)',
    fugaSalidasUS: '>33.000 M$ capturados por adquirentes de EE. UU. desde 2020',
    topUniversidades: [
      { rank: '#1', name: 'University of Oxford', country: 'Reino Unido', focus: 'Biotech, Cuántica, IA' },
      { rank: '#2', name: 'University of Cambridge', country: 'Reino Unido', focus: 'Deep Tech, Semiconductores, Salud' },
      { rank: '#3', name: 'ETH Zurich', country: 'Suiza', focus: 'Robótica, IA, Materiales' },
      { rank: '#4', name: 'EPFL', country: 'Suiza', focus: 'MedTech, Fotónica, Energía' },
      { rank: '#5', name: 'TU Munich (TUM)', country: 'Alemania', focus: 'Fusión, Aeroespacial, Industria 4.0' },
      { rank: 'Top 10', name: 'Aalto University', country: 'Finlandia', focus: 'Espacio (ICEYE), Cuántica (IQM)' }
    ]
  },

  euIncTracker: [
    {
      eje: 'Registrar en 1 país, operar en 27',
      comision: 'No discriminación real con umbral alto para excepciones nacionales.',
      consejo: 'Relegado a un considerando; cualquier autoridad nacional puede intervenir por «dudas serias» (Art. 103a).',
      impacto: 'Crítico: reintroduce la fragmentación regulatoria en 27 mercados.'
    },
    {
      eje: 'Stock Options (EU-ESO)',
      comision: 'Aplicable a toda empresa, sin peor trato fiscal que los planes nacionales.',
      consejo: 'Topado a 750 empleados o 150 M€ de facturación; elimina la garantía de igualdad fiscal.',
      impacto: 'Alto: penaliza a scaleups europeas que compiten por talento contra EE. UU.'
    },
    {
      eje: 'Insolvencia y cierre',
      comision: 'Liquidación digital simplificada armonizada (Capítulo X).',
      consejo: 'Eliminada; regresa a 27 leyes concursales nacionales distintas.',
      impacto: 'Alto: mantiene el estigma y coste de fracaso transfronterizo.'
    },
    {
      eje: 'Registro mercantil central',
      comision: 'Camino hacia un registro único europeo (Art. 34).',
      consejo: 'Eliminado; mantiene 27 registros nacionales desconectados.',
      impacto: 'Alto: impide la interoperabilidad real y la diligencia debida rápida.'
    },
    {
      eje: 'Constitución 100% digital',
      comision: 'Vía poder notarial digital remoto.',
      consejo: 'Excluida; cada administrador debe presentar en persona con eID de la UE.',
      impacto: 'Medio-Alto: añade fricción burocrática a equipos distribuidos.'
    },
    {
      eje: 'Velocidad de despliegue',
      comision: 'Operativo en 12 meses tras aprobación.',
      consejo: '21 meses; herramientas digitales no antes de julio de 2028.',
      impacto: 'Medio: retrasa competitividad frente a Delaware C-Corp.'
    }
  ],

  coalitions: [
    { id: 'AS_001', nombre: 'Startups for Europe ASBL', pais: 'Paneuropea (Bruselas)', alcance: '40+ asociaciones · 29 países', lider: 'CEO Serena Borbotti-Frison · Pres. Simon Schaefer · Co-chairs Niklas Zennström & Kat Borlongan', contacto: 'hello@startupsforeurope.com', url: 'https://startupsforeurope.com/', fuente: 'Startups for Europe (15 dic 2026)', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_002', nombre: 'Europe Startup Nations Alliance (ESNA)', pais: 'Paneuropea (20 países)', alcance: '20 agencias nacionales (incl. INCIBE ES)', lider: 'Consorcio público-privado Startup Nations Standard', contacto: 'Web oficial', url: 'https://www.esnalliance.eu/members', fuente: 'ESNA 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AS_003', nombre: 'European Startup Network (ESN)', pais: 'Paneuropea (Bruselas)', alcance: 'Asociaciones nacionales (PIC 912873791)', lider: 'Ex-CEO Clark Parsons (hoy Senior Policy Advisor SfE)', contacto: 'EUACC / 792K€ proyectos UE', url: 'https://www.euacc.ai/organisations/european-startup-network-912873791', fuente: 'EUACC 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AS_004', nombre: 'EU-INC (Campaña 28º régimen)', pais: 'Paneuropea', alcance: 'Coalición fundadores, operadores y VCs', lider: 'Andreas Klinger · Simon Schaefer · Iwona Anna Biernat · Vojtech Horna', contacto: 'Web oficial', url: 'https://www.eu-inc.org/supporters', fuente: 'EU-INC 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AS_005', nombre: 'Allied for Startups (AFS)', pais: 'Paneuropea (Bruselas)', alcance: 'EU Transparency Reg. 634665118544-37', lider: 'Predecesora directa de cuadros de Startups for Europe', contacto: 'LobbyFacts', url: 'https://www.lobbyfacts.eu/datacard/allied-for-startups?rid=634665118544-37', fuente: 'LobbyFacts 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AS_006', nombre: 'Startup Europe (Comisión Europea)', pais: 'Unión Europea', alcance: 'Mercado Único Digital + soft-landing global', lider: 'Startup Europe Ambassadors & SEP', contacto: 'info@xeurope.eu', url: 'https://www.xeurope.eu/startup-europe', fuente: 'Comisión Europea', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AS_007', nombre: 'EsTech Spain', pais: 'España', alcance: 'Nacional · Junta Startups for Europe', lider: 'Miguel Ferrer Jiménez (Secretario General)', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_008', nombre: 'AustrianStartups', pais: 'Austria', alcance: 'Nacional · Fundadora SfE y ESN', lider: 'Hannah Wundsam (CEO & Tesorera SfE)', contacto: 'Web oficial', url: 'https://austrianstartups.com/news/13542464', fuente: 'AustrianStartups', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_009', nombre: 'Startup Verband', pais: 'Alemania', alcance: 'Nacional · Bundesverband Deutsche Startups', lider: 'David Hanf (VP SfE) · Stresing (MD)', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_010', nombre: 'France Digitale', pais: 'Francia', alcance: 'Nacional · Startups e inversores FR', lider: 'Maya Noël (Board)', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_011', nombre: 'Estonian Founders Society', pais: 'Estonia', alcance: 'Nacional · Asociación de fundadores', lider: 'Hedi Mardisoo (Board · VP SfE)', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_012', nombre: 'Dutch Startup Association (DSA)', pais: 'Países Bajos', alcance: 'Nacional · Países Bajos', lider: 'Lucien Burm (Pres. · Special Envoy SfE)', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_013', nombre: 'Danish Tech Startups (DTS)', pais: 'Dinamarca', alcance: 'Nacional · Dinamarca', lider: 'Esben Gadsbøll (Chairman)', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_014', nombre: 'Czech Founders', pais: 'Chequia', alcance: 'Nacional · Fundadora SfE', lider: 'Junta electa comunitaria', contacto: 'Web oficial', url: 'https://czechfounders.org/czech-founders-startups-for-europe/', fuente: 'Czech Founders', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_015', nombre: 'Unicorns Lithuania', pais: 'Lituania', alcance: 'Nacional · Startups y scaleups LT', lider: 'Gintarė Verbickaitė (CEO)', contacto: 'Startups for Europe', url: 'https://startupsforeurope.com/', fuente: 'Startups for Europe', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'AS_016', nombre: 'Techosystem', pais: 'Ucrania', alcance: 'Nacional · 100+ empresas y VCs', lider: 'Junta y grupos sectoriales', contacto: 'Web oficial', url: 'https://techosystem.org/en', fuente: 'Techosystem', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AS_017', nombre: 'Adigital / Startup Valencia / InnovUp / Startup Portugal / BESCO', pais: 'Multi-país (ES, IT, PT, BG…)', alcance: 'Fase 2: enriquecimiento ficha legal', lider: 'Pendiente captura manual de aviso legal', contacto: 'Pendiente', url: 'https://www.esnalliance.eu/members', fuente: 'ESNA / Mapa SfE', fecha_corte: '2026-12-15', estado_verificacion: 'Pendiente' }
  ],

  events: [
    { id: 'EV_001', nombre: 'Techarena Stockholm', ciudad: 'Estocolmo', pais: 'Suecia', trimestre: 'Q1', ed2026: '—', ed2027: '3–4 feb 2027', asistentes: 'Fondos nórdicos', inversores: 500, precioStartup: 172, precioVC: 397, perfil: 'VC', enfoque: 'Benchmarking nórdico', fuente: 'Converve 2026/27', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_002', nombre: '4YFN (at MWC)', ciudad: 'Barcelona', pais: 'España', trimestre: 'Q1', ed2026: '2–5 mar 2026', ed2027: '1–4 mar 2027', asistentes: '105.000+ (MWC)', inversores: 1000, precioStartup: 299, precioVC: 899, perfil: 'Startup', enfoque: 'Móvil, Deep Tech y ecosistema Barcelona', fuente: 'Barcelona Activa / Converve', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_003', nombre: 'TechChill', ciudad: 'Riga', pais: 'Letonia', trimestre: 'Q1', ed2026: '—', ed2027: '17–19 mar 2027', asistentes: '2.000+', inversores: 250, precioStartup: 180, precioVC: 450, perfil: 'Startup', enfoque: 'Scouting Báltico', fuente: 'Converve 2026/27', fecha_corte: '2026-12-01', estado_verificacion: 'Parcial' },
    { id: 'EV_004', nombre: 'START Summit', ciudad: 'St. Gallen', pais: 'Suiza', trimestre: 'Q1', ed2026: '—', ed2027: '18–19 mar 2027', asistentes: '7.000+', inversores: 400, precioStartup: 315, precioVC: 745, perfil: 'Startup', enfoque: 'Talento temprano y universidades (CHF 299 / 709)', fuente: 'Converve 2026/27', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_005', nombre: 'EU-Startups Summit', ciudad: 'Valletta', pais: 'Malta', trimestre: 'Q2', ed2026: '7–8 may 2026', ed2027: 'Por confirmar', asistentes: '~2.500', inversores: 350, precioStartup: 169, precioVC: 600, perfil: 'Startup', enfoque: 'Early/Growth paneuropeo', fuente: 'GloriumTech / FundMyStartup', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_006', nombre: 'Latitude59', ciudad: 'Tallin', pais: 'Estonia', trimestre: 'Q2', ed2026: '21–22 may 2026', ed2027: '19–21 may 2027', asistentes: '3.500', inversores: 800, precioStartup: 289, precioVC: 429, perfil: 'VC', enfoque: 'Alta densidad inversora Báltico y CEE (65–70 países)', fuente: 'Converve / GloriumTech', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_007', nombre: 'South Summit', ciudad: 'Madrid', pais: 'España', trimestre: 'Q2', ed2026: '3–5 jun 2026', ed2027: '2–4 jun 2027', asistentes: '18.000–20.000+', inversores: 2100, precioStartup: 250, precioVC: 750, perfil: 'Startup', enfoque: 'Puente Sur de Europa y LatAm', fuente: 'Converve / FundMyStartup', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_008', nombre: 'SuperVenture Berlin', ciudad: 'Berlín', pais: 'Alemania', trimestre: 'Q2', ed2026: '8–10 jun 2026', ed2027: '8–10 jun 2027', asistentes: 'Solo LPs y GPs', inversores: 500, precioStartup: 0, precioVC: 2400, perfil: 'VC', enfoque: 'Exclusivo LPs (gratis solicitud) y GPs de VC', fuente: 'Converve / Pathfounders', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_009', nombre: 'VivaTech', ciudad: 'París', pais: 'Francia', trimestre: 'Q2', ed2026: '17–20 jun 2026', ed2027: '16–19 jun 2027', asistentes: '180.000–200.000', inversores: 3800, precioStartup: 180, precioVC: 420, perfil: 'Corporate', enfoque: 'Innovación corporativa y escala masiva', fuente: 'Converve / GloriumTech', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_010', nombre: 'sTARTUp Day', ciudad: 'Tartu', pais: 'Estonia', trimestre: 'Q3', ed2026: '—', ed2027: '17–19 ago 2027', asistentes: '2.500', inversores: 200, precioStartup: 127, precioVC: 267, perfil: 'Startup', enfoque: 'Entrada low-cost early-stage', fuente: 'Converve 2026/27', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_011', nombre: 'TechBBQ', ciudad: 'Copenhague', pais: 'Dinamarca', trimestre: 'Q3', ed2026: '—', ed2027: '8–9 sep 2027', asistentes: '10.000+', inversores: 1700, precioStartup: 299, precioVC: 999, perfil: 'VC', enfoque: 'Mercado nórdico y sostenibilidad', fuente: 'Converve 2026/27', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_012', nombre: 'Bits & Pretzels', ciudad: 'Múnich', pais: 'Alemania', trimestre: 'Q3', ed2026: '28–30 sep 2026', ed2027: '27–29 sep 2027', asistentes: '7.500 (limitado)', inversores: 1700, precioStartup: 0, precioVC: 950, perfil: 'Startup', enfoque: 'Acceso inversores DACH (gratis startups elegibles)', fuente: 'Converve / GloriumTech', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_013', nombre: 'Sifted Summit', ciudad: 'Londres', pais: 'Reino Unido', trimestre: 'Q3', ed2026: '30 sep–1 oct 2026', ed2027: 'Sin anunciar', asistentes: 'Comunidad FT/Sifted', inversores: 600, precioStartup: 470, precioVC: 700, perfil: 'Corporate', enfoque: 'Prensa tech y scaleups (£399 + IVA)', fuente: 'Converve / Vestbee', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_014', nombre: 'How to Web', ciudad: 'Bucarest', pais: 'Rumanía', trimestre: 'Q4', ed2026: '—', ed2027: '5–7 oct 2027', asistentes: '3.000+', inversores: 250, precioStartup: 119, precioVC: 479, perfil: 'Startup', enfoque: 'CEE, Sudeste Europa, IA y devtools', fuente: 'Converve 2026/27', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_015', nombre: 'Valencia Digital Summit', ciudad: 'Valencia', pais: 'España', trimestre: 'Q4', ed2026: '21–22 oct 2026', ed2027: 'Por confirmar', asistentes: '12.000+', inversores: 700, precioStartup: 150, precioVC: 450, perfil: 'Startup', enfoque: 'Ecosistema mediterráneo y Deep Tech', fuente: 'FundMyStartup 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Parcial' },
    { id: 'EV_016', nombre: 'Web Summit', ciudad: 'Lisboa', pais: 'Portugal', trimestre: 'Q4', ed2026: '9–12 nov 2026', ed2027: '8–11 nov 2027', asistentes: '~71.386', inversores: 1857, precioStartup: 1595, precioVC: 1595, perfil: 'Corporate', enfoque: 'Alcance masivo, prensa global y branding', fuente: 'Web Summit / Converve', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_017', nombre: 'Slush', ciudad: 'Helsinki', pais: 'Finlandia', trimestre: 'Q4', ed2026: '18–19 nov 2026', ed2027: 'Sin anunciar', asistentes: '12.000–13.000', inversores: 3500, precioStartup: 395, precioVC: 1195, perfil: 'VC', enfoque: 'Máxima densidad de deal flow europeo (1:3,5 ratio)', fuente: 'Converve / Plataforma One', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' }
  ],

  dataSources: [
    { nombre: 'Dealroom.co', cobertura: 'Muy fuerte en Europa (socio oficial EIC y Spanish Tech Ecosystem Report)', profundidad: 'Startups, rondas, inversores, unicornios, ecosistemas por ciudad, API', coste: 'Comercial / API', sesgo: 'Diferencias metodológicas en megarrondas' },
    { nombre: 'EU-Startups (CLUB)', cobertura: 'Paneuropea', profundidad: '30.000 startups, 4.000 inversores, 10.000 artículos, resumen semanal', coste: '114 €/año (Founders) · 147 €/trim (VCs)', sesgo: 'Enfoque editorial; no sustituye registro mercantil' },
    { nombre: 'Crunchbase / PitchBook', cobertura: 'Global (fuerte EE. UU., buena Europa Growth)', profundidad: 'Rondas históricas, inversores, M&A, IPOs', coste: 'Licencia comercial / API', sesgo: 'Menor granularidad en pre-seed EU y subvenciones' },
    { nombre: 'EUACC', cobertura: 'Paneuropea (29 países)', profundidad: '1.631 startups revisadas, proyectos UE, socios de consorcio', coste: 'Registro gratuito', sesgo: 'Sesgado a empresas que buscan consorcios UE' },
    { nombre: 'EU Innovation Platform', cobertura: 'UE y asociados', profundidad: 'Beneficiarios Horizon Europe (ERC, MSCA, EIC, EIT, Interreg)', coste: 'Acceso público CE', sesgo: 'Solo proyectos financiados por la UE' },
    { nombre: 'LobbyFacts / Transparency Reg.', cobertura: 'Instituciones UE', profundidad: 'Acreditaciones, presupuestos y reuniones de asociaciones y VCs', coste: 'Datos abiertos gratuitos', sesgo: 'Solo entidades registradas en Bruselas' },
    { nombre: 'ENISA · Datos Públicos', cobertura: 'Toda España (17 CC. AA.)', profundidad: 'Buscador oficial de empresas emergentes certificadas (Ley 28/2022)', coste: 'Público (sin CSV directo)', sesgo: 'Solo empresas certificadas bajo Ley de Startups' },
    { nombre: 'BORME / CartoCiudad IGN', cobertura: 'Toda España', profundidad: 'Domicilio social mercantil y geocodificación oficial a nivel portal/calle', coste: 'Datos abiertos gratuitos', sesgo: 'El domicilio social puede diferir de la sede operativa' }
  ],

  driveSchema: [
    { tabla: '01_asociaciones_eu', pk: 'ID_ASOC', fk: 'ID_RED_EU', datasetKey: 'coalitions', desc: 'Asociaciones nacionales, regionales y coaliciones paneuropeas.' },
    { tabla: '02_inversores_grupos', pk: 'ID_INV', fk: 'ID_PAIS, ID_PORTFOLIO', datasetKey: 'investors', desc: 'Directorio de 8 categorías: BAN, Micro-VC, VC, CVC, Growth, Debt, Público.' },
    { tabla: '03_benchmarks_rondas', pk: 'ID_BENCH', fk: 'ID_ETAPA', datasetKey: 'roundBenchmarks', desc: 'Medianas Europa vs. EE. UU., dilución, option pool y tiempos de graduación.' },
    { tabla: '04_startups_unicornios', pk: 'ID_STARTUP', fk: 'ID_PAIS, ID_ACEL, ID_UNI', datasetKey: 'startups', desc: 'Startups, scaleups y unicornios representativos por vertical y hub.' },
    { tabla: '05_aceleradoras_incubadoras', pk: 'ID_ACEL', fk: 'ID_PAIS, ID_ASOC', datasetKey: 'accelerators', desc: 'Aceleradoras, campus, venture builders y agencias públicas con condiciones.' },
    { tabla: '06_mapa_espana_geo', pk: 'ID_MAPA', fk: 'ID_CCAA, ID_CAPA', datasetKey: 'mapCompanies', desc: 'Empresas geolocalizadas en las 17 CC. AA. (3 capas + dirección, lat/lng y precisión).' },
    { tabla: '07_eventos_medios', pk: 'ID_EVENTO', fk: 'ID_PAIS', datasetKey: 'events', desc: 'Calendario 2026–2027 con densidad inversora y costes orientativos.' }
  ]
};
