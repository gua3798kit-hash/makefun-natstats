// Pure SVG statistical visualization engine with zero external dependencies.
// Every chart emits accessible markup and data-tip attributes for interactive inspection.

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export function esc(str) {
  return String(str).replace(/[&<>"]/g, (ch) => ESC_MAP[ch]);
}

function niceStep(range, ticks) {
  const rough = range / Math.max(ticks, 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rough || 1)));
  const norm = rough / mag;
  if (norm <= 1.2) return 1 * mag;
  if (norm <= 2.2) return 2 * mag;
  if (norm <= 4.2) return 4 * mag;
  if (norm <= 6.5) return 5 * mag;
  return 10 * mag;
}

export function renderSparkline(values, color = '#0D5C75') {
  const w = 132;
  const h = 24;
  const pad = 2.5;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return [x, y];
  });
  const lineD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L${pts[pts.length - 1][0].toFixed(1)},${h - 1} L${pts[0][0].toFixed(1)},${h - 1} Z`;
  const [lx, ly] = pts[pts.length - 1];
  return `
    <svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${areaD}" fill="${color}" fill-opacity="0.13"/>
      <path d="${lineD}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="2.4" fill="${color}"/>
    </svg>`;
}

export function renderComboChart({
  title,
  labels,
  bars,
  line,
  barColor = '#0D5C75',
  lineColor = '#C44530',
  barLabel = 'Value',
  lineLabel = 'Growth',
  barFmt = (v) => String(v),
  lineFmt = (v) => `${v}%`,
  height = 228,
}) {
  const W = 640;
  const H = height;
  const m = { t: 22, r: 46, b: 28, l: 48 };
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;

  const barMaxRaw = Math.max(...bars) * 1.12;
  const barStep = niceStep(barMaxRaw, 4);
  const barMax = Math.ceil(barMaxRaw / barStep) * barStep;

  const lineStep = Math.max(...line) > 10 ? 4 : 2;
  const lineMax = Math.ceil(Math.max(...line, 8) / lineStep) * lineStep;
  const lineMin = Math.min(0, Math.floor(Math.min(...line) / lineStep) * lineStep);
  const lineSpan = lineMax - lineMin || 1;

  const yBar = (v) => m.t + ph - (v / barMax) * ph;
  const yLine = (v) => m.t + ph - ((v - lineMin) / lineSpan) * ph;
  const slot = pw / labels.length;
  const bw = Math.min(40, slot * 0.52);

  let grid = '';
  for (let v = 0; v <= barMax + 1e-6; v += barStep) {
    const y = yBar(v);
    grid += `<line x1="${m.l}" y1="${y.toFixed(1)}" x2="${W - m.r}" y2="${y.toFixed(1)}" stroke="var(--grid-line)" stroke-width="1"/>`;
    grid += `<text x="${m.l - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-size="10.5">${esc(barFmt(v, true))}</text>`;
  }

  for (let lv = lineMin; lv <= lineMax + 1e-6; lv += lineStep) {
    const y = yLine(lv);
    grid += `<text x="${W - m.r + 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="start" fill="${lineColor}" font-size="10.5">${lv.toFixed(0)}%</text>`;
  }

  let barEls = '';
  const linePts = [];
  labels.forEach((lbl, i) => {
    const cx = m.l + slot * i + slot / 2;
    const bx = cx - bw / 2;
    const by = yBar(bars[i]);
    const bh = m.t + ph - by;
    const tip = `${lbl}|${barLabel}: ${barFmt(bars[i])}|${lineLabel}: ${lineFmt(line[i])}`;
    const ly = yLine(line[i]);
    const barLabelY = Math.abs(ly - (by - 5)) < 14 ? Math.min(by - 5, ly - 10) : by - 5;
    barEls += `<rect class="chart-hit" x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${barColor}" fill-opacity="0.88" data-tip="${esc(tip)}"/>`;
    barEls += `<text x="${cx.toFixed(1)}" y="${barLabelY.toFixed(1)}" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="700">${esc(barFmt(bars[i], true))}</text>`;
    barEls += `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--ink-secondary)" font-size="11" font-weight="600">${esc(lbl)}</text>`;
    linePts.push([cx, ly, lbl, line[i], bars[i], by]);
  });

  const pathD = linePts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const dots = linePts
    .map(([x, y, lbl, lv, bv, by]) => {
      const tip = `${lbl}|${barLabel}: ${barFmt(bv)}|${lineLabel}: ${lineFmt(lv)}`;
      const labelTxt = lineFmt(lv);
      const pillW = Math.max(30, labelTxt.length * 6.4 + 8);
      // Avoid overlapping the bar top label: place pill below dot when near bar crown
      const nearCrown = y > by - 26 && y < by + 16;
      const pillY = nearCrown ? y + 7 : y - 22;
      const textY = pillY + 10.5;
      return `<circle class="chart-hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="var(--surface)" stroke="${lineColor}" stroke-width="2.4" data-tip="${esc(tip)}"/>
              <rect x="${(x - pillW / 2).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="14.5" rx="3" fill="var(--surface)" fill-opacity="0.95" stroke="${lineColor}" stroke-opacity="0.45" stroke-width="0.9"/>
              <text x="${x.toFixed(1)}" y="${textY.toFixed(1)}" text-anchor="middle" fill="${lineColor}" font-size="9.5" font-weight="700">${esc(labelTxt)}</text>`;
    })
    .join('');

  return `
    <div class="chart-box">
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
        <title>${esc(title)}</title>
        ${grid}
        ${barEls}
        <path d="${pathD}" fill="none" stroke="${lineColor}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        ${dots}
      </svg>
    </div>`;
}

