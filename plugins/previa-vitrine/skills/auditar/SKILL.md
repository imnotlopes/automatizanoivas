---
name: auditar
description: Audita uma previa antes de publicar: armadilhas de codigo, contraste, placeholders que sobraram, SEO em duas camadas e rewrite de SPA, mais o roteiro do que so o olho pega no navegador. Use quando o pedido for "revisa antes de publicar", "confere o site", "esta pronto para subir?", "audita a previa".
---

# Auditar

Duas camadas: o que da para verificar lendo arquivo, que e script, e o que so
aparece no navegador, que e roteiro.

---

## 1. Por leitura de arquivo

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/auditar.mjs"
node "${CLAUDE_PLUGIN_ROOT}/scripts/tokens.mjs" --css src/index.css
npm run lint && npm run build
```

O `auditar.mjs` sai com codigo 1 se houver ERRO, e 0 se so houver AVISO. Ele
verifica:

| verificacao | por que importa |
| --- | --- |
| hex dentro de variavel de cor | o modificador de alfa falha em silencio |
| `<alpha-value>` no tailwind.config | mesma coisa, do outro lado |
| WhatsApp placeholder | o site inteiro converte para um numero morto |
| `SITE_URL` provisorio e dominio no index.html | canonicas e Open Graph errados |
| cidade vazia | sem ela nao ha SEO local, e o mapa aponta para outra rua |
| limpeza das meta `data-seo-estatico` | sem ela ficam duas descriptions e o Google le a generica |
| `og:image` e `og:url` relativos | robo de preview nao resolve caminho relativo |
| `rewrites` no vercel.json | sem ele, F5 numa rota interna da 404 |
| `duration-DEFAULT` no JSX | quebra o build com "class does not exist" |
| icone de marca importado do lucide | o import nao existe mais e quebra o build |
| `overflow-x: hidden` na raiz | quebra o `position: sticky` do cabecalho |
| dimensao em `vw` | `100vw` inclui a barra de rolagem e estoura de lado |
| foto em `src/assets` | caminho em texto vira link quebrado no build |
| `og-image.jpg` ausente | em WebP o preview sai sem imagem |
| depoimento sem marca de origem | depoimento inventado nao se conserta depois |

Um erro que o script nao inventa contexto: se ele apontar depoimento sem marca de
origem e os depoimentos forem reais, ignore o aviso. Se forem rascunho, o
comentario no topo do arquivo precisa dizer isso.

---

## 2. No navegador

Isto nao se automatiza aqui, e e onde os problemas reais aparecem.

**Rolagem lateral.** Abra com `?overflow` na URL, em 375, 768 e 1440. O modulo de
diagnostico desenha um painel listando os elementos que passam da largura da
viewport, contorna em vermelho os nao contidos e tenta rolar a pagina para provar
se ela de fato se move. Ele e carregado por import dinamico, entao visitante
nenhum baixa esse chunk.

**Teclado.** Navegue o menu, os filtros, a galeria e o lightbox so pelo Tab. O
lightbox precisa fechar no ESC, andar com as setas e devolver o foco para onde
estava. O anel de foco precisa aparecer nas secoes claras **e** nas escuras.

**Movimento reduzido.** Ligue `prefers-reduced-motion` no sistema e recarregue. O
hero para de girar e fica na primeira foto, inteiro. Nada pode sumir da tela: o
reveal on scroll precisa falhar mostrando o conteudo, nao escondendo.

**O corte 3:4.** Passe pela home e pelo catalogo olhando cabeca e barra. Foto
quadrada perde 25% da largura nesse corte.

**O preview de link.** Cole a URL numa conversa de WhatsApp de verdade. Preview
generico em toda pagina e o limite conhecido do molde; preview sem imagem
nenhuma e bug, e quase sempre e og-image em WebP ou URL relativa.

**O WhatsApp.** Clique no botao de uma peca e confira se a mensagem chega com o
nome dela dentro. Se o numero veio de print em baixa resolucao, confirme digito
por digito antes de entregar.

---

## 3. O relatorio de entrega

Feche com uma lista honesta do que ficou em aberto, separando duas coisas:

- **o que depende so da cliente**: numero real, cidade, respostas do FAQ,
  depoimentos, quais pecas ainda estao no acervo, autorizacao das fotos de
  pessoas;
- **o que e limite conhecido do molde**: preview por peca ao compartilhar link,
  que exige pre-renderizar as rotas no build.

Cada item com o arquivo onde mora e a consequencia de nao resolver. Essa lista
vai para a secao "antes de publicar" do README, e nao so para a conversa.
