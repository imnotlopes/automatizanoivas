---
name: catalogo
description: Importa um dump de fotos (Instagram, WhatsApp, pasta da cliente), normaliza para 3:4 em WebP e monta o catalogo em src/data com nomes, categorias e dimensoes reais. Use quando o pedido for "adiciona essas fotos ao site", "monta o catalogo", "importa as fotos do Instagram", "cadastra as pecas novas".
---

# Catalogo

Duas metades: preparar os arquivos, que e script, e nomear as pecas, que e
decisao de conteudo e nao se automatiza.

---

## 1. Preparar os arquivos

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/normalizar-fotos.mjs" --origem "<pasta do dump>" --destino public/pecas --seco
```

O `--seco` lista o que entraria e o que seria descartado, sem escrever nada.
Confira e rode de novo sem ele.

O script descarta duplicata por hash e arquivo menor que 400 px (avatar e icone
de interface vem junto no download), corta tarja gravada no arquivo, preenche
ate 3:4 com uma versao desfocada e escurecida da propria foto quando ela e mais
vertical que isso, limita o lado maior a 1400 px e converte para WebP.

Ele deixa um `fotos.json` com a ordem, as dimensoes finais e o que foi feito em
cada foto. E por ali que voce escolhe o que entra.

**Preencher, e nao cortar, e a decisao que importa.** Uma foto 1:2,6 num corte
3:4 mostra so 51% de si mesma, o que na pratica corta cabeca e barra do vestido.
Um caso pede o contrario: foto que ja veio com tarja branca ou preta gravada.
Preencher em cima da tarja soma moldura a moldura, e ali a saida e o trim, que o
script ja tenta.

Ficam de fora do catalogo, e isso e olho, nao script:

- foto com marca dagua de outra empresa. Repostagem de referencia publicada aqui
  apresenta trabalho de terceiro como sendo da cliente;
- foto com texto de story sobreposto. O site tem tipografia propria, e legenda
  dentro do card briga com ela;
- flyer, print, icone de destaque do perfil.

Se as fotos vierem com nome de CDN e voce precisar de rastreabilidade, guarde o
`fotos.json` versionado: ele e o de-para entre o arquivo de origem e o que foi
publicado.

---

## 2. Nomear

A convencao muda com o modelo de negocio, e errar aqui e o erro mais caro do
catalogo.

| negocio | o titulo e | exemplo |
| --- | --- | --- |
| sob medida, peca unica | o nome da cliente que vestiu | "Kelly" |
| aluguel ou acervo | cor, tecido aparente ou o detalhe que distingue no cabide | "Lilas Capa" |
| locacao de ambiente | o que se ve na foto | "Arco de flores e pampas" |

No sob medida, cada peca foi feita para uma pessoa, e o site fica mais forte
dizendo isso. No aluguel, a mesma peca e provada por varias, e batiza-la com o
nome de uma delas seria errado com todas as outras.

No aluguel, o slug carrega a categoria: `festa-rosa-tule` e
`debutante-rosa-tule` sao pecas diferentes com o mesmo nome de exibicao, e sem o
prefixo os enderecos colidem e o segundo sobrescreve o primeiro em silencio.

A descricao diz so o que a foto sustenta: cor, decote, corte, formato da saia.
Nao cite tecido sem certeza. Chamar de cetim o que talvez seja crepe e pior do
que nao dizer, ainda mais numa peca que a pessoa vai provar.

Nao ha preco em lugar nenhum do site.

---

## 3. A forma do dado

```ts
{
  slug: 'festa-lilas-capa',        // vira a URL /peca/festa-lilas-capa
  nome: 'Lilas Capa',
  categoria: 'festa',              // union type, nao string solta
  descricao: 'Tule lilas com capa fluida presa aos ombros',
  imagens: ['/pecas/festa/lilas-capa.webp', '/pecas/festa/lilas-capa-2.webp'],
  largura: 1050, altura: 1400,     // dimensoes reais, contra layout shift
  destaque: true,                  // opcional, aparece na home
}
```

Adapte o **vocabulario** antes de preencher. Numa decoradora, `peca` vira
`ambiente` e a categoria descreve parte da festa, nao tipo de evento: um arco
serve a casamento e a aniversario, e categorizar por ocasiao duplicaria metade do
catalogo. Numa arquiteta, vira `projeto` e `residencial | comercial`.

Se o negocio tiver um eixo que pesa na decisao da cliente (sob medida contra
aluguel, venda contra locacao), ele vira um campo. Se nao tiver, remova o campo
em vez de deixa-lo mentindo. Quando o valor for atribuido a partir da foto e nao
apurado, diga isso em comentario no topo do arquivo e no README.

---

## 4. Os derivados, no fim do mesmo arquivo

```ts
export const pecasDestaque          // filtra destaque: true
export const categoriasDisponiveis  // so categorias que tem item
export const categoriasVitrine      // capa e contagem, para a home
export function pecasPorCategoria(c)
export function buscarPeca(slug)
export function pecasRelacionadas(peca)
```

Ninguem mantem lista de categoria em dois lugares. Acrescentar um item de
categoria nova faz aparecer sozinho o chip no filtro, o card na vitrine da home e
o item no menu do cabecalho. Categoria que ficou sem peca some sozinha.

---

## 5. Fechar

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/catalogo-dimensoes.mjs" --arquivo src/data/pecas.ts
```

Preenche `largura` e `altura` com os valores reais, avisa qual caminho nao existe
em `public/` e lista as fotos que estao fora de 3:4, dizendo quanto o card vai
cortar em cada uma. Ele sai com erro se algum caminho estiver quebrado.

Depois: `npm run dev`, abra `/catalogo`, e confira filtro, contagem e o corte das
fotos com o olho.
