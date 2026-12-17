// Mesin suara: gitar (Karplus-Strong), piano (sintesis aditif), metronom, iringan progresi.
import { GUITAR_TUNING, midiToFreq, guitarVoicings, keyboardNotes, parseChord } from './music.js';

let ctx = null;
let master = null;
const pluckCache = new Map();

export function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function pluckBuffer(freq, dur = 2.2) {
  const key = Math.round(freq * 10);
  if (pluckCache.has(key)) return pluckCache.get(key);
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);
  const period = Math.max(2, Math.round(sr / freq));
  const ring = new Float32Array(period);
  for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
  // sedikit low-pass awal agar tidak terlalu tajam
  for (let i = 1; i < period; i++) ring[i] = 0.6 * ring[i] + 0.4 * ring[i - 1];
  const decay = freq < 150 ? 0.996 : 0.994;
  let idx = 0;
  for (let i = 0; i < len; i++) {
    const next = (idx + 1) % period;
    const v = ring[idx];
    ring[idx] = decay * 0.5 * (v + ring[next]);
    out[i] = v;
    idx = next;
  }
  pluckCache.set(key, buf);
  return buf;
}

export function pluck(midi, when = 0, gain = 0.35, dur = 2.2) {
  const c = audio();
  const src = c.createBufferSource();
  src.buffer = pluckBuffer(midiToFreq(midi), dur);
  const g = c.createGain();
  const t = when || c.currentTime;
  g.gain.setValueAtTime(gain, t);
  g.gain.setTargetAtTime(0, t + dur * 0.7, 0.15);
  src.connect(g);
  g.connect(master);
  src.start(t);
  src.stop(t + dur + 0.5);
  return { src, g };
}

const activeVoices = new Set();
export function stopAll() {
  for (const v of activeVoices) {
    try { v.g.gain.cancelScheduledValues(0); v.g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); } catch (e) { /* abaikan */ }
  }
  activeVoices.clear();
}

export function strumGuitar(frets, when = 0, direction = 'down', gain = 0.32, dur = 2.0) {
  const c = audio();
  const t0 = when || c.currentTime;
  const strings = frets.map((f, i) => (f >= 0 ? GUITAR_TUNING[i] + f : null));
  const order = direction === 'up' ? [...strings.keys()].reverse() : [...strings.keys()];
  let k = 0;
  for (const i of order) {
    if (strings[i] === null) continue;
    const v = pluck(strings[i], t0 + k * (direction === 'up' ? 0.012 : 0.018), gain * (direction === 'up' ? 0.7 : 1), dur);
    activeVoices.add(v);
    setTimeout(() => activeVoices.delete(v), (dur + 1) * 1000);
    k++;
  }
}

export function pianoNote(midi, when = 0, dur = 1.4, gain = 0.22) {
  const c = audio();
  const t = when || c.currentTime;
  const f = midiToFreq(midi);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(gain * 0.45, t + 0.25);
  g.gain.setTargetAtTime(0.0001, t + dur, 0.12);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(9000, f * 8), t);
  lp.frequency.exponentialRampToValueAtTime(Math.min(4000, f * 3), t + 0.6);
  const partials = [[1, 1], [2, 0.45], [3, 0.18], [4, 0.09], [5, 0.04]];
  const oscs = partials.map(([m, a]) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f * m * (1 + (m - 1) * 0.0007);
    const og = c.createGain();
    og.gain.value = a;
    o.connect(og);
    og.connect(lp);
    o.start(t);
    o.stop(t + dur + 1);
    return o;
  });
  lp.connect(g);
  g.connect(master);
  const v = { g, oscs };
  activeVoices.add(v);
  setTimeout(() => activeVoices.delete(v), (dur + 1.2) * 1000);
  return v;
}

export function playChordPiano(symbol, when = 0, dur = 1.4, arpeggio = false) {
  const kn = keyboardNotes(symbol);
  if (!kn.right) return;
  const t = when || audio().currentTime;
  pianoNote(kn.bass, t, dur, 0.2);
  kn.right.forEach((n, i) => pianoNote(n, t + (arpeggio ? i * 0.12 : i * 0.008), dur, 0.16));
}

