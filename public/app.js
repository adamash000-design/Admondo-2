// ארקייד – AI games & simulations platform (vanilla JS, no build step)

// ---------------------------------------------------------------- icons
const P = {
  back: "M9 6l6 6-6 6",
  more: "",
  rocket:
    "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",
  plus: "M12 5v14M5 12h14",
  up: "M12 19V5M5 12l7-7 7 7",
  chevUp: "M6 15l6-6 6 6",
  heart: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
  play: "M7 4.5v15l12.5-7.5z",
  remix: "M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5",
  share: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13",
  next: "M15 18l-6-6 6-6",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  edit: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z",
  trash: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  history: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2",
  refresh: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5",
  dice: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01",
  hex: "M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z",
};
function icon(name, extra = "") {
  if (name === "more")
    return `<svg viewBox="0 0 24 24" fill="currentColor" ${extra}><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>`;
  const sw = name === "hex" ? 3.2 : 2;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}><path d="${P[name]}"/></svg>`;
}
const LOGO = `<svg class="mark" viewBox="0 0 100 100" aria-hidden="true">
  <g fill="#232323">
    <path class="petal" d="M30 8h40c3 0 4.5 2.8 3 5.4L64 30H36l-9-16.6C25.5 10.8 27 8 30 8z"/>
    <path class="petal" d="M30 92h40c3 0 4.5-2.8 3-5.4L64 70H36l-9 16.6C25.5 89.2 27 92 30 92z"/>
    <path class="petal" d="M8 36v28c0 2.2 1.8 4 4 4h18V32H12c-2.2 0-4 1.8-4 4z"/>
    <path class="petal" d="M92 36v28c0 2.2-1.8 4-4 4H70V32h18c2.2 0 4 1.8 4 4z"/>
    <rect x="29" y="29" width="42" height="42" rx="4"/>
  </g>
  <rect class="core" x="40" y="40" width="20" height="20" rx="4" fill="#fff"/>
