/* ==========================================================================
   Observatorio y Mapa Startup Europeo · fenix.ninja
   Dataset estructurado y verificado (corte diciembre 2026)
   Claves relacionales ID_* + trazabilidad (fuente_dato, fecha_corte, estado_verificacion)
   ========================================================================== */

window.OBSERVATORIO_DATA = {
  meta: {
    version: '2026.12.28',
    fechaCorte: '2026-12-28',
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
        delta: '10.294 empresas tech activas',
        detail: '4.856 startups, 672 scaleups y 4.605 pymes tech · 137.042 empleos y 19.442 M€ impacto.',
        fuente: 'ICEX / El Referente & Scoutyn 2026'
      },
      {
        label: 'Inversión VC España (9M 2026)',
        value: '3.827 M€',
        delta: '+49% YoY · 16 megarrondas (67%)',
        detail: '274 rondas en 9M 2026 (2025 rev.: 3.132 M€ en 376 ops). Atomico prev. 2026: 2.500 M$.',
        fuente: 'Bankinter Q3 2026 / ICEX / Atomico'
      },
      {
        label: 'Unicornios Españoles (2026)',
        value: '15–17',
        delta: '+Multiverse, Xoople, HappyRobot',
        detail: '4º puesto europeo en nuevos fundadores; 17% de fundadoras (brecha de género).',
        fuente: 'Forbes / Atomico / El Referente 2026'
      },
      {
        label: 'Eje Cataluña & Madrid',
        value: '2.632 vs 2.607',
        delta: '~77% del capital nacional',
        detail: 'Madrid capital: 1.801 tech / 833 startups / 140 scaleups; BCN 1.175 M€ (9M 2026).',
        fuente: 'El Referente 2026 / Bankinter Q3'
      },
      {
        label: 'Capital Público & Infraestructura',
        value: '1.285,9 M€',
        delta: 'CDTI Innvierte 736 M€ + SETT + ENISA',
        detail: '170–215 aceleradoras, 33 CEEI (80% supervivencia) y red APTE (189.969 empleos).',
        fuente: 'CDTI / IDR / ANCES / APTE 2026'
      },
      {
        label: 'Spin-offs & Verticales España',
        value: '588 spin-offs',
        delta: 'SaaS 1.387 · eHealth 1.000 · IA 959',
        detail: 'IA crece +210% YoY; Biotecnología (345 M€) y Space & Nav (151 M€) al alza.',
        fuente: 'El Referente 2026 / ICEX'
      }
    ]
  },

  hubsComparison: [
    { name: 'Europa (Total VC 2026 est.)', value: 73620, unit: 'M€', tag: '+62% YoY', note: 'Proyección 81.000 M$ (~73.620 M€)' },
    { name: 'España (VC 9M 2026)', value: 3827, unit: 'M€', tag: '+49% YoY', note: '274 ops · 16 megarrondas = 2.560 M€' },
    { name: 'Múnich (Total startup 2025)', value: 2700, unit: 'M€', tag: '1.600 M€ DeepTech', note: 'Top 3 europeo en Deep Tech' },
    { name: 'Barcelona (VC 9M 2026)', value: 1175, unit: 'M€', tag: '+14% YoY', note: '2.632 empresas tech en Cataluña' },
    { name: 'Madrid (VC 2025)', value: 865, unit: 'M€', tag: 'Líder H1 2026', note: '2.607 empresas tech en Madrid' },
    { name: 'Valencia Hub (2025)', value: 262, unit: 'M€', tag: '25 rondas', note: '3er polo nacional (559 startups)' }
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
    { id: 'ST_016', nombre: 'Calcore', pais: 'Francia', ciudad: 'París', vertical: 'Computación IA', estado: 'Seed', valoracion: '31 M€ Seed (dic 2026)', lider: 'CEO Lacaille', fuente: 'EU-Startups dic 2026', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'ST_017', nombre: 'Multiverse Computing', pais: 'España', ciudad: 'Donostia / San Sebastián', vertical: 'Deep Tech', estado: 'Unicornio', valoracion: 'Ronda 500 M€ (jul 2026 · SETT)', lider: 'Enrique Lizaso / Román Orús', fuente: 'Forbes / Bankinter Q3 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'ST_018', nombre: 'Xoople', pais: 'España', ciudad: 'Madrid', vertical: 'Deep Tech', estado: 'Unicornio', valoracion: '130 M$ Serie B (~115 M€ H1 2026)', lider: 'Red Endeavor', fuente: 'Forbes / Atomico 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'ST_019', nombre: 'HappyRobot', pais: 'España / EE. UU.', ciudad: 'Madrid / SF', vertical: 'IA Generativa', estado: 'Unicornio', valoracion: '1.200 M$ (150 M$ Serie C · 2026)', lider: 'Pablo Palafox / Javier Palafox / Luis del Pozo', fuente: 'Forbes / Atomico / Bankinter Q3', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'ST_020', nombre: 'vLex', pais: 'España', ciudad: 'Barcelona', vertical: 'IA Generativa', estado: 'Unicornio (Exit)', valoracion: 'Adquirida por Clio · 1.000 M$ (848 M€)', lider: 'Lluís Faus / Ángel Faus', fuente: 'Atomico / Keiretsu Forum', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'ST_021', nombre: 'Recover', pais: 'España', ciudad: 'Banyeres de Mariola', vertical: 'Deep Tech', estado: 'Unicornio', valoracion: '1.100 M$ (100 M$ jun 2022)', lider: 'Alfredo Ferre', fuente: 'CB Insights / Censo ES 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'ST_022', nombre: 'Arca (arca.bot)', pais: 'España', ciudad: 'Barcelona', vertical: 'Deep Tech', estado: 'Activa', valoracion: 'Taquillas robóticas inteligentes última milla', lider: 'Tom Selva / Zi Makki', fuente: 'arca.bot / Diario del Puerto', fecha_corte: '2026-12-27', estado_verificacion: 'Verificado' },
    { id: 'ST_023', nombre: 'Funos', pais: 'España', ciudad: 'Barcelona', vertical: 'FinTech', estado: 'Activa', valoracion: 'InsurTech & comparador servicios funerarios (2021)', lider: 'Marc Vallhonesta', fuente: 'funos.es / Aviso Legal', fecha_corte: '2026-12-27', estado_verificacion: 'Verificado' },
    { id: 'ST_024', nombre: 'Virtual Mike', pais: 'España', ciudad: 'Gandesa (Tarragona)', vertical: 'IA Generativa', estado: 'Activa', valoracion: 'LegalTech & PropTech · Due diligence IA inmobiliaria', lider: 'Laura Viloria', fuente: 'virtualmike.ai / Términos', fecha_corte: '2026-12-27', estado_verificacion: 'Verificado' },
    { id: 'ST_025', nombre: 'YoSeYomo', pais: 'España', ciudad: 'Valencia', vertical: 'Deep Tech', estado: 'Activa (Bootstrapped)', valoracion: 'Red Dot Award · Hardware titanio + Inheritans', lider: 'Iñaki Zubeldia / Álvaro Campos', fuente: 'Valencia Plaza / El País / El Referente', fecha_corte: '2026-12-27', estado_verificacion: 'Verificado' },
    { id: 'ST_026', nombre: 'Lizcore', pais: 'España', ciudad: 'Sant Pere de Vilamajor (BCN)', vertical: 'Deep Tech', estado: 'Activa', valoracion: 'SportsTech & IoT escalada indoor', lider: 'Edgar Casanovas / Marçal Juan', fuente: 'web.lizcore.com / La Vanguardia', fecha_corte: '2026-12-27', estado_verificacion: 'Verificado' },
    { id: 'ST_027', nombre: 'Wuanap', pais: 'España', ciudad: 'Madrid', vertical: 'MedTech & Bio', estado: 'Activa', valoracion: 'Collar salvavidas inteligente anti-ahogamiento', lider: 'Ignacio Cuesta Zavala', fuente: 'El Referente / Emprendedores', fecha_corte: '2026-12-28', estado_verificacion: 'Verificado' },
    { id: 'ST_028', nombre: 'Kōdo Factory', pais: 'España', ciudad: 'Alicante', vertical: 'IA Generativa', estado: 'Activa', valoracion: 'Agentes de IA autónomos y software a medida', lider: 'Joaquín Pedreño Lloret', fuente: 'kodofactory.es / Economía 3', fecha_corte: '2026-12-28', estado_verificacion: 'Verificado' },
    { id: 'ST_029', nombre: 'Tort', pais: 'España', ciudad: 'Barcelona', vertical: 'FoodTech & Consumo', estado: 'Activa', valoracion: 'Fast casual tortilla de patatas & Tortiburger (C/ d\'Amigó 33)', lider: 'Pol González Ogazón', fuente: 'prefierotort.com / CETT-UB', fecha_corte: '2026-12-28', estado_verificacion: 'Verificado' }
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
    { id: 'INV_014', nombre: 'Plural / Amadeus / Revaia / firstminute / Prosus', tipo: 'VC / Growth', sede: 'Paneuropeo', etapas: ['seed', 'serieA', 'serieB', 'growth'], verticales: ['Deep Tech', 'IA', 'DefenseTech', 'SaaS B2B'], ticket: 'Coalición inversora EU-INC & Startups for Europe', contacto: 'EU-INC Supporters', url: 'https://www.eu-inc.org/supporters', lideres: 'Taavet Hinrikus · Hermann Hauser · Elina Berrebi · Brent Hoberman', fuente: 'Startups for Europe / EU-INC', fecha_corte: '2026-12-15', estado_verificacion: 'Verificado' },
    { id: 'INV_015', nombre: 'CDTI Innvierte', tipo: 'Público', sede: 'Madrid (Toda España)', etapas: ['seed', 'serieA', 'serieB'], verticales: ['Deep Tech', 'IA', 'Biotech', 'Climate Tech'], ticket: '4.768,3 M€ acum. (736 M€ en 2026 a ago.)', contacto: 'Web oficial CDTI', url: 'https://www.cdti.es/', lideres: 'Programa público de coinversión VC y empresas', fuente: 'CDTI Innovación 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'INV_016', nombre: 'SETT / Fondo Soberano "España Crece"', tipo: 'Público', sede: 'Madrid (Toda España)', etapas: ['serieA', 'serieB', 'growth'], verticales: ['Deep Tech', 'IA', 'Semiconductores', 'Espacio'], ticket: 'Coinversión estratégica (p. ej. Multiverse Computing)', contacto: 'ICO / COFIDES / ENISA / SETT', url: 'https://www.cdti.es/', lideres: 'Arquitectura pública inter-agencias', fuente: 'Forbes / elEconomista 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'INV_017', nombre: 'Asabys Partners', tipo: 'VC / Growth', sede: 'Barcelona (España y UE)', etapas: ['seed', 'serieA', 'serieB'], verticales: ['Biotech', 'MedTech', 'Salud Digital'], ticket: 'Inversor nacional más activo H1 2026', contacto: 'Web oficial', url: 'https://asabys.com/', lideres: 'Josep Ll. Sanfeliu / Clara Campàs', fuente: 'Bankinter H1 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'INV_018', nombre: 'Archipélago Next', tipo: 'VC / Growth', sede: 'Canarias / Madrid (España)', etapas: ['preseed', 'seed', 'serieA'], verticales: ['SaaS B2B', 'IA', 'Climate Tech', 'Turismo'], ticket: 'Entre los VCs nacionales más activos H1 2026', contacto: 'Web oficial', url: 'https://archipelagonext.com/', lideres: 'Fondo corporativo multi-inversor', fuente: 'Bankinter H1 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'INV_019', nombre: 'Kibo Ventures', tipo: 'VC / Growth', sede: 'Madrid / Barcelona', etapas: ['seed', 'serieA', 'serieB'], verticales: ['IA', 'Deep Tech', 'Ciberseguridad', 'Robótica'], ticket: 'Early y Series A/B (Theker, NeuralTrust, Carto)', contacto: 'Web oficial', url: 'https://kiboventures.com/', lideres: 'Aquilino Peña / Javier Torremocha', fuente: 'ICEX / Dealroom 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'INV_020', nombre: 'SpainCap (200+ gestoras PE/VC)', tipo: 'VC / Growth', sede: 'Madrid (Toda España)', etapas: ['serieA', 'serieB', 'growth'], verticales: ['Generalista', 'SaaS B2B', 'Industria'], ticket: '4.183 M€ fundraising 2025 · 51.004 M€ cartera', contacto: 'Web oficial SpainCap', url: 'https://www.spaincap.org/', lideres: 'Asociación española de Capital Privado y VC', fuente: 'SpainCap 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' }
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
    { id: 'AC_012', nombre: 'Barcelona Activa', tipo: 'Público ES', pais: 'España', ciudad: 'Barcelona', cheque: 'Infraestructura y soporte', equity: '0%', postMoney: 'N/A', duracion: 'Continuo', enfoque: 'Agencia municipal, incubación pública, internacionalización y presencia en 4YFN', fuente: 'Barcelona Activa 2026', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'AC_013', nombre: 'BFAero (Business Factory Aero)', tipo: 'Aceleradora ES', pais: 'España', ciudad: 'Lugo (Galicia)', cheque: 'Hasta 40K–280K € subvención', equity: '0% (fondo público-privado)', postMoney: 'N/A', duracion: 'Incubación / Aceleración', enfoque: 'Aeroespacial y drones (Kreios Space, FuVeX, AGUIA)', fuente: 'Mentornity / BFAero', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_014', nombre: 'BerriUp', tipo: 'Aceleradora ES', pais: 'España', ciudad: 'San Sebastián', cheque: 'Capital semilla privado', equity: 'Según cohorte', postMoney: 'Early-stage', duracion: 'Programa intensivo', enfoque: 'Aceleradora privada referente en País Vasco (industria y B2B)', fuente: 'Mentornity / El Español', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_015', nombre: 'BAT (B Acceleration Tower)', tipo: 'Campus', pais: 'España', ciudad: 'Bilbao', cheque: 'Hub + coinversión', equity: '0% (membresía)', postMoney: 'N/A', duracion: 'Continuo', enfoque: 'Torre internacional de emprendimiento en Bizkaia (conectada a BIND)', fuente: 'El Español 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_016', nombre: 'BIC Euronova', tipo: 'Público ES', pais: 'España', ciudad: 'Málaga', cheque: 'Incubación + soft-landing', equity: '0%', postMoney: 'N/A', duracion: 'Continuo', enfoque: 'Reconocido mejor hub emprendimiento ES 2026 (35º aniversario · red ANCES)', fuente: 'ANCES / Andalucía Económica 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_017', nombre: 'Mind the Gap (Fundación Botín)', tipo: 'Aceleradora ES', pais: 'España', ciudad: 'Madrid / Santander', cheque: 'Transferencia científica', equity: 'Según spin-off', postMoney: 'Pre-seed Biotech', duracion: 'Acompañamiento', enfoque: 'Impulso a spin-offs científicas en salud y biomedicina', fuente: 'APTE / Fundación Botín', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_018', nombre: 'ACTÚAUPM & C3N-IA (UC3M)', tipo: 'Público ES', pais: 'España', ciudad: 'Madrid / Leganés', cheque: 'Incubación universitaria', equity: '0%', postMoney: 'N/A', duracion: 'Anual', enfoque: 'Motor académico Deep Tech e IA en Madrid (parte de las 23 universitarias ES)', fuente: 'Mentornity / Emprendedores 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_019', nombre: 'Red ANCES (33 CEEI)', tipo: 'Público ES', pais: 'España', ciudad: '33 nodos (17 CC. AA.)', cheque: 'Soporte + Viveros', equity: '0%', postMoney: 'N/A', duracion: 'Continuo', enfoque: '1.723 empresas alojadas y 80% de supervivencia (CEEI Valencia, Murcia, Navarra, Asturias…)', fuente: 'ANCES / Funcas 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_020', nombre: 'Red APTE (Parques Tecnológicos)', tipo: 'Campus', pais: 'España', ciudad: '39+ parques (13+ CC. AA.)', cheque: 'Infraestructura I+D', equity: '0%', postMoney: 'N/A', duracion: 'Continuo', enfoque: '6.282 entidades · 189.969 profesionales (2025) · selección APTE Top 100 Startups', fuente: 'APTE 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_021', nombre: 'BFA (Business Factory Auto)', tipo: 'Aceleradora ES', pais: 'España', ciudad: 'Vigo (Galicia)', cheque: 'Subvención + préstamo', equity: '0% (público-privada)', postMoney: 'N/A', duracion: 'Por fases', enfoque: 'Automoción y movilidad inteligente (junto a High Tech Auto)', fuente: 'Censo ES 2026 / Galicia', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'AC_022', nombre: 'BFFood (Business Factory Food)', tipo: 'Aceleradora ES', pais: 'España', ciudad: 'Santiago de Compostela', cheque: 'Subvención + mentoría', equity: '0% (Xunta / Clusaga)', postMoney: 'N/A', duracion: 'Incubación / Consolidación', enfoque: 'FoodTech y cadena agroalimentaria en Galicia (FEUGA)', fuente: 'Censo ES 2026 / Clusaga', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' }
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
    { id: 'EV_017', nombre: 'Slush', ciudad: 'Helsinki', pais: 'Finlandia', trimestre: 'Q4', ed2026: '18–19 nov 2026', ed2027: 'Sin anunciar', asistentes: '12.000–13.000', inversores: 3500, precioStartup: 395, precioVC: 1195, perfil: 'VC', enfoque: 'Máxima densidad de deal flow europeo (1:3,5 ratio)', fuente: 'Converve / Plataforma One', fecha_corte: '2026-12-01', estado_verificacion: 'Verificado' },
    { id: 'EV_018', nombre: 'Science for Industry (S4I)', ciudad: 'Madrid', pais: 'España', trimestre: 'Q1', ed2026: '28 ene 2026', ed2027: 'Ene 2027', asistentes: 'Deep Tech & Ciencia', inversores: 200, precioStartup: 0, precioVC: 250, perfil: 'Startup', enfoque: 'Transferencia científica y spin-offs universitarias', fuente: 'Plataforma ONE 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_019', nombre: 'Foro Transfiere', ciudad: 'Málaga', pais: 'España', trimestre: 'Q1', ed2026: '22 feb 2026', ed2027: 'Feb 2027', asistentes: 'I+D+i nacional', inversores: 180, precioStartup: 0, precioVC: 300, perfil: 'Startup', enfoque: 'Transferencia tecnológica + Open Call Deep Tech', fuente: 'Plataforma ONE / El Referente', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_020', nombre: 'B-Venture', ciudad: 'Bilbao', pais: 'España', trimestre: 'Q2', ed2026: '21–22 abr 2026', ed2027: 'Abr 2027', asistentes: '>1.000 (Euskalduna)', inversores: 220, precioStartup: 120, precioVC: 350, perfil: 'Startup', enfoque: 'Inversión y corporaciones industriales del Norte', fuente: 'Moloon / Plataforma ONE', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_021', nombre: 'The Way Startup Summit', ciudad: 'Vigo', pais: 'España', trimestre: 'Q2', ed2026: '6 may 2026', ed2027: 'May 2027', asistentes: 'Noroeste peninsular', inversores: 150, precioStartup: 90, precioVC: 250, perfil: 'Startup', enfoque: 'Encuentro referente de startups e inversión en Galicia', fuente: 'El Referente 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_022', nombre: 'DES · Digital Enterprise Show', ciudad: 'Málaga', pais: 'España', trimestre: 'Q2', ed2026: '9–11 jun 2026', ed2027: 'Jun 2027', asistentes: '17.733', inversores: 400, precioStartup: 190, precioVC: 550, perfil: 'Corporate', enfoque: 'IA, cloud, ciberseguridad y B2B corporativo', fuente: 'Moloon 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_023', nombre: 'Alhambra Venture', ciudad: 'Granada', pais: 'España', trimestre: 'Q3', ed2026: '8–10 jul 2026', ed2027: 'Jul 2027', asistentes: 'Sur peninsular', inversores: 250, precioStartup: 100, precioVC: 300, perfil: 'Startup', enfoque: 'Inversión, financiación y crecimiento en Andalucía', fuente: 'Moloon 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_024', nombre: 'Startup OLÉ Salamanca', ciudad: 'Salamanca', pais: 'España', trimestre: 'Q4', ed2026: '13–15 oct 2026', ed2027: 'Oct 2027', asistentes: '>5.000 (40+ países)', inversores: 350, precioStartup: 0, precioVC: 350, perfil: 'Startup', enfoque: 'Early-stage, universidades e inversores internacionales', fuente: 'Moloon / Startup OLÉ', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_025', nombre: 'BizBarcelona', ciudad: 'Barcelona', pais: 'España', trimestre: 'Q4', ed2026: '21–22 oct 2026', ed2027: 'Oct 2027', asistentes: 'Fira Montjuïc', inversores: 150, precioStartup: 0, precioVC: 200, perfil: 'Startup', enfoque: 'Creación de empresas, financiación y pymes tech', fuente: 'Moloon 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_026', nombre: 'Madrid Tech Show (eShow)', ciudad: 'Madrid', pais: 'España', trimestre: 'Q4', ed2026: '4–5 nov 2026', ed2027: 'Nov 2027', asistentes: 'IFEMA Madrid', inversores: 200, precioStartup: 0, precioVC: 350, perfil: 'Corporate', enfoque: 'Cloud, IA, ciberseguridad, e-commerce y SaaS', fuente: 'Moloon 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_027', nombre: 'Gala Top 101 Spain Up Nation', ciudad: 'Logroño', pais: 'España', trimestre: 'Q4', ed2026: '18–19 nov 2026', ed2027: 'Extremadura 2027', asistentes: '17 CC. AA. (ENISA/ADR)', inversores: 150, precioStartup: 0, precioVC: 0, perfil: 'Startup', enfoque: 'Premios nacionales a las 101 empresas emergentes más innovadoras', fuente: 'ENISA / Europa Press 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_028', nombre: 'Al Andalus Innovation Venture', ciudad: 'Sevilla', pais: 'España', trimestre: 'Q3', ed2026: 'Sep 2026', ed2027: 'Por confirmar', asistentes: 'Scaleups & VCs', inversores: 200, precioStartup: 120, precioVC: 300, perfil: 'VC', enfoque: 'Foro de inversión de referencia en Sevilla y Sur de Europa', fuente: 'El Referente / Sevilla', fecha_corte: '2026-12-22', estado_verificacion: 'Parcial' },
    { id: 'EV_029', nombre: 'Forinvest', ciudad: 'Valencia', pais: 'España', trimestre: 'Q1', ed2026: 'Mar 2026', ed2027: 'Mar 2027', asistentes: 'Finanzas & VC', inversores: 160, precioStartup: 0, precioVC: 180, perfil: 'VC', enfoque: 'Foro de finanzas, insurtech e inversión en Valencia', fuente: 'Plataforma ONE 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_030', nombre: 'ScaleupsB2Bday', ciudad: 'Madrid', pais: 'España', trimestre: 'Q1', ed2026: '11 mar 2026', ed2027: 'Mar 2027', asistentes: 'Corporate & Scaleups', inversores: 100, precioStartup: 0, precioVC: 200, perfil: 'Corporate', enfoque: 'Escalado B2B (Fundación Empresa y Sociedad)', fuente: 'Plataforma ONE 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_031', nombre: 'Energy Tech Summit', ciudad: 'Bilbao', pais: 'España', trimestre: 'Q2', ed2026: '15–16 abr 2026', ed2027: 'Abr 2027', asistentes: '7ª ed. ClimateTech', inversores: 280, precioStartup: 190, precioVC: 550, perfil: 'VC', enfoque: 'Energía limpia, baterías y transición energética', fuente: 'Censo ES 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_032', nombre: 'Food 4 Future / ExpoFoodTech', ciudad: 'Bilbao', pais: 'España', trimestre: 'Q2', ed2026: '28 may 2026', ed2027: 'May 2027', asistentes: 'FoodTech B2B', inversores: 140, precioStartup: 120, precioVC: 300, perfil: 'Corporate', enfoque: 'Innovación alimentaria y automatización agroindustrial', fuente: 'Plataforma ONE 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_033', nombre: 'Net Zero Tech', ciudad: 'Barcelona', pais: 'España', trimestre: 'Q2', ed2026: '3–4 jun 2026', ed2027: 'Jun 2027', asistentes: 'Descarbonización', inversores: 120, precioStartup: 0, precioVC: 250, perfil: 'Corporate', enfoque: 'Tecnologías de descarbonización industrial y energía', fuente: 'Censo ES 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_034', nombre: 'OpenExpo Europe', ciudad: 'Madrid', pais: 'España', trimestre: 'Q3', ed2026: '22–24 sep 2026', ed2027: 'Sep 2027', asistentes: 'La Nave Madrid', inversores: 100, precioStartup: 0, precioVC: 180, perfil: 'Startup', enfoque: 'Open tech, IA y tecnologías inmersivas', fuente: 'Moloon 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_035', nombre: 'Startup OLÉ Marbella', ciudad: 'Marbella', pais: 'España', trimestre: 'Q2', ed2026: '17 jun 2026', ed2027: 'Jun 2027', asistentes: 'Costa del Sol', inversores: 150, precioStartup: 0, precioVC: 250, perfil: 'Startup', enfoque: 'Conexión regional e internacional en Andalucía', fuente: 'Plataforma ONE 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_036', nombre: 'ConexiONEs Ceuta / Tech Summit', ciudad: 'Ceuta', pais: 'España', trimestre: 'Q1', ed2026: '25 mar / 15 abr 2026', ed2027: '2027', asistentes: 'Ciudad Autónoma', inversores: 60, precioStartup: 0, precioVC: 0, perfil: 'Startup', enfoque: 'Dinamización del ecosistema startup y digital en Ceuta', fuente: 'Plataforma ONE 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' },
    { id: 'EV_037', nombre: 'ConexiONEs Pamplona', ciudad: 'Pamplona', pais: 'España', trimestre: 'Q2', ed2026: '28 may 2026', ed2027: '2027', asistentes: 'Navarra / RETECH', inversores: 80, precioStartup: 0, precioVC: 0, perfil: 'Startup', enfoque: 'Encuentro institucional y transferencia regional', fuente: 'Plataforma ONE 2026', fecha_corte: '2026-12-22', estado_verificacion: 'Verificado' }
  ],

  dataSources: [
    { nombre: 'Dealroom.co', cobertura: 'Muy fuerte en Europa (socio oficial EIC y Spanish Tech Ecosystem Report)', profundidad: 'Startups, rondas, inversores, unicornios, ecosistemas por ciudad, API', coste: 'Comercial / API', sesgo: 'Diferencias metodológicas en megarrondas' },
    { nombre: 'El Referente / Scoutyn (2026)', cobertura: 'Toda España (10.294 empresas tech)', profundidad: 'Startups, scaleups, pymes tech, spin-offs, género y Registro Mercantil', coste: 'Informe + plataforma suscripción', sesgo: 'Base más granular en España por municipio' },
    { nombre: 'Fundación Innovación Bankinter', cobertura: 'España (serie trimestral 2023–Q3 2026)', profundidad: 'Rondas, megarrondas ≥50 M€, fases y origen del inversor (local/mixto/extranjero)', coste: 'Informes abiertos trimestrales', sesgo: 'Menor cobertura en micro-rondas no declaradas' },
    { nombre: 'EU-Startups (CLUB)', cobertura: 'Paneuropea', profundidad: '30.000 startups, 4.000 inversores, 10.000 artículos, resumen semanal', coste: '114 €/año (Founders) · 147 €/trim (VCs)', sesgo: 'Enfoque editorial; no sustituye registro mercantil' },
    { nombre: 'Crunchbase / PitchBook', cobertura: 'Global (fuerte EE. UU., buena Europa Growth)', profundidad: 'Rondas históricas, inversores, M&A, IPOs', coste: 'Licencia comercial / API', sesgo: 'Menor granularidad en pre-seed EU y subvenciones' },
    { nombre: 'APTE / ANCES (CEEI)', cobertura: 'España (39+ parques · 33 CEEI)', profundidad: 'Parques tecnológicos (189.969 empleos), Top 100 Startups y viveros', coste: 'Directorios públicos', sesgo: 'Cubre solo empresas alojadas o vinculadas a parques/CEEI' },
    { nombre: 'EUACC / EU Innovation Platform', cobertura: 'Paneuropea (29 países UE+)', profundidad: '1.631 startups EUACC y beneficiarios Horizon Europe / EIC', coste: 'Acceso público CE', sesgo: 'Solo proyectos o consorcios financiados por la UE' },
    { nombre: 'ENISA / CDTI Innvierte / SETT', cobertura: 'Toda España (17 CC. AA.)', profundidad: 'Empresas emergentes (Ley 28/2022), préstamos participativos y coinversión pública', coste: 'Datos públicos (sin CSV único)', sesgo: 'Solo empresas certificadas o financiadas por agencias públicas' },
    { nombre: 'BORME / CartoCiudad IGN', cobertura: 'Toda España', profundidad: 'Domicilio social mercantil y geocodificación oficial a nivel portal/calle', coste: 'Datos abiertos gratuitos', sesgo: 'El domicilio social puede diferir de la sede operativa' }
  ],

  driveSchema: [
    { tabla: '01_asociaciones_eu', pk: 'ID_ASOC', fk: 'ID_RED_EU', datasetKey: 'coalitions', desc: 'Asociaciones nacionales, regionales y coaliciones paneuropeas.' },
    { tabla: '02_inversores_grupos', pk: 'ID_INV', fk: 'ID_PAIS, ID_PORTFOLIO', datasetKey: 'investors', desc: 'Directorio de 8 categorías: BAN, Micro-VC, VC, CVC, Growth, Debt, Público.' },
    { tabla: '03_benchmarks_rondas', pk: 'ID_BENCH', fk: 'ID_ETAPA', datasetKey: 'roundBenchmarks', desc: 'Medianas Europa vs. EE. UU., dilución, option pool y tiempos de graduación.' },
    { tabla: '04_startups_unicornios', pk: 'ID_STARTUP', fk: 'ID_PAIS, ID_ACEL, ID_UNI', datasetKey: 'startups', desc: 'Startups, scaleups y unicornios representativos por vertical y hub.' },
    { tabla: '05_aceleradoras_incubadoras', pk: 'ID_ACEL', fk: 'ID_PAIS, ID_ASOC', datasetKey: 'accelerators', desc: 'Aceleradoras, campus, venture builders y agencias públicas con condiciones.' },
    { tabla: '06_mapa_espana_geo', pk: 'ID_MAPA', fk: 'ID_CCAA, ID_CAPA', datasetKey: 'mapCompanies', desc: '2.109 empresas geolocalizadas en 17 CC. AA. + Ceuta/Melilla (incl. 1.453 de Lanzadera, 268 de BIND SPRI y 221 de Conector).' },
    { tabla: '07_eventos_medios', pk: 'ID_EVENTO', fk: 'ID_PAIS', datasetKey: 'events', desc: 'Calendario 2026–2027 con densidad inversora y costes orientativos.' },
    { tabla: '08_resumen_ccaa', pk: 'ID_CCAA', fk: 'ID_PAIS', datasetKey: 'ccaaSummary', desc: 'Resumen territorial agregado de las 17 CC. AA. + Ceuta y Melilla (startups, empleo, inversión).' },
    { tabla: '09_perfiles_unicornio', pk: 'ID_PERFIL', fk: 'ID_CCAA, ID_CATEGORIA', datasetKey: 'perfilesUnicornio', desc: 'Mapa y directorio de emprendedores con particularidades, categorías, zona, modalidad y contacto directo.' }
  ],
  perfilesUnicornioCategories: [
    'Reinvención & Mentoría',
    'Impacto Social & Accesibilidad',
    'Rural & Territorio',
    'Silver / Senior (+50)',
    'Solopreneurs & Bootstrapped',
    'Divulgación & Comunidad',
    'Hardware, Robótica & IoT',
    'IA, LegalTech & SaaS'
  ],
  perfilesUnicornio: [
    {
      id: 'PU_001',
      nombre: 'Pol Revuelta',
      categoria: 'Reinvención & Mentoría',
      especialidad: 'Ingeniero industrial reinventado · Acceso al Mercado Laboral Oculto',
      particularidad: 'Tras más de 15 años liderando equipos internacionales en multinacionales y una crisis vital, se reinventó como emprendedor, coach co-activo y mentor de carrera para directivos y mandos intermedios (Encuentra Tu Empleo).',
      municipio: "Castell d'Aro",
      provincia: 'Girona',
      ccaa: 'Cataluña',
      direccion: "Passeig Castell i Mar, 22, 17249 Castell d'Aro, Girona",
      lat: 41.815785,
      lng: 3.035005,
      modalidad: 'Online / Híbrido',
      disponibilidad: 'Mentoría · Talleres · Sesiones de claridad',
      web: 'https://www.polrevuelta.com/',
      email: 'contacto@polrevuelta.com',
      linkedin: 'https://www.linkedin.com/in/polrevuelta/',
      youtube: 'https://www.youtube.com/@polrevuelta',
      tags: ['mercado laboral oculto', 'coaching ejecutivo', 'reinvención', 'directivos', 'ingeniero'],
      fuente: 'polrevuelta.com / Aviso Legal / La Vanguardia',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    },
    {
      id: 'PU_002',
      nombre: 'Tom Selva & Zi Makki · Arca (arca.bot)',
      categoria: 'Hardware, Robótica & IoT',
      especialidad: 'Cofundadores de Arca (Wildflower Tech) · Robótica urbana y taquillas inteligentes',
      particularidad: 'Tom Selva (CEO, emprendedor serial en PropTech y logística tras Smart Point/Mayordomo) y Zi Makki (CTO, arquitecto de sistemas y fundador de Elixir Barcelona) impulsan la primera red de taquillas robóticas urbanas para eliminar entregas fallidas y emisiones en última milla.',
      municipio: 'Barcelona',
      provincia: 'Barcelona',
      ccaa: 'Cataluña',
      direccion: 'Barcelona',
      lat: 41.380876,
      lng: 2.18482,
      modalidad: 'Presencial',
      disponibilidad: 'Despliegue comercial · Alianzas comercio local y carriers',
      web: 'https://arca.bot/',
      email: 'info@arca.bot',
      linkedin: 'https://www.linkedin.com/company/wildflower-tech/',
      youtube: '',
      tags: ['robótica', 'última milla', 'smart lockers', 'logística sostenible', 'cofundadores'],
      fuente: 'arca.bot / wildflower.es / La Vanguardia',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    },
    {
      id: 'PU_003',
      nombre: 'Marc Vallhonesta · Funos',
      categoria: 'Impacto Social & Accesibilidad',
      especialidad: 'Fundador y CEO de Funos · Transparencia y comparador de servicios funerarios',
      particularidad: 'Tras cerrar su anterior marketplace de fiestas privadas durante la pandemia de COVID-19, pivotó en 2021 hacia un sector opaco creando el primer comparador digital de funerarias en España (Alfa Lab Ventures, S.L.), logrando ahorros medios de ~50% para familias en duelo.',
      municipio: 'Barcelona',
      provincia: 'Barcelona',
      ccaa: 'Cataluña',
      direccion: 'Carrer de Teodora Lamadrid, 18, 08022 Barcelona',
      lat: 41.406481,
      lng: 2.137242,
      modalidad: 'Online / Híbrido',
      disponibilidad: 'Comparador 24/7 · Asesoramiento funerario y seguros decesos',
      web: 'https://funos.es/',
      email: 'hola@funos.es',
      linkedin: 'https://www.linkedin.com/company/funos/',
      youtube: 'https://www.youtube.com/channel/UCc47fnM9Tihc05hNlR1fVGw',
      tags: ['insurtech', 'comparador', 'transparencia', 'pivote covid', 'barcelona'],
      fuente: 'funos.es / Aviso Legal / El País',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    },
    {
      id: 'PU_004',
      nombre: 'Laura Viloria · Virtual Mike',
      categoria: 'IA, LegalTech & SaaS',
      especialidad: 'CEO y Cofundadora de Virtual Mike · Due diligence inmobiliaria con IA',
      particularidad: 'Abogada inmobiliaria con >25 años de trayectoria en despachos, notarías y dirección jurídica (licenciada por la URV en Tarragona), lidera VIRTUAL MIKE, S.L. (sede registral en Gandesa y operativa en Barcelona/Madrid) automatizando informes registrales, fiscales y urbanísticos desde referencia catastral.',
      municipio: 'Gandesa',
      provincia: 'Tarragona',
      ccaa: 'Cataluña',
      direccion: 'Calle Major, 12, 43780 Gandesa, Tarragona',
      lat: 41.052041,
      lng: 0.438896,
      modalidad: 'Online / Híbrido',
      disponibilidad: 'Informes due diligence 24h · Copiloto legal inmobiliario B2B/B2C',
      web: 'https://virtualmike.ai/',
      email: 'hello@virtualmike.ai',
      linkedin: 'https://www.linkedin.com/in/laura-viloria/',
      youtube: '',
      tags: ['legaltech', 'proptech', 'inteligencia artificial', 'due diligence', 'gandesa'],
      fuente: 'virtualmike.ai / Términos y Privacidad / Conector',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    },
    {
      id: 'PU_005',
      nombre: 'Iñaki Zubeldia & Álvaro Campos · YoSeYomo',
      categoria: 'Solopreneurs & Bootstrapped',
      especialidad: 'Cofundadores de YoSeYomo · Autocustodia física en titanio y legado digital',
      particularidad: 'Iñaki Zubeldia (CEO) y Álvaro Campos (COO) fundaron YoSeYomo en 2024 en Valencia de forma bootstrapped, diseñando discos encriptados en titanio aeroespacial Grado 5 e Inheritans; ganadores del Red Dot Design Award 2025, primer galardón internacional de diseño industrial en ciberseguridad cripto.',
      municipio: 'Valencia',
      provincia: 'Valencia',
      ccaa: 'Comunitat Valenciana',
      direccion: 'Avenida del Puerto, 49, 46021 Valencia',
      lat: 39.466762,
      lng: -0.355013,
      modalidad: 'Online / Híbrido',
      disponibilidad: 'E-commerce global · Consultoría autocustodia y herencia cripto',
      web: 'https://www.yoseyomo.com/',
      email: 'support@yoseyomo.com',
      linkedin: 'https://www.linkedin.com/company/yoseyomo/',
      youtube: 'https://www.youtube.com/@yoseyomo',
      tags: ['bootstrapped', 'red dot award', 'ciberseguridad', 'titanio', 'web3', 'cofundadores'],
      fuente: 'yoseyomo.com / Aviso Legal / Valencia Plaza',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    },
    {
      id: 'PU_006',
      nombre: 'Edgar Casanovas & Marçal Juan · Lizcore',
      categoria: 'Hardware, Robótica & IoT',
      especialidad: 'Cofundadores de Lizcore · SportsTech, IoT e IA de seguridad en escalada indoor',
      particularidad: 'Edgar Casanovas (CEO, ex escalador profesional con 21 años en el sector) y Marçal Juan Llaó (CTO, ex ingeniero en Amazon) desarrollan desde Sant Pere de Vilamajor hardware IoT (compatible con Garmin) y sistemas de visión artificial para gamificar y automatizar la seguridad en rocódromos.',
      municipio: 'Sant Pere de Vilamajor',
      provincia: 'Barcelona',
      ccaa: 'Cataluña',
      direccion: 'Carrer Figuera, 16, 08458 Sant Pere de Vilamajor, Barcelona',
      lat: 41.684173,
      lng: 2.404522,
      modalidad: 'Online / Híbrido',
      disponibilidad: 'Instalación en rocódromos · App escaladores y route setters',
      web: 'https://web.lizcore.com/es/',
      email: 'hello@lizcore.com',
      linkedin: 'https://www.linkedin.com/company/lizcore-climb/',
      youtube: 'https://www.youtube.com/@lizcore_system',
      tags: ['sportstech', 'iot', 'escalada', 'visión artificial', 'cofundadores'],
      fuente: 'web.lizcore.com / Privacidad / La Vanguardia',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    },
    {
      id: 'PU_007',
      nombre: 'Ignacio Cuesta Zavala · Wuanap',
      categoria: 'Impacto Social & Accesibilidad',
      especialidad: 'Fundador e inventor de Wuanap · Collar salvavidas inteligente anti-ahogamiento',
      particularidad: 'Tras sobrevivir a un grave incidente de casi ahogamiento practicando surf, creó y patentó internacionalmente el SmartLifeCollar (Collar4Life, S.L.): un collar wearable con sensores y algoritmo propio que se infla en milisegundos ante inconsciencia, inmovilidad, pánico o apnea límite.',
      municipio: 'Madrid',
      provincia: 'Madrid',
      ccaa: 'Comunidad de Madrid',
      direccion: 'Calle del Aviador Zorita, 48, 28020 Madrid',
      lat: 40.451904,
      lng: -3.697808,
      modalidad: 'Online / Híbrido',
      disponibilidad: 'Desarrollo wearable · Alianzas deportes acuáticos y salvamento',
      web: 'https://www.wuanap.com/',
      email: 'icuesta@wuanap.com',
      linkedin: '',
      youtube: 'https://www.youtube.com/channel/UCsIM2PQwHJ3Sxgx9NLucIUA',
      tags: ['safetytech', 'wearables', 'patente', 'prevención ahogamiento', 'madrid'],
      fuente: 'wuanap.com / Aviso Legal (Collar4Life, S.L.) / SportLife',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    },
    {
      id: 'PU_008',
      nombre: 'Joaquín Pedreño Lloret · Kōdo Factory',
      categoria: 'IA, LegalTech & SaaS',
      especialidad: 'Fundador de Kōdo Factory (Meta Software Factory) · Agentes de IA autónomos',
      particularidad: 'Ingeniero en informática vinculado al campus Torre Juana OST (Alicante), fundó Meta Software Factory, S.L. en 2022 (evolucionada a Kōdo Factory en 2026). Despliega software a medida (>30.000 usuarios activos), sistemas multiagente y es coautor de «IA autónoma y sistemas multiagente».',
      municipio: 'Alicante',
      provincia: 'Alicante',
      ccaa: 'Comunitat Valenciana',
      direccion: 'Avda. Pintor Pérez Gil, 16, 03540 Alicante',
      lat: 38.380873,
      lng: -0.425719,
      modalidad: 'Online / Híbrido',
      disponibilidad: 'Agentes IA autónomos · Desarrollo software B2B y sector público',
      web: 'https://kodofactory.es/',
      email: 'info@metasoftwarefactory.com',
      linkedin: '',
      youtube: '',
      tags: ['ia agéntica', 'software factory', 'torre juana', 'alicante', 'multiagente'],
      fuente: 'kodofactory.es / Aviso Legal / Torre Juana OST',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    },
    {
      id: 'PU_009',
      nombre: 'Pol González Ogazón · Tort',
      categoria: 'Solopreneurs & Bootstrapped',
      especialidad: 'Fundador y chef de Tort · Innovación gastronómica fast casual (Tortiburger)',
      particularidad: 'Graduado en Ciencias Culinarias y Gastronómicas (CETT-UB), fundó Tort en Barcelona en 2023 para convertir la tortilla de patatas tradicional en una marca global fast casual, creando la Tortiburger en pan brioche con presencia en Sarrià-Sant Gervasi (C/ d\'Amigó 33) y Sant Cugat.',
      municipio: 'Barcelona',
      provincia: 'Barcelona',
      ccaa: 'Cataluña',
      direccion: "C/ d'Amigó 33, 08021 Barcelona",
      lat: 41.395018,
      lng: 2.1447,
      modalidad: 'Presencial',
      disponibilidad: 'Locales Barcelona y Sant Cugat · Delivery, catering y franquicias',
      web: 'https://www.prefierotort.com/',
      email: 'info@prefierotort.com',
      linkedin: '',
      youtube: '',
      tags: ['foodtech', 'fast casual', 'tortiburger', 'barcelona', 'restauración'],
      fuente: 'prefierotort.com / CETT-UB / El Nacional',
      fecha_corte: '2026-12-28',
      estado_verificacion: 'Verificado'
    }
  ]
};
