---
name: nova-previa
description: Cria a previa completa de um site vitrine para uma marca nova (atelie de noiva, loja de aluguel de vestidos, decoracao de festa, ou qualquer negocio que fecha no WhatsApp), duplicando o molde React + Vite + Tailwind, trocando identidade e conteudo, e auditando antes de publicar. Use quando o pedido for "faz uma previa para a loja X", "novo site vitrine", "duplicar o molde para a marca Y", "monta o site do atelie da Z".
---

# Nova previa

Pipeline completo. Do briefing ao build limpo, sem prompt manual em cada etapa.

O molde e uma **vitrine estatica**: sem carrinho, checkout, preco, estoque, login
ou CMS. O produto e exibido e a conversa continua no WhatsApp com a mensagem ja
preenchida. Se o negocio novo precisa de qualquer uma dessas coisas, pare e diga
ao usuario que este molde nao serve, antes de copiar nada.

Leia `${CLAUDE_PLUGIN_ROOT}/referencias/molde.md` antes da FASE 1, e
`${CLAUDE_PLUGIN_ROOT}/referencias/armadilhas.md` antes de escrever qualquer
linha de CSS ou de componente.

---

## FASE 0. Briefing e localizacao do molde

Faca **uma** rodada de perguntas, com AskUserQuestion, cobrindo o que nao da para
inferir. Nao pergunte o que a pasta de fotos ja responde.

O minimo que voce precisa antes de copiar:

| campo | por que trava o resto |
| --- | --- |
| nome da marca e como ela assina | vira `brand.ts`, titulos, rodape, og-image |
| segmento e modelo de negocio | decide o vocabulario do catalogo (peca, vestido, ambiente, projeto) e se e venda, aluguel ou sob medida |
| onde estao as fotos | sem fotos nao ha catalogo, e o hero fica vazio |
| arquivo da logo, se existir | decide se o cabecalho usa imagem ou tipografia |
| cor da marca | e o acento, e ele so entra em tres lugares (ver FASE 2) |
| WhatsApp, Instagram, endereco, cidade | o site inteiro converte para o WhatsApp; sem cidade nao ha SEO local |

O que **nao** pergunte, porque o molde ja decidiu: stack, versao do Tailwind,
biblioteca de componentes, raio de canto, formato das rotas.

### Escolher entre os dois moldes

Ha **dois** projetos que servem de base, e so eles. Os outros da pasta sao
derivados e nao devem ser copiados.

| molde | pasta | quando |
| --- | --- | --- |
| **simone** | `site ateliê` | marca sobria, preto e branco, a foto do vestido e que manda. Ja traz sitemap e JSON-LD gerados no build, secao do Google com avaliacoes e mapa, mosaico de casamentos, YouTube com fachada e o diagnostico de rolagem lateral |
| **sarah** | `site prévia ateliê sarah` | marca com cor propria e presenca editorial. Ja traz hero de tres fotos em cross-fade, cabecalho transparente, reveal on scroll, lightbox, depoimentos e diferenciais, e os scripts de logo e og-image |

Na duvida, comece pelo **simone** e transplante o hero do sarah: o esqueleto e o
mesmo nos dois, entao levar uma peca de um para o outro e copiar o componente,
o arquivo de `data/` correspondente e o trecho que o monta na pagina.

A tabela completa do que cada um tem, e as duas pecas que quase sempre valem o
transplante, estao na secao 0 de `${CLAUDE_PLUGIN_ROOT}/referencias/molde.md`.

A raiz dos moldes vem da variavel de ambiente `PREVIA_MOLDES`. Se ela nao
existir, peca o caminho da pasta que contem os dois. Nao tente reconstruir molde
do zero, e nao use um terceiro projeto como base.

---