export function playChordGuitar(symbol, when = 0, direction = 'down', voicingIndex = 0) {
  const vs = guitarVoicings(symbol);
  if (!vs.length) return;
  strumGuitar(vs[Math.min(voicingIndex, vs.length - 1)].f, when, direction);
}

export function click(when, accent = false) {
  const c = audio();
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.value = accent ? 1600 : 1000;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, when + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
  o.connect(g);
  g.connect(master);
  o.start(when);
  o.stop(when + 0.06);
}

export function chime() {
  const c = audio();
  const t = c.currentTime;
  [72, 76, 79, 84].forEach((m, i) => pianoNote(m, t + i * 0.09, 0.8, 0.14));
}

// ---------- Penjadwal (metronom & iringan) ----------
// Menjadwalkan event sedikit di depan waktu nyata agar ritme stabil.
export class Scheduler {
  constructor() { this.timer = null; this.running = false; }
  start({ bpm, beatsPerBar = 4, subdiv = 2, onTick }) {
    this.stop();
    const c = audio();
    this.running = true;
    this.bpm = bpm;
    const spb = 60 / bpm / subdiv;
    let next = c.currentTime + 0.12;
    let tick = 0;
    const loop = () => {
      if (!this.running) return;
      while (next < c.currentTime + 0.15) {
        onTick({ tick, when: next, sub: tick % subdiv, beat: Math.floor(tick / subdiv) % beatsPerBar, bar: Math.floor(tick / subdiv / beatsPerBar) });
        next += 60 / this.bpm / subdiv;
        tick++;
      }
      this.timer = setTimeout(loop, 25);
    };
    loop();
    return spb;
  }
  setBpm(b) { this.bpm = b; }
  stop() { this.running = false; clearTimeout(this.timer); }
}

export function timeSig(time) {
  if (time === '3/4') return { beats: 3, subdiv: 2 };
  if (time === '6/8') return { beats: 2, subdiv: 3 };
  return { beats: 4, subdiv: 2 };
}

export function parseBars(progression) {
  return progression.split('|').map(b => b.trim().split(/\s+/).filter(Boolean)).filter(b => b.length);
}

// Pemutar iringan lagu. onPos dipanggil dengan {bar, chord, chordIndex} untuk menyorot chord aktif.
export class Accompanist {
  constructor() { this.sched = new Scheduler(); }
  play({ bars, bpm, time = '4/4', strum = 'D.DU.UDU', instrument = 'guitar', onPos, onEnd, loop = false, countIn = true }) {
    const { beats, subdiv } = timeSig(time);
    const slotsPerBar = beats * subdiv;
    const pattern = strum.padEnd(slotsPerBar, '.').slice(0, slotsPerBar);
    const ci = countIn ? 1 : 0;
    this.sched.start({
      bpm, beatsPerBar: beats, subdiv,
      onTick: ({ tick, when, sub, beat, bar }) => {
        if (bar < ci) { if (sub === 0) click(when, beat === 0); return; }
        let b = bar - ci;
        if (b >= bars.length) {
          if (loop) b = b % bars.length;
          else { if (sub === 0 && beat === 0) { this.stop(); onEnd && setTimeout(onEnd, 50); } return; }
        }
        const chords = bars[b];
        const slot = beat * subdiv + sub;
        const per = slotsPerBar / chords.length;
        const ci2 = Math.min(chords.length - 1, Math.floor(slot / per));
        const chord = chords[ci2];
        const slotInChord = slot - ci2 * per;
        if (slotInChord === 0 && onPos) {
          const delay = Math.max(0, (when - audio().currentTime) * 1000);
          setTimeout(() => onPos({ bar: b, chord, chordIndex: ci2 }), delay);
        }
        if (sub === 0) click(when, beat === 0);
        if (!parseChord(chord)) return;
        if (instrument === 'guitar') {
          const ch = pattern[slot % slotsPerBar];
          if (ch === 'D' || ch === 'U') playChordGuitar(chord, when, ch === 'U' ? 'up' : 'down');
        } else {
          if (slotInChord === 0) playChordPiano(chord, when, 60 / bpm * (beats / chords.length) * 0.95);
          else if (sub === 0) { const kn = keyboardNotes(chord); kn.right.forEach(n => pianoNote(n, when, 0.35, 0.09)); }
        }
      },
    });
  }
  stop() { this.sched.stop(); }
  get running() { return this.sched.running; }
}
