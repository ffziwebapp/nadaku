// Materi lagu untuk program 3 bulan (1 lagu = 3 hari).
// Chord disusun dari sumber chord yang dapat diperiksa (tautan di field `sources`)
// lalu disederhanakan untuk pemula. Lirik lagu berhak cipta TIDAK disertakan.
// Format progresi: chord dipisah spasi, birama dipisah "|". 2 chord dalam 1 birama = masing-masing setengah birama.

const UG = (q) => `https://www.ultimate-guitar.com/search.php?search_type=title&value=${encodeURIComponent(q)}`;

export const STRUMS = {
  basic: { name: 'Genjreng turun 4 ketuk', slots: 'D.D.D.D.', desc: 'Turun di setiap ketukan: 1 – 2 – 3 – 4.' },
  pop: { name: 'Pola pop (D – D U – U D U)', slots: 'D.DU.UDU', desc: 'Pola paling serbaguna untuk lagu pop. Tangan terus bergerak naik-turun, senar hanya dipukul sesuai pola.' },
  folk: { name: 'Pola folk (D – D U D U)', slots: 'D.DUDUDU', desc: 'Turun di ketukan 1, lalu turun-naik berurutan.' },
  ballad: { name: 'Balada pelan (D – D U)', slots: 'D...D.DU', desc: 'Lembut untuk lagu pelan. Biarkan chord berdengung.' },
  reggae: { name: 'Reggae / offbeat (– U – U)', slots: '.U.U.U.U', desc: 'Genjreng pendek di hitungan "and". Redam senar sesudahnya dengan telapak tangan.' },
  waltz: { name: 'Waltz 3/4 (D – D U D U)', slots: 'D.DUDU', desc: 'Hitung 1 – 2 – 3. Tekan ketukan pertama.' },
  six8: { name: 'Pola 6/8 (D – – D U D)', slots: 'D..DUD', desc: 'Hitung 1-2-3-4-5-6, tekankan 1 dan 4.' },
};

export const KEYS_PATTERNS = {
  block: 'Tangan kiri tekan nada dasar (bass) di ketukan 1. Tangan kanan tekan chord blok di setiap ketukan (1 – 2 – 3 – 4).',
  pop: 'Tangan kiri: bass di ketukan 1 dan 3. Tangan kanan: chord di ketukan 1, 2&, 4 (pola sinkop pop).',
  ballad: 'Tangan kiri: bass panjang di ketukan 1. Tangan kanan: pecah chord (arpeggio) nada 1-3-5-3 bergantian.',
  reggae: 'Tangan kiri: bass di ketukan 1 dan 3. Tangan kanan: chord pendek (staccato) di ketukan 2 dan 4 saja.',
  waltz: 'Tangan kiri: bass di ketukan 1. Tangan kanan: chord di ketukan 2 dan 3 (pola "bum – cek – cek").',
  six8: 'Tangan kiri: bass di ketukan 1 dan 4. Tangan kanan: arpeggio 1-5-8-10-8-5 mengikuti 6 hitungan.',
};

