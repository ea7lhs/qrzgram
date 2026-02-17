/**
 * themes.js - Color palettes and template style helpers
 * Each template (signal, retro, neon, minimal) has its own visual identity.
 */

// Color palettes per template
const PALETTES = {
  signal:  ['#00e5ff','#39ff14','#ff6d00','#ff1744','#ffd600','#ff0080','#7c4dff','#00bfa5','#ff9100','#448aff'],
  retro:   ['#ffaa00','#ff7700','#ffcc00','#ff5500','#ffdd55','#cc8800','#ffbb33','#dd9900','#ff6600','#eebb00'],
  neon:    ['#ff0080','#7b00ff','#ff80bf','#b040ff','#ff3399','#9933ff','#ff66aa','#8800cc','#ff1a8c','#aa00ff'],
  minimal: ['#e63946','#1d3557','#457b9d','#a8dadc','#f4a261','#2a9d8f','#264653','#e76f51','#606c38','#bc6c25'],
};

/** Get current template's color palette */
function getColors() {
  return PALETTES[TPL] || PALETTES.signal;
}

// === Template style helpers ===

function themeBackground(t) {
  const map = {
    signal:  'background:linear-gradient(160deg,#0a0e1a,#0d1f3c,#0a1628);',
    retro:   'background:#1a1205;',
    neon:    'background:linear-gradient(180deg,#0d0221,#150535,#1a0640,#0d0221);',
    minimal: 'background:#f5f0eb;color:#1a1a1a;',
  };
  return map[t] || map.signal;
}

function themeDecorations(t) {
  if (t === 'signal') return '<div class="gov"></div><div class="gl1"></div><div class="gl2"></div>';
  if (t === 'retro')  return '<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0%,rgba(255,170,0,.12),transparent 60%)"></div><div style="position:absolute;inset:12px;border:2px solid rgba(255,170,0,.2);border-radius:4px"></div>';
  if (t === 'neon')   return '<div style="position:absolute;bottom:0;left:0;right:0;height:50%;background:repeating-linear-gradient(90deg,rgba(255,0,128,.1) 0px,rgba(255,0,128,.1) 1px,transparent 1px,transparent 50px),repeating-linear-gradient(0deg,rgba(255,0,128,.06) 0px,rgba(255,0,128,.06) 1px,transparent 1px,transparent 50px);transform:perspective(300px) rotateX(45deg);transform-origin:bottom"></div><div style="position:absolute;width:200px;height:100px;bottom:45%;left:50%;transform:translateX(-50%);background:radial-gradient(ellipse at 50% 100%,rgba(255,0,128,.4),rgba(120,0,255,.15),transparent);border-radius:50% 50% 0 0"></div>';
  return '<div style="position:absolute;top:0;left:0;right:0;height:6px;background:linear-gradient(90deg,#e63946,#1d3557,#457b9d,#a8dadc)"></div>';
}

/** Primary accent color */
function accentColor(t) {
  return { retro: '#ffaa00', neon: '#ff0080', minimal: '#1d3557' }[t] || '#00e5ff';
}

/** Secondary accent color */
function accentColor2(t) {
  return { retro: '#ff7700', neon: '#7b00ff', minimal: '#e63946' }[t] || '#39ff14';
}

/** Dim text color */
function textDim(t) {
  return t === 'minimal' ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.35)';
}

/** Medium text color */
function textMed(t) {
  return t === 'minimal' ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.6)';
}

/** Heading text color */
function textHead(t) {
  return t === 'minimal' ? '#1a1a1a' : '#fff';
}

/** Callsign style (html2canvas compatible - no background-clip) */
function callsignStyle(t) {
  const base = "font-family:'Orbitron',sans-serif;font-weight:900;";
  if (t === 'retro')   return base + "color:#ffaa00;text-shadow:0 0 30px rgba(255,170,0,.3);";
  if (t === 'neon')    return base + "color:#fff;text-shadow:0 0 10px rgba(255,0,128,.8),0 0 40px rgba(255,0,128,.4);";
  if (t === 'minimal') return base + "color:#1d3557;";
  return base + "color:#00e5ff;text-shadow:0 0 30px rgba(0,229,255,.3),0 0 60px rgba(57,255,20,.15);";
}

/** Card background color */
function boxBg(t) {
  return t === 'minimal' ? 'rgba(29,53,87,.06)' : 'rgba(0,229,255,.05)';
}

/** Card border color */
function boxBorder(t) {
  return t === 'minimal' ? 'rgba(29,53,87,.12)' : 'rgba(0,229,255,.12)';
}

/** Map background color */
function mapBackground(t) {
  return { minimal: '#e8e2da', retro: '#1a1408', neon: '#0d021a' }[t] || '#0a1020';
}