export function renderLineChart({
  title,
  labels,
  series,
  unit = '',
  yMinOverride = null,
  zeroLine = false,
  callout = null,
  height = 200,
}) {
  const W = 440;
  const H = height;
  const m = { t: 18, r: 54, b: 26, l: 42 };
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;

  const allVals = series.flatMap((s) => s.values);
  const rawMax = Math.max(...allVals);
  const rawMin = yMinOverride !== null ? yMinOverride : Math.min(...allVals);
  const padSpan = (rawMax - rawMin || 1) * 0.14;
  const step = niceStep(rawMax - rawMin + padSpan * 2, 4);
  const yMin = Math.floor((rawMin - padSpan * 0.4) / step) * step;
  const yMax = Math.ceil((rawMax + padSpan * 0.6) / step) * step;
  const span = yMax - yMin || 1;

  const xAt = (i) => m.l + (i / Math.max(labels.length - 1, 1)) * pw;
  const yAt = (v) => m.t + ph - ((v - yMin) / span) * ph;

  let grid = '';
  for (let v = yMin; v <= yMax + 1e-6; v += step) {
    const y = yAt(v);
    const isZero = zeroLine && Math.abs(v) < 1e-6;
    grid += `<line x1="${m.l}" y1="${y.toFixed(1)}" x2="${W - m.r}" y2="${y.toFixed(1)}" stroke="${isZero ? 'var(--ink-muted)' : 'var(--grid-line)'}" stroke-width="${isZero ? '1.3' : '1'}" ${isZero ? 'stroke-dasharray="4 3"' : ''}/>`;
    grid += `<text x="${m.l - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-size="10">${v.toFixed(step < 1 ? 1 : 0)}${esc(unit)}</text>`;
  }

  let xAxis = '';
  labels.forEach((lbl, i) => {
    const x = xAt(i);
    if (labels.length <= 8 || i % 2 === 0 || i === labels.length - 1) {
      xAxis += `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--ink-secondary)" font-size="10.5" font-weight="600">${esc(lbl)}</text>`;
    }
  });

  let calloutSvg = '';
  if (callout && labels.includes(callout.label)) {
    const idx = labels.indexOf(callout.label);
    const cx = xAt(idx);
    calloutSvg = `
      <line x1="${cx.toFixed(1)}" y1="${m.t}" x2="${cx.toFixed(1)}" y2="${m.t + ph}" stroke="var(--vermilion)" stroke-width="1" stroke-dasharray="3 3" opacity="0.65"/>
      <rect x="${(cx - 48).toFixed(1)}" y="${m.t + 2}" width="96" height="16" rx="3" fill="var(--vermilion-soft)"/>
      <text x="${cx.toFixed(1)}" y="${m.t + 13}" text-anchor="middle" fill="var(--vermilion)" font-size="9.2" font-weight="700">${esc(callout.text)}</text>`;
  }

  let paths = '';
  const endLabels = [];
  const baseLineY = zeroLine && yMin <= 0 && yMax >= 0 ? yAt(0) : m.t + ph;
  series.forEach((s) => {
    const pts = s.values.map((v, i) => [xAt(i), yAt(v), v, labels[i]]);
    const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    if (s.area) {
      const areaD = `${d} L${pts[pts.length - 1][0].toFixed(1)},${baseLineY.toFixed(1)} L${pts[0][0].toFixed(1)},${baseLineY.toFixed(1)} Z`;
      paths += `<path d="${areaD}" fill="${s.color}" fill-opacity="0.12"/>`;
    }
    paths += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.3" ${s.dashed ? 'stroke-dasharray="5 3"' : ''} stroke-linecap="round" stroke-linejoin="round"/>`;
    pts.forEach(([x, y, v, lbl]) => {
      const tip = `${lbl} · ${s.name}|${v}${unit}`;
      paths += `<circle class="chart-hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="var(--surface)" stroke="${s.color}" stroke-width="2" data-tip="${esc(tip)}"/>`;
    });
    const last = pts[pts.length - 1];
    endLabels.push({ y: last[1], val: last[2], color: s.color, name: s.short || s.name });
  });

  endLabels.sort((a, b) => a.y - b.y);
  for (let i = 1; i < endLabels.length; i++) {
    if (endLabels[i].y - endLabels[i - 1].y < 14) {
      endLabels[i].y = endLabels[i - 1].y + 14;
    }
  }
  const endText = endLabels
    .map((e) => `<text x="${W - m.r + 6}" y="${(e.y + 3.5).toFixed(1)}" fill="${e.color}" font-size="10" font-weight="700">${esc(e.val + unit)}</text>`)
    .join('');

  return `
    <div class="chart-box">
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
        <title>${esc(title)}</title>
        ${grid}
        ${calloutSvg}
        ${xAxis}
        ${paths}
        ${endText}
      </svg>
    </div>`;
}

