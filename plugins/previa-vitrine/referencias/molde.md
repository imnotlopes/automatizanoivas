# Os moldes por dentro

O que e estrutura (copiar sem pensar), o que e identidade (trocar sempre) e o
que e do negocio (avaliar caso a caso).

Convencao: **[E]** estrutural, **[I]** identidade, **[N]** do negocio.

---

## 0. Sao dois moldes, e eles se completam

Só dois projetos servem de base. Os outros da pasta sao derivados e nao devem
ser copiados.

| | **Simone** (`site ateliê`) | **Sarah** (`site prévia ateliê sarah`) |
| --- | --- | --- |
| pasta | `SITES/site ateliê` | `SITES/site prévia ateliê sarah` |
| package | `simone-sa` | `sarah-alves-atelie` |
| paleta | preto e branco estrito, sem acento | preto com acento dourado |
| tipografia | Cormorant Garamond + Instrument Sans, versalete com tracking 0.18em | Fraunces + Inter, titulo em caixa normal |
| cabecalho | sticky, opaco | fixed, transparente sobre o hero |
| hero | foto unica | tres fotos em cross-fade de 1000ms |
| origem do design | decisao direta com a cliente | `design-system.md`, fusao Milla Nova e David's Bridal |
| estado | **em producao, com dados reais** | previa, com placeholders |

O que **so o Simone tem**, e costuma ser o que falta:

| peca | arquivo | o que resolve |
| --- | --- | --- |
| sitemap, robots e JSON-LD gerados no build | `scripts/seo.ts`, plugado no `vite.config.ts` | catalogo a mao desatualiza: bastaria adicionar uma peca e esquecer do sitemap |
| avaliacoes do Google e mapa | `components/SecaoGoogle.tsx`, `data/google.ts` | prova social e SEO local, com nota e horarios do Perfil da Empresa |
| mosaico de casamentos | `components/SecaoCasamentos.tsx`, `data/casamentos.ts` | cliente real na cerimonia, que e a foto que convence |
| YouTube com fachada | `components/SecaoYoutube.tsx`, `data/youtube.ts` | thumbnail que so vira iframe depois do clique |
| manifesto | `components/SecaoManifesto.tsx` | voz da marca na home |
| diagnostico de rolagem lateral | `lib/diagnosticoOverflow.ts` | `?overflow` na URL, chunk que visitante nenhum baixa |
| porta configuravel no dev | `vite.config.ts` | `PORT` respeitado quando ha outro projeto rodando |

O que **so o Sarah tem**:

| peca | arquivo | o que resolve |
| --- | --- | --- |
| hero de tres fotos em cross-fade | `pages/Home.tsx`, `data/hero.ts` | a primeira impressao, sem parecer banner |
| cabecalho transparente sobre o hero | `components/Header.tsx` com `temHero` | hero de tela cheia |
| reveal on scroll | `components/Revelar.tsx` | entrada dos blocos, escrito para falhar bem |
| lightbox na galeria | `components/GaleriaPeca.tsx` | foto ampliada com fade, ESC, setas e devolucao de foco |
| depoimentos e diferenciais | `components/SecaoDepoimentos.tsx`, `SecaoDiferenciais.tsx`, `data/*` | prova social quando ainda nao ha Google |
| geracao de logo e og-image | `scripts/logo.mjs`, `scripts/og-image.mjs` | recorte da logo e preview de link, sempre iguais |
| dimensoes reais no catalogo | `largura` e `altura` em `data/pecas.ts` | sem layout shift |
| icones de marca desenhados a mao | `components/icones.tsx` | o lucide 1.x nao tem mais Instagram nem WhatsApp |

### Qual usar

| o caso | molde |
| --- | --- |
| a marca tem cor propria e quer presenca editorial | Sarah |
| a marca e sobria, e a foto do vestido e que manda | Simone |
| ja existe Perfil da Empresa no Google com avaliacoes | Simone, pelo `SecaoGoogle` |
| ainda nao ha prova social nenhuma | Sarah, pelos depoimentos e diferenciais |
| a cliente pediu hero grande, de tela cheia | Sarah |
| na duvida | Simone, e transplante o hero do Sarah |

