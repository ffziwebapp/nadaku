// Kurikulum: 6 hari dasar (3 mayor + 3 minor) + 30 lagu × 3 hari = 96 hari.
import { SONGS, STRUMS, KEYS_PATTERNS, songChords, youtubeSearchUrl } from './songs.js';
import { chordNotes, parseChord, NOTES_SHARP } from '../music.js';

// Lagu domain publik (lirik boleh ditampilkan). Format baris: [Chord]suku kata.
export const PD_SONGS = {
  twinkle: {
    title: 'Twinkle, Twinkle, Little Star', credit: 'Lirik Jane Taylor (1806), melodi rakyat Prancis – domain publik',
    key: 'C', bpm: 90, time: '4/4', strum: 'basic',
    lines: [
      '[C]Twinkle, twinkle, [F]little [C]star,',
      '[F]How I [C]wonder [G]what you [C]are!',
      '[C]Up a[F]bove the [C]world so [G]high,',
      '[C]Like a [F]diamond [C]in the [G]sky.',
      '[C]Twinkle, twinkle, [F]little [C]star,',
      '[F]How I [C]wonder [G]what you [C]are!',
    ],
    progression: 'C | F C | F C | G C | C F | C G | C F | C G | C | F C | F C | G C',
  },
  birthday: {
    title: 'Happy Birthday to You', credit: 'Mildred & Patty Hill – domain publik',
    key: 'D', bpm: 96, time: '3/4', strum: 'waltz',
    lines: [
      'Happy [D]birthday to [A]you,',
      'Happy [A]birthday to [D]you,',
      'Happy [D]birthday dear [G]Nama,',
      'Happy [D]birthday [A]to [D]you!',
    ],
    progression: 'D | A | A | D | D | G | D A | D',
  },
  amazing: {
    title: 'Amazing Grace', credit: 'Lirik John Newton (1779) – domain publik',
    key: 'D', bpm: 84, time: '3/4', strum: 'waltz',
    lines: [
      'A[D]mazing [D7]grace, how [G]sweet the [D]sound',
      'That saved a wretch like [A]me!',
      'I [D]once was [D7]lost, but [G]now am [D]found;',
      'Was [D]blind, but [A]now I [D]see.',
    ],
    progression: 'D | D7 | G | D | D | D | A | A | D | D7 | G | D | D | A | D | D',
  },
  greensleeves: {
    title: 'Greensleeves', credit: 'Lagu rakyat Inggris abad ke-16 – domain publik',
    key: 'Am', bpm: 96, time: '3/4', strum: 'waltz',
    lines: [
      'A[Am]las, my love, you [G]do me wrong,',
      'To [Am]cast me off dis[E]courteously.',
      'For [Am]I have loved you [G]well and long,',
      'De[Am]lighting [E]in your [Am]company.',
      '[C]Greensleeves was [G]all my joy',
      '[Am]Greensleeves was [E]my delight,',
      '[C]Greensleeves was my [G]heart of gold,',
      'And [Am]who but my [E]lady [Am]Greensleeves.',
    ],
    progression: 'Am | G | Am | E | Am | G | Am E | Am | C | G | Am | E | C | G | Am E | Am',
  },
  risingsun: {
    title: 'The House of the Rising Sun', credit: 'Lagu rakyat Amerika (tradisional) – domain publik',
    key: 'Am', bpm: 76, time: '6/8', strum: 'six8',
    lines: [
      'There [Am]is a [C]house in [D]New Or[F]leans',
      'They [Am]call the [C]Rising [E]Sun',
      "And it's [Am]been the [C]ruin of [D]many a poor [F]boy",
      'And [Am]God, I [E]know I\'m [Am]one.',
    ],
    progression: 'Am | C | D | F | Am | C | E | E | Am | C | D | F | Am | E | Am | E',
  },
  scarborough: {
    title: 'Scarborough Fair', credit: 'Balada rakyat Inggris (tradisional) – domain publik',
    key: 'Em', bpm: 100, time: '3/4', strum: 'waltz',
    lines: [
      '[Em]Are you going to [D]Scarborough [Em]Fair?',
      '[G]Parsley, [Em]sage, rose[A]mary and [Em]thyme;',
      'Re[Em]member me to [G]one who lives [D]there,',
      '[Em]She once was a [D]true love of [Em]mine.',
    ],
    progression: 'Em | Em | D | Em | G | Em | A | Em | Em | G | D | D | Em | D | Em | Em',
  },
};

const step = (title, min, kind, body, extra = {}) => ({ title, min, kind, body, ...extra });

