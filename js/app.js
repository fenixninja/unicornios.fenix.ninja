/* ==========================================================================
   Observatorio y Mapa Startup Europeo · fenix.ninja
   Motor interactivo de herramientas por actor, SVGs y exportación CSV
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.OBSERVATORIO_DATA;
  const SOURCES = window.OBSERVATORIO_SOURCES || { bibliography: [], bySection: {}, resolveUrl: () => '#' };
  if (!DATA) return;

  const sourceLinkHtml = (label, url) => {
    const href = url || SOURCES.resolveUrl(label);
    return `<a class="source-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  };

  const state = {
    activeTab: 'pulso',
    kpiMode: 'europa',
    startupVertical: 'Todas',
    startupSearch: '',
    mapLayer: 'Todas',
    mapCCAA: 'Todas',
    mapSearch: '',
    selectedMapId: null,
    perfilCategoria: 'Todas',
    perfilCCAA: 'Todas',
    perfilModalidad: 'Todas',
    perfilSearch: '',
    selectedPerfilId: null,
    investorType: 'Todos',
    investorSearch: '',
    accelType: 'Todos',
    coalitionSearch: '',
    eventQuarter: 'Todos',
    eventRole: 'startup',
    selectedEvents: new Set(['EV_002', 'EV_007', 'EV_015']) // 4YFN, South Summit, VDS por defecto
  };

  const fmtEUR = (n) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' €';
  const fmtNum = (n, dec = 1) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // =========================================================================
  // 1. NAVEGACIÓN POR PESTAÑAS + DRAWER MÓVIL/TABLET (<= 1180px)
  // =========================================================================
  const nav = document.getElementById('obs-nav');
  const navTabs = Array.from(document.querySelectorAll('.nav-tab'));
  const panels = Array.from(document.querySelectorAll('.tab-panel'));
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileActiveLabel = document.getElementById('mobile-active-tab');
  const brandHome = document.getElementById('brand-home');

  function setDrawer(open) {
    if (!nav || !mobileBtn) return;
    nav.classList.toggle('is-open', open);
    mobileBtn.setAttribute('aria-expanded', String(open));
  }

  function switchTab(tabId, updateHash = true) {
    const valid = panels.some((p) => p.id === `tab-${tabId}`);
    const target = valid ? tabId : 'pulso';
    state.activeTab = target;

    navTabs.forEach((btn) => {
      const isMatch = btn.dataset.tab === target;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
      if (isMatch && mobileActiveLabel) {
        mobileActiveLabel.textContent = btn.textContent.trim();
      }
    });

    panels.forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${target}`);
    });

    setDrawer(false);
    if (target === 'mapa' && typeof window.__fenixRefreshMap === 'function') {
      setTimeout(() => window.__fenixRefreshMap(), 80);
    }
    if (target === 'perfiles' && typeof window.__fenixRefreshPerfilesMap === 'function') {
      setTimeout(() => window.__fenixRefreshPerfilesMap(), 80);
    }
    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, '', `#${target}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  if (brandHome) {
    brandHome.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab('pulso');
    });
  }

  if (mobileBtn) {
    mobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDrawer(!nav.classList.contains('is-open'));
    });
  }

  document.addEventListener('click', (e) => {
    if (nav && nav.classList.contains('is-open') && !nav.contains(e.target) && !mobileBtn.contains(e.target)) {
      setDrawer(false);
    }
  });

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (h) switchTab(h, false);
  });

  // =========================================================================
  // 2. TAB 01 // PULSO, SELECTOR DE ACTORES, KPIs, SVG HUBS & STARTUPS
  // =========================================================================
  function renderActors() {
    const grid = document.getElementById('actor-grid');
    if (!grid) return;
    grid.innerHTML = DATA.actorProfiles.map((a) => `
      <button type="button" class="actor-card" data-jump-tab="${esc(a.targetTab)}">
        <div>
          <span class="chip chip-accent">${esc(a.badge)}</span>
          <h3>${esc(a.title)}</h3>
          <div class="mono text-subtle" style="font-size:0.68rem;margin-top:0.25rem;">${esc(a.subtitle)}</div>
          <p style="font-size:0.8rem;color:var(--text-muted);margin-top:0.55rem;">${esc(a.desc)}</p>
        </div>
        <div class="row-wrap">
          ${a.tools.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}
        </div>
      </button>
    `).join('');

    grid.querySelectorAll('[data-jump-tab]').forEach((el) => {
      el.addEventListener('click', () => switchTab(el.dataset.jumpTab));
    });
  }

  function renderKPIs() {
    const grid = document.getElementById('kpi-grid');
    if (!grid) return;
    const list = DATA.kpis[state.kpiMode] || DATA.kpis.europa;
    grid.innerHTML = list.map((k) => `
      <div class="kpi-card">
        <div class="kpi-label">${esc(k.label)}</div>
        <div class="kpi-value">${esc(k.value)}</div>
        <div class="kpi-delta">${esc(k.delta)}</div>
        <div class="kpi-detail">${esc(k.detail)}</div>
        <div class="kpi-source">${sourceLinkHtml(k.fuente)}</div>
      </div>
    `).join('');
  }

  const kpiEuBtn = document.getElementById('kpi-mode-eu');
  const kpiEsBtn = document.getElementById('kpi-mode-es');
  if (kpiEuBtn && kpiEsBtn) {
    kpiEuBtn.addEventListener('click', () => {
      state.kpiMode = 'europa';
      kpiEuBtn.classList.add('active');
      kpiEsBtn.classList.remove('active');
      renderKPIs();
    });
    kpiEsBtn.addEventListener('click', () => {
      state.kpiMode = 'espana';
      kpiEsBtn.classList.add('active');
      kpiEuBtn.classList.remove('active');
      renderKPIs();
    });
  }

  function renderHubsSVG() {
    const wrap = document.getElementById('hubs-svg-wrap');
    if (!wrap) return;
    const items = DATA.hubsComparison;
    const maxLog = Math.log10(Math.max(...items.map((i) => i.value)) + 1);
    const rowH = 44;
    const padTop = 18;
    const svgW = 860;
    const svgH = padTop + items.length * rowH + 18;
    const barX = 250;
    const barMaxW = 430;

    const rows = items.map((item, idx) => {
      const y = padTop + idx * rowH;
      const pct = Math.max(0.08, Math.log10(item.value + 1) / maxLog);
      const w = Math.round(pct * barMaxW);
      const isHighlight = idx === 0 || idx === 1;
      return `
        <g transform="translate(0, ${y})">
          <text x="8" y="16" fill="#F2F2F0" font-family="Inter, sans-serif" font-size="12.5" font-weight="600">${esc(item.name)}</text>
          <text x="8" y="31" fill="rgba(242,242,240,0.52)" font-family="JetBrains Mono, monospace" font-size="10">${esc(item.note)}</text>
          <rect x="${barX}" y="8" width="${barMaxW}" height="18" rx="4" fill="rgba(242,242,240,0.08)" />
          <rect x="${barX}" y="8" width="${w}" height="18" rx="4" fill="#F25C1F" fill-opacity="${isHighlight ? '1' : '0.78'}" />
          <text x="${barX + barMaxW + 14}" y="21" fill="#F2F2F0" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700">${new Intl.NumberFormat('es-ES').format(item.value)} ${esc(item.unit)}</text>
          <text x="${barX + barMaxW + 108}" y="21" fill="#F25C1F" font-family="JetBrains Mono, monospace" font-size="10.5">${esc(item.tag)}</text>
        </g>
      `;
    }).join('');

    wrap.innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Comparativa de inversión VC por polo y vertical en millones de euros">
        ${rows}
      </svg>
    `;
  }

  function renderVerticals() {
    const grid = document.getElementById('verticals-grid');
    if (!grid) return;
    grid.innerHTML = DATA.verticals.map((v) => `
      <div class="subcard stack" style="gap:0.5rem;">
        <div class="row-between">
          <span class="chip chip-accent">${esc(v.shareNote)}</span>
        </div>
        <h4 style="font-size:0.86rem;">${esc(v.name)}</h4>
        <p style="font-size:0.77rem;color:var(--text-muted);">${esc(v.trend)}</p>
        <div class="mono text-subtle" style="font-size:0.68rem;margin-top:auto;padding-top:0.35rem;border-top:1px solid rgba(242,242,240,0.07);">
          ${v.leaders.slice(0, 3).map((l) => esc(l)).join(' · ')}
        </div>
      </div>
    `).join('');
  }

  function renderStartupFilters() {
    const bar = document.getElementById('startup-vertical-filters');
    if (!bar) return;
    const verticals = ['Todas', ...new Set(DATA.startups.map((s) => s.vertical))];
    bar.innerHTML = verticals.map((v) => `
      <button type="button" class="filter-btn ${state.startupVertical === v ? 'active' : ''}" data-s-vert="${esc(v)}">${esc(v)}</button>
    `).join('');
    bar.querySelectorAll('[data-s-vert]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.startupVertical = btn.dataset.sVert;
        renderStartupFilters();
        renderStartupsTable();
      });
    });
  }

  function renderStartupsTable() {
    const tbody = document.getElementById('startups-tbody');
    if (!tbody) return;
    const q = state.startupSearch.trim().toLowerCase();
    const rows = DATA.startups.filter((s) => {
      const okV = state.startupVertical === 'Todas' || s.vertical === state.startupVertical;
      const okQ = !q || [s.nombre, s.pais, s.ciudad, s.vertical, s.lider, s.valoracion].some((x) => x.toLowerCase().includes(q));
      return okV && okQ;
    });

    tbody.innerHTML = rows.length ? rows.map((s) => `
      <tr>
        <td class="mono text-subtle">${esc(s.id)}</td>
        <td><strong class="cell-primary">${esc(s.nombre)}</strong></td>
        <td>${esc(s.ciudad)}, ${esc(s.pais)}</td>
        <td><span class="chip">${esc(s.vertical)}</span></td>
        <td class="mono">${esc(s.estado)}</td>
        <td class="mono text-accent">${esc(s.valoracion)}</td>
        <td>${esc(s.lider)}</td>
        <td><span class="chip ${s.estado_verificacion === 'Verificado' ? 'chip-accent' : ''}">${esc(s.estado_verificacion)}</span><div style="margin-top:0.25rem;font-size:0.65rem;">${sourceLinkHtml(s.fuente)}</div></td>
      </tr>
    `).join('') : `<tr><td colspan="8" class="mono text-subtle">No se encontraron startups con ese filtro.</td></tr>`;
  }

  const startupSearchEl = document.getElementById('startup-search');
  if (startupSearchEl) {
    startupSearchEl.addEventListener('input', (e) => {
      state.startupSearch = e.target.value;
      renderStartupsTable();
    });
  }

  // =========================================================================
  // 3. TAB 02 // HERRAMIENTAS PARA FOUNDERS
  // =========================================================================
  const calcStage = document.getElementById('calc-stage');
  const calcPremoney = document.getElementById('calc-premoney');
  const calcRaise = document.getElementById('calc-raise');
  const calcPool = document.getElementById('calc-pool');
  const calcFoundersPrev = document.getElementById('calc-founders-prev');
  const calcAiPremium = document.getElementById('calc-ai-premium');

  function applyStageDefaults(stageId) {
    const b = DATA.roundBenchmarks.find((x) => x.id === stageId) || DATA.roundBenchmarks[1];
    if (!calcPremoney || !calcRaise || !calcPool) return;
    calcPremoney.max = stageId === 'growth' ? 400 : stageId === 'serieB' ? 200 : stageId === 'serieA' ? 100 : 30;
    calcRaise.max = stageId === 'growth' ? 100 : stageId === 'serieB' ? 60 : stageId === 'serieA' ? 30 : 10;
    calcPremoney.value = b.preMoneyEU;
    calcRaise.value = b.medianaEU;
    calcPool.value = b.optionPoolDefault;
    updateRoundCalculator();
  }

  function updateRoundCalculator() {
    if (!calcStage) return;
    const b = DATA.roundBenchmarks.find((x) => x.id === calcStage.value) || DATA.roundBenchmarks[1];
    const pre = parseFloat(calcPremoney.value);
    const raise = parseFloat(calcRaise.value);
    const poolPct = parseFloat(calcPool.value);
    const foundersPrevPct = parseFloat(calcFoundersPrev.value);
    const aiOn = calcAiPremium.checked;

    const post = pre + raise;
    const newInvPct = (raise / post) * 100;
    // Option pool shuffle: el nuevo pool sale íntegramente de los accionistas existentes antes de la ronda
    const prePoolFactor = Math.max(0.1, (100 - newInvPct - poolPct) / 100);
    const foundersPostPct = foundersPrevPct * prePoolFactor;
    const prevInvestorsPostPct = Math.max(0, (100 - foundersPrevPct) * prePoolFactor);
    const dilutionTotalFounders = foundersPrevPct - foundersPostPct;

    const refEU = aiOn ? b.medianaEU * (1 + b.aiPremiumPct / 100) : b.medianaEU;
    const refUS = aiOn ? b.medianaUS * (1 + b.aiPremiumPct / 100) : b.medianaUS;

    document.getElementById('calc-stage-tag').textContent = b.etapa;
    document.getElementById('calc-premoney-val').textContent = `${fmtNum(pre)} M€`;
    document.getElementById('calc-raise-val').textContent = `${fmtNum(raise)} M€`;
    document.getElementById('calc-pool-val').textContent = `${poolPct}%`;
    document.getElementById('calc-founders-prev-val').textContent = `${foundersPrevPct}%`;

    const kpis = document.getElementById('round-kpis');
    if (kpis) {
      kpis.innerHTML = `
        <div class="kpi-card">
          <div class="kpi-label">Valoración Post-Money</div>
          <div class="kpi-value">${fmtNum(post)} M€</div>
          <div class="kpi-delta">Inversor entrante: ${fmtNum(newInvPct)}%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Fundadores Post-Ronda</div>
          <div class="kpi-value">${fmtNum(foundersPostPct)}%</div>
          <div class="kpi-delta">Dilución total: -${fmtNum(dilutionTotalFounders)} pts (incl. pool)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Referencia Mediana EU ${aiOn ? '(+Prima IA)' : ''}</div>
          <div class="kpi-value">${fmtNum(refEU)} M$</div>
          <div class="kpi-delta">Dilución típica etapa: ${b.dilucionMediana}%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Referencia EE. UU. ${aiOn ? '(+Prima IA)' : ''}</div>
          <div class="kpi-value">${fmtNum(refUS)} M$</div>
          <div class="kpi-delta">Brecha habitual EU: -25% a -30%</div>
        </div>
      `;
    }

    // SVG Cap Table bar
    const svgWrap = document.getElementById('captable-svg-wrap');
    if (svgWrap) {
      const W = 680;
      const barW = 640;
      const x0 = 20;
      const wF = (foundersPostPct / 100) * barW;
      const wP = (prevInvestorsPostPct / 100) * barW;
      const wPool = (poolPct / 100) * barW;
      const wNew = Math.max(0, barW - wF - wP - wPool);

      svgWrap.innerHTML = `
        <svg viewBox="0 0 ${W} 96" role="img" aria-label="Distribución Cap Table post-ronda">
          <rect x="${x0}" y="14" width="${barW}" height="28" rx="6" fill="rgba(242,242,240,0.08)" />
          <rect x="${x0}" y="14" width="${wF.toFixed(1)}" height="28" rx="4" fill="#F25C1F" />
          <rect x="${(x0 + wF).toFixed(1)}" y="14" width="${wP.toFixed(1)}" height="28" fill="rgba(242,242,240,0.34)" />
          <rect x="${(x0 + wF + wP).toFixed(1)}" y="14" width="${wPool.toFixed(1)}" height="28" fill="rgba(242,92,31,0.45)" />
          <rect x="${(x0 + wF + wP + wPool).toFixed(1)}" y="14" width="${wNew.toFixed(1)}" height="28" rx="4" fill="#F2F2F0" />

          <g transform="translate(20, 68)" font-family="JetBrains Mono, monospace" font-size="11">
            <rect x="0" y="-9" width="10" height="10" rx="2" fill="#F25C1F" />
            <text x="15" y="0" fill="#F2F2F0">Fundadores ${fmtNum(foundersPostPct)}%</text>

            <rect x="175" y="-9" width="10" height="10" rx="2" fill="rgba(242,242,240,0.34)" />
            <text x="190" y="0" fill="rgba(242,242,240,0.75)">Previos ${fmtNum(prevInvestorsPostPct)}%</text>

            <rect x="330" y="-9" width="10" height="10" rx="2" fill="rgba(242,92,31,0.45)" />
            <text x="345" y="0" fill="rgba(242,242,240,0.85)">Pool ${poolPct}%</text>

            <rect x="455" y="-9" width="10" height="10" rx="2" fill="#F2F2F0" />
            <text x="470" y="0" fill="#F2F2F0">Nuevos ${fmtNum(newInvPct)}%</text>
          </g>
        </svg>
      `;
    }

    const note = document.getElementById('round-benchmark-note');
    if (note) {
      note.innerHTML = `
        <strong style="color:var(--text);">Lectura 2026 (${esc(b.etapa)}):</strong> ${esc(b.traccion)}.
        Tiempo mediano a siguiente ronda: <span class="mono text-accent">${esc(b.tiempoSiguiente)}</span>.
        ${poolPct >= 10 ? 'El <em>option pool shuffle</em> diluye exclusivamente a los accionistas existentes antes de la entrada del inversor.' : ''}
      `;
    }
  }

  if (calcStage) {
    calcStage.addEventListener('change', () => applyStageDefaults(calcStage.value));
    [calcPremoney, calcRaise, calcPool, calcFoundersPrev, calcAiPremium].forEach((el) => {
      el.addEventListener('input', updateRoundCalculator);
      el.addEventListener('change', updateRoundCalculator);
    });
  }

  // Matcher Financiación Pública + Privada
  function updateMatcher() {
    const stage = document.getElementById('match-stage')?.value || 'seed';
    const vertical = document.getElementById('match-vertical')?.value || 'IA';
    const country = document.getElementById('match-country')?.value || 'ES';
    const hasRD = document.getElementById('match-rd')?.checked;
    const hasEquity = document.getElementById('match-equity')?.checked;

    const pubEl = document.getElementById('matcher-public-results');
    const invEl = document.getElementById('matcher-investors-results');
    if (!pubEl || !invEl) return;

    const recs = [];
    if (country === 'ES') {
      recs.push({
        title: 'Certificación Empresa Emergente (ENISA · Ley de Startups)',
        text: 'Gratuito, plazo máx. 3 meses con silencio administrativo positivo. Desbloquea IS al 15%, exención 50.000 € en stock options y deducción 50% IRPF para tus business angels.'
      });
      if (hasEquity && (stage === 'preseed' || stage === 'seed' || stage === 'serieA')) {
        recs.push({
          title: 'ENISA · Préstamo Participativo (Convocatoria continua)',
          text: 'Financia tu plan de negocio global y crecimiento (líneas Startups y Pymes, Emprendedoras Digitales, Innovación x Clima). 0% dilución; exige fondos propios ≥ importe solicitado.'
        });
      } else if (!hasEquity) {
        recs.push({
          title: 'Nota ENISA: Reforzar Fondos Propios primero',
          text: 'ENISA exige fondos propios equivalentes al préstamo. Cierra primero una ronda ángel/SAFE o capitaliza reservas antes de solicitarlo.'
        });
      }
      if (hasRD) {
        recs.push({
          title: stage === 'preseed' || stage === 'seed' ? 'CDTI · NEOTEC (Subvención competitiva)' : 'CDTI · PID / LIC (I+D parcialmente reembolsable)',
          text: 'Complementario a ENISA (no sustituto): financia directamente el desarrollo tecnológico e I+D de tu producto sin ceder equity.'
        });
      }
    }

    if (hasRD && (vertical === 'Deep Tech' || vertical === 'IA' || vertical === 'Biotech' || vertical === 'Climate Tech')) {
      recs.push({
        title: 'EIC Accelerator & EIC Fund (Comisión Europea)',
        text: 'Blended finance (subvención + equity opcional) para pymes/spin-offs (≤499 empleados). 6 cortes anuales; apalanca ≥3,5 € de capital privado por cada 1 € público con soporte NCP gratuito.'
      });
    }

    if (stage === 'serieA' || stage === 'serieB') {
      recs.push({
        title: 'Venture Debt (complemento no dilutivo)',
        text: 'Alarga runway entre rondas (especialmente útil ante los 29 meses medianos de Serie A→B en Europa) con dilución mínima vía warrants.'
      });
    }

    pubEl.innerHTML = recs.map((r) => `
      <div class="rec-item">
        <h4>${esc(r.title)}</h4>
        <p>${esc(r.text)}</p>
      </div>
    `).join('');

    const matchedInvestors = DATA.investors.filter((inv) => {
      const stageOk = inv.etapas.includes(stage) || (stage === 'serieB' && inv.etapas.includes('growth'));
      const vertOk = inv.verticales.includes(vertical) || inv.verticales.includes('Generalista');
      return stageOk && vertOk;
    }).slice(0, 6);

    invEl.innerHTML = matchedInvestors.map((inv) => `
      <div class="subcard" style="padding:0.85rem;">
        <div class="row-between" style="margin-bottom:0.35rem;">
          <span class="chip chip-accent">${esc(inv.tipo)}</span>
          <span class="mono text-subtle" style="font-size:0.65rem;">${esc(inv.id)}</span>
        </div>
        <h4 style="font-size:0.84rem;">${esc(inv.nombre)}</h4>
        <div style="font-size:0.75rem;color:var(--text-muted);margin:0.25rem 0;">${esc(inv.ticket)}</div>
        <div class="mono text-subtle" style="font-size:0.68rem;">${esc(inv.sede)}</div>
      </div>
    `).join('');
  }

  ['match-stage', 'match-vertical', 'match-country', 'match-rd', 'match-equity'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', updateMatcher);
      el.addEventListener('input', updateMatcher);
    }
  });

  // Simulador Fiscal Ley de Startups (España)
  function updateTaxSimulator() {
    const ebtEl = document.getElementById('tax-ebt');
    const empEl = document.getElementById('tax-opt-emp');
    const valEl = document.getElementById('tax-opt-val');
    const out = document.getElementById('tax-results');
    if (!ebtEl || !out) return;

    const ebt = parseFloat(ebtEl.value);
    const emps = parseInt(empEl.value, 10);
    const optVal = parseFloat(valEl.value);

    document.getElementById('tax-ebt-val').textContent = fmtEUR(ebt);
    document.getElementById('tax-opt-emp-val').textContent = `${emps} empleados`;
    document.getElementById('tax-opt-val-lbl').textContent = fmtEUR(optVal);

    const isGeneral = ebt * 0.25;
    const isStartup = ebt * 0.15;
    const ahorroAnualIS = isGeneral - isStartup;
    const ahorro4AniosIS = ahorroAnualIS * 4;

    const exentoPorEmp = Math.min(optVal, 50000);
    const masaExentaTotal = exentoPorEmp * emps;
    // Estimación conservadora de ahorro fiscal en IRPF para empleados (~35% tipo marginal medio)
    const ahorroIRPFEst = masaExentaTotal * 0.35;

    out.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Ahorro IS Anual (15% vs 25%)</div>
        <div class="kpi-value">${fmtEUR(ahorroAnualIS)}</div>
        <div class="kpi-delta">4 ejercicios: ${fmtEUR(ahorro4AniosIS)}</div>
        <div class="kpi-detail">Incluye aplazamiento sin garantías ni intereses los 2 primeros ejercicios positivos.</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Masa Exenta Stock Options / Año</div>
        <div class="kpi-value">${fmtEUR(masaExentaTotal)}</div>
        <div class="kpi-delta">Ahorro IRPF equipo (~35%): ${fmtEUR(ahorroIRPFEst)}</div>
        <div class="kpi-detail">Tope legal: 50.000 €/año por empleado; tributan en venta, no en entrega.</div>
      </div>
    `;
  }

  ['tax-ebt', 'tax-opt-emp', 'tax-opt-val'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateTaxSimulator);
  });

  // =========================================================================
  // 4. TAB 03 // INVERSORES, CALCULADORA BA/EIC & BRECHA EU VS US
  // =========================================================================
  function renderInvestorFilters() {
    const bar = document.getElementById('investor-type-filters');
    if (!bar) return;
    const types = ['Todos', ...new Set(DATA.investors.map((i) => i.tipo))];
    bar.innerHTML = types.map((t) => `
      <button type="button" class="filter-btn ${state.investorType === t ? 'active' : ''}" data-inv-type="${esc(t)}">${esc(t)}</button>
    `).join('');
    bar.querySelectorAll('[data-inv-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.investorType = btn.dataset.invType;
        renderInvestorFilters();
        renderInvestorsTable();
      });
    });
  }

  function renderInvestorsTable() {
    const tbody = document.getElementById('investors-tbody');
    if (!tbody) return;
    const q = state.investorSearch.trim().toLowerCase();
    const rows = DATA.investors.filter((i) => {
      const okT = state.investorType === 'Todos' || i.tipo === state.investorType;
      const okQ = !q || [i.nombre, i.tipo, i.sede, i.ticket, i.lideres].some((x) => x.toLowerCase().includes(q));
      return okT && okQ;
    });

    tbody.innerHTML = rows.length ? rows.map((i) => `
      <tr>
        <td class="mono text-subtle">${esc(i.id)}</td>
        <td><strong class="cell-primary">${esc(i.nombre)}</strong></td>
        <td><span class="chip chip-accent">${esc(i.tipo)}</span></td>
        <td>${esc(i.sede)}</td>
        <td class="mono">${esc(i.ticket)}</td>
        <td>${esc(i.lideres)}</td>
        <td><a class="table-link" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">Abrir ↗</a></td>
        <td><span class="chip">${esc(i.estado_verificacion)}</span></td>
      </tr>
    `).join('') : `<tr><td colspan="8" class="mono text-subtle">Sin resultados para ese filtro.</td></tr>`;
  }

  const investorSearchEl = document.getElementById('investor-search');
  if (investorSearchEl) {
    investorSearchEl.addEventListener('input', (e) => {
      state.investorSearch = e.target.value;
      renderInvestorsTable();
    });
  }

  function updateInvestorCalc() {
    const baEl = document.getElementById('ba-invest');
    const eicEl = document.getElementById('eic-ticket');
    const out = document.getElementById('investor-calc-results');
    if (!baEl || !out) return;

    const inv = parseFloat(baEl.value);
    const eic = parseFloat(eicEl.value);

    document.getElementById('ba-invest-val').textContent = fmtEUR(inv);
    document.getElementById('eic-ticket-val').textContent = `${fmtNum(eic)} M€`;

    const baseDeducible = Math.min(inv, 100000);
    const deduccion = baseDeducible * 0.50;
    const capitalNetoRiesgo = inv - deduccion;
    const privadoApalancado = eic * 3.5;
    const rondaTotalEIC = eic + privadoApalancado;

    out.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Deducción IRPF Estatal (50%)</div>
        <div class="kpi-value">${fmtEUR(deduccion)}</div>
        <div class="kpi-delta">Capital neto en riesgo: ${fmtEUR(capitalNetoRiesgo)}</div>
        <div class="kpi-detail">Base máxima anual deducible: 100.000 € en startups certificadas ENISA.</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ronda Total Apalancada (EIC ≥3,5×)</div>
        <div class="kpi-value">${fmtNum(rondaTotalEIC)} M€</div>
        <div class="kpi-delta">Capital privado coinvertido: ≥${fmtNum(privadoApalancado)} M€</div>
        <div class="kpi-detail">EIC Fund (2.000 M€ firmados en 300+ startups) actúa como catalizador en Deep Tech.</div>
      </div>
    `;
  }

  ['ba-invest', 'eic-ticket'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateInvestorCalc);
  });

  function renderBenchmarks() {
    const tbody = document.getElementById('benchmarks-tbody');
    if (tbody) {
      tbody.innerHTML = DATA.roundBenchmarks.map((b) => `
        <tr>
          <td><strong class="cell-primary">${esc(b.etapa)}</strong></td>
          <td>${esc(b.traccion)}</td>
          <td class="mono text-accent">${esc(b.medianaEUText)}</td>
          <td class="mono">${esc(b.medianaUSText)}</td>
          <td class="mono">${esc(b.dilucionText)}</td>
          <td>${esc(b.tiempoSiguiente)}</td>
        </tr>
      `).join('');
    }

    const wrap = document.getElementById('rounds-gap-svg-wrap');
    if (wrap) {
      const stages = DATA.roundBenchmarks;
      const maxV = 80;
      const W = 820;
      const H = 230;
      const colW = 148;
      const startX = 48;
      const baseY = 185;
      const maxBarH = 140;

      const cols = stages.map((s, i) => {
        const x = startX + i * colW;
        const hEU = Math.max(8, (s.medianaEU / maxV) * maxBarH);
        const hUS = Math.max(10, (s.medianaUS / maxV) * maxBarH);
        return `
          <g transform="translate(${x}, 0)">
            <rect x="10" y="${baseY - maxBarH}" width="38" height="${maxBarH}" rx="4" fill="rgba(242,242,240,0.08)" />
            <rect x="10" y="${(baseY - hEU).toFixed(1)}" width="38" height="${hEU.toFixed(1)}" rx="4" fill="#F25C1F" />
            <text x="29" y="${(baseY - hEU - 6).toFixed(1)}" text-anchor="middle" fill="#F25C1F" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">${fmtNum(s.medianaEU)}M</text>

            <rect x="56" y="${baseY - maxBarH}" width="38" height="${maxBarH}" rx="4" fill="rgba(242,242,240,0.08)" />
            <rect x="56" y="${(baseY - hUS).toFixed(1)}" width="38" height="${hUS.toFixed(1)}" rx="4" fill="rgba(242,242,240,0.55)" />
            <text x="75" y="${(baseY - hUS - 6).toFixed(1)}" text-anchor="middle" fill="#F2F2F0" font-family="JetBrains Mono, monospace" font-size="10.5">${fmtNum(s.medianaUS)}M</text>

            <text x="52" y="${baseY + 20}" text-anchor="middle" fill="#F2F2F0" font-family="JetBrains Mono, monospace" font-size="10.5">${esc(s.etapa.split(' ')[0])}</text>
          </g>
        `;
      }).join('');

      wrap.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Brecha de tamaño mediano de ronda Europa frente a Estados Unidos">
          ${cols}
          <g transform="translate(520, 18)" font-family="JetBrains Mono, monospace" font-size="11">
            <rect x="0" y="-9" width="10" height="10" rx="2" fill="#F25C1F" />
            <text x="16" y="0" fill="#F2F2F0">Mediana Europa (M$)</text>
            <rect x="160" y="-9" width="10" height="10" rx="2" fill="rgba(242,242,240,0.55)" />
            <text x="176" y="0" fill="#F2F2F0">EE. UU. (M$)</text>
          </g>
        </svg>
      `;
    }
  }

  // =========================================================================
  // 5. TAB 04 // ACELERADORAS & SPIN-OFFS UNIVERSITARIAS
  // =========================================================================
  function renderAccelFilters() {
    const bar = document.getElementById('accel-type-filters');
    if (!bar) return;
    const types = ['Todos', 'España', 'Paneuropea', 'Público UE', 'Campus'];
    bar.innerHTML = types.map((t) => `
      <button type="button" class="filter-btn ${state.accelType === t ? 'active' : ''}" data-ac-type="${esc(t)}">${esc(t)}</button>
    `).join('');
    bar.querySelectorAll('[data-ac-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.accelType = btn.dataset.acType;
        renderAccelFilters();
        renderAccelTable();
      });
    });
  }

  function renderAccelTable() {
    const tbody = document.getElementById('accel-tbody');
    if (!tbody) return;
    const rows = DATA.accelerators.filter((a) => {
      if (state.accelType === 'Todos') return true;
      if (state.accelType === 'España') return a.pais === 'España';
      if (state.accelType === 'Paneuropea') return a.pais.includes('Paneuropea') || a.pais === 'Reino Unido';
      return a.tipo === state.accelType;
    });

    tbody.innerHTML = rows.map((a) => `
      <tr>
        <td class="mono text-subtle">${esc(a.id)}</td>
        <td><strong class="cell-primary">${esc(a.nombre)}</strong></td>
        <td><span class="chip chip-accent">${esc(a.tipo)}</span></td>
        <td>${esc(a.ciudad)} (${esc(a.pais)})</td>
        <td class="mono">${esc(a.cheque)}</td>
        <td class="mono">${esc(a.equity)}</td>
        <td class="mono text-accent">${esc(a.postMoney)}</td>
        <td>${esc(a.enfoque)}<div style="margin-top:0.25rem;font-size:0.65rem;">${sourceLinkHtml(a.fuente)}</div></td>
      </tr>
    `).join('');
  }

  function renderSpinouts() {
    const m = DATA.spinoutsMetrics;
    const kpiGrid = document.getElementById('spinouts-kpis');
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div class="kpi-card"><div class="kpi-label">Valor Acumulado</div><div class="kpi-value">${esc(m.valorAcumulado)}</div><div class="kpi-delta">${esc(m.startups)} startups</div></div>
        <div class="kpi-card"><div class="kpi-label">Empleos Generados</div><div class="kpi-value">${esc(m.empleos)}</div><div class="kpi-delta">${esc(m.graduadosSTEM)} STEM</div></div>
        <div class="kpi-card"><div class="kpi-label">Gasto I+D UE (2024)</div><div class="kpi-value">403.000 M€</div><div class="kpi-delta">+3,6% interanual</div></div>
        <div class="kpi-card"><div class="kpi-label">Exits capturados por US</div><div class="kpi-value">&gt;33.000 M$</div><div class="kpi-delta">Desde 2020 (fuga de valor)</div></div>
      `;
    }

    const tbody = document.getElementById('universities-tbody');
    if (tbody) {
      tbody.innerHTML = m.topUniversidades.map((u) => `
        <tr>
          <td class="mono text-accent"><strong>${esc(u.rank)}</strong></td>
          <td><strong class="cell-primary">${esc(u.name)}</strong></td>
          <td>${esc(u.country)}</td>
          <td>${esc(u.focus)}</td>
        </tr>
      `).join('');
    }
  }

  // =========================================================================
  // 6. TAB 05 // LOBBY, EU INC. TRACKER & COALICIONES
  // =========================================================================
  function renderEuInc() {
    const tbody = document.getElementById('euinc-tbody');
    if (!tbody) return;
    tbody.innerHTML = DATA.euIncTracker.map((r) => `
      <tr>
        <td><strong class="cell-primary">${esc(r.eje)}</strong></td>
        <td>${esc(r.comision)}</td>
        <td>${esc(r.consejo)}</td>
        <td class="mono text-accent">${esc(r.impacto)}</td>
      </tr>
    `).join('');
  }

  function renderCoalitions() {
    const tbody = document.getElementById('coalitions-tbody');
    if (!tbody) return;
    const q = state.coalitionSearch.trim().toLowerCase();
    const rows = DATA.coalitions.filter((c) => {
      return !q || [c.nombre, c.pais, c.alcance, c.lider].some((x) => x.toLowerCase().includes(q));
    });
    tbody.innerHTML = rows.length ? rows.map((c) => `
      <tr>
        <td class="mono text-subtle">${esc(c.id)}</td>
        <td><strong class="cell-primary">${esc(c.nombre)}</strong></td>
        <td>${esc(c.pais)}</td>
        <td>${esc(c.alcance)}</td>
        <td>${esc(c.lider)}</td>
        <td><a class="table-link" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Fuente ↗</a></td>
        <td><span class="chip ${c.estado_verificacion === 'Verificado' ? 'chip-accent' : ''}">${esc(c.estado_verificacion)}</span></td>
      </tr>
    `).join('') : `<tr><td colspan="7" class="mono text-subtle">Sin coincidencias.</td></tr>`;
  }

  const coalitionSearchEl = document.getElementById('coalition-search');
  if (coalitionSearchEl) {
    coalitionSearchEl.addEventListener('input', (e) => {
      state.coalitionSearch = e.target.value;
      renderCoalitions();
    });
  }

  // =========================================================================
  // 7. TAB 06 // PLANIFICADOR DE EVENTOS & EXPORTADOR CSV DRIVE
  // =========================================================================
  function renderEventFilters() {
    const bar = document.getElementById('event-quarter-filters');
    if (!bar) return;
    const quarters = ['Todos', 'Q1', 'Q2', 'Q3', 'Q4', 'España'];
    bar.innerHTML = quarters.map((q) => `
      <button type="button" class="filter-btn ${state.eventQuarter === q ? 'active' : ''}" data-ev-q="${esc(q)}">${esc(q)}</button>
    `).join('');
    bar.querySelectorAll('[data-ev-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.eventQuarter = btn.dataset.evQ;
        renderEventFilters();
        renderEventsTable();
      });
    });
  }

  function updateEventBudget() {
    const box = document.getElementById('event-budget-summary');
    if (!box) return;
    const selected = DATA.events.filter((e) => state.selectedEvents.has(e.id));
    const totalCost = selected.reduce((acc, e) => acc + (state.eventRole === 'vc' ? e.precioVC : e.precioStartup), 0);
    const totalInv = selected.reduce((acc, e) => acc + e.inversores, 0);
    const roleLabel = state.eventRole === 'vc' ? 'Inversor (VC)' : 'Startup';
    box.innerHTML = `
      <div class="mono text-subtle" style="font-size:0.66rem;text-transform:uppercase;">Presupuesto orientativo (${selected.length} cumbres · ${roleLabel})</div>
      <div class="kpi-value" style="font-size:1.25rem;margin:0.2rem 0;">${fmtEUR(totalCost)}</div>
      <div class="mono text-accent" style="font-size:0.72rem;">Acceso potencial a ~${new Intl.NumberFormat('es-ES').format(totalInv)} inversores</div>
    `;
  }

  function renderEventsTable() {
    const tbody = document.getElementById('events-tbody');
    if (!tbody) return;
    const rows = DATA.events.filter((e) => {
      if (state.eventQuarter === 'Todos') return true;
      if (state.eventQuarter === 'España') return e.pais === 'España';
      return e.trimestre === state.eventQuarter;
    });

    tbody.innerHTML = rows.map((e) => {
      const checked = state.selectedEvents.has(e.id);
      const price = state.eventRole === 'vc' ? e.precioVC : e.precioStartup;
      return `
        <tr>
          <td><input type="checkbox" data-ev-check="${esc(e.id)}" ${checked ? 'checked' : ''} aria-label="Incluir ${esc(e.nombre)} en plan" /></td>
          <td><strong class="cell-primary">${esc(e.nombre)}</strong> <span class="mono text-subtle">(${esc(e.trimestre)})</span></td>
          <td>${esc(e.ciudad)}, ${esc(e.pais)}</td>
          <td class="mono">${esc(e.ed2026)}</td>
          <td class="mono text-accent">${esc(e.ed2027)}</td>
          <td class="mono">~${new Intl.NumberFormat('es-ES').format(e.inversores)}</td>
          <td class="mono">${price === 0 ? 'Sin coste (solicitud)' : fmtEUR(price)}</td>
          <td>${esc(e.enfoque)}<div style="margin-top:0.25rem;font-size:0.65rem;">${sourceLinkHtml(e.fuente)}</div></td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-ev-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.evCheck;
        if (cb.checked) state.selectedEvents.add(id);
        else state.selectedEvents.delete(id);
        updateEventBudget();
      });
    });
    updateEventBudget();
  }

  const evStBtn = document.getElementById('ev-role-startup');
  const evVcBtn = document.getElementById('ev-role-vc');
  if (evStBtn && evVcBtn) {
    evStBtn.addEventListener('click', () => {
      state.eventRole = 'startup';
      evStBtn.classList.add('active');
      evVcBtn.classList.remove('active');
      renderEventsTable();
    });
    evVcBtn.addEventListener('click', () => {
      state.eventRole = 'vc';
      evVcBtn.classList.add('active');
      evStBtn.classList.remove('active');
      renderEventsTable();
    });
  }

  // Exportador CSV real para Google Drive / Sheets
  function downloadCSV(filename, rows) {
    if (!rows || !rows.length) return;
    const keys = Object.keys(rows[0]);
    const escapeCell = (v) => {
      const val = Array.isArray(v) ? v.join(' | ') : String(v ?? '');
      return `"${val.replace(/"/g, '""')}"`;
    };
    const csv = '\uFEFF' + [
      keys.join(','),
      ...rows.map((r) => keys.map((k) => escapeCell(r[k])).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function getTableRows(datasetKey) {
    if (datasetKey === 'mapCompanies') {
      return (window.OBSERVATORIO_MAP_DATA && window.OBSERVATORIO_MAP_DATA.companies) || [];
    }
    if (datasetKey === 'ccaaSummary') {
      return (window.OBSERVATORIO_MAP_DATA && window.OBSERVATORIO_MAP_DATA.ccaaSummary) || [];
    }
    return DATA[datasetKey] || [];
  }

  function renderDriveSchema() {
    const grid = document.getElementById('drive-schema-grid');
    if (grid) {
      grid.innerHTML = DATA.driveSchema.map((s) => {
        const count = getTableRows(s.datasetKey).length;
        return `
          <div class="subcard stack" style="justify-content:space-between;">
            <div>
              <div class="row-between" style="margin-bottom:0.35rem;">
                <span class="chip chip-accent">${esc(s.pk)}</span>
                <span class="mono text-subtle" style="font-size:0.68rem;">${count} filas</span>
              </div>
              <h4 class="mono" style="font-size:0.82rem;">${esc(s.tabla)}.csv</h4>
              <p style="font-size:0.78rem;color:var(--text-muted);margin-top:0.35rem;">${esc(s.desc)}</p>
              <div class="mono text-subtle" style="font-size:0.66rem;margin-top:0.4rem;">FK: ${esc(s.fk)}</div>
            </div>
            <button type="button" class="btn btn-accent" data-export-key="${esc(s.datasetKey)}" data-export-name="${esc(s.tabla)}">Descargar CSV ↓</button>
          </div>
        `;
      }).join('');

      grid.querySelectorAll('[data-export-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.exportKey;
          const name = btn.dataset.exportName;
          downloadCSV(name, getTableRows(key));
        });
      });
    }

    const tbody = document.getElementById('sources-tbody');
    if (tbody) {
      tbody.innerHTML = DATA.dataSources.map((src) => `
        <tr>
          <td><strong class="cell-primary">${esc(src.nombre)}</strong></td>
          <td>${esc(src.cobertura)}</td>
          <td>${esc(src.profundidad)}</td>
          <td class="mono text-accent">${esc(src.coste)}</td>
          <td>${esc(src.sesgo)}</td>
        </tr>
      `).join('');
    }
  }

  // =========================================================================
  // 8. ATRIBUCIONES SUTILES Y BIBLIOGRAFÍA COLAPSABLE (71 FUENTES)
  // =========================================================================
  function renderSectionSources() {
    document.querySelectorAll('[data-sources]').forEach((slot) => {
      const key = slot.dataset.sources;
      const list = (SOURCES.bySection && SOURCES.bySection[key]) || [];
      if (!list.length) return;
      slot.innerHTML = `<span>Fuentes:</span>` + list.map((s) => sourceLinkHtml(s.label, s.url)).join('<span>·</span>');
    });
  }

  function renderBibliography(filter = '') {
    const notesEl = document.getElementById('methodology-notes');
    if (notesEl && !notesEl.dataset.ready) {
      notesEl.innerHTML = (DATA.meta.salvedades || []).map((s, idx) => `
        <div style="font-size:0.76rem;color:var(--text-muted);"><span class="mono text-accent">0${idx + 1}.</span> ${esc(s)}</div>
      `).join('');
      notesEl.dataset.ready = '1';
    }
    const countEl = document.getElementById('bib-count');
    if (countEl) countEl.textContent = String(SOURCES.bibliography.length);
    const footerCountEl = document.getElementById('footer-bib-count');
    if (footerCountEl) footerCountEl.textContent = String(SOURCES.bibliography.length);

    const grid = document.getElementById('bib-grid');
    if (!grid) return;
    const q = filter.trim().toLowerCase();
    const list = SOURCES.bibliography.filter((b) => !q || b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q));
    grid.innerHTML = list.length ? list.map((b) => `
      <div class="bib-item">
        <span class="bib-num">[${String(b.id).padStart(2, '0')}]</span>
        <a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer" title="${esc(b.title)}">${esc(b.title)} ↗</a>
      </div>
    `).join('') : `<div class="mono text-subtle" style="font-size:0.72rem;">Sin referencias para ese filtro.</div>`;
  }

  const bibSearchEl = document.getElementById('bib-search');
  if (bibSearchEl) {
    bibSearchEl.addEventListener('input', (e) => renderBibliography(e.target.value));
  }

  const footerSourcesLink = document.getElementById('footer-sources-link');
  const globalSourcesDrawer = document.getElementById('global-sources-drawer');
  if (footerSourcesLink && globalSourcesDrawer) {
    footerSourcesLink.addEventListener('click', (e) => {
      e.preventDefault();
      globalSourcesDrawer.open = true;
      globalSourcesDrawer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // =========================================================================
  // 9. MAPA CALLEJERO DE ESPAÑA (17 CC. AA. · 3 CAPAS · LEAFLET + CLUSTER)
  // =========================================================================
  function initSpainMap() {
    const MAP_DATA = window.OBSERVATORIO_MAP_DATA;
    const mapContainer = document.getElementById('spain-leaflet-map');
    if (!MAP_DATA || !mapContainer) return;

    const companies = MAP_DATA.companies || [];
    const infra = MAP_DATA.infrastructure || [];
    const kpisEl = document.getElementById('map-kpis');
    const layerBar = document.getElementById('map-layer-filters');
    const ccaaSelect = document.getElementById('map-ccaa-filter');
    const searchInput = document.getElementById('map-search');
    const listEl = document.getElementById('map-company-list');
    const countEl = document.getElementById('map-visible-count');
    const resetBtn = document.getElementById('map-reset-btn');
    const fullscreenBtn = document.getElementById('map-fullscreen-btn');
    const wheelBtn = document.getElementById('map-wheel-toggle');
    const exportBtn = document.getElementById('map-export-btn');
    const mapWrap = document.getElementById('fenix-map-wrap');
    const zoomHint = document.getElementById('map-zoom-hint');

    document.querySelectorAll('[data-jump-tab="mapa"]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab('mapa'));
    });

    const layerDefs = [
      { id: 'Todas', label: 'Todas las startups' },
      { id: 'unicorns', label: 'Unicornios & Megarrondas' },
      { id: 'emergente_enisa', label: 'Capa A · Emergentes' },
      { id: 'scaleup_vc', label: 'Capa B · Scaleups VC' },
      { id: 'tech_consolidada', label: 'Capa C · Tech Consolidada' },
      { id: 'exits', label: 'Adquiridas / Filiales' },
      { id: 'lanzadera', label: `Lanzadera (${companies.filter((c) => c.programa === 'Lanzadera').length})` },
      { id: 'bind', label: `BIND (${companies.filter((c) => c.programa === 'BIND').length})` },
      { id: 'conector', label: `Conector (${companies.filter((c) => c.programa === 'Conector').length})` },
      { id: 'infraestructura', label: `Infraestructura (${infra.length})` }
    ];

    if (ccaaSelect) {
      const ccaas = ['Todas', ...Object.keys(MAP_DATA.countsByCCAA || {}).sort()];
      ccaaSelect.innerHTML = ccaas.map((c) => `<option value="${esc(c)}">${c === 'Todas' ? 'Toda España (17 CC. AA. + Ceuta/Melilla)' : esc(c)}</option>`).join('');
      ccaaSelect.addEventListener('change', (e) => {
        state.mapCCAA = e.target.value;
        updateMapView(true);
      });
    }

    function renderLayerButtons() {
      if (!layerBar) return;
      layerBar.innerHTML = layerDefs.map((l) => `
        <button type="button" class="filter-btn ${state.mapLayer === l.id ? 'active' : ''}" data-map-layer="${esc(l.id)}">${esc(l.label)}</button>
      `).join('');
      layerBar.querySelectorAll('[data-map-layer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.mapLayer = btn.dataset.mapLayer;
          renderLayerButtons();
          updateMapView(false);
        });
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.mapSearch = e.target.value;
        updateMapView(false);
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', () => downloadCSV('06_mapa_espana_geo', companies));
    }

    let map = null;
    let clusterGroup = null;
    let mapWheelAlways = false;
    let mapActive = false;
    let hintTimer = null;
    const markersById = new Map();

    function showZoomHint() {
      if (!zoomHint) return;
      zoomHint.classList.add('is-visible');
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => zoomHint.classList.remove('is-visible'), 1600);
    }

    function setMapActive(active) {
      mapActive = active;
      if (mapWrap) mapWrap.classList.toggle('is-map-active', active);
      if (map) {
        if (active || mapWheelAlways) map.scrollWheelZoom.enable();
        else map.scrollWheelZoom.disable();
      }
    }

    if (typeof window.L !== 'undefined') {
      map = window.L.map(mapContainer, {
        center: [40.25, -3.7],
        zoom: 6,
        minZoom: 5,
        maxZoom: 18,
        scrollWheelZoom: false,
        wheelPxPerZoomLevel: 90,
        attributionControl: false
      });

      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      if (typeof window.L.markerClusterGroup === 'function') {
        clusterGroup = window.L.markerClusterGroup({
          maxClusterRadius: 44,
          showCoverageOnHover: false,
          spiderfyOnMaxZoom: true,
          iconCreateFunction: (cluster) => {
            const children = cluster.getAllChildMarkers();
            const total = children.length;
            const vcCount = children.filter((m) => m.options && m.options.capa === 'scaleup_vc').length;
            const pct = total ? Math.round((vcCount / total) * 100) : 0;
            return window.L.divIcon({
              html: `<div class="fenix-cluster-ring" style="background: conic-gradient(#F25C1F 0% ${pct}%, rgba(242,242,240,0.38) ${pct}% 100%);"><div class="fenix-cluster-core">${total}</div></div>`,
              className: 'fenix-cluster-icon',
              iconSize: [40, 40]
            });
          }
        });
        map.addLayer(clusterGroup);
      } else {
        clusterGroup = window.L.layerGroup().addTo(map);
      }

      map.on('click', () => setMapActive(true));
      if (mapWrap) {
        mapWrap.addEventListener('pointerdown', () => setMapActive(true));
        mapWrap.addEventListener('wheel', (e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.deltaY < 0) map.zoomIn();
            else map.zoomOut();
            return;
          }
          if (!mapActive && !mapWheelAlways) {
            showZoomHint();
          }
        }, { passive: false });
      }

      document.addEventListener('click', (e) => {
        if (mapWrap && !mapWrap.contains(e.target) && !mapWrap.classList.contains('is-fullscreen')) {
          setMapActive(false);
        }
      });

      if (wheelBtn) {
        wheelBtn.addEventListener('click', () => {
          mapWheelAlways = !mapWheelAlways;
          if (mapWheelAlways) {
            map.scrollWheelZoom.enable();
            wheelBtn.textContent = 'Zoom rueda: SIEMPRE';
            wheelBtn.setAttribute('aria-pressed', 'true');
          } else {
            if (!mapActive) map.scrollWheelZoom.disable();
            wheelBtn.textContent = 'Zoom rueda: AUTO';
            wheelBtn.setAttribute('aria-pressed', 'false');
          }
        });
      }

      const fullscreenCloseBtn = document.getElementById('map-fullscreen-close');
      if (fullscreenBtn && mapWrap) {
        const toggleFullscreen = (forceState) => {
          const next = typeof forceState === 'boolean' ? forceState : !mapWrap.classList.contains('is-fullscreen');
          mapWrap.classList.toggle('is-fullscreen', next);
          fullscreenBtn.textContent = next ? 'Salir pantalla completa' : 'Pantalla completa';
          fullscreenBtn.setAttribute('aria-pressed', String(next));
          if (next) setMapActive(true);
          setTimeout(() => map.invalidateSize(), 120);
        };
        fullscreenBtn.addEventListener('click', () => toggleFullscreen());
        if (fullscreenCloseBtn) {
          fullscreenCloseBtn.addEventListener('click', () => toggleFullscreen(false));
        }
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && mapWrap.classList.contains('is-fullscreen')) {
            toggleFullscreen(false);
          }
        });
      }

      document.querySelectorAll('[data-map-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const z = Number(btn.dataset.mapZoom) || 6;
          map.setZoom(z);
          setMapActive(true);
        });
      });

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          map.flyTo([40.25, -3.7], 6, { duration: 0.6 });
        });
      }

      window.__fenixRefreshMap = () => {
        if (map) map.invalidateSize();
      };
    }

    function domainFromUrl(url) {
      try {
        return new URL(url).hostname.replace(/^www\./, '');
      } catch {
        return '';
      }
    }

    function verticalSvgFor(vertical) {
      const v = String(vertical || '').toLowerCase();
      if (v.includes('space') || v.includes('aeroespacial')) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/></svg>';
      }
      if (v.includes('biotech') || v.includes('salud') || v.includes('medtech') || v.includes('food')) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v16M4 12h16"/></svg>';
      }
      if (v.includes('ciber') || v.includes('defensa')) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 5-3.5 8.5-7 9.5C8.5 20.5 5 17 5 12V6l7-3z"/></svg>';
      }
      if (v.includes('robótica') || v.includes('cuántica') || v.includes('iot') || v.includes('deep')) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>';
      }
      if (v.includes('ia') || v.includes('datos') || v.includes('adtech')) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6"/></svg>';
      }
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 17l6-6 4 4 6-8"/><path d="M15 7h5v5"/></svg>';
    }

    function statusBadgeFor(c) {
      if (c.estado === 'Unicornio') {
        return {
          cls: 'fenix-status-badge',
          html: '<img src="src/logo_unicorn-bg.png" alt="Unicornio" />'
        };
      }
      if (c.estado === 'Adquirida / Filial') {
        return {
          cls: 'fenix-status-badge',
          html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M10 7h7v7"/></svg>'
        };
      }
      if (c.capa === 'tech_consolidada') {
        return {
          cls: 'fenix-status-badge fenix-status-badge--tech',
          html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 3l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/></svg>'
        };
      }
      if (c.capa === 'emergente_enisa') {
        return {
          cls: 'fenix-status-badge fenix-status-badge--enisa',
          html: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>'
        };
      }
      return {
        cls: 'fenix-status-badge',
        html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>'
      };
    }

    function pinVariantClassFor(c) {
      if (c.estado === 'Unicornio') return 'fenix-logo-pin fenix-logo-pin--unicorn';
      if (c.estado === 'Adquirida / Filial') return 'fenix-logo-pin fenix-logo-pin--exit';
      if (c.capa === 'emergente_enisa') return 'fenix-logo-pin fenix-logo-pin--enisa';
      if (c.capa === 'tech_consolidada') return 'fenix-logo-pin fenix-logo-pin--tech';
      return 'fenix-logo-pin fenix-logo-pin--vc';
    }

    function markerHtmlFor(c) {
      const domain = domainFromUrl(c.url);
      const fallbackSvg = verticalSvgFor(c.vertical);
      const badge = statusBadgeFor(c);
      const logoHtml = domain
        ? `<img class="fenix-pin-img" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span class="fenix-pin-fallback" style="display:none;">${fallbackSvg}</span>`
        : `<span class="fenix-pin-fallback">${fallbackSvg}</span>`;
      return `
        <div class="${pinVariantClassFor(c)}" title="${esc(c.nombre)}">
          ${logoHtml}
          <span class="${badge.cls}">${badge.html}</span>
        </div>
      `;
    }

    function layerLabelFor(c) {
      if (c.capa === 'infraestructura') return 'Capa D · Infraestructura (CEEI / APTE / Hub)';
      if (c.capa === 'emergente_enisa') return 'Capa A · Emergente / ENISA';
      if (c.capa === 'tech_consolidada') return 'Capa C · Tech Consolidada';
      return 'Capa B · Scaleup / VC';
    }

    function getFilteredCompanies() {
      const q = state.mapSearch.trim().toLowerCase();
      const sourceList = state.mapLayer === 'infraestructura' ? infra : companies;
      return sourceList.filter((c) => {
        const okLayer = state.mapLayer === 'Todas'
          || state.mapLayer === 'infraestructura'
          || (state.mapLayer === 'lanzadera' && c.programa === 'Lanzadera')
          || (state.mapLayer === 'bind' && c.programa === 'BIND')
          || (state.mapLayer === 'conector' && c.programa === 'Conector')
          || (state.mapLayer === 'unicorns' && (c.estado === 'Unicornio' || /M\$|M€/.test(c.hito_valoracion || '')))
          || (state.mapLayer === 'exits' && c.estado === 'Adquirida / Filial')
          || c.capa === state.mapLayer;
        const okCCAA = state.mapCCAA === 'Todas' || c.ccaa === state.mapCCAA;
        const okQ = !q || [c.nombre, c.municipio, c.provincia, c.ccaa, c.direccion, c.vertical, c.lider]
          .some((x) => String(x || '').toLowerCase().includes(q));
        return okLayer && okCCAA && okQ;
      });
    }

    function renderMapKPIs(filtered) {
      if (!kpisEl) return;
      const ccaas = new Set(filtered.map((c) => c.ccaa)).size;
      const provs = new Set(filtered.map((c) => c.provincia)).size;
      const exactCount = filtered.filter((c) => c.precision_geo === 'exacta').length;
      const totalBase = state.mapLayer === 'infraestructura' ? infra.length : companies.length;
      kpisEl.innerHTML = `
        <div class="kpi-card">
          <div class="kpi-label">${state.mapLayer === 'infraestructura' ? 'Nodos soporte en mapa' : 'Empresas en mapa'}</div>
          <div class="kpi-value">${filtered.length}</div>
          <div class="kpi-delta">de ${totalBase} totales</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Territorios cubiertos</div>
          <div class="kpi-value">${ccaas}/19</div>
          <div class="kpi-delta">17 CC. AA. + Ceuta/Melilla · ${provs} prov.</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Precisión calle exacta</div>
          <div class="kpi-value">${exactCount}</div>
          <div class="kpi-delta">CartoCiudad IGN / OSM</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Cobertura nacional</div>
          <div class="kpi-value">3 Capas</div>
          <div class="kpi-delta">ENISA · VC · Bootstrapped</div>
        </div>
      `;
    }

    const LIST_PAGE_SIZE = 80;
    let listLimit = LIST_PAGE_SIZE;

    function renderCompanyList(filtered) {
      if (!listEl) return;
      if (!filtered.length) {
        listEl.innerHTML = `<div class="mono text-subtle" style="padding:1rem;font-size:0.74rem;">Sin empresas para ese filtro.</div>`;
        return;
      }
      const visible = filtered.slice(0, listLimit);
      const remaining = filtered.length - visible.length;
      const cardsHtml = visible.map((c) => `
          <button type="button" class="map-item-card ${state.selectedMapId === c.id ? 'is-selected' : ''}" data-map-id="${esc(c.id)}">
            <div class="map-item-top">
              <span class="map-item-name">${esc(c.nombre)}</span>
              <span class="chip ${c.estado === 'Unicornio' ? 'chip-accent' : ''}">${esc(c.estado)}</span>
            </div>
            <div class="map-item-sub">${esc(c.municipio)} (${esc(c.provincia)}) · ${esc(c.vertical)}</div>
            <div class="map-item-hito">${esc(c.hito_valoracion)}</div>
          </button>
        `).join('');
      const moreHtml = remaining > 0
        ? `<button type="button" id="map-list-more" class="filter-btn" style="width:100%;margin-top:0.5rem;justify-content:center;">Mostrar ${Math.min(LIST_PAGE_SIZE, remaining)} más (${remaining} restantes)</button>`
        : '';
      listEl.innerHTML = cardsHtml + moreHtml;

      listEl.querySelectorAll('[data-map-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.mapId;
          const company = filtered.find((x) => x.id === id);
          if (!company) return;
          state.selectedMapId = id;
          listEl.querySelectorAll('.map-item-card').forEach((el) => el.classList.toggle('is-selected', el.dataset.mapId === id));

          if (map) {
            const marker = markersById.get(id);
            const targetZoom = company.precision_geo === 'exacta' ? 16 : 13;
            map.flyTo([company.lat, company.lng], targetZoom, { duration: 0.55 });
            if (marker) {
              if (clusterGroup && typeof clusterGroup.zoomToShowLayer === 'function') {
                clusterGroup.zoomToShowLayer(marker, () => marker.openPopup());
              } else {
                setTimeout(() => marker.openPopup(), 350);
              }
            }
          }
        });
      });

      const moreBtn = document.getElementById('map-list-more');
      if (moreBtn) {
        moreBtn.addEventListener('click', () => {
          listLimit += LIST_PAGE_SIZE;
          renderCompanyList(filtered);
        });
      }
    }

    function updateMapView(fitBounds) {
      const filtered = getFilteredCompanies();
      renderMapKPIs(filtered);

      if (countEl) countEl.textContent = `${filtered.length} empresas`;

      if (map && clusterGroup) {
        clusterGroup.clearLayers();
        markersById.clear();

        const bounds = [];
        filtered.forEach((c) => {
          const icon = window.L.divIcon({
            className: 'fenix-pin-wrap',
            html: markerHtmlFor(c),
            iconSize: [34, 34],
            iconAnchor: [17, 17]
          });
          const precisionBadge = c.precision_geo === 'exacta'
            ? 'Calle verificada'
            : (c.precision_geo === 'programa' ? `Sede programa ${c.programa || 'aceleradora'}` : 'Centroide municipio');
          const popupHtml = `
            <div class="fenix-popup-title">${esc(c.nombre)}</div>
            <div class="fenix-popup-meta">${esc(layerLabelFor(c))} · ${esc(c.estado)}</div>
            <div class="fenix-popup-addr">${esc(c.direccion)} (${esc(c.municipio)}, ${esc(c.provincia)})<br><span style="opacity:0.75;">Geo: ${esc(precisionBadge)} · ${esc(c.geocoder || 'IGN/OSM')}</span></div>
            <div style="font-size:0.75rem;color:#F2F2F0;margin-bottom:0.4rem;"><strong>Hito:</strong> ${esc(c.hito_valoracion)}</div>
            <div style="font-size:0.7rem;">${sourceLinkHtml(c.fuente_dato, c.url)}</div>
          `;
          const marker = window.L.marker([c.lat, c.lng], { icon, capa: c.capa })
            .bindPopup(popupHtml)
            .bindTooltip(c.nombre, { className: 'fenix-tooltip', direction: 'top', offset: [0, -18] });
          clusterGroup.addLayer(marker);
          markersById.set(c.id, marker);
          bounds.push([c.lat, c.lng]);
        });

        if (fitBounds && bounds.length > 0) {
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
        }
      }

      listLimit = LIST_PAGE_SIZE;
      renderCompanyList(filtered);
    }

    renderLayerButtons();
    updateMapView(false);
  }

  // =========================================================================
  // 08 // DOMADOR DE UNICORNIO (CEOs, FUNDADORES Y PERFILES SINGULARES)
  // =========================================================================
  function initPerfilesUnicornio() {
    const perfiles = DATA.perfilesUnicornio || [];
    const categorias = DATA.perfilesUnicornioCategories || [];
    const mapContainer = document.getElementById('perfiles-map');
    if (!mapContainer) return;

    const kpisEl = document.getElementById('perfiles-kpis');
    const catBar = document.getElementById('perfiles-cat-filters');
    const ccaaSelect = document.getElementById('perfiles-ccaa-filter');
    const modSelect = document.getElementById('perfiles-modalidad-filter');
    const searchInput = document.getElementById('perfiles-search');
    const listEl = document.getElementById('perfiles-list');
    const countEl = document.getElementById('perfiles-visible-count');
    const resetBtn = document.getElementById('perfiles-reset-btn');
    const fullscreenBtn = document.getElementById('perfiles-fullscreen-btn');
    const fullscreenCloseBtn = document.getElementById('perfiles-fullscreen-close');
    const wheelBtn = document.getElementById('perfiles-wheel-toggle');
    const exportBtn = document.getElementById('perfiles-export-btn');
    const mapWrap = document.getElementById('perfiles-map-wrap');
    const zoomHint = document.getElementById('perfiles-zoom-hint');

    if (ccaaSelect) {
      const ccaas = ['Todas', ...Array.from(new Set(perfiles.map((p) => p.ccaa))).sort()];
      ccaaSelect.innerHTML = ccaas.map((c) => `<option value="${esc(c)}">${c === 'Todas' ? 'Todas las zonas (CC. AA.)' : esc(c)}</option>`).join('');
      ccaaSelect.addEventListener('change', (e) => {
        state.perfilCCAA = e.target.value;
        updatePerfilesView(true);
      });
    }

    if (modSelect) {
      modSelect.addEventListener('change', (e) => {
        state.perfilModalidad = e.target.value;
        updatePerfilesView(false);
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.perfilSearch = e.target.value;
        updatePerfilesView(false);
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', () => downloadCSV('09_domador_unicornio', perfiles));
    }

    function renderCategoryButtons() {
      if (!catBar) return;
      const defs = [
        { id: 'Todas', label: `Todos (${perfiles.length})` },
        ...categorias.map((cat) => ({
          id: cat,
          label: `${cat} (${perfiles.filter((p) => p.categoria === cat).length})`
        }))
      ];
      catBar.innerHTML = defs.map((d) => `
        <button type="button" class="filter-btn ${state.perfilCategoria === d.id ? 'active' : ''}" data-perfil-cat="${esc(d.id)}">${esc(d.label)}</button>
      `).join('');
      catBar.querySelectorAll('[data-perfil-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.perfilCategoria = btn.dataset.perfilCat;
          renderCategoryButtons();
          updatePerfilesView(false);
        });
      });
    }

    let map = null;
    let clusterGroup = null;
    let mapWheelAlways = false;
    let mapActive = false;
    let hintTimer = null;
    const markersById = new Map();

    function showZoomHint() {
      if (!zoomHint) return;
      zoomHint.classList.add('is-visible');
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => zoomHint.classList.remove('is-visible'), 1600);
    }

    function setMapActive(active) {
      mapActive = active;
      if (mapWrap) mapWrap.classList.toggle('is-map-active', active);
      if (map) {
        if (active || mapWheelAlways) map.scrollWheelZoom.enable();
        else map.scrollWheelZoom.disable();
      }
    }

    if (typeof window.L !== 'undefined') {
      map = window.L.map(mapContainer, {
        center: [40.25, -3.7],
        zoom: 6,
        minZoom: 5,
        maxZoom: 18,
        scrollWheelZoom: false,
        wheelPxPerZoomLevel: 90,
        attributionControl: false
      });

      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      if (typeof window.L.markerClusterGroup === 'function') {
        clusterGroup = window.L.markerClusterGroup({
          maxClusterRadius: 42,
          showCoverageOnHover: false,
          spiderfyOnMaxZoom: true,
          iconCreateFunction: (cluster) => window.L.divIcon({
            html: `<div class="fenix-cluster-ring" style="background: conic-gradient(#F25C1F 0% 100%);"><div class="fenix-cluster-core">${cluster.getChildCount()}</div></div>`,
            className: 'fenix-cluster-icon',
            iconSize: [40, 40]
          })
        });
        map.addLayer(clusterGroup);
      } else {
        clusterGroup = window.L.layerGroup().addTo(map);
      }

      map.on('click', () => setMapActive(true));
      if (mapWrap) {
        mapWrap.addEventListener('pointerdown', () => setMapActive(true));
        mapWrap.addEventListener('wheel', (e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.deltaY < 0) map.zoomIn();
            else map.zoomOut();
            return;
          }
          if (!mapActive && !mapWheelAlways) showZoomHint();
        }, { passive: false });
      }

      document.addEventListener('click', (e) => {
        if (mapWrap && !mapWrap.contains(e.target) && !mapWrap.classList.contains('is-fullscreen')) {
          setMapActive(false);
        }
      });

      if (wheelBtn) {
        wheelBtn.addEventListener('click', () => {
          mapWheelAlways = !mapWheelAlways;
          if (mapWheelAlways) {
            map.scrollWheelZoom.enable();
            wheelBtn.textContent = 'Zoom rueda: SIEMPRE';
            wheelBtn.setAttribute('aria-pressed', 'true');
          } else {
            if (!mapActive) map.scrollWheelZoom.disable();
            wheelBtn.textContent = 'Zoom rueda: AUTO';
            wheelBtn.setAttribute('aria-pressed', 'false');
          }
        });
      }

      if (fullscreenBtn && mapWrap) {
        const toggleFullscreen = (forceState) => {
          const next = typeof forceState === 'boolean' ? forceState : !mapWrap.classList.contains('is-fullscreen');
          mapWrap.classList.toggle('is-fullscreen', next);
          fullscreenBtn.textContent = next ? 'Salir pantalla completa' : 'Pantalla completa';
          fullscreenBtn.setAttribute('aria-pressed', String(next));
          if (next) setMapActive(true);
          setTimeout(() => map.invalidateSize(), 120);
        };
        fullscreenBtn.addEventListener('click', () => toggleFullscreen());
        if (fullscreenCloseBtn) fullscreenCloseBtn.addEventListener('click', () => toggleFullscreen(false));
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && mapWrap.classList.contains('is-fullscreen')) toggleFullscreen(false);
        });
      }

      document.querySelectorAll('[data-perfiles-zoom]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const z = Number(btn.dataset.perfilesZoom) || 6;
          map.setZoom(z);
          setMapActive(true);
        });
      });

      if (resetBtn) {
        resetBtn.addEventListener('click', () => map.flyTo([40.25, -3.7], 6, { duration: 0.6 }));
      }

      window.__fenixRefreshPerfilesMap = () => {
        if (map) map.invalidateSize();
      };
    }

    const LIST_PAGE_SIZE = 80;
    let perfilesListLimit = LIST_PAGE_SIZE;

    function isValidHttpUrl(url) {
      return typeof url === 'string' && /^https?:\/\/\S+$/i.test(url.trim());
    }

    function isValidEmail(email) {
      return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    }

    function getFilteredPerfiles() {
      const q = state.perfilSearch.trim().toLowerCase();
      return perfiles.filter((p) => {
        const okCat = state.perfilCategoria === 'Todas' || p.categoria === state.perfilCategoria;
        const okCCAA = state.perfilCCAA === 'Todas' || p.ccaa === state.perfilCCAA;
        const okMod = state.perfilModalidad === 'Todas' || p.modalidad === state.perfilModalidad;
        const haystack = [
          p.id, p.map_id, p.nombre, p.ceo_o_fundadores, p.cargo, p.empresa,
          p.categoria, p.especialidad, p.particularidad,
          p.municipio, p.provincia, p.ccaa, p.modalidad, p.disponibilidad,
          p.web, p.email, p.contacto_url, p.linkedin, p.linkedin_empresa,
          p.x_twitter, p.instagram, p.tiktok, p.youtube, p.github,
          ...(p.tags || [])
        ];
        const okQ = !q || haystack.some((x) => String(x || '').toLowerCase().includes(q));
        return okCat && okCCAA && okMod && okQ;
      });
    }

    function contactLinksHtml(p) {
      const links = [];
      const addUrl = (label, raw) => {
        if (isValidHttpUrl(raw)) {
          links.push(`<a class="source-link" href="${esc(raw.trim())}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`);
        }
      };
      addUrl('Web', p.web);
      if (isValidEmail(p.email)) {
        links.push(`<a class="source-link" href="mailto:${esc(p.email.trim())}">Email ↗</a>`);
      }
      addUrl('Contacto', p.contacto_url);
      addUrl('LinkedIn CEO', p.linkedin);
      addUrl('LinkedIn Empresa', p.linkedin_empresa);
      addUrl('X', p.x_twitter);
      addUrl('Instagram', p.instagram);
      addUrl('TikTok', p.tiktok);
      addUrl('YouTube', p.youtube);
      addUrl('GitHub', p.github);
      return links.join('');
    }

    function formatPerfilSubtitle(p) {
      return [p.ceo_o_fundadores, p.cargo, p.empresa].filter(Boolean).join(' · ') || p.especialidad || '';
    }

    function renderPerfilesKPIs(filtered) {
      if (!kpisEl) return;
      const cats = new Set(filtered.map((p) => p.categoria)).size;
      const ccaas = new Set(filtered.map((p) => p.ccaa)).size;
      const conContacto = filtered.filter((p) => p.linkedin || p.linkedin_empresa || p.email || p.contacto_url || p.web).length;
      kpisEl.innerHTML = `
        <div class="kpi-card">
          <div class="kpi-label">Perfiles Domador</div>
          <div class="kpi-value">${filtered.length}</div>
          <div class="kpi-delta">de ${perfiles.length} verificados</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Categorías activas</div>
          <div class="kpi-value">${cats}</div>
          <div class="kpi-delta">de ${categorias.length} definidas</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Zonas cubiertas</div>
          <div class="kpi-value">${ccaas}</div>
          <div class="kpi-delta">CC. AA. + remoto nacional</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Con LinkedIn / Contacto</div>
          <div class="kpi-value">${conContacto}</div>
          <div class="kpi-delta">LinkedIn / Web / Email / Redes</div>
        </div>
      `;
    }

    function renderPerfilesList(filtered) {
      if (!listEl) return;
      if (!filtered.length) {
        listEl.innerHTML = `<div class="mono text-subtle" style="padding:1rem;font-size:0.74rem;">Sin perfiles para ese filtro.</div>`;
        return;
      }

      const prevScroll = perfilesListLimit > LIST_PAGE_SIZE ? listEl.scrollTop : 0;
      const visible = filtered.slice(0, perfilesListLimit);
      const remaining = filtered.length - visible.length;

      const cardsHtml = visible.map((p) => {
        const subtitle = formatPerfilSubtitle(p);
        const linksHtml = contactLinksHtml(p);
        return `
          <div class="map-item-card ${state.selectedPerfilId === p.id ? 'is-selected' : ''}" data-perfil-id="${esc(p.id)}" role="button" tabindex="0">
            <div class="map-item-top">
              <span class="map-item-name">${esc(p.nombre)}</span>
              <span class="chip chip-accent">${esc(p.categoria)}</span>
            </div>
            <div class="map-item-sub">${esc(p.municipio)} (${esc(p.provincia)}) · ${esc(p.modalidad)}</div>
            ${subtitle ? `<div class="map-item-hito">${esc(subtitle)}</div>` : ''}
            ${linksHtml ? `<div class="perfil-links">${linksHtml}</div>` : ''}
          </div>
        `;
      }).join('');

      const moreHtml = remaining > 0
        ? `<button type="button" id="perfiles-list-more" class="filter-btn" style="width:100%;margin-top:0.5rem;justify-content:center;">Mostrar ${Math.min(LIST_PAGE_SIZE, remaining)} más (${remaining} restantes)</button>`
        : '';

      listEl.innerHTML = cardsHtml + moreHtml;
      if (prevScroll > 0) listEl.scrollTop = prevScroll;

      listEl.querySelectorAll('[data-perfil-id]').forEach((card) => {
        const selectPerfil = () => {
          const id = card.dataset.perfilId;
          const perfil = filtered.find((x) => x.id === id);
          if (!perfil) return;
          state.selectedPerfilId = id;
          listEl.querySelectorAll('.map-item-card').forEach((el) => el.classList.toggle('is-selected', el.dataset.perfilId === id));
          if (map) {
            const marker = markersById.get(id);
            const targetZoom = perfil.precision_geo === 'exacta' ? 16 : 13;
            map.flyTo([perfil.lat, perfil.lng], targetZoom, { duration: 0.55 });
            if (marker) {
              if (clusterGroup && typeof clusterGroup.zoomToShowLayer === 'function') {
                clusterGroup.zoomToShowLayer(marker, () => marker.openPopup());
              } else {
                setTimeout(() => marker.openPopup(), 350);
              }
            }
          }
        };
        card.addEventListener('click', (e) => {
          if (e.target.closest('a')) return;
          selectPerfil();
        });
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectPerfil();
          }
        });
      });

      const moreBtn = document.getElementById('perfiles-list-more');
      if (moreBtn) {
        moreBtn.addEventListener('click', () => {
          perfilesListLimit += LIST_PAGE_SIZE;
          renderPerfilesList(filtered);
        });
      }
    }

    function updatePerfilesView(fitBounds) {
      const filtered = getFilteredPerfiles();
      renderPerfilesKPIs(filtered);
      if (countEl) countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'perfil' : 'perfiles'}`;

      if (map && clusterGroup) {
        clusterGroup.clearLayers();
        markersById.clear();

        const bounds = [];
        filtered.forEach((p) => {
          const icon = window.L.divIcon({
            className: 'fenix-pin-wrap',
            html: `<div class="fenix-logo-pin fenix-logo-pin--unicorn" title="${esc(p.nombre)}"><img class="fenix-pin-img" src="src/logo_unicorn-bg.png" alt="${esc(p.nombre)}" /><span class="fenix-status-badge"><img src="src/logo_unicorn-bg.png" alt="" /></span></div>`,
            iconSize: [34, 34],
            iconAnchor: [17, 17]
          });
          const subtitle = formatPerfilSubtitle(p);
          const linksHtml = contactLinksHtml(p);
          const precisionLabel = p.precision_geo === 'exacta'
            ? 'Calle verificada'
            : (p.precision_geo === 'municipio' ? 'Centroide municipio' : '');
          const geoSuffix = precisionLabel ? `<br><span style="opacity:0.75;">Geo: ${esc(precisionLabel)}</span>` : '';
          const contactRow = linksHtml
            ? `<div style="font-size:0.7rem;"><strong class="mono" style="font-size:0.66rem;color:var(--text-muted);">Contacto:</strong><div class="perfil-links">${linksHtml}</div></div>`
            : `<div style="font-size:0.68rem;color:var(--text-subtle);">Sin canales públicos verificados</div>`;

          const popupHtml = `
            <div class="fenix-popup-title">${esc(p.nombre)}</div>
            ${subtitle && subtitle !== p.nombre ? `<div style="font-size:0.73rem;color:var(--text-muted);margin-bottom:0.25rem;">${esc(subtitle)}</div>` : ''}
            <div class="fenix-popup-meta">${esc(p.categoria)} · ${esc(p.modalidad)}</div>
            <div class="fenix-popup-addr">${esc(p.municipio)} (${esc(p.provincia)}, ${esc(p.ccaa)})${geoSuffix}</div>
            <div style="font-size:0.75rem;color:#F2F2F0;margin-bottom:0.45rem;">${esc(p.particularidad)}</div>
            ${contactRow}
          `;
          const marker = window.L.marker([p.lat, p.lng], { icon })
            .bindPopup(popupHtml)
            .bindTooltip(`${p.nombre} · ${p.categoria}`, { className: 'fenix-tooltip', direction: 'top', offset: [0, -18] });
          clusterGroup.addLayer(marker);
          markersById.set(p.id, marker);
          bounds.push([p.lat, p.lng]);
        });

        if (fitBounds && bounds.length > 0) {
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 11 });
        }
      }

      perfilesListLimit = LIST_PAGE_SIZE;
      renderPerfilesList(filtered);
    }

    renderCategoryButtons();
    updatePerfilesView(false);
  }

  // =========================================================================
  // INICIALIZACIÓN
  // =========================================================================
  renderActors();
  renderKPIs();
  renderHubsSVG();
  renderVerticals();
  renderStartupFilters();
  renderStartupsTable();
  initSpainMap();
  initPerfilesUnicornio();

  updateRoundCalculator();
  updateMatcher();
  updateTaxSimulator();

  renderInvestorFilters();
  renderInvestorsTable();
  updateInvestorCalc();
  renderBenchmarks();

  renderAccelFilters();
  renderAccelTable();
  renderSpinouts();

  renderEuInc();
  renderCoalitions();

  renderEventFilters();
  renderEventsTable();
  renderDriveSchema();

  renderSectionSources();
  renderBibliography();

  const initHash = window.location.hash.replace('#', '');
  if (initHash) switchTab(initHash, false);
})();
