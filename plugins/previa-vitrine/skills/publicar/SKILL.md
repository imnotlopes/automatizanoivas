---
name: publicar
description: Sobe a previa para o GitHub e para a Vercel, e faz o ajuste de dominio que so pode acontecer depois do deploy (SITE_URL, Open Graph absoluto, og-image). Use quando o pedido for "sobe o site", "publica a previa", "manda para a Vercel", "cria o repositorio".
---

# Publicar

O projeto e 100% estatico. Build `npm run build`, saida `dist/`.

Antes de comecar, rode a skill `auditar`. Publicar com o WhatsApp placeholder
significa mandar para a cliente um site em que nenhum botao funciona.

---

## 1. Repositorio

```bash
git init
git add -A
git commit -m "previa do site"
git branch -M main
git remote add origin <url>
git push -u origin main
```

Confira o `.gitignore` antes do primeiro commit: `node_modules`, `dist`,
`.vercel`, e a pasta de originais (`Instagram/`, `acervo/`, `imagens/`) ficam
fora. O dump de fotos costuma ter centenas de MB, e uma vez commitado ele fica no
historico para sempre.

O `COMO-DUPLICAR.md`, se existir, e material de trabalho: nao vai para o
repositorio da cliente.

---

## 2. Vercel

1. Add New, Project, e importe o repositorio.
2. A Vercel detecta Vite sozinha. Confirme Build Command `npm run build` e
   Output Directory `dist`.
3. Deploy.

O `vercel.json` precisa estar no projeto com esta linha:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

Sem ela, abrir `/catalogo` direto ou dar F5 em `/peca/qualquer-coisa` da 404: o
servidor procura um arquivo nesse caminho, que nao existe, porque o roteamento e
todo do lado do cliente.

---

## 3. Depois do deploy, e so depois

Tres coisas so podem ser feitas com o dominio na mao, e as tres sao esquecidas:

1. **`SITE_URL` em `src/lib/brand.ts`**, sem barra no final;
2. **as URLs absolutas do `index.html`**: `og:url`, `og:image` e a canonica.
   Caminho relativo nao funciona ali, porque quem le e um robo externo;
3. **o bloco de dados estruturados** do `index.html`, se houver, que costuma ter
   endereco e telefone escritos por extenso.

Commit, push, e a Vercel refaz o deploy sozinha.

---

## 4. Teste de aceitacao

- abrir `/catalogo` direto pela barra de endereco, e dar F5 nela;
- colar a URL numa conversa de WhatsApp e ver o preview com imagem;
- clicar no botao de WhatsApp de uma peca e confirmar que a mensagem chega com o
  nome dela;
- abrir no celular, nao so no emulador do navegador.

---

## 5. Dominio proprio

Quando a cliente tiver dominio, aponte na Vercel e refaca o passo 3 com o
endereco final. O preview de link fica com a URL antiga no cache do WhatsApp por
um tempo: compartilhar com um parametro qualquer no fim (`?v=2`) forca uma
releitura para conferir.
