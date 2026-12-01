/* ==========================================================================
   NASA IMS Bearings — 18-Slide Interactive KDD Deck (apresentacao.js)
   Renders 1 focused real-data ECharts figure per slide + 4 micro-interactions
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.KDD_SLIDES_DATA;
  const COLORS = {
    ink: '#0F2942',
    inkSec: '#27425D',
    muted: '#486581',
    grid: '#E2E9F0',
    teal: '#0B6E64',
    tealSoft: 'rgba(11, 110, 100, 0.11)',
    vermilion: '#B52F20',
    vermilionSoft: 'rgba(181, 47, 32, 0.10)',
    amber: '#995405',
    amberSoft: 'rgba(153, 84, 5, 0.14)',
    indigo: '#33429E',
    indigoSoft: 'rgba(51, 66, 158, 0.10)',
    slateSoft: 'rgba(148, 163, 184, 0.22)'
  };

  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  const railStages = Array.from(document.querySelectorAll('.rail-stage'));
  const railCounter = document.getElementById('railCounter');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnOverview = document.getElementById('btnOverview');
  const btnCloseOverview = document.getElementById('btnCloseOverview');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const overviewOverlay = document.getElementById('overviewOverlay');
  const overviewGrid = document.getElementById('overviewGrid');

  let currentSlide = 1;
  const charts = {};

  // Dynamic states for the 3 chart micro-interactions
  let slide9Mode = 'time';   // 'time' | 'fft'
  let slide10Mode = 'raw';   // 'raw' | 'zscore'
  let slide14Snap = '100';   // '100' | '532' | '950'

  const STAGE_ORDER = ['abertura', 'selecao', 'preproc', 'transf', 'mineracao', 'avaliacao'];

  // ── 1. Navigation & Overview Drawer ───────────────────────────────────────
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function buildOverview() {
    overviewGrid.innerHTML = '';
    slides.forEach((s, i) => {
      const num = i + 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ov-item' + (num === currentSlide ? ' current' : '');
      btn.innerHTML = `
        <div class="ov-meta"><span>SLIDE ${pad2(num)}</span><span>${s.dataset.stage.toUpperCase()}</span></div>
        <div class="ov-title">${s.dataset.title}</div>
      `;
      btn.addEventListener('click', () => {
        goToSlide(num);
        overviewOverlay.classList.remove('open');
      });
      overviewGrid.appendChild(btn);
    });
  }

  function updateRail(stage) {
    const curIdx = STAGE_ORDER.indexOf(stage);
    railStages.forEach((btn) => {
      const idx = STAGE_ORDER.indexOf(btn.dataset.stage);
      btn.classList.toggle('active', idx === curIdx);
      btn.classList.toggle('visited', idx < curIdx);
    });
  }

  function goToSlide(num, pushHash = true) {
    const target = Math.max(1, Math.min(totalSlides, num));
    currentSlide = target;

    slides.forEach((s, i) => {
      s.classList.toggle('active', i + 1 === currentSlide);
    });

    const activeEl = slides[currentSlide - 1];
    updateRail(activeEl.dataset.stage);
    railCounter.textContent = `${pad2(currentSlide)} / ${pad2(totalSlides)}`;
    btnPrev.disabled = currentSlide === 1;
    btnNext.disabled = currentSlide === totalSlides;

    if (pushHash) {
      history.replaceState(null, '', `#slide-${currentSlide}`);
    }

    // Render / resize the chart belonging to this slide once visible
    requestAnimationFrame(() => {
      renderChartForSlide(currentSlide);
    });
  }

  btnPrev.addEventListener('click', () => goToSlide(currentSlide - 1));
  btnNext.addEventListener('click', () => goToSlide(currentSlide + 1));
  document.getElementById('railHome').addEventListener('click', (e) => {
    e.preventDefault();
    goToSlide(1);
  });

  railStages.forEach((btn) => {
    btn.addEventListener('click', () => goToSlide(Number(btn.dataset.jump)));
  });

  document.querySelectorAll('.kdd-node').forEach((node) => {
    node.addEventListener('click', () => goToSlide(Number(node.dataset.jump)));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goToSlide(Number(node.dataset.jump));
      }
    });
  });

  btnOverview.addEventListener('click', () => {
    buildOverview();
    overviewOverlay.classList.toggle('open');
  });
  btnCloseOverview.addEventListener('click', () => overviewOverlay.classList.remove('open'));

  btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'Escape' && overviewOverlay.classList.contains('open')) {
      overviewOverlay.classList.remove('open');
      return;
    }
    if (e.key === 'g' || e.key === 'G') {
      buildOverview();
      overviewOverlay.classList.toggle('open');
      return;
    }
    if (e.key === 'f' || e.key === 'F') {
      btnFullscreen.click();
      return;
    }
    if (overviewOverlay.classList.contains('open')) return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      if (e.target.tagName === 'BUTTON') return;
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    }
  });

  window.addEventListener('resize', () => {
    Object.values(charts).forEach((ch) => ch && ch.resize());
  });

  // ── 2. Interactive Zero-Jargon Glossary Chips & Clickable Formulas ────────
  document.querySelectorAll('[data-glossary-group]').forEach((group) => {
    const chips = group.querySelectorAll('.g-chip');
    const readout = group.querySelector('.glossary-def');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        if (readout) {
          readout.innerHTML = `<strong>${chip.dataset.term}:</strong> ${chip.dataset.def}`;
        }
      });
    });
  });

  document.querySelectorAll('.formula-interactive').forEach((box) => {
    const terms = box.querySelectorAll('.f-term');
    const readout = box.querySelector('.formula-readout');
    terms.forEach((btn) => {
      btn.addEventListener('click', () => {
        terms.forEach((t) => t.classList.remove('active'));
        btn.classList.add('active');
        if (readout) {
          readout.innerHTML = `<strong>${btn.textContent.trim()}:</strong> ${btn.dataset.info}`;
        }
      });
    });
  });

  // ── 3. Slide 12 Architectural SVG: Hourglass Autoencoder 11->32->16->4->16->32->11 ──
  function drawAutoencoderSvg() {
    const svg = document.getElementById('aeArchSvg');
    if (!svg || svg.childElementCount > 0) return;

    const layers = [
      { label: 'Entrada x', sub: '11', count: 11, x: 52, color: COLORS.ink },
      { label: 'Oculta 1', sub: '32 · GELU', count: 9, x: 152, color: COLORS.teal },
      { label: 'Oculta 2', sub: '16 · GELU', count: 7, x: 248, color: COLORS.teal },
      { label: 'Latente z', sub: '4 (Gargalo)', count: 4, x: 340, color: COLORS.indigo },
      { label: 'Oculta 3', sub: '16 · GELU', count: 7, x: 432, color: COLORS.vermilion },
      { label: 'Oculta 4', sub: '32 · GELU', count: 9, x: 528, color: COLORS.vermilion },
      { label: 'Saída x̂', sub: '11', count: 11, x: 628, color: COLORS.ink }
    ];

    const getYs = (count) => {
      const span = Math.min(280, (count - 1) * 28);
      const top = 190 - span / 2;
      return Array.from({ length: count }, (_, i) =>
        count === 1 ? 190 : top + (i * span) / (count - 1)
      );
    };

    const parts = [];

    // Subtle zone brackets (Encoder / Bottleneck / Decoder)
    parts.push(`<rect x="115" y="16" width="170" height="24" fill="${COLORS.tealSoft}"/>`);
    parts.push(`<text x="200" y="32" text-anchor="middle" font-family="JetBrains Mono" font-size="11" font-weight="700" fill="${COLORS.teal}">ENCODER (COMPRIME)</text>`);

    parts.push(`<rect x="294" y="16" width="92" height="24" fill="${COLORS.indigoSoft}"/>`);
    parts.push(`<text x="340" y="32" text-anchor="middle" font-family="JetBrains Mono" font-size="11" font-weight="700" fill="${COLORS.indigo}">GARGALO</text>`);

    parts.push(`<rect x="395" y="16" width="170" height="24" fill="${COLORS.vermilionSoft}"/>`);
    parts.push(`<text x="480" y="32" text-anchor="middle" font-family="JetBrains Mono" font-size="11" font-weight="700" fill="${COLORS.vermilion}">DECODER (RECONSTRÓI)</text>`);

    // Bottleneck vertical guide box
    parts.push(`<rect x="312" y="122" width="56" height="136" fill="${COLORS.indigoSoft}" stroke="${COLORS.indigo}" stroke-width="1.5" stroke-dasharray="4 3"/>`);

    // Connections
    for (let l = 0; l < layers.length - 1; l++) {
      const y1s = getYs(layers[l].count);
      const y2s = getYs(layers[l + 1].count);
      for (const y1 of y1s) {
        for (const y2 of y2s) {
          parts.push(`<line x1="${layers[l].x}" y1="${y1}" x2="${layers[l + 1].x}" y2="${y2}" stroke="#CBD6E2" stroke-width="0.8"/>`);
        }
      }
    }

    // Nodes & Labels
    layers.forEach((L) => {
      const ys = getYs(L.count);
      const r = L.count === 4 ? 8.5 : 6;
      ys.forEach((y) => {
        parts.push(`<circle cx="${L.x}" cy="${y}" r="${r}" fill="${L.color}" stroke="#FFFFFF" stroke-width="1.8"/>`);
      });
      parts.push(`<text x="${L.x}" y="366" text-anchor="middle" font-family="Atkinson Hyperlegible" font-size="12.5" font-weight="700" fill="${COLORS.ink}">${L.label}</text>`);
      parts.push(`<text x="${L.x}" y="384" text-anchor="middle" font-family="JetBrains Mono" font-size="10.5" font-weight="700" fill="${L.color}">${L.sub}</text>`);
    });

    svg.innerHTML = parts.join('');
  }

  // ── 4. ECharts Helper & Focused Charts for Each Slide ─────────────────────
  function getChart(id) {
    const el = document.getElementById(id);
    if (!el || !window.echarts) return null;
    if (!charts[id]) {
      charts[id] = echarts.init(el);
    }
    return charts[id];
  }

  const baseAxis = {
    axisLine: { lineStyle: { color: '#9FB3C8' } },
    axisLabel: { color: COLORS.muted, fontFamily: 'JetBrains Mono', fontSize: 11 },
    splitLine: { lineStyle: { color: COLORS.grid } }
  };

  function renderMseTimeline(containerId, showHealing) {
    const ch = getChart(containerId);
    if (!ch || !DATA) return;
    const tl = DATA.timeline;
    const th = DATA.meta.threshold;
    const isNarrow = ch.getWidth() < 480;

    const markAreas = [
      [
        { name: isNarrow ? 'Treino' : 'Treino\n(0..400)', xAxis: 0, itemStyle: { color: COLORS.tealSoft }, label: { color: COLORS.teal, fontFamily: 'JetBrains Mono', fontSize: isNarrow ? 9.5 : 10.5, fontWeight: 700, position: 'insideTopLeft', distance: 8 } },
        { xAxis: 400 }
      ],
      [
        { name: isNarrow ? '' : 'Val', xAxis: 451, itemStyle: { color: COLORS.indigoSoft }, label: { color: COLORS.indigo, fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700, position: 'insideTop', distance: 8 } },
        { xAxis: 530 }
      ]
    ];

    if (showHealing) {
      markAreas.push([
        { name: isNarrow ? 'Healing' : 'Healing\n(750–880)', xAxis: 750, itemStyle: { color: COLORS.amberSoft }, label: { color: COLORS.amber, fontFamily: 'JetBrains Mono', fontSize: isNarrow ? 9.5 : 10.5, fontWeight: 700, position: 'insideBottom', distance: 8 } },
        { xAxis: 880 }
      ]);
    } else {
      markAreas.push([
        { name: isNarrow ? 'Degradação' : 'Degradação (531..981)', xAxis: 531, itemStyle: { color: COLORS.vermilionSoft }, label: { color: COLORS.vermilion, fontFamily: 'JetBrains Mono', fontSize: isNarrow ? 9.5 : 10.5, fontWeight: 700, position: 'insideBottomRight', distance: 8 } },
        { xAxis: 980 }
      ]);
    }

    ch.setOption({
      animationDuration: 550,
      grid: { top: isNarrow ? 56 : 44, right: isNarrow ? 14 : 24, bottom: 46, left: isNarrow ? 54 : 64 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: COLORS.ink,
        borderWidth: 0,
        textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 12 },
        formatter: (params) => {
          const pt = params[0];
          const idx = pt.value[0];
          const val = pt.value[1];
          const h = ((idx * 10) / 60).toFixed(1);
          const rul = Math.max(0, ((981 - idx) * 10) / 60).toFixed(1);
          return `Arquivo #${idx} (${h}h)<br/>MSE: <b>${val.toFixed(4)}</b> (Limiar: ${th})<br/>RUL restante: ${rul} h`;
        }
      },
      xAxis: {
        type: 'value',
        min: 0,
        max: 981,
        name: isNarrow ? 'Snapshot (0..981)' : 'Índice do Snapshot (1 arquivo = 10 min)',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      yAxis: {
        type: 'log',
        min: 0.03,
        max: 10000,
        name: isNarrow ? 'MSE (log)' : 'Erro MSE (escala log)',
        nameGap: 14,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      series: [{
        type: 'line',
        showSymbol: false,
        lineStyle: { width: 2.3, color: COLORS.ink },
        data: tl.idx.map((x, i) => [x, Math.max(0.035, tl.mse[i])]),
        markArea: { silent: true, data: markAreas },
        markLine: {
          silent: true,
          symbol: 'none',
          data: [
            {
              yAxis: th,
              lineStyle: { color: COLORS.teal, width: 2, type: 'dashed' },
              label: { formatter: isNarrow ? `P99 = ${th}` : `Limiar P99 = ${th}`, position: 'insideStartTop', color: COLORS.teal, fontFamily: 'JetBrains Mono', fontSize: isNarrow ? 10 : 11, fontWeight: 700, backgroundColor: 'rgba(255,255,255,0.88)', padding: [2, 5] }
            },
            {
              xAxis: 532,
              lineStyle: { color: COLORS.vermilion, width: 2 },
              label: { formatter: isNarrow ? 'Idx 532 (74,8h)' : '1º Alarme: Idx 532 (74,83h)', rotate: 0, position: 'end', distance: isNarrow ? 8 : 6, align: isNarrow ? 'left' : 'center', color: COLORS.vermilion, fontFamily: 'JetBrains Mono', fontSize: isNarrow ? 10 : 11, fontWeight: 700, backgroundColor: '#FCECE9', padding: [3, 7] }
            }
          ]
        }
      }]
    });
    ch.resize();
  }

  function renderSlide5() {
    const ch = getChart('chartSlide5');
    if (!ch || !DATA) return;
    const rw = DATA.raw_waveforms;
    ch.setOption({
      animationDuration: 450,
      grid: { top: 44, right: 20, bottom: 44, left: 56 },
      legend: { top: 4, textStyle: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12.5 } },
      tooltip: { trigger: 'axis', backgroundColor: COLORS.ink, textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 11.5 } },
      xAxis: {
        type: 'category',
        data: rw.t_ms,
        name: 'Tempo dentro de 1 snapshot (milissegundos)',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        axisLabel: { color: COLORS.muted, fontFamily: 'JetBrains Mono', fontSize: 11, interval: 49, formatter: (v) => `${v} ms` },
        axisLine: { lineStyle: { color: '#9FB3C8' } }
      },
      yAxis: {
        type: 'value',
        name: 'Aceleração (g)',
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      series: [
        { name: 'Falha Severa (Idx 975)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.vermilion }, lineStyle: { width: 1.5, color: COLORS.vermilion }, data: rw.b1_975 },
        { name: 'Saudável (Idx 100)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.teal }, lineStyle: { width: 1.8, color: COLORS.teal }, data: rw.b1_100 }
      ]
    });
    ch.resize();
  }

  function renderSlide6() {
    const ch = getChart('chartSlide6');
    if (!ch || !DATA) return;
    const st = DATA.shutdown_tail;
    ch.setOption({
      animationDuration: 450,
      grid: { top: 36, right: 24, bottom: 44, left: 60 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: COLORS.ink,
        textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 12 },
        formatter: (p) => `Arquivo #${p[0].name}<br/>RMS B1: <b>${p[0].value} g</b>`
      },
      xAxis: {
        type: 'category',
        data: st.idx,
        name: 'Últimos arquivos do ensaio (Idx 955 a 983)',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      yAxis: {
        type: 'value',
        name: 'RMS (g)',
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      series: [{
        type: 'bar',
        barWidth: '68%',
        data: st.rms.map((v, i) => ({
          value: v,
          itemStyle: { color: st.idx[i] >= 982 ? COLORS.amber : st.idx[i] === 981 ? COLORS.vermilion : COLORS.ink }
        })),
        markPoint: {
          data: [
            { name: 'Último ativo', coord: ['981', 0.4838], value: '981 (Ativo)', itemStyle: { color: COLORS.vermilion } },
            { name: 'Motor OFF', coord: ['982', 0.0021], value: '982–983 OFF', itemStyle: { color: COLORS.amber }, symbolOffset: [0, -24] }
          ],
          label: { fontFamily: 'JetBrains Mono', fontSize: 10.5 }
        }
      }]
    });
    ch.resize();
  }

  function renderSlide7() {
    const ch = getChart('chartSlide7');
    if (!ch || !DATA) return;
    const tl = DATA.timeline;
    ch.setOption({
      animationDuration: 450,
      grid: { top: 34, right: 20, bottom: 44, left: 58 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: COLORS.ink,
        textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 12 },
        formatter: (p) => `Arquivo #${p[0].value[0]} (${((p[0].value[0] * 10) / 60).toFixed(1)}h)<br/>B1 RMS: <b>${p[0].value[1]} g</b>`
      },
      xAxis: {
        type: 'value',
        min: 0,
        max: 981,
        name: 'Ordem Cronológica dos Arquivos (0 a 981 · 163,8 horas)',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      yAxis: {
        type: 'value',
        name: 'RMS B1 (g)',
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      series: [{
        type: 'line',
        showSymbol: false,
        lineStyle: { width: 2.3, color: COLORS.ink },
        data: tl.idx.map((x, i) => [x, tl.b1_rms[i]]),
        markArea: {
          silent: true,
          data: [
            [{ name: 'TREINO\n0..400\n(66,8h)', xAxis: 0, itemStyle: { color: COLORS.tealSoft }, label: { color: COLORS.teal, fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700, position: 'insideTop' } }, { xAxis: 400 }],
            [{ name: 'CINZA', xAxis: 401, itemStyle: { color: COLORS.slateSoft }, label: { color: COLORS.muted, fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700, position: 'insideTop' } }, { xAxis: 450 }],
            [{ name: 'VAL\n451..530', xAxis: 451, itemStyle: { color: COLORS.indigoSoft }, label: { color: COLORS.indigo, fontFamily: 'JetBrains Mono', fontSize: 10.5, fontWeight: 700, position: 'insideTop' } }, { xAxis: 530 }],
            [{ name: 'TESTE / DEGRADAÇÃO\n531..981 (75,1h)', xAxis: 531, itemStyle: { color: COLORS.vermilionSoft }, label: { color: COLORS.vermilion, fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700, position: 'insideTop' } }, { xAxis: 981 }]
          ]
        }
      }]
    });
    ch.resize();
  }

  function renderSlide8() {
    const ch = getChart('chartSlide8');
    if (!ch || !DATA) return;
    const tl = DATA.timeline;
    const norm = (arr) => {
      const mn = Math.min(...arr);
      const mx = Math.max(...arr);
      return arr.map((v) => Math.round(((v - mn) / (mx - mn + 1e-9)) * 1000) / 10);
    };
    const nRms = norm(tl.b1_rms);
    const nKurt = norm(tl.b1_kurt);

    ch.setOption({
      animationDuration: 450,
      grid: { top: 44, right: 20, bottom: 44, left: 56 },
      legend: { top: 4, textStyle: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12.5 } },
      tooltip: { trigger: 'axis', backgroundColor: COLORS.ink, textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 12 } },
      xAxis: {
        type: 'value',
        min: 0,
        max: 981,
        name: 'Índice do Arquivo (0 a 981)',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        name: 'Intensidade Relativa (%)',
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      series: [
        { name: 'Curtose (Choques / Picos)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.vermilion }, lineStyle: { width: 2, color: COLORS.vermilion }, data: tl.idx.map((x, i) => [x, nKurt[i]]) },
        { name: 'RMS (Energia Global)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.teal }, lineStyle: { width: 2.3, color: COLORS.teal }, data: tl.idx.map((x, i) => [x, nRms[i]]) }
      ]
    });
    ch.resize();
  }

  function renderSlide9() {
    const ch = getChart('chartSlide9');
    if (!ch || !DATA) return;
    const titleEl = document.getElementById('fftPlateTitle');
    const capEl = document.getElementById('fftPlateCap');

    if (slide9Mode === 'time') {
      titleEl.textContent = 'Domínio do Tempo — O Mesmo Sinal (Idx 100 vs. Idx 950)';
      capEl.textContent = 'EIXO X: TEMPO (0 A 20 ms) · TODAS AS FREQUÊNCIAS MISTURADAS';
      const rw = DATA.raw_waveforms;
      ch.setOption({
        animationDuration: 400,
        grid: { top: 44, right: 20, bottom: 44, left: 56 },
        legend: { top: 4, textStyle: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 } },
        tooltip: { trigger: 'axis', backgroundColor: COLORS.ink, textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 11.5 } },
        xAxis: {
          type: 'category',
          data: rw.t_ms,
          name: 'Tempo (milissegundos)',
          nameLocation: 'middle',
          nameGap: 28,
          nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
          axisLabel: { color: COLORS.muted, fontFamily: 'JetBrains Mono', fontSize: 11, interval: 49, formatter: (v) => `${v}ms` },
          axisLine: { lineStyle: { color: '#9FB3C8' } }
        },
        yAxis: { type: 'value', name: 'Aceleração (g)', nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 }, ...baseAxis },
        series: [
          { name: 'Degradado (Idx 950)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.vermilion }, lineStyle: { width: 1.6, color: COLORS.vermilion }, data: rw.b1_950 },
          { name: 'Saudável (Idx 100)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.teal }, lineStyle: { width: 1.7, color: COLORS.teal }, data: rw.b1_100 }
        ]
      }, true);
    } else {
      titleEl.textContent = 'Domínio da Frequência (FFT) — Amplitude × Frequência (Hz)';
      capEl.textContent = 'EIXO X: FREQUÊNCIA EM Hz (VEZES POR SEGUNDO) · BANDAS DE ENERGIA EM DESTAQUE';
      const fft = DATA.fft;
      ch.setOption({
        animationDuration: 450,
        grid: { top: 44, right: 20, bottom: 44, left: 60 },
        legend: { top: 4, textStyle: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 } },
        tooltip: {
          trigger: 'axis',
          backgroundColor: COLORS.ink,
          textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 11.5 },
          formatter: (ps) => `Frequência: <b>${ps[0].value[0]} Hz</b><br/>` + ps.map((p) => `${p.seriesName}: <b>${p.value[1].toFixed(4)} g</b>`).join('<br/>')
        },
        xAxis: {
          type: 'value',
          min: 0,
          max: 5000,
          name: 'Frequência (Hz — repetições por segundo)',
          nameLocation: 'middle',
          nameGap: 28,
          nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
          ...baseAxis
        },
        yAxis: {
          type: 'value',
          name: 'Amplitude (g)',
          nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
          ...baseAxis
        },
        series: [
          {
            name: 'Degradado (Idx 950)',
            type: 'line',
            showSymbol: false,
            itemStyle: { color: COLORS.vermilion },
            lineStyle: { width: 2, color: COLORS.vermilion },
            areaStyle: { color: 'rgba(201, 59, 43, 0.14)' },
            data: fft.freqs.map((f, i) => [f, fft.mag_950[i]]),
            markArea: {
              silent: true,
              data: [
                [{ name: 'low', xAxis: 0, itemStyle: { color: 'rgba(15, 41, 66, 0.04)' }, label: { color: COLORS.muted, fontFamily: 'JetBrains Mono', fontSize: 10, position: 'insideTop' } }, { xAxis: 500 }],
                [{ name: 'BPFO\n236 Hz', xAxis: 216, itemStyle: { color: 'rgba(201, 59, 43, 0.20)' }, label: { color: COLORS.vermilion, fontFamily: 'JetBrains Mono', fontSize: 10, fontWeight: 700, position: 'insideTop' } }, { xAxis: 256 }],
                [{ name: 'high (2.000–5.000 Hz · Ressonância)', xAxis: 2000, itemStyle: { color: COLORS.amberSoft }, label: { color: COLORS.amber, fontFamily: 'JetBrains Mono', fontSize: 10.5, fontWeight: 700, position: 'insideTop' } }, { xAxis: 5000 }]
              ]
            }
          },
          {
            name: 'Saudável (Idx 100)',
            type: 'line',
            showSymbol: false,
            itemStyle: { color: COLORS.teal },
            lineStyle: { width: 1.8, color: COLORS.teal },
            data: fft.freqs.map((f, i) => [f, fft.mag_100[i]])
          }
        ]
      }, true);
    }
    ch.resize();
  }

  function renderSlide10() {
    const ch = getChart('chartSlide10');
    if (!ch || !DATA) return;
    const tl = DATA.timeline;
    const titleEl = document.getElementById('b3PlateTitle');
    const capEl = document.getElementById('b3PlateCap');
    const banner = document.getElementById('quizBanner');
    const expl = document.getElementById('quizExplanation');

    if (slide10Mode === 'raw') {
      banner.classList.remove('revealed');
      banner.innerHTML = '<strong>Pergunta ao vivo:</strong> Olhando os primeiros 2 dias saudáveis (arquivos <span class="mono">0..400</span>) ao lado, um dos rolamentos já começa cheio de "espinhos" altos e curtose acima de 4,5. <strong>Qual vocês diriam que quebrou?</strong>';
      expl.style.display = 'none';
      titleEl.textContent = 'Desafio: Curtose Bruta dos 4 Rolamentos (Primeiros 400 Arquivos)';
      capEl.textContent = '4 SENSORES REAIS DO SET 2 · QUAL DESTES ROLAMENTOS QUEBROU?';

      const endIdx = tl.idx.findIndex((v) => v > 400);
      const idxs = tl.idx.slice(0, endIdx);

      ch.setOption({
        animationDuration: 450,
        grid: { top: 58, right: 20, bottom: 44, left: 54 },
        legend: { top: 4, right: 8, textStyle: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 } },
        tooltip: { trigger: 'axis', backgroundColor: COLORS.ink, textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 11.5 } },
        xAxis: { type: 'value', min: 0, max: 400, name: 'Fase Inicial Saudável (Arquivos 0 a 400)', nameLocation: 'middle', nameGap: 28, nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 }, ...baseAxis },
        yAxis: { type: 'value', min: 2.5, max: 7.5, name: 'Curtose Bruta', nameGap: 14, nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 }, ...baseAxis },
        series: [
          { name: 'Rolamento 3 (B3)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.amber }, lineStyle: { width: 2.2, color: COLORS.amber }, data: idxs.map((x, i) => [x, tl.b3_kurt[i]]) },
          { name: 'Rolamento 1 (B1)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.vermilion }, lineStyle: { width: 2.2, color: COLORS.vermilion }, data: idxs.map((x, i) => [x, tl.b1_kurt[i]]) },
          { name: 'Rolamento 2 (B2)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.teal }, lineStyle: { width: 1.5, color: COLORS.teal }, data: idxs.map((x, i) => [x, tl.b2_kurt[i]]) },
          { name: 'Rolamento 4 (B4)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.indigo }, lineStyle: { width: 1.5, color: COLORS.indigo }, data: idxs.map((x, i) => [x, tl.b4_kurt[i]]) }
        ]
      }, true);
    } else {
      banner.classList.add('revealed');
      banner.innerHTML = '<strong>Resposta revelada:</strong> Quem quebrou foi o <strong>Rolamento 1 (vermelho)</strong>! O <strong>Rolamento 3 (amarelo)</strong> nunca falhou — ao padronizar cada sensor em <strong>Z-Score (0..400)</strong>, todos alinham em <span class="mono">0σ</span> e só o Rolamento 1 dispara!';
      expl.style.display = 'block';
      titleEl.textContent = 'Verdade Revelada: RMS em Z-Score por Canal (Vida Completa · 0..981)';
      capEl.textContent = 'Z-SCORE ZERA O VIÉS DO MANCAL 3 · APENAS O ROLAMENTO 1 EXPLODE ACIMA DE +100σ';

      ch.setOption({
        animationDuration: 550,
        grid: { top: 58, right: 20, bottom: 44, left: 60 },
        legend: { top: 4, right: 8, textStyle: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 } },
        tooltip: { trigger: 'axis', backgroundColor: COLORS.ink, textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 11.5 } },
        xAxis: { type: 'value', min: 0, max: 981, name: 'Vida Completa do Experimento (0 a 981)', nameLocation: 'middle', nameGap: 28, nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 }, ...baseAxis },
        yAxis: { type: 'value', min: -5, max: 140, name: 'Desvios Padrão (σ)', nameGap: 14, nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 }, ...baseAxis },
        series: [
          { name: 'Rolamento 1 (FALHOU!)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.vermilion }, lineStyle: { width: 2.6, color: COLORS.vermilion }, data: tl.idx.map((x, i) => [x, Math.min(138, tl.b1_rms_z[i])]) },
          { name: 'Rolamento 3 (Saudável)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.amber }, lineStyle: { width: 1.8, color: COLORS.amber }, data: tl.idx.map((x, i) => [x, tl.b3_rms_z[i]]) },
          { name: 'Rolamento 2 (Saudável)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.teal }, lineStyle: { width: 1.5, color: COLORS.teal }, data: tl.idx.map((x, i) => [x, tl.b2_rms_z[i]]) },
          { name: 'Rolamento 4 (Saudável)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.indigo }, lineStyle: { width: 1.5, color: COLORS.indigo }, data: tl.idx.map((x, i) => [x, tl.b4_rms_z[i]]) }
        ]
      }, true);
    }
    ch.resize();
  }

  function renderSlide13() {
    const ch = getChart('chartSlide13');
    if (!ch || !DATA) return;
    const tc = DATA.training_curve;
    ch.setOption({
      animationDuration: 450,
      grid: { top: 44, right: 20, bottom: 44, left: 56 },
      legend: { top: 4, textStyle: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12.5 } },
      tooltip: { trigger: 'axis', backgroundColor: COLORS.ink, textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 12 } },
      xAxis: {
        type: 'category',
        data: tc.epochs,
        name: 'Época de Treinamento (1 a 150)',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        axisLabel: { color: COLORS.muted, fontFamily: 'JetBrains Mono', fontSize: 11, interval: 29 },
        axisLine: { lineStyle: { color: '#9FB3C8' } }
      },
      yAxis: {
        type: 'value',
        name: 'Erro Quadrático Médio (MSE)',
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      series: [
        { name: 'Treino Saudável (0..400)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.teal }, lineStyle: { width: 2.5, color: COLORS.teal }, data: tc.train_mse },
        { name: 'Validação Saudável (451..530)', type: 'line', showSymbol: false, itemStyle: { color: COLORS.indigo }, lineStyle: { width: 2.2, color: COLORS.indigo, type: 'dashed' }, data: tc.val_mse }
      ]
    });
    ch.resize();
  }

  function renderSlide14() {
    const ch = getChart('chartSlide14');
    if (!ch || !DATA) return;
    const snap = DATA.snapshots[slide14Snap];
    const th = DATA.meta.threshold;
    const isAnom = snap.mse > th;

    document.getElementById('s14SnapIdx').textContent = `Idx ${slide14Snap}`;
    document.getElementById('s14SnapMse').textContent = snap.mse.toFixed(2).replace('.', ',');
    const vEl = document.getElementById('s14SnapVerdict');
    vEl.textContent = isAnom ? 'ANOMALIA!' : 'NORMAL';
    vEl.style.color = isAnom ? COLORS.vermilion : COLORS.teal;
    const capEl = document.getElementById('s14LegendCap');
    if (capEl) {
      capEl.textContent = isAnom
        ? 'VERMELHO: REAL ANÔMALO (x) · VERDE-ÁGUA: RECONSTRUÍDO PELA IA (x̂)'
        : 'AZUL ESCURO: REAL MEDIDO (x) · VERDE-ÁGUA: RECONSTRUÍDO PELA IA (x̂)';
    }

    ch.setOption({
      animationDuration: 450,
      grid: { top: 44, right: 20, bottom: 72, left: 56 },
      legend: { top: 4, textStyle: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12.5 } },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: COLORS.ink,
        textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 11.5 }
      },
      xAxis: {
        type: 'category',
        data: DATA.meta.features_short,
        axisLabel: { color: COLORS.ink, fontFamily: 'JetBrains Mono', fontSize: 11, rotate: 32 },
        axisLine: { lineStyle: { color: '#9FB3C8' } }
      },
      yAxis: {
        type: 'value',
        name: 'Valor em Z-Score (σ)',
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      series: [
        { name: 'Real Medido (x)', type: 'bar', barGap: '8%', itemStyle: { color: isAnom ? COLORS.vermilion : COLORS.ink }, data: snap.x },
        { name: 'Reconstruído pelo Autoencoder (x̂)', type: 'bar', itemStyle: { color: COLORS.teal }, data: snap.x_hat }
      ]
    }, true);
    ch.resize();
  }

  function renderSlide16() {
    const ch = getChart('chartSlide16');
    if (!ch || !DATA) return;
    const pairs = DATA.meta.features_pt
      .map((name, i) => ({ name, val: DATA.contrib_532[i] }))
      .sort((a, b) => a.val - b.val);

    ch.setOption({
      animationDuration: 500,
      grid: { top: 20, right: 56, bottom: 38, left: 152 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: COLORS.ink,
        textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 12 },
        formatter: (p) => `${p[0].name}: <b>${p[0].value}%</b> do erro total`
      },
      xAxis: {
        type: 'value',
        max: 68,
        name: 'Contribuição para o Erro MSE (%)',
        nameLocation: 'middle',
        nameGap: 24,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      yAxis: {
        type: 'category',
        data: pairs.map((p) => p.name),
        axisLabel: { color: COLORS.ink, fontFamily: 'JetBrains Mono', fontSize: 11.5 },
        axisLine: { lineStyle: { color: '#9FB3C8' } }
      },
      series: [{
        type: 'bar',
        barWidth: '64%',
        data: pairs.map((p) => ({
          value: p.val,
          itemStyle: { color: p.val > 20 ? COLORS.vermilion : p.val > 4 ? COLORS.amber : '#9FB3C8' }
        })),
        label: {
          show: true,
          position: 'right',
          formatter: '{c}%',
          color: COLORS.ink,
          fontFamily: 'JetBrains Mono',
          fontSize: 11.5,
          fontWeight: 700
        }
      }]
    });
    ch.resize();
  }

  function renderSlide17() {
    const ch = getChart('chartSlide17');
    if (!ch || !DATA) return;
    const rows = [...DATA.benchmark].reverse();

    ch.setOption({
      animationDuration: 500,
      grid: { top: 20, right: 64, bottom: 40, left: 215 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: COLORS.ink,
        textStyle: { color: '#fff', fontFamily: 'JetBrains Mono', fontSize: 12 },
        formatter: (p) => {
          const item = rows[p[0].dataIndex];
          return `<b>${item.model}</b><br/>RUL: ${item.rul} h (1º Alarme: Idx ${item.alarm})<br/>Recall: ${item.recall} · ROC-AUC: ${item.auc}`;
        }
      },
      xAxis: {
        type: 'value',
        min: 0,
        max: 84,
        name: 'Antecedência de Detecção — RUL (horas antes da quebra)',
        nameLocation: 'middle',
        nameGap: 26,
        nameTextStyle: { color: COLORS.muted, fontFamily: 'Atkinson Hyperlegible', fontSize: 12 },
        ...baseAxis
      },
      yAxis: {
        type: 'category',
        data: rows.map((r) => r.model),
        axisLabel: { color: COLORS.ink, fontFamily: 'Atkinson Hyperlegible', fontSize: 12, fontWeight: 700 },
        axisLine: { lineStyle: { color: '#9FB3C8' } }
      },
      series: [{
        type: 'bar',
        barWidth: '58%',
        data: rows.map((r) => ({
          value: r.rul,
          itemStyle: {
            color: r.highlight ? COLORS.vermilion : r.rul >= 74 ? COLORS.teal : '#94A8BC'
          }
        })),
        label: {
          show: true,
          position: 'right',
          formatter: (p) => `${p.value.toFixed(2).replace('.', ',')} h`,
          color: COLORS.ink,
          fontFamily: 'JetBrains Mono',
          fontSize: 11.5,
          fontWeight: 700
        }
      }]
    });
    ch.resize();
  }

  function renderChartForSlide(num) {
    switch (num) {
      case 1: renderMseTimeline('chartSlide1', false); break;
      case 5: renderSlide5(); break;
      case 6: renderSlide6(); break;
      case 7: renderSlide7(); break;
      case 8: renderSlide8(); break;
      case 9: renderSlide9(); break;
      case 10: renderSlide10(); break;
      case 12: drawAutoencoderSvg(); break;
      case 13: renderSlide13(); break;
      case 14: renderSlide14(); break;
      case 15: renderMseTimeline('chartSlide15', true); break;
      case 16: renderSlide16(); break;
      case 17: renderSlide17(); break;
    }
  }

  // ── 5. Wire Strategic Micro-Interaction Controls ──────────────────────────
  const btnViewTime = document.getElementById('btnViewTime');
  const btnViewFreq = document.getElementById('btnViewFreq');
  btnViewTime.addEventListener('click', () => {
    slide9Mode = 'time';
    btnViewTime.classList.add('active');
    btnViewFreq.classList.remove('active');
    renderSlide9();
  });
  btnViewFreq.addEventListener('click', () => {
    slide9Mode = 'fft';
    btnViewFreq.classList.add('active');
    btnViewTime.classList.remove('active');
    renderSlide9();
  });

  const btnQuizRaw = document.getElementById('btnQuizRaw');
  const btnQuizZ = document.getElementById('btnQuizZ');
  btnQuizRaw.addEventListener('click', () => {
    slide10Mode = 'raw';
    btnQuizRaw.classList.add('active');
    btnQuizZ.classList.remove('active');
    renderSlide10();
  });
  btnQuizZ.addEventListener('click', () => {
    slide10Mode = 'zscore';
    btnQuizZ.classList.add('active');
    btnQuizRaw.classList.remove('active');
    renderSlide10();
  });

  document.querySelectorAll('[data-snap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-snap]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      slide14Snap = btn.dataset.snap;
      renderSlide14();
    });
  });

  // ── 6. Boot Initial Slide from URL Hash ───────────────────────────────────
  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  const startSlide = hashMatch ? Number(hashMatch[1]) : 1;
  goToSlide(startSlide, false);
})();