export function renderGroupedBarChart({
  title,
  labels,
  groups,
  fmt = (v) => String(v),
  height = 200,
}) {
  const W = 440;
  const H = height;
  const m = { t: 18, r: 12, b: 26, l: 42 };
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;

  const maxRaw = Math.max(...groups.flatMap((g) => g.values)) * 1.14;
  const step = niceStep(maxRaw, 4);
  const yMax = Math.ceil(maxRaw / step) * step;
  const yAt = (v) => m.t + ph - (v / yMax) * ph;

  let grid = '';
  for (let v = 0; v <= yMax + 1e-6; v += step) {
    const y = yAt(v);
    grid += `<line x1="${m.l}" y1="${y.toFixed(1)}" x2="${W - m.r}" y2="${y.toFixed(1)}" stroke="var(--grid-line)" stroke-width="1"/>`;
    grid += `<text x="${m.l - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-size="10">${esc(fmt(v, true))}</text>`;
  }

  const slot = pw / labels.length;
  const innerW = slot * 0.72;
  const bw = innerW / groups.length - 2;
  let bars = '';

  labels.forEach((lbl, i) => {
    const x0 = m.l + slot * i + (slot - innerW) / 2;
    groups.forEach((g, gi) => {
      const val = g.values[i];
      const x = x0 + gi * (bw + 2);
      const y = yAt(val);
      const bh = m.t + ph - y;
      const tip = `${lbl} · ${g.name}|${fmt(val)}`;
      bars += `<rect class="chart-hit" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(4, bw).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${g.color}" data-tip="${esc(tip)}"/>`;
    });
    bars += `<text x="${(m.l + slot * i + slot / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="var(--ink-secondary)" font-size="10.5" font-weight="600">${esc(lbl)}</text>`;
  });

  return `
    <div class="chart-box">
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
        <title>${esc(title)}</title>
        ${grid}
        ${bars}
      </svg>
    </div>`;
}

