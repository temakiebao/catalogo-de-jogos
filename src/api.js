const BASE_URL = "/api";

async function pegar(url) {
  const resposta = await fetch(url, {
    headers: { Accept: "application/json", "X-Requested-With": "fetch" }
  });
  const texto = await resposta.text();

  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new Error(`Resposta inválida da API (${resposta.status})`);
  }

  if (!resposta.ok) {
    throw new Error(dados?.erro || `Erro HTTP ${resposta.status}`);
  }
  return dados;
}

export async function buscarJogos({
  plataforma = "all",
  genero = "all",
  ordenarPor = "relevance"
} = {}) {
  const params = new URLSearchParams();
  if (plataforma !== "all") params.set("platform", plataforma);
  if (genero !== "all") params.set("category", genero);
  if (ordenarPor === "release-date" || ordenarPor === "popularity")
    params.set("sort-by", ordenarPor);
  return pegar(`${BASE_URL}/games?${params}`);
}

export async function buscarJogoPorId(id) {
  return pegar(`${BASE_URL}/game?id=${id}`);
}