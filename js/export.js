/**
 * export.js - Slide capture and PNG download
 */

/** Capture a single slide as a canvas element */
async function captureSlide(slideId, fmt, tpl) {
  const origFmt = FMT, origTpl = TPL;
  FMT = fmt;
  TPL = tpl;

  const hr = document.getElementById('hR');
  hr.style.cssText = 'position:fixed;left:0;top:0;z-index:9999;opacity:0;pointer-events:none;';
  hr.innerHTML = RENDERERS[slideId]();

  if (slideId === 'map') {
    drawMapOnCanvas(hr.querySelector('#mapC'));
  }

  await new Promise(r => setTimeout(r, 150));

  const el = hr.querySelector('.cw');
  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    backgroundColor: null,
    logging: false,
    width: el.offsetWidth,
    height: el.offsetHeight,
  });

  hr.innerHTML = '';
  hr.style.cssText = 'position:absolute;left:-9999px;top:-9999px;';
  FMT = origFmt;
  TPL = origTpl;

  return canvas;
}

/** Save a canvas as a downloadable PNG */
function savePNG(canvas, filename) {
  canvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

/** Download the currently visible slide */
async function downloadCurrent() {
  const overlay = document.getElementById('dlO');
  overlay.classList.add('act');
  document.getElementById('dlP').textContent = '';

  try {
    const slide = getActiveSlides()[SL];
    const canvas = await captureSlide(slide.id, FMT, TPL);
    savePNG(canvas, `${getFormData().ca}_${slide.id}_${FMT}_${TPL}.png`);
  } catch (e) {
    console.error(e);
    alert('Error generating image: ' + e.message);
  }

  setTimeout(() => overlay.classList.remove('act'), 500);
}

/** Download all enabled slides as a carousel */
async function downloadAll() {
  const overlay = document.getElementById('dlO');
  overlay.classList.add('act');
  const slides = getActiveSlides();
  const progress = document.getElementById('dlP');

  try {
    for (let i = 0; i < slides.length; i++) {
      progress.textContent = `${i + 1}/${slides.length}: ${slides[i].lb}...`;
      const canvas = await captureSlide(slides[i].id, FMT, TPL);
      const num = String(i + 1).padStart(2, '0');
      savePNG(canvas, `${getFormData().ca}_${num}_${slides[i].id}_${FMT}_${TPL}.png`);
      await new Promise(r => setTimeout(r, 600));
    }
    progress.textContent = '✅ Done!';
    await new Promise(r => setTimeout(r, 800));
  } catch (e) {
    console.error(e);
    alert('Error: ' + e.message);
  }

  overlay.classList.remove('act');
}
