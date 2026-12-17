// Penyimpanan lokal + aturan poin, streak, lencana, dan klaim ke orang tua.
import { TOTAL_DAYS, dayInfo } from './data/curriculum.js';

const KEY = 'nadaku.v1';

export const RULES = {
  SESSION_POINTS: 25,      // poin tiap sesi selesai (≥ 60 menit + semua langkah dicentang)
  QUIZ_BONUS: 5,           // bonus kuis benar semua
  STREAK_BONUS: 25,        // bonus setiap kelipatan 7 hari beruntun
  MONTHLY_CAP: 1000,       // batas poin per bulan kalender
  RUPIAH_PER_POINT: 100,   // 1.000 poin = Rp100.000
  MIN_CLAIM: 100,          // klaim minimal 100 poin (Rp10.000)
  MIN_SESSION_SEC: 60 * 60,
};

export const LEVELS = [
  { at: 0, name: 'Pemula', icon: '🌱' },
  { at: 3, name: 'Pemetik Muda', icon: '🎵' },
  { at: 6, name: 'Penjelajah Chord', icon: '🧭' },
  { at: 15, name: 'Pengiring Lagu', icon: '🎤' },
  { at: 30, name: 'Musisi Kamar', icon: '🎹' },
  { at: 60, name: 'Bintang Panggung', icon: '🌟' },
  { at: 96, name: 'Maestro', icon: '👑' },
];

export const BADGES = [
  { id: 'first', icon: '🎉', name: 'Langkah Pertama', desc: 'Menyelesaikan sesi pertama' },
  { id: 'mayor', icon: '☀️', name: 'Jagoan Mayor', desc: 'Lulus 3 hari kunci mayor' },
  { id: 'minor', icon: '🌙', name: 'Jagoan Minor', desc: 'Lulus 3 hari kunci minor' },
  { id: 'streak3', icon: '🔥', name: 'Api Kecil', desc: '3 hari latihan beruntun' },
  { id: 'streak7', icon: '🔥', name: 'Api Semangat', desc: '7 hari latihan beruntun' },
  { id: 'streak30', icon: '☄️', name: 'Tak Terhentikan', desc: '30 hari latihan beruntun' },
  { id: 'song1', icon: '🎶', name: 'Lagu Pertama', desc: 'Menamatkan 1 lagu' },
  { id: 'song5', icon: '💿', name: 'Mini Album', desc: 'Menamatkan 5 lagu' },
  { id: 'song10', icon: '📀', name: 'Album Penuh', desc: 'Menamatkan 10 lagu' },
  { id: 'song30', icon: '🏆', name: 'Konser Tunggal', desc: 'Menamatkan 30 lagu' },
  { id: 'quiz5', icon: '🧠', name: 'Otak Musik', desc: '5 kuis dengan nilai sempurna' },
  { id: 'hours10', icon: '⏱️', name: '10 Jam Terbang', desc: 'Total latihan 10 jam' },
  { id: 'paid', icon: '💰', name: 'Honor Pertama', desc: 'Klaim poin pertama disetujui' },
];

function today(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function monthOf(dateStr) { return dateStr.slice(0, 7); }
function yesterday() { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); }
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

function fresh() {
  return {
    v: 1,
    profile: null,
    progress: { completed: {}, steps: {}, seconds: {}, quiz: {} },
    ledger: [],
    claims: [],
    streak: { count: 0, last: null, best: 0 },
    badges: {},
    parent: { pinHash: null, salt: null, allowMulti: false },
    settings: { sound: true, instrumentView: null },
    perfectQuizzes: 0,
  };
}

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return Object.assign(fresh(), JSON.parse(raw));
  } catch (e) { /* data rusak → mulai baru */ }
  return fresh();
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* penuh */ }
  listeners.forEach(fn => fn(state));
}

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function getState() { return state; }
export function resetAll() { state = fresh(); save(); }
export function todayStr() { return today(); }

