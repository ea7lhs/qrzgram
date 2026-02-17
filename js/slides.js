/**
 * slides.js - Slide renderer functions
 * Each function returns HTML for a specific slide type.
 */

// === Layout wrappers ===

function wrapSlide(html) {
  return `<div class="cw ${FMT}" id="cvEl" style="${themeBackground(TPL)}">${themeDecorations(TPL)}<div class="cn">${html}</div></div>`;
}

function wrapSlideCenter(html) {
  return `<div class="cw ${FMT}" id="cvEl" style="${themeBackground(TPL)}">${themeDecorations(TPL)}<div class="cn ct">${html}</div></div>`;
}

// === Reusable components ===

function infoRow(label, value) {
  if (!value) return '';
  return `<div style="display:flex;align-items:center;gap:7px">
    <span style="font-family:'Share Tech Mono',monospace;font-size:.58rem;letter-spacing:2px;color:${accentColor(TPL)};opacity:.7;text-transform:uppercase;min-width:55px">${label}</span>
    <span style="font-size:.78rem;color:${textMed(TPL)}">${value}</span>
  </div>`;
}

function statCard(label, value) {
  return `<div style="padding:12px 8px;background:${boxBg(TPL)};border:1px solid ${boxBorder(TPL)};border-radius:8px;text-align:center">
    <div style="font-family:'Orbitron',sans-serif;font-size:1.6rem;font-weight:700;color:${accentColor(TPL)}">${value}</div>
    <div style="font-family:'Share Tech Mono',monospace;font-size:.48rem;letter-spacing:1.5px;color:${textDim(TPL)};text-transform:uppercase;margin-top:2px">${label}</div>
  </div>`;
}

// === Slide renderers ===

function renderCover() {
  const d = getFormData();
  const callsign = d.sp || d.ca;
  const sz = FMT === 'sq' ? '2.8rem' : '2.4rem';

  const rows = [
    d.sp ? infoRow('Op.', d.ca) : '',
    infoRow('Fecha', d.dt), infoRow('QTH', d.qth), infoRow('Ref.', d.ref),
    infoRow('Grid', d.loc), infoRow('Freq.', d.frq), infoRow('Modes', d.mod),
    infoRow('Bands', d.bnd), infoRow('Ops.', d.ops), infoRow('PWR', d.pwr),
    infoRow('Ant.', d.ant),
  ].join('');

  let stats = '';
  if (d.qsos > 0) {
    stats = `<div style="display:flex;gap:10px;margin-top:auto;padding-top:10px">
      ${[['QSOs',d.qsos],['DXCC',d.dxcc],['Bands',d.bc]].map(([l,v]) =>
        `<div style="text-align:center;padding:8px 12px;background:${boxBg(TPL)};border:1px solid ${boxBorder(TPL)};border-radius:8px;flex:1">
          <div style="font-family:'Orbitron',sans-serif;font-size:1.4rem;font-weight:700;color:${accentColor(TPL)}">${v}</div>
          <div style="font-family:'Share Tech Mono',monospace;font-size:.48rem;letter-spacing:1.5px;color:${textDim(TPL)};text-transform:uppercase">${l}</div>
        </div>`
      ).join('')}</div>`;
  }

  return wrapSlide(
    `<div style="${callsignStyle(TPL)};font-size:${sz};letter-spacing:5px;line-height:1.1">${callsign}</div>` +
    `<div style="font-family:'Rajdhani',sans-serif;font-size:1.1rem;font-weight:600;color:${textHead(TPL)};margin-top:4px;letter-spacing:1px">${d.act}</div>` +
    `<div style="width:55px;height:3px;background:linear-gradient(90deg,${accentColor(TPL)},${accentColor2(TPL)});margin:9px 0;border-radius:2px"></div>` +
    `<div style="display:flex;flex-direction:column;gap:5px;flex:1">${rows}</div>` +
    stats +
    `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:8px;border-top:1px solid ${boxBorder(TPL)}">` +
      `<span style="font-family:'Share Tech Mono',monospace;font-size:.63rem;color:${accentColor2(TPL)}">${d.frq || '73!'}</span>` +
      `<span style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)};letter-spacing:1px">HAM RADIO ACTIVATION</span>` +
    `</div>`
  );
}

