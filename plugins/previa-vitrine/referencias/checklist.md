# Checklist de duplicacao

Para colar no fim da conversa, ou no README da previa nova.

## Identidade

- [ ] paleta convertida para trios de canais e trocada em `src/index.css`
- [ ] token de acento renomeado para a cor real
- [ ] mapa de `colors` refletido em `tailwind.config.ts`, com `<alpha-value>`
- [ ] duas familias tipograficas trocadas, e o `<link>` do Google Fonts junto
- [ ] `tokens.mjs` rodado, incluindo o hover do botao primario
- [ ] auditoria de acento no console: por volta de seis nos na home
- [ ] auditoria de raio no console: `['0px', '9999px']`

## Marca

- [ ] `src/lib/brand.ts` inteiro preenchido
- [ ] WhatsApp em formato internacional, so digitos, conferido digito por digito
- [ ] cidade e estado preenchidos, ou a ausencia registrada como pendencia
- [ ] `SITE_URL` com o dominio real, e as URLs absolutas do `index.html` junto
- [ ] meta description estatica do `index.html` reescrita
- [ ] logo em `public/`, e `npm run logo` depois

## Conteudo

- [ ] vocabulario de `pecas.ts` renomeado para o do negocio novo
- [ ] catalogo com `largura` e `altura` reais (`catalogo-dimensoes.mjs`)
- [ ] tres fotos verticais escolhidas para o hero
- [ ] categorias batem com o que existe nas fotos
- [ ] depoimentos reais, ou o bloco fora do ar
- [ ] FAQ com respostas confirmadas, ou marcado como suposicao
- [ ] texto da pagina Sobre em terceira pessoa enquanto nao for a voz dela
- [ ] `npm run webp` e `npm run og`

## Antes de publicar

- [ ] `auditar.mjs` sem erro
- [ ] `npm run lint && npm run build` limpos
- [ ] 375, 768 e 1440 sem estouro horizontal (`?overflow`)
- [ ] lightbox e menu navegaveis so pelo teclado
- [ ] `prefers-reduced-motion` ligado e o hero parado, sem nada sumir
- [ ] `vercel.json` no lugar, e F5 numa rota interna funcionando apos o deploy
- [ ] preview testado colando a URL numa conversa de WhatsApp
- [ ] README com a tabela "antes de publicar", arquivo e consequencia por linha
- [ ] ARQUITETURA com o que a adaptacao mudou em relacao ao molde