export function renderHorizontalBarChart({
  title,
  items,
  fmt = (v) => String(v),
  barColor = '#0D5C75',
  rowHeight = 28,
}) {
  const W = 540;
  const m = { t: 8, r: 92, b: 10, l: 108 };
  const H = m.t + m.b + items.length * rowHeight;
  const pw = W - m.l - m.r;
  const maxVal = Math.max(...items.map((d) => d.value), 1);

  const rows = items
    .map((d, i) => {
      const y = m.t + i * rowHeight;
      const w = (d.value / maxVal) * pw;
      const color = d.color || barColor;
      const tip = `${d.label}|${fmt(d.value)}${d.extra ? '|' + d.extra : ''}`;
      return `
        <text x="${m.l - 8}" y="${y + 17}" text-anchor="end" fill="var(--ink)" font-size="11.5" font-weight="600">${esc(d.label)}</text>
        <rect x="${m.l}" y="${y + 5}" width="${pw}" height="16" rx="3" fill="var(--surface-alt)"/>
        <rect class="chart-hit" x="${m.l}" y="${y + 5}" width="${Math.max(3, w).toFixed(1)}" height="16" rx="3" fill="${color}" data-tip="${esc(tip)}"/>
        <text x="${(m.l + w + 6).toFixed(1)}" y="${y + 17}" fill="var(--ink)" font-size="11" font-weight="700">${esc(fmt(d.value))}${d.tag ? '  ' + esc(d.tag) : ''}</text>`;
    })
    .join('');

  return `
    <div class="chart-box">
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
        <title>${esc(title)}</title>
        ${rows}
      </svg>
    </div>`;
}

export function renderDivergingBarChart({ title, items, unit = '%', rowHeight = 26 }) {
  const W = 540;
  const m = { t: 8, r: 58, b: 10, l: 170 };
  const H = m.t + m.b + items.length * rowHeight;
  const pw = W - m.l - m.r;
  const rawMin = Math.min(...items.map((d) => d.value), 0);
  const rawMax = Math.max(...items.map((d) => d.value), 1);
  // Reserve explicit negative-side gutter so negative value labels never collide with category text
  const minVal = Math.min(rawMin - Math.max(2.6, (rawMax - rawMin) * 0.22), -4.8);
  const maxVal = rawMax * 1.06;
  const span = maxVal - minVal || 1;
  const zeroX = m.l + ((0 - minVal) / span) * pw;

  const rows = items
    .map((d, i) => {
      const y = m.t + i * rowHeight;
      const xVal = m.l + ((d.value - minVal) / span) * pw;
      const bx = Math.min(zeroX, xVal);
      const bw = Math.max(2, Math.abs(xVal - zeroX));
      const pos = d.value >= 0;
      const color = pos ? '#0D5C75' : '#C44530';
      const txtX = pos ? bx + bw + 6 : bx - 6;
      const anchor = pos ? 'start' : 'end';
      const valStr = `${pos ? '+' : ''}${d.value.toFixed(1)}${unit}`;
      return `
        <text x="${m.l - 10}" y="${y + 16.5}" text-anchor="end" fill="var(--ink)" font-size="11.2" font-weight="600">${esc(d.label)}</text>
        <rect class="chart-hit" x="${bx.toFixed(1)}" y="${y + 4}" width="${bw.toFixed(1)}" height="16" rx="3" fill="${color}" data-tip="${esc(d.label + '|' + valStr + ' YoY (NBS 2025)')}"/>
        <text x="${txtX.toFixed(1)}" y="${y + 16.5}" text-anchor="${anchor}" fill="${color}" font-size="11" font-weight="700">${esc(valStr)}</text>`;
    })
    .join('');

  return `
    <div class="chart-box">
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
        <title>${esc(title)}</title>
        <line x1="${zeroX.toFixed(1)}" y1="${m.t}" x2="${zeroX.toFixed(1)}" y2="${H - m.b}" stroke="var(--ink-muted)" stroke-width="1.2"/>
        ${rows}
      </svg>
    </div>`;
}

