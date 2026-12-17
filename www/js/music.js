// Teori musik: nama nada, jenis chord, voicing gitar, nada keyboard.
// Semua bentuk chord gitar divalidasi otomatis oleh tests/chords.test.mjs.

export const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const ROOT_LABELS = ['C', 'C#/Db', 'D', 'D#/Eb', 'E', 'F', 'F#/Gb', 'G', 'G#/Ab', 'A', 'A#/Bb', 'B'];
export const SOLFEGE = { 0: 'Do', 2: 'Re', 4: 'Mi', 5: 'Fa', 7: 'Sol', 9: 'La', 11: 'Si' };

// Senar gitar standar dari senar 6 (E rendah) ke senar 1 (E tinggi), dalam MIDI.
export const GUITAR_TUNING = [40, 45, 50, 55, 59, 64];
export const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];

export const CHORD_TYPES = [
  { id: '', name: 'Mayor', intervals: [0, 4, 7], desc: 'Terdengar ceria dan terang. Rumus: 1 – 3 – 5.' },
  { id: 'm', name: 'Minor', intervals: [0, 3, 7], desc: 'Terdengar sedih atau lembut. Rumus: 1 – ♭3 – 5.' },
  { id: '7', name: 'Dominan 7', intervals: [0, 4, 7, 10], desc: 'Mayor + ♭7. Memberi rasa "ingin pulang" ke chord berikutnya.' },
  { id: 'maj7', name: 'Mayor 7', intervals: [0, 4, 7, 11], desc: 'Mayor + 7. Lembut, jazzy, romantis.' },
  { id: 'm7', name: 'Minor 7', intervals: [0, 3, 7, 10], desc: 'Minor + ♭7. Santai dan hangat.' },
  { id: 'sus2', name: 'Suspended 2', intervals: [0, 2, 7], desc: 'Nada ke-3 diganti nada ke-2. Terdengar "mengambang".' },
  { id: 'sus4', name: 'Suspended 4', intervals: [0, 5, 7], desc: 'Nada ke-3 diganti nada ke-4. Sering kembali ke chord mayor.' },
  { id: '7sus4', name: '7 Suspended 4', intervals: [0, 5, 7, 10], desc: 'sus4 + ♭7.' },
  { id: '6', name: 'Mayor 6', intervals: [0, 4, 7, 9], desc: 'Mayor + 6. Manis, gaya lagu lawas.' },
  { id: 'm6', name: 'Minor 6', intervals: [0, 3, 7, 9], desc: 'Minor + 6.' },
  { id: 'add9', name: 'Add 9', intervals: [0, 4, 7, 14], desc: 'Mayor + nada ke-9. Terang dan modern.' },
  { id: '9', name: 'Dominan 9', intervals: [0, 4, 7, 10, 14], desc: 'Dominan 7 + nada ke-9.' },
  { id: 'dim', name: 'Diminished', intervals: [0, 3, 6], desc: 'Tegang dan misterius. Rumus: 1 – ♭3 – ♭5.' },
  { id: 'dim7', name: 'Diminished 7', intervals: [0, 3, 6, 9], desc: 'Diminished + ♭♭7.' },
  { id: 'm7b5', name: 'Half-diminished', intervals: [0, 3, 6, 10], desc: 'Minor 7 dengan ♭5 (sering ditulis ø).' },
  { id: 'aug', name: 'Augmented', intervals: [0, 4, 8], desc: 'Mayor dengan #5. Terdengar melayang.' },
];
const TYPE_BY_ID = Object.fromEntries(CHORD_TYPES.map(t => [t.id, t]));

const TYPE_ALIASES = {
  '': '', 'maj': '', 'M': '', 'min': 'm', 'm': 'm', '-': 'm',
  '7': '7', 'maj7': 'maj7', 'M7': 'maj7', 'Δ7': 'maj7', 'm7': 'm7', 'min7': 'm7',
  'sus2': 'sus2', 'sus4': 'sus4', 'sus': 'sus4', '7sus4': '7sus4', '7sus': '7sus4',
  '6': '6', 'm6': 'm6', 'add9': 'add9', '9': '9', 'dim': 'dim', '°': 'dim',
  'dim7': 'dim7', '°7': 'dim7', 'm7b5': 'm7b5', 'ø': 'm7b5', 'aug': 'aug', '+': 'aug',
  '5': '5',
};