</svg>`;

// ---------------------------------------------------------------- helpers
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const yesterdayKey = () => dayKey(new Date(Date.now() - 864e5));
const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "K" : String(n || 0));
function ago(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return "עכשיו";
  if (m < 60) return `לפני ${m} דק׳`;
  const h = Math.floor(m / 60);
  if (h < 24) return `לפני ${h} שע׳`;
  const d = Math.floor(h / 24);
  return d === 1 ? "אתמול" : `לפני ${d} ימים`;
}

// ---------------------------------------------------------------- local state
const KEY = "arcade:v1";
const AVATARS = ["🙂", "😎", "🤖", "👾", "🦊", "🐼", "🐸", "🦄", "🐙", "🐯", "🧙", "🚀"];
function freshState() {
  return {
    user: {
      id: uid() + uid(),
      name: "",
      avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
      onboarded: false,
      xp: 0,
      streak: 0,
      lastDay: null,
      days: [],
      challengeDay: null,
      playsToday: { day: null, n: 0 },
      liked: [],
      stats: { created: 0, edits: 0, published: 0, plays: 0, likes: 0, remixes: 0, challenges: 0 },
      badges: {},
    },
    drafts: {},
  };
}
let S;
try {
  S = JSON.parse(localStorage.getItem(KEY)) || freshState();
} catch {
  S = freshState();
}
S.user = { ...freshState().user, ...S.user, stats: { ...freshState().user.stats, ...(S.user?.stats || {}) } };
S.drafts ||= {};
let saveTimer;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch {
      // storage full: drop old version history and retry once
      for (const d of Object.values(S.drafts)) d.versions = d.versions.slice(-3);
      try {
        localStorage.setItem(KEY, JSON.stringify(S));
      } catch {}
    }
  }, 150);
}

// ---------------------------------------------------------------- progression
const RANKS = [
  [1, "ניצוץ", "✨"],
  [3, "פיקסל", "👾"],
  [5, "מנוע", "⚙️"],
  [8, "כוכב", "🌟"],
  [12, "גלקסיה", "🌌"],
  [18, "אגדה", "👑"],
];
const need = (lvl) => 60 + (lvl - 1) * 45;
function levelInfo(xp = S.user.xp) {
  let lvl = 1,
    rest = xp;
  while (rest >= need(lvl)) rest -= need(lvl++);
  const rank = [...RANKS].reverse().find((r) => lvl >= r[0]);
  return { lvl, into: rest, need: need(lvl), pct: rest / need(lvl), rank: rank[1], rankIcon: rank[2] };
}

const BADGES = [
  { id: "first", ic: "🎨", name: "יצירה ראשונה", desc: "צרו משחק ראשון", target: 1, get: (u) => u.stats.created },
  { id: "live", ic: "🚀", name: "עלה לאוויר", desc: "פרסמו לגלריה", target: 1, get: (u) => u.stats.published },
  { id: "polish", ic: "💎", name: "ליטוש", desc: "10 שינויים ביצירות", target: 10, get: (u) => u.stats.edits },
  { id: "gamer", ic: "🕹️", name: "גיימינג", desc: "שחקו 20 משחקים", target: 20, get: (u) => u.stats.plays },
  { id: "heart", ic: "❤️", name: "לב גדול", desc: "תנו 10 לייקים", target: 10, get: (u) => u.stats.likes },
  { id: "remix", ic: "🔀", name: "רמיקס", desc: "עשו רמיקס ליצירה", target: 1, get: (u) => u.stats.remixes },
  { id: "daily", ic: "🎯", name: "אתגר יומי", desc: "השלימו אתגר יומי", target: 1, get: (u) => u.stats.challenges },
  { id: "streak3", ic: "🔥", name: "רצף 3", desc: "3 ימים ברצף", target: 3, get: (u) => u.streak },
  { id: "streak7", ic: "☄️", name: "שבוע בוער", desc: "7 ימים ברצף", target: 7, get: (u) => u.streak },
  { id: "studio", ic: "🏛️", name: "סטודיו", desc: "פרסמו 5 יצירות", target: 5, get: (u) => u.stats.published },
  { id: "series", ic: "🧩", name: "סדרה", desc: "צרו 10 יצירות", target: 10, get: (u) => u.stats.created },
  { id: "lvl5", ic: "⭐", name: "רמה 5", desc: "הגיעו לרמה 5", target: 5, get: () => levelInfo().lvl },
];

function addXP(n, reason) {
  const before = levelInfo().lvl;
  S.user.xp += n;
  save();
  toast(`\u2066+${n} XP\u2069${reason ? " · " + reason : ""}`, "xp");
  const after = levelInfo();
  if (after.lvl > before) {
    setTimeout(() => {
      confetti();
      dialog({
        html: `<div style="font-size:64px">${after.rankIcon}</div><h3>עליתם לרמה ${after.lvl}!</h3><p>הדרגה שלכם: <b>${after.rank}</b>. המשיכו ליצור כדי לפתוח את הבאה.</p>`,
        actions: [{ label: "יאללה!", primary: true }],
      });
    }, 700);
  }
  checkBadges();
  refreshHeader();
}

function bump(stat, by = 1) {
  S.user.stats[stat] = (S.user.stats[stat] || 0) + by;
  save();
  checkBadges();
}

function checkBadges() {
  for (const b of BADGES) {
    if (S.user.badges[b.id]) continue;
    if (b.get(S.user) >= b.target) {
      S.user.badges[b.id] = Date.now();
      save();
      setTimeout(() => toast(`${b.ic} הישג חדש: ${b.name}`), 900);
    }
  }
}

// Daily streak: counted on the first meaningful action of each day.
function checkIn() {
  const today = dayKey();
  const u = S.user;
  if (u.lastDay === today) return;
  u.streak = u.lastDay === yesterdayKey() ? u.streak + 1 : 1;
  u.lastDay = today;
  u.days = [...(u.days || []), today].slice(-30);
  save();
  const bonus = 10 * Math.min(u.streak, 7);
  setTimeout(() => addXP(bonus, `🔥 רצף ${u.streak} ${u.streak === 1 ? "יום" : "ימים"}`), 400);
}

const CHALLENGES = [
  ["🌀", "כבידה הפוכה", "משחק שבו הכבידה מתהפכת"],
  ["🐝", "נחיל", "סימולציה של להקה או נחיל שמתנהגים יחד"],
  ["⏱️", "10 שניות", "משחק שכל סיבוב בו נמשך 10 שניות בדיוק"],
  ["🎵", "קצב", "משחק שבו הכל זז לפי ביט"],
  ["🌋", "הרצפה היא לבה", "משחק הישרדות על פלטפורמות שנעלמות"],
  ["🧲", "מגנטים", "משחק או סימולציה עם משיכה ודחייה"],
  ["🌱", "צמיחה", "סימולציה של משהו שגדל ומתפתח"],
  ["👻", "בחושך", "משחק שבו רואים רק חלק קטן מהמסך"],
  ["🎯", "זריקה אחת", "משחק שבו יש לכם רק ניסיון אחד לכל שלב"],
  ["🌊", "גלים", "משחק או סימולציה עם מים וגלים"],
  ["🤖", "רובוטים", "משחק שבו מתכנתים רובוט לפתור משימה"],
  ["🧊", "קרח", "משחק החלקה בלי חיכוך"],
  ["🌈", "צבעים", "משחק שכולו התאמת צבעים"],
  ["🪐", "מסלולים", "סימולציה של כוכבי לכת וכבידה"],
];
function todaysChallenge() {
  const n = Math.floor(Date.now() / 864e5 + 0.125); // roughly aligned to Israel midnight
  const [ic, name, idea] = CHALLENGES[n % CHALLENGES.length];
  return { ic, name, idea, done: S.user.challengeDay === dayKey() };
}
function untilMidnight() {
  const d = new Date();
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  const s = Math.max(0, Math.floor((end - d) / 1000));
  return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

// ---------------------------------------------------------------- UI primitives
function toast(text, kind = "") {
  const el = document.createElement("div");
  el.className = "toast " + kind;
  el.innerHTML = esc(text);
  $("#toasts").append(el);
  setTimeout(() => el.classList.add("out"), 2600);
  setTimeout(() => el.remove(), 3000);
  return el;
}

function dialog({ html, actions = [], onOpen }) {
  return new Promise((resolve) => {
    const back = document.createElement("div");
    back.className = "dialog-back";
    back.innerHTML = `<div class="dialog">${html}<div class="actions">${actions
      .map((a, i) => `<button class="pill-btn ${a.primary ? (a.orange ? "orange" : "") : "light"}" data-i="${i}">${a.label}</button>`)
      .join("")}</div></div>`;
    const close = (v) => {
      back.remove();
      resolve(v);
    };
    back.addEventListener("click", (e) => {
      if (e.target === back) close(null);
      const b = e.target.closest("[data-i]");
      if (b) {
        const a = actions[+b.dataset.i];
        const v = a.value ? a.value(back) : a.label;
        if (v === false) return;
        close(v);
      }
    });
    $("#modal-root").append(back);
    onOpen?.(back);
  });
}

function sheet(title, bodyHtml, onOpen) {
  const wrap = document.createElement("div");
  wrap.innerHTML = `<div class="sheet-back"></div><div class="sheet"><div class="grab"></div><h3>${title}</h3><div class="body">${bodyHtml}</div></div>`;
  const close = () => wrap.remove();
  wrap.firstChild.onclick = close;
  $("#modal-root").append(wrap);
  onOpen?.(wrap, close);
  return close;
}

function confetti() {
  const c = document.createElement("canvas");
  c.className = "confetti";
  document.body.append(c);
  const x = c.getContext("2d");
  c.width = innerWidth;
  c.height = innerHeight;
  const cols = ["#ef6a2c", "#f2b33d", "#2f9e5b", "#4a7cf7", "#e5484d", "#1f1f1f"];
  const ps = [...Array(140)].map(() => ({
    x: innerWidth / 2,
    y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 16,
    vy: Math.random() * -14 - 4,
    r: Math.random() * 6.28,
    s: Math.random() * 6 + 4,
    c: cols[Math.floor(Math.random() * cols.length)],
  }));
  let f = 0;
  (function tick() {
    x.clearRect(0, 0, c.width, c.height);
    for (const p of ps) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.42;
      p.vx *= 0.99;
      p.r += 0.2;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.r);
      x.fillStyle = p.c;
      x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      x.restore();
    }
    if (f++ < 150) requestAnimationFrame(tick);
    else c.remove();
  })();
}

// Variable reward: a mystery chest with a random XP amount.
async function mysteryChest(reason) {
  const roll = Math.random();
  const amount = roll > 0.92 ? 100 : roll > 0.7 ? 50 : roll > 0.35 ? 30 : 15;
  await dialog({
    html: `<div class="chest" id="chest">🎁</div><h3>${esc(reason)}</h3><p>קיבלתם תיבת הפתעה. מה יש בפנים?</p>`,
    actions: [
      {
        label: "פתחו",
        primary: true,
        orange: true,
        value: (root) => {
          const chest = $("#chest", root);
          if (chest.dataset.open) return true;
          chest.dataset.open = 1;
          chest.className = "chest open";
          chest.textContent = amount >= 100 ? "💎" : amount >= 50 ? "🏆" : "⭐";
          chest.insertAdjacentHTML("afterend", `<div class="big-xp"><bdi>+${amount} XP</bdi></div>`);
          $(".dialog p", root).textContent = amount >= 100 ? "ג׳קפוט! תיבה נדירה במיוחד" : "יפה! המשיכו כדי לגלות תיבות נדירות יותר";
          $("[data-i]", root).textContent = "אסוף";
          if (amount >= 50) confetti();
          return false;
        },
      },
    ],
  });
  addXP(amount, "תיבת הפתעה");
}

async function onboarding() {
  const res = await dialog({
    html: `<div style="font-size:54px">🎮</div><h3>ברוכים הבאים לארקייד</h3>
      <p>כאן כל אחד בונה משחקים וסימולציות עם AI – רק מתארים במילים. בחרו שם ודמות וקבלו <b style="color:var(--orange)"><bdi>40 XP</bdi></b> מתנה להתחלה.</p>
      <div class="emoji-pick">${AVATARS.map((a) => `<button data-a="${a}" class="${a === S.user.avatar ? "on" : ""}">${a}</button>`).join("")}</div>
      <input class="field" id="ob-name" maxlength="24" placeholder="איך לקרוא לך?" value="${esc(S.user.name)}">`,
    actions: [{ label: "בואו נתחיל", primary: true, orange: true, value: (r) => ({ name: $("#ob-name", r).value.trim(), avatar: $(".emoji-pick .on", r)?.dataset.a }) }],
    onOpen: (r) =>
      r.querySelectorAll(".emoji-pick button").forEach(
        (b) =>
          (b.onclick = () => {
            r.querySelectorAll(".emoji-pick button").forEach((o) => o.classList.toggle("on", o === b));
          }),
      ),
  });
  S.user.name = res?.name || S.user.name || "יוצר" + Math.floor(Math.random() * 900 + 100);
  S.user.avatar = res?.avatar || S.user.avatar;
  if (!S.user.onboarded) {
    S.user.onboarded = true;
    addXP(40, "מתנת הצטרפות");
  }
  save();
  render();
}

// ---------------------------------------------------------------- API
async function api(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: { "Content-Type": "application/json" },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "שגיאת רשת");
  return data;
}
let galleryCache = [];

// ---------------------------------------------------------------- generation jobs
const jobs = {}; // draftId -> { ctrl, chars, expected, started, mode, prompt }
const CREATE_STEPS = ["מכין את הפרויקט", "מתכנן את חוקי המשחק", "מעצב את העולם והדמויות", "כותב את הקוד", "מוסיף אפקטים וצלילים", "מכוונן את רמת הקושי", "מלטש את הפרטים האחרונים"];
const EDIT_STEPS = ["קורא את הקוד הקיים", "מבין מה לשנות", "מיישם את השינוי", "בודק שהכל עדיין עובד", "מלטש את הפרטים"];

function jobProgress(job) {
  const t = (Date.now() - job.started) / 1000;
  const warm = Math.min(0.14, t / 120); // time-based creep while the model is still planning
  return Math.min(0.97, Math.max(warm, 0.08 + (job.chars / job.expected) * 0.89));
}

async function runJob(draftId, prompt) {
  const d = S.drafts[draftId];
  if (!d || jobs[draftId]) return;
  const mode = d.html ? "edit" : "create";
  const job = {
    ctrl: new AbortController(),
    chars: 0,
    expected: mode === "edit" ? Math.max(6000, d.html.length + 800) : 15000,
    started: Date.now(),
    mode,
    prompt,
  };
  jobs[draftId] = job;
  d.chat.push({ role: "user", text: prompt, at: Date.now() });
  save();
  studioRefresh(draftId);
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode,
        prompt,
        kind: d.kind,
        html: d.html || undefined,
        title: d.title,
        history: d.chat.filter((m) => m.role === "user").map((m) => m.text).slice(0, -1),
      }),
      signal: job.ctrl.signal,
    });
    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "השרת לא זמין");
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "",
      result = null;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        const ev = JSON.parse(line);
        if (ev.type === "progress") {
          job.chars = ev.chars;
          studioProgress(draftId);
        } else if (ev.type === "done") result = ev.result;
        else if (ev.type === "error") throw new Error(ev.error);
      }
    }
    if (!result) throw new Error("החיבור נקטע לפני שהיצירה הסתיימה");

    const isNew = !d.html;
    d.html = result.html;
    if (isNew || !d.titleLocked) {
      d.title = isNew || d.title === "פרויקט חדש" ? result.title : d.title;
    }
    if (isNew) {
      d.emoji = result.emoji;
      d.description = result.description;
      d.kind = result.kind;
    }
    d.versions.push({ html: result.html, prompt, at: Date.now() });
    d.versions = d.versions.slice(-12);
    d.chat.push({ role: "ai", text: result.summary, at: Date.now(), v: d.versions.length });
    d.updatedAt = Date.now();
    delete jobs[draftId];
    save();
    checkIn();
    if (isNew) {
      bump("created");
      addXP(30, "יצירה חדשה");
      if (d.challenge && S.user.challengeDay !== dayKey()) {
        S.user.challengeDay = dayKey();
        bump("challenges");
        setTimeout(() => addXP(75, "🎯 אתגר יומי"), 900);
      }
    } else {
      bump("edits");
      addXP(10, "שיפור");
    }
    if (route.name !== "studio" || route.id !== draftId) {
      const t = toast(`${d.emoji || "🎮"} "${d.title}" מוכן! הקישו לפתיחה`);
      t.style.cursor = "pointer";
      t.onclick = () => go(`/studio/${draftId}`);
    }
  } catch (err) {
    delete jobs[draftId];
    if (err.name === "AbortError") d.chat.push({ role: "err", text: "הבנייה נעצרה", at: Date.now() });
    else {
      d.chat.push({ role: "err", text: err.message || "משהו השתבש", at: Date.now() });
      toast("⚠️ " + (err.message || "משהו השתבש"));
    }
    save();
  }
  studioRefresh(draftId);
}

function newDraft({ prompt, kind = "game", challenge = false, from = null }) {
  const id = uid();
  S.drafts[id] = {
    id,
    title: from ? from.title : "פרויקט חדש",
    emoji: from?.emoji || "🎮",
    description: from?.description || "",
    kind: from?.kind || kind,
    hue: from?.hue ?? Math.floor(Math.random() * 360),
    html: from?.html || "",
    versions: from?.html ? [{ html: from.html, prompt: from.note || "", at: Date.now() }] : [],
    chat: from?.note ? [{ role: "ai", text: from.note, at: Date.now(), v: 1 }] : [],
    publishedId: from?.publishedId || null,
    remixOf: from?.remixOf || null,
    challenge,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  save();
  if (prompt) runJob(id, prompt);
  return id;
}

// ---------------------------------------------------------------- router
let route = { name: "gallery" };
function parseRoute() {
  const h = location.hash.replace(/^#/, "").split("?")[0] || "/";
  const [, a, b] = h.split("/");
  if (a === "play" && b) return { name: "play", id: b };
  if (a === "studio" && b) return { name: "studio", id: b };
  if (a === "create") return { name: "create" };
  if (a === "profile") return { name: "profile" };
  return { name: "gallery" };
}
function go(path) {
  location.hash = path;
}
window.addEventListener("hashchange", () => render());

function render() {
  const prev = route;
  route = parseRoute();
  if (prev.name === "studio" && route.name !== "studio") studio.cleanup?.();
  const app = $("#app");
  const tab = $("#tabbar");
  tab.hidden = !["gallery", "profile", "create"].includes(route.name);
  tab.innerHTML = `
    <a href="#/" class="${route.name === "gallery" ? "on" : ""}">${icon("grid")}<span>גלריה</span></a>
    <a href="#/create" class="create" aria-label="יצירה חדשה">${icon("plus")}</a>
    <a href="#/profile" class="${route.name === "profile" ? "on" : ""}">${icon("user")}<span>פרופיל</span></a>`;
  window.scrollTo(0, 0);
  if (route.name === "gallery") renderGallery(app);
  else if (route.name === "create") renderCreate(app);
  else if (route.name === "studio") renderStudio(app, route.id);
  else if (route.name === "play") renderPlay(app, route.id);
  else if (route.name === "profile") renderProfile(app);
}

// ---------------------------------------------------------------- header
function headerHtml() {
  const L = levelInfo();
  const u = S.user;
  const streakLive = u.lastDay === dayKey() || u.lastDay === yesterdayKey();
  const r = 17,
    C = 2 * Math.PI * r;
  return `<header class="top">
    <div class="brand"><span class="logo-mini">${LOGO.replace('class="mark"', 'class="mark" style="width:38px;height:38px"')}</span>ארקייד</div>
    <a href="#/profile" class="stat-pill ${streakLive && u.streak ? "hot" : "cold"}" id="h-streak" title="רצף ימים">🔥 ${streakLive ? u.streak : 0}</a>
    <a href="#/profile" class="level-ring" id="h-level" title="רמה ${L.lvl}">
      <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="${r}" fill="#fff" stroke="#e6e2dc" stroke-width="4"/>
      <circle cx="20" cy="20" r="${r}" fill="none" stroke="var(--orange)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - L.pct)}"/></svg>
      <span>${L.lvl}</span></a>
  </header>`;
}
function refreshHeader() {
  const h = $("header.top");
  if (h) h.outerHTML = headerHtml();
}

// ---------------------------------------------------------------- gallery
const gallery = { sort: "trending", kind: "all" };
function cardHtml(g, i) {
  const fresh = Date.now() - g.createdAt < 864e5;
  const hot = gallery.sort === "trending" && i < 3;
  return `<button class="card" data-id="${esc(g.id)}">
    <div class="cover" style="--h:${g.hue ?? 200}">
      <div class="dots"></div>
      <div class="emoji">${esc(g.emoji)}</div>
      ${hot ? `<span class="badge fire">🔥 חם</span>` : fresh ? `<span class="badge">חדש</span>` : ""}
      <span class="kind">${g.kind === "simulation" ? "סימולציה" : "משחק"}</span>
    </div>
    <div class="meta">
      <div class="title">${esc(g.title)}</div>
      <div class="by">${esc(g.authorAvatar)} ${esc(g.authorName)} · ${ago(g.createdAt)}</div>
      <div class="nums">
        <span>${icon("play")} ${fmt(g.plays)}</span>
        <span class="${g.liked ? "liked" : ""}">${icon("heart")} ${fmt(g.likes)}</span>
        ${g.remixes ? `<span>${icon("remix")} ${fmt(g.remixes)}</span>` : ""}
      </div>
    </div>
  </button>`;
}

function draftCardHtml(d) {
  const job = jobs[d.id];
  return `<button class="card" data-draft="${d.id}">
    <div class="cover" style="--h:${d.hue}">
      <div class="dots"></div><div class="emoji">${job ? "⏳" : esc(d.emoji)}</div>
      <span class="badge">${job ? "בבנייה…" : d.publishedId ? "פורסם" : "טיוטה"}</span>
    </div>
    <div class="meta"><div class="title">${esc(d.title)}</div><div class="by">${ago(d.updatedAt)} · ${d.versions.length} גרסאות</div></div>
  </button>`;
}

async function renderGallery(app) {
  const ch = todaysChallenge();
  const u = S.user;
  const atRisk = u.streak > 0 && u.lastDay === yesterdayKey();
  const drafts = Object.values(S.drafts)
    .filter((d) => !d.publishedId)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 6);
  app.innerHTML = `<main class="screen">
    ${headerHtml()}
    ${atRisk ? `<div class="banner">🔥 <span>הרצף של <b>${u.streak} ימים</b> ייעלם בחצות. צרו או שחקו משהו כדי לשמור עליו.</span></div>` : ""}
    <section class="challenge ${ch.done ? "done" : ""}">
      <div class="deco">${ch.ic}</div>
      <span class="tag">${ch.done ? "✓ הושלם היום" : "🎯 אתגר היום · <bdi>+75 XP</bdi>"}</span>
      <h3>${ch.ic} ${esc(ch.name)}</h3>
      <p>${esc(ch.idea)}</p>
      <div class="row">
        <span class="timer">${ch.done ? "אתגר חדש בעוד" : "נשארו"} <b id="ch-timer">${untilMidnight()}</b></span>
        ${ch.done ? "" : `<button class="pill-btn" id="ch-go">קבלו את האתגר</button>`}
      </div>
    </section>
    ${
      drafts.length
        ? `<div class="section-title"><h2>להמשיך מאיפה שעצרתם</h2></div><div class="grid" id="drafts">${drafts.map(draftCardHtml).join("")}</div>`
        : ""
    }
    <div class="section-title"><h2>הגלריה</h2></div>
    <div class="chips" id="sorts">
      ${[["trending", "🔥 חם עכשיו"], ["new", "✨ חדש"], ["top", "🏆 הכי אהובים"]]
        .map(([k, l]) => `<button class="chip ${gallery.sort === k ? "on" : ""}" data-sort="${k}">${l}</button>`)
        .join("")}
      ${[["all", "הכל"], ["game", "🎮 משחקים"], ["simulation", "🧪 סימולציות"]]
        .map(([k, l]) => `<button class="chip ${gallery.kind === k ? "on" : ""}" data-kind="${k}">${l}</button>`)
        .join("")}
    </div>
    <div class="grid" id="feed" style="margin-top:14px">${'<div class="skeleton"></div>'.repeat(4)}</div>
  </main>`;

  const timer = setInterval(() => {
    const el = $("#ch-timer");
    if (!el) return clearInterval(timer);
    el.textContent = untilMidnight();
  }, 1000);
  $("#ch-go")?.addEventListener("click", () => go("/create?challenge=1"));
  $("#drafts")?.addEventListener("click", (e) => {
    const c = e.target.closest("[data-draft]");
    if (c) go(`/studio/${c.dataset.draft}`);
  });
  $("#sorts").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.sort) gallery.sort = b.dataset.sort;
    if (b.dataset.kind) gallery.kind = b.dataset.kind;
    renderGallery(app);
  });
  $("#feed").addEventListener("click", (e) => {
    const c = e.target.closest("[data-id]");
    if (c) go(`/play/${c.dataset.id}`);
  });
  if (!S.user.onboarded) setTimeout(onboarding, 500);

  try {
    const q = new URLSearchParams({ sort: gallery.sort, user: S.user.id });
    if (gallery.kind !== "all") q.set("kind", gallery.kind);
    const { games } = await api(`/api/games?${q}`);
    galleryCache = games;
    const feed = $("#feed");
    if (!feed) return;
    feed.innerHTML = games.length
      ? games.map(cardHtml).join("")
      : `<div class="empty" style="grid-column:1/-1"><div class="big">🕹️</div>עוד אין כאן כלום. היו הראשונים!</div>`;
  } catch (err) {
    const feed = $("#feed");
    if (feed) feed.innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="big">📡</div>${esc(err.message)}</div>`;
  }
}

