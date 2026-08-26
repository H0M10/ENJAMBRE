import { ALBUMS, SWEEP, START, STEP, angleOf, audioBase } from './data.js';

const $ = s => document.querySelector(s);

const coversEl = $('#covers');
const ringEl   = $('#dialRing');
const knob     = $('#knob');
const bgVideo  = $('#bgVideo');
const bgStill  = $('#bgStill');
const titleEl  = $('#albumTitle');
const yearEl   = $('#albumYear');
const countEl  = $('#albumCount');

const viewer   = $('#viewer');
const backBtn  = $('#back');
const vYear    = $('#vYear');
const vTitle   = $('#vTitle');
const vCount   = $('#vCount');
const tracksEl = $('#tracks');
const songLayer= $('#songlayer');
const songType = $('#songType');

const player    = $('#player');
const transport = $('#transport');
const playBtn   = $('#playBtn');
const tSong     = $('#tSong');
const tBar      = $('#tBar');
const tFill     = $('#tFill');
const tCur      = $('#tCur');
const tDur      = $('#tDur');

const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let current  = -1;      // disco seleccionado
let rotation = START;   // ángulo que se está mostrando
let song     = -1;      // canción activa dentro del disco

const inAlbum = () => document.body.dataset.view === 'album';

/* ══════════ CLICK DEL DETENTE ══════════
   Ruido filtrado sintetizado al vuelo. Sin archivo de audio. */

let actx = null;
function detent(gain = 0.16){
  if (reduced) return;
  try{
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();

    const dur  = 0.032;
    const buf  = actx.createBuffer(1, Math.ceil(actx.sampleRate * dur), actx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++){
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3.2);
    }
    const src = actx.createBufferSource(); src.buffer = buf;
    const bp  = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 1.3;
    const g   = actx.createGain();         g.gain.value = gain;
    src.connect(bp).connect(g).connect(actx.destination);
    src.start();
  } catch { /* sin audio, sin drama */ }
}

/* ══════════ PANTALLA 1 · CONSTRUCCIÓN ══════════ */

function buildCovers(){
  coversEl.replaceChildren();
  ALBUMS.forEach((a, i) => {
    const li = document.createElement('li');
    const b  = document.createElement('button');
    b.className = 'cover';
    b.style.setProperty('--i', i);
    b.type = 'button';
    b.setAttribute('role', 'option');
    b.setAttribute('aria-selected', 'false');
    b.title = `${a.title} (${a.year}) — doble clic para entrar`;
    b.innerHTML =
      `<img class="cover__img" src="${a.cover}" alt="Portada de ${a.title}" draggable="false">` +
      `<span class="cover__year">${a.year}</span>`;

    // un clic previsualiza · doble clic entra
    b.addEventListener('click', () => select(i));
    b.addEventListener('dblclick', () => goAlbum(i));
    b.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); goAlbum(i); }
    });
    li.append(b);
    coversEl.append(li);
  });
}

/* anillo de marcas: los años vuelven la perilla una línea de tiempo */
function buildRing(){
  const C = 160, R_IN = 121, R_OUT = 132, R_TXT = 149;
  const NS = 'http://www.w3.org/2000/svg';
  const pt = (r, deg) => {
    const t = deg * Math.PI / 180;
    return [C + r * Math.sin(t), C - r * Math.cos(t)];
  };

  ringEl.replaceChildren();
  ALBUMS.forEach((a, i) => {
    const deg = angleOf(i);
    const [x1, y1] = pt(R_IN,  deg);
    const [x2, y2] = pt(R_OUT, deg);
    const [tx, ty] = pt(R_TXT, deg);

    const line = document.createElementNS(NS, 'line');
    line.setAttribute('class', 'tick');
    line.setAttribute('data-i', i);
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);

    const txt = document.createElementNS(NS, 'text');
    txt.setAttribute('class', 'yr');
    txt.setAttribute('data-i', i);
    txt.setAttribute('x', tx); txt.setAttribute('y', ty);
    txt.textContent = a.year;

    ringEl.append(line, txt);
  });
}

/* ══════════ ESTADO DEL DISCO ══════════ */

function setPalette(a){
  const r = document.documentElement.style;
  r.setProperty('--key',   a.palette.key);
  r.setProperty('--deep',  a.palette.deep);
  r.setProperty('--shade', a.palette.shade);
}