function renderStats() {
  const d = getFormData();
  const c = d.sp || d.ca;
  return wrapSlideCenter(
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;letter-spacing:3px;color:${accentColor(TPL)};opacity:.7;text-transform:uppercase">Activation Summary</div>` +
    `<div style="${callsignStyle(TPL)};font-size:${FMT==='sq'?'1.9rem':'1.7rem'};letter-spacing:4px">${c}</div>` +
    `<div style="font-family:'Rajdhani',sans-serif;font-size:.85rem;color:${textMed(TPL)};margin-top:2px">${d.act}</div>` +
    `<div style="width:70px;height:2px;background:linear-gradient(90deg,${accentColor(TPL)},${accentColor2(TPL)});margin:12px auto;border-radius:2px"></div>` +
    `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1;align-content:center;width:100%">` +
      statCard('QSOs', d.qsos) + statCard('DXCC', d.dxcc) +
      statCard('Bands', d.bc) + statCard('Modes', d.mc) +
      statCard('Unique Calls', d.uc) + statCard('Grids', d.gc) +
    `</div>` +
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.55rem;color:${textDim(TPL)};margin-top:auto;padding-top:8px">${d.dt} · ${d.qth||d.loc||''}</div>`
  );
}

function renderBands() {
  if (!AD) return wrapSlide('');
  const d = getFormData();
  const sorted = Object.entries(AD.bandCount).sort((a,b) => b[1] - a[1]);
  const mx = sorted[0] ? sorted[0][1] : 1;
  const cols = getColors();

  const bars = sorted.map(([band, n], i) => {
    const pct = Math.round(n / mx * 100);
    const c = cols[i % cols.length];
    return `<div style="display:flex;align-items:center;gap:7px">
      <div style="font-family:'Share Tech Mono',monospace;font-size:.63rem;color:${textMed(TPL)};min-width:38px;text-align:right">${band}</div>
      <div style="flex:1;height:20px;background:${TPL==='minimal'?'rgba(0,0,0,.06)':'rgba(255,255,255,.04)'};border-radius:4px;overflow:hidden">
        <div style="width:${pct}%;height:100%;background:${c};border-radius:4px;display:flex;align-items:center;padding-left:7px;font-family:'Share Tech Mono',monospace;font-size:.58rem;color:#000;font-weight:600">${n}</div>
      </div>
    </div>`;
  }).join('');

  return wrapSlide(
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;letter-spacing:3px;color:${accentColor(TPL)};opacity:.7;text-transform:uppercase">${d.sp||d.ca}</div>` +
    `<div style="font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:700;color:${textHead(TPL)};letter-spacing:2px;margin-bottom:10px">QSOs by Band</div>` +
    `<div style="display:flex;flex-direction:column;gap:5px;flex:1;justify-content:center">${bars}</div>` +
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)};margin-top:auto;padding-top:6px">Total: ${d.qsos} QSOs · ${d.act}</div>`
  );
}

function renderModes() {
  if (!AD) return wrapSlide('');
  const d = getFormData();
  const sorted = Object.entries(AD.modeCount).sort((a,b) => b[1] - a[1]);
  const total = sorted.reduce((s,e) => s + e[1], 0);
  const cols = getColors();

  let cum = 0, paths = '', legend = '';
  sorted.forEach(([mode, n], i) => {
    const pct = n / total, c = cols[i % cols.length];
    const s = cum * 360 - 90, e2 = (cum + pct) * 360 - 90;
    const la = pct > .5 ? 1 : 0, r = 70, cx = 90, cy = 90;
    const x1 = cx + r * Math.cos(s * Math.PI / 180), y1 = cy + r * Math.sin(s * Math.PI / 180);
    const x2 = cx + r * Math.cos(e2 * Math.PI / 180), y2 = cy + r * Math.sin(e2 * Math.PI / 180);

    if (pct >= .999) paths += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="18"/>`;
    else paths += `<path d="M${x1},${y1} A${r},${r} 0 ${la},1 ${x2},${y2}" fill="none" stroke="${c}" stroke-width="18"/>`;

    cum += pct;
    legend += `<div style="display:flex;align-items:center;gap:5px;font-family:'Share Tech Mono',monospace;font-size:.62rem;color:${textMed(TPL)}"><div style="width:9px;height:9px;border-radius:2px;background:${c}"></div>${mode} (${n} · ${Math.round(pct*100)}%)</div>`;
  });

  const svgSize = FMT === 'sq' ? '160' : '140';
  const svg = `<svg viewBox="0 0 180 180" style="width:${svgSize}px;height:${svgSize}px">${paths}<text x="90" y="83" text-anchor="middle" style="font-family:'Orbitron',sans-serif;font-size:22px;font-weight:700;fill:${accentColor(TPL)}">${total}</text><text x="90" y="100" text-anchor="middle" style="font-family:'Share Tech Mono',monospace;font-size:8px;fill:${textDim(TPL)}">QSOs</text></svg>`;

  return wrapSlide(
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;letter-spacing:3px;color:${accentColor(TPL)};opacity:.7;text-transform:uppercase">${d.sp||d.ca}</div>` +
    `<div style="font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:700;color:${textHead(TPL)};letter-spacing:2px;margin-bottom:10px">QSOs by Mode</div>` +
    `<div style="display:flex;align-items:center;justify-content:center;gap:20px;flex:1">${svg}<div style="display:flex;flex-direction:column;gap:4px">${legend}</div></div>` +
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)};margin-top:auto;padding-top:6px">${d.act}</div>`
  );
}

