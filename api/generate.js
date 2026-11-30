// Vercel function: POST /api/generate (streams NDJSON progress, then the finished game)
import { streamGeneration } from "../lib/generate.js";

export const config = { maxDuration: 300 };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  await streamGeneration(body, res);
}