// ---------------------------------------------------------------- create (new project)
const IDEAS = [
  ["🐸", "צפרדע קופצת", "צפרדע שקופצת בין עלי שושן שנעלמים"],
  ["🚀", "חללית בשדה אסטרואידים", "מתחמקים מאסטרואידים ואוספים דלק"],
  ["🧪", "סימולציית מגיפה", "נקודות שמדביקות זו את זו ואפשר לשחק עם הפרמטרים"],
  ["🍕", "מגדל פיצות", "מערימים משולשי פיצה כמה שיותר גבוה בלי שיפלו"],
  ["🐠", "אקווריום חכם", "דגים עם התנהגות להקה שבורחים מהאצבע"],
  ["🧱", "שובר בלוקים עם טוויסט", "הכדור משנה צבע ושובר רק בלוקים באותו צבע"],
  ["🌌", "יוצר גלקסיות", "מציירים כוכבים וצופים בהם מסתובבים בכבידה"],
  ["🏎️", "מירוץ מלמעלה", "מכונית במסלול מתפתל עם דריפטים"],
];
const SURPRISES = [
  "משחק שבו אתם חתול שמנסה להפיל כוסות מהשולחן בלי שהבעלים ישימו לב",
  "סימולציה של נמלים שמוצאות אוכל ובונות שבילים",
  "משחק זיכרון עם אימוג׳י שמתחלפים מקומות כל כמה שניות",
  "משחק שבו מנווטים טיפת מים במורד חלון בזמן גשם",
  "סימולציה של עשן ואש שמגיבה לאצבע",
  "משחק קצב שבו מקישים על פטריות שקופצות לפי ביט",
  "משחק שבו בונים גשר מקרשים והמכונית צריכה לעבור",
];

