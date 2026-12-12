(function () {
  const C = {
    fg: 'var(--diagram-fg, #1e293b)',
    muted: 'var(--diagram-muted, #64748b)',
    accent: 'var(--primary, #0f766e)',
    accent2: 'var(--diagram-accent2, #2563eb)',
    warn: 'var(--diagram-warn, #d97706)',
    grid: 'var(--diagram-grid, rgba(100,116,139,0.2))',
    surface: 'var(--surface, #ffffff)'
  };

  let uidSeq = 0;
  function nextId(prefix) {
    return `${prefix}_${++uidSeq}`;
  }

  function svgWrap(w, h, body, cls) {
    return `<svg class="diagram-svg ${cls || ''}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
  }

  function axes(x0, y0, x1, y1, xLabel, yLabel, originLabel) {
    const arrId = nextId('arr');
    const arrAccId = nextId('arrAcc');
    return {
      arrAccId,
      svg: `
      <defs>
        <marker id="${arrId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${C.fg}"/>
        </marker>
        <marker id="${arrAccId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${C.accent}"/>
        </marker>
      </defs>
      <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="${C.fg}" stroke-width="1.8" marker-end="url(#${arrId})"/>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="${C.fg}" stroke-width="1.8" marker-end="url(#${arrId})"/>
      <text x="${x1 - 4}" y="${y0 + 16}" fill="${C.fg}" font-size="12" font-weight="600" text-anchor="end">${xLabel}</text>
      <text x="${x0 - 8}" y="${y1 + 6}" fill="${C.fg}" font-size="12" font-weight="600" text-anchor="end">${yLabel}</text>
      ${originLabel !== false ? `<text x="${x0 - 8}" y="${y0 + 14}" fill="${C.muted}" font-size="11" text-anchor="end">${originLabel || 'O'}</text>` : ''}
    `
    };
  }

  function polyGraph({ xLabel, yLabel, xTicks = [], yTicks = [], segments = [], points = [], origin = 'O', zeroY }) {
    const W = 380, H = 230;
    const x0 = 56, y0 = zeroY ?? 186, x1 = 355, y1 = 22;
    const ax = axes(x0, y0, x1, y1, xLabel, yLabel, origin);
    let body = ax.svg;

    for (const xt of xTicks) {
      body += `<line x1="${xt.x}" y1="${y0 - 3}" x2="${xt.x}" y2="${y0 + 3}" stroke="${C.fg}" stroke-width="1.4"/>`;
      if (xt.guideTop !== undefined) {
        body += `<line x1="${xt.x}" y1="${xt.guideTop}" x2="${xt.x}" y2="${y0}" stroke="${C.muted}" stroke-width="1" stroke-dasharray="3,3"/>`;
      }
      body += `<text x="${xt.x}" y="${y0 + 16}" fill="${C.muted}" font-size="11" text-anchor="middle">${xt.label}</text>`;
    }
    for (const yt of yTicks) {
      body += `<line x1="${x0 - 3}" y1="${yt.y}" x2="${x0 + 3}" y2="${yt.y}" stroke="${C.fg}" stroke-width="1.4"/>`;
      if (yt.guideRight !== undefined) {
        body += `<line x1="${x0}" y1="${yt.y}" x2="${yt.guideRight}" y2="${yt.y}" stroke="${C.muted}" stroke-width="1" stroke-dasharray="3,3"/>`;
      }
      body += `<text x="${x0 - 8}" y="${yt.y + 4}" fill="${C.muted}" font-size="11" text-anchor="end">${yt.label}</text>`;
    }
    for (const seg of segments) {
      body += `<path d="${seg.d}" fill="none" stroke="${seg.color || C.accent}" stroke-width="${seg.width || 2.5}" ${seg.dash ? `stroke-dasharray="${seg.dash}"` : ''} ${seg.arrow ? `marker-end="url(#${ax.arrAccId})"` : ''}/>`;
      if (seg.label) {
        body += `<text x="${seg.lx}" y="${seg.ly}" fill="${seg.color || C.accent}" font-size="12" font-weight="700">${seg.label}</text>`;
      }
    }
    for (const pt of points) {
      body += `<circle cx="${pt.x}" cy="${pt.y}" r="3.6" fill="${pt.color || C.accent}"/>`;
      if (pt.label) {
        body += `<text x="${pt.x + (pt.dx ?? 6)}" y="${pt.y + (pt.dy ?? -6)}" fill="${C.fg}" font-size="11.5" font-weight="700">${pt.label}</text>`;
      }
    }
    return `<div class="diagram-single">${svgWrap(W, H, body)}</div>`;
  }

  function panelGrid(items, cols) {
    const cards = items.map((it) => `
      <figure class="diagram-card">
        ${it.svg}
        <figcaption class="diagram-caption">${it.caption}</figcaption>
      </figure>
    `).join('');
    return `<div class="diagram-grid cols-${cols || 2}">${cards}</div>`;
  }

  function miniAxis(xLabel, yLabel, pathD, extra) {
    const W = 170, H = 130;
    const x0 = 32, y0 = 104, x1 = 152, y1 = 16;
    const mArrId = nextId('mArr');
    let body = `
      <defs>
        <marker id="${mArrId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${C.fg}"/>
        </marker>
      </defs>
      <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="${C.fg}" stroke-width="1.5" marker-end="url(#${mArrId})"/>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="${C.fg}" stroke-width="1.5" marker-end="url(#${mArrId})"/>
      <text x="${x1}" y="${y0 + 14}" fill="${C.fg}" font-size="11" font-weight="600" text-anchor="end">${xLabel}</text>
      <text x="${x0 - 6}" y="${y1 + 4}" fill="${C.fg}" font-size="11" font-weight="600" text-anchor="end">${yLabel}</text>
      <text x="${x0 - 6}" y="${y0 + 12}" fill="${C.muted}" font-size="10" text-anchor="end">O</text>
      ${extra || ''}
      <path d="${pathD}" fill="none" stroke="${C.accent}" stroke-width="2.4"/>
    `;
    return svgWrap(W, H, body);
  }

  function gasBox(dots) {
    const W = 150, H = 120;
    const pts = dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${C.accent}"/>`).join('');
    const body = `
      <rect x="20" y="14" width="110" height="92" rx="8" fill="none" stroke="${C.fg}" stroke-width="2.2"/>
      ${pts}
    `;
    return svgWrap(W, H, body);
  }

  const FIVE_GAS_GRAPHS = panelGrid([
    { caption: 'Hình 1: (p – T) thẳng qua O', svg: miniAxis('T', 'p', 'M 54 88 L 138 26', `<line x1="32" y1="104" x2="54" y2="88" stroke="${C.accent}" stroke-width="1.8" stroke-dasharray="3,3"/>`) },
    { caption: 'Hình 2: (p – T) thẳng đứng', svg: miniAxis('T', 'p', 'M 88 26 L 88 104') },
    { caption: 'Hình 3: (p – 1/V) thẳng qua O', svg: miniAxis('1/V', 'p', 'M 54 88 L 138 26', `<line x1="32" y1="104" x2="54" y2="88" stroke="${C.accent}" stroke-width="1.8" stroke-dasharray="3,3"/>`) },
    { caption: 'Hình 4: (p – 1/V) không qua O', svg: miniAxis('1/V', 'p', 'M 42 54 L 138 30') },
    { caption: 'Hình 5: (V – T) thẳng qua O', svg: miniAxis('T', 'V', 'M 54 88 L 138 26', `<line x1="32" y1="104" x2="54" y2="88" stroke="${C.accent}" stroke-width="1.8" stroke-dasharray="3,3"/>`) }
  ], 3);

  const DIAGRAMS = {
    'mc-46': polyGraph({
      xLabel: 'T',
      yLabel: 'V',
      segments: [
        { d: 'M 56 186 L 96 144', color: C.accent, width: 1.7, dash: '4,3' },
        { d: 'M 96 144 L 195 36', color: C.accent, width: 2.4, label: 'p₃', lx: 198, ly: 38 },
        { d: 'M 56 186 L 106 154', color: C.accent2, width: 1.7, dash: '4,3' },
        { d: 'M 106 154 L 260 56', color: C.accent2, width: 2.4, label: 'p₂', lx: 264, ly: 58 },
        { d: 'M 56 186 L 116 164', color: C.warn, width: 1.7, dash: '4,3' },
        { d: 'M 116 164 L 318 90', color: C.warn, width: 2.4, label: 'p₁', lx: 322, ly: 92 }
      ]
    }),

    'mc-80': `<div class="diagram-single">${svgWrap(360, 220, `
      <defs>
        <marker id="triArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${C.accent}"/>
        </marker>
      </defs>
      <rect x="140" y="16" width="80" height="32" rx="8" fill="none" stroke="${C.fg}" stroke-width="1.8"/>
      <text x="180" y="37" fill="${C.fg}" font-size="13" font-weight="700" text-anchor="middle">RẮN</text>
      <rect x="34" y="162" width="84" height="32" rx="8" fill="none" stroke="${C.fg}" stroke-width="1.8"/>
      <text x="76" y="183" fill="${C.fg}" font-size="13" font-weight="700" text-anchor="middle">LỎNG</text>
      <rect x="242" y="162" width="84" height="32" rx="8" fill="none" stroke="${C.fg}" stroke-width="1.8"/>
      <text x="284" y="183" fill="${C.fg}" font-size="13" font-weight="700" text-anchor="middle">KHÍ</text>
      <line x1="146" y1="54" x2="86" y2="154" stroke="${C.accent}" stroke-width="2" marker-end="url(#triArr)"/>
      <text x="102" y="102" fill="${C.accent}" font-size="12" font-weight="700">(1)</text>
      <line x1="274" y1="154" x2="214" y2="54" stroke="${C.accent2}" stroke-width="2" marker-end="url(#triArr)"/>
      <text x="250" y="102" fill="${C.accent2}" font-size="12" font-weight="700">(2)</text>
      <line x1="124" y1="170" x2="234" y2="170" stroke="${C.accent}" stroke-width="2" marker-end="url(#triArr)"/>
      <text x="179" y="162" fill="${C.accent}" font-size="12" font-weight="700" text-anchor="middle">(3)</text>
      <line x1="234" y1="186" x2="124" y2="186" stroke="${C.warn}" stroke-width="2" marker-end="url(#triArr)"/>
      <text x="179" y="204" fill="${C.warn}" font-size="12" font-weight="700" text-anchor="middle">(4)</text>
    `)}</div>`,

    'mc-103': polyGraph({
      xLabel: 'T',
      yLabel: 'V',
      xTicks: [{ x: 196, label: 'T', guideTop: 58 }],
      yTicks: [
        { y: 58, label: 'V₁', guideRight: 196 },
        { y: 128, label: 'V₂', guideRight: 196 }
      ],
      segments: [{ d: 'M 196 58 L 196 128', color: C.accent, width: 2.5 }],
      points: [
        { x: 196, y: 58, label: '(1)', dx: 8, dy: 4 },
        { x: 196, y: 128, label: '(2)', dx: 8, dy: 4 }
      ]
    }),

    'mc-106': panelGrid([
      { caption: 'Hình 1: (V – T) thẳng qua O', svg: miniAxis('T', 'V', 'M 54 88 L 138 26', `<line x1="32" y1="104" x2="54" y2="88" stroke="${C.accent}" stroke-width="1.8" stroke-dasharray="3,3"/>`) },
      { caption: 'Hình 2: (p – V) đường hypebol', svg: miniAxis('V', 'p', 'M 44 24 Q 60 84 140 94') },
      { caption: 'Hình 3: (p – T) thẳng qua O', svg: miniAxis('T', 'p', 'M 54 88 L 138 26', `<line x1="32" y1="104" x2="54" y2="88" stroke="${C.accent}" stroke-width="1.8" stroke-dasharray="3,3"/>`) },
      { caption: 'Hình 4: (V – T) nằm ngang', svg: miniAxis('T', 'V', 'M 42 56 L 140 56') }
    ], 2),

    'mc-108': panelGrid([
      { caption: 'Hình 1: Tập trung sát thành bình', svg: gasBox([[28,24],[45,22],[68,22],[92,22],[118,24],[28,44],[28,70],[28,96],[122,46],[122,72],[122,96],[48,98],[75,98],[102,98]]) },
      { caption: 'Hình 2: Dồn lên phía trên', svg: gasBox([[34,24],[48,28],[62,22],[76,30],[90,23],[104,29],[116,24],[40,38],[56,40],[72,37],[88,41],[106,38],[64,46],[96,46]]) },
      { caption: 'Hình 3: Dồn vào góc dưới', svg: gasBox([[28,74],[38,84],[28,94],[42,96],[54,88],[58,97],[34,68],[48,76],[66,94],[46,64],[74,98],[30,82]]) },
      { caption: 'Hình 4: Phân bố đều khắp bình', svg: gasBox([[36,30],[64,28],[94,32],[116,28],[44,54],[74,50],[104,56],[34,78],[62,74],[90,80],[114,74],[48,94],[82,92],[110,94]]) }
    ], 2),

    'tf-2': polyGraph({
      xLabel: 'τ (thời gian)',
      yLabel: 't (°C)',
      segments: [
        { d: 'M 56 172 Q 160 155 310 38', color: C.accent2, width: 2.5, dash: '5,4', label: 'Chất rắn A', lx: 190, ly: 82 },
        { d: 'M 56 154 L 140 100 L 245 100 L 320 44', color: C.accent, width: 2.6, label: 'Chất rắn B', lx: 165, ly: 118 }
      ]
    }),

    'tf-21': polyGraph({
      xLabel: 'τ (phút)',
      yLabel: 't (°C)',
      zeroY: 146,
      xTicks: [
        { x: 140, label: '6', guideTop: 146 },
        { x: 205, label: '10', guideTop: 146 },
        { x: 300, label: '16', guideTop: 62 }
      ],
      yTicks: [
        { y: 184, label: '−6' },
        { y: 62, label: '9', guideRight: 300 }
      ],
      segments: [{ d: 'M 56 184 L 140 146 L 205 146 L 300 62', color: C.accent, width: 2.6 }],
      points: [
        { x: 56, y: 184 }, { x: 140, y: 146 }, { x: 205, y: 146 }, { x: 300, y: 62 }
      ]
    }),

    'tf-22': polyGraph({
      xLabel: 'τ (phút)',
      yLabel: 't (°C)',
      zeroY: 152,
      xTicks: [
        { x: 96, label: '3' },
        { x: 136, label: '6' },
        { x: 215, label: '13', guideTop: 64 },
        { x: 295, label: '22', guideTop: 64 }
      ],
      yTicks: [
        { y: 184, label: '−15' },
        { y: 64, label: '100', guideRight: 295 }
      ],
      segments: [{ d: 'M 56 184 L 96 152 L 136 152 L 215 64 L 295 64 L 330 34', color: C.accent, width: 2.6 }],
      points: [{ x: 56, y: 184 }, { x: 96, y: 152 }, { x: 136, y: 152 }, { x: 215, y: 64 }, { x: 295, y: 64 }]
    }),

    'tf-23': polyGraph({
      xLabel: 'τ (phút)',
      yLabel: 't (°C)',
      zeroY: 156,
      xTicks: [
        { x: 100, label: '5' },
        { x: 145, label: '10' },
        { x: 265, label: '25', guideTop: 64 },
        { x: 315, label: '30', guideTop: 64 }
      ],
      yTicks: [
        { y: 184, label: '−10' },
        { y: 64, label: '100', guideRight: 315 }
      ],
      segments: [{ d: 'M 56 184 L 100 156 L 145 156 L 265 64 L 315 64', color: C.accent, width: 2.6 }],
      points: [{ x: 56, y: 184 }, { x: 100, y: 156 }, { x: 145, y: 156 }, { x: 265, y: 64 }, { x: 315, y: 64 }]
    }),

    'tf-47': polyGraph({
      xLabel: 'τ',
      yLabel: 't (°C)',
      yTicks: [{ y: 104, label: '232', guideRight: 245 }],
      segments: [
        { d: 'M 56 168 L 140 104 L 245 104 L 320 44', color: C.accent, width: 2.6 },
        { d: 'M 56 178 Q 175 148 310 58', color: C.accent2, width: 2.3, dash: '5,4' }
      ]
    }),

    'tf-48': polyGraph({
      xLabel: 'τ',
      yLabel: 't (°C)',
      zeroY: 152,
      yTicks: [
        { y: 184, label: '−15' },
        { y: 64, label: '100', guideRight: 295 }
      ],
      segments: [{ d: 'M 56 184 L 96 152 L 142 152 L 222 64 L 295 64', color: C.accent, width: 2.6 }],
      points: [
        { x: 56, y: 184, label: 'A', dx: 6, dy: 4 },
        { x: 96, y: 152, label: 'B', dx: -4, dy: -8 },
        { x: 142, y: 152, label: 'C', dx: 4, dy: -8 },
        { x: 222, y: 64, label: 'D', dx: -6, dy: -8 },
        { x: 295, y: 64, label: 'E', dx: 4, dy: -8 }
      ]
    }),

    'tf-49': polyGraph({
      xLabel: 'τ',
      yLabel: 't (°C)',
      yTicks: [{ y: 64, label: '100', guideRight: 295 }],
      segments: [{ d: 'M 56 186 L 140 186 L 225 64 L 295 64', color: C.accent, width: 2.8 }],
      points: [
        { x: 140, y: 186, label: 'A', dx: 2, dy: -8 },
        { x: 225, y: 64, label: 'B', dx: -6, dy: -8 },
        { x: 295, y: 64, label: 'C', dx: 4, dy: -8 }
      ]
    }),

    'tf-50': polyGraph({
      xLabel: 'τ (phút)',
      yLabel: 't (°C)',
      xTicks: [
        { x: 190, label: '50', guideTop: 72 },
        { x: 265, label: '70', guideTop: 72 }
      ],
      yTicks: [
        { y: 168, label: '30' },
        { y: 72, label: '1530', guideRight: 265 }
      ],
      segments: [{ d: 'M 56 168 L 190 72 L 265 72 L 320 34', color: C.accent, width: 2.6 }],
      points: [
        { x: 56, y: 168, label: 'A', dx: 6, dy: 4 },
        { x: 190, y: 72, label: 'B', dx: -6, dy: -8 },
        { x: 265, y: 72, label: 'C', dx: 4, dy: -8 },
        { x: 320, y: 34, label: 'D', dx: 6, dy: 4 }
      ]
    }),

    'tf-57': `<div class="diagram-single">${svgWrap(340, 210, `
      <defs>
        <marker id="engArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="${C.accent}"/>
        </marker>
      </defs>
      <rect x="75" y="14" width="130" height="36" rx="8" fill="none" stroke="${C.warn}" stroke-width="2"/>
      <text x="140" y="37" fill="${C.fg}" font-size="13" font-weight="700" text-anchor="middle">Nguồn nóng T₁</text>
      <circle cx="140" cy="105" r="24" fill="none" stroke="${C.accent}" stroke-width="2.2"/>
      <text x="140" y="109" fill="${C.fg}" font-size="11.5" font-weight="700" text-anchor="middle">Tác nhân</text>
      <rect x="75" y="158" width="130" height="36" rx="8" fill="none" stroke="${C.accent2}" stroke-width="2"/>
      <text x="140" y="181" fill="${C.fg}" font-size="13" font-weight="700" text-anchor="middle">Nguồn lạnh T₂</text>
      <line x1="140" y1="50" x2="140" y2="79" stroke="${C.accent}" stroke-width="2.2" marker-end="url(#engArr)"/>
      <text x="150" y="69" fill="${C.warn}" font-size="12.5" font-weight="700">Q₁</text>
      <line x1="140" y1="129" x2="140" y2="156" stroke="${C.accent}" stroke-width="2.2" marker-end="url(#engArr)"/>
      <text x="150" y="146" fill="${C.accent2}" font-size="12.5" font-weight="700">Q₂'</text>
      <line x1="164" y1="105" x2="275" y2="105" stroke="${C.accent}" stroke-width="2.2" marker-end="url(#engArr)"/>
      <text x="225" y="96" fill="${C.accent}" font-size="12.5" font-weight="700">Công A'</text>
    `)}</div>`,

    'tf-69': polyGraph({
      xLabel: 't (°X)',
      yLabel: 't (°Y)',
      xTicks: [{ x: 256, label: '100', guideTop: 52 }],
      yTicks: [
        { y: 158, label: '32' },
        { y: 52, label: '212', guideRight: 256 }
      ],
      segments: [{ d: 'M 56 158 L 296 28', color: C.accent, width: 2.6 }],
      points: [{ x: 56, y: 158 }, { x: 256, y: 52 }]
    }),

    'tf-70': `<div class="diagram-single">${svgWrap(340, 210, `
      <line x1="90" y1="26" x2="90" y2="186" stroke="${C.fg}" stroke-width="3"/>
      <line x1="230" y1="26" x2="230" y2="186" stroke="${C.fg}" stroke-width="3"/>
      <text x="90" y="16" fill="${C.fg}" font-size="12" font-weight="700" text-anchor="middle">T (K)</text>
      <text x="230" y="16" fill="${C.fg}" font-size="12" font-weight="700" text-anchor="middle">T_F (°F)</text>
      <line x1="90" y1="46" x2="230" y2="46" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4,3"/>
      <text x="80" y="50" fill="${C.fg}" font-size="11.5" font-weight="600" text-anchor="end">373</text>
      <text x="240" y="50" fill="${C.fg}" font-size="11.5" font-weight="600">212</text>
      <line x1="90" y1="94" x2="230" y2="94" stroke="${C.accent}" stroke-width="1.6" stroke-dasharray="4,3"/>
      <circle cx="90" cy="94" r="4" fill="${C.accent}"/>
      <circle cx="230" cy="94" r="4" fill="${C.accent}"/>
      <text x="80" y="98" fill="${C.accent}" font-size="11.5" font-weight="700" text-anchor="end">A (339)</text>
      <text x="240" y="98" fill="${C.accent}" font-size="11.5" font-weight="700">B (?)</text>
      <line x1="90" y1="166" x2="230" y2="166" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4,3"/>
      <text x="80" y="170" fill="${C.fg}" font-size="11.5" font-weight="600" text-anchor="end">273</text>
      <text x="240" y="170" fill="${C.fg}" font-size="11.5" font-weight="600">32</text>
    `)}</div>`,

    'tf-77': polyGraph({
      xLabel: 'τ',
      yLabel: 't (°C)',
      yTicks: [{ y: 74, label: '100', guideRight: 268 }],
      segments: [{ d: 'M 56 186 L 130 186 L 208 74 L 268 74 L 316 38', color: C.accent, width: 2.8 }],
      points: [
        { x: 130, y: 186, label: 'A', dx: 2, dy: -8 },
        { x: 208, y: 74, label: 'B', dx: -6, dy: -8 },
        { x: 268, y: 74, label: 'C', dx: 4, dy: -8 },
        { x: 316, y: 38, label: 'D', dx: 6, dy: 4 }
      ]
    }),

    'tf-105': polyGraph({
      xLabel: 'Q (kJ)',
      yLabel: 't (°C)',
      xTicks: [
        { x: 132, label: '165' },
        { x: 222, label: '375', guideTop: 64 },
        { x: 312, label: '605', guideTop: 64 }
      ],
      yTicks: [{ y: 64, label: '100', guideRight: 312 }],
      segments: [{ d: 'M 56 186 L 132 186 L 222 64 L 312 64', color: C.accent, width: 2.8 }],
      points: [
        { x: 132, y: 186, label: 'A', dx: 2, dy: -8 },
        { x: 222, y: 64, label: 'B', dx: -6, dy: -8 },
        { x: 312, y: 64, label: 'C', dx: 4, dy: -8 }
      ]
    }),

    'tf-106': polyGraph({
      xLabel: 'Q (kJ)',
      yLabel: 't (°C)',
      zeroY: 152,
      xTicks: [
        { x: 145, label: '174' },
        { x: 230, label: '384', guideTop: 64 },
        { x: 316, label: '614', guideTop: 64 }
      ],
      yTicks: [
        { y: 184, label: '−10' },
        { y: 64, label: '100', guideRight: 316 }
      ],
      segments: [{ d: 'M 56 184 L 84 152 L 145 152 L 230 64 L 316 64', color: C.accent, width: 2.6 }],
      points: [
        { x: 56, y: 184, label: 'A', dx: 6, dy: 4 },
        { x: 84, y: 152, label: 'B', dx: -4, dy: -8 },
        { x: 145, y: 152, label: 'C', dx: 4, dy: -8 },
        { x: 230, y: 64, label: 'D', dx: -6, dy: -8 },
        { x: 316, y: 64, label: 'E', dx: 4, dy: -8 }
      ]
    }),

    'tf-107': polyGraph({
      xLabel: 'Q (kJ)',
      yLabel: 't (°C)',
      xTicks: [
        { x: 130, label: '33' },
        { x: 225, label: '75', guideTop: 64 },
        { x: 315, label: '121', guideTop: 64 }
      ],
      yTicks: [{ y: 64, label: '100', guideRight: 315 }],
      segments: [{ d: 'M 56 186 L 130 186 L 225 64 L 315 64', color: C.accent, width: 2.8 }],
      points: [
        { x: 130, y: 186, label: 'A', dx: 2, dy: -8 },
        { x: 225, y: 64, label: 'B', dx: -6, dy: -8 },
        { x: 315, y: 64, label: 'C', dx: 4, dy: -8 }
      ]
    }),

    'tf-108': polyGraph({
      xLabel: 'Q (kJ)',
      yLabel: 't (°C)',
      xTicks: [
        { x: 220, label: '170' },
        { x: 292, label: '177', guideTop: 94 }
      ],
      yTicks: [{ y: 94, label: '3', guideRight: 292 }],
      segments: [{ d: 'M 56 186 L 220 186 L 292 94', color: C.accent, width: 2.8 }],
      points: [
        { x: 220, y: 186, label: 'A', dx: 2, dy: -8 },
        { x: 292, y: 94, label: 'B', dx: 6, dy: -4 }
      ]
    }),

    'tf-110': polyGraph({
      xLabel: 'τ (phút)',
      yLabel: 't (°C)',
      xTicks: [
        { x: 215, label: '50' },
        { x: 290, label: '60', guideTop: 96 }
      ],
      yTicks: [{ y: 96, label: '2', guideRight: 290 }],
      segments: [{ d: 'M 56 186 L 215 186 L 290 96', color: C.accent, width: 2.8 }],
      points: [
        { x: 215, y: 186, label: 'A', dx: 2, dy: -8 },
        { x: 290, y: 96, label: 'B', dx: 6, dy: -4 }
      ]
    }),

    'sa-19': FIVE_GAS_GRAPHS,
    'sa-20': FIVE_GAS_GRAPHS,
    'sa-22': FIVE_GAS_GRAPHS,

    'sa-21': polyGraph({
      xLabel: 'T',
      yLabel: 'V',
      xTicks: [
        { x: 138, label: 'T₁', guideTop: 134 },
        { x: 256, label: 'T₂', guideTop: 58 }
      ],
      yTicks: [
        { y: 58, label: 'V₂', guideRight: 256 },
        { y: 134, label: 'V₁', guideRight: 256 }
      ],
      segments: [
        { d: 'M 56 186 L 138 134', color: C.muted, width: 1.5, dash: '4,3' },
        { d: 'M 138 134 L 256 58', color: C.accent, width: 2.4, arrow: true },
        { d: 'M 256 58 L 256 134', color: C.accent, width: 2.4, arrow: true },
        { d: 'M 256 134 L 138 134', color: C.accent, width: 2.4, arrow: true }
      ],
      points: [
        { x: 138, y: 134, label: '(1)', dx: -18, dy: -8 },
        { x: 256, y: 58, label: '(2)', dx: 6, dy: -4 },
        { x: 256, y: 134, label: '(3)', dx: 8, dy: 4 }
      ]
    }),

    'sa-32': polyGraph({
      xLabel: 'T (K)',
      yLabel: 'V (lít)',
      xTicks: [
        { x: 156, label: 'T₁', guideTop: 122 },
        { x: 256, label: '380', guideTop: 58 }
      ],
      yTicks: [
        { y: 58, label: '20', guideRight: 256 },
        { y: 122, label: '10', guideRight: 156 }
      ],
      segments: [
        { d: 'M 56 186 L 156 122', color: C.muted, width: 1.5, dash: '4,3' },
        { d: 'M 156 122 L 256 58', color: C.accent, width: 2.6, arrow: true }
      ],
      points: [
        { x: 156, y: 122, label: '(1)', dx: -16, dy: -8 },
        { x: 256, y: 58, label: '(2)', dx: 6, dy: -4 }
      ]
    })
  };

  DIAGRAMS['tf-109'] = DIAGRAMS['tf-50'];

  window.QUIZ_DIAGRAMS = DIAGRAMS;
})();