## FASE 1. Duplicar

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/duplicar.mjs" --molde simone --destino "<pasta nova>" --nome "<slug-da-marca>"
```

`--molde` aceita `simone`, `sarah` ou um caminho completo.

O script copia, remove o que nao deve viajar (`.git`, `node_modules`, `dist`,
`acervo`, `Instagram`, `legado-html`, `.claude/settings.local.json`), reescreve o
campo `name` do `package.json` e deixa a pasta pronta para `npm install`.

Depois rode `npm install` na pasta nova. Confirme que `npm run dev` sobe antes de
seguir. Cada fase daqui em diante deixa o site rodando.

---

## FASE 2. Identidade

Chame a skill `identidade` deste mesmo plugin, ou siga o que ela descreve.

Tres regras que nao se negociam, porque sao o que segura o visual:

**As cores sao trios de canais RGB, nunca hex.** `--preto-rgb: 13 13 13`. Com hex
dentro da variavel, `text-preto/70` falha em silencio: nao da erro, nao aparece
no console, so sai solido ou transparente.

**O acento aparece em tres lugares, e so neles:** o logotipo, a acao primaria
(`.btn-primario` e o botao flutuante), e uma palavra em cada um dos dois titulos
grandes, sempre sobre o fundo escuro. Mais o item ativo do menu e o anel de foco,
que sao estado, nao enfeite. Acento em eyebrow, filete, icone, numero e selo faz
o olho ler "site colorido" e o acento deixa de acentuar.

**Contraste se mede, nao se olha.** Rode:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/tokens.mjs" --css src/index.css
```

Ele le os tokens, calcula todos os pares e reprova os que ficam abaixo de 4,5:1
em texto de corpo, 3:1 em texto grande e em indicador de foco. Estado de hover
tambem entra na conta: o erro classico e o hover que escurece o fundo e clareia
o texto ao mesmo tempo.

Renomeie o token de acento para a cor real. `--ouro` que virou verde e pior do
que nome generico.

Ao trocar as fontes, atualize o `<link>` do Google Fonts no `index.html` junto.
Mantenha o par serif nos titulos e sans no corpo, e o tracking largo em caixa
alta: e o que carrega a sensacao editorial.

---

## FASE 3. Fotos

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/normalizar-fotos.mjs" --origem "<pasta com as fotos>" --destino "public/pecas" --relatorio fotos.json
```

O script descarta duplicata por hash, descarta o que for menor que 400px (avatar
e icone de interface entram junto no download do Instagram), corta tarja preta ou
branca gravada no arquivo, preenche ate 3:4 com uma versao desfocada da propria
foto em vez de cortar a peca, limita o lado maior a 1400px e converte para WebP.

Ele nao renomeia sozinho: gera `fotos.json` com o caminho, as dimensoes finais e
uma miniatura de referencia. Voce olha as fotos e decide os nomes na FASE 4.

Duas coisas para conferir com o olho depois de rodar:

- foto com marca d'agua de terceiro nao entra. Repostagem de referencia no perfil
  vira trabalho da cliente se for publicada aqui;
- foto com texto de story sobreposto tambem sai: o site tem tipografia propria e
  legenda dentro do card briga com ela.

---

## FASE 4. Catalogo

`src/data/pecas.ts` e o coracao. Todo o resto do site se deriva dele: o chip do
filtro, o card da vitrine da home, o item do menu, a URL no sitemap. Ninguem
mantem lista de categoria em dois lugares.

Adapte o **vocabulario** ao negocio antes de preencher. Numa decoradora, `peca`
vira `ambiente` e `categoria` vira parte da festa. Numa arquiteta, vira `projeto`
e `residencial | comercial`. Renomear o tipo e as funcoes leva dez minutos e
deixa o codigo legivel para o proximo.

A convencao de nome muda com o modelo de negocio, e errar isso e o erro mais
caro do catalogo:

| negocio | o titulo da peca e |
| --- | --- |
| sob medida, peca unica | o nome da cliente que vestiu |
| aluguel ou acervo | a cor, o tecido aparente ou o detalhe que distingue no cabide |
| locacao de ambiente | o que se ve na foto |

No aluguel, o slug precisa carregar a categoria (`festa-rosa-tule` contra
`debutante-rosa-tule`), senao dois enderecos colidem e o segundo sobrescreve o
primeiro em silencio.

A descricao diz **so o que a foto sustenta**. Nao cite tecido que voce nao tem
certeza, nao invente composicao, numeracao ou origem. Nao ha preco em lugar
nenhum do site.

Depois de escrever o array, preencha as dimensoes reais:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/catalogo-dimensoes.mjs" --arquivo src/data/pecas.ts
```

Sem `largura` e `altura` reais o card salta enquanto a foto carrega.

