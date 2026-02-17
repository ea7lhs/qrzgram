/**
 * adif-parser.js - ADIF file parsing and form auto-fill
 */

/** Parse an ADIF text string into structured data */
function parseADIF(text) {
  // --- Parse header fields ---
  const hdr = {};
  const hEnd = text.search(/<eoh>/i);
  if (hEnd !== -1) {
    const hTxt = text.substring(0, hEnd);
    const hrx = /<(\w+):(\d+)(?::(\w+))?>/gi;
    let hm;
    while ((hm = hrx.exec(hTxt)) !== null) {
      hdr[hm[1].toUpperCase()] = hTxt.substring(hm.index + hm[0].length, hm.index + hm[0].length + parseInt(hm[2])).trim();
    }
  }

  // --- Parse QSO records ---
  const recs = [];
  const body = hEnd !== -1 ? text.substring(hEnd + 5) : text;
  body.split(/<eor>/i).filter(c => c.trim()).forEach(chunk => {
    const rec = {};
    const rx = /<(\w+):(\d+)(?::(\w+))?>/gi;
    let m;
    while ((m = rx.exec(chunk)) !== null) {
      rec[m[1].toUpperCase()] = chunk.substring(m.index + m[0].length, m.index + m[0].length + parseInt(m[2])).trim();
    }
    if (Object.keys(rec).length) recs.push(rec);
  });

  // --- Aggregate statistics ---
  const bands = new Set(), modes = new Set(), dxcc = new Set(), calls = new Set();
  const grids = new Map(), bandCount = {}, modeCount = {}, hourCount = {};
  const dxList = [], dates = new Set(), freqs = new Map();
  const stCalls = new Set(), myGrids = new Set(), myQTHs = new Set();
  const ops = new Set(), myAnts = new Set(), txPwrs = new Set();

  recs.forEach(r => {
    if (r.BAND) {
      const b = r.BAND.toLowerCase();
      bands.add(b);
      bandCount[b] = (bandCount[b] || 0) + 1;
    }
    if (r.MODE) {
      const m = r.MODE.toUpperCase();
      modes.add(m);
      modeCount[m] = (modeCount[m] || 0) + 1;
    }
    if (r.DXCC) dxcc.add(r.DXCC);
    if (r.CALL) calls.add(r.CALL.toUpperCase());
    if (r.GRIDSQUARE) {
      const g = r.GRIDSQUARE.substring(0, 4).toUpperCase();
      grids.set(g, (grids.get(g) || 0) + 1);
    }
    if (r.TIME_ON) {
      const h = r.TIME_ON.substring(0, 2);
      hourCount[h] = (hourCount[h] || 0) + 1;
    }
    if (r.CALL) {
      dxList.push({
        call: r.CALL.toUpperCase(),
        grid: r.GRIDSQUARE ? r.GRIDSQUARE.substring(0, 4) : '',
        band: r.BAND || '',
        mode: r.MODE || '',
        dxcc: r.DXCC || '',
      });
    }

    // Station info extraction
    if (r.QSO_DATE)          dates.add(r.QSO_DATE);
    if (r.FREQ)              freqs.set(r.FREQ, (freqs.get(r.FREQ) || 0) + 1);
    if (r.STATION_CALLSIGN)  stCalls.add(r.STATION_CALLSIGN.toUpperCase());
    if (r.OPERATOR)          ops.add(r.OPERATOR.toUpperCase());
    if (r.MY_GRIDSQUARE)     myGrids.add(r.MY_GRIDSQUARE.toUpperCase());
    if (r.MY_CITY)           myQTHs.add(r.MY_CITY);
    if (r.MY_ANTENNA)        myAnts.add(r.MY_ANTENNA);
    if (r.TX_PWR)            txPwrs.add(r.TX_PWR);
    if (r.MY_NAME)           hdr._MY_NAME = r.MY_NAME;
    if (r.MY_SOTA_REF)       hdr._SOTA = r.MY_SOTA_REF;
    if (r.MY_POTA_REF)       hdr._POTA = r.MY_POTA_REF;
    if (r.MY_SIG_INFO)       hdr._SIG_INFO = r.MY_SIG_INFO;
    if (r.MY_SIG)            hdr._SIG = r.MY_SIG;
  });

  // Most used frequency
  let topFreq = '';
  if (freqs.size > 0) {
    let mx = 0;
    freqs.forEach((c, f) => { if (c > mx) { mx = c; topFreq = f; } });
  }

  // Date range
  const dateArr = [...dates].sort();
  let dateRange = '', dateISO = '';
  if (dateArr.length === 1) {
    const d = dateArr[0];
    dateISO = `${d.substring(0,4)}-${d.substring(4,6)}-${d.substring(6,8)}`;
    dateRange = dateISO;
  } else if (dateArr.length > 1) {
    const d1 = dateArr[0], d2 = dateArr[dateArr.length - 1];
    if (d1 === d2) {
      dateISO = `${d1.substring(0,4)}-${d1.substring(4,6)}-${d1.substring(6,8)}`;
      dateRange = dateISO;
    } else {
      dateRange = `${d1.substring(6,8)}/${d1.substring(4,6)} - ${d2.substring(6,8)}/${d2.substring(4,6)}/${d2.substring(0,4)}`;
    }
  }

  // Reference string (POTA/SOTA/SIG)
  let refStr = '';
  if (hdr._POTA)                    refStr = 'POTA ' + hdr._POTA;
  else if (hdr._SOTA)               refStr = 'SOTA ' + hdr._SOTA;
  else if (hdr._SIG && hdr._SIG_INFO) refStr = hdr._SIG + ' ' + hdr._SIG_INFO;

  return {
    qsos: recs.length, bands, modes, dxcc: dxcc.size, calls: calls.size,
    bandCount, modeCount, hourCount, grids, dxList,
    stationCall: [...stCalls][0] || '',
    operators: [...ops],
    myGrid: [...myGrids][0] || '',
    myQTH: [...myQTHs][0] || '',
    topFreq, dateISO, dateRange, refStr,
    txPower: [...txPwrs].join(', '),
    myAntenna: [...myAnts][0] || '',
    header: hdr,
  };
}