function renderMap() {
  if (!AD) return wrapSlide('');
  const pts = new Map();
  if (AD.grids.size > 0) {
    AD.grids.forEach((cnt, grid) => { const ll = grid2LatLon(grid); if (ll) pts.set(grid, { lat: ll.lat, lon: ll.lon, cnt }); });
  }
  if (pts.size === 0) {
    const dxccCnt = {};
    AD.dxList.forEach(dx => { if (dx.dxcc) dxccCnt[dx.dxcc] = (dxccCnt[dx.dxcc] || 0) + 1; });
    Object.entries(dxccCnt).forEach(([code, cnt]) => {
      const ll = dxcc2ll(code);
      if (ll) pts.set('dxcc_' + code, { lat: ll.lat, lon: ll.lon, cnt, name: ll.name });
    });
  }
  if (pts.size === 0) return wrapSlide(`<div style="color:${textDim(TPL)};text-align:center;flex:1;display:flex;align-items:center;justify-content:center">No location data available</div>`);

  AD._mapPts = pts;
  const d = getFormData(), S = 2;
  const cw = FMT === 'sq' ? 468 : 333;
  const ch = FMT === 'sq' ? 330 : 470;

  return wrapSlide(
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;letter-spacing:3px;color:${accentColor(TPL)};opacity:.7;text-transform:uppercase">${d.sp||d.ca}</div>` +
    `<div style="font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:700;color:${textHead(TPL)};letter-spacing:2px;margin-bottom:8px">Contact Map</div>` +
    `<div style="flex:1;display:flex;align-items:center;justify-content:center"><canvas id="mapC" width="${cw*S}" height="${ch*S}" style="border-radius:6px;width:${cw}px;height:${ch}px"></canvas></div>` +
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)};margin-top:auto;padding-top:6px;display:flex;justify-content:space-between"><span>${pts.size} locations · ${d.qsos} QSOs</span><span>${d.act}</span></div>`
  );
}

function renderTimeline() {
  if (!AD) return wrapSlide('');
  const d = getFormData(), hc = AD.hourCount;
  const hrs = Object.keys(hc).sort();
  if (!hrs.length) return wrapSlide(`<div style="color:${textDim(TPL)};text-align:center;flex:1;display:flex;align-items:center;justify-content:center">No time data available</div>`);

  const mn = parseInt(hrs[0]), mx2 = parseInt(hrs[hrs.length - 1]);
  const allHrs = [];
  for (let h = mn; h <= mx2; h++) allHrs.push(String(h).padStart(2, '0'));

  const mxV = Math.max(...Object.values(hc));
  const cols = getColors();

  const rows = allHrs.map((h, i) => {
    const v = hc[h] || 0, pct = mxV > 0 ? Math.round(v / mxV * 100) : 0;
    const c = cols[i % cols.length];
    return `<div style="display:flex;align-items:center;gap:5px">
      <div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)};min-width:32px;text-align:right">${h}:00</div>
      <div style="flex:1;height:14px;background:${TPL==='minimal'?'rgba(0,0,0,.04)':'rgba(255,255,255,.03)'};border-radius:3px;overflow:hidden"><div style="width:${pct}%;height:100%;background:${c};border-radius:3px"></div></div>
      <div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)};min-width:20px">${v||''}</div>
    </div>`;
  }).join('');

  return wrapSlide(
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;letter-spacing:3px;color:${accentColor(TPL)};opacity:.7;text-transform:uppercase">${d.sp||d.ca}</div>` +
    `<div style="font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:700;color:${textHead(TPL)};letter-spacing:2px;margin-bottom:10px">Timeline (UTC)</div>` +
    `<div style="display:flex;flex-direction:column;gap:3px;flex:1;justify-content:center">${rows}</div>` +
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)};margin-top:auto;padding-top:6px">${d.act}</div>`
  );
}

