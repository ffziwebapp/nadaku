// Komponen tampilan: diagram chord gitar, keyboard, pemutar progresi, video, toast, konfeti.
import { guitarVoicings, keyboardNotes, parseChord, chordNotes, STRING_NAMES, midiName } from './music.js';
import { playChordGuitar, playChordPiano, pianoNote, strumGuitar, Accompanist, parseBars, audio, stopAll } from './audio.js';
import { VIDEOS } from './data/videos.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Diagram gitar ----------
export function guitarSVG(v, { size = 1 } = {}) {
  const W = 120 * size, H = 158 * size;
  const left = 22 * size, top = 30 * size, gap = 15 * size, fh = 22 * size;
  const played = v.f.filter(f => f > 0);
  const maxF = played.length ? Math.max(...played) : 0;
  const minF = played.length ? Math.min(...played) : 0;
  const base = maxF <= 4 ? 1 : minF;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="gsvg" role="img" aria-label="Diagram chord">`;
  // nut / fret
  if (base === 1) s += `<rect x="${left - 1}" y="${top - 4 * size}" width="${gap * 5 + 2}" height="${4 * size}" rx="1" fill="var(--ink)"/>`;
  else s += `<text x="${left - 8 * size}" y="${top + fh * 0.65}" font-size="${10 * size}" text-anchor="end" fill="var(--ink2)">${base}fr</text>`;
  for (let i = 0; i <= 5; i++) s += `<line x1="${left}" y1="${top + i * fh}" x2="${left + gap * 5}" y2="${top + i * fh}" stroke="var(--line)" stroke-width="${1.4 * size}"/>`;
  for (let i = 0; i < 6; i++) s += `<line x1="${left + i * gap}" y1="${top}" x2="${left + i * gap}" y2="${top + fh * 5}" stroke="var(--ink2)" stroke-width="${(1.8 - i * 0.18) * size}"/>`;
  // barre
  if (v.barre && v.barre >= base) {
    const idxs = v.f.map((f, i) => (f === v.barre ? i : -1)).filter(i => i >= 0);
    if (idxs.length >= 2) {
      const y = top + (v.barre - base + 0.5) * fh;
      s += `<rect x="${left + idxs[0] * gap - 6 * size}" y="${y - 6 * size}" width="${(idxs[idxs.length - 1] - idxs[0]) * gap + 12 * size}" height="${12 * size}" rx="${6 * size}" fill="var(--accent)" opacity=".9"/>`;
    }
  }
  v.f.forEach((f, i) => {
    const x = left + i * gap;
    if (f < 0) s += `<text x="${x}" y="${top - 9 * size}" font-size="${11 * size}" text-anchor="middle" fill="var(--ink2)" font-weight="800">×</text>`;
    else if (f === 0) s += `<circle cx="${x}" cy="${top - 13 * size}" r="${4 * size}" fill="none" stroke="var(--ink2)" stroke-width="${1.5 * size}"/>`;
    else {
      const y = top + (f - base + 0.5) * fh;
      s += `<circle cx="${x}" cy="${y}" r="${6.5 * size}" fill="var(--accent)"/>`;
      const fin = v.j ? v.j[i] : 0;
      if (fin) s += `<text x="${x}" y="${y + 3.6 * size}" font-size="${9.5 * size}" text-anchor="middle" fill="#fff" font-weight="800">${fin}</text>`;
    }
  });
  STRING_NAMES.forEach((n, i) => { s += `<text x="${left + i * gap}" y="${top + fh * 5 + 13 * size}" font-size="${8 * size}" text-anchor="middle" fill="var(--ink3)">${n}</text>`; });
  return s + '</svg>';
}

// ---------- Keyboard ----------
const WHITE = [0, 2, 4, 5, 7, 9, 11];
export function keyboardSVG(right = [], bass = null, { from = 48, to = 76, labels = true } = {}) {
  const whites = [];
  for (let m = from; m <= to; m++) if (WHITE.includes(m % 12)) whites.push(m);
  const ww = 22, wh = 92, bw = 14, bh = 56;
  const W = whites.length * ww;
  let s = `<svg viewBox="0 0 ${W + 2} ${wh + 2}" class="ksvg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Keyboard">`;
  const pos = {};
  whites.forEach((m, i) => {
    pos[m] = i * ww;
    const on = right.includes(m), b = bass === m;
    s += `<rect data-midi="${m}" x="${i * ww + 1}" y="1" width="${ww - 1.5}" height="${wh}" rx="3" fill="${on ? 'var(--accent)' : b ? 'var(--mint)' : '#fff'}" stroke="var(--line)"/>`;
    if (labels && (on || b)) s += `<text x="${i * ww + ww / 2 + 1}" y="${wh - 8}" font-size="8.5" text-anchor="middle" fill="${on ? '#fff' : 'var(--ink)'}" font-weight="800" pointer-events="none">${midiName(m).replace(/\d/, '')}</text>`;
    else if (m % 12 === 0) s += `<text x="${i * ww + ww / 2 + 1}" y="${wh - 8}" font-size="7.5" text-anchor="middle" fill="var(--ink3)" pointer-events="none">C${Math.floor(m / 12) - 1}</text>`;
  });
  for (let m = from; m <= to; m++) {
    if (WHITE.includes(m % 12)) continue;
    const x = (pos[m - 1] ?? 0) + ww - bw / 2;
    const on = right.includes(m), b = bass === m;
    s += `<rect data-midi="${m}" x="${x + 1}" y="1" width="${bw}" height="${bh}" rx="2.5" fill="${on ? 'var(--accent)' : b ? 'var(--mint)' : '#2b2440'}"/>`;
    if (labels && (on || b)) s += `<text x="${x + bw / 2 + 1}" y="${bh - 6}" font-size="7" text-anchor="middle" fill="#fff" font-weight="800" pointer-events="none">${midiName(m).replace(/\d/, '')}</text>`;
  }
  return s + '</svg>';
}

export function wireKeyboard(root) {
  root.querySelectorAll('.ksvg rect[data-midi]').forEach(r => r.addEventListener('pointerdown', () => pianoNote(+r.dataset.midi)));
}

// Kartu chord lengkap (gitar + keyboard)
export function chordCard(symbol, inst = 'both', { compact = false } = {}) {
  const c = parseChord(symbol);
  if (!c) return `<div class="card">Chord ${esc(symbol)} tidak dikenal</div>`;
  const vs = guitarVoicings(symbol);
  const kn = keyboardNotes(symbol);
  const notes = c.typeId === '5' ? '' : chordNotes(c.root, c.typeId).join(' – ');
  let g = '';
  if (inst !== 'keys' && vs.length) {
    g = `<div class="voicings">${(compact ? vs.slice(0, 1) : vs).map((v, i) => `<button class="voicing" data-play-g="${esc(symbol)}" data-vi="${i}" aria-label="Bunyikan ${esc(symbol)}">${guitarSVG(v)}<small>${esc(v.label)}</small></button>`).join('')}</div>`;
  }
  let k = '';
  if (inst !== 'guitar') {
    k = `<button class="kb-wrap" data-play-k="${esc(symbol)}" aria-label="Bunyikan ${esc(symbol)} di keyboard">${keyboardSVG(kn.right, kn.bass)}</button>`;
  }
  return `<div class="chordcard ${compact ? 'compact' : ''}">
    <div class="cc-head"><b class="cc-name">${esc(symbol)}</b><span class="cc-notes">${esc(notes)}${c.bass !== null ? ` · bass ${esc(c.bassName)}` : ''}</span>
    <span class="cc-btns">${inst !== 'keys' ? `<button class="mini" data-play-g="${esc(symbol)}">🎸</button>` : ''}${inst !== 'guitar' ? `<button class="mini" data-play-k="${esc(symbol)}">🎹</button>` : ''}</span></div>
    ${g}${k}</div>`;
}

export function wirePlayButtons(root) {
  root.querySelectorAll('[data-play-g]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); playChordGuitar(b.dataset.playG, 0, 'down', +(b.dataset.vi || 0)); pulse(b); }));
  root.querySelectorAll('[data-play-k]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); playChordPiano(b.dataset.playK); pulse(b); }));
}

function pulse(el) { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }

// ---------- Pemutar progresi ----------
let currentPlayer = null;
export function stopPlayers() { if (currentPlayer) { currentPlayer.stop(); currentPlayer = null; } stopAll(); }

export function progressionPlayer({ id, bars, bpm, time = '4/4', strum, inst = 'guitar', title = 'Iringan' }) {
  const barsHtml = bars.map((b, bi) => `<div class="bar" data-bar="${bi}">${b.map((c, ci) => `<span class="pc" data-b="${bi}" data-c="${ci}">${esc(c)}</span>`).join('')}</div>`).join('');
  return `<div class="player" id="${id}" data-bpm="${bpm}" data-time="${time}" data-strum="${esc(strum)}">
    <div class="pl-head"><b>${esc(title)}</b>
      <div class="seg sm" role="group"><button data-inst="guitar" class="${inst !== 'keys' ? 'on' : ''}">🎸 Gitar</button><button data-inst="keys" class="${inst === 'keys' ? 'on' : ''}">🎹 Keyboard</button></div></div>
    <div class="bars">${barsHtml}</div>
    <div class="pl-ctl">
      <button class="btn play">▶ Putar iringan</button>
      <label class="tempo">Tempo <input type="range" min="40" max="180" value="${bpm}"><output>${bpm}</output> BPM</label>
      <label class="chk"><input type="checkbox" class="loop"> Ulang</label>
    </div></div>`;
}

export function wirePlayer(root, bars, { onChordTap } = {}) {
  const el = root.querySelector('.player');
  if (!el) return;
  wirePlayerEl(el, bars, { onChordTap });
}

export function wirePlayerEl(el, bars, { onChordTap } = {}) {
  let inst = el.querySelector('[data-inst].on')?.dataset.inst || 'guitar';
  const btn = el.querySelector('.play');
  const range = el.querySelector('input[type=range]');
  const out = el.querySelector('output');
  const acc = new Accompanist();
  const clear = () => el.querySelectorAll('.pc.now').forEach(x => x.classList.remove('now'));
  const stop = () => { acc.stop(); stopAll(); btn.textContent = '▶ Putar iringan'; btn.classList.remove('on'); clear(); };
  el.querySelectorAll('[data-inst]').forEach(b => b.addEventListener('click', () => {
    inst = b.dataset.inst;
    el.querySelectorAll('[data-inst]').forEach(x => x.classList.toggle('on', x === b));
    if (acc.running) { stop(); start(); }
  }));
  range.addEventListener('input', () => { out.textContent = range.value; acc.sched.setBpm(+range.value); });
  const start = () => {
    if (currentPlayer && currentPlayer !== acc) currentPlayer.stop();
    currentPlayer = acc;
    audio();
    btn.textContent = '■ Berhenti'; btn.classList.add('on');
    acc.play({
      bars, bpm: +range.value, time: el.dataset.time, strum: el.dataset.strum, instrument: inst === 'keys' ? 'keys' : 'guitar',
      loop: el.querySelector('.loop').checked,
      onPos: ({ bar, chordIndex }) => {
        clear();
        const x = el.querySelector(`.pc[data-b="${bar}"][data-c="${chordIndex}"]`);
        if (x) { x.classList.add('now'); x.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
      },
      onEnd: stop,
    });
  };
  btn.addEventListener('click', () => (acc.running ? stop() : start()));
  el.querySelectorAll('.pc').forEach(p => p.addEventListener('click', () => {
    const sym = p.textContent;
    if (inst === 'keys') playChordPiano(sym); else playChordGuitar(sym);
    onChordTap && onChordTap(sym);
  }));
}

// ---------- Lirik + chord (lagu domain publik) ----------
export function lyricSheet(lines) {
  return `<div class="lyrics">${lines.map(l => {
    const parts = [];
    const re = /\[([^\]]+)\]/g;
    let last = 0, m, pending = null;
    while ((m = re.exec(l))) {
      if (m.index > last || pending !== null) parts.push({ c: pending, t: l.slice(last, m.index) });
      pending = m[1];
      last = re.lastIndex;
    }
    parts.push({ c: pending, t: l.slice(last) });
    return `<div class="ly">${parts.filter(p => p.c !== null || p.t).map(p => `<span class="seg2"><b class="${p.c ? 'chordtap' : ''}" ${p.c ? `data-chord="${esc(p.c)}"` : ''}>${esc(p.c || '')}&nbsp;</b><i>${esc(p.t || ' ') || '&nbsp;'}</i></span>`).join('')}</div>`;
  }).join('')}</div>`;
}

// ---------- Video ----------
export function videoBlock(keys, inst = 'both') {
  const list = keys.map(k => VIDEOS[k]).filter(v => v && (inst === 'both' || (inst === 'guitar' ? v.inst === 'gitar' : v.inst === 'keyboard') ));
  if (!list.length) return '';
  return `<div class="videos">${list.map(v => `<div class="video" data-vid="${v.id}">
      <button class="vthumb" style="background-image:url('https://i.ytimg.com/vi/${v.id}/hqdefault.jpg')" aria-label="Putar video ${esc(v.title)}"><span>▶</span></button>
      <div class="vmeta"><b>${esc(v.title)}</b><small>${v.inst === 'gitar' ? '🎸 Gitar' : '🎹 Keyboard'} · YouTube</small>
      <a class="link" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Buka di YouTube ↗</a></div></div>`).join('')}</div>`;
}

export function wireVideos(root) {
  root.querySelectorAll('.video .vthumb').forEach(b => b.addEventListener('click', () => {
    const wrap = b.closest('.video');
    const id = wrap.dataset.vid;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    f.className = 'vframe';
    b.replaceWith(f);
  }));
}

// ---------- Toast, modal, konfeti ----------
export function toast(msg, ms = 2600) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, ms);
}

export function modal(html, { onClose, dismissable = true } = {}) {
  const m = document.createElement('div');
  m.className = 'modal-bg';
  m.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { m.classList.remove('show'); setTimeout(() => m.remove(), 250); onClose && onClose(); };
  if (dismissable) m.addEventListener('click', (e) => { if (e.target === m) close(); });
  document.body.appendChild(m);
  requestAnimationFrame(() => m.classList.add('show'));
  m.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
  return { el: m, close };
}

export function confetti(n = 70) {
  const box = document.createElement('div');
  box.className = 'confetti';
  const items = ['🎵', '🎶', '⭐', '🎸', '🎹', '✨', '🪙'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = Math.random() < 0.5 ? items[i % items.length] : '';
    if (!s.textContent) { s.className = 'dot'; s.style.background = ['#ff7a59', '#ffc93c', '#5ad1b0', '#7b6cff', '#ff5fa2'][i % 5]; }
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.6 + 's';
    s.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
    s.style.fontSize = 14 + Math.random() * 16 + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4200);
}

export function ring(pct, size = 64, stroke = 7, color = 'var(--accent)') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="ring"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--track)" stroke-width="${stroke}" fill="none"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color}" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, pct))}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
}

export { parseBars, strumGuitar };
