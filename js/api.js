// Único lugar que fala com a rede.
// Para consumir outro recurso, crie uma função nova e use pedirJson.

window.consumoApi = (() => {
const BASE_URL = "https://jsonplaceholder.typicode.com";

const rotas = {
  usuarios: "/users",
  postsDoUsuario(id) {
    return `/posts?userId=${encodeURIComponent(id)}`;
  },
};

function urlCompleta(caminho) {
  return `${BASE_URL}${caminho}`;
}

async function pedirJson(caminho) {
  const url = urlCompleta(caminho);
  let resposta;

  try {
    resposta = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new Error("Não houve resposta. Verifique sua conexão e tente de novo.");
  }

  if (!resposta.ok) {
    throw new Error(`A API recusou o pedido (HTTP ${resposta.status}).`);
  }

  try {
    return await resposta.json();
  } catch {
    throw new Error("A resposta não veio em JSON.");
  }
}

function listarUsuarios() {
  return pedirJson(rotas.usuarios);
}

function listarPostsDoUsuario(usuarioId) {
  return pedirJson(rotas.postsDoUsuario(usuarioId));
}

return {
  rotas,
  urlCompleta,
  listarUsuarios,
  listarPostsDoUsuario,
};
})();
