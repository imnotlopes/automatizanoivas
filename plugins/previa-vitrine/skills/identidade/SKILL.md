---
name: identidade
description: Troca a identidade visual de uma previa (paleta, tipografia, acento, logo) com contraste medido por script em vez de escolhido no olho. Use quando o pedido for "troca as cores para a marca X", "aplica a identidade da loja", "o acento agora e vinho", "muda a fonte do site", ou dentro do pipeline da skill nova-previa.
---

# Identidade

Tres arquivos, e so eles: `src/index.css` (os tokens), `tailwind.config.ts` (o
mapa para as utilities, sem cor nenhuma declarada) e `index.html` (o link do
Google Fonts e as meta estaticas).

Se voce precisou abrir um componente para trocar cor, alguma coisa escapou da
camada de tokens.

---

## 1. Cores em trio de canais, nunca hex

```css
--preto-rgb: 13 13 13;           /* trio de canais, sem virgula */
--preto: rgb(var(--preto-rgb));  /* versao pronta para CSS puro */
```

```ts
/* tailwind.config.ts */
preto: 'rgb(var(--preto-rgb) / <alpha-value>)'
```

Com hex dentro da variavel, `text-preto/70` e `bg-creme/50` falham em silencio:
saem solidos ou transparentes, sem erro no console. Um projeto inteiro foi
construido assim antes de isso ser descoberto, e metade dos gradientes estava
invisivel.

Conversao rapida:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/tokens.mjs" --hex "#8E1226" "#F3F2F1"
```

Ele devolve a razao de contraste e ja imprime o trio de canais para colar.

---

## 2. O conjunto a trocar

| token | papel | como escolher |
| --- | --- | --- |
| base escura | texto e fundos escuros | quase preto, levemente quente. Preto puro endurece a pagina |
| base escura alt | superficie elevada no escuro | 8 a 12 pontos acima da base |
| fundo claro | fundo padrao | off-white, nunca branco puro. Branco puro cansa e some contra as fotos |
| branco | superficie elevada no claro | `255 255 255` |
| cinza | apoio sobre o claro | o mais claro que ainda cumpre 4,5:1 sobre o fundo claro |
| cinza claro | apoio sobre o escuro | o mais escuro que ainda cumpre 4,5:1 sobre a base |
| borda e borda escura | filetes | um passo abaixo do fundo, um passo acima da base |
| acento | a cor da marca | ver secao 3 |
| acento claro | realce do acento sobre o escuro | versao clara, para leitura |
| acento fundo | hover da acao primaria | versao escura do acento |

**Renomeie os tokens para a cor real.** `--ouro` que virou verde e pior do que
nome generico: em tres meses ninguem lembra. Renomear toca tres lugares, nesta
ordem: a declaracao em `index.css`, o mapa de `colors` em `tailwind.config.ts`,
e os componentes.

Se a paleta for quente, nao deixe um cinza neutro sobrando. Cinza neutro sobre
foto de tecido da aparencia corporativa, que e o oposto do que um atelie precisa
transmitir.

---

## 3. A regra do acento

O aprendizado mais caro destes projetos.

A primeira versao de um deles espalhou o acento por eyebrow, filete, icone,
numero, selo e link de toda secao. Passava na regra 90/10 medida por area,
porque o acento nunca foi fundo de bloco, mas o olho lia "site dourado".
**Quando o acento aparece em tudo, ele deixa de acentuar qualquer coisa.**

A regra que ficou:

> O acento aparece em tres lugares, e so neles:
> 1. o logotipo, no cabecalho e no rodape;
> 2. a acao primaria: `.btn-primario` e o botao flutuante de contato;
> 3. uma palavra em cada um dos dois titulos grandes, sempre sobre o escuro.
>
> Mais o item ativo do menu e o anel de foco, que sao estado, nao enfeite.
> Todo o resto e neutro.

Uma excecao razoavel: o chip de filtro ativo. Numa fila de seis botoes iguais, o
preenchimento sozinho demora a ser lido, e a cor resolve num relance. Se abrir
essa excecao, feche outra.

Note quem nao entra: o filete sob os titulos. Ele se repete em toda secao, e um
acento que aparece vinte vezes por pagina deixa de ser acento.

Auditoria no console do navegador, com os valores da marca nova:

```js
const tons = /rgb\(142, 18, 38\)|rgb\(201, 96, 109\)|rgb\(107, 13, 28\)/
;[...document.querySelectorAll('body *')].filter((e) => {
  const cs = getComputedStyle(e)
  return tons.test(cs.color + cs.backgroundColor + cs.borderTopColor)
})
```

Na home isso deve devolver por volta de seis nos: os dois `<em>` e os botoes de
acao. Se devolver trinta, o acento vazou.

---

## 4. Contraste se mede

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/tokens.mjs" --css src/index.css
```