// ---------------------- 6 HARI DASAR ----------------------
const foundation = [
  {
    day: 1, phase: 'mayor', title: 'Kenalan & Chord Mayor C – G – F', emoji: '🌱',
    chords: ['C', 'G', 'F'],
    goals: ['Tahu posisi duduk dan nama bagian alat musik', 'Bisa membaca diagram chord', 'Memainkan chord C, G, F dengan bunyi bersih', 'Mengiringi lagu "Twinkle, Twinkle, Little Star"'],
    steps: [
      step('Pemanasan & posisi tubuh', 5, 'warmup', [
        'Duduk tegak, bahu rileks, kaki menapak lantai.',
        'Regangkan jari: kepalkan 5 detik lalu buka lebar 5 detik, ulangi 5 kali.',
      ], {
        guitar: ['Gitar di paha kanan, lengan kanan memeluk badan gitar. Senar paling tipis = senar 1, paling tebal = senar 6.', 'Jari kiri diberi nomor: telunjuk 1, tengah 2, manis 3, kelingking 4.', 'Stem gitar ke standar E – A – D – G – B – E (pakai nada referensi di menu Chord → Stem).'],
        keys: ['Duduk di tengah keyboard, siku sejajar tuts, pergelangan lurus.', 'Jari diberi nomor: jempol 1, telunjuk 2, tengah 3, manis 4, kelingking 5.', 'Cari nada C: tuts putih tepat di kiri kelompok 2 tuts hitam.'],
        video: ['g_nol', 'k_pemula'],
      }),
      step('Teori: apa itu chord mayor?', 10, 'theory', [
        'Chord = 3 nada atau lebih yang dibunyikan bersamaan.',
        'Chord mayor terdengar ceria. Rumusnya: nada 1 – 3 – 5 dari tangga nada mayor.',
        'Contoh C mayor: C (Do) – E (Mi) – G (Sol).',
        'Di keyboard, rumus jaraknya: dari nada dasar loncat 4 tuts (putih + hitam), lalu 3 tuts.',
        'Diagram chord gitar dibaca seperti melihat leher gitar dari depan: garis tegak = senar (kiri senar 6, kanan senar 1), garis datar = fret. Angka di bulatan = nomor jari. X = senar tidak dibunyikan, O = senar lepas.',
      ], { video: ['k_dasar'] }),
      step('Chord baru: C, G, F', 15, 'chord', [
        'Pelajari satu per satu. Bunyikan tiap senar satu per satu, pastikan tidak ada yang "mati" (fret buzz).',
        'Gitar: F mayor penuh memakai bar (telunjuk menekan semua senar di fret 1). Kalau masih sulit, pakai F versi mudah 4 senar (xx3211), lalu tingkatkan bertahap.',
        'Keyboard: C = C-E-G, G = G-B-D, F = F-A-C. Pakai jari 1-3-5 tangan kanan.',
        'Target: tiap chord ditekan 10 kali, angkat jari, tekan lagi tanpa melihat.',
      ], { chords: ['C', 'G', 'F'], video: ['g_kunciAG', 'g_F'] }),
      step('Perpindahan chord & ketukan', 10, 'transition', [
        'Nyalakan metronom 60 BPM. Genjreng/tekan chord di ketukan 1, pindah chord di ketukan 4.',
        'Latih pasangan: C ⇄ G (2 menit), C ⇄ F (2 menit), G ⇄ F (2 menit).',
        'Tantangan 1 menit: hitung berapa kali kamu bisa pindah C ⇄ G dengan bunyi bersih.',
      ], { pairs: [['C', 'G'], ['C', 'F'], ['G', 'F']], metronome: 60 }),
      step('Lagu: Twinkle, Twinkle, Little Star', 15, 'song', [
        'Nyanyikan pelan sambil mengganti chord sesuai tanda di atas lirik.',
        'Gitar: genjreng turun 4 kali per birama. Keyboard: tangan kiri nada dasar, tangan kanan chord.',
        'Pakai tombol "Putar iringan" untuk mendengar contoh, lalu main bersama.',
      ], { pd: 'twinkle' }),
      step('Ulasan & kuis', 5, 'review', ['Mainkan C – G – F sekali lagi tanpa melihat diagram.', 'Jawab kuis di bawah untuk bonus poin.']),
    ],
    quiz: [
      { q: 'Nada penyusun chord C mayor adalah…', options: ['C – E – G', 'C – D – E', 'C – F – A', 'C – Eb – G'], a: 0 },
      { q: 'Pada gitar, senar nomor 1 adalah…', options: ['Senar paling tebal', 'Senar paling tipis', 'Senar tengah', 'Senar ke-6'], a: 1 },
      { q: 'Tanda "X" di atas diagram chord gitar berarti…', options: ['Senar ditekan keras', 'Senar lepas dibunyikan', 'Senar tidak dibunyikan', 'Pakai jari kelingking'], a: 2 },
    ],
  },
  {
    day: 2, phase: 'mayor', title: 'Chord Mayor D – A – E', emoji: '🎸',
    chords: ['D', 'A', 'E'],
    goals: ['Memainkan D, A, E dengan bersih', 'Mengenal genjrengan turun-naik', 'Mengiringi "Happy Birthday" (birama 3/4)'],
    steps: [
      step('Pemanasan: ulang chord kemarin', 5, 'warmup', ['Mainkan C – G – F, masing-masing 4 ketuk, 3 putaran.', 'Latihan jari: tekan fret 1-2-3-4 di setiap senar bergantian (gitar) atau mainkan C-D-E-F-G-F-E-D-C dengan jari 1-2-3-4-5 (keyboard).'], { chords: ['C', 'G', 'F'] }),
      step('Teori: tangga nada mayor', 10, 'theory', [
        'Tangga nada mayor punya pola jarak: 1 – 1 – ½ – 1 – 1 – 1 – ½ (1 = satu nada penuh, ½ = setengah nada).',
        'Di kunci C: C D E F G A B C (Do Re Mi Fa Sol La Si Do) — semua tuts putih.',
        'Di kunci D: D E F# G A B C# D. Di kunci A: A B C# D E F# G# A.',
        'Chord D = D-F#-A, chord A = A-C#-E, chord E = E-G#-B. Perhatikan tuts hitam ikut dipakai di keyboard.',
      ], { video: ['k_lengkap'] }),
      step('Chord baru: D, A, E', 15, 'chord', [
        'Gitar: D hanya membunyikan 4 senar (senar 4–1). A membunyikan 5 senar. E membunyikan semua 6 senar.',
        'Tips A: tiga jari berjajar di fret 2; jika sempit, tekan dengan ujung jari dan miringkan sedikit.',
        'Keyboard: perhatikan F# (D mayor), C# (A mayor), G# (E mayor) adalah tuts hitam.',
      ], { chords: ['D', 'A', 'E'], video: ['g_mayorminor'] }),
      step('Genjrengan turun-naik & perpindahan', 10, 'transition', [
        'Pelajari pola "D – D U – U D U" pelan-pelan di satu chord (D).',
        'Lalu pindah D ⇄ A, A ⇄ E, D ⇄ G setiap 2 birama di 70 BPM.',
        'Keyboard: latih pola tangan kiri (bass) di ketukan 1, tangan kanan chord di ketukan 2 dan 3 untuk birama 3/4.',
      ], { pairs: [['D', 'A'], ['A', 'E'], ['D', 'G']], metronome: 70, strum: 'pop', video: ['g_strum5'] }),
      step('Lagu: Happy Birthday (kunci D)', 15, 'song', [
        'Lagu ini birama 3/4: hitung 1 – 2 – 3. Pakai genjrengan waltz "D – D U D U".',
        'Ganti "Nama" dengan nama temanmu dan mainkan untuknya!',
      ], { pd: 'birthday' }),
      step('Ulasan & kuis', 5, 'review', ['Mainkan keenam chord mayor yang sudah kamu pelajari: C, G, F, D, A, E.']),
    ],
    quiz: [
      { q: 'Pola jarak tangga nada mayor adalah…', options: ['1 – ½ – 1 – 1 – ½ – 1 – 1', '1 – 1 – ½ – 1 – 1 – 1 – ½', '½ – 1 – 1 – 1 – ½ – 1 – 1', '1 – 1 – 1 – ½ – 1 – 1 – ½'], a: 1 },
      { q: 'Nada penyusun chord D mayor adalah…', options: ['D – F – A', 'D – F# – A', 'D – G – B', 'D – E – F#'], a: 1 },
      { q: 'Birama 3/4 dihitung…', options: ['1-2-3-4', '1-2', '1-2-3', '1-2-3-4-5-6'], a: 2 },
    ],
  },
  {
    day: 3, phase: 'mayor', title: 'Chord B, Rumus I – IV – V & 7 Chord Mayor', emoji: '⭐',
    chords: ['B', 'D7', 'G7', 'C', 'D', 'E', 'F', 'G', 'A'],
    goals: ['Mengenal chord B (bar bentuk A)', 'Memahami chord I – IV – V dalam satu kunci', 'Mengenal chord dominan 7', 'Mengiringi "Amazing Grace"'],
    steps: [
      step('Pemanasan: lingkaran 6 chord', 5, 'warmup', ['Mainkan C – F – G – D – A – E, masing-masing 2 ketuk di 70 BPM.'], { chords: ['C', 'F', 'G', 'D', 'A', 'E'] }),
      step('Teori: I – IV – V dan chord 7', 10, 'theory', [
        'Dalam satu kunci, chord ke-1, ke-4, dan ke-5 adalah chord mayor dan menjadi "tulang punggung" ribuan lagu.',
        'Kunci C: C – F – G. Kunci G: G – C – D. Kunci D: D – G – A. Kunci A: A – D – E.',
        'Chord 7 (dominan) = chord mayor + nada ke-♭7. G7 = G-B-D-F. Chord ini terasa "ingin pulang" ke chord I.',
      ]),
      step('Chord baru: B, D7, G7', 15, 'chord', [
        'Gitar: B memakai bar di fret 2 (bentuk A). Versi latihan: tekan senar 4–2 di fret 4 dengan jari 3 (bar kecil) dan senar 5 fret 2 dengan jari 1; senar 6 & 1 tidak dibunyikan.',
        'D7 dan G7 adalah chord terbuka, bandingkan bunyinya dengan D dan G.',
        'Keyboard: B = B-D#-F#. D7 = D-F#-A-C. G7 = G-B-D-F.',
      ], { chords: ['B', 'D7', 'G7'], video: ['g_B'] }),
      step('Latihan I – IV – V di 3 kunci', 10, 'transition', [
        'Mainkan pola I – IV – V – I masing-masing 1 birama di kunci C, G, lalu D.',
        'Lanjutkan dengan I – IV – V7 – I (pakai G7 atau D7).',
      ], { pairs: [['C', 'F'], ['F', 'G7'], ['G', 'C'], ['C', 'D7'], ['D', 'G']], metronome: 72 }),
      step('Lagu: Amazing Grace (kunci D)', 15, 'song', [
        'Birama 3/4. D7 muncul sebelum G untuk memberi dorongan.',
        'Keyboard: coba pola "bum – cek – cek" (bass – chord – chord).',
      ], { pd: 'amazing' }),
      step('Ulasan & kuis', 5, 'review', ['Selamat! Kamu sudah memegang 7 chord mayor dasar: C, D, E, F, G, A, B.']),
    ],
    quiz: [
      { q: 'Chord I – IV – V di kunci G adalah…', options: ['G – C – D', 'G – A – B', 'G – D – Em', 'G – Bm – C'], a: 0 },
      { q: 'G7 tersusun dari nada…', options: ['G – B – D', 'G – B – D – F', 'G – B – D – F#', 'G – Bb – D – F'], a: 1 },
      { q: 'Chord B mayor di gitar biasanya dimainkan dengan…', options: ['Senar lepas semua', 'Teknik bar', 'Hanya satu jari', 'Capo di fret 7'], a: 1 },
    ],
  },
  {
    day: 4, phase: 'minor', title: 'Chord Minor Am – Em – Dm', emoji: '🌙',
    chords: ['Am', 'Em', 'Dm'],
    goals: ['Memahami perbedaan bunyi mayor dan minor', 'Memainkan Am, Em, Dm', 'Mengiringi "Greensleeves"'],
    steps: [
      step('Pemanasan: 7 chord mayor', 5, 'warmup', ['Mainkan C – D – E – F – G – A – B, 2 ketuk tiap chord.'], { chords: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] }),
      step('Teori: chord minor', 10, 'theory', [
        'Chord minor terdengar sedih atau lembut. Rumusnya: 1 – ♭3 – 5 (nada ke-3 diturunkan setengah nada).',
        'Di keyboard: dari nada dasar loncat 3 tuts, lalu 4 tuts (kebalikan dari mayor 4 + 3).',
        'Contoh: C mayor = C-E-G, C minor = C-E♭-G. A minor = A-C-E.',
        'Setiap kunci mayor punya "saudara" minor (relatif minor) 3 nada di bawahnya: C ↔ Am, G ↔ Em, F ↔ Dm.',
      ], { video: ['k_lengkap'] }),
      step('Chord baru: Am, Em, Dm', 15, 'chord', [
        'Gitar: bandingkan E dan Em (angkat jari 1). Bandingkan A dan Am, D dan Dm.',
        'Keyboard: Am = A-C-E, Em = E-G-B, Dm = D-F-A, semuanya tuts putih.',
        'Mainkan bergantian mayor–minor: A → Am, E → Em, D → Dm. Rasakan perbedaan suasananya.',
      ], { chords: ['Am', 'Em', 'Dm'], video: ['g_minor', 'g_Dm', 'g_Em'] }),
      step('Perpindahan: progresi populer', 10, 'transition', [
        'Progresi vi – IV – I – V di kunci C: Am – F – C – G. Mainkan 4 putaran.',
        'Progresi i – iv – v minor: Am – Dm – Em – Am.',
      ], { pairs: [['Am', 'F'], ['C', 'G'], ['Am', 'Dm'], ['Dm', 'Em']], metronome: 72, strum: 'pop' }),
      step('Lagu: Greensleeves (kunci Am)', 15, 'song', [
        'Birama 3/4. Lagu minor yang sangat terkenal dari abad ke-16.',
        'Chord E (mayor) di kunci Am memberi rasa menuju pulang ke Am.',
      ], { pd: 'greensleeves' }),
      step('Ulasan & kuis', 5, 'review', ['Mainkan Am – Em – Dm tanpa melihat diagram.']),
    ],
    quiz: [
      { q: 'Rumus chord minor adalah…', options: ['1 – 3 – 5', '1 – ♭3 – 5', '1 – 4 – 5', '1 – 3 – ♭7'], a: 1 },
      { q: 'Relatif minor dari kunci C mayor adalah…', options: ['Cm', 'Dm', 'Em', 'Am'], a: 3 },
      { q: 'Nada penyusun Am adalah…', options: ['A – C – E', 'A – C# – E', 'A – D – E', 'A – B – C'], a: 0 },
    ],
  },
  {
    day: 5, phase: 'minor', title: 'Chord Minor Bm – F#m – Gm (bar minor)', emoji: '🔥',
    chords: ['Bm', 'F#m', 'Gm'],
    goals: ['Memainkan bar minor bentuk Am dan Em', 'Memahami progresi I – vi – IV – V', 'Mengiringi "House of the Rising Sun"'],
    steps: [
      step('Pemanasan: kekuatan telunjuk', 5, 'warmup', ['Gitar: tekan bar telunjuk di fret 5 (lebih ringan dari fret 1), bunyikan senar satu per satu. Geser ke fret 3, lalu fret 2.', 'Keyboard: mainkan Am – Dm – Em dengan inversi agar tangan tidak melompat jauh.'], { chords: ['Am', 'Dm', 'Em'] }),
      step('Teori: chord bar bisa digeser', 10, 'theory', [
        'Bentuk Em yang digeser dengan bar telunjuk menjadi chord minor dengan akar di senar 6: fret 2 = F#m, fret 3 = Gm.',
        'Bentuk Am yang digeser dengan bar menjadi chord minor dengan akar di senar 5: fret 2 = Bm, fret 4 = C#m.',
        'Progresi I – vi – IV – V di kunci D: D – Bm – G – A (sering dipakai lagu Indonesia, misalnya "Kangen").',
      ], { video: ['g_hafal'] }),
      step('Chord baru: Bm, F#m, Gm', 15, 'chord', [
        'Mulai dengan bar di fret tinggi (lebih ringan), lalu turunkan.',
        'Periksa senar satu per satu, putar sedikit telunjuk ke sisi tulangnya agar tekanan rata.',
        'Keyboard: Bm = B-D-F#, F#m = F#-A-C#, Gm = G-B♭-D.',
      ], { chords: ['Bm', 'F#m', 'Gm'], video: ['g_minor'] }),
      step('Perpindahan: D – Bm – G – A', 10, 'transition', [
        'Mainkan D – Bm – G – A, 1 birama per chord, 4 putaran di 66 BPM.',
        'Lalu A – F#m – D – E (I – vi – IV – V di kunci A).',
      ], { pairs: [['D', 'Bm'], ['Bm', 'G'], ['A', 'F#m'], ['F#m', 'D']], metronome: 66 }),
      step('Lagu: House of the Rising Sun (kunci Am)', 15, 'song', [
        'Birama 6/8. Gitar: petik (arpeggio) senar bass – 3 – 2 – 1 – 2 – 3 untuk tiap chord.',
        'Keyboard: tangan kanan arpeggio nada 1-3-5-8-5-3.',
        'F di lagu ini boleh pakai versi mudah (xx3211).',
      ], { pd: 'risingsun' }),
      step('Ulasan & kuis', 5, 'review', ['Mainkan Bm dan F#m masing-masing 10 kali dengan bunyi sebersih mungkin.']),
    ],
    quiz: [
      { q: 'Bentuk Em yang digeser dengan bar ke fret 3 menjadi chord…', options: ['F#m', 'Gm', 'Am', 'G'], a: 1 },
      { q: 'Progresi I – vi – IV – V di kunci D adalah…', options: ['D – Em – G – A', 'D – Bm – G – A', 'D – F#m – G – A', 'D – Bm – Em – A'], a: 1 },
      { q: 'Nada penyusun F#m adalah…', options: ['F# – A – C#', 'F# – A# – C#', 'F – A – C', 'F# – B – D'], a: 0 },
    ],
  },
  {
    day: 6, phase: 'minor', title: 'Chord Cm – Fm & Ulasan 7 Chord Minor', emoji: '🏆',
    chords: ['Cm', 'Fm', 'Am', 'Bm', 'Dm', 'Em', 'Gm'],
    goals: ['Memainkan Cm dan Fm', 'Menguasai 7 chord minor dasar', 'Mengiringi "Scarborough Fair"', 'Lulus program dasar!'],
    steps: [
      step('Pemanasan: semua chord minor', 5, 'warmup', ['Mainkan Am – Bm – Dm – Em – F#m – Gm, 2 ketuk tiap chord.'], { chords: ['Am', 'Bm', 'Dm', 'Em', 'F#m', 'Gm'] }),
      step('Teori: membaca kunci lagu', 10, 'theory', [
        'Chord dalam kunci C mayor: C – Dm – Em – F – G – Am – (Bdim). Pola: Mayor – minor – minor – Mayor – Mayor – minor – dim.',
        'Pola ini sama di semua kunci. Kunci G: G – Am – Bm – C – D – Em. Kunci D: D – Em – F#m – G – A – Bm.',
        'Dengan pola ini kamu bisa menebak chord sebuah lagu hanya dari kuncinya.',
      ], { video: ['g_hafal'] }),
      step('Chord baru: Cm & Fm', 15, 'chord', [
        'Gitar: Cm = bar bentuk Am di fret 3. Fm = bar bentuk Em di fret 1 (paling berat, latih perlahan).',
        'Keyboard: Cm = C-E♭-G, Fm = F-A♭-C.',
        'Ulang ketujuh chord minor: Am, Bm, Cm, Dm, Em, Fm, Gm.',
      ], { chords: ['Cm', 'Fm'], video: ['g_Cm'] }),
      step('Tantangan: chord dalam satu kunci', 10, 'transition', [
        'Kunci G: mainkan G – Em – C – D lalu G – Bm – C – Am – D.',
        'Kunci C: C – Am – Dm – G lalu C – Em – F – G.',
      ], { pairs: [['G', 'Em'], ['C', 'D'], ['Bm', 'C'], ['Am', 'D'], ['Em', 'F']], metronome: 76 }),
      step('Lagu: Scarborough Fair (kunci Em)', 15, 'song', [
        'Birama 3/4. Perhatikan chord A mayor di kunci Em (warna "dorian" yang khas).',
      ], { pd: 'scarborough' }),
      step('Ulasan & kuis', 5, 'review', ['Luar biasa! Setelah ini, setiap 3 hari kamu akan mempelajari satu lagu populer.']),
    ],
    quiz: [
      { q: 'Pola chord dalam kunci mayor adalah…', options: ['M – m – m – M – M – m – dim', 'M – M – m – m – M – m – dim', 'm – m – M – M – m – M – dim', 'M – m – M – m – M – m – dim'], a: 0 },
      { q: 'Chord ke-6 (vi) di kunci G adalah…', options: ['Am', 'Bm', 'Em', 'D'], a: 2 },
      { q: 'Cm di gitar bisa dimainkan dengan…', options: ['Bentuk Am di fret 3', 'Bentuk Em di fret 3', 'Bentuk C terbuka', 'Bentuk D di fret 2'], a: 0 },
    ],
  },
];

