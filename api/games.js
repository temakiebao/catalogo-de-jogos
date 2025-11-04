export default async function handler(req, res) {
  try {
    const urlObj = new URL(req.url, "http://localhost");
    const qs = urlObj.search || "";
    const upstream = `https://www.freetogame.com/api/games${qs}`;

    const r = await fetch(upstream, {
      headers: {
        Accept: "application/json",
        "User-Agent": "IaraGames/1.0 (+vercel)"
      }
    });

    const text = await r.text();
    try {
      const data = JSON.parse(text);
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Content-Type", "application/json");
      res.status(r.status).send(JSON.stringify(data));
    } catch {
      console.error("Upstream non-JSON /api/games:", text.slice(0, 200));
      res.status(502).json({ erro: "Resposta inválida da API upstream", status: r.status });
    }
  } catch (e) {
    console.error("Proxy /api/games falhou:", e);
    res.status(500).json({ erro: "Falha ao buscar jogos" });
  }
}