function renderCreate(app) {
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const ch = todaysChallenge();
  const isChallenge = params.get("challenge") === "1" && !ch.done;
  let kind = "game";
  app.innerHTML = `<main class="screen">
    <div class="create-hero">
      <div class="logo-wrap" style="width:120px;height:120px;margin:0 auto">
        <i class="corner"></i><i class="corner"></i><i class="corner"></i><i class="corner"></i>${LOGO.replace('class="mark"', 'class="mark" style="width:70px;height:70px"')}
      </div>
      <h1>${isChallenge ? `${ch.ic} ${esc(ch.name)}` : "מה נבנה היום?"}</h1>
      <p>${isChallenge ? esc(ch.idea) + " – תנו לזה טוויסט משלכם" : "תארו משחק או סימולציה במילים שלכם. ה-AI יבנה את זה תוך דקות."}</p>
    </div>
    <div class="kind-switch" id="kind">
      <button class="on" data-k="game">🎮 משחק</button><button data-k="simulation">🧪 סימולציה</button>
    </div>
    <div class="prompt-box">
      <textarea id="prompt" maxlength="2000" placeholder="${isChallenge ? esc(ch.idea) + "..." : "למשל: משחק שבו פינגווין מחליק על קרח ואוסף דגים, וכל דג מאיץ אותו"}"></textarea>
      <div class="row">
        <button class="chip" id="surprise">${icon("dice", 'style="width:16px;height:16px"')} הפתיעו אותי</button>
        <button class="pill-btn" id="build" disabled>${icon("rocket")} בנו לי</button>
      </div>
    </div>
    <div class="reward-note" style="margin-top:10px">🎁 יצירה חדשה = <b><bdi>+30 XP</bdi></b>${isChallenge ? " · אתגר יומי = <b><bdi>+75 XP</bdi></b>" : ""}</div>
    <div class="section-title"><h2>רעיונות להשראה</h2></div>
    <div class="idea-list" id="ideas">${IDEAS.map(
      ([em, t, d]) => `<button class="idea" data-p="${esc(t + ": " + d)}"><span class="em">${em}</span><span>${esc(t)}<small>${esc(d)}</small></span></button>`,
    ).join("")}</div>
  </main>`;
  const ta = $("#prompt");
  const btn = $("#build");
  ta.oninput = () => (btn.disabled = !ta.value.trim());
  $("#kind").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    kind = b.dataset.k;
    $("#kind").querySelectorAll("button").forEach((o) => o.classList.toggle("on", o === b));
  };
  $("#surprise").onclick = () => {
    ta.value = SURPRISES[Math.floor(Math.random() * SURPRISES.length)];
    ta.oninput();
  };
  $("#ideas").onclick = (e) => {
    const b = e.target.closest("[data-p]");
    if (!b) return;
    ta.value = b.dataset.p;
    ta.oninput();
    ta.focus();
  };
  btn.onclick = () => {
    const prompt = ta.value.trim() || (isChallenge ? ch.idea : "");
    if (!prompt) return;
    const id = newDraft({ prompt: isChallenge ? `${prompt}\n(נושא האתגר: ${ch.name} – ${ch.idea})` : prompt, kind, challenge: isChallenge });
    go(`/studio/${id}`);
  };
  if (isChallenge) btn.disabled = false;
}