// ---------------------- 90 HARI LAGU ----------------------
const STRUM_KEYS = Object.keys(STRUMS);

function chordQuiz(chords, seed) {
  const usable = chords.map(c => parseChord(c)).filter(c => c && c.bass === null && ['', 'm', '7'].includes(c.typeId));
  const qs = [];
  for (let i = 0; i < Math.min(2, usable.length); i++) {
    const c = usable[(seed + i) % usable.length];
    const right = chordNotes(c.root, c.typeId).join(' – ');
    const wrongType = c.typeId === 'm' ? '' : 'm';
    const w1 = chordNotes(c.root, wrongType).join(' – ');
    const w2 = chordNotes((c.root + 2) % 12, c.typeId).join(' – ');
    const w3 = chordNotes((c.root + 5) % 12, c.typeId).join(' – ');
    const opts = [right, w1, w2, w3];
    const shift = (seed + i) % 4;
    const rotated = opts.slice(shift).concat(opts.slice(0, shift));
    qs.push({ q: `Nada penyusun chord ${c.symbol} adalah…`, options: rotated, a: rotated.indexOf(right) });
  }
  return qs;
}

function songQuiz(song, idx) {
  const chords = songChords(song);
  const other = ['C#m', 'Fm', 'G#', 'Bb', 'Ebm', 'Db', 'F#'].find(c => !chords.includes(c));
  const opts1 = [...new Set(chords.slice(0, 3)), other];
  const rot = (idx % 4);
  const o1 = opts1.slice(rot).concat(opts1.slice(0, rot));
  const strumName = STRUMS[song.strum].name;
  const s2 = [strumName, ...STRUM_KEYS.filter(k => k !== song.strum).slice(0, 3).map(k => STRUMS[k].name)];
  const o2 = s2.slice(rot).concat(s2.slice(0, rot));
  const capoOpts = ['Tanpa capo', 'Fret 1', 'Fret 2', 'Fret 4'];
  const capoRight = song.capo ? `Fret ${song.capo}` : 'Tanpa capo';
  if (!capoOpts.includes(capoRight)) capoOpts[3] = capoRight;
  return [
    { q: `Chord mana yang TIDAK dipakai di lagu "${song.title}"?`, options: o1, a: o1.indexOf(other) },
    { q: 'Pola iringan gitar yang dipakai di materi lagu ini adalah…', options: o2, a: o2.indexOf(strumName) },
    { q: 'Posisi capo untuk lagu ini adalah…', options: capoOpts, a: capoOpts.indexOf(capoRight) },
  ];
}

