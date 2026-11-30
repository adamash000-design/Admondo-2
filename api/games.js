// Vercel function: GET/POST /api/games
import { safeHandleGames } from "../lib/api.js";

export default async function handler(req, res) {
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  const { status, json } = await safeHandleGames(req.method, req.query || {}, body);
  res.status(status).json(json);
}
