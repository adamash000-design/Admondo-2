// Shared storage for the public gallery.
// Uses Upstash Redis (REST) when configured (works on Vercel via the Upstash / Vercel KV integration),
// otherwise a JSON file on disk (local dev) or /tmp (ephemeral fallback on serverless).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SEED_GAMES } from "./seed.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const FILE = process.env.VERCEL ? "/tmp/arcade-store.json" : path.join(here, "..", "data", "store.json");

// ---------- Redis backend ----------
async function redis(...commands) {
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  const out = await res.json();
  return out.map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result;
  });
}

const redisBackend = {
  async listMeta() {
    const [flat] = await redis(["HGETALL", "arcade:games"]);
    const list = [];
    for (let i = 0; i < (flat || []).length; i += 2) list.push(JSON.parse(flat[i + 1]));
    return list;
  },
  async getMeta(id) {
    const [raw] = await redis(["HGET", "arcade:games", id]);
    return raw ? JSON.parse(raw) : null;
  },
  async getHtml(id) {
    const [raw] = await redis(["GET", `arcade:html:${id}`]);
    return raw;
  },
  async putMeta(meta) {
    await redis(["HSET", "arcade:games", meta.id, JSON.stringify(meta)]);
  },
  async putHtml(id, html) {
    await redis(["SET", `arcade:html:${id}`, html]);
  },
  async remove(id) {
    await redis(["HDEL", "arcade:games", id], ["DEL", `arcade:html:${id}`], ["DEL", `arcade:likes:${id}`]);
  },
  async toggleLike(id, userId, on) {
    const [changed, count] = await redis(
      [on ? "SADD" : "SREM", `arcade:likes:${id}`, userId],
      ["SCARD", `arcade:likes:${id}`],
    );
    return { changed: !!changed, count };
  },
  async likedBy(userId, ids) {
    if (!ids.length) return [];
    const res = await redis(...ids.map((id) => ["SISMEMBER", `arcade:likes:${id}`, userId]));
    return ids.filter((_, i) => res[i] === 1);
  },
};

// ---------- File backend ----------
let mem = null;
function load() {
  if (mem) return mem;
  try {
    mem = JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    mem = { games: {}, html: {}, likes: {} };
  }
  return mem;
}
function save() {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(mem));
  } catch (err) {
    console.warn("store: could not write", err.message);
  }
}

const fileBackend = {
  async listMeta() {
    return Object.values(load().games);
  },
  async getMeta(id) {
    return load().games[id] || null;
  },
  async getHtml(id) {
    return load().html[id] || null;
  },
  async putMeta(meta) {
    load().games[meta.id] = meta;
    save();
  },
  async putHtml(id, html) {
    load().html[id] = html;
    save();
  },
  async remove(id) {
    const s = load();
    delete s.games[id];
    delete s.html[id];
    delete s.likes[id];
    save();
  },
  async toggleLike(id, userId, on) {
    const s = load();
    const set = new Set(s.likes[id] || []);
    const had = set.has(userId);
    if (on) set.add(userId);
    else set.delete(userId);
    s.likes[id] = [...set];
    save();
    return { changed: had !== on, count: set.size };
  },
  async likedBy(userId, ids) {
    const s = load();
    return ids.filter((id) => (s.likes[id] || []).includes(userId));
  },
};

const db = REDIS_URL && REDIS_TOKEN ? redisBackend : fileBackend;
export const storageKind = db === redisBackend ? "redis" : "file";

// ---------- Public API ----------
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clean = (s, n) => String(s ?? "").trim().slice(0, n);

function seedMeta() {
  return SEED_GAMES.map(({ html, ...meta }) => meta);
}