// ---------------------------------------------------------------- studio (build & edit)
const studio = {};

function renderStudio(app, id) {
  const d = S.drafts[id];
  if (!d) {
    go("/");
    return;
  }
  app.innerHTML = `<div class="studio">
    <div class="studio-top">
      <button class="circle-btn" id="st-back" aria-label="חזרה">${icon("back")}</button>
      <button class="title-pill" id="st-title"><b></b><small></small></button>
      <button class="circle-btn" id="st-more" aria-label="עוד">${icon("more")}</button>
      <button class="circle-btn dark" id="st-publish" aria-label="פרסום">${icon("rocket")}</button>
    </div>
    <div class="stage" id="stage">
      <div class="overlay" id="st-overlay">
        <div class="logo-wrap"><i class="corner"></i><i class="corner"></i><i class="corner"></i><i class="corner"></i>${LOGO}</div>
        <div class="build-text" id="st-text"></div>
      </div>
    </div>
    <div id="st-bottom"></div>
  </div>`;
  studio.id = id;
  studio.html = null;
  clearInterval(studio.tick);
  studio.tick = setInterval(() => studioProgress(id, true), 1000);
  studio.cleanup = () => {
    clearInterval(studio.tick);
    studio.id = null;
  };

  $("#st-back").onclick = () => (history.length > 1 ? history.back() : go("/"));
  $("#st-title").onclick = () => renameDraft(d);
  $("#st-more").onclick = () => studioMenu(d);
  $("#st-publish").onclick = () => publishDraft(d);
  studioRefresh(id);
}

function studioRefresh(id) {
  if (studio.id !== id || route.name !== "studio") return;
  const d = S.drafts[id];
  if (!d) return;
  const job = jobs[id];
  $("#st-title b").textContent = d.title;
  $("#st-title small").textContent = job ? "בבנייה" : d.versions.length ? `גרסה ${d.versions.length}${d.publishedId ? " · פורסם" : ""}` : "טיוטה";
  $("#st-publish").disabled = !d.html || !!job;
  $("#st-publish").style.opacity = !d.html || job ? 0.4 : 1;

  const stage = $("#stage");
  // (re)load the game when its code changed
  if (d.html && studio.html !== d.html) {
    studio.html = d.html;
    stage.querySelector("iframe")?.remove();
    const fr = document.createElement("iframe");
    fr.sandbox = "allow-scripts allow-pointer-lock";
    fr.allow = "autoplay; fullscreen; gamepad";
    fr.title = d.title;
    stage.prepend(fr);
    studio.loading = true;
    fr.onload = () =>
      setTimeout(() => {
        studio.loading = false;
        studioRefresh(id);
      }, 650);
    fr.srcdoc = d.html;
  }
  const busy = !!job || studio.loading;
  const overlay = $("#st-overlay");
  stage.classList.toggle("busy", busy);
  stage.classList.toggle("dim", !!job && !!d.html);
  overlay.classList.toggle("fade", !busy && !!d.html);
  stage.querySelector(".overlay").classList.toggle("busy", busy);

  const text = $("#st-text");
  if (job) {
    text.innerHTML = `<h3>${job.mode === "edit" ? "מעדכן את היצירה" : d.kind === "simulation" ? "בונה את הסימולציה" : "בונה את המשחק שלך"}<span class="dots"></span></h3>
      <div class="build-line"><i id="st-line"></i></div><p id="st-step"></p><div class="pct" id="st-pct"></div>`;
    studioProgress(id, true);
  } else if (studio.loading) {
    text.innerHTML = "";
  } else if (!d.html) {
    const last = d.chat[d.chat.length - 1];
    text.innerHTML = `<h3>${last?.role === "err" ? "הבנייה לא הצליחה" : "מוכנים להתחיל"}</h3><p style="margin-top:12px">${esc(last?.role === "err" ? last.text : "תארו למטה מה לבנות")}</p>`;
  } else text.innerHTML = "";

  renderComposer(d, job);
}

