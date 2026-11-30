// Request handlers shared by the local server and the Vercel functions.
import { listGames, getGame, publishGame, recordPlay, setLike, likedIds, deleteGame, storageKind } from "./store.js";

export async function handleGames(method, query, body) {
  if (method === "GET") {
    if (query.id) {
      const game = await getGame(String(query.id));
      if (!game) return { status: 404, json: { error: "היצירה לא נמצאה" } };
      const liked = query.user ? (await likedIds(String(query.user), [game.id])).length > 0 : false;
      return { status: 200, json: { game: { ...game, liked } } };
    }
    const games = await listGames({
      sort: query.sort,
      kind: query.kind,
      authorId: query.author ? String(query.author) : undefined,
      ids: query.ids ? String(query.ids).split(",").slice(0, 200) : undefined,
    });
    const liked = query.user ? new Set(await likedIds(String(query.user), games.map((g) => g.id))) : new Set();
    return {
      status: 200,
      json: { storage: storageKind, games: games.map((g) => ({ ...g, liked: liked.has(g.id) })) },
    };
  }
  if (method === "POST") {
    const b = body || {};
    switch (b.action) {
      case "publish":
        return { status: 200, json: { game: await publishGame(b.game || {}) } };
      case "play":
        return { status: 200, json: await recordPlay(String(b.id)) };
      case "like":
        return { status: 200, json: await setLike(String(b.id), b.userId, b.on) };
      case "delete":
        return { status: 200, json: await deleteGame(String(b.id), String(b.userId || "")) };
      default:
        return { status: 400, json: { error: "פעולה לא מוכרת" } };
    }
  }
  return { status: 405, json: { error: "Method not allowed" } };
}

export async function safeHandleGames(method, query, body) {
  try {
    return await handleGames(method, query, body);
  } catch (err) {
    console.error("games error:", err);
    return { status: err.status || 500, json: { error: err.status ? err.message : "שגיאת שרת" } };
  }
}