export async function listGames({ sort = "trending", kind, authorId, ids } = {}) {
  const stored = await db.listMeta();
  const seen = new Set(stored.map((g) => g.id));
  let list = [...stored, ...seedMeta().filter((g) => !seen.has(g.id))];
  if (kind === "game" || kind === "simulation") list = list.filter((g) => g.kind === kind);
  if (authorId) list = list.filter((g) => g.authorId === authorId);
  if (ids) list = list.filter((g) => ids.includes(g.id));
  const now = Date.now();
  const hot = (g) => (g.likes * 3 + g.plays + g.remixes * 5 + 2) / Math.pow((now - g.createdAt) / 3.6e6 + 2, 1.3);
  if (sort === "new") list.sort((a, b) => b.createdAt - a.createdAt);
  else if (sort === "top") list.sort((a, b) => b.likes * 3 + b.plays - (a.likes * 3 + a.plays));
  else list.sort((a, b) => hot(b) - hot(a));
  return list.slice(0, 200);
}

export async function getGame(id) {
  const seed = SEED_GAMES.find((g) => g.id === id);
  const meta = (await db.getMeta(id)) || (seed ? { ...seed, html: undefined } : null);
  if (!meta) return null;
  const html = (await db.getHtml(id)) || seed?.html || "";
  return { ...meta, html };
}

export async function publishGame(input) {
  const html = String(input.html || "");
  if (!html || html.length > 600_000) throw Object.assign(new Error("קוד היצירה חסר או גדול מדי"), { status: 400 });
  const authorId = clean(input.authorId, 64);
  if (!authorId) throw Object.assign(new Error("חסר מזהה משתמש"), { status: 400 });

  let existing = input.id ? await db.getMeta(input.id) : null;
  if (existing && existing.authorId !== authorId) existing = null; // can't overwrite someone else's game
  const meta = {
    id: existing?.id || uid(),
    title: clean(input.title, 60) || "יצירה ללא שם",
    description: clean(input.description, 200),
    emoji: clean(input.emoji, 8) || "🎮",
    kind: input.kind === "simulation" ? "simulation" : "game",
    hue: Number.isFinite(input.hue) ? Math.round(input.hue) % 360 : Math.floor(Math.random() * 360),
    authorId,
    authorName: clean(input.authorName, 30) || "יוצר/ת אנונימי/ת",
    authorAvatar: clean(input.authorAvatar, 8) || "🙂",
    remixOf: existing?.remixOf ?? (clean(input.remixOf, 64) || null),
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now(),
    plays: existing?.plays || 0,
    likes: existing?.likes || 0,
    remixes: existing?.remixes || 0,
  };
  await db.putHtml(meta.id, html);
  await db.putMeta(meta);
  if (!existing && meta.remixOf) await bump(meta.remixOf, "remixes", 1);
  return meta;
}

async function bump(id, field, delta) {
  let meta = await db.getMeta(id);
  if (!meta) {
    const seed = SEED_GAMES.find((g) => g.id === id);
    if (!seed) return null;
    const { html, ...rest } = seed;
    meta = { ...rest, seedLikes: seed.likes };
    await db.putHtml(id, html);
  }
  meta[field] = Math.max(0, (meta[field] || 0) + delta);
  await db.putMeta(meta);
  return meta;
}

export async function recordPlay(id) {
  const meta = await bump(id, "plays", 1);
  return { plays: meta?.plays ?? 0 };
}

export async function setLike(id, userId, on) {
  if (!userId) throw Object.assign(new Error("חסר מזהה משתמש"), { status: 400 });
  const exists = (await db.getMeta(id)) || SEED_GAMES.some((g) => g.id === id);
  if (!exists) throw Object.assign(new Error("היצירה לא נמצאה"), { status: 404 });
  const { changed, count } = await db.toggleLike(id, clean(userId, 64), !!on);
  if (changed) {
    const meta = await bump(id, "likes", 0);
    meta.likes = (meta.seedLikes || 0) + count;
    await db.putMeta(meta);
  }
  const meta = await db.getMeta(id);
  return { likes: meta?.likes ?? count, liked: !!on };
}

export async function likedIds(userId, ids) {
  return db.likedBy(clean(userId, 64), ids);
}

export async function deleteGame(id, authorId) {
  const meta = await db.getMeta(id);
  if (!meta || meta.authorId !== authorId) throw Object.assign(new Error("אין הרשאה"), { status: 403 });
  await db.remove(id);
  return { ok: true };
}