### Transplantar em vez de escolher

As duas bases sao o mesmo esqueleto: mesma stack, mesmos tokens em trio de
canais, mesmo `Layout` com as secoes de fecho, mesmo SEO em duas camadas, mesmo
`vercel.json`. Levar uma peca de um para o outro e copiar o componente, o arquivo
de `data/` correspondente e o trecho que o monta na pagina.

Duas que quase sempre valem a viagem, seja qual for a base escolhida:

- **`scripts/seo.ts` do Simone**, com o `pluginSeo()` no `vite.config.ts`. Sem
  ele nao ha sitemap nem JSON-LD, e cada peca nova fica fora do indice. Ele
  importa `googleNegocio`, `categoriasDisponiveis` e `pecas`, entao esses tres
  precisam existir com o mesmo nome;
- **`lib/diagnosticoOverflow.ts` do Simone**, mais a chamada condicional no
  `main.tsx`. Custa 2 kB que ninguem baixa e resolve o relato de rolagem lateral
  que nunca reproduz em teste.

---

## 1. A decisao que define tudo

O site e uma vitrine estatica, nao uma loja. Sem carrinho, checkout, preco,
estoque, conta de usuario nem CMS. O produto e exibido e a conversa continua no
WhatsApp com a mensagem ja preenchida com o nome do item.

Disso vem o resto: sem transacao nao existe backend, banco, autenticacao nem
painel. O conteudo vive em arquivos TypeScript versionados no Git. Editar o
catalogo e editar um array e fazer commit.

Serve bem para atelie, arquitetura, fotografia, odontologia estetica, imobiliaria
de nicho, restaurante, clinica, estudio de tatuagem. Qualquer negocio em que a
venda acontece numa conversa e o site existe para dar desejo e credibilidade.

Nao serve para e-commerce de verdade, catalogo com preco e estoque, site que a
cliente edita sozinha sem mexer em codigo, ou qualquer coisa com login. Se o
negocio novo precisa de CMS, pare: trocar `src/data/` por Sanity ou Contentful
muda a arquitetura toda.

---

## 2. Stack [E]

| camada | escolha | por que |
| --- | --- | --- |
| build | Vite 8 | build de 2 segundos, HMR instantaneo |
| UI | React 19 | eleva `<title>` e `<meta>` para o head sozinho, dispensa react-helmet |
| tipos | TypeScript 6 | o catalogo e dado estruturado, o compilador pega categoria e caminho errados |
| estilo | Tailwind 3.4 | o design system vira restricao, nao sugestao |
| rotas | React Router 7 | poucas rotas, filtro na query string |
| icones | lucide-react | traco fino, combina com serif |
| imagens | sharp | conversao e recortes em script local, fora do build |
| lint | oxlint | roda em milissegundos |

Duas escolhas que parecem atraso e sao deliberadas:

**Tailwind 3.4 e nao a 4.** A 4 move a configuracao para dentro do CSS. O molde
usa `tailwind.config.ts` com `theme.extend`, e a 3.4 e a ultima que entrega
exatamente esse formato. Subir para a 4 e reescrever a camada de tokens.

**Nenhuma biblioteca de componentes.** Nada de shadcn, MUI ou Chakra. O visual e
especifico demais: raio zero, sombras quase invisiveis, serif de alto contraste
contra sans em caixa alta espacada. Adaptar uma biblioteca generica custa mais do
que escrever os doze componentes que o site usa de fato.

---

## 3. Arquivos que voce deve tocar, e so eles

```
src/index.css          tokens da marca                    [I]
tailwind.config.ts     so se acrescentar ou remover token [I]
src/lib/brand.ts       nome, contatos, endereco, menu     [I]
src/data/*             todo o conteudo                    [N]
public/*               todas as imagens                   [N]
index.html             meta estaticas e Google Fonts      [I]
```

Se voce precisou abrir um componente para trocar cor ou texto, alguma coisa
escapou da camada de dados.

---

## 4. Estrutura de pastas