// ---------- Profil ----------
export function setProfile(p) { state.profile = { ...p, createdAt: state.profile?.createdAt || Date.now() }; save(); }

// ---------- Progres ----------
export function isCompleted(n) { return !!state.progress.completed[n]; }
export function completedCount() { return Object.keys(state.progress.completed).length; }

export function nextDay() {
  for (let n = 1; n <= TOTAL_DAYS; n++) if (!isCompleted(n)) return n;
  return null;
}

export function lastCompletionDate() {
  const dates = Object.values(state.progress.completed).map(c => c.date).sort();
  return dates[dates.length - 1] || null;
}

// Status buka-kunci: satu sesi baru per hari kalender (kecuali orang tua mengizinkan).
export function dayStatus(n) {
  if (isCompleted(n)) return 'done';
  const nd = nextDay();
  if (n !== nd) return 'locked';
  if (n > 1 && !state.parent.allowMulti && lastCompletionDate() === today()) return 'tomorrow';
  return 'open';
}

export function getSteps(n) {
  const d = dayInfo(n);
  const arr = state.progress.steps[n] || [];
  return d.steps.map((_, i) => !!arr[i]);
}
export function setStep(n, i, v) {
  const d = dayInfo(n);
  const arr = getSteps(n);
  arr[i] = v;
  state.progress.steps[n] = arr.slice(0, d.steps.length);
  save();
}
export function getSeconds(n) { return state.progress.seconds[n] || 0; }
export function addSeconds(n, s) { state.progress.seconds[n] = getSeconds(n) + s; save(); }

export function setQuiz(n, answers) { state.progress.quiz[n] = answers; save(); }
export function getQuiz(n) { return state.progress.quiz[n] || []; }

export function totalSeconds() { return Object.values(state.progress.seconds).reduce((a, b) => a + b, 0); }

// ---------- Poin ----------
export function earnedInMonth(month = monthOf(today())) {
  return state.ledger.filter(e => e.month === month).reduce((a, e) => a + e.amount, 0);
}
export function totalEarned() { return state.ledger.reduce((a, e) => a + e.amount, 0); }
export function claimedPoints() { return state.claims.filter(c => c.status !== 'rejected').reduce((a, c) => a + c.points, 0); }
export function paidPoints() { return state.claims.filter(c => c.status === 'approved').reduce((a, c) => a + c.points, 0); }
export function balance() { return totalEarned() - claimedPoints(); }
export function rupiah(points) { return 'Rp' + (points * RULES.RUPIAH_PER_POINT).toLocaleString('id-ID'); }

function award(amount, reason, day) {
  const month = monthOf(today());
  const room = Math.max(0, RULES.MONTHLY_CAP - earnedInMonth(month));
  const given = Math.min(amount, room);
  if (given > 0) state.ledger.push({ id: uid(), ts: Date.now(), month, amount: given, reason, day });
  return { asked: amount, given };
}

// Dipanggil saat siswa menekan "Selesaikan sesi".
export function canComplete(n) {
  const steps = getSteps(n);
  const secs = getSeconds(n);
  const d = dayInfo(n);
  const quizDone = !d.quiz?.length || getQuiz(n).length === d.quiz.length;
  return { steps: steps.every(Boolean), time: secs >= RULES.MIN_SESSION_SEC, quiz: quizDone, ok: steps.every(Boolean) && secs >= RULES.MIN_SESSION_SEC && quizDone && dayStatus(n) === 'open' };
}

