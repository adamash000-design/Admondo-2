// AI game builder: asks Claude for a complete, self-contained HTML game or simulation.
// Streams progress events back so the client can show a live "building" screen.
import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const client = new Anthropic();

const SYSTEM = `You build small, polished browser games and interactive simulations for a Hebrew-speaking creator platform.

Output rules:
- Reply with exactly two parts and nothing else:
  1. <meta>{"title": "...", "description": "...", "emoji": "...", "kind": "game" | "simulation", "summary": "..."}</meta>
     - title: short and catchy, in Hebrew (2-4 words)
     - description: one Hebrew sentence that makes people want to play
     - emoji: a single emoji that represents it
     - summary: one short Hebrew sentence telling the creator what you built or changed
  2. <html>...a complete HTML document...</html>
- The HTML must be fully self-contained: inline CSS and JS only, no external scripts, fonts, images or network requests. Draw graphics with canvas, SVG, CSS or emoji.
- It runs inside a sandboxed iframe on a phone (about 390x700, portrait). Fill the viewport (100vw/100dvh), no page scroll, support touch AND mouse/keyboard, and handle resize.
- Any visible text is in Hebrew with dir="rtl" (numbers and scores may stay as digits).
- Make it feel great: a clear start screen with a one-line goal, juicy feedback (animations, particles, screen shake, sound via WebAudio only after a user tap), a score or visible state, increasing challenge or interesting emergent behaviour, and a quick restart.
- Do not use localStorage, alert(), confirm() or prompt(); keep a best score in memory and show results in-page.
- Keep the code tight and bug-free; prefer one requestAnimationFrame loop.
- Create original games. Do not recreate a specific existing commercial game, its characters or its branding; a genre or mechanic is fine.`;

function buildMessages({ mode, prompt, kind, html, history }) {
  if (mode === "edit" && html) {
    const past = (history || [])
      .slice(-8)
      .map((h) => `- ${h}`)
      .join("\n");
    return [
      {
        role: "user",
        content:
          `Here is the current version of my ${kind === "simulation" ? "simulation" : "game"}:\n\n<current_html>\n${html}\n</current_html>\n\n` +
          (past ? `Earlier requests in this project:\n${past}\n\n` : "") +
          `Change it as follows, keep everything else working, and return the full updated document:\n${prompt}`,
      },
    ];
  }
  return [
    {
      role: "user",
      content: `Create a new ${kind === "simulation" ? "interactive simulation" : "game"} from this idea:\n${prompt}`,
    },
  ];
}

function parseOutput(text) {
  const metaMatch = text.match(/<meta>([\s\S]*?)<\/meta>/);
  const htmlMatch = text.match(/<html>([\s\S]*)<\/html>\s*$/) || text.match(/<html>([\s\S]*)<\/html>/);
  let meta = {};
  if (metaMatch) {
    try {
      meta = JSON.parse(metaMatch[1].trim());
    } catch {
      meta = {};
    }
  }
  let html = htmlMatch ? htmlMatch[1].trim() : "";
  if (!html) {
    const fenced = text.match(/```html\s*([\s\S]*?)```/);
    if (fenced) html = fenced[1].trim();
  }
  if (!/^<!doctype/i.test(html) && !/^<html/i.test(html) && html) {
    html = `<!doctype html>\n${html}`;
  }
  return { meta, html };
}

/**
 * Runs a generation and reports progress through `emit(event)`.
 * Resolves with { title, description, emoji, kind, summary, html }.
 */
export async function generate(body, emit, signal) {
  const prompt = String(body.prompt || "").trim().slice(0, 4000);
  if (!prompt) throw Object.assign(new Error("חסר תיאור"), { status: 400 });
  const mode = body.mode === "edit" ? "edit" : "create";
  const kind = body.kind === "simulation" ? "simulation" : "game";
  const html = typeof body.html === "string" ? body.html.slice(0, 400_000) : "";

  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 64000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: SYSTEM,
      messages: buildMessages({ mode, prompt, kind, html, history: body.history }),
    },
    { signal },
  );

  let chars = 0;
  let lastEmit = 0;
  stream.on("text", (delta) => {
    chars += delta.length;
    const now = Date.now();
    if (now - lastEmit > 400) {
      lastEmit = now;
      emit({ type: "progress", chars });
    }
  });

  const message = await stream.finalMessage();
  if (message.stop_reason === "refusal") {
    throw Object.assign(new Error("הבקשה נחסמה. נסו לנסח את הרעיון אחרת."), { status: 422 });
  }
  const text = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  const { meta, html: out } = parseOutput(text);
  if (!out) {
    const why = message.stop_reason === "max_tokens" ? "המשחק יצא ארוך מדי" : "לא התקבל קוד תקין";
    throw Object.assign(new Error(`${why}. נסו שוב.`), { status: 502 });
  }
  return {
    title: String(meta.title || body.title || "יצירה חדשה").slice(0, 60),
    description: String(meta.description || "").slice(0, 200),
    emoji: String(meta.emoji || "🎮").slice(0, 8),
    kind: meta.kind === "simulation" ? "simulation" : kind,
    summary: String(meta.summary || (mode === "edit" ? "עדכנתי את היצירה" : "היצירה מוכנה")).slice(0, 300),
    html: out,
  };
}

export function errorResponse(err) {
  if (err?.status && !(err instanceof Anthropic.APIError)) return { status: err.status, msg: err.message };
  if (err instanceof Anthropic.AuthenticationError) return { status: 401, msg: "מפתח ה-API של Anthropic חסר או שגוי" };
  if (err instanceof Anthropic.RateLimitError) return { status: 429, msg: "יותר מדי בקשות, נסו שוב בעוד רגע" };
  if (err instanceof Anthropic.APIError) return { status: 502, msg: "שירות ה-AI לא זמין כרגע, נסו שוב" };
  if (!process.env.ANTHROPIC_API_KEY && /api key|apiKey|authentication/i.test(String(err?.message)))
    return { status: 401, msg: "חסר ANTHROPIC_API_KEY בשרת" };
  return { status: 500, msg: "משהו השתבש, נסו שוב" };
}

/** Writes NDJSON events to a Node response while a generation runs. */
export async function streamGeneration(body, res) {
  res.writeHead(200, {
    "Content-Type": "application/x-ndjson; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "X-Accel-Buffering": "no",
  });
  const write = (obj) => res.write(JSON.stringify(obj) + "\n");
  const ctrl = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) ctrl.abort();
  });
  const ping = setInterval(() => write({ type: "ping" }), 10_000);
  try {
    write({ type: "start" });
    const result = await generate(body, write, ctrl.signal);
    write({ type: "done", result });
  } catch (err) {
    if (!ctrl.signal.aborted) {
      console.error("generate error:", err);
      const { status, msg } = errorResponse(err);
      write({ type: "error", status, error: msg });
    }
  } finally {
    clearInterval(ping);
    res.end();
  }
}