function renderTopDx() {
  if (!AD) return wrapSlide('');
  const d = getFormData();
  let opLL = grid2LatLon(d.loc);
  if (!opLL && d.ca.match(/^EA|^EB|^EC/i)) opLL = { lat: 40, lon: -4 };

  const seen = new Map();
  AD.dxList.forEach(dx => {
    const prev = seen.get(dx.call);
    if (!prev) seen.set(dx.call, dx);
    else if (dx.grid && !prev.grid) seen.set(dx.call, dx);
  });

  let list = [...seen.values()];
  list.forEach(dx => {
    let ll = grid2LatLon(dx.grid);
    if (!ll && dx.dxcc) ll = dxcc2ll(dx.dxcc);
    dx.ll = ll;
    dx.countryName = dx.dxcc ? dxccName(dx.dxcc) : '';
    dx.dist = (opLL && ll) ? haversineDistance(opLL.lat, opLL.lon, ll.lat, ll.lon) : 0;
  });

  list.sort((a,b) => b.dist - a.dist);
  list = list.filter(dx => dx.dist > 50);

  const top = list.slice(0, FMT === 'sq' ? 8 : 10);
  const cols = getColors();

  if (!top.length) return wrapSlide(`<div style="color:${textDim(TPL)};text-align:center;flex:1;display:flex;align-items:center;justify-content:center">Not enough data for Top DX</div>`);

  const items = top.map((dx, i) => {
    const info = dx.countryName + (dx.dist ? ' · ' + Math.round(dx.dist) + ' km' : '');
    return `<div style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:${boxBg(TPL)};border:1px solid ${boxBorder(TPL)};border-radius:6px">
      <div style="font-family:'Orbitron',sans-serif;font-size:.7rem;font-weight:700;color:${cols[i%cols.length]};min-width:22px">#${i+1}</div>
      <div style="font-family:'Share Tech Mono',monospace;font-size:.78rem;color:${textHead(TPL)};flex:1">${dx.call}</div>
      <div style="font-family:'Share Tech Mono',monospace;font-size:.55rem;color:${textDim(TPL)};text-align:right">${info}</div>
    </div>`;
  }).join('');

  return wrapSlide(
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;letter-spacing:3px;color:${accentColor(TPL)};opacity:.7;text-transform:uppercase">${d.sp||d.ca}</div>` +
    `<div style="font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:700;color:${textHead(TPL)};letter-spacing:2px;margin-bottom:10px">Top DX</div>` +
    `<div style="display:flex;flex-direction:column;gap:4px;flex:1;justify-content:center">${items}</div>` +
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)};margin-top:auto;padding-top:6px">From ${d.loc||d.qth||'QTH'} · ${d.act}</div>`
  );
}

function renderClosing() {
  const d = getFormData(), c = d.sp || d.ca;
  return wrapSlideCenter(
    `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center">` +
      `<div style="${callsignStyle(TPL)};font-size:${FMT==='sq'?'4.5rem':'3.8rem'};line-height:1">73</div>` +
      `<div style="font-family:'Rajdhani',sans-serif;font-size:1.1rem;color:${textMed(TPL)};margin-top:6px;letter-spacing:2px">Thanks for all the contacts!</div>` +
      `<div style="width:70px;height:2px;background:linear-gradient(90deg,${accentColor(TPL)},${accentColor2(TPL)});margin:16px 0;border-radius:2px"></div>` +
      `<div style="${callsignStyle(TPL)};font-size:1.4rem;letter-spacing:4px">${c}</div>` +
      `<div style="font-family:'Share Tech Mono',monospace;font-size:.72rem;color:${textMed(TPL)};margin-top:5px">${d.act}</div>` +
      (d.dt ? `<div style="font-family:'Share Tech Mono',monospace;font-size:.6rem;color:${textDim(TPL)};margin-top:3px">${d.dt}</div>` : '') +
      (d.qsos > 0 ? `<div style="font-family:'Orbitron',sans-serif;font-size:.95rem;color:${accentColor(TPL)};margin-top:14px">${d.qsos} QSOs</div>` : '') +
    `</div>` +
    `<div style="font-family:'Share Tech Mono',monospace;font-size:.52rem;color:${textDim(TPL)}">DE ${d.ca} · ${d.qth||d.loc||''}</div>`
  );
}

/** Renderer lookup table */
const RENDERERS = {
  cover: renderCover, stats: renderStats, bands: renderBands,
  modes: renderModes, map: renderMap, timeline: renderTimeline,
  topdx: renderTopDx, closing: renderClosing,
};