let loadedLoop = null;
function setBackground(a){
  if (a.loop){
    if (loadedLoop !== a.loop){
      loadedLoop = a.loop;
      bgVideo.replaceChildren();
      for (const [ext, type] of [['webm','video/webm'], ['mp4','video/mp4']]){
        const s = document.createElement('source');
        s.src = `${a.loop}.${ext}`; s.type = type;
        bgVideo.append(s);
      }
      if (a.poster) bgVideo.poster = a.poster;
      bgVideo.load();
    }
    bgVideo.play().catch(() => {});
    bgVideo.classList.add('is-on');
    bgStill.classList.remove('is-on');
  } else {
    // sin loop todavía: la portada desenfocada hace de fondo provisional
    bgStill.style.backgroundImage = `url("${a.cover}")`;
    bgStill.classList.add('is-on');
    bgVideo.classList.remove('is-on');
    bgVideo.pause();
  }
}

function paintActive(i){
  coversEl.querySelectorAll('.cover').forEach((el, n) => {
    const on = n === i;
    el.classList.toggle('is-active', on);
    el.setAttribute('aria-selected', String(on));
  });
  ringEl.querySelectorAll('.tick, .yr').forEach(el => {
    el.classList.toggle('is-on', +el.dataset.i === i);
  });
}

function setRotation(deg){
  rotation = deg;
  knob.style.transform = `rotate(${deg}deg)`;
}

function select(i, { rotate = true, sound = true } = {}){
  i = clamp(i, 0, ALBUMS.length - 1);
  if (i === current) return;
  current = i;

  const a = ALBUMS[i];
  setPalette(a);
  setBackground(a);
  titleEl.textContent = a.title;
  yearEl.textContent  = a.year;
  countEl.textContent = a.songs.length === 1 ? '1 canción' : `${a.songs.length} canciones`;
  paintActive(i);
  if (rotate) setRotation(angleOf(i));
  if (sound)  detent();

  knob.setAttribute('aria-valuenow', i + 1);
  knob.setAttribute('aria-valuetext', `${a.title}, ${a.year}`);
}

/* ══════════ GIRO DE LA PERILLA ══════════ */

const norm180 = d => ((d + 180) % 360 + 360) % 360 - 180;

function pointerAngle(e, rect){
  const cx = rect.left + rect.width  / 2;
  const cy = rect.top  + rect.height / 2;
  return Math.atan2(e.clientX - cx, -(e.clientY - cy)) * 180 / Math.PI;
}

/* Seguimiento absoluto: la perilla va pegada a la mano, 1:1.
   El truco es DESENROLLAR el ángulo del cursor (acumular su recorrido real)
   en vez de normalizarlo a ±180°. Normalizar contra el origen era el bug:
   con 270° de recorrido, pasar de media vuelta invertía el signo y saltaba
   al extremo opuesto. */
const DEAD_ZONE = 0.12;   // fracción del radio; solo cubre la singularidad del centro
const MAX_STEP  = 150;    // grados por cuadro; más que esto es artefacto, no giro

const radiusOf = (e, rect) => Math.hypot(
  e.clientX - (rect.left + rect.width  / 2),
  e.clientY - (rect.top  + rect.height / 2)
);

let drag = null;

/* Ancla la perilla a la posición actual de la mano, sin moverla.
   Sirve al agarrar, al salir de la zona muerta y al perder un cuadro. */
function grip(e){
  const a = pointerAngle(e, drag.rect);
  drag.prev = a;
  drag.acc  = a;      // ángulo desenrollado de la mano
  drag.from = a;
  drag.rot0 = rotation;
}

knob.addEventListener('pointerdown', e => {
  if (inAlbum()) return;
  e.preventDefault();
  const rect = knob.getBoundingClientRect();
  drag = { id: e.pointerId, rect, prev: null, dead: rect.width / 2 * DEAD_ZONE };
  if (radiusOf(e, rect) >= drag.dead) grip(e);
  knob.setPointerCapture(e.pointerId);
  knob.classList.add('is-dragging');
});

knob.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;

  // en el centro el ángulo no es información fiable: se suelta el enganche
  if (radiusOf(e, drag.rect) < drag.dead){ drag.prev = null; return; }
  if (drag.prev === null){ grip(e); return; }          // reengancha sin salto

  const a    = pointerAngle(e, drag.rect);
  const step = norm180(a - drag.prev);
  drag.prev  = a;
  if (Math.abs(step) > MAX_STEP){ grip(e); return; }   // reancla en vez de desfasar

  drag.acc += step;
  const want = drag.rot0 + (drag.acc - drag.from);
  const next = clamp(want, START, START + SWEEP);
  drag.acc  -= want - next;   // en el tope no se acumula sobrante: al invertir, responde ya
  setRotation(next);

  // al cruzar un detente el disco cambia en vivo, sin mover la perilla
  const near = Math.round((rotation - START) / STEP);
  if (near !== current) select(near, { rotate: false });
});