function studioProgress(id, withStep) {
  if (studio.id !== id) return;
  const job = jobs[id];
  if (!job) return;
  const p = jobProgress(job);
  const line = $("#st-line");
  if (line) line.style.width = `${Math.round(p * 100)}%`;
  const pct = $("#st-pct");
  if (pct) pct.textContent = `${Math.round(p * 100)}%`;
  if (withStep) {
    const steps = job.mode === "edit" ? EDIT_STEPS : CREATE_STEPS;
    const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    const step = $("#st-step");
    if (step && step.textContent !== steps[idx]) step.textContent = steps[idx];
  }
}

function renderComposer(d, job) {
  const box = $("#st-bottom");
  if (!box) return;
  if (job) {
    if (box.dataset.mode === "building") return;
    box.dataset.mode = "building";
    box.innerHTML = `<div class="composer building">
      ${icon("hex", 'class="hex"')}
      <div class="status">בונה<span class="dots"></span></div>
      <button class="open-chat" id="st-chat">פתח צ׳אט ${icon("chevUp")}</button>
      <button class="stop" id="st-stop" aria-label="עצירה"><i></i></button>
    </div>`;
    $("#st-stop").onclick = () => job.ctrl.abort();
    $("#st-chat").onclick = () => openChat(d);
    return;
  }
  if (box.dataset.mode === "idle") return;
  box.dataset.mode = "idle";
  const ideas = d.html
    ? d.kind === "simulation"
      ? ["הוסף סליידרים לשליטה", "צבעים יותר חיים", "הוסף כפתור איפוס", "תן לאצבע להשפיע"]
      : ["תעשה את זה קשה יותר", "הוסף בוס בסוף", "הוסף מטבעות וחנות", "אפקטים מטורפים יותר", "הוסף מוזיקה"]
    : [];
  box.innerHTML = `${ideas.length ? `<div class="idea-row" style="margin-bottom:10px">${ideas.map((t) => `<button class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
    <form class="composer" id="st-form">
      <button type="button" class="plus" id="st-plus" aria-label="היסטוריה">${icon("plus")}</button>
      <textarea id="st-input" rows="1" placeholder="${d.html ? "מה תרצו לשנות?" : "תארו מה לבנות..."}"></textarea>
      <button class="send" id="st-send" disabled aria-label="שליחה">${icon("up")}</button>
    </form>`;
  const ta = $("#st-input");
  const send = $("#st-send");
  const grow = () => {
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
    send.disabled = !ta.value.trim();
  };
  ta.oninput = grow;
  ta.onkeydown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      $("#st-form").requestSubmit();
    }
  };
  $("#st-form").onsubmit = (e) => {
    e.preventDefault();
    const v = ta.value.trim();
    if (!v) return;
    ta.value = "";
    runJob(d.id, v);
  };
  $("#st-plus").onclick = () => openChat(d);
  box.querySelectorAll("[data-t]").forEach(
    (b) =>
      (b.onclick = () => {
        ta.value = b.dataset.t;
        grow();
        ta.focus();
      }),
  );
}

function openChat(d) {
  const body = d.chat.length
    ? d.chat
        .map(
          (m) =>
            `<div class="msg ${m.role}">${esc(m.text)}${
              m.role === "ai" && m.v && m.v !== d.versions.length && d.versions[m.v - 1]
                ? `<div class="ver"><button data-v="${m.v}">${icon("history", 'style="width:14px;height:14px;display:inline"')} חזרה לגרסה ${m.v}</button></div>`
                : ""
            }</div>`,
        )
        .join("") + (jobs[d.id] ? `<div class="msg ai">עובד על זה…</div>` : "")
    : `<div class="empty">עוד לא היו שינויים</div>`;
  sheet("היסטוריית הפרויקט", body, (wrap, close) => {
    const b = wrap.querySelector(".body");
    b.scrollTop = b.scrollHeight;
    b.onclick = (e) => {
      const v = e.target.closest("[data-v]");
      if (!v || jobs[d.id]) return;
      const ver = d.versions[+v.dataset.v - 1];
      d.html = ver.html;
      d.versions.push({ html: ver.html, prompt: `שחזור גרסה ${v.dataset.v}`, at: Date.now() });
      d.chat.push({ role: "ai", text: `שחזרתי את גרסה ${v.dataset.v}`, at: Date.now(), v: d.versions.length });
      d.updatedAt = Date.now();
      save();
      close();
      studioRefresh(d.id);
    };
  });
}

async function renameDraft(d) {
  const v = await dialog({
    html: `<h3>שם היצירה</h3><input class="field" id="rn" maxlength="60" value="${esc(d.title)}">`,
    actions: [{ label: "ביטול" }, { label: "שמירה", primary: true, value: (r) => $("#rn", r).value.trim() || false }],
    onOpen: (r) => $("#rn", r).select(),
  });
  if (v && v !== "ביטול") {
    d.title = v;
    d.titleLocked = true;
    save();
    studioRefresh(d.id);
  }
}

