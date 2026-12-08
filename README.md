# Consumo de API

Página de estudo que lê uma API pública e usa o JSON na tela. Não há framework, `package.json` nem chave de acesso.

## Ferramentas e versões

| Ferramenta | Versão | Para que serve |
| --- | --- | --- |
| Python | 3.13.15 | Sobe o servidor local com `py -m http.server` |
| `http.server` | biblioteca padrão do Python 3.13.15 | Entrega os arquivos em `http://127.0.0.1:5500` |
| HTML | 5 | Estrutura da página |
| CSS | sem pré-processador | Aparência em `css/styles.css` |
| JavaScript | do navegador, sem compilador | Pedido com `fetch` e montagem da tela |
| JSONPlaceholder | serviço público, sem versão fixada | `https://jsonplaceholder.typicode.com` |
| Google Fonts | sem versão fixada no projeto | Fraunces, IBM Plex Mono e Outfit |

O Python 3.13.15 é o interpretador deste computador, conferido com `py -3 --version`. Qualquer Python 3 serve a página do mesmo jeito, porque o `http.server` faz parte da biblioteca padrão.

O navegador precisa ser atual e aceitar `fetch`. Edge, Chrome e Firefox servem. Abrir o `index.html` direto também funciona. O servidor local é opcional.

## Abrir

Na pasta do projeto:

```powershell
py -m http.server 5500
```

Se `py` não existir, use `python -m http.server 5500`.

Abra [http://127.0.0.1:5500](http://127.0.0.1:5500). Também dá para abrir o `index.html` direto no navegador.

## Como o código se divide

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura da página |
| `css/styles.css` | Aparência |
| `js/api.js` | Pedidos HTTP. É o único arquivo que fala com a rede |
| `js/render.js` | Transforma os objetos em HTML |
| `js/main.js` | Busca, filtro, clique e o que fazer quando a resposta chega |

## Fluxo

1. `main.js` chama `listarUsuarios()`.
2. `api.js` faz `GET /users` e devolve objetos.
3. `render.js` monta um cartão por pessoa.
4. A busca filtra esses objetos na página.
5. O clique envia o `id` da pessoa em `GET /posts?userId=...`.

A faixa escura no topo mostra a URL do pedido e, em seguida, o que voltou.
