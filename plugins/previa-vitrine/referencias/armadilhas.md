# Armadilhas

Todas ja custaram tempo em algum projeto deste molde, e voltariam a custar.
`scripts/auditar.mjs` verifica as que dao para verificar por leitura de arquivo.
As outras estao aqui porque so o olho pega.

---

## Alpha modifier com hex falha em silencio

A pior delas, porque nao aparece em erro nenhum, so no visual.

```css
/* certo */
--preto-rgb: 13 13 13;
--preto: rgb(var(--preto-rgb));
```

```ts
/* tailwind.config.ts */
preto: 'rgb(var(--preto-rgb) / <alpha-value>)'
```

Com hex dentro da variavel, `text-preto/70` e `bg-creme/50` sao silenciosamente
ignorados: saem solidos ou transparentes, sem aviso no console. Um projeto foi
construido inteiro com hex antes de isso ser descoberto, e metade dos gradientes
e sobreposicoes estava invisivel.

Conversor de bolso, no console do navegador:

```js
const canais = (hex) =>
  hex.replace('#', '').match(/../g).map((p) => parseInt(p, 16)).join(' ')

canais('#0D0D0D') // "13 13 13"
```

---

## `tailwind.config.ts` nao recarrega a quente

Mudou o config, reinicie o `npm run dev`. Sem isso a alteracao parece nao ter
efeito e leva a diagnostico errado: voce vai procurar o bug no lugar errado.

---

## `duration-DEFAULT` nao e classe

Uma chave `DEFAULT` em `transitionDuration` alimenta o atalho `transition`, mas
nao gera `duration-DEFAULT`. Usar essa classe no JSX quebra o build com "class
does not exist". As duracoes usadas no JSX precisam de nome proprio:
`duration-base`, `duration-lenta`.

---

## `overflow-x: clip`, e nao `hidden`, no `html`

`overflow: hidden` na raiz transforma o elemento em container de rolagem e quebra
o `position: sticky` do cabecalho. `clip` prende a largura sem esse efeito
colateral.

Ressalva: o Safari anterior a 16 ignora `clip`, entao isso e uma barreira, nao a
unica. A contencao de verdade fica na origem, com `overflow-hidden` em todo bloco
que rola de lado.

---

## Nunca dimensione elemento em `vw` dentro de container rolavel

`100vw` inclui a barra de rolagem e vira estouro horizontal. Os cards de
carrossel usam `rem`.

---

## `backdrop-filter` cria bloco de contencao para `fixed`

Um `<header>` com `backdrop-blur` faz com que qualquer descendente
`position: fixed` se posicione pelo cabecalho, nao pela viewport. O painel do
menu mobile com `bottom-0` abre com a altura do cabecalho. A saida e ele ser
irmao do `<header>`, nao filho.

---

## iOS Safari dimensiona iframe pelo conteudo

E ignora largura percentual. O contorno usado nos iframes do molde e
`w-px min-w-full` mais um invólucro com `overflow-hidden`.

---

## A capa de Short do YouTube mente

`oardefault.jpg` responde **200** com um placeholder cinza de 120x90 para video
sem capa vertical, entao `onError` nunca dispara. A deteccao real e testar
`naturalWidth <= 120` no `onLoad`.

---

## `lucide-react` 1.x nao tem icone de marca

Os logotipos de terceiros (Instagram, WhatsApp) foram removidos da biblioteca por
questao de marca registrada. `import { Instagram } from 'lucide-react'` nao existe
mais e quebra o build. Os dois glifos vivem desenhados em
`src/components/icones.tsx`, com a mesma interface dos icones do lucide (`size`,
`strokeWidth`, `className`) para serem intercambiaveis no JSX.

---

## `.extract()` encadeado no sharp estoura

Ao recortar logo ou foto depois de outra operacao, materialize o buffer entre uma
etapa e outra em vez de encadear tudo numa cadeia so.

---

## Duas `<meta name="description">` anulam o SEO por rota

Se a limpeza das tags `data-seo-estatico` nao rodar em `main.tsx` antes do
primeiro render, o documento fica com duas descriptions e o Google considera a
primeira, que e a estatica e generica. As descricoes por pagina seriam escritas
e ignoradas.

---

## Estado de hover tambem precisa passar em contraste

O erro concreto: o hover do botao de acao escurecia o fundo **e** clareava o
texto ao mesmo tempo. Dava 3,2:1 e reprovava. Mantendo o texto escuro, o mesmo
estado entrega 5,6:1.

O acento quase sempre reprova como texto sobre o fundo claro. Um dourado tipico
da 2,2:1, e a versao escura dele 3,2:1. Os dois reprovam em corpo de texto, que
exige 4,5:1. Por isso o acento fica restrito a logotipo, acao primaria e uma
palavra sobre o escuro.

Contorno de foco em `currentColor` resolve o site que tem secoes claras e secoes
escuras: cor fixa some em metade delas.

---

## Nao rode substituicao em massa sobre a pasta inteira

Um script de limpeza de pontuacao escrito para varrer `.` alterou tambem os
documentos de origem do cliente, que nao eram para ser tocados. Em outro projeto,
um regex mal escapado rodado pelo PowerShell corrompeu sete arquivos de uma vez.

Restrinja o alvo a `src/`, `scripts/` e aos arquivos que voce mesmo escreveu, e
faca isso com o repositorio ja inicializado, para haver como reverter.

---

## Diagnostico de rolagem lateral

`src/lib/diagnosticoOverflow.ts` e carregado por `?overflow` na URL, por import
dinamico, entao vira um chunk de 2 kB que visitante nenhum baixa. Ligado, desenha
um painel na propria tela listando os elementos que passam da largura da
viewport, contorna em vermelho os nao contidos e tenta rolar a pagina para provar
se ela de fato se move.

Existe porque houve relato de rolagem lateral no aparelho da cliente que nao se
reproduzia em teste. Quando o problema for confirmado resolvido, o arquivo, a
chamada em `main.tsx` e a secao do ARQUITETURA podem sair.
