// Liga os cliques às funções da API e manda o resultado para a tela.

const { listarPostsDoUsuario, listarUsuarios, rotas, urlCompleta } = window.consumoApi;
const {
  desenharCarregando,
  desenharDetalhe,
  desenharDetalheVazio,
  desenharErro,
  desenharLista,
} = window.consumoTela;

const els = {
  busca: document.querySelector("#busca"),
  status: document.querySelector("#status"),
  lista: document.querySelector("#lista"),
  detalhe: document.querySelector("#detalhe"),
  pedido: document.querySelector("#pedido"),
};

let usuarios = [];
let selecionadoId = null;
let termo = "";
let pedidoAtual = 0;

function novoTicket() {
  pedidoAtual += 1;
  return pedidoAtual;
}

function usuariosVisiveis() {
  const termoNormalizado = termo.trim().toLowerCase();
  if (!termoNormalizado) return usuarios;

  return usuarios.filter((usuario) => {
    const campos = [
      usuario.name,
      usuario.email,
      usuario.username,
      usuario.address?.city,
      usuario.company?.name,
    ];
    return campos.some((campo) => String(campo ?? "").toLowerCase().includes(termoNormalizado));
  });
}

function mostrarPedido(texto, fase) {
  els.pedido.textContent = texto;
  els.pedido.dataset.fase = fase;
}

function atualizarStatus(extra = "") {
  const visiveis = usuariosVisiveis();
  const base = `${visiveis.length} de ${usuarios.length} pessoas`;
  els.status.textContent = extra ? `${base} · ${extra}` : base;
}

function desenharCartoes() {
  const textoBusca = termo.trim();
  desenharLista(els.lista, usuariosVisiveis(), selecionadoId, {
    filtrando: textoBusca.length > 0,
    termo: textoBusca,
  });
}

function acompanharNoCelular() {
  if (window.matchMedia("(max-width: 860px)").matches) {
    els.detalhe.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

async function carregarUsuarios() {
  const ticket = novoTicket();
  selecionadoId = null;
  els.busca.disabled = true;
  desenharDetalheVazio(els.detalhe);
  desenharCarregando(els.lista);
  els.status.textContent = "Buscando pessoas…";
  mostrarPedido(`GET ${urlCompleta(rotas.usuarios)}`, "espera");

  try {
    const recebidos = await listarUsuarios();
    if (ticket !== pedidoAtual) return;
    usuarios = recebidos;
    els.busca.disabled = false;
    termo = els.busca.value;
    desenharCartoes();
    atualizarStatus();
    mostrarPedido(
      `GET ${urlCompleta(rotas.usuarios)}  →  ${usuarios.length} pessoas`,
      "ok",
    );
  } catch (erro) {
    if (ticket !== pedidoAtual) return;
    usuarios = [];
    desenharErro(els.lista, erro.message);
    els.status.textContent = "Não foi possível carregar as pessoas.";
    mostrarPedido(`GET ${urlCompleta(rotas.usuarios)}`, "erro");
  }
}

async function abrirUsuario(id) {
  const ticket = novoTicket();
  const usuario = usuarios.find((item) => item.id === id);
  if (!usuario) return;

  selecionadoId = id;
  desenharCartoes();
  desenharDetalhe(els.detalhe, { usuario, carregando: true });
  atualizarStatus("buscando publicações…");
  mostrarPedido(`GET ${urlCompleta(rotas.postsDoUsuario(id))}`, "espera");
  acompanharNoCelular();

  try {
    const posts = await listarPostsDoUsuario(id);
    // Uma resposta antiga não pode cobrir um clique mais novo.
    if (ticket !== pedidoAtual) return;
    desenharDetalhe(els.detalhe, { usuario, posts });
    atualizarStatus(`${posts.length} publicações de ${usuario.name}`);
    mostrarPedido(
      `GET ${urlCompleta(rotas.postsDoUsuario(id))}  →  ${posts.length} publicações`,
      "ok",
    );
  } catch (erro) {
    if (ticket !== pedidoAtual) return;
    desenharDetalhe(els.detalhe, { usuario, erro: erro.message });
    atualizarStatus(erro.message);
    mostrarPedido(`GET ${urlCompleta(rotas.postsDoUsuario(id))}`, "erro");
  }
}

els.lista.addEventListener("click", (evento) => {
  if (evento.target.closest("[data-acao='tentar']")) {
    carregarUsuarios();
    return;
  }

  const cartao = evento.target.closest("[data-id]");
  if (!cartao) return;
  abrirUsuario(Number(cartao.dataset.id));
});

els.busca.addEventListener("input", () => {
  termo = els.busca.value;
  desenharCartoes();
  atualizarStatus();
});

desenharDetalheVazio(els.detalhe);
carregarUsuarios();
