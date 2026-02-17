/**
 * map.js - World map canvas rendering
 */

// Simplified continent outlines [lat, lon] pairs
const CONTINENTS = [
  // Europe + N. Africa connection
  [[35,0],[40,-10],[43,-9],[44,0],[48,-5],[51,2],[54,5],[55,10],[60,10],[65,15],[70,25],[68,40],[60,30],[55,28],[50,25],[47,15],[44,12],[40,10],[38,5],[36,0]],
  // Africa
  [[35,0],[37,10],[32,12],[30,10],[25,15],[10,15],[5,10],[0,8],[-5,12],[-12,15],[-20,18],[-25,25],[-30,30],[-35,20],[-34,18],[-28,15],[-20,12],[-10,10],[0,0],[5,-5],[10,-8],[15,-15],[20,-15],[25,-10],[30,-5]],
  // Asia
  [[40,30],[35,35],[30,35],[25,45],[20,55],[25,65],[30,75],[35,80],[40,80],[45,85],[50,90],[55,80],[60,70],[65,75],[70,70],[75,100],[70,130],[65,140],[60,150],[55,135],[50,130],[45,135],[40,130],[35,120],[30,115],[25,100],[20,105],[15,100],[10,105],[5,100],[10,80],[15,75],[20,70],[25,60],[30,50],[35,45],[38,40]],
  // North America
  [[50,-60],[55,-60],[60,-65],[65,-70],[70,-80],[72,-95],[70,-110],[65,-120],[60,-130],[55,-135],[50,-130],[45,-125],[40,-125],[35,-120],[30,-115],[25,-110],[20,-105],[15,-95],[18,-88],[20,-87],[22,-85],[25,-80],[28,-80],[30,-85],[35,-75],[40,-70],[45,-65]],
  // South America
  [[10,-75],[5,-75],[0,-80],[-5,-80],[-10,-77],[-15,-75],[-20,-60],[-25,-55],[-30,-50],[-35,-55],[-40,-65],[-45,-70],[-50,-70],[-55,-68],[-50,-60],[-45,-65],[-35,-55],[-25,-45],[-20,-40],[-15,-40],[-10,-35],[-5,-35],[0,-50],[5,-60]],
  // Australia
  [[-15,130],[-20,115],[-25,115],[-30,115],[-35,118],[-37,140],[-35,150],[-30,153],[-25,150],[-20,148],[-15,145],[-12,135]],
];

/** Parse hex color to [r,g,b] */
function hexToRGB(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

/** Draw the full map on a canvas element */
function drawMapOnCanvas(cvs) {
  if (!cvs || !AD) return;

  const ctx = cvs.getContext('2d');
  const W = cvs.width, H = cvs.height;
  const SF = W / (FMT === 'sq' ? 468 : 333); // Scale factor for HiDPI

  // Mercator projection
  const proj = (lat, lon) => {
    const x = (lon + 180) / 360 * W;
    const lr = lat * Math.PI / 180;
    const mn = Math.log(Math.tan(Math.PI / 4 + lr / 2));
    return { x, y: H / 2 - (mn / Math.PI) * H / 2 };
  };

  // Background
  ctx.fillStyle = mapBackground(TPL);
  ctx.fillRect(0, 0, W, H);

  // Continents
  ctx.fillStyle = TPL === 'minimal' ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)';
  CONTINENTS.forEach(cont => {
    ctx.beginPath();
    cont.forEach(([la, lo], i) => {
      const p = proj(la, lo);
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fill();
  });

  // Grid lines
  ctx.strokeStyle = TPL === 'minimal' ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)';
  ctx.lineWidth = 0.5 * SF;
  for (let lo = -180; lo <= 180; lo += 30) {
    const p1 = proj(-80, lo), p2 = proj(80, lo);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  }
  for (let la = -60; la <= 80; la += 20) {
    const p1 = proj(la, -180), p2 = proj(la, 180);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  }

  // QSO points
  const a1 = accentColor(TPL), a2 = accentColor2(TPL);
  const d = getFormData();
  let opLL = grid2LatLon(d.loc);
  if (!opLL && d.ca.match(/^EA|^EB|^EC/i)) opLL = { lat: 40, lon: -4 };

  const pts = AD._mapPts || new Map();
  const mxQ = Math.max(...[...pts.values()].map(p => p.cnt), 1);
  const [ar, ag, ab] = hexToRGB(a1);

  pts.forEach(pt => {
    const p = proj(pt.lat, pt.lon);

    // Connection line from operator
    if (opLL) {
      const op = proj(opLL.lat, opLL.lon);
      ctx.beginPath(); ctx.moveTo(op.x, op.y); ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = `rgba(${ar},${ag},${ab},.12)`;
      ctx.lineWidth = 0.7 * SF;
      ctx.stroke();
    }

    // QSO dot (outer glow)
    const sz = (2.5 + Math.min(pt.cnt / mxQ * 5, 5)) * SF;
    ctx.beginPath(); ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
    ctx.fillStyle = a1;
    ctx.globalAlpha = 0.25 + pt.cnt / mxQ * 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;

    // QSO dot (core)
    ctx.beginPath(); ctx.arc(p.x, p.y, sz * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = a1;
    ctx.fill();
  });

  // Operator position marker
  if (opLL) {
    const op = proj(opLL.lat, opLL.lon);
    ctx.beginPath(); ctx.arc(op.x, op.y, 5 * SF, 0, Math.PI * 2);
    ctx.fillStyle = a2; ctx.fill();

    ctx.beginPath(); ctx.arc(op.x, op.y, 9 * SF, 0, Math.PI * 2);
    ctx.strokeStyle = a2; ctx.lineWidth = 1.5 * SF;
    ctx.globalAlpha = 0.4; ctx.stroke(); ctx.globalAlpha = 1;

    ctx.beginPath(); ctx.arc(op.x, op.y, 14 * SF, 0, Math.PI * 2);
    ctx.strokeStyle = a2; ctx.lineWidth = 1 * SF;
    ctx.globalAlpha = 0.2; ctx.stroke(); ctx.globalAlpha = 1;
  }
}