function songDays(song, idx) {
  const start = 7 + idx * 3;
  const chords = songChords(song);
  const strum = STRUMS[song.strum];
  const keysPat = KEYS_PATTERNS[song.keys];
  const slow = Math.max(50, Math.round(song.bpm * 0.6 / 2) * 2);
  const mid = Math.max(56, Math.round(song.bpm * 0.8 / 2) * 2);
  const capoTxt = song.capo ? `Pasang capo di fret ${song.capo}. ` : '';
  const pairs = [];
  for (let i = 0; i < chords.length - 1 && pairs.length < 4; i++) pairs.push([chords[i], chords[i + 1]]);
  const yt = youtubeSearchUrl(`tutorial gitar ${song.title} ${song.artist.split(' (')[0]}`);
  const ytKeys = youtubeSearchUrl(`tutorial keyboard piano ${song.title} ${song.artist.split(' (')[0]}`);
  const base = { phase: 'lagu', songId: song.id, emoji: song.origin === 'Indonesia' ? '🇮🇩' : '🌍' };
  return [
    {
      ...base, day: start, part: 1, title: `${song.title} · Hari 1: Kenali lagu & chord`, chords,
      goals: ['Mengenal struktur lagu dan kuncinya', `Menguasai chord: ${chords.join(', ')}`, `Memainkan progresi pelan di ${slow} BPM`],
      steps: [
        step('Pemanasan', 5, 'warmup', ['Regangkan jari, lalu mainkan chord-chord lagu ini satu per satu, 4 ketuk masing-masing.'], { chords }),
        step('Dengarkan & analisis lagu', 10, 'listen', [
          `Kunci dasar: ${song.key}. Birama: ${song.time}. Tempo asli sekitar ${song.bpm} BPM. ${capoTxt}`,
          'Dengarkan lagunya 2 kali. Tandai di mana bait, reff, dan bagian lain berganti.',
          'Hitung ketukan sambil mendengar (1-2-3-4 atau 1-2-3).',
        ], { links: [{ label: 'Cari tutorial gitar di YouTube', url: yt }, { label: 'Cari tutorial keyboard di YouTube', url: ytKeys }], songInfo: true }),
        step('Latihan chord', 15, 'chord', [
          'Pelajari diagram tiap chord. Untuk chord baru, tekan 10 kali tanpa melihat.',
          ...song.tips,
        ], { chords }),
        step('Perpindahan chord', 10, 'transition', ['Latih pasangan chord berikut, 1 menit per pasangan. Hitung berapa kali kamu bisa pindah dengan bersih.'], { pairs, metronome: slow }),
        step(`Progresi pelan (${slow} BPM)`, 15, 'song', [
          `Mainkan bagian "${song.sections[0].name}" bersama iringan di tempo ${slow} BPM. Cukup genjreng turun 1 kali per chord dulu.`,
          'Jika sudah lancar, lanjut ke bagian berikutnya.',
        ], { songId: song.id, tempo: slow }),
        step('Ulasan & kuis', 5, 'review', ['Catat chord mana yang paling sulit. Besok kita latih lagi.']),
      ],
      quiz: chordQuiz(chords, idx),
    },
    {
      ...base, day: start + 1, part: 2, title: `${song.title} · Hari 2: Pola iringan`, chords,
      goals: [`Gitar: ${strum.name}`, 'Keyboard: pola tangan kiri & kanan', `Seluruh bagian lagu di ${mid} BPM`],
      steps: [
        step('Pemanasan', 5, 'warmup', ['Ulang progresi kemarin di tempo pelan.'], { chords }),
        step('Pola ritme di satu chord', 10, 'rhythm', [
          `Gitar – ${strum.name}: ${strum.desc}`,
          `Keyboard: ${keysPat}`,
          `Latih pola di chord ${chords[0]} saja sampai tangan bergerak otomatis.`,
        ], { strum: song.strum, metronome: slow, video: ['g_strum5', 'k_10menit'] }),
        step('Pola + perpindahan chord', 15, 'transition', ['Terapkan pola iringan sambil berpindah chord. Pindah chord tepat di ketukan 1.'], { pairs, metronome: slow, strum: song.strum }),
        step(`Seluruh bagian lagu (${mid} BPM)`, 15, 'song', ['Mainkan semua bagian lagu berurutan dengan pola iringan.', 'Jika tersendat, jangan berhenti: lanjutkan ke chord berikutnya di ketukan 1.'], { songId: song.id, tempo: mid }),
        step('Tantangan transisi 1 menit', 10, 'transition', ['Pilih perpindahan yang paling sulit. Ulangi 5 set × 1 menit, catat skor terbaikmu.'], { pairs: pairs.slice(-2), metronome: mid }),
        step('Ulasan & kuis', 5, 'review', ['Besok: main penuh dari awal sampai akhir!']),
      ],
      quiz: chordQuiz(chords, idx + 1),
    },
    {
      ...base, day: start + 2, part: 3, title: `${song.title} · Hari 3: Main penuh!`, chords,
      goals: [`Main lagu penuh di tempo ${song.bpm} BPM`, 'Bernyanyi sambil bermain', 'Tampil untuk keluarga'],
      steps: [
        step('Pemanasan', 5, 'warmup', ['Mainkan seluruh progresi sekali di tempo pelan.'], { chords }),
        step('Perbaiki bagian sulit', 10, 'transition', ['Ulangi 2–4 birama yang paling sulit sampai lancar 3 kali berturut-turut.'], { pairs, metronome: mid }),
        step(`Main penuh (${song.bpm} BPM)`, 20, 'song', ['Mainkan seluruh lagu bersama iringan di tempo asli. Ulangi minimal 3 kali.', 'Dengarkan rekaman asli (tautan di bawah) dan coba ikuti.'], { songId: song.id, tempo: song.bpm, links: [{ label: 'Cari lagu & tutorialnya di YouTube', url: yt }] }),
        step('Bernyanyi sambil bermain', 15, 'song', ['Buka lirik dari sumber resmi (tautan di kartu lagu), lalu nyanyikan sambil mengiringi.', 'Tips: senandungkan dulu melodinya sebelum menyanyikan liriknya.'], { songId: song.id, tempo: song.bpm }),
        step('Tampil!', 5, 'perform', ['Mainkan lagu ini untuk orang tua, saudara, atau rekam dirimu sendiri. Centang jika sudah.']),
        step('Kuis lagu', 5, 'review', ['Jawab kuis untuk menutup lagu ini.']),
      ],
      quiz: songQuiz(song, idx),
    },
  ];
}

const songPhase = SONGS.flatMap((s, i) => songDays(s, i));

export const CURRICULUM = {
  foundation,
  songPhase,
  days: [...foundation, ...songPhase],
};

export const TOTAL_DAYS = CURRICULUM.days.length;

export function dayInfo(n) {
  return CURRICULUM.days[n - 1] || null;
}

export function sessionMinutes(day) {
  return day.steps.reduce((a, s) => a + s.min, 0);
}
