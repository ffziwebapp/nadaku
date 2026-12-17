// Validasi: setiap voicing gitar hanya membunyikan nada milik chord,
// memuat nada dasar, dan memuat nada pembentuk karakter (ke-3/sus/7 dst).
import { CHORD_TYPES, NOTES_SHARP, guitarVoicings, parseChord, voicingPcs, keyboardNotes } from '../www/js/music.js';
import { SONGS } from '../www/js/data/songs.js';
import { CURRICULUM, PD_SONGS } from '../www/js/data/curriculum.js';

let fail = 0, checked = 0;
function check(symbol, requireAll = true) {
  const c = parseChord(symbol);
  if (!c) { console.error('Tidak bisa dibaca:', symbol); fail++; return; }
  const vs = guitarVoicings(symbol);
  if (!vs.length) { console.error('Tidak ada voicing:', symbol); fail++; return; }
  const allowed = new Set(c.pcs);
  if (c.bass !== null) allowed.add(c.bass);
  // nada ke-5 boleh dihilangkan (umum pada chord 4-5 nada)
  const fifth = (c.root + 7) % 12;
  const essential = c.pcs.length >= 4 ? c.pcs.filter(p => p !== fifth) : c.pcs;
  for (const v of vs) {
    checked++;
    const pcs = voicingPcs(v.f);
    const bad = pcs.filter(p => !allowed.has(p));
    const missing = (requireAll ? essential : [c.root]).filter(p => !pcs.includes(p));
    // akar boleh absen pada voicing slash (bass = nada lain), tapi harus ada di atas
    if (bad.length || missing.length) {
      console.error(`✗ ${symbol} ${v.label} [${v.f.join(' ')}] salah:${bad} kurang:${missing}`);
      fail++;
    }
    if (c.bass !== null && v.label === 'Slash chord') {
      const lowest = v.f.findIndex(f => f >= 0);
      const lowPc = ([40, 45, 50, 55, 59, 64][lowest] + v.f[lowest]) % 12;
      if (lowPc !== c.bass) { console.error(`✗ ${symbol} bass bukan ${c.bassName}`); fail++; }
    }
  }
  const kb = keyboardNotes(symbol);
  const kpcs = kb.right.map(n => n % 12);
  if (c.pcs.some(p => !kpcs.includes(p))) { console.error('✗ keyboard', symbol); fail++; }
}

for (let r = 0; r < 12; r++) for (const t of CHORD_TYPES) check(NOTES_SHARP[r] + t.id);

// semua chord yang dipakai di kurikulum & lagu harus bisa ditampilkan
const used = new Set();
for (const s of SONGS) for (const sec of s.sections) for (const ch of sec.chords.split(/\s+/).filter(Boolean)) if (ch !== '|' && ch !== '–') used.add(ch);
for (const d of CURRICULUM.foundation) for (const ch of d.chords) used.add(ch);
for (const p of Object.values(PD_SONGS)) { for (const ch of p.progression.split(/\s+/)) if (ch && ch !== '|') used.add(ch); for (const l of p.lines) for (const m of l.matchAll(/\[([^\]]+)\]/g)) used.add(m[1]); }
for (const ch of used) check(ch);

console.log(`Diperiksa ${checked} voicing, ${used.size} chord unik dari materi. Gagal: ${fail}`);
process.exit(fail ? 1 : 0);