---

## FASE 5. Conteudo e contato

`src/lib/brand.ts` concentra nome, contatos, endereco e navegacao. Nenhum
componente guarda telefone, arroba ou nome de empresa no meio do JSX. Se voce
precisou abrir um componente para trocar texto, alguma coisa escapou da camada
de dados: volte e mova para la.

Leia `${CLAUDE_PLUGIN_ROOT}/referencias/decisoes-de-conteudo.md` antes de FAQ,
depoimento ou
texto da pagina Sobre. O resumo:

**Dado que falta nao vira dado inventado.** Depoimento com nome de pessoa, nota
do Google, prazo de entrega e politica de ajuste sao as quatro coisas que a
cliente cobra depois e que nao se consertam depois de publicadas. Deixe o array
vazio, marque com `TODO` no topo do arquivo e liste no README. Secao sem dado
nao renderiza, e o componente `AvisoPendente` mostra o que falta em `npm run dev`
e some no build.

Placeholder que se esconde sozinho: enquanto o WhatsApp for `5500000000000`, o
cabecalho mostra o rotulo "WhatsApp" no lugar de `(00) 00000-0000`. Telefone
falso na tela e pior do que nenhum.

---

## FASE 6. Assets derivados

```bash
npm run webp    # converte o que sobrou de jpg e png, preserva og-image.jpg
npm run logo    # recorta a moldura transparente da logo para o cabecalho
npm run og      # gera og-image.jpg 1200x630 a partir da foto do hero
```

`logo` e `og` existem no molde **sarah**. Se a base foi o **simone**, copie
`scripts/logo.mjs` e `scripts/og-image.mjs` de la, junto com as duas linhas do
`package.json`.

No caminho contrario, se a base foi o **sarah**, vale trazer do **simone** o
`scripts/seo.ts` e o `pluginSeo()` no `vite.config.ts`: sem ele nao ha sitemap
nem JSON-LD, e cada peca nova fica fora do indice. Ele importa `googleNegocio`,
`categoriasDisponiveis` e `pecas`, entao os tres precisam existir com o mesmo
nome.

Rode `npm run logo` de novo toda vez que a logo mudar. Logo de 150px entregue
como quadrado transparente sai ilegivel no cabecalho se usada direto.

`og-image.jpg` fica em JPEG de proposito. Robo de preview nao le WebP de forma
confiavel, e em WebP o preview aparece sem imagem.

---

## FASE 7. Auditoria

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/auditar.mjs"
npm run lint && npm run build
```

`auditar.mjs` transforma as armadilhas documentadas em verificacao automatica:
hex dentro de variavel de cor, contraste reprovado, placeholder de WhatsApp e de
`SITE_URL` que sobrou, cidade vazia com SEO local escrito, `overflow: hidden` na
raiz, dimensao em `vw` dentro de container rolavel, `rewrites` faltando no
`vercel.json`, import de icone de marca no lucide, `duration-DEFAULT` no JSX,
`<meta>` duplicada por falta da limpeza de `data-seo-estatico`.

O que ele nao ve, e voce confere no navegador:

- 375, 768 e 1440 sem estouro horizontal (use `?overflow` na URL);
- lightbox e menu navegaveis so pelo teclado;
- `prefers-reduced-motion` ligado no sistema e o hero para de girar;
- o corte 3:4 nao decapitou ninguem.

---

## FASE 8. Publicar

Chame a skill `publicar` deste plugin. Em resumo: repositorio no GitHub, import
na Vercel, build `npm run build`, saida `dist/`, e depois do deploy o `SITE_URL`
em `brand.ts` **e** as URLs absolutas do `index.html` apontando para o dominio
real. Teste dando F5 numa rota interna e colando o link numa conversa de
WhatsApp.

---

## Entregue tambem

Ao terminar, atualize na pasta nova:

- `README.md` com a secao "antes de publicar", listando cada pendencia, o arquivo
  onde ela mora e a consequencia de nao resolver;
- `ARQUITETURA.md` com o que a adaptacao mudou em relacao ao molde, em tabela de
  antes e agora, para quem vier depois nao tentar reconciliar as duas logicas.

Os dois documentos sao parte da entrega, nao anexo.