export function noteToPc(name) {
  const m = /^([A-G])([#b]?)$/.exec(name);
  if (!m) return null;
  let pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  if (m[2] === '#') pc += 1;
  if (m[2] === 'b') pc -= 1;
  return (pc + 12) % 12;
}

export function parseChord(symbol) {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(symbol.trim());
  if (!m) return null;
  const typeId = TYPE_ALIASES[m[2]];
  if (typeId === undefined) return null;
  const root = noteToPc(m[1]);
  const bass = m[3] ? noteToPc(m[3]) : null;
  let intervals;
  if (typeId === '5') intervals = [0, 7];
  else intervals = TYPE_BY_ID[typeId].intervals;
  return { symbol, rootName: m[1], root, typeId, bass, bassName: m[3] || null, intervals, pcs: intervals.map(i => (root + i) % 12) };
}

export function chordName(root, typeId, preferFlat = false) {
  return (preferFlat ? NOTES_FLAT : NOTES_SHARP)[root] + typeId;
}

export function useFlats(root, typeId) {
  if ([1, 3, 8, 10].includes(root)) return true;
  const minorish = ['m', 'm7', 'm6', 'dim', 'dim7', 'm7b5'].includes(typeId);
  return minorish && [0, 5, 7].includes(root);
}

export function chordNotes(root, typeId) {
  const names = useFlats(root, typeId) ? NOTES_FLAT : NOTES_SHARP;
  return TYPE_BY_ID[typeId].intervals.map(i => names[(root + i) % 12]);
}

// ---------- Voicing gitar ----------
// Format fret: array 6 angka dari senar 6 ke senar 1; -1 = tidak dibunyikan (x), 0 = senar lepas.
// Jari: 0 = tidak ada, 1 telunjuk, 2 tengah, 3 manis, 4 kelingking.
const OPEN_SHAPES = {
  'C': { f: [-1, 3, 2, 0, 1, 0], j: [0, 3, 2, 0, 1, 0] },
  'Cmaj7': { f: [-1, 3, 2, 0, 0, 0], j: [0, 3, 2, 0, 0, 0] },
  'C7': { f: [-1, 3, 2, 3, 1, 0], j: [0, 3, 2, 4, 1, 0] },
  'Cadd9': { f: [-1, 3, 2, 0, 3, 3], j: [0, 2, 1, 0, 3, 4] },
  'Csus4': { f: [-1, 3, 3, 0, 1, 1], j: [0, 3, 4, 0, 1, 1] },
  'D': { f: [-1, -1, 0, 2, 3, 2], j: [0, 0, 0, 1, 3, 2] },
  'Dm': { f: [-1, -1, 0, 2, 3, 1], j: [0, 0, 0, 2, 3, 1] },
  'D7': { f: [-1, -1, 0, 2, 1, 2], j: [0, 0, 0, 2, 1, 3] },
  'Dmaj7': { f: [-1, -1, 0, 2, 2, 2], j: [0, 0, 0, 1, 1, 1] },
  'Dm7': { f: [-1, -1, 0, 2, 1, 1], j: [0, 0, 0, 2, 1, 1] },
  'Dsus4': { f: [-1, -1, 0, 2, 3, 3], j: [0, 0, 0, 1, 3, 4] },
  'Dsus2': { f: [-1, -1, 0, 2, 3, 0], j: [0, 0, 0, 1, 3, 0] },
  'E': { f: [0, 2, 2, 1, 0, 0], j: [0, 2, 3, 1, 0, 0] },
  'Em': { f: [0, 2, 2, 0, 0, 0], j: [0, 2, 3, 0, 0, 0] },
  'E7': { f: [0, 2, 0, 1, 0, 0], j: [0, 2, 0, 1, 0, 0] },
  'Em7': { f: [0, 2, 2, 0, 3, 3], j: [0, 1, 2, 0, 3, 4] },
  'Esus4': { f: [0, 2, 2, 2, 0, 0], j: [0, 2, 3, 4, 0, 0] },
  'Emaj7': { f: [0, 2, 1, 1, 0, 0], j: [0, 3, 1, 2, 0, 0] },
  'F': { f: [1, 3, 3, 2, 1, 1], j: [1, 3, 4, 2, 1, 1] },
  'Fmaj7': { f: [-1, -1, 3, 2, 1, 0], j: [0, 0, 3, 2, 1, 0] },
  'G': { f: [3, 2, 0, 0, 0, 3], j: [2, 1, 0, 0, 0, 3] },
  'G7': { f: [3, 2, 0, 0, 0, 1], j: [3, 2, 0, 0, 0, 1] },
  'Gmaj7': { f: [3, 2, 0, 0, 0, 2], j: [3, 2, 0, 0, 0, 1] },
  'G6': { f: [3, 2, 0, 0, 0, 0], j: [2, 1, 0, 0, 0, 0] },
  'A': { f: [-1, 0, 2, 2, 2, 0], j: [0, 0, 1, 2, 3, 0] },
  'Am': { f: [-1, 0, 2, 2, 1, 0], j: [0, 0, 2, 3, 1, 0] },
  'A7': { f: [-1, 0, 2, 0, 2, 0], j: [0, 0, 2, 0, 3, 0] },
  'Am7': { f: [-1, 0, 2, 0, 1, 0], j: [0, 0, 2, 0, 1, 0] },
  'Amaj7': { f: [-1, 0, 2, 1, 2, 0], j: [0, 0, 2, 1, 3, 0] },
  'Asus4': { f: [-1, 0, 2, 2, 3, 0], j: [0, 0, 1, 2, 3, 0] },
  'Asus2': { f: [-1, 0, 2, 2, 0, 0], j: [0, 0, 1, 2, 0, 0] },
  'A7sus4': { f: [-1, 0, 2, 0, 3, 3], j: [0, 0, 1, 0, 3, 4] },
  'B7': { f: [-1, 2, 1, 2, 0, 2], j: [0, 2, 1, 3, 0, 4] },
  'Bm7': { f: [-1, 2, 0, 2, 0, 2], j: [0, 1, 0, 2, 0, 3] },
};

// Bentuk slash chord yang dipakai di materi lagu.
const SLASH_SHAPES = {
  'G/B': { f: [-1, 2, 0, 0, 0, 3], j: [0, 1, 0, 0, 0, 3] },
  'A/C#': { f: [-1, 4, 2, 2, 2, -1], j: [0, 4, 1, 1, 1, 0] },
  'C/B': { f: [-1, 2, 2, 0, 1, 0], j: [0, 2, 3, 0, 1, 0] },
  'D/F#': { f: [2, -1, 0, 2, 3, 2], j: [1, 0, 0, 2, 4, 3] },
};

// Template bentuk "bar" yang bisa digeser. Nilai = offset dari fret akar (r); null = x.
// E-shape: akar di senar 6. A-shape: akar di senar 5.
const E_SHAPES = {
  '': [0, 2, 2, 1, 0, 0], 'm': [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], 'm7': [0, 2, 0, 0, 0, 0],
  'maj7': [0, null, 1, 1, 0, null], 'sus4': [0, 2, 2, 2, 0, 0], '7sus4': [0, 2, 0, 2, 0, 0],
  'add9': [0, 2, 4, 1, 0, 0], '9': [0, null, 0, 1, 0, 2], 'dim': [0, 1, 2, 0, null, null],
  'm7b5': [0, null, 0, 0, -1, null], 'dim7': [0, null, -1, 0, -1, null], 'aug': [0, null, 2, 1, 1, null],
  'sus2': [0, 2, 4, 4, 0, 0], '6': [0, null, -1, 1, 0, null], 'm6': [0, null, -1, 0, 0, null],
};
const A_SHAPES = {
  '': [null, 0, 2, 2, 2, 0], 'm': [null, 0, 2, 2, 1, 0], '7': [null, 0, 2, 0, 2, 0], 'm7': [null, 0, 2, 0, 1, 0],
  'maj7': [null, 0, 2, 1, 2, 0], 'sus4': [null, 0, 2, 2, 3, 0], 'sus2': [null, 0, 2, 2, 0, 0],
  '7sus4': [null, 0, 2, 0, 3, 0], '6': [null, 0, 2, 2, 2, 2], 'm6': [null, 0, 2, 2, 1, 2],
  'dim': [null, 0, 1, 2, 1, null], 'm7b5': [null, 0, 1, 0, 1, null], 'dim7': [null, 0, 1, -1, 1, null],
  'aug': [null, 0, 3, 2, 2, null], '9': [null, 0, -1, 0, 0, null], 'add9': [null, 0, 2, 4, 2, 0],
};

function applyTemplate(tpl, r) {
  const f = tpl.map(o => (o === null ? -1 : r + o));
  if (f.some(x => x < -1) || tpl.some(o => o !== null && r + o < 0)) return null;
  if (Math.max(...f) > 15) return null;
  return f;
}

export function voicingPcs(frets) {
  return frets.map((f, i) => (f < 0 ? null : (GUITAR_TUNING[i] + f) % 12)).filter(x => x !== null);
}

export function guitarVoicings(symbol) {
  const c = parseChord(symbol);
  if (!c) return [];
  const out = [];
  const seen = new Set();
  const push = (v) => {
    const key = v.f.join(',');
    if (seen.has(key)) return;
    seen.add(key);
    out.push(v);
  };
  const baseName = NOTES_SHARP[c.root] + c.typeId;
  const flatName = NOTES_FLAT[c.root] + c.typeId;
  if (c.bass !== null) {
    const sym = c.rootName + c.typeId + '/' + c.bassName;
    const alt = NOTES_SHARP[c.root] + c.typeId + '/' + NOTES_SHARP[c.bass];
    const s = SLASH_SHAPES[sym] || SLASH_SHAPES[alt];
    if (s) push({ f: s.f, j: s.j, label: 'Slash chord' });
  }
  const open = OPEN_SHAPES[baseName] || OPEN_SHAPES[flatName];
  if (open) push({ f: open.f, j: open.j, label: 'Posisi terbuka' });
  if (c.typeId !== '5') {
    const rE = (c.root - 4 + 12) % 12; // fret akar di senar 6
    const rA = (c.root - 9 + 12) % 12; // fret akar di senar 5
    for (const [tpl, r0, name] of [[A_SHAPES[c.typeId], rA, 'Bentuk A'], [E_SHAPES[c.typeId], rE, 'Bentuk E']]) {
      if (!tpl) continue;
      for (const r of [r0, r0 + 12]) {
        const f = applyTemplate(tpl, r);
        if (f) push({ f, j: null, label: r === 0 ? 'Posisi terbuka' : `${name} (fret ${r})`, barre: r > 0 && tpl.filter(o => o === 0).length >= 2 ? r : null });
      }
    }
  } else {
    const rE = (c.root - 4 + 12) % 12;
    push({ f: [rE, rE + 2, rE + 2, -1, -1, -1], j: [1, 3, 4, 0, 0, 0], label: 'Power chord' });
  }
  // Urutkan: posisi rendah lebih dulu, maksimal 4 voicing.
  out.sort((a, b) => Math.max(...a.f) - Math.max(...b.f));
  return out.slice(0, 4);
}

// ---------- Keyboard ----------
// Mengembalikan nomor MIDI untuk posisi dasar (root position) di sekitar C4 (60), plus inversi.
export function keyboardNotes(symbol, inversion = 0) {
  const c = parseChord(symbol);
  if (!c) return [];
  let base = 60 + c.root;
  if (base > 66) base -= 12;
  let notes = c.intervals.map(i => base + i);
  for (let k = 0; k < inversion; k++) {
    const n = notes.shift();
    notes.push(n + 12);
  }
  if (notes[0] > 67) notes = notes.map(n => n - 12);
  const bass = c.bass !== null ? 48 + c.bass : 48 + c.root;
  return { right: notes, bass };
}

export function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

export function midiName(m, preferFlat = false) {
  return (preferFlat ? NOTES_FLAT : NOTES_SHARP)[m % 12] + (Math.floor(m / 12) - 1);
}

// Tangga nada
export function majorScale(root) {
  return [0, 2, 4, 5, 7, 9, 11].map(i => (root + i) % 12);
}
export function minorScale(root) {
  return [0, 2, 3, 5, 7, 8, 10].map(i => (root + i) % 12);
}

// Transpose simbol chord sejumlah semitone.
export function transposeSymbol(symbol, semis, preferFlat = false) {
  const c = parseChord(symbol);
  if (!c || !semis) return symbol;
  const names = preferFlat ? NOTES_FLAT : NOTES_SHARP;
  let s = names[(c.root + semis + 120) % 12] + (c.typeId === '5' ? '5' : c.typeId);
  if (c.bass !== null) s += '/' + names[(c.bass + semis + 120) % 12];
  return s;
}