A tabela e o produto cartesiano dos tokens, nao a lista de usos reais: um par
reprovado so e problema se aquele par existir no site.

O que quase sempre reprova, e voce precisa saber de antemao:

- **acento como texto sobre o fundo claro.** Um dourado tipico da 2,2:1, e a
  versao escura dele 3,2:1. Os dois reprovam em corpo de texto. Por isso o
  acento fica restrito as tres situacoes acima;
- **o estado de hover do botao primario.** O erro concreto: escurecer o fundo e
  clarear o texto ao mesmo tempo. Da 3,2:1. Mantendo o texto escuro, o mesmo
  estado entrega 5,6:1. Meca com `--hex`;
- **a borda do botao de contorno.** Ali o traco e a unica coisa que identifica o
  controle, entao ele precisa de 3:1 pela WCAG 1.4.11. Borda em tom decorativo
  nao serve.

O anel de foco em `currentColor` resolve o site que tem secoes claras e secoes
escuras. Cor fixa some em metade delas, e costuma sumir justamente na faixa
escura, onde ficam os CTAs.

---

## 5. Tipografia

O que troca: as familias. O que nao troca:

- o **par serif nos titulos e sans no corpo**. E ele que carrega a sensacao de
  editorial caro. Sans nos dois lugares achata o site;
- a **caixa alta com tracking largo** em eyebrow, botao e menu. E a assinatura
  tipografica;
- a **escala em `clamp()`**, de h1 a h6. O tipo cresce com a tela sem nenhum
  breakpoint de tipografia.

Ao trocar a fonte, atualize o `<link>` do Google Fonts no `index.html` junto, e
confira o peso: uma serif de eixo optico pede 400 nos titulos, e uma mais fina
pode pedir 300. Garamond em corpo alto com tracking positivo desmancha a
palavra: titulo grande anda com tracking levemente negativo.

Duas armadilhas de idioma que so aparecem em portugues:

- **acentos altos.** Algumas serifadas desenham o circunflexo destacado, e
  "atelie" abre metade dos titulos deste tipo de site. Em ingles quase nao
  aparece; aqui aparece o tempo todo. Se a fonte fizer isso, troque por outra da
  mesma linhagem com diacritico assentado;
- **caixa alta como padrao de titulo achata a hierarquia.** Se todo h1 a h6 sair
  em versalete espacado, o h1 do hero e o h3 do card ficam com o mesmo
  tratamento e so mudam de corpo. Caixa alta com espacejamento largo serve para
  eyebrow, botao, navegacao e rotulo pequeno. Titulo de conteudo fica em caixa
  normal, na serifada.

---

## 6. Forma

`border-radius: 0` em tudo: card, imagem, botao, filtro, input, mapa, selo,
indicador. A unica excecao e o botao flutuante de contato, redondo por convencao
da plataforma.

Auditoria de um comando, no console:

```js
;[...new Set([...document.querySelectorAll('body *')]
  .map((e) => getComputedStyle(e).borderTopLeftRadius))]
// esperado: ['0px', '9999px'], e o 9999px so no botao flutuante
```

Se a marca pedir cantos arredondados, saiba que isso muda o genero do site:
fica mais proximo, mais macio, menos editorial. E decisao, nao detalhe.

Sombras quase invisiveis, 5% e 7%. O que separa os blocos e espaco e filete, nao
elevacao.

---

## 7. A logo

O arquivo que chega costuma ser a foto de perfil do Instagram, 150 px, quadrada e
com o desenho ocupando um pedaco pequeno do meio. Usada direto com `h-14 w-auto`,
o navegador reserva o quadrado inteiro e o desenho sai com 18 px de altura.

`npm run logo` recorta a moldura transparente e gera a versao na proporcao real,
que ai pode ser dimensionada so pela altura. **Rode de novo toda vez que a logo
mudar.**

Quando a arte nao aguenta o cabecalho, a saida e tipografica: o cabecalho usa a
fonte do site, que e nitida em qualquer tela, e a logo aparece inteira no rodape,
onde cabe maior. Se a logo for um emblema e nao um lettering, o nome vai escrito
ao lado dele, porque as palavras de dentro do emblema ficam com 8 px e nao se
leem.

Para recolorir line art, monte "retangulo de cor solida mais mascara alfa" em vez
de clarear o arquivo. Quem carrega o desenho e o alfa, nao a cor, e assim a borda
sai limpa, sem franja.
