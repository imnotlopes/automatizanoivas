# Decisoes de conteudo

O codigo do molde ja esta resolvido. O que estraga uma previa e o conteudo:
texto que a cliente nao reconhece como dela, e dado inventado que ninguem
conserta depois de publicado.

---

## A regra que vale para tudo

**Dado que falta nao vira dado inventado.**

Cinco coisas nunca sao preenchidas com exemplo plausivel:

| dado | por que |
| --- | --- |
| depoimento com nome de pessoa | e fabricar cliente. Nao se conserta depois |
| nota e quantidade de avaliacoes | dado estruturado com nota inventada e o que o Google trata como manipulacao |
| prazo, politica de ajuste, antecedencia | sao exatamente as tres coisas que a cliente cobra depois |
| preco | muda mais rapido que o site, e numero errado em vitrine vira discussao no balcao |
| cidade | busca local aponta para o lugar errado, e o mapa leva a cliente para outra rua |

O que fazer no lugar: array vazio, comentario `TODO` no topo do arquivo, linha na
tabela "antes de publicar" do README, e a secao devolvendo `null` enquanto nao
houver dado.

Isso cria um problema pratico: secao vazia some, e o que some e esquecido. A
saida e um componente `AvisoPendente` que separa os dois publicos. Em
`npm run dev` a secao mostra um painel dizendo o que falta e em qual arquivo. No
build, `import.meta.env.DEV` e `false`, o componente devolve `null` e o bundler
corta o bloco inteiro. Da para confirmar com um `grep` no `dist/`. O visitante
nao ve nada, e quem esta montando o site nao esquece.

---

## O nome da peca

A convencao muda com o modelo de negocio, e e a decisao que separa uma previa boa
de uma estranha.

**Sob medida, peca unica: o titulo e o nome da cliente.** Nao "Vestido de noiva
em renda". Cada peca foi feita para uma pessoa, e o site fica mais forte dizendo
isso. Os arquivos de imagem seguem o mesmo padrao, `cliente-estilo.webp`, o que
faz o nome do arquivo carregar o dado em vez de depender so do codigo.

**Aluguel ou acervo: o titulo descreve a peca.** A mesma peca e provada e alugada
por varias pessoas, e batiza-la com o nome de uma delas seria errado com todas as
outras. Entao o nome e cor, tecido aparente ou o detalhe que distingue no cabide:
"Lilas Capa", "Veludo Preto", "Azul Dois em Um".

**Locacao de ambiente: o titulo e o que se ve na foto.** Quem procura decoracao
busca pelo objeto. E a unidade do catalogo e o ambiente montado, nao a peca
avulsa: "Arco de flores e pampas", nao "arco mais 12 rosas mais 2 cestas".
Listar peca avulsa exigiria acervo catalogado, que e outro projeto.

No aluguel, o slug carrega a categoria. `festa-rosa-tule` e `debutante-rosa-tule`
sao pecas diferentes com o mesmo nome de exibicao: sem o prefixo os enderecos
colidem e o segundo sobrescreve o primeiro em silencio.

---

## A descricao

Diz **so o que a foto sustenta**: cor, corte, decote, formato da saia, o que
compoe o ambiente. Para em cima disso.

Nao cita tecido quando nao ha certeza. Chamar de cetim o que talvez seja crepe e
pior do que nao dizer, ainda mais numa peca que a pessoa vai provar. Quando as
fotos vieram do Instagram e nao de uma ficha, da para afirmar cor, corte e tecido
aparente, e nao da para afirmar composicao, numeracao ou origem.

---

## O campo sensivel

Quase todo negocio deste tipo tem um eixo que pesa mais que o resto na decisao da
cliente: sob medida contra aluguel, venda contra locacao, pronto contra
encomenda.

Esse campo costuma ser **atribuido a partir da foto, nao apurado**. Quando for o
caso, sinalize no topo do arquivo de dados e no README, e diga isso ao usuario ao
entregar. Que a loja aluga pode ser fato; qual peca especifica e de aluguel,
normalmente nao e.

Se a marca nova nao tem um eixo assim, remova o campo em vez de deixa-lo mentindo.

---

## Texto institucional e manifesto

Escrito por voce, ele nao e a voz dela, e isso precisa estar dito. Duas regras:

**Terceira pessoa quando o texto e seu.** Um manifesto em primeira pessoa
reaproveitado de outro projeto, com o nome trocado no fim, vira depoimento falso.

**Frase da bio pode ser citada como e.** Se a marca tem uma frase propria no
Instagram, ela entra sem pontuacao acrescentada e vale mais que qualquer texto
escrito aqui. Quando o texto for fala real de gente de verdade, a marcacao certa
e `<blockquote>` com `<cite>`.

Sinalize em comentario no topo do arquivo que o texto e rascunho ate a cliente
confirmar.

---

## Mensagem de WhatsApp

Cada botao manda uma frase diferente, e a pagina do produto manda o nome do item
dentro dela. Quem recebe ja sabe do que a pessoa esta falando.

```tsx
linkWhatsApp(`Ola! Vim pelo site e tenho interesse no vestido "${peca.nome}".`)
```

O numero fica em formato internacional, so digitos: `55` mais DDD mais numero,
sem sinal de mais, espaco, parentese ou traco.

Enquanto o numero for placeholder, o cabecalho mostra o rotulo "WhatsApp" no
lugar do numero fake:

```ts
const numeroDefinido = !/^0+$/.test(brand.whatsapp.replace(/^55/, ''))
const rotuloContato = numeroDefinido ? brand.whatsappExibicao : 'WhatsApp'
```

Numero lido de print de cartao em baixa resolucao merece aviso explicito no
README: um digito errado derruba o contato do site inteiro.

---

## Fotos que nao entram

- com marca d'agua de outra empresa. O perfil traz repostagem de referencia, e
  publicar aqui apresenta o trabalho de terceiro como sendo da cliente;
- com texto de story sobreposto. O site tem tipografia propria, e legenda dentro
  do card briga com ela;
- flyer, print e icone de destaque do perfil;
- foto de pessoa identificavel sem autorizacao confirmada. Vale perguntar antes
  de publicar mosaico de casamento.

Nome de casal so aparece quando veio junto com a foto. Campo vazio esconde a
legenda, que e melhor do que chutar o nome de alguem.