function endDrag(e){
  if (!drag || (e && e.pointerId !== drag.id)) return;
  knob.classList.remove('is-dragging');
  const i = clamp(Math.round((rotation - START) / STEP), 0, ALBUMS.length - 1);
  setRotation(angleOf(i));            // encaja en la muesca
  drag = null;
}
knob.addEventListener('pointerup', endDrag);
knob.addEventListener('pointercancel', endDrag);

knob.addEventListener('wheel', e => {
  if (inAlbum()) return;
  e.preventDefault();
  select(current + (e.deltaY > 0 ? 1 : -1));
}, { passive: false });

knob.addEventListener('keydown', e => {
  if (inAlbum()) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === 'ArrowUp')       { e.preventDefault(); select(current + 1); }
  else if (k === 'ArrowLeft' || k === 'ArrowDown') { e.preventDefault(); select(current - 1); }
  else if (k === 'Home')                           { e.preventDefault(); select(0); }
  else if (k === 'End')                            { e.preventDefault(); select(ALBUMS.length - 1); }
  else if (k === 'Enter' || k === ' ')             { e.preventDefault(); goAlbum(current); }
});

/* ══════════ PANTALLA 2 · VISTA DE DISCO ══════════ */

function buildTracks(a){
  tracksEl.replaceChildren();
  a.songs.forEach((s, n) => {
    const li = document.createElement('li');
    const b  = document.createElement('button');
    b.className = 'track';
    b.type = 'button';
    if (!s.audio) b.classList.add('is-mute');
    b.innerHTML =
      `<span class="track__n">${String(n + 1).padStart(2, '0')}</span>` +
      `<span class="track__t">${s.title}</span>` +
      `<span class="track__cue">${s.audio ? 'Escuchar' : 'Ver visual'}</span>`;
    b.addEventListener('click', () => pickSong(n));
    li.append(b);
    tracksEl.append(li);
  });
}

/* capa de canción · técnica [T]: tipografía cinética construida en el DOM.
   Las palabras van en su propio inline-block para que no se partan al saltar de línea. */
function renderType(text){
  songType.replaceChildren();
  let k = 0;
  const words = text.split(' ');
  words.forEach((word, wi) => {
    const w = document.createElement('span');
    w.className = 'wd';
    for (const ch of word){
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = ch;
      s.style.setProperty('--c', k++);
      w.append(s);
    }
    songType.append(w);
    if (wi < words.length - 1){
      const sp = document.createElement('span');
      sp.className = 'sp';
      songType.append(sp);
      k++;
    }
  });
}

/* ══════════ AUDIO ══════════
   El archivo es propio, así que el navegador nos deja analizarlo. Con un
   iframe de YouTube esto sería imposible por CORS: de ahí sale la reactividad. */

let srcNode = null, analyser = null, bins = null, raf = 0;

function connectAnalyser(){
  if (analyser || reduced) return;
  try{
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    srcNode  = actx.createMediaElementSource(player);   // solo se puede una vez
    analyser = actx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = .82;
    bins = new Uint8Array(analyser.frequencyBinCount);
    srcNode.connect(analyser).connect(actx.destination);
  } catch { analyser = null; }
}

function pump(){
  raf = requestAnimationFrame(pump);
  if (!analyser) return;
  analyser.getByteFrequencyData(bins);
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += bins[i];        // energía de graves
  const level = Math.min(1, sum / 12 / 185);
  document.documentElement.style.setProperty('--level', level.toFixed(3));
}

function stopPump(){
  cancelAnimationFrame(raf); raf = 0;
  document.documentElement.style.setProperty('--level', '0');
}

const mmss = t => Number.isFinite(t)
  ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
  : '0:00';

function paintTime(){
  const d = player.duration, c = player.currentTime;
  tCur.textContent = mmss(c);
  tDur.textContent = mmss(d);
  const pct = Number.isFinite(d) && d > 0 ? (c / d) * 100 : 0;
  tFill.style.width = `${pct}%`;
  tBar.setAttribute('aria-valuenow', Math.round(pct));
}