```
public/
  pecas/            fotos do catalogo, WebP, 3:4
  <secundarias>/    loja, atelie, casamentos, conforme o negocio
  og-image.jpg      preview de link, 1200x630, JPEG de proposito
  favicon.png  apple-touch-icon.png  logo*.png

src/
  data/             CONTEUDO: pecas, hero, faq, depoimentos, diferenciais
  lib/              brand.ts, utils.ts, diagnosticoOverflow.ts
  components/       casca e blocos reutilizaveis
  pages/            Home, Catalogo, Peca, Sobre, NaoEncontrada
  index.css         design tokens e classes de componente
tailwind.config.ts
vercel.json         rewrite de SPA
scripts/            webp.mjs, og-image.mjs, logo.mjs
```

---

## 5. Estrutura que se copia inteira [E]

### Rotas e carregamento

Quatro rotas, cada pagina um `React.lazy`. O `<Suspense>` fica **dentro do
Layout, em volta do `<Outlet />`**, e nao em volta das `<Routes>`. Com ele por
fora, cabecalho e rodape sumiriam e voltariam a cada troca de rota. O fallback
reserva `60svh` para o rodape nao saltar.

O filtro do catalogo mora na URL, via `useSearchParams`, nao em `useState`. Isso
resolve tres coisas de uma vez: os cards da home entram ja filtrados, o botao
voltar do navegador funciona e o link filtrado pode ser compartilhado. Um type
guard manda categoria desconhecida para "Todas" em vez de quebrar.

Dois detalhes correlatos que custam a achar sozinho:

- o item ativo do menu compara `pathname + search`, e **nao** usa `NavLink`. Os
  itens de categoria diferem so na query string, e o `NavLink` a ignora: marcaria
  todos como ativos ao mesmo tempo;
- o `ScrollToTop` observa so o `pathname`. A query muda quando o filtro troca, e
  ali a pessoa esta olhando a grade. Rolar para o topo nesse caso desorienta.

### O cabecalho transparente

`position: fixed` por cima do conteudo, transparente sobre o hero e solido a
partir de qualquer rolagem, com transicao de 500ms.

So a home pode ter cabecalho transparente, porque as outras rotas abrem no fundo
claro e texto claro sobre fundo claro nao se le. O `Layout` calcula um booleano
so e usa para duas decisoes:

```tsx
const temHero = pathname === '/'
<Header temHero={temHero} />
<main className={cn('flex-1', !temHero && 'pt-[var(--altura-header)]')}>
```

Uma variavel, duas decisoes, sem duas listas de rota que possam divergir.

Um veu curto no topo do hero (`h-40`, escuro a 45% para transparente) garante que
o logotipo e o menu continuem legiveis quando a foto da vez e clara.

Se o cabecalho levar `backdrop-blur`, o painel do menu mobile precisa morar
**fora** do `<header>`. Qualquer valor de `backdrop-filter` cria bloco de
contencao para descendentes `position: fixed`, e dentro dele o `bottom-0` do
painel passa a significar o pe do cabecalho, nao o pe da tela.

### O hero de tres imagens

Tres fotos empilhadas no mesmo lugar, cross-fade so de `opacity`, sem zoom e sem
deslocamento.

| propriedade | valor |
| --- | --- |
| propriedade animada | `opacity` |
| duracao | 1000ms |
| curva | `cubic-bezier(.4, 0, .2, 1)` |
| intervalo | 5000ms |
| transform | nenhum |

Tres e o numero certo: com duas a repeticao fica obvia, com quatro o ciclo passa
de vinte segundos e quase ninguem ve a ultima.

Quatro decisoes dentro dele:

- so a primeira foto tem `alt`. As outras entram com `alt=""` e `aria-hidden`:
  sao variacoes da mesma cena para quem enxerga, e anunciar tres descricoes de
  fundo a cada cinco segundos atrapalha quem usa leitor de tela;
- todas carregam com `loading="eager"`, so a primeira com `fetchPriority="high"`.
  Sem isso a segunda troca pisca esperando download;
- a rotacao nao roda com `prefers-reduced-motion`. Carrossel automatico e
  precisamente o caso que essa preferencia existe para desligar. Nesse cenario
  fica a primeira foto, parada, e o hero continua inteiro;
- pausa com a aba em segundo plano, senao o `setInterval` dispara render em aba
  que ninguem esta olhando.