function studioMenu(d) {
  const items = [
    ["edit", "שינוי שם", "rename"],
    ["refresh", "הפעלה מחדש", "reload"],
    ["history", "היסטוריה וגרסאות", "history"],
    ["download", "הורדת קובץ HTML", "download"],
    ...(d.publishedId ? [["play", "צפייה בגלריה", "view"]] : []),
    ["trash", "מחיקת הטיוטה", "delete"],
  ];
  sheet(
    esc(d.title),
    items.map(([ic, l, a]) => `<button class="menu-item ${a === "delete" ? "danger" : ""}" data-a="${a}">${icon(ic)}${l}</button>`).join(""),
    (wrap, close) => {
      wrap.querySelector(".body").onclick = async (e) => {
        const b = e.target.closest("[data-a]");
        if (!b) return;
        close();
        const a = b.dataset.a;
        if (a === "rename") renameDraft(d);
        if (a === "history") openChat(d);
        if (a === "view") go(`/play/${d.publishedId}`);
        if (a === "reload") {
          studio.html = null;
          studioRefresh(d.id);
        }
        if (a === "download" && d.html) {
          const url = URL.createObjectURL(new Blob([d.html], { type: "text/html" }));
          const link = Object.assign(document.createElement("a"), { href: url, download: `${d.title}.html` });
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        if (a === "delete") {
          const ok = await dialog({
            html: `<div style="font-size:48px">🗑️</div><h3>למחוק את הטיוטה?</h3><p>${d.publishedId ? "היצירה תישאר בגלריה, רק הטיוטה תימחק." : "אי אפשר לשחזר אחרי המחיקה."}</p>`,
            actions: [{ label: "ביטול" }, { label: "מחיקה", primary: true, value: () => "del" }],
          });
          if (ok === "del") {
            jobs[d.id]?.ctrl.abort();
            delete S.drafts[d.id];
            save();
            go("/profile");
          }
        }
      };
    },
  );
}

async function publishDraft(d) {
  if (!d.html || jobs[d.id]) return;
  if (!S.user.onboarded) await onboarding();
  const EMOJIS = [d.emoji, "🎮", "🚀", "👾", "🌀", "⭐", "🔥", "🧪", "🐸", "🌊", "🎯", "🏎️"].filter((v, i, a) => a.indexOf(v) === i).slice(0, 12);
  const res = await dialog({
    html: `<h3>${d.publishedId ? "עדכון בגלריה" : "פרסום לגלריה"}</h3><p>${d.publishedId ? "הגרסה החדשה תחליף את הקיימת" : "כולם יוכלו לשחק, לעשות לייק ורמיקס"}</p>
      <div class="emoji-pick">${EMOJIS.map((e) => `<button data-e="${e}" class="${e === d.emoji ? "on" : ""}">${e}</button>`).join("")}</div>
      <input class="field" id="pb-title" maxlength="60" placeholder="שם" value="${esc(d.title)}">
      <textarea class="field" id="pb-desc" maxlength="200" placeholder="משפט אחד שיגרום לאנשים לשחק">${esc(d.description)}</textarea>`,
    actions: [
      { label: "ביטול" },
      {
        label: d.publishedId ? "עדכון" : "פרסום 🚀",
        primary: true,
        orange: true,
        value: (r) => ({ title: $("#pb-title", r).value.trim(), description: $("#pb-desc", r).value.trim(), emoji: $(".emoji-pick .on", r)?.dataset.e }),
      },
    ],
    onOpen: (r) =>
      r.querySelectorAll(".emoji-pick button").forEach((b) => (b.onclick = () => r.querySelectorAll(".emoji-pick button").forEach((o) => o.classList.toggle("on", o === b)))),
  });
  if (!res || res === "ביטול") return;
  d.title = res.title || d.title;
  d.description = res.description;
  d.emoji = res.emoji || d.emoji;
  const first = !d.publishedId;
  try {
    const { game } = await api("/api/games", {
      method: "POST",
      body: {
        action: "publish",
        game: {
          id: d.publishedId || undefined,
          title: d.title,
          description: d.description,
          emoji: d.emoji,
          kind: d.kind,
          hue: d.hue,
          html: d.html,
          remixOf: d.remixOf,
          authorId: S.user.id,
          authorName: S.user.name,
          authorAvatar: S.user.avatar,
        },
      },
    });
    d.publishedId = game.id;
    save();
    studioRefresh(d.id);
    checkIn();
    if (first) {
      bump("published");
      confetti();
      addXP(50, "פרסום");
      setTimeout(() => mysteryChest("היצירה שלכם באוויר!"), 900);
    } else toast("✓ עודכן בגלריה");
  } catch (err) {
    toast("⚠️ " + err.message);
  }
}

// ---------------------------------------------------------------- play
async function renderPlay(app, id) {
  app.innerHTML = `<div class="play">
    <div class="play-top">
      <button class="circle-btn" id="pl-back" aria-label="חזרה">${icon("back")}</button>
      <div class="title-pill"><b id="pl-title">טוען…</b><small id="pl-by"></small></div>
      <button class="circle-btn" id="pl-reload" aria-label="מחדש">${icon("refresh")}</button>
    </div>
    <iframe id="pl-frame" sandbox="allow-scripts allow-pointer-lock" allow="autoplay; fullscreen; gamepad" title="משחק"></iframe>
    <div class="play-bar">
      <button id="pl-like">${icon("heart")}<span>0</span></button>
      <button id="pl-share">${icon("share")}<span>שיתוף</span></button>
      <button class="remix-btn" id="pl-remix">${icon("remix")}<span>רמיקס</span></button>
      <button id="pl-next">${icon("next")}<span>הבא</span></button>
    </div>
  </div>`;
  $("#pl-back").onclick = () => (history.length > 1 ? history.back() : go("/"));
  let game;
  try {
    ({ game } = await api(`/api/games?id=${encodeURIComponent(id)}&user=${encodeURIComponent(S.user.id)}`));
  } catch (err) {
    $("#pl-title").textContent = err.message;
    return;
  }
  if (route.name !== "play" || route.id !== id) return;
  const mine = game.authorId === S.user.id;
  $("#pl-title").textContent = `${game.emoji} ${game.title}`;
  $("#pl-by").textContent = `${game.authorAvatar} ${game.authorName} · ${fmt(game.plays)} משחקים`;
  const frame = $("#pl-frame");
  frame.srcdoc = game.html;
  $("#pl-reload").onclick = () => (frame.srcdoc = game.html);

  const likeBtn = $("#pl-like");
  const paintLike = () => {
    likeBtn.classList.toggle("liked", game.liked);
    likeBtn.querySelector("span").textContent = fmt(game.likes);
  };
  paintLike();
  likeBtn.onclick = async () => {
    game.liked = !game.liked;
    game.likes += game.liked ? 1 : -1;
    paintLike();
    if (game.liked) {
      likeBtn.classList.remove("pop");
      void likeBtn.offsetWidth;
      likeBtn.classList.add("pop");
    }
    try {
      const r = await api("/api/games", { method: "POST", body: { action: "like", id, userId: S.user.id, on: game.liked } });
      game.likes = r.likes;
      paintLike();
      if (game.liked && !S.user.liked.includes(id)) {
        S.user.liked.push(id);
        bump("likes");
        addXP(2, "לייק");
      } else if (!game.liked) S.user.liked = S.user.liked.filter((x) => x !== id);
      save();
    } catch (err) {
      toast("⚠️ " + err.message);
    }
  };

  $("#pl-share").onclick = async () => {
    const url = `${location.origin}/#/play/${id}`;
    try {
      if (navigator.share) await navigator.share({ title: game.title, text: game.description || "תנסו את המשחק הזה", url });
      else {
        await navigator.clipboard.writeText(url);
        toast("🔗 הקישור הועתק");
      }
    } catch {}
  };

  const remix = $("#pl-remix");
  if (mine) remix.innerHTML = `${icon("edit")}<span>עריכה</span>`;
  remix.onclick = () => {
    if (mine) {
      const existing = Object.values(S.drafts).find((d) => d.publishedId === id);
      if (existing) return go(`/studio/${existing.id}`);
      const did = newDraft({ from: { ...game, publishedId: id, note: "פתחתי את היצירה שלכם לעריכה" } });
      return go(`/studio/${did}`);
    }
    const did = newDraft({ from: { ...game, title: `רמיקס: ${game.title}`.slice(0, 60), remixOf: id, note: `רמיקס של "${game.title}" מאת ${game.authorName}. מה לשנות?` } });
    bump("remixes");
    addXP(15, "רמיקס");
    go(`/studio/${did}`);
  };

  $("#pl-next").onclick = async () => {
    if (!galleryCache.length) {
      try {
        galleryCache = (await api(`/api/games?sort=trending&user=${S.user.id}`)).games;
      } catch {}
    }
    const list = galleryCache.filter((g) => g.id !== id);
    if (!list.length) return;
    const unplayed = list.filter((g) => !(S.user.played || []).includes(g.id));
    const pool = unplayed.length ? unplayed : list;
    const next = pool[Math.floor(Math.random() * Math.min(pool.length, 6))];
    location.replace(`#/play/${next.id}`);
  };

  // count a play after a few seconds of actual playing
  setTimeout(async () => {
    if (route.name !== "play" || route.id !== id) return;
    try {
      await api("/api/games", { method: "POST", body: { action: "play", id } });
    } catch {}
    S.user.played = [...new Set([...(S.user.played || []), id])].slice(-300);
    checkIn();
    bump("plays");
    const today = dayKey();
    if (S.user.playsToday.day !== today) S.user.playsToday = { day: today, n: 0 };
    if (S.user.playsToday.n < 10 && !mine) {
      S.user.playsToday.n++;
      addXP(5, "משחק");
    }
    save();
  }, 5000);
}

// ---------------------------------------------------------------- profile
const profileTab = { v: "published" };
async function renderProfile(app) {
  const u = S.user;
  const L = levelInfo();
  const nextRank = RANKS.find((r) => r[0] > L.lvl);
  const week = [...Array(7)].map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 864e5);
    return { k: dayKey(d), lbl: ["א", "ב", "ג", "ד", "ה", "ו", "ש"][d.getDay()] };
  });
  const nextBadge = BADGES.filter((b) => !u.badges[b.id]).sort((a, b) => b.get(u) / b.target - a.get(u) / a.target)[0];
  const drafts = Object.values(S.drafts).sort((a, b) => b.updatedAt - a.updatedAt);

  app.innerHTML = `<main class="screen">
    ${headerHtml()}
    <section class="profile-head">
      <div class="avatar">${esc(u.avatar)}<span class="lvl">${L.lvl}</span></div>
      <h1>${esc(u.name || "אורח/ת")} <button id="pf-edit" aria-label="עריכה">${icon("edit")}</button></h1>
      <div class="rank">${L.rankIcon} ${L.rank}</div>
    </section>
    <section class="xp-card">
      <div class="row"><span>רמה ${L.lvl}</span><span dir="ltr">${L.into} / ${L.need} XP</span></div>
      <div class="bar"><i style="width:0" data-w="${Math.round(L.pct * 100)}%"></i></div>
      <small>עוד <b><bdi>${L.need - L.into} XP</bdi></b> לרמה ${L.lvl + 1}${nextRank ? ` · דרגת ${nextRank[2]} ${nextRank[1]} ברמה ${nextRank[0]}` : ""}</small>
    </section>
    <div class="streak-week">${week
      .map((w) => `<div><i class="${(u.days || []).includes(w.k) ? "on" : ""} ${w.k === dayKey() ? "today" : ""}">${(u.days || []).includes(w.k) ? "🔥" : ""}</i>${w.lbl}</div>`)
      .join("")}</div>
    <div class="stats" id="pf-stats">
      <div class="stat"><b>${u.stats.created}</b><span>יצירות</span></div>
      <div class="stat"><b id="pf-plays">–</b><span>שיחקו אצלכם</span></div>
      <div class="stat"><b id="pf-likes">–</b><span>לייקים שקיבלתם</span></div>
    </div>
    ${
      nextBadge
        ? `<div class="banner" style="margin-top:12px">${nextBadge.ic} <span>עוד <b>${nextBadge.target - nextBadge.get(u)}</b> ל״${nextBadge.name}״ – ${nextBadge.desc}</span></div>`
        : ""
    }
    <div class="section-title"><h2>הישגים</h2><span class="muted">${Object.keys(u.badges).length}/${BADGES.length}</span></div>
    <div class="badges">${BADGES.map((b) => {
      const have = !!u.badges[b.id];
      const pct = Math.min(100, Math.round((b.get(u) / b.target) * 100));
      return `<div class="badge-item ${have ? "" : "locked"}"><div class="ic">${b.ic}</div><b>${b.name}</b><small>${b.desc}</small>${have ? "" : `<div class="mini"><i style="width:${pct}%"></i></div>`}</div>`;
    }).join("")}</div>
    <div class="section-title"><h2>היצירות שלי</h2></div>
    <div class="chips" id="pf-tabs">
      ${[["published", "פורסמו"], ["drafts", `טיוטות (${drafts.length})`], ["liked", "אהבתי"]]
        .map(([k, l]) => `<button class="chip ${profileTab.v === k ? "on" : ""}" data-t="${k}">${l}</button>`)
        .join("")}
    </div>
    <div class="grid" id="pf-list" style="margin-top:14px"></div>
  </main>`;
  requestAnimationFrame(() => {
    const bar = $(".xp-card .bar i");
    if (bar) bar.style.width = bar.dataset.w;
  });
  $("#pf-edit").onclick = onboarding;
  $("#pf-tabs").onclick = (e) => {
    const b = e.target.closest("[data-t]");
    if (!b) return;
    profileTab.v = b.dataset.t;
    $("#pf-tabs").querySelectorAll("button").forEach((o) => o.classList.toggle("on", o === b));
    fillList();
  };
  $("#pf-list").onclick = (e) => {
    const c = e.target.closest("[data-id],[data-draft]");
    if (!c) return;
    if (c.dataset.draft) go(`/studio/${c.dataset.draft}`);
    else go(`/play/${c.dataset.id}`);
  };

  let mine = null;
  let liked = null;
  async function fillList() {
    const list = $("#pf-list");
    if (!list) return;
    const emptyMsg = (em, t, cta) =>
      `<div class="empty" style="grid-column:1/-1"><div class="big">${em}</div>${t}${cta ? `<div style="margin-top:14px"><a class="pill-btn" href="#/create" style="text-decoration:none">${icon("plus")} יצירה חדשה</a></div>` : ""}</div>`;
    if (profileTab.v === "drafts") {
      list.innerHTML = drafts.length ? drafts.map(draftCardHtml).join("") : emptyMsg("📝", "אין טיוטות כרגע", true);
      return;
    }
    if (profileTab.v === "published") {
      if (!mine) list.innerHTML = '<div class="skeleton"></div>'.repeat(2);
      else list.innerHTML = mine.length ? mine.map(cardHtml).join("") : emptyMsg("🚀", "עוד לא פרסמתם כלום. היצירה הראשונה מחכה לכם", true);
      return;
    }
    if (!liked) {
      list.innerHTML = '<div class="skeleton"></div>'.repeat(2);
      try {
        liked = u.liked.length ? (await api(`/api/games?ids=${u.liked.join(",")}&user=${u.id}`)).games : [];
      } catch {
        liked = [];
      }
      if (profileTab.v !== "liked") return;
    }
    list.innerHTML = liked.length ? liked.map(cardHtml).join("") : emptyMsg("❤️", "משחקים שתאהבו יופיעו כאן");
  }
  fillList();
  try {
    mine = (await api(`/api/games?author=${encodeURIComponent(u.id)}&sort=new&user=${u.id}`)).games;
  } catch {
    mine = [];
  }
  if (route.name !== "profile") return;
  $("#pf-plays").textContent = fmt(mine.reduce((s, g) => s + g.plays, 0));
  $("#pf-likes").textContent = fmt(mine.reduce((s, g) => s + g.likes, 0));
  fillList();
}

// ---------------------------------------------------------------- boot
window.addEventListener("beforeunload", (e) => {
  if (Object.keys(jobs).length) {
    e.preventDefault();
    e.returnValue = "";
  }
});
render();
