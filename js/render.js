// Único lugar que monta HTML a partir dos dados.

window.consumoTela = (() => {
function escapar(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function juntar(partes) {
  return partes.filter(Boolean).map((parte) => escapar(parte)).join(" · ");
}

function texto(valor) {
  const limpo = String(valor ?? "").trim();
  return limpo ? escapar(limpo) : "—";
}

function linhaEndereco(usuario) {
  const endereco = usuario.address;
  if (!endereco) return "—";
  return escapar(`${endereco.street}, ${endereco.suite} — ${endereco.city}`);
}

function siteDoUsuario(usuario) {
  const site = String(usuario.website ?? "").trim();
  if (!site) return "";
  return `https://${site.replace(/^https?:\/\//, "")}`;
}

function itemFicha(rotulo, valorHtml, largo = false) {
  const classe = largo ? ' class="largo"' : "";
  return `<div${classe}><span>${rotulo}</span><strong>${valorHtml}</strong></div>`;
}

function desenharCarregando(lista) {
  lista.setAttribute("aria-busy", "true");
  lista.innerHTML = Array.from(
    { length: 6 },
    () => `<li class="esqueleto" aria-hidden="true"></li>`,
  ).join("");
}

function desenharErro(lista, mensagem) {
  lista.removeAttribute("aria-busy");
  lista.innerHTML = `
    <li class="erro-box">
      <p>${escapar(mensagem)}</p>
      <button type="button" class="botao" data-acao="tentar">Tentar de novo</button>
    </li>
  `;
}

function desenharLista(lista, usuarios, selecionadoId, { filtrando, termo = "" }) {
  lista.removeAttribute("aria-busy");

  if (usuarios.length === 0) {
    lista.innerHTML = filtrando
      ? `<li class="aviso"><strong>Nenhuma pessoa encontrada.</strong><p>Não há ninguém com “${escapar(termo)}” nos dados que já chegaram.</p></li>`
      : `<li class="aviso">A API devolveu uma lista vazia.</li>`;
    return;
  }

  lista.innerHTML = usuarios
    .map((usuario) => {
      const ativo = usuario.id === selecionadoId;
      return `
        <li>
          <button
            type="button"
            class="cartao${ativo ? " ativo" : ""}"
            data-id="${usuario.id}"
            aria-pressed="${ativo}"
          >
            <span class="indice">${String(usuario.id).padStart(2, "0")}</span>
            <span class="cartao-texto">
              <strong>${escapar(usuario.name)}</strong>
              <span>${escapar(usuario.email)}</span>
              <span>${juntar([usuario.address?.city, usuario.company?.name])}</span>
            </span>
          </button>
        </li>
      `;
    })
    .join("");
}

function htmlTopo(usuario) {
  const site = siteDoUsuario(usuario);
  const siteHtml = site
    ? `<a href="${escapar(site)}" target="_blank" rel="noopener noreferrer">${texto(usuario.website)}</a>`
    : "—";
  const frase = usuario.company?.catchPhrase
    ? `<blockquote class="frase">${escapar(usuario.company.catchPhrase)}</blockquote>`
    : "";

  return `
    <p class="selo">Pessoa ${usuario.id}</p>
    <h2>${escapar(usuario.name)}</h2>
    <p class="usuario">@${escapar(usuario.username)}</p>
    <div class="ficha">
      ${itemFicha("E-mail", `<a href="mailto:${escapar(usuario.email)}">${texto(usuario.email)}</a>`)}
      ${itemFicha("Telefone", texto(usuario.phone))}
      ${itemFicha("Endereço", linhaEndereco(usuario), true)}
      ${itemFicha("Empresa", texto(usuario.company?.name))}
      ${itemFicha("Site", siteHtml)}
    </div>
    ${frase}
  `;
}

function htmlPista(usuario) {
  return `
    <p class="pista">
      O número <strong>${usuario.id}</strong> saiu do primeiro JSON.
      Ele entrou no segundo pedido como <code>userId</code>.
    </p>
  `;
}

function htmlPosts(posts) {
  if (posts.length === 0) {
    return `<p class="muted">Nenhuma publicação para esta pessoa.</p>`;
  }

  const itens = posts
    .map(
      (post) => `
        <li>
          <span class="post-id">#${post.id}</span>
          <h4>${escapar(post.title)}</h4>
          <p>${escapar(post.body)}</p>
        </li>
      `,
    )
    .join("");

  return `
    <div class="secao-titulo">
      <h3>Publicações</h3>
      <span>${posts.length}</span>
    </div>
    <ol class="posts">${itens}</ol>
  `;
}

function htmlJson(usuario) {
  return `
    <details class="json">
      <summary>JSON usado nesta ficha</summary>
      <pre>${escapar(JSON.stringify(usuario, null, 2))}</pre>
    </details>
  `;
}

function desenharDetalheVazio(painel) {
  painel.innerHTML = `
    <div class="vazio-card">
      <p class="selo">Próximo passo</p>
      <h2>Escolha uma pessoa</h2>
      <p>O clique pega o id que veio no JSON e pede as publicações dessa pessoa.</p>
      <code class="exemplo">GET /posts?userId=1</code>
    </div>
  `;
}

function desenharDetalhe(painel, { usuario, posts = [], carregando = false, erro = "" }) {
  let miolo = htmlPista(usuario);

  if (carregando) {
    miolo += `<p class="carregando">Buscando publicações…</p>`;
  } else if (erro) {
    miolo += `<p class="falha">${escapar(erro)}</p>`;
  } else {
    miolo += `${htmlPosts(posts)}${htmlJson(usuario)}`;
  }

  painel.innerHTML = `<article class="ficha-card">${htmlTopo(usuario)}${miolo}</article>`;
}

return {
  desenharCarregando,
  desenharErro,
  desenharLista,
  desenharDetalheVazio,
  desenharDetalhe,
};
})();