O texto do hero apoia no **pe** da imagem, nao no meio. Em foto vertical de
vestido, texto no meio cai exatamente sobre a peca, que e o que vende.

### As tres secoes que fecham toda pagina

Ficam no `Layout`, depois do `<Outlet />`: prova social, FAQ, onde encontrar. A
ordem e intencional: convence, tira a duvida, diz onde fica. Repetem em todas as
rotas porque em site de vitrine nao se controla por onde a visita entra, e
qualquer pagina precisa conseguir fechar sozinha.

O FAQ usa `<details>` e `<summary>` nativos. Abrem sem JavaScript, ja vem com a
semantica certa para leitor de tela e sao achados pelo Ctrl+F do navegador quando
abertos. Um acordeao em React ali so acrescentaria estado.

Secao sem dado devolve `null` em vez de renderizar titulo com carrossel vazio.

### Video e YouTube usam fachada

Em vez de carregar iframes do YouTube (cada um custa centenas de KB e cookies de
rastreamento), mostra a thumbnail e so troca pelo iframe do `youtube-nocookie.com`
depois do clique. Para MP4 proprio, o elemento `<video>` so e montado depois do
clique, e por isso o play precisa ser disparado a mao no `onClick`: o atributo
`autoPlay` dispararia antes de o elemento existir.

Se houver as duas secoes, elas nao sao redundantes: a do YouTube manda o
visitante embora, a de video proprio nao. No meio da escolha de um vestido,
mandar embora custa caro.

### SEO em duas camadas

O site e uma SPA sem servidor, e os robos de preview do WhatsApp, Facebook e
Instagram nao executam JavaScript. O Google executa.

1. **Estatica, no `index.html`.** Open Graph completo com URLs absolutas. E o que
   os robos de preview leem. Toda tag dessa camada leva `data-seo-estatico`.
2. **Por rota, no `<Seo>`.** React 19 eleva `<title>` e `<meta>` sozinho.

E a linha que faz funcionar, em `main.tsx`:

```ts
document.querySelectorAll('[data-seo-estatico]').forEach((tag) => tag.remove())
```

Sem ela o documento fica com **duas** `<meta name="description">`, e o Google
considera a primeira, que e a generica. As descricoes por pagina seriam escritas
e ignoradas.

Limite conhecido: compartilhar o link de um item especifico mostra o preview
generico, nao a foto daquele item. Resolver exige pre-renderizar as rotas no
build, com `vite-plugin-ssg` ou similar, o que mantem o site estatico e na
Vercel.

SEO local: cidade e estado precisam aparecer nas meta descriptions, no bloco do
mapa e no rodape. Busca de vestido e busca local. Cidade suposta e pior do que
cidade nenhuma: aponta o SEO para o lugar errado.

### Imagens

Toda foto mora em `public/`, nunca em `src/assets/`. Caminho em texto so funciona
a partir de `public/`. Em `src/assets/` o Vite exige `import` para versionar o
arquivo, e a string vira link quebrado no build. Como as fotos vem de um array de
dados, `public/` e a unica opcao.

As fotos sao exibidas em 3:4 com `object-cover`. Foto quadrada perde 25% da
altura nesse corte e foto muito vertical perde quase metade, o que corta cabeca
ou barra. Quando nao houver alternativa, preencha as laterais com uma versao
desfocada e escurecida da propria imagem ate chegar em 3:4, em vez de cortar o
produto.

Um caso pede o contrario: foto que ja veio com tarja gravada no arquivo. Ali a
saida e `trim()`, recortar a tarja e deixar a foto que estava dentro. Olhe o
arquivo antes de escolher entre as duas.

### Movimento [E]

| padrao | onde | duracao |
| --- | --- | --- |
| zoom lento de imagem no hover | `.media`, em card e galeria | `.5s`, `scale(1.1)` |
| fade de modal | lightbox | `.3s` |
| reveal on scroll | componente `<Revelar>` | `.5s`, deslocamento de 24px |
| underline animado e micro-interacoes | menu, links, botoes | `.2s` a `.3s` |

Curva padrao `cubic-bezier(.4, 0, .2, 1)`, e `.3s` como duracao de quase tudo.
Nada abaixo de `.2s`, que parece nervoso, nem acima de `.5s` fora de imagem.