/** Auto-fill form fields from parsed ADIF data (only fills empty fields) */
function autoFillForm(adifData) {
  const af = (id, val) => {
    const el = document.getElementById(id);
    if (!el.value && val) el.value = val;
  };

  af('callsign', adifData.stationCall);
  af('locator', adifData.myGrid);
  af('qth', adifData.myQTH);
  af('modes', [...adifData.modes].join(', '));
  af('bands', [...adifData.bands].join(', '));
  af('operators', adifData.operators.join(', '));
  af('reference', adifData.refStr);
  af('power', adifData.txPower);
  af('antenna', adifData.myAntenna);

  if (adifData.topFreq) {
    const mhz = parseFloat(adifData.topFreq);
    af('mainFreq', mhz ? mhz.toFixed(3) + ' MHz' : '');
  }
  if (adifData.dateISO) af('actDate', adifData.dateISO);
}

/** Set up ADIF drag-drop and file input handlers */
function initAdifHandlers() {
  const drop = document.getElementById('adifDrop');
  const fileInput = document.getElementById('adifFile');

  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('dg'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('dg'));
  drop.addEventListener('drop', e => {
    e.preventDefault();
    drop.classList.remove('dg');
    if (e.dataTransfer.files[0]) loadAdifFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', e => {
    if (e.target.files[0]) loadAdifFile(e.target.files[0]);
  });
}

/** Load and parse an ADIF file */
function loadAdifFile(file) {
  const reader = new FileReader();
  reader.onload = e => {
    AD = parseADIF(e.target.result);

    // Update stats display
    document.getElementById('sQ').textContent = AD.qsos;
    document.getElementById('sD').textContent = AD.dxcc;
    document.getElementById('sB').textContent = AD.bands.size;
    document.getElementById('sM').textContent = AD.modes.size;
    document.getElementById('adifStats').style.display = 'grid';

    // Auto-fill form
    autoFillForm(AD);

    // Update drop zone
    document.getElementById('adifDrop').innerHTML =
      `<span class="ic">✅</span><div>${file.name}</div><div class="hn">${AD.qsos} QSOs · Form auto-filled from log</div>`;

    refreshAll();
  };
  reader.readAsText(file);
}
