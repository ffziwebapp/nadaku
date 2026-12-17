import { CURRICULUM, PD_SONGS, TOTAL_DAYS, dayInfo, sessionMinutes } from './data/curriculum.js';
import { SONGS, SONG_BY_ID, STRUMS, KEYS_PATTERNS, songChords, youtubeSearchUrl } from './data/songs.js';
import { CHORD_TYPES, NOTES_SHARP, ROOT_LABELS, majorScale, minorScale } from './music.js';
import { audio, chime, click, Scheduler, pluck, Accompanist, stopAll, timeSig } from './audio.js';
import * as S from './store.js';
import { esc, chordCard, wirePlayButtons, progressionPlayer, wirePlayerEl, parseBars, lyricSheet, videoBlock, wireVideos, toast, modal, confetti, ring, keyboardSVG, wireKeyboard, stopPlayers } from './components.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const app = $('#app');
const nav = $('#nav');
let cleanup = [];
let parentUnlocked = false;

const instPref = () => S.getState().profile?.instrument || 'both';
const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// ======================= ROUTER =======================
const routes = [
  [/^#\/welcome$/, welcome],
  [/^#\/home$/, home],
  [/^#\/path$/, pathView],
  [/^#\/day\/(\d+)$/, dayView],
  [/^#\/chords$/, chordsView],
  [/^#\/tools$/, toolsView],
  [/^#\/songs$/, songsView],
  [/^#\/song\/([\w-]+)$/, songView],
  [/^#\/pd\/([\w-]+)$/, pdView],
  [/^#\/rewards$/, rewardsView],
  [/^#\/parent$/, parentView],
];

function render() {
  cleanup.forEach(fn => { try { fn(); } catch (e) { /* abaikan */ } });
  cleanup = [];
  stopPlayers();
  let h = location.hash || '#/home';
  if (!S.getState().profile && h !== '#/welcome') { location.replace('#/welcome'); return; }
  for (const [re, fn] of routes) {
    const m = re.exec(h);
    if (m) {
      fn(...m.slice(1));
      app.scrollTop = 0;
      window.scrollTo(0, 0);
      const tab = h.split('/')[1];
      $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.tab === ({ day: 'path', song: 'songs', pd: 'songs', tools: 'chords', parent: 'rewards' }[tab] || tab)));
      nav.hidden = h === '#/welcome';
      return;
    }
  }
  location.replace('#/home');
}
window.addEventListener('hashchange', render);

function header(title, { back = null, right = '' } = {}) {
  return `<header class="top">${back ? `<a class="back" href="${back}" aria-label="Kembali">‹</a>` : ''}<h1>${title}</h1><div class="top-r">${right}</div></header>`;
}

// ======================= WELCOME =======================
function welcome() {
  const st = { name: '', instrument: 'both', avatar: '🎸' };
  let stepN = 0;
  const avatars = ['🎸', '🎹', '🦊', '🐼', '🐯', '🦄', '🐸', '🐧', '🚀', '⭐', '🌈', '🎧'];
  const draw = () => {
    const steps = [
      `<div class="hero-emoji">🎶</div><h2>Selamat datang di NadaKu!</h2><p class="muted">Belajar gitar & keyboard 1 jam sehari: 6 hari kunci dasar, lalu 30 lagu populer dalam 3 bulan.</p>
       <label class="field"><span>Siapa namamu?</span><input id="nm" maxlength="20" placeholder="Nama panggilan" value="${esc(st.name)}" autocomplete="off"></label>`,
      `<h2>Mau belajar apa?</h2><div class="choices">
        ${[['guitar', '🎸', 'Gitar'], ['keys', '🎹', 'Keyboard'], ['both', '🎸🎹', 'Keduanya']].map(([v, e, l]) => `<button class="choice ${st.instrument === v ? 'on' : ''}" data-v="${v}"><span>${e}</span>${l}</button>`).join('')}
       </div><p class="muted small">Bisa diganti kapan saja. Materi selalu tersedia untuk kedua alat musik.</p>`,
      `<h2>Pilih avatarmu</h2><div class="avatars">${avatars.map(a => `<button class="av ${st.avatar === a ? 'on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>`,
      `<h2>Cara dapat hadiah 🪙</h2><ul class="rules">
        <li>Setiap sesi latihan minimal <b>60 menit</b> + semua langkah selesai = <b>${S.RULES.SESSION_POINTS} poin</b>.</li>
        <li>Kuis benar semua = bonus <b>${S.RULES.QUIZ_BONUS} poin</b>. Latihan 7 hari beruntun = bonus <b>${S.RULES.STREAK_BONUS} poin</b>.</li>
        <li><b>1.000 poin = Rp100.000</b>. Maksimal ${S.RULES.MONTHLY_CAP} poin (Rp100.000) per bulan.</li>
        <li>Poin ditukar lewat <b>Menu Orang Tua</b> yang dilindungi PIN.</li>
       </ul><p class="muted small">Minta orang tuamu membuat PIN di menu Poin → Menu Orang Tua.</p>`,
    ];
    app.innerHTML = `<section class="welcome"><div class="dots">${steps.map((_, i) => `<i class="${i <= stepN ? 'on' : ''}"></i>`).join('')}</div>
      <div class="wcard">${steps[stepN]}</div>
      <div class="wbtns">${stepN ? '<button class="btn ghost" id="prev">Kembali</button>' : '<span></span>'}<button class="btn big" id="next">${stepN === 3 ? 'Mulai belajar! 🚀' : 'Lanjut'}</button></div></section>`;
    $('#nm')?.addEventListener('input', e => (st.name = e.target.value));
    $$('.choice').forEach(b => b.addEventListener('click', () => { st.instrument = b.dataset.v; draw(); }));
    $$('.av').forEach(b => b.addEventListener('click', () => { st.avatar = b.dataset.a; draw(); }));
    $('#prev')?.addEventListener('click', () => { stepN--; draw(); });
    $('#next').addEventListener('click', () => {
      if (stepN === 0 && !st.name.trim()) { toast('Tulis namamu dulu ya 😊'); return; }
      audio();
      if (stepN < 3) { stepN++; draw(); return; }
      S.setProfile({ name: st.name.trim(), instrument: st.instrument, avatar: st.avatar });
      chime();
      location.hash = '#/home';
    });
  };
  draw();
}

// ======================= HOME =======================
function home() {
  const st = S.getState();
  const p = st.profile;
  const lv = S.level();
  const n = S.nextDay();
  const d = n ? dayInfo(n) : null;
  const status = n ? S.dayStatus(n) : 'all';
  const month = S.earnedInMonth();
  const done = S.completedCount();
  const pend = S.pendingClaims().length;
  const song = d?.songId ? SONG_BY_ID[d.songId] : null;
  const hour = new Date().getHours();
  const greet = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';
  const inProgress = n ? S.getSeconds(n) : 0;

  app.innerHTML = `
  <section class="home">
    <div class="hello">
      <button class="avatar" id="editProfile" aria-label="Ubah profil">${p.avatar}</button>
      <div><small>${greet},</small><h2>${esc(p.name)}!</h2><span class="lv">${lv.icon} ${lv.name}</span></div>
      <a class="iconbtn" href="#/parent" aria-label="Menu orang tua">👪${pend ? `<i class="badge-dot">${pend}</i>` : ''}</a>
    </div>
    <div class="stats">
      <div class="stat"><b>🔥 ${st.streak.count}</b><small>hari beruntun</small></div>
      <a class="stat" href="#/rewards"><b>🪙 ${S.balance()}</b><small>${S.rupiah(S.balance())}</small></a>
      <a class="stat" href="#/path"><b>✅ ${done}/${TOTAL_DAYS}</b><small>hari selesai</small></a>
    </div>
    ${d ? `
    <div class="today ${status}">
      <div class="t-top"><span class="chip">${d.phase === 'mayor' ? 'Kunci Mayor' : d.phase === 'minor' ? 'Kunci Minor' : 'Lagu ' + (song.origin === 'Indonesia' ? 'Indonesia' : 'Internasional')}</span><span class="chip ghost">Hari ${n} dari ${TOTAL_DAYS}</span></div>
      <div class="t-emoji">${d.emoji}</div>
      <h3>${esc(d.title)}</h3>
      <p class="muted">${d.goals.slice(0, 2).map(esc).join(' · ')}</p>
      ${status === 'tomorrow' ? `<div class="notice">🌙 Hebat! Sesi hari ini sudah selesai. Sesi berikutnya terbuka besok.</div><a class="btn ghost" href="#/day/${n}">Intip materi besok</a>` :
      `<a class="btn big" href="#/day/${n}">${inProgress ? `Lanjutkan latihan (${fmtTime(inProgress)})` : `Mulai latihan · ${sessionMinutes(d)} menit`} ▶</a>`}
    </div>` : `<div class="today done"><div class="t-emoji">👑</div><h3>Selamat, kamu sudah menamatkan semua ${TOTAL_DAYS} hari!</h3><p class="muted">Ulangi lagu favoritmu di menu Lagu, atau jelajahi kamus chord.</p></div>`}
    <a class="month card" href="#/rewards">
      <div class="m-row"><b>Hadiah bulan ini</b><span>${month} / ${S.RULES.MONTHLY_CAP} poin</span></div>
      <div class="bar-track"><i style="width:${Math.min(100, month / S.RULES.MONTHLY_CAP * 100)}%"></i></div>
      <small class="muted">${S.rupiah(month)} dari maksimal ${S.rupiah(S.RULES.MONTHLY_CAP)}</small>
    </a>
    <div class="quick">
      <a href="#/chords" class="q"><span>📖</span>Kamus chord</a>
      <a href="#/songs" class="q"><span>🎵</span>Daftar lagu</a>
      <a href="#/tools" class="q"><span>⏱️</span>Metronom & stem</a>
    </div>
    <div class="card">
      <div class="m-row"><b>Lencana</b><a href="#/rewards" class="link">Lihat semua</a></div>
      <div class="badges-row">${S.BADGES.map(b => `<span class="bdg ${st.badges[b.id] ? 'got' : ''}" title="${esc(b.name)}">${b.icon}</span>`).join('')}</div>
    </div>
  </section>`;
  $('#editProfile').addEventListener('click', editProfile);
}

function editProfile() {
  const p = S.getState().profile;
  const m = modal(`<h3>Profil</h3>
    <label class="field"><span>Nama</span><input id="pn" value="${esc(p.name)}" maxlength="20"></label>
    <div class="seg" id="pi">${[['guitar', '🎸 Gitar'], ['keys', '🎹 Keyboard'], ['both', 'Keduanya']].map(([v, l]) => `<button data-v="${v}" class="${p.instrument === v ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="avatars sm">${['🎸', '🎹', '🦊', '🐼', '🐯', '🦄', '🐸', '🐧', '🚀', '⭐', '🌈', '🎧'].map(a => `<button class="av ${p.avatar === a ? 'on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
    <div class="row-end"><button class="btn ghost" data-close>Batal</button><button class="btn" id="psave">Simpan</button></div>`);
  let inst = p.instrument, av = p.avatar;
  $$('#pi button', m.el).forEach(b => b.addEventListener('click', () => { inst = b.dataset.v; $$('#pi button', m.el).forEach(x => x.classList.toggle('on', x === b)); }));
  $$('.av', m.el).forEach(b => b.addEventListener('click', () => { av = b.dataset.a; $$('.av', m.el).forEach(x => x.classList.toggle('on', x === b)); }));
  $('#psave', m.el).addEventListener('click', () => {
    const name = $('#pn', m.el).value.trim() || p.name;
    S.setProfile({ ...p, name, instrument: inst, avatar: av });
    m.close(); render();
  });
}

// ======================= PATH =======================
function pathView() {
  const groups = [
    { title: 'Tahap 1 · Kunci Mayor', sub: '3 hari · minimal 1 jam/hari', days: [1, 2, 3] },
    { title: 'Tahap 2 · Kunci Minor', sub: '3 hari · minimal 1 jam/hari', days: [4, 5, 6] },
  ];
  SONGS.forEach((s, i) => groups.push({ title: `Lagu ${i + 1} · ${s.title}`, sub: `${s.artist} · ${s.origin}`, days: [7 + i * 3, 8 + i * 3, 9 + i * 3], song: s }));
  const node = (n) => {
    const st = S.dayStatus(n);
    const d = dayInfo(n);
    const label = d.part ? `Hari ${d.part}` : `Hari ${n}`;
    return `<a class="node ${st}" href="#/day/${n}" data-st="${st}"><span class="nb">${st === 'done' ? '✓' : st === 'locked' ? '🔒' : n}</span><small>${label}</small></a>`;
  };
  const n = S.nextDay();
  app.innerHTML = header('Jalur Belajar') + `<section class="path">
    <div class="card legend"><span>${ring(S.completedCount() / TOTAL_DAYS, 54, 6)}</span><div><b>${S.completedCount()} dari ${TOTAL_DAYS} hari</b><small class="muted">6 hari dasar + 30 lagu × 3 hari (≈ 3 bulan)</small></div></div>
    ${groups.map((g, gi) => `<div class="pgroup ${g.days.every(S.isCompleted) ? 'gdone' : ''} ${g.days.includes(n) ? 'gnow' : ''}" ${g.days.includes(n) ? 'id="now"' : ''}>
      <div class="pg-head"><span class="pg-num">${gi < 2 ? (gi ? '🌙' : '☀️') : g.song.origin === 'Indonesia' ? '🇮🇩' : '🌍'}</span><div><b>${esc(g.title)}</b><small>${esc(g.sub)}</small></div>${g.song ? `<a class="link" href="#/song/${g.song.id}">Info</a>` : ''}</div>
      <div class="nodes">${g.days.map(node).join('')}</div></div>`).join('')}
  </section>`;
  $$('.node').forEach(a => a.addEventListener('click', e => {
    if (a.dataset.st === 'locked') { e.preventDefault(); toast('🔒 Selesaikan hari sebelumnya dulu ya!'); }
  }));
  setTimeout(() => $('#now')?.scrollIntoView({ block: 'center' }), 50);
}

// ======================= DAY / SESSION =======================
function dayView(nStr) {
  const n = +nStr;
  const d = dayInfo(n);
  if (!d) { location.hash = '#/path'; return; }
  const status = S.dayStatus(n);
  if (status === 'locked') { toast('🔒 Hari ini belum terbuka'); location.replace('#/path'); return; }
  const song = d.songId ? SONG_BY_ID[d.songId] : null;
  let inst = S.getState().settings.instrumentView || instPref();
  const live = status === 'open';
  const doneInfo = S.getState().progress.completed[n];

  const draw = () => {
    const steps = S.getSteps(n);
    const secs = S.getSeconds(n);
    app.innerHTML = header(`Hari ${n}`, { back: '#/path', right: `<span class="chip">${d.emoji}</span>` }) + `
    <section class="day">
      ${live ? `<div class="timer card" id="timer">
        <div class="t-row"><span class="t-label" id="tstate">⏱️ Waktu latihan aktif</span><b id="tval">${fmtTime(Math.min(secs, 99 * 60))}</b><span class="muted">/ 60:00</span></div>
        <div class="bar-track"><i id="tbar" style="width:${Math.min(100, secs / S.RULES.MIN_SESSION_SEC * 100)}%"></i></div>
        <small class="muted">Waktu hanya dihitung saat layar ini terbuka. Setiap 15 menit akan ada cek kehadiran.</small>
      </div>` : status === 'done' ? `<div class="notice ok">✅ Sesi selesai pada ${doneInfo.date} · +${doneInfo.points} poin. Kamu bisa mengulang materinya kapan saja.</div>` : `<div class="notice">🌙 Materi ini terbuka besok. Kamu boleh membacanya dulu, tapi waktu belum dihitung.</div>`}
      <div class="day-hero">
        <h2>${esc(d.title)}</h2>
        ${song ? `<a class="songlink" href="#/song/${song.id}">🎵 ${esc(song.title)} – ${esc(song.artist)} · Kunci ${song.key}${song.capo ? ` · Capo ${song.capo}` : ''}</a>` : ''}
        <ul class="goals">${d.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
      </div>
      <div class="seg" id="instSeg">${[['guitar', '🎸 Gitar'], ['keys', '🎹 Keyboard'], ['both', 'Keduanya']].map(([v, l]) => `<button data-v="${v}" class="${inst === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <ol class="steps">${d.steps.map((s, i) => stepHtml(n, d, s, i, steps[i], inst)).join('')}</ol>
      ${quizHtml(n, d)}
      ${live ? completeHtml(n) : ''}
    </section>`;
    wireDay();
  };

  const wireDay = () => {
    wirePlayButtons(app);
    wireVideos(app);
    wireKeyboard(app);
    $$('#instSeg button').forEach(b => b.addEventListener('click', () => { inst = b.dataset.v; S.setSetting('instrumentView', inst); draw(); }));
    $$('.step-head').forEach(h => h.addEventListener('click', (e) => { if (e.target.closest('.stepchk')) return; h.parentElement.classList.toggle('open'); }));
    $$('.stepchk input').forEach(c => c.addEventListener('change', () => {
      if (!live) { c.checked = !c.checked; toast('Sesi ini tidak sedang berjalan'); return; }
      S.setStep(n, +c.dataset.i, c.checked);
      c.closest('.step').classList.toggle('checked', c.checked);
      if (c.checked) { click(audio().currentTime, true); const next = c.closest('.step').nextElementSibling; if (next) { c.closest('.step').classList.remove('open'); next.classList.add('open'); } }
      refreshComplete();
    }));
    $$('.player').forEach(el => wirePlayerEl(el, JSON.parse(el.dataset.bars)));
    $$('.lyrics .chordtap').forEach(b => b.addEventListener('click', () => showChordPopup(b.dataset.chord, inst)));
    $$('.drill').forEach(wireDrill);
    $$('.metro').forEach(wireMetro);
    $$('.strumviz').forEach(wireStrum);
    wireQuiz(n, d, draw);
    $('#completeBtn')?.addEventListener('click', () => finish(n));
  };

  const refreshComplete = () => {
    const box = $('#completeBox');
    if (box) box.outerHTML = completeHtml(n);
    $('#completeBtn')?.addEventListener('click', () => finish(n));
  };

  draw();

  if (live) {
    // Timer sesi: hanya berjalan saat aplikasi terlihat & tidak ada cek kehadiran.
    let pending = 0, sinceCheck = 0, checking = false;
    const tick = () => {
      if (document.visibilityState !== 'visible' || checking) { const ts = $('#tstate'); if (ts) ts.textContent = checking ? '⏸️ Menunggu cek kehadiran' : '⏸️ Dijeda'; return; }
      pending++; sinceCheck++;
      const secs = S.getSeconds(n) + pending;
      const tv = $('#tval'), tb = $('#tbar'), ts = $('#tstate');
      if (tv) tv.textContent = fmtTime(Math.min(secs, 99 * 60));
      if (tb) tb.style.width = Math.min(100, secs / S.RULES.MIN_SESSION_SEC * 100) + '%';
      if (ts) ts.textContent = secs >= S.RULES.MIN_SESSION_SEC ? '✅ Waktu minimal tercapai' : '⏱️ Waktu latihan aktif';
      if (pending >= 10) { S.addSeconds(n, pending); pending = 0; refreshComplete(); }
      if (sinceCheck >= 15 * 60 && S.getSeconds(n) < S.RULES.MIN_SESSION_SEC) {
        checking = true; sinceCheck = 0;
        S.addSeconds(n, pending); pending = 0;
        const m = modal(`<div class="center"><div class="hero-emoji">🎵</div><h3>Masih berlatih?</h3><p class="muted">Ketuk tombol di bawah agar waktu latihanmu terus dihitung.</p><button class="btn big" data-close>Ya, lanjut! 💪</button></div>`, { dismissable: false, onClose: () => { checking = false; } });
        cleanup.push(() => m.el.remove());
      }
    };
    const iv = setInterval(tick, 1000);
    const flush = () => { if (pending) { S.addSeconds(n, pending); pending = 0; } };
    document.addEventListener('visibilitychange', flush);
    cleanup.push(() => { clearInterval(iv); flush(); document.removeEventListener('visibilitychange', flush); });
  }
}

function stepHtml(n, d, s, i, checked, inst) {
  const kindIcon = { warmup: '🤸', theory: '📘', chord: '✋', transition: '🔁', song: '🎵', review: '⭐', listen: '🎧', rhythm: '🥁', perform: '🎤' }[s.kind] || '•';
  let body = s.body.map(p => `<p>${esc(p)}</p>`).join('');
  if (s.guitar && inst !== 'keys') body += `<div class="inst-box g"><b>🎸 Gitar</b><ul>${s.guitar.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  if (s.keys && inst !== 'guitar') body += `<div class="inst-box k"><b>🎹 Keyboard</b><ul>${s.keys.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  if (s.songInfo && d.songId) {
    const so = SONG_BY_ID[d.songId];
    body += `<div class="facts"><span>🎼 Kunci <b>${so.key}</b></span><span>📏 Birama <b>${so.time}</b></span><span>⏱️ <b>${so.bpm}</b> BPM</span><span>🎚️ Capo <b>${so.capo || '–'}</b></span></div>
      <p class="muted small">Struktur: ${so.sections.map(x => esc(x.name)).join(' → ')}</p>`;
  }
  if (s.chords) body += `<div class="chordgrid">${s.chords.map(c => chordCard(c, inst, { compact: s.kind === 'warmup' })).join('')}</div>`;
  if (s.strum) body += strumViz(s.strum, d.chords?.[0] || 'C');
  if (s.pairs) body += `<div class="drills">${s.pairs.map(p => drillHtml(p)).join('')}</div>`;
  if (s.metronome) body += metroHtml(s.metronome);
  if (s.pd) {
    const pd = PD_SONGS[s.pd];
    body += `<div class="pdsong"><div class="m-row"><b>${esc(pd.title)}</b><small class="muted">${esc(pd.credit)}</small></div>${lyricSheet(pd.lines)}
      ${playerFor(`pl-${n}-${i}`, parseBars(pd.progression), pd.bpm, pd.time, STRUMS[pd.strum].slots, inst, 'Iringan contoh')}</div>`;
  }
  if (s.songId) {
    const so = SONG_BY_ID[s.songId];
    const tempo = s.tempo || so.bpm;
    body += so.sections.map((sec, k) => playerFor(`pl-${n}-${i}-${k}`, parseBars(sec.chords), tempo, so.time, STRUMS[so.strum].slots, inst, `${sec.name}`)).join('');
    body += `<p class="muted small">ℹ️ Lirik lagu ini dilindungi hak cipta, jadi tidak ditampilkan di aplikasi. Buka lirik dari sumber resmi lewat halaman lagu.</p>`;
  }
  if (s.links) body += `<div class="links">${s.links.map(l => `<a class="btn ghost sm" href="${esc(l.url)}" target="_blank" rel="noopener">▶ ${esc(l.label)}</a>`).join('')}</div>`;
  if (s.video) body += `<h4 class="vh">Video tutorial</h4>` + videoBlock(s.video, inst);
  return `<li class="step ${checked ? 'checked' : ''} ${!checked && i === 0 ? 'open' : ''}">
    <div class="step-head"><span class="sicon">${kindIcon}</span><div class="stitle"><b>${i + 1}. ${esc(s.title)}</b><small>${s.min} menit</small></div>
    <label class="stepchk" aria-label="Tandai selesai"><input type="checkbox" data-i="${i}" ${checked ? 'checked' : ''}><span></span></label></div>
    <div class="step-body">${body}</div></li>`;
}

function playerFor(id, bars, bpm, time, strum, inst, title) {
  const html = progressionPlayer({ id, bars, bpm, time, strum, inst: inst === 'keys' ? 'keys' : 'guitar', title });
  return html.replace('class="player"', `class="player" data-bars='${esc(JSON.stringify(bars))}'`);
}

function strumViz(key, chord) {
  const s = STRUMS[key];
  const n = s.slots.length;
  const counts = n === 8 ? ['1', '&', '2', '&', '3', '&', '4', '&'] : key === 'six8' ? ['1', '2', '3', '4', '5', '6'] : ['1', '&', '2', '&', '3', '&'];
  return `<div class="strumviz" data-key="${key}" data-chord="${esc(chord)}"><div class="m-row"><b>${esc(s.name)}</b><button class="btn sm ghost sv-play">▶ Dengarkan</button></div>
    <div class="slots">${[...s.slots].map((c, i) => `<span class="slot ${c === '.' ? 'rest' : ''}"><b>${c === 'D' ? '↓' : c === 'U' ? '↑' : '·'}</b><small>${counts[i]}</small></span>`).join('')}</div>
    <small class="muted">${esc(s.desc)}</small></div>`;
}

function wireStrum(el) {
  const acc = new Accompanist();
  const btn = $('.sv-play', el);
  const key = el.dataset.key;
  const time = key === 'waltz' ? '3/4' : key === 'six8' ? '6/8' : '4/4';
  btn.addEventListener('click', () => {
    if (acc.running) { acc.stop(); stopAll(); btn.textContent = '▶ Dengarkan'; return; }
    btn.textContent = '■ Berhenti';
    acc.play({ bars: [[el.dataset.chord]], bpm: 70, time, strum: STRUMS[key].slots, loop: true, countIn: false });
  });
  cleanup.push(() => acc.stop());
}

function drillHtml([a, b]) {
  return `<div class="drill" data-a="${esc(a)}" data-b="${esc(b)}">
    <div class="dr-pair"><button class="mini" data-play-g="${esc(a)}">${esc(a)}</button><span>⇄</span><button class="mini" data-play-g="${esc(b)}">${esc(b)}</button></div>
    <div class="dr-ctl"><button class="btn sm dr-start">Tantangan 1 menit</button><button class="dr-tap" disabled>+1</button><span class="dr-info">Skor: <b class="dr-score">0</b> · sisa <b class="dr-left">60</b> d</span></div></div>`;
}

function wireDrill(el) {
  const start = $('.dr-start', el), tap = $('.dr-tap', el), score = $('.dr-score', el), left = $('.dr-left', el);
  let iv = null, cnt = 0;
  start.addEventListener('click', () => {
    if (iv) return;
    cnt = 0; score.textContent = 0; let t = 60; left.textContent = t; tap.disabled = false; start.disabled = true;
    iv = setInterval(() => {
      t--; left.textContent = t;
      if (t <= 0) {
        clearInterval(iv); iv = null; tap.disabled = true; start.disabled = false;
        const msg = cnt >= 30 ? 'Luar biasa! 🚀' : cnt >= 20 ? 'Mantap! 👍' : cnt >= 10 ? 'Bagus, terus latihan! 💪' : 'Pelan-pelan dulu tidak apa-apa 😊';
        toast(`${el.dataset.a} ⇄ ${el.dataset.b}: ${cnt} kali pindah. ${msg}`);
        chime();
      }
    }, 1000);
  });
  tap.addEventListener('click', () => { cnt++; score.textContent = cnt; click(audio().currentTime, cnt % 2 === 0); });
  cleanup.push(() => clearInterval(iv));
}

function metroHtml(bpm) {
  return `<div class="metro" data-bpm="${bpm}"><div class="m-row"><b>🥁 Metronom</b><div class="beats"><i></i><i></i><i></i><i></i></div></div>
   <div class="pl-ctl"><button class="btn sm mt-go">▶ Mulai</button><label class="tempo"><input type="range" min="40" max="200" value="${bpm}"><output>${bpm}</output> BPM</label>
   <select class="mt-sig" aria-label="Birama"><option value="4">4/4</option><option value="3">3/4</option><option value="2">2/4</option></select></div></div>`;
}

function wireMetro(el) {
  const sch = new Scheduler();
  const go = $('.mt-go', el), r = $('input', el), o = $('output', el), sig = $('.mt-sig', el);
  const draw = (beats) => { $('.beats', el).innerHTML = Array.from({ length: beats }, () => '<i></i>').join(''); };
  sig.addEventListener('change', () => { draw(+sig.value); if (sch.running) { sch.stop(); startM(); } });
  r.addEventListener('input', () => { o.textContent = r.value; sch.setBpm(+r.value); });
  const startM = () => {
    go.textContent = '■ Stop';
    sch.start({ bpm: +r.value, beatsPerBar: +sig.value, subdiv: 1, onTick: ({ when, beat }) => {
      click(when, beat === 0);
      setTimeout(() => $$('.beats i', el).forEach((x, i) => x.classList.toggle('on', i === beat)), Math.max(0, (when - audio().currentTime) * 1000));
    } });
  };
  go.addEventListener('click', () => { if (sch.running) { sch.stop(); go.textContent = '▶ Mulai'; } else startM(); });
  cleanup.push(() => sch.stop());
}

function showChordPopup(sym, inst) {
  const m = modal(`${chordCard(sym, inst)}<div class="row-end"><button class="btn" data-close>Tutup</button></div>`);
  wirePlayButtons(m.el); wireKeyboard(m.el);
}

// ---------- Kuis ----------
function quizHtml(n, d) {
  if (!d.quiz?.length) return '';
  const ans = S.getQuiz(n);
  const locked = ans.length === d.quiz.length;
  const score = locked ? d.quiz.filter((q, i) => ans[i] === q.a).length : 0;
  return `<div class="quiz card" id="quiz"><h3>🧠 Kuis</h3>
    ${d.quiz.map((q, qi) => `<div class="qq"><p><b>${qi + 1}.</b> ${esc(q.q)}</p><div class="opts">${q.options.map((o, oi) => {
      let cls = '';
      if (locked) cls = oi === q.a ? 'right' : ans[qi] === oi ? 'wrong' : '';
      return `<label class="opt ${cls}"><input type="radio" name="q${qi}" value="${oi}" ${locked ? 'disabled' : ''} ${ans[qi] === oi ? 'checked' : ''}><span>${esc(o)}</span></label>`;
    }).join('')}</div></div>`).join('')}
    ${locked ? `<div class="notice ${score === d.quiz.length ? 'ok' : ''}">Nilai: ${score}/${d.quiz.length} ${score === d.quiz.length ? '🎉 Sempurna! Bonus poin menunggumu saat sesi selesai.' : '· Jawaban yang benar ditandai hijau.'}</div>` : `<button class="btn" id="quizCheck">Periksa jawaban</button><small class="muted">Jawaban hanya bisa dikirim sekali. Bonus ${S.RULES.QUIZ_BONUS} poin jika benar semua.</small>`}
  </div>`;
}

function wireQuiz(n, d, redraw) {
  $('#quizCheck')?.addEventListener('click', () => {
    const ans = d.quiz.map((_, qi) => { const x = $(`input[name=q${qi}]:checked`); return x ? +x.value : null; });
    if (ans.some(a => a === null)) { toast('Jawab semua pertanyaan dulu ya'); return; }
    if (S.dayStatus(n) !== 'open') { toast('Kuis bisa dikerjakan saat sesi berjalan'); return; }
    S.setQuiz(n, ans);
    const perfect = d.quiz.every((q, i) => ans[i] === q.a);
    if (perfect) { chime(); confetti(30); }
    const y = window.scrollY;
    redraw();
    window.scrollTo(0, y);
  });
}

// ---------- Selesai ----------
function completeHtml(n) {
  const c = S.canComplete(n);
  const secs = S.getSeconds(n);
  const left = Math.max(0, S.RULES.MIN_SESSION_SEC - secs);
  return `<div class="complete card" id="completeBox"><h3>Selesaikan sesi</h3>
    <ul class="req"><li class="${c.time ? 'ok' : ''}">${c.time ? '✅' : '⏳'} Latihan aktif minimal 60 menit ${c.time ? '' : `(sisa ${Math.ceil(left / 60)} menit)`}</li>
    <li class="${c.steps ? 'ok' : ''}">${c.steps ? '✅' : '⬜'} Semua langkah dicentang</li>
    <li class="${c.quiz ? 'ok' : ''}">${c.quiz ? '✅' : '⬜'} Kuis sudah dikerjakan</li></ul>
    <button class="btn big" id="completeBtn" ${c.ok ? '' : 'disabled'}>🏁 Selesai & ambil poin</button></div>`;
}

function finish(n) {
  const r = S.completeDay(n);
  if (!r) { toast('Syarat sesi belum lengkap'); return; }
  chime(); confetti();
  const total = r.results.reduce((a, x) => a + x.given, 0);
  const lines = r.results.map(x => `<li><span>${esc(x.label)}</span><b>+${x.given}</b></li>`).join('');
  modal(`<div class="center"><div class="hero-emoji">🏆</div><h3>Sesi hari ke-${n} selesai!</h3>
    <ul class="earn">${lines}</ul><div class="total">🪙 +${total} poin <small>(${S.rupiah(total)})</small></div>
    ${r.capped ? `<p class="notice">Batas ${S.RULES.MONTHLY_CAP} poin bulan ini sudah tercapai. Terus latihan, poin bulan depan menunggumu!</p>` : ''}
    ${r.newBadges.length ? `<div class="newbadges">${r.newBadges.map(b => `<div class="nbadge"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`).join('')}</div>` : ''}
    <p class="muted">Sesi berikutnya terbuka besok. Sampai jumpa! 👋</p>
    <button class="btn big" data-close>Kembali ke beranda</button></div>`, { onClose: () => { location.hash = '#/home'; } });
}

// ======================= CHORDS =======================
function chordsView() {
  let root = 0, type = '', inst = instPref() === 'both' ? 'both' : instPref();
  let keyMode = 'major';
  const draw = () => {
    const sym = NOTES_SHARP[root] + type;
    const t = CHORD_TYPES.find(x => x.id === type);
    const scale = keyMode === 'major' ? majorScale(root) : minorScale(root);
    const qual = keyMode === 'major' ? ['', 'm', 'm', '', '', 'm', 'dim'] : ['m', 'dim', '', 'm', 'm', '', ''];
    const roman = keyMode === 'major' ? ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'] : ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
    app.innerHTML = header('Kamus Chord', { right: '<a class="iconbtn" href="#/tools" aria-label="Metronom">⏱️</a>' }) + `<section class="chords">
      <div class="seg" id="ci">${[['guitar', '🎸 Gitar'], ['keys', '🎹 Keyboard'], ['both', 'Keduanya']].map(([v, l]) => `<button data-v="${v}" class="${inst === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="roots">${ROOT_LABELS.map((r, i) => `<button data-r="${i}" class="${i === root ? 'on' : ''}">${r}</button>`).join('')}</div>
      <div class="types">${CHORD_TYPES.map(x => `<button data-t="${x.id}" class="${x.id === type ? 'on' : ''}">${x.id ? NOTES_SHARP[root] + x.id : NOTES_SHARP[root]}<small>${x.name}</small></button>`).join('')}</div>
      <p class="tdesc">${esc(t.name)} — ${esc(t.desc)}</p>
      ${chordCard(sym, inst)}
      <div class="card">
        <div class="m-row"><b>Chord dalam kunci ${NOTES_SHARP[root]} ${keyMode === 'major' ? 'mayor' : 'minor'}</b>
        <div class="seg sm" id="km"><button data-k="major" class="${keyMode === 'major' ? 'on' : ''}">Mayor</button><button data-k="minor" class="${keyMode === 'minor' ? 'on' : ''}">Minor</button></div></div>
        <div class="diatonic">${scale.map((pc, i) => `<button data-sym="${NOTES_SHARP[pc] + qual[i]}"><small>${roman[i]}</small><b>${NOTES_SHARP[pc] + qual[i]}</b></button>`).join('')}</div>
        <small class="muted">Ketuk untuk membuka chord. Rumus ini berlaku untuk semua kunci.</small>
      </div>
      <p class="muted small center">${CHORD_TYPES.length} jenis × 12 nada dasar = ${CHORD_TYPES.length * 12} chord. Ketuk diagram/keyboard untuk mendengar.</p>
    </section>`;
    wirePlayButtons(app); wireKeyboard(app);
    $$('#ci button').forEach(b => b.addEventListener('click', () => { inst = b.dataset.v; draw(); }));
    $$('.roots button').forEach(b => b.addEventListener('click', () => { root = +b.dataset.r; draw(); }));
    $$('.types button').forEach(b => b.addEventListener('click', () => { type = b.dataset.t; draw(); }));
    $$('#km button').forEach(b => b.addEventListener('click', () => { keyMode = b.dataset.k; draw(); }));
    $$('.diatonic button').forEach(b => b.addEventListener('click', () => showChordPopup(b.dataset.sym, inst)));
  };
  draw();
}

// ======================= TOOLS =======================
function toolsView() {
  app.innerHTML = header('Metronom & Stem', { back: '#/chords' }) + `<section class="tools">
    ${metroHtml(80)}
    <div class="card"><b>🎸 Nada referensi stem gitar</b><p class="muted small">Petik senar gitarmu dan samakan dengan nada di bawah (senar 6 → 1).</p>
      <div class="tune">${[['6', 'E', 40], ['5', 'A', 45], ['4', 'D', 50], ['3', 'G', 55], ['2', 'B', 59], ['1', 'E', 64]].map(([s, nm, m]) => `<button data-m="${m}"><small>Senar ${s}</small><b>${nm}</b></button>`).join('')}</div></div>
    <div class="card"><b>🎹 Keyboard virtual</b><p class="muted small">Ketuk tuts untuk mendengar nadanya.</p>${keyboardSVG([], null, { from: 48, to: 72 })}</div>
  </section>`;
  $$('.metro').forEach(wireMetro);
  wireKeyboard(app);
  $$('.tune button').forEach(b => b.addEventListener('click', () => pluck(+b.dataset.m, 0, 0.5, 3)));
}

// ======================= SONGS =======================
function songsView() {
  let filter = 'all';
  const startDay = (i) => 7 + i * 3;
  const draw = () => {
    const list = SONGS.map((s, i) => ({ s, i })).filter(({ s }) => filter === 'all' || s.origin === filter);
    app.innerHTML = header('Lagu') + `<section class="songs">
      <div class="seg" id="sf">${[['all', 'Semua'], ['Indonesia', '🇮🇩 Indonesia'], ['Internasional', '🌍 Luar negeri']].map(([v, l]) => `<button data-v="${v}" class="${filter === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <h3 class="sh">Program 3 bulan · 30 lagu</h3>
      <div class="songlist">${list.map(({ s, i }) => {
        const days = [startDay(i), startDay(i) + 1, startDay(i) + 2];
        const done = days.filter(S.isCompleted).length;
        return `<a class="songitem" href="#/song/${s.id}"><span class="snum">${i + 1}</span><div><b>${esc(s.title)}</b><small>${esc(s.artist)}</small><span class="tags"><i>${s.origin === 'Indonesia' ? '🇮🇩' : '🌍'}</i><i>Kunci ${s.key}</i><i>${'★'.repeat(s.level)}${'☆'.repeat(4 - s.level)}</i></span></div>
        <span class="sprog">${done === 3 ? '✅' : `${done}/3`}</span></a>`;
      }).join('')}</div>
      <h3 class="sh">Lagu latihan dasar (domain publik, dengan lirik)</h3>
      <div class="songlist">${Object.entries(PD_SONGS).map(([id, p]) => `<a class="songitem" href="#/pd/${id}"><span class="snum">♪</span><div><b>${esc(p.title)}</b><small>${esc(p.credit)}</small><span class="tags"><i>Kunci ${p.key}</i><i>${p.time}</i></span></div></a>`).join('')}</div>
    </section>`;
    $$('#sf button').forEach(b => b.addEventListener('click', () => { filter = b.dataset.v; draw(); }));
  };
  draw();
}

function songView(id) {
  const s = SONG_BY_ID[id];
  if (!s) { location.hash = '#/songs'; return; }
  const inst = instPref();
  const idx = SONGS.indexOf(s);
  const chords = songChords(s);
  const artist = s.artist.split(' (')[0];
  app.innerHTML = header(esc(s.title), { back: '#/songs' }) + `<section class="song">
    <div class="card songhead"><div class="big-emoji">${s.origin === 'Indonesia' ? '🇮🇩' : '🌍'}</div><div><h2>${esc(s.title)}</h2><p class="muted">${esc(s.artist)}</p>
      <div class="facts"><span>🎼 Kunci <b>${s.key}</b></span><span>📏 <b>${s.time}</b></span><span>⏱️ <b>${s.bpm}</b> BPM</span><span>🎚️ Capo <b>${s.capo || '–'}</b></span><span>Lagu ke-${idx + 1} · hari ${7 + idx * 3}–${9 + idx * 3}</span></div></div></div>
    ${strumViz(s.strum, chords[0])}
    <div class="card"><b>🎹 Pola keyboard</b><p>${esc(KEYS_PATTERNS[s.keys])}</p></div>
    ${s.sections.map((sec, k) => playerFor(`sp-${k}`, parseBars(sec.chords), s.bpm, s.time, STRUMS[s.strum].slots, inst, sec.name)).join('')}
    <h3 class="sh">Chord di lagu ini</h3>
    <div class="chordgrid">${chords.map(c => chordCard(c, inst, { compact: true })).join('')}</div>
    <div class="card"><b>💡 Tips</b><ul>${s.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div class="card"><b>📚 Sumber chord & lirik</b><p class="muted small">Chord di atas adalah versi yang disederhanakan untuk belajar. Lirik lagu dilindungi hak cipta; buka lewat sumber berikut.</p>
      <div class="links">${s.sources.map(x => `<a class="btn ghost sm" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)} ↗</a>`).join('')}
      <a class="btn ghost sm" href="${youtubeSearchUrl(`tutorial gitar ${s.title} ${artist}`)}" target="_blank" rel="noopener">▶ Tutorial gitar (YouTube)</a>
      <a class="btn ghost sm" href="${youtubeSearchUrl(`tutorial piano keyboard ${s.title} ${artist}`)}" target="_blank" rel="noopener">▶ Tutorial keyboard (YouTube)</a></div></div>
  </section>`;
  wirePlayButtons(app); wireKeyboard(app);
  $$('.player').forEach(el => wirePlayerEl(el, JSON.parse(el.dataset.bars)));
  $$('.strumviz').forEach(wireStrum);
}

function pdView(id) {
  const p = PD_SONGS[id];
  if (!p) { location.hash = '#/songs'; return; }
  const inst = instPref();
  const chords = [...new Set(p.progression.split(/[\s|]+/).filter(Boolean))];
  app.innerHTML = header(esc(p.title), { back: '#/songs' }) + `<section class="song">
    <div class="card"><h2>${esc(p.title)}</h2><p class="muted small">${esc(p.credit)}</p><div class="facts"><span>🎼 Kunci <b>${p.key}</b></span><span>📏 <b>${p.time}</b></span><span>⏱️ <b>${p.bpm}</b> BPM</span></div></div>
    <div class="card pdsong">${lyricSheet(p.lines)}</div>
    ${playerFor('pd-pl', parseBars(p.progression), p.bpm, p.time, STRUMS[p.strum].slots, inst, 'Iringan')}
    ${strumViz(p.strum, chords[0])}
    <div class="chordgrid">${chords.map(c => chordCard(c, inst, { compact: true })).join('')}</div>
  </section>`;
  wirePlayButtons(app); wireKeyboard(app);
  $$('.player').forEach(el => wirePlayerEl(el, JSON.parse(el.dataset.bars)));
  $$('.strumviz').forEach(wireStrum);
  $$('.lyrics .chordtap').forEach(b => b.addEventListener('click', () => showChordPopup(b.dataset.chord, inst)));
}

// ======================= REWARDS =======================
function rewardsView() {
  const st = S.getState();
  const bal = S.balance();
  const month = S.earnedInMonth();
  const statusTxt = { pending: '⏳ Menunggu persetujuan', approved: '✅ Disetujui & dibayar', rejected: '❌ Ditolak' };
  app.innerHTML = header('Poin & Hadiah', { right: '<a class="iconbtn" href="#/parent" aria-label="Menu orang tua">👪</a>' }) + `<section class="rewards">
    <div class="wallet">
      <div class="coin">🪙</div><div><small>Saldo poin</small><h2>${bal}</h2><b>${S.rupiah(bal)}</b></div>
    </div>
    <div class="card">
      <div class="m-row"><b>Bulan ini</b><span>${month} / ${S.RULES.MONTHLY_CAP} poin</span></div>
      <div class="bar-track"><i style="width:${Math.min(100, month / S.RULES.MONTHLY_CAP * 100)}%"></i></div>
      <small class="muted">Maksimal ${S.rupiah(S.RULES.MONTHLY_CAP)} per bulan. Sisa kuota: ${Math.max(0, S.RULES.MONTHLY_CAP - month)} poin.</small>
    </div>
    <button class="btn big" id="claimBtn" ${bal < S.RULES.MIN_CLAIM ? 'disabled' : ''}>💸 Klaim ke orang tua</button>
    ${bal < S.RULES.MIN_CLAIM ? `<p class="muted small center">Klaim minimal ${S.RULES.MIN_CLAIM} poin (${S.rupiah(S.RULES.MIN_CLAIM)}).</p>` : ''}
    <div class="card"><b>Cara mendapat poin</b><ul class="rules">
      <li>Sesi selesai (≥ 60 menit + semua langkah): <b>+${S.RULES.SESSION_POINTS}</b></li>
      <li>Kuis benar semua: <b>+${S.RULES.QUIZ_BONUS}</b></li>
      <li>Setiap 7 hari beruntun: <b>+${S.RULES.STREAK_BONUS}</b></li>
      <li>1 poin = Rp${S.RULES.RUPIAH_PER_POINT} · 1.000 poin = Rp100.000</li></ul></div>
    <h3 class="sh">Riwayat klaim</h3>
    ${st.claims.length ? `<div class="list">${st.claims.slice().reverse().map(c => `<div class="li"><div><b>${c.points} poin · ${S.rupiah(c.points)}</b><small>${new Date(c.ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}${c.parentNote ? ' · ' + esc(c.parentNote) : ''}</small></div><span class="st ${c.status}">${statusTxt[c.status]}</span></div>`).join('')}</div>` : '<p class="muted small">Belum ada klaim.</p>'}
    <h3 class="sh">Lencana</h3>
    <div class="badgegrid">${S.BADGES.map(b => `<div class="bcard ${st.badges[b.id] ? 'got' : ''}"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`).join('')}</div>
    <h3 class="sh">Poin terbaru</h3>
    ${st.ledger.length ? `<div class="list">${st.ledger.slice(-15).reverse().map(e => `<div class="li"><div><b>${esc(e.reason)}</b><small>${new Date(e.ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</small></div><span class="plus">+${e.amount}</span></div>`).join('')}</div>` : '<p class="muted small">Selesaikan sesi pertamamu untuk mendapat poin!</p>'}
  </section>`;
  $('#claimBtn')?.addEventListener('click', () => {
    const max = S.balance();
    const m = modal(`<h3>Klaim poin</h3><p class="muted">Pilih jumlah poin yang ingin ditukar. Orang tua akan menyetujuinya di Menu Orang Tua.</p>
      <div class="claimamt"><b id="cav">${max}</b> poin = <b id="car">${S.rupiah(max)}</b></div>
      <input type="range" id="cr" min="${S.RULES.MIN_CLAIM}" max="${max}" step="1" value="${max}">
      <label class="field"><span>Pesan untuk orang tua (opsional)</span><input id="cn" maxlength="60" placeholder="Misal: untuk beli senar baru 🎸"></label>
      <div class="row-end"><button class="btn ghost" data-close>Batal</button><button class="btn" id="cgo">Kirim klaim</button></div>`);
    const r = $('#cr', m.el);
    r.addEventListener('input', () => { $('#cav', m.el).textContent = r.value; $('#car', m.el).textContent = S.rupiah(+r.value); });
    $('#cgo', m.el).addEventListener('click', () => {
      const c = S.requestClaim(+r.value, $('#cn', m.el).value.trim());
      m.close();
      if (c) { toast('Klaim terkirim! Minta orang tuamu membuka Menu Orang Tua 👪'); render(); }
    });
  });
}

// ======================= PARENT =======================
function pinPad(title, sub, onDone) {
  let pin = '';
  app.innerHTML = header('Menu Orang Tua', { back: '#/rewards' }) + `<section class="pin">
    <div class="hero-emoji">👪</div><h2>${esc(title)}</h2><p class="muted">${esc(sub)}</p>
    <div class="pindots">${'<i></i>'.repeat(6)}</div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div></section>`;
  const dots = () => $$('.pindots i').forEach((d, i) => d.classList.toggle('on', i < pin.length));
  $$('.pad button').forEach(b => b.addEventListener('click', async () => {
    const k = b.dataset.k;
    if (k === '⌫') pin = pin.slice(0, -1);
    else if (k === 'OK') { if (pin.length < 4) { toast('PIN minimal 4 angka'); return; } const p = pin; pin = ''; dots(); await onDone(p); return; }
    else if (pin.length < 6) pin += k;
    dots();
  }));
}

function parentView() {
  if (!S.hasPin()) {
    pinPad('Buat PIN orang tua', 'PIN 4–6 angka. Simpan baik-baik dan jangan beri tahu anak.', async (p1) => {
      pinPad('Ulangi PIN', 'Masukkan PIN yang sama sekali lagi.', async (p2) => {
        if (p1 !== p2) { toast('PIN tidak sama, coba lagi'); parentView(); return; }
        await S.setPin(p1); parentUnlocked = true; toast('PIN tersimpan ✅'); parentDash();
      });
    });
    return;
  }
  if (parentUnlocked) { parentDash(); return; }
  let tries = 0;
  pinPad('Masukkan PIN', 'Khusus orang tua / guru.', async (p) => {
    if (await S.checkPin(p)) { parentUnlocked = true; parentDash(); }
    else { tries++; toast(tries >= 3 ? 'PIN salah. Tunggu sebentar…' : 'PIN salah'); if (tries >= 3) { $$('.pad button').forEach(b => (b.disabled = true)); setTimeout(() => $$('.pad button').forEach(b => (b.disabled = false)), 30000); } }
  });
}

function parentDash() {
  const st = S.getState();
  const pend = S.pendingClaims();
  const hours = (S.totalSeconds() / 3600).toFixed(1);
  const recent = Object.entries(st.progress.completed).sort((a, b) => +b[0] - +a[0]).slice(0, 7);
  app.innerHTML = header('Menu Orang Tua', { back: '#/home', right: '<button class="iconbtn" id="lock" aria-label="Kunci">🔒</button>' }) + `<section class="parent">
    <div class="stats">
      <div class="stat"><b>${S.completedCount()}/${TOTAL_DAYS}</b><small>hari selesai</small></div>
      <div class="stat"><b>${hours} jam</b><small>total latihan</small></div>
      <div class="stat"><b>🔥 ${st.streak.count}</b><small>terbaik ${st.streak.best}</small></div>
    </div>
    <div class="card"><div class="m-row"><b>Poin bulan ini</b><span>${S.earnedInMonth()} / ${S.RULES.MONTHLY_CAP}</span></div>
      <div class="bar-track"><i style="width:${Math.min(100, S.earnedInMonth() / S.RULES.MONTHLY_CAP * 100)}%"></i></div>
      <small class="muted">Saldo belum diklaim: ${S.balance()} poin (${S.rupiah(S.balance())}) · Sudah dibayar total: ${S.rupiah(S.paidPoints())}</small></div>
    <h3 class="sh">Klaim menunggu persetujuan</h3>
    ${pend.length ? pend.map(c => `<div class="card claim"><div><b>${c.points} poin = ${S.rupiah(c.points)}</b><small>${new Date(c.ts).toLocaleString('id-ID')}</small>${c.note ? `<p>💬 “${esc(c.note)}”</p>` : ''}</div>
      <div class="row-end"><button class="btn ghost" data-rej="${c.id}">Tolak</button><button class="btn" data-ok="${c.id}">Setujui & sudah dibayar</button></div></div>`).join('') : '<p class="muted small">Tidak ada klaim baru.</p>'}
    <h3 class="sh">Sesi terakhir</h3>
    ${recent.length ? `<div class="list">${recent.map(([n, c]) => `<div class="li"><div><b>Hari ${n}: ${esc(dayInfo(+n).title)}</b><small>${c.date} · ${Math.round(c.seconds / 60)} menit aktif</small></div><span class="plus">+${c.points}</span></div>`).join('')}</div>` : '<p class="muted small">Belum ada sesi selesai.</p>'}
    <h3 class="sh">Pengaturan</h3>
    <div class="card">
      <label class="toggle"><input type="checkbox" id="multi" ${st.parent.allowMulti ? 'checked' : ''}><span></span><div><b>Izinkan lebih dari 1 sesi per hari</b><small class="muted">Default mati: 1 sesi baru terbuka per hari agar belajar teratur. Batas poin bulanan tetap berlaku.</small></div></label>
    </div>
    <div class="card"><b>Aturan hadiah</b><ul class="rules"><li>Sesi selesai = ${S.RULES.SESSION_POINTS} poin; kuis sempurna +${S.RULES.QUIZ_BONUS}; 7 hari beruntun +${S.RULES.STREAK_BONUS}.</li><li>Maksimal ${S.RULES.MONTHLY_CAP} poin per bulan kalender = ${S.rupiah(S.RULES.MONTHLY_CAP)}.</li><li>Waktu sesi hanya dihitung saat aplikasi terbuka di layar sesi, dengan cek kehadiran tiap 15 menit.</li><li>Pembayaran dilakukan langsung oleh orang tua; aplikasi hanya mencatat.</li></ul></div>
    <div class="row-wrap"><button class="btn ghost" id="chgpin">Ganti PIN</button><button class="btn danger" id="reset">Hapus semua data</button></div>
  </section>`;
  $('#lock').addEventListener('click', () => { parentUnlocked = false; location.hash = '#/home'; });
  $('#multi').addEventListener('change', e => { S.setAllowMulti(e.target.checked); toast('Tersimpan'); });
  $$('[data-ok]').forEach(b => b.addEventListener('click', () => {
    const m = modal(`<h3>Setujui klaim?</h3><p>Pastikan Anda sudah/akan memberikan uangnya kepada anak.</p><label class="field"><span>Catatan (opsional)</span><input id="pnote" maxlength="60" placeholder="Misal: ditransfer ke tabungan"></label><div class="row-end"><button class="btn ghost" data-close>Batal</button><button class="btn" id="yes">Setujui</button></div>`);
    $('#yes', m.el).addEventListener('click', () => { const r = S.decideClaim(b.dataset.ok, true, $('#pnote', m.el).value.trim()); m.close(); chime(); toast('Klaim disetujui ✅'); if (r?.newBadges?.length) confetti(30); parentDash(); });
  }));
  $$('[data-rej]').forEach(b => b.addEventListener('click', () => {
    const m = modal(`<h3>Tolak klaim?</h3><p>Poin akan dikembalikan ke saldo anak.</p><label class="field"><span>Alasan (opsional)</span><input id="pnote" maxlength="60"></label><div class="row-end"><button class="btn ghost" data-close>Batal</button><button class="btn danger" id="yes">Tolak</button></div>`);
    $('#yes', m.el).addEventListener('click', () => { S.decideClaim(b.dataset.rej, false, $('#pnote', m.el).value.trim()); m.close(); toast('Klaim ditolak'); parentDash(); });
  }));
  $('#chgpin').addEventListener('click', () => {
    pinPad('PIN baru', 'Masukkan PIN baru (4–6 angka).', async (p1) => {
      pinPad('Ulangi PIN baru', '', async (p2) => {
        if (p1 !== p2) { toast('PIN tidak sama'); parentDash(); return; }
        await S.setPin(p1); toast('PIN diganti ✅'); parentDash();
      });
    });
  });
  $('#reset').addEventListener('click', () => {
    const m = modal(`<h3>Hapus semua data?</h3><p>Progres, poin, klaim, dan PIN akan dihapus dari perangkat ini dan tidak bisa dikembalikan. Ketik <b>HAPUS</b> untuk konfirmasi.</p><label class="field"><input id="cf" autocomplete="off"></label><div class="row-end"><button class="btn ghost" data-close>Batal</button><button class="btn danger" id="yes">Hapus</button></div>`);
    $('#yes', m.el).addEventListener('click', () => { if ($('#cf', m.el).value.trim().toUpperCase() !== 'HAPUS') { toast('Ketik HAPUS untuk konfirmasi'); return; } S.resetAll(); parentUnlocked = false; m.close(); location.hash = '#/welcome'; });
  });
}

// ======================= BOOT =======================
function boot() {
  // Tombol kembali Android (Capacitor)
  const App = window.Capacitor?.Plugins?.App;
  if (App) {
    App.addListener('backButton', () => {
      if ($('.modal-bg')) { $('.modal-bg').click(); return; }
      const h = location.hash;
      if (!h || h === '#/home' || h === '#/welcome') App.exitApp(); else history.back();
    });
  }
  document.addEventListener('pointerdown', () => audio(), { once: true });
  render();
}
boot();