export const SONGS = [
  {
    id: 'kakatua', title: 'Burung Kakatua', artist: 'Lagu daerah Maluku', origin: 'Indonesia', level: 1,
    key: 'C', capo: 0, bpm: 100, time: '4/4', strum: 'basic', keys: 'block',
    sections: [
      { name: 'Bait', chords: 'C | C | G7 | G7 | G7 | G7 | C | C' },
      { name: 'Reff (trek-jing)', chords: 'C | G7 | G7 | C' },
    ],
    tips: ['Lagu dua chord, cocok sebagai lagu pertama setelah program dasar.', 'Fokus pindah C ⇄ G7 tanpa berhenti: jari manis dan tengah bergeser bersama.'],
    sources: [{ label: 'Daftar lagu daerah Maluku (Tokopedia Blog)', url: 'https://www.tokopedia.com/blog/lagu-daerah-indonesia-edu/' }],
  },
  {
    id: 'threebirds', title: 'Three Little Birds', artist: 'Bob Marley & The Wailers', origin: 'Internasional', level: 1,
    key: 'A', capo: 0, bpm: 74, time: '4/4', strum: 'reggae', keys: 'reggae',
    sections: [
      { name: 'Reff', chords: 'A | A | D | A | A | A | D | A' },
      { name: 'Bait', chords: 'A | E | A | D | A | E | D | A' },
    ],
    tips: ['Tiga chord mayor saja: A, D, E.', 'Genjrengan reggae dipukul di hitungan "and", bukan di ketukan.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Three Little Birds') }],
  },
  {
    id: 'rasasayange', title: 'Rasa Sayange', artist: 'Lagu daerah Maluku', origin: 'Indonesia', level: 1,
    key: 'C', capo: 0, bpm: 108, time: '4/4', strum: 'folk', keys: 'pop',
    sections: [
      { name: 'Reff', chords: 'C | F C | C | C7 | F | C | G7 | C' },
      { name: 'Pantun', chords: 'C | C | F C | G7 C' },
    ],
    tips: ['C7 = C mayor + kelingking di senar 3 fret 3. Ini jembatan menuju F.', 'Di keyboard, C7 = C – E – G – B♭.'],
    sources: [{ label: 'GuitarTabsExplorer – Rasa Sayange', url: 'https://www.guitartabsexplorer.com/misc-traditional/rasa-sayange-ukulele-chords' }],
  },
  {
    id: 'heavensdoor', title: "Knockin' on Heaven's Door", artist: 'Bob Dylan', origin: 'Internasional', level: 1,
    key: 'G', capo: 0, bpm: 69, time: '4/4', strum: 'pop', keys: 'ballad',
    sections: [
      { name: 'Bait', chords: 'G | D | Am | Am | G | D | C | C' },
      { name: 'Reff', chords: 'G | D | Am | Am | G | D | C | C' },
    ],
    tips: ['Satu pola diulang terus: sempurna untuk melatih ritme.', 'Pertahankan jari 3 (manis) di senar 2 fret 3 saat G → D.'],
    sources: [{ label: 'Ultimate Guitar', url: UG("Knockin on Heavens Door") }],
  },
  {
    id: 'puncakgunung', title: 'Naik-Naik ke Puncak Gunung', artist: 'Lagu anak-anak Indonesia', origin: 'Indonesia', level: 1,
    key: 'C', capo: 0, bpm: 104, time: '4/4', strum: 'folk', keys: 'block',
    sections: [
      { name: 'Bait', chords: 'C | C | G7 | C | C | C | G7 | C' },
      { name: 'Kiri kanan', chords: 'F | C | G7 | C | F | C | G7 | C' },
    ],
    tips: ['Versi dasar tiga chord (C – F – G7).', 'Latih F versi mudah dulu (4 senar: xx3211) lalu naik ke F bar.'],
    sources: [{ label: 'Ukulele-Tabs – Naik-naik ke Puncak Gunung', url: 'https://www.ukulele-tabs.com/uke-songs/ibu-soed/naik-naik-ke-puncak-gunung-uke-tab-44232.html' }],
  },
  {
    id: 'jetplane', title: 'Leaving on a Jet Plane', artist: 'John Denver', origin: 'Internasional', level: 1,
    key: 'G', capo: 0, bpm: 92, time: '4/4', strum: 'folk', keys: 'pop',
    sections: [
      { name: 'Bait', chords: 'G | C | G | C | G | C | D | D' },
      { name: 'Reff', chords: 'G | C | G | C | G | C | D | D' },
    ],
    tips: ['Progresi I – IV – V di kunci G.', 'Jaga ketukan stabil dengan metronom sebelum menambah kecepatan.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Leaving on a Jet Plane') }],
  },
  {
    id: 'anugerah', title: 'Anugerah Terindah yang Pernah Kumiliki', artist: 'Sheila On 7', origin: 'Indonesia', level: 1,
    key: 'G', capo: 0, bpm: 80, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Intro', chords: 'G | C | G | C' },
      { name: 'Bait', chords: 'G | C | G | C | Em | C | Em | C' },
    ],
    tips: ['Versi sederhana: lagu ini bertumpu pada chord G dan C.', 'Coba petikan (arpeggio) senar 6-4-3-2 untuk nuansa lembut.'],
    sources: [{ label: 'detikPop – Lagu dengan 2 kunci gitar', url: 'https://www.detik.com/pop/music/d-7361737/lagu-dengan-2-kunci-gitar-saja-mudah-dimainkan-untuk-pemula/amp' }],
  },
  {
    id: 'standbyme', title: 'Stand By Me', artist: 'Ben E. King', origin: 'Internasional', level: 2,
    key: 'G', capo: 0, bpm: 118, time: '4/4', strum: 'pop', keys: 'pop',
    sections: [
      { name: 'Bait', chords: 'G | G | Em | Em | C | D | G | G' },
      { name: 'Reff', chords: 'G | G | Em | Em | C | D | G | G' },
    ],
    tips: ['Rekaman asli di kunci A; versi G lebih mudah untuk pemula.', 'Progresi I – vi – IV – V: salah satu progresi paling terkenal.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Stand By Me Ben E King') }],
  },
  {
    id: 'kemesraan', title: 'Kemesraan', artist: 'Iwan Fals (cipt. Johny & Franky Sahilatua)', origin: 'Indonesia', level: 2,
    key: 'G', capo: 0, bpm: 76, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Bait', chords: 'G | C | Am C | G | G G7 | C | D | G' },
      { name: 'Jembatan', chords: 'D | C | D | G G7' },
      { name: 'Reff', chords: 'C D | G G7 | C D | G | Am D | G Dsus4 | G' },
    ],
    tips: ['Dsus4 → D: angkat jari kelingking di senar 1 untuk efek "mengembang".', 'G7 sebelum C memberi rasa menuju (dominan sekunder).'],
    sources: [{ label: 'Ultimate Guitar – Kemesraan', url: 'https://tabs.ultimate-guitar.com/tab/iwan-fals/kemesraan-chords-981988' }],
  },
  {
    id: 'letitbe', title: 'Let It Be', artist: 'The Beatles', origin: 'Internasional', level: 2,
    key: 'C', capo: 0, bpm: 72, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Bait', chords: 'C G | Am F | C G | F C' },
      { name: 'Reff', chords: 'Am G | F C | C G | F C' },
    ],
    tips: ['Progresi I – V – vi – IV di kunci C.', 'Lagu ini aslinya diiringi piano: bagus untuk latihan keyboard tangan kanan.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Let It Be Beatles') }],
  },
  {
    id: 'countryroads', title: 'Take Me Home, Country Roads', artist: 'John Denver', origin: 'Internasional', level: 2,
    key: 'G', capo: 0, bpm: 82, time: '4/4', strum: 'folk', keys: 'pop',
    sections: [
      { name: 'Bait', chords: 'G | Em | D | C | G | Em | D | C' },
      { name: 'Reff', chords: 'G | D | Em | C | G | D | C | G' },
    ],
    tips: ['Rekaman asli di kunci A; capo 2 dengan bentuk G jika ingin sama nadanya.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Take Me Home Country Roads') }],
  },
  {
    id: 'kisahkasih', title: 'Kisah Kasih di Sekolah', artist: 'Obbie Messakh / Chrisye', origin: 'Indonesia', level: 2,
    key: 'G', capo: 0, bpm: 120, time: '4/4', strum: 'pop', keys: 'pop',
    sections: [
      { name: 'Intro', chords: 'G Bm | C D | G Bm | C D' },
      { name: 'Bait', chords: 'G | D | G C | D | G C | D | Am | G' },
      { name: 'Reff', chords: 'G Bm | C D | G C | D | G Bm | C D | Em | Em' },
      { name: 'Penutup reff', chords: 'Am G | D G | Am G | D G' },
    ],
    tips: ['Bm adalah chord bar pertama yang sering dipakai. Versi mudah: x2443x tanpa senar 1.'],
    sources: [{ label: 'ChordIntel – versi Obbie Messakh', url: 'https://www.chordintel.com/songs/kisah-kasih-di-sekolah-obbie-messakh/?lang=en' }, { label: 'Mamikos – versi Chrisye', url: 'https://mamikos.com/info/lagu-perpisahan-sekolah/?halaman=3' }],
  },
  {
    id: 'countonme', title: 'Count on Me', artist: 'Bruno Mars', origin: 'Internasional', level: 2,
    key: 'C', capo: 0, bpm: 89, time: '4/4', strum: 'pop', keys: 'pop',
    sections: [
      { name: 'Bait', chords: 'C | Em | Am G | F | C | Em | Am G | F' },
      { name: 'Reff', chords: 'F | G | Em | Am | F | G | C | C' },
    ],
    tips: ['Lagu ceria dengan genjrengan pop yang konsisten.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Count on Me Bruno Mars') }],
  },
  {
    id: 'pergilahkasih', title: 'Pergilah Kasih', artist: 'Chrisye', origin: 'Indonesia', level: 2,
    key: 'G', capo: 0, bpm: 72, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Intro', chords: 'G | Em | C | D | G | Em | C | D' },
      { name: 'Bait', chords: 'G | C | D | G | Em | Am | C | D' },
    ],
    tips: ['Bagian reff dipelajari dari sumber, chord-nya tetap dari keluarga kunci G.'],
    sources: [{ label: 'iNews – Chord Pergilah Kasih', url: 'https://www.inews.id/playlists/chord-gitar-pergilah-kasih-chrisye-begini-cara-mainkannya' }],
  },
  {
    id: 'riptide', title: 'Riptide', artist: 'Vance Joy', origin: 'Internasional', level: 2,
    key: 'Am', capo: 0, bpm: 102, time: '4/4', strum: 'pop', keys: 'pop',
    sections: [
      { name: 'Bait', chords: 'Am G | C C | Am G | C C' },
      { name: 'Reff', chords: 'Am G | C C | Am G | C C | Am G | F F' },
    ],
    tips: ['Perpindahan cepat Am → G → C. Gerakkan jari seminimal mungkin.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Riptide Vance Joy') }],
  },
  {
    id: 'yogyakarta', title: 'Yogyakarta', artist: 'KLa Project', origin: 'Indonesia', level: 3,
    key: 'D', capo: 0, bpm: 80, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Intro', chords: 'D Bm | F#m G A | D Bm | F#m Em A' },
      { name: 'Bait', chords: 'D Bm | F#m G A | D Bm | F#m Em A' },
    ],
    tips: ['F#m = bentuk Em yang digeser ke fret 2 dengan jari telunjuk menjadi bar.'],
    sources: [{ label: 'Ultimate Guitar – Yogyakarta', url: 'https://tabs.ultimate-guitar.com/tab/ungu/yogyakarta-ukulele-1372383' }, { label: 'Kompas TV – Chord Yogyakarta', url: 'https://www.kompas.tv/feature/92179/chord-gitar-kla-project-yogyakarta?page=all' }],
  },
  {
    id: 'zombie', title: 'Zombie', artist: 'The Cranberries', origin: 'Internasional', level: 2,
    key: 'Em', capo: 0, bpm: 84, time: '4/4', strum: 'pop', keys: 'block',
    sections: [
      { name: 'Seluruh lagu', chords: 'Em | C | G | D' },
    ],
    tips: ['Satu progresi minor untuk seluruh lagu. Latih dinamika: pelan di bait, keras di reff.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Zombie Cranberries') }],
  },
  {
    id: 'kangen', title: 'Kangen', artist: 'Dewa 19', origin: 'Indonesia', level: 3,
    key: 'D', capo: 0, bpm: 76, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Intro', chords: 'D Bm | G A | D Bm | G A' },
      { name: 'Bait', chords: 'D Bm | G A | D Bm | G C Bm' },
      { name: 'Interlude', chords: 'D Bm | A/C# F# | Bm A | G A' },
    ],
    tips: ['A/C# = chord A dengan bass C#. F# memakai bar bentuk E di fret 2.'],
    sources: [{ label: 'iNews – Chord Kangen', url: 'https://www.inews.id/lifestyle/music/chord-gitar-dan-lirik-lagu-kangen/all' }, { label: 'detikPop – 20 chord lagu nongkrong', url: 'https://www.detik.com/pop/music/d-7524993/20-chord-lagu-buat-nongkrong-mudah-dan-semua-pasti-tahu/amp' }],
  },
  {
    id: 'canthelp', title: "Can't Help Falling in Love", artist: 'Elvis Presley', origin: 'Internasional', level: 3,
    key: 'C', capo: 0, bpm: 72, time: '3/4', strum: 'waltz', keys: 'waltz',
    sections: [
      { name: 'Bait', chords: 'C Em | Am | F C | G | F G | Am F | C G | C' },
      { name: 'Jembatan', chords: 'Em | B7 | Em | B7 | Em | B7 | Em A7 | Dm G' },
    ],
    tips: ['Birama 3/4: hitung 1-2-3. Ini latihan waltz pertama.', 'B7 adalah chord baru: x21202.'],
    sources: [{ label: 'Ultimate Guitar', url: UG("Can't Help Falling in Love") }],
  },
  {
    id: 'hatihati', title: 'Hati-Hati di Jalan', artist: 'Tulus', origin: 'Indonesia', level: 3,
    key: 'C', capo: 0, bpm: 72, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Intro', chords: 'C F | C F' },
      { name: 'Bait', chords: 'C G/B | Em Am | G | F | Em Am | Dm G' },
      { name: 'Penutup', chords: 'Cmaj7 | C | C Am | G C' },
    ],
    tips: ['G/B: chord G dengan bass B, menghubungkan C ke Am dengan bass turun C – B – A.'],
    sources: [{ label: 'Gramedia – Chord Hati-Hati di Jalan', url: 'https://www.gramedia.com/best-seller/lirik-hati-hati-di-jalan/' }, { label: 'UkuTabs – Hati-Hati di Jalan', url: 'https://ukutabs.com/t/tulus/hati%E2%80%90hati-di-jalan/' }],
  },
  {
    id: 'perfect', title: 'Perfect', artist: 'Ed Sheeran', origin: 'Internasional', level: 3,
    key: 'G', capo: 1, bpm: 63, time: '6/8', strum: 'six8', keys: 'six8',
    sections: [
      { name: 'Bait', chords: 'G | Em | C | D | G | Em | C | D' },
      { name: 'Pra-reff', chords: 'Em | C | G | D | Em | C | D | D' },
      { name: 'Reff', chords: 'G | Em | C | D | G | Em | C D | G' },
    ],
    tips: ['Pasang capo di fret 1 agar sama dengan rekaman.', 'Birama 6/8 terasa "berayun" dua kelompok tiga ketukan.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Perfect Ed Sheeran') }],
  },
  {
    id: 'dan', title: 'Dan', artist: 'Sheila On 7', origin: 'Indonesia', level: 3,
    key: 'A', capo: 0, bpm: 84, time: '4/4', strum: 'pop', keys: 'pop',
    sections: [
      { name: 'Intro', chords: 'A | A' },
      { name: 'Bait', chords: 'D | C#m Bm | A | A | D | C#m Bm | A | A' },
      { name: 'Penutup', chords: 'G E | G E | A | A' },
    ],
    tips: ['Rekaman asli memakai stem setengah nada turun. Di sini pakai stem standar.', 'C#m = bar bentuk Am di fret 4.'],
    sources: [{ label: 'Kompas TV – Chord Dan', url: 'https://www.kompas.tv/article/66875/chord-dan-lirik-lagu-dan-sheila-on-7' }, { label: 'Ultimate Guitar – Dan', url: 'https://tabs.ultimate-guitar.com/tab/sheila-on-7/dan-chords-53158' }],
  },
  {
    id: 'imyours', title: "I'm Yours", artist: 'Jason Mraz', origin: 'Internasional', level: 3,
    key: 'G', capo: 4, bpm: 76, time: '4/4', strum: 'reggae', keys: 'reggae',
    sections: [
      { name: 'Seluruh lagu', chords: 'G | D | Em | C' },
    ],
    tips: ['Capo di fret 4. Genjrengan "chuck" (meredam senar) adalah kunci gaya lagu ini.'],
    sources: [{ label: 'Ultimate Guitar', url: UG("I'm Yours Jason Mraz") }],
  },
  {
    id: 'laskarpelangi', title: 'Laskar Pelangi', artist: 'Nidji', origin: 'Indonesia', level: 3,
    key: 'G', capo: 1, bpm: 90, time: '4/4', strum: 'pop', keys: 'pop',
    sections: [
      { name: 'Bait', chords: 'G Cadd9 | G Cadd9 | Bm7 Cadd9 | Bm7 Cadd9' },
      { name: 'Pra-reff', chords: 'G Cadd9 | Bm7 Cadd9 D | Em Bm7 | Cadd9 D' },
      { name: 'Interlude', chords: 'Am7 Bm7 | Cadd9 D | Am7 Bm7 | Cadd9 D' },
      { name: 'Reff', chords: 'G C | Em C G D | Em C D | G C' },
    ],
    tips: ['Capo fret 1. Cadd9 dan G berbagi jari 3 & 4 di senar 1–2: biarkan tetap menempel.'],
    sources: [{ label: 'Ultimate Guitar – Laskar Pelangi', url: 'https://tabs.ultimate-guitar.com/tab/nidji/laskar-pelangi-chords-1905031' }, { label: 'UkuTabs – Laskar Pelangi', url: 'https://ukutabs.com/n/nidji/laskar-pelangi/' }],
  },
  {
    id: 'vivalavida', title: 'Viva La Vida', artist: 'Coldplay', origin: 'Internasional', level: 3,
    key: 'C', capo: 0, bpm: 138, time: '4/4', strum: 'folk', keys: 'block',
    sections: [
      { name: 'Seluruh lagu', chords: 'C | D | G | Em' },
    ],
    tips: ['Tempo cepat. Mulai di 90 BPM lalu naikkan bertahap.', 'Di keyboard, mainkan chord blok berulang di setiap ketukan seperti rekaman aslinya.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Viva La Vida Coldplay') }],
  },
  {
    id: 'someonelikeyou', title: 'Someone Like You', artist: 'Adele', origin: 'Internasional', level: 3,
    key: 'A', capo: 0, bpm: 68, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Bait & Reff', chords: 'A | E | F#m | D' },
    ],
    tips: ['Rekaman asli memakai piano arpeggio: latihan bagus untuk tangan kanan keyboard.', 'Gitar: petik pola bass-3-2-1-2-3.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Someone Like You Adele') }],
  },
  {
    id: 'akad', title: 'Akad', artist: 'Payung Teduh', origin: 'Indonesia', level: 4,
    key: 'Em', capo: 2, bpm: 100, time: '4/4', strum: 'pop', keys: 'pop',
    sections: [
      { name: 'Intro', chords: 'Em A | Em A | Em A | D D' },
      { name: 'Bait', chords: 'G | Am | C | G' },
      { name: 'Reff', chords: 'C D | Bm Em | Am D | Em Em' },
    ],
    tips: ['Capo fret 2. Gaya "swing" ringan khas Payung Teduh.'],
    sources: [{ label: 'Ultimate Guitar – Akad (kunci Em, capo 2)', url: 'https://tabs.ultimate-guitar.com/tab/payung-teduh/akad-chords-2083563' }, { label: 'GuitarTabsExplorer – Akad', url: 'https://www.guitartabsexplorer.com/payung-teduh/akad-(ver2)-chords' }],
  },
  {
    id: 'hallelujah', title: 'Hallelujah', artist: 'Leonard Cohen', origin: 'Internasional', level: 4,
    key: 'C', capo: 0, bpm: 56, time: '6/8', strum: 'six8', keys: 'six8',
    sections: [
      { name: 'Bait', chords: 'C | Am | C | Am | F | G | C | G | C F | G | Am F | G | E | E | Am | Am' },
      { name: 'Reff', chords: 'F | F | Am | Am | F | F | C G | C' },
    ],
    tips: ['Perhatikan chord E (mayor) di tengah kunci C: memberi warna dramatis menuju Am.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Hallelujah Leonard Cohen') }],
  },
  {
    id: 'imagine', title: 'Imagine', artist: 'John Lennon', origin: 'Internasional', level: 4,
    key: 'C', capo: 0, bpm: 76, time: '4/4', strum: 'ballad', keys: 'ballad',
    sections: [
      { name: 'Bait', chords: 'C Cmaj7 | F | C Cmaj7 | F' },
      { name: 'Pra-reff', chords: 'F Am | Dm F | G | G7' },
      { name: 'Reff', chords: 'F G | C E7 | F G | C' },
    ],
    tips: ['Lagu ikon piano. Di keyboard, mainkan C – Cmaj7 dengan jari 5 turun dari C ke B.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Imagine John Lennon') }],
  },
  {
    id: 'wonderwall', title: 'Wonderwall', artist: 'Oasis', origin: 'Internasional', level: 4,
    key: 'Em', capo: 2, bpm: 87, time: '4/4', strum: 'pop', keys: 'pop',
    sections: [
      { name: 'Bait', chords: 'Em7 G | Dsus4 A7sus4 | Em7 G | Dsus4 A7sus4' },
      { name: 'Pra-reff', chords: 'C D | Em7 Em7 | C D | Em7 Em7 | C D | G Dsus4 | A7sus4 | A7sus4' },
      { name: 'Reff', chords: 'C Em7 | G Em7 | C Em7 | G Em7' },
    ],
    tips: ['Capo fret 2. Jari 3 & 4 tetap menempel di senar 1–2 fret 3 hampir di semua chord.', 'Lagu penutup: gabungan semua keterampilan genjrengan.'],
    sources: [{ label: 'Ultimate Guitar', url: UG('Wonderwall Oasis') }],
  },
];

export const SONG_BY_ID = Object.fromEntries(SONGS.map(s => [s.id, s]));

export function songChords(song) {
  const set = [];
  for (const sec of song.sections) for (const c of sec.chords.split(/\s+/)) if (c && c !== '|' && !set.includes(c)) set.push(c);
  return set;
}

export function youtubeSearchUrl(q) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}