export function completeDay(n) {
  const check = canComplete(n);
  if (!check.ok) return null;
  const d = dayInfo(n);
  const date = today();
  const results = [];
  results.push({ label: 'Sesi selesai', ...award(RULES.SESSION_POINTS, `Sesi hari ke-${n}`, n) });
  const answers = getQuiz(n);
  const perfect = d.quiz?.length && d.quiz.every((q, i) => answers[i] === q.a);
  if (perfect) {
    results.push({ label: 'Kuis sempurna', ...award(RULES.QUIZ_BONUS, `Kuis sempurna hari ke-${n}`, n) });
    state.perfectQuizzes = (state.perfectQuizzes || 0) + 1;
  }
  // streak
  const s = state.streak;
  if (s.last === date) { /* sudah dihitung */ } else if (s.last === yesterday()) s.count += 1; else s.count = 1;
  s.last = date;
  s.best = Math.max(s.best, s.count);
  if (s.count > 0 && s.count % 7 === 0) results.push({ label: `Bonus ${s.count} hari beruntun`, ...award(RULES.STREAK_BONUS, `Streak ${s.count} hari`, n) });

  state.progress.completed[n] = { date, seconds: getSeconds(n), points: results.reduce((a, r) => a + r.given, 0) };
  const newBadges = checkBadges();
  save();
  return { results, newBadges, capped: results.some(r => r.given < r.asked) };
}

function grant(id) {
  if (state.badges[id]) return false;
  state.badges[id] = today();
  return true;
}

function checkBadges() {
  const got = [];
  const c = completedCount();
  const songsDone = Object.keys(state.progress.completed).map(Number).filter(n => dayInfo(n)?.part === 3).length;
  const rules = [
    ['first', c >= 1], ['mayor', isCompleted(3)], ['minor', isCompleted(6)],
    ['streak3', state.streak.count >= 3], ['streak7', state.streak.count >= 7], ['streak30', state.streak.count >= 30],
    ['song1', songsDone >= 1], ['song5', songsDone >= 5], ['song10', songsDone >= 10], ['song30', songsDone >= 30],
    ['quiz5', (state.perfectQuizzes || 0) >= 5], ['hours10', totalSeconds() >= 36000],
    ['paid', state.claims.some(x => x.status === 'approved')],
  ];
  for (const [id, ok] of rules) if (ok && grant(id)) got.push(BADGES.find(b => b.id === id));
  return got;
}

export function level() {
  const c = completedCount();
  let cur = LEVELS[0], nxt = null;
  for (let i = 0; i < LEVELS.length; i++) if (c >= LEVELS[i].at) { cur = LEVELS[i]; nxt = LEVELS[i + 1] || null; }
  return { ...cur, next: nxt, done: c };
}

// ---------- Klaim ----------
export function requestClaim(points, note = '') {
  points = Math.floor(points);
  if (points < RULES.MIN_CLAIM || points > balance()) return null;
  const c = { id: uid(), ts: Date.now(), points, rupiah: points * RULES.RUPIAH_PER_POINT, status: 'pending', note };
  state.claims.push(c);
  save();
  return c;
}

export function decideClaim(id, approve, parentNote = '') {
  const c = state.claims.find(x => x.id === id);
  if (!c || c.status !== 'pending') return null;
  c.status = approve ? 'approved' : 'rejected';
  c.decidedAt = Date.now();
  c.parentNote = parentNote;
  const nb = checkBadges();
  save();
  return { claim: c, newBadges: nb };
}

export function pendingClaims() { return state.claims.filter(c => c.status === 'pending'); }

// ---------- PIN orang tua ----------
async function sha256(text) {
  if (window.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; for (let i = 0; i < text.length; i++) h = (h * 33) ^ text.charCodeAt(i);
  return 'f' + (h >>> 0).toString(16);
}

export function hasPin() { return !!state.parent.pinHash; }
export async function setPin(pin) {
  const salt = uid();
  state.parent.salt = salt;
  state.parent.pinHash = await sha256(salt + pin);
  save();
}
export async function checkPin(pin) {
  if (!state.parent.pinHash) return false;
  return (await sha256(state.parent.salt + pin)) === state.parent.pinHash;
}
export function setAllowMulti(v) { state.parent.allowMulti = !!v; save(); }
export function setSetting(k, v) { state.settings[k] = v; save(); }

export function monthsSummary() {
  const map = {};
  for (const e of state.ledger) map[e.month] = (map[e.month] || 0) + e.amount;
  return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
}
