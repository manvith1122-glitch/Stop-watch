let startTime = 0;
let elapsed   = 0;
let rafId     = null;
let running   = false;
let lapStart  = 0;
let laps      = [];


const C_SEC = 779.20;   
const C_MIN = 665.97;   
const C_HR  = 552.92; 


const dispHMS   = document.getElementById('display-hms');
const dispMS    = document.getElementById('display-ms');
const dot       = document.getElementById('status-dot');
const btnToggle = document.getElementById('btn-toggle');
const btnReset  = document.getElementById('btn-reset');
const btnLap    = document.getElementById('btn-lap');
const playIcon  = document.getElementById('play-icon');
const lapsList  = document.getElementById('laps-list');
const emptyMsg  = document.getElementById('empty-msg');
const arcSec    = document.getElementById('arc-sec');
const arcMin    = document.getElementById('arc-min');
const arcHr     = document.getElementById('arc-hr');

/**
 * Zero-pads a number to the given digit count.
 * @param {number} n
 * @param {number} d - number of digits (default 2)
 * @returns {string}
 */
function pad(n, d = 2) {
  return String(n).padStart(d, '0');
}

/**
 * Breaks a millisecond value into h/m/s/cs components.
 * @param {number} ms
 * @returns {{ h:number, m:number, s:number, cs:number }}
 */
function parseTime(ms) {
  const h  = Math.floor(ms / 3600000);
  const m  = Math.floor((ms % 3600000) / 60000);
  const s  = Math.floor((ms % 60000)  / 1000);
  const cs = Math.floor((ms % 1000)   / 10);
  return { h, m, s, cs };
}

/**
 * Returns "HH:MM:SS" string for a millisecond value.
 * @param {number} ms
 * @returns {string}
 */
function formatHMS(ms) {
  const { h, m, s } = parseTime(ms);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/**
 * Returns ".cs" centisecond string for a millisecond value.
 * @param {number} ms
 * @returns {string}
 */
function formatCS(ms) {
  const { cs } = parseTime(ms);
  return `.${pad(cs)}`;
}
function tick() {
  elapsed = Date.now() - startTime;

  const { h, m, s, cs } = parseTime(elapsed);
  dispHMS.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  dispMS.textContent  = `.${pad(cs)}`;

  arcSec.style.strokeDashoffset = C_SEC * (1 - (s + cs / 100) / 60);
  arcMin.style.strokeDashoffset = C_MIN * (1 - (m + s / 60)  / 60);
  arcHr.style.strokeDashoffset  = C_HR  * (1 - ((h % 12) + m / 60) / 12);

  rafId = requestAnimationFrame(tick);
}

function renderLaps() {
  if (!laps.length) {
    lapsList.innerHTML = '';
    lapsList.appendChild(emptyMsg);
    return;
  }

  const splits = laps.map(l => l.split);
  const best   = Math.min(...splits);
  const worst  = Math.max(...splits);
  const showBW = splits.length > 1;

  lapsList.innerHTML = laps
    .slice()
    .reverse()
    .map((lap, ri) => {
      const isBest  = showBW && lap.split === best;
      const isWorst = showBW && lap.split === worst;
      const cls     = isBest ? 'best' : isWorst ? 'worst' : '';

      const badge = isBest
        ? '<span class="badge badge-best">Best</span>'
        : isWorst
          ? '<span class="badge badge-worst">Slowest</span>'
          : '';

      const num = laps.length - ri;

      return `
        <div class="lap-item ${cls}">
          <span class="lap-num">#${pad(num)}</span>
          <span class="lap-split">
            ${formatHMS(lap.split)}<span style="font-size:12px;opacity:.6">${formatCS(lap.split)}</span>
            ${badge}
          </span>
          <span class="lap-total">${formatHMS(lap.total)}</span>
        </div>`;
    })
    .join('');
}
btnToggle.addEventListener('click', () => {
  if (!running) {
    startTime = Date.now() - elapsed;
    running   = true;

    dot.className       = 'status-dot running';
    btnToggle.className = 'btn btn-main pause';
    playIcon.className  = 'ti ti-player-pause';

    tick();
  } else {
    cancelAnimationFrame(rafId);
    running = false;

    dot.className       = 'status-dot paused';
    btnToggle.className = 'btn btn-main start';
    playIcon.className  = 'ti ti-player-play';
  }
});

btnReset.addEventListener('click', () => {
  cancelAnimationFrame(rafId);

  running  = false;
  elapsed  = 0;
  lapStart = 0;
  laps     = [];

  dispHMS.textContent = '00:00:00';
  dispMS.textContent  = '.00';
  dot.className       = 'status-dot';
  btnToggle.className = 'btn btn-main start';
  playIcon.className  = 'ti ti-player-play';

  arcSec.style.strokeDashoffset = C_SEC;
  arcMin.style.strokeDashoffset = C_MIN;
  arcHr.style.strokeDashoffset  = C_HR;

  renderLaps();
});

btnLap.addEventListener('click', () => {

  if (!running && elapsed === 0) return;

  laps.push({
    split: elapsed - lapStart,
    total: elapsed,
  });

  lapStart = elapsed;
  renderLaps();
});

document.addEventListener('keydown', e => {
  switch (e.code) {
    case 'Space':
      e.preventDefault();   
      btnToggle.click();
      break;
    case 'KeyL':
      btnLap.click();
      break;
    case 'KeyR':
      btnReset.click();
      break;
  }
});

renderLaps();