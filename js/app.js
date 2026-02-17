/**
 * app.js - Application state, UI controls, and initialization
 */

// === Global state ===
let FMT = 'sq';   // Format: 'sq' (square) or 'st' (story)
let TPL = 'signal'; // Template: signal, retro, neon, minimal
let SL = 0;        // Current slide index
let AD = null;     // Parsed ADIF data

// === Slide definitions ===
const SLIDE_DEFS = [
  { id: 'cover',    lb: 'Cover',       ic: '📡', al: 1 },
  { id: 'stats',    lb: 'Stats',       ic: '📊', af: 1 },
  { id: 'bands',    lb: 'Bands',       ic: '📻', af: 1 },
  { id: 'modes',    lb: 'Modes',       ic: '🎛️', af: 1 },
  { id: 'map',      lb: 'Grid Map',    ic: '🗺️', af: 1 },
  { id: 'timeline', lb: 'Timeline',    ic: '⏱️', af: 1 },
  { id: 'topdx',    lb: 'Top DX',      ic: '🌍', af: 1 },
  { id: 'closing',  lb: 'Closing',     ic: '👋', al: 1 },
];

let enabledSlides = SLIDE_DEFS.map(s => s.id);

// === Geo helpers ===

/** Convert Maidenhead grid square (4 char) to lat/lon */
function grid2LatLon(grid) {
  if (!grid || grid.length < 4) return null;
  const G = grid.toUpperCase();
  return {
    lat: (G.charCodeAt(1) - 65) * 10 - 90 + parseInt(G[3]) + 0.5,
    lon: (G.charCodeAt(0) - 65) * 20 - 180 + parseInt(G[2]) * 2 + 1,
  };
}

/** Haversine distance in km */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// === Form data ===

/** Read all form fields into a data object */
function getFormData() {
  const v = id => document.getElementById(id).value;
  return {
    ca:   v('callsign').toUpperCase() || 'W1AW',
    sp:   v('specialCall').toUpperCase(),
    act:  v('activityName') || 'Radio Activation',
    dt:   v('actDate') ? formatDate(v('actDate')) : '',
    ref:  v('reference'),
    loc:  v('locator').toUpperCase(),
    frq:  v('mainFreq'),
    mod:  v('modes'),
    bnd:  v('bands'),
    qth:  v('qth'),
    ops:  v('operators'),
    pwr:  v('power'),
    ant:  v('antenna'),
    qsos: AD ? AD.qsos : 0,
    dxcc: AD ? AD.dxcc : 0,
    bc:   AD ? AD.bands.size : 0,
    mc:   AD ? AD.modes.size : 0,
    uc:   AD ? AD.calls : 0,
    gc:   AD ? AD.grids.size : 0,
  };
}

function formatDate(iso) {
  const p = iso.split('-');
  return `${p[2]}/${p[1]}/${p[0]}`;
}

function clearForm() {
  document.querySelectorAll('input:not([type=file]),textarea').forEach(e => e.value = '');
  AD = null;
  document.getElementById('adifStats').style.display = 'none';
  document.getElementById('adifDrop').innerHTML =
    '<span class="ic">📁</span><div>Drop your .adi/.adif file here</div><div class="hn">or click to browse</div>';
  refreshAll();
}

// === Slide management ===

function getActiveSlides() {
  return SLIDE_DEFS.filter(s => enabledSlides.includes(s.id) && (s.al || AD));
}

function clampSlideIndex() {
  const active = getActiveSlides();
  if (SL >= active.length) SL = active.length - 1;
  if (SL < 0) SL = 0;
}

function buildToggles() {
  document.getElementById('sToggles').innerHTML = SLIDE_DEFS.map(s => {
    const on = enabledSlides.includes(s.id);
    return `<button class="sti ${on ? 'on' : ''}" onclick="toggleSlide('${s.id}',this)"${s.al ? ' style="opacity:.5;pointer-events:none"' : ''}>
      <span>${on ? '✓' : '○'}</span> ${s.ic} ${s.lb}
    </button>`;
  }).join('');
}

function toggleSlide(id, btn) {
  const s = SLIDE_DEFS.find(x => x.id === id);
  if (s.al) return;

  if (enabledSlides.includes(id)) {
    enabledSlides = enabledSlides.filter(x => x !== id);
    btn.classList.remove('on');
    btn.querySelector('span').textContent = '○';
  } else {
    enabledSlides.push(id);
    enabledSlides.sort((a, b) =>
      SLIDE_DEFS.findIndex(x => x.id === a) - SLIDE_DEFS.findIndex(x => x.id === b)
    );
    btn.classList.add('on');
    btn.querySelector('span').textContent = '✓';
  }

  clampSlideIndex();
  refreshAll();
}

// === Navigation ===

function buildDots() {
  const active = getActiveSlides();
  document.getElementById('sDots').innerHTML = active.map((_, i) =>
    `<button class="sd ${i === SL ? 'act' : ''}" onclick="goSlide(${i})"></button>`
  ).join('');

  const lbl = active[SL];
  document.getElementById('sLbl').textContent = lbl
    ? `${lbl.ic} ${lbl.lb} (${SL + 1}/${active.length})`
    : '';
}

function goSlide(i)  { SL = i; render(); buildDots(); }
function prevSlide()  { SL = Math.max(0, SL - 1); render(); buildDots(); }
function nextSlide()  { SL = Math.min(getActiveSlides().length - 1, SL + 1); render(); buildDots(); }

function setFormat(fmt, btn) {
  FMT = fmt;
  document.querySelectorAll('.fts .tb').forEach(x => x.classList.remove('act'));
  btn.classList.add('act');
  render();
}

function setTemplate(tpl, btn) {
  TPL = tpl;
  document.querySelectorAll('.tc').forEach(x => x.classList.remove('act'));
  btn.classList.add('act');
  render();
}

// === Render ===

function render() {
  const active = getActiveSlides();
  clampSlideIndex();
  const slide = active[SL];
  if (!slide) return;

  document.getElementById('pFrame').innerHTML = RENDERERS[slide.id]();

  if (slide.id === 'map') {
    setTimeout(() => drawMapOnCanvas(document.getElementById('mapC')), 60);
  }
  buildDots();
}

function refreshAll() {
  render();
  buildDots();
}

// === Init ===

document.addEventListener('DOMContentLoaded', () => {
  // Debounced form updates
  document.querySelectorAll('input,textarea').forEach(el => {
    el.addEventListener('input', () => {
      clearTimeout(el._t);
      el._t = setTimeout(refreshAll, 300);
    });
  });

  // ADIF file handlers
  initAdifHandlers();

  // Initial render
  buildToggles();
  refreshAll();
});