function loadAudio(s){
  player.pause();
  player.replaceChildren();
  if (!s.audio){ transport.hidden = true; return false; }

  const base = audioBase(s);
  for (const [ext, type] of [['ogg', 'audio/ogg; codecs=opus'], ['m4a', 'audio/mp4']]){
    const el = document.createElement('source');
    el.src = `${base}.${ext}`; el.type = type;
    player.append(el);
  }
  player.load();
  tSong.textContent = s.title;
  transport.hidden = false;
  paintTime();
  return true;
}

function playPause(){
  if (player.paused){
    connectAnalyser();
    if (actx?.state === 'suspended') actx.resume();
    player.play().catch(() => {});
  } else {
    player.pause();
  }
}

playBtn.addEventListener('click', playPause);

player.addEventListener('play',  () => { document.body.classList.add('is-playing'); if (analyser && !raf) pump(); });
player.addEventListener('pause', () => { document.body.classList.remove('is-playing'); stopPump(); });
player.addEventListener('ended', () => { document.body.classList.remove('is-playing'); stopPump(); });
player.addEventListener('timeupdate', paintTime);
player.addEventListener('loadedmetadata', paintTime);

function seekFrom(clientX){
  const r = tBar.getBoundingClientRect();
  if (Number.isFinite(player.duration)){
    player.currentTime = clamp((clientX - r.left) / r.width, 0, 1) * player.duration;
    paintTime();
  }
}
tBar.addEventListener('pointerdown', e => { e.preventDefault(); seekFrom(e.clientX); });
tBar.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight'){ e.preventDefault(); player.currentTime += 5; }
  if (e.key === 'ArrowLeft') { e.preventDefault(); player.currentTime -= 5; }
});

/* ══════════ CANCIÓN ACTIVA ══════════ */

function pickSong(n){
  if (song === n){ clearSong(); return; }      // volver a pulsar la apaga
  song = n;

  const s = ALBUMS[current].songs[n];
  tracksEl.querySelectorAll('.track').forEach((el, k) => el.classList.toggle('is-on', k === n));
  renderType(s.title);
  document.body.classList.add('has-song');
  songLayer.classList.add('is-on');
  detent(0.1);

  if (loadAudio(s)){
    connectAnalyser();
    if (actx?.state === 'suspended') actx.resume();
    player.play().catch(() => {});
  }
}

function clearSong(){
  song = -1;
  tracksEl.querySelectorAll('.track').forEach(el => el.classList.remove('is-on'));
  document.body.classList.remove('has-song', 'is-playing');
  songLayer.classList.remove('is-on');
  player.pause();
  transport.hidden = true;
  stopPump();
}

function openAlbum(i){
  if (i !== current) select(i, { sound: false });
  const a = ALBUMS[i];
  buildTracks(a);
  clearSong();
  vYear.textContent  = a.year;
  vTitle.textContent = a.title;
  vCount.textContent = a.songs.length === 1 ? '1 canción' : `${a.songs.length} canciones`;
  document.body.dataset.view = 'album';
  viewer.setAttribute('aria-hidden', 'false');
  backBtn.focus({ preventScroll: true });
}

function closeAlbum(){
  if (!inAlbum()) return;
  clearSong();
  delete document.body.dataset.view;
  viewer.setAttribute('aria-hidden', 'true');
  knob.focus({ preventScroll: true });
}

/* ══════════ RUTEO POR HASH ══════════
   Le da al botón "atrás" del navegador el comportamiento correcto, gratis. */

const goAlbum = i => { location.hash = ALBUMS[clamp(i, 0, ALBUMS.length - 1)].slug; };
const goHome  = () => { if (location.hash && location.hash !== '#') location.hash = ''; else closeAlbum(); };

function route(){
  const slug = decodeURIComponent(location.hash.replace(/^#/, ''));
  const i = ALBUMS.findIndex(a => a.slug === slug);
  if (i >= 0) openAlbum(i);
  else closeAlbum();
}

window.addEventListener('hashchange', route);
backBtn.addEventListener('click', goHome);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && inAlbum()){ e.preventDefault(); goHome(); }
});

/* ══════════ ARRANQUE ══════════ */

buildCovers();
buildRing();
select(0, { sound: false });
route();                       // respeta un enlace directo tipo #03-daltonico

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ALBUMS[current]?.loop) bgVideo.play().catch(() => {});
});