`prefers-reduced-motion` desliga animacao, transicao e o zoom de hover. Nao e
opcional, e o hero automatico depende disso.

O `<Revelar>` precisa **falhar bem**. O estado inicial invisivel nao vem do CSS
estatico: quem escreve o atributo de espera e o proprio efeito, depois de
confirmar que o `IntersectionObserver` existe e que a pessoa nao pediu menos
movimento. Se qualquer uma das duas coisas falhar, o atributo nunca e escrito e o
conteudo simplesmente ja esta la. Isso nao e hipotese: uma versao anterior tinha
`opacity: 0` no CSS e um script que revelava, e quando o script nao carregou
metade da pagina ficou em branco.

O carrossel de depoimentos nao usa Swiper. Sao quatro citacoes curtas, e a
biblioteca inteira custaria mais no bundle do que o componente todo. Os slides
ficam empilhados na mesma celula do grid e so a opacidade troca, o que resolve o
salto de altura de graca. Sem autoplay de proposito: texto que se troca sozinho e
armadilha para quem le devagar.

O lightbox fecha por gesto completo, nao por clique. O fechamento no fundo checa
`mousedown` **e** `click` no mesmo alvo. Sem isso, arrastar de dentro da imagem
para fora fecha o modal sem querer, e um segundo evento de clique residual pode
fechar o modal no mesmo instante em que ele abriu.

### Deploy

Estatico na Vercel. Build `npm run build`, saida `dist/`. O `vercel.json` tem uma
linha indispensavel:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

Sem ela, abrir `/catalogo` direto ou dar F5 numa pagina de item daria 404: o
servidor procuraria um arquivo nesse caminho, que nao existe, porque o roteamento
e todo do lado do cliente.

---

## 6. Componentes, um a um

| arquivo | o que e | ao duplicar |
| --- | --- | --- |
| `Layout.tsx` | casca: header, Outlet, tres secoes de fecho, footer, botao flutuante | E |
| `Header.tsx` | fixo, transparente sobre o hero, menu derivado das categorias | E, altura do logotipo e I |
| `Footer.tsx` | logotipo, menu repetido, redes, linha legal | E |
| `Seo.tsx` | metadados por rota | E |
| `ScrollToTop.tsx` | volta ao topo na troca de rota | E |
| `Revelar.tsx` | reveal on scroll com `IntersectionObserver` | E |
| `SecaoTitulo.tsx` | eyebrow, titulo, filete, descricao. Unico lugar que define esse ritmo | E |
| `CardPeca.tsx` | card de vitrine com zoom lento e selo | N, o selo depende do campo de feitio |
| `GaleriaPeca.tsx` | galeria com lightbox em fade | E |
| `SecaoDepoimentos.tsx` | carrossel em fade, escrito a mao | E |
| `SecaoDiferenciais.tsx` | quatro itens com icone fino | E |
| `Faq.tsx` | `<details>` nativos | E |
| `SecaoContato.tsx` | dados e mapa embed | I, o embed do mapa |
| `FloatWhatsapp.tsx` | contato flutuante, o unico elemento redondo | I, se o canal nao for WhatsApp |
| `icones.tsx` | Instagram e WhatsApp desenhados a mao | ver armadilhas.md |

---

## 7. O que a adaptacao costuma mudar [N]

Registro do que muda quando o molde troca de dono. Serve de checklist mental.

| eixo | pergunta que decide |
| --- | --- |
| nome da peca | a mesma peca passa por varias clientes? |
| bloco de processo | o processo e modelar do zero, ou escolher e ajustar? |
| CTA principal | o que a cliente quer saber primeiro: orcamento, disponibilidade ou prova? |
| categorias | quais existem de fato nas fotos? |
| paleta | a marca tem cor propria, ou o preto e branco e a identidade? |
| logo no cabecalho | a arte aguenta 40px de altura, ou vira tipografia? |
| campo sensivel | ha eixo de venda contra aluguel, ou sob medida contra pronto? |

Nenhuma secao precisa ser removida na adaptacao. As que ainda nao tem dado ficam
invisiveis para o visitante e visiveis para quem desenvolve.
