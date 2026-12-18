// Checks the database connection without changing any stars.
async function Awake(env) {
  await env.purpleOceanDatabase.prepare("SELECT seq FROM mikrokosmos_stars ORDER BY seq DESC LIMIT 1").first();
  return Response.json({connected: true, table: "mikrokosmos_stars"}, {headers: {"Cache-Control": "no-store"}});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      if (request.method !== "GET") return new Response("Method not allowed", {status: 405, headers: {Allow: "GET"}});
      try {
        return await Awake(env);
      } catch {
        return Response.json({connected: false}, {status: 503, headers: {"Cache-Control": "no-store"}});
      }
    }
    if (url.pathname.startsWith("/api/")) return new Response("Not found", {status: 404});
    return env.ASSETS.fetch(request);
  }
};