export function renderDonutChart({ title, slices, centerTop, centerBottom, size = 148 }) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.365;
  const strokeW = size * 0.14;
  const circ = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.share, 0) || 100;
  let offset = 0;

  const segs = slices
    .map((s) => {
      const frac = s.share / total;
      const len = Math.max(0, frac * circ - 1.5);
      const dash = `${len.toFixed(2)} ${(circ - len).toFixed(2)}`;
      const rot = -90 + (offset / total) * 360;
      offset += s.share;
      const tip = `${s.label}|${s.share.toFixed(1)}%${s.detail ? '|' + s.detail : ''}`;
      return `<circle class="chart-hit" cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${s.color}" stroke-width="${strokeW.toFixed(1)}" stroke-dasharray="${dash}" transform="rotate(${rot.toFixed(2)} ${cx} ${cy})" data-tip="${esc(tip)}"/>`;
    })
    .join('');

  const legend = slices
    .map(
      (s) => `
      <div class="donut-row" data-tip="${esc(s.label + '|' + s.share.toFixed(1) + '%' + (s.detail ? '|' + s.detail : ''))}">
        <span class="legend-swatch" style="background:${s.color}"></span>
        <span class="donut-row-label">${esc(s.label)}${s.detail ? `<span class="donut-row-sub">${esc(s.detail)}</span>` : ''}</span>
        <span class="donut-row-val">${s.share.toFixed(1)}%</span>
      </div>`
    )
    .join('');

  return `
    <div class="donut-layout">
      <svg class="chart-svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(title)}">
        <title>${esc(title)}</title>
        <circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="var(--surface-alt)" stroke-width="${strokeW.toFixed(1)}"/>
        ${segs}
        <text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="var(--ink)" font-size="15" font-weight="800">${esc(centerTop)}</text>
        <text x="${cx}" y="${cy + 13}" text-anchor="middle" fill="var(--ink-muted)" font-size="9.5" font-weight="600">${esc(centerBottom)}</text>
      </svg>
      <div class="donut-legend">${legend}</div>
    </div>`;
}

export function attachChartInteractivity(root, tooltipEl) {
  const show = (ev, raw) => {
    const parts = raw.split('|');
    tooltipEl.innerHTML = `<strong>${esc(parts[0])}</strong>${parts.slice(1).map((p) => `<div>${esc(p)}</div>`).join('')}`;
    tooltipEl.hidden = false;
    const pad = 14;
    const x = Math.min(window.innerWidth - tooltipEl.offsetWidth - pad, ev.clientX + pad);
    const y = Math.max(pad, ev.clientY - tooltipEl.offsetHeight - 10);
    tooltipEl.style.left = `${Math.max(pad, x)}px`;
    tooltipEl.style.top = `${y}px`;
  };

  root.addEventListener('pointermove', (ev) => {
    const target = ev.target.closest('[data-tip]');
    if (!target) {
      tooltipEl.hidden = true;
      return;
    }
    show(ev, target.getAttribute('data-tip'));
  });

  root.addEventListener('pointerleave', () => {
    tooltipEl.hidden = true;
  });
}
