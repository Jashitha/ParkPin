// ParkPin prototype: manual pin + zero-tap auto-detect demo logic.
const KEY = 'parkpin.pins.v2';
const DEDUPE_MS = 10 * 60 * 1000;
const $ = s => document.querySelector(s);
let pins = JSON.parse(localStorage.getItem(KEY) || '[]');

function save() { localStorage.setItem(KEY, JSON.stringify(pins)); render(); }
function activePin() { return pins.find(p => !p.foundAt); }

function getGPS() {
  return new Promise(resolve => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null), { timeout: 4000 });
  });
}

async function autoSave(source) {
  const existing = activePin();
  if (existing && Date.now() - existing.at < DEDUPE_MS) {
    alert('Already auto-saved a few minutes ago — duplicate trigger merged.');
    return;
  }
  const gps = await getGPS();
  pins.unshift({ id: Date.now(), source, at: Date.now(), gps,
    floor: '', row: '', slot: '', place: gps ? 'GPS pin' : 'Last known area', note: '' });
  save();
}

function distanceM(a, b) {
  const R = 6371000, d = x => x * Math.PI / 180;
  const h = Math.sin(d(b.lat - a.lat) / 2) ** 2 +
    Math.cos(d(a.lat)) * Math.cos(d(b.lat)) * Math.sin(d(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

async function render() {
  const pin = activePin();
  $('#active').hidden = !pin;
  if (pin) {
    $('#baySign').textContent = [pin.floor, pin.row, pin.slot].filter(Boolean).join(' · ') || '📍 Pinned';
    $('#pinMeta').textContent = `${pin.place || ''} — saved ${new Date(pin.at).toLocaleTimeString()} via ${pin.source}${pin.note ? ' · ' + pin.note : ''}`;
    const here = await getGPS();
    $('#findInfo').textContent = pin.gps && here
      ? `${distanceM(here, pin.gps)} m away. Hotter as the number drops.`
      : 'No GPS (basement?): use floor/row/photo, or beep the Bluetooth tag when near.';
  }
  $('#history').innerHTML = pins.filter(p => p.foundAt).map(p =>
    `<li>${[p.floor, p.row, p.slot].filter(Boolean).join(' · ') || p.place} — ${new Date(p.at).toLocaleString()}
     <button data-repark="${p.id}">Park here again</button></li>`).join('') || '<li>Nothing yet.</li>';
}

document.querySelectorAll('[data-auto]').forEach(b =>
  b.addEventListener('click', () => autoSave(b.dataset.auto)));

$('#pinForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  pins.unshift({ id: Date.now(), source: 'manual', at: Date.now(), gps: await getGPS(), ...f });
  e.target.reset(); save();
});

$('#foundBtn').addEventListener('click', () => {
  const pin = activePin(); if (pin) { pin.foundAt = Date.now(); save(); }
});

$('#beepBtn').addEventListener('click', () => {
  $('#baySign').classList.add('flash');
  navigator.vibrate?.([200, 100, 200, 100, 200]);
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  [0, 0.4, 0.8].forEach(t => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.2, ctx.currentTime + t);
    o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.25);
  });
  setTimeout(() => $('#baySign').classList.remove('flash'), 3000);
});

document.addEventListener('click', e => {
  const id = e.target.dataset?.repark;
  if (id) { const p = pins.find(x => x.id == id); if (p) { delete p.foundAt; p.at = Date.now(); save(); } }
});

render();
