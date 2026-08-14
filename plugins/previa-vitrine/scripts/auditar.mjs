#!/usr/bin/env node
/**
 * Auditoria da previa antes de publicar.
 *
 *   node auditar.mjs                # na raiz do projeto
 *   node auditar.mjs --json         # saida para outro processo
 *
 * Transforma em verificacao automatica as armadilhas que ja custaram tempo em
 * projetos deste molde, mais as pendencias que costumam sobrar de uma
 * duplicacao. Nao substitui o olho: rolagem lateral, corte de foto, teclado e
 * prefers-reduced-motion continuam sendo teste no navegador.
 *
 * Codigo de saida: 1 se houver ERRO, 0 se so houver AVISO.
 */
import fs from 'node:fs'
import path from 'node:path'

const argv = process.argv.slice(2)
const JSON_SAIDA = argv.includes('--json')

const achados = []
const anota = (nivel, titulo, detalhe, onde) => achados.push({ nivel, titulo, detalhe, onde })
const erro = (...a) => anota('ERRO', ...a)
const aviso = (...a) => anota('AVISO', ...a)

const existe = (p) => fs.existsSync(path.resolve(p))
const ler = (p) => (existe(p) ? fs.readFileSync(path.resolve(p), 'utf8') : null)

function varrer(dir, extensoes) {
  const saida = []
  if (!existe(dir)) return saida
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entrada.name === 'node_modules' || entrada.name === 'dist' || entrada.name === '.git') continue
    const caminho = path.join(dir, entrada.name)
    if (entrada.isDirectory()) saida.push(...varrer(caminho, extensoes))
    else if (extensoes.some((e) => entrada.name.endsWith(e))) saida.push(caminho)
  }
  return saida
}

const fontes = varrer('src', ['.ts', '.tsx', '.css'])
const linhasDe = (arquivo) => ler(arquivo).split('\n')

/* Encontra o numero da linha de um trecho, para o relatorio apontar o lugar. */
function ondeEsta(arquivo, regex) {
  const linhas = linhasDe(arquivo)
  for (let i = 0; i < linhas.length; i += 1) {
    if (regex.test(linhas[i])) return `${arquivo}:${i + 1}`
  }
  return arquivo
}

/* -------------------------------------------------------------------------- */
/* 1. Projeto no lugar                                                        */
/* -------------------------------------------------------------------------- */

if (!existe('package.json')) {
  console.error('rode na raiz do projeto: nao achei package.json')
  process.exit(1)
}

const pkg = JSON.parse(ler('package.json'))
if (/^(sarah-alves|previa|molde|vite-project|meu-site)/.test(pkg.name || '')) {
  aviso('package.json ainda com o nome do molde', `name: "${pkg.name}"`, 'package.json')
}

/* -------------------------------------------------------------------------- */
/* 2. Cor: hex dentro de variavel, a armadilha que falha em silencio          */
/* -------------------------------------------------------------------------- */

const css = ler('src/index.css')
if (!css) {
  erro('src/index.css nao encontrado', 'os tokens da marca moram nele', 'src/index.css')
} else {
  const hexEmVar = [...css.matchAll(/--([a-z0-9-]*(?:rgb)[a-z0-9-]*):\s*(#[0-9a-f]{3,8})/gi)]
  for (const m of hexEmVar) {
    erro(
      'hex dentro de variavel de cor',
      `--${m[1]}: ${m[2]}. O Tailwind so aplica alfa com trio de canais: text-cor/70 falha em silencio.`,
      ondeEsta('src/index.css', new RegExp(`--${m[1]}`)),
    )
  }

  const tokens = [...css.matchAll(/--([a-z0-9-]+)-rgb:\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*;/gi)]
  if (tokens.length === 0) {
    erro('nenhum token de cor em trio de canais', 'esperado `--nome-rgb: R G B;`', 'src/index.css')
  }

  const config = ler('tailwind.config.ts') || ''
  for (const t of tokens) {
    const nome = t[1]
    if (config.includes(`--${nome}-rgb`) && !config.includes('<alpha-value>')) {
      erro(
        'tailwind.config.ts sem <alpha-value>',
        'sem o placeholder o modificador de opacidade nao funciona',
        'tailwind.config.ts',
      )
      break
    }
  }
}

/* -------------------------------------------------------------------------- */
/* 3. Marca e contato                                                         */
/* -------------------------------------------------------------------------- */

const brand = ler('src/lib/brand.ts')
if (!brand) {
  aviso('src/lib/brand.ts nao encontrado', 'os contatos deveriam morar nele', 'src/lib/brand.ts')
} else {
  if (/whatsapp:\s*['"]?55?0{6,}/.test(brand) || /5500000000000/.test(brand)) {
    erro(
      'WhatsApp ainda e placeholder',
      'o site inteiro converte para esse numero: com placeholder, todo botao abre uma conversa que nao existe',
      ondeEsta('src/lib/brand.ts', /whatsapp/i),
    )
  }
  const site = brand.match(/SITE_URL\s*=\s*['"]([^'"]+)['"]/)
  if (site && /vercel\.app/.test(site[1])) {
    aviso(
      'SITE_URL ainda aponta para um endereco provisorio',
      `${site[1]}. As canonicas e as URLs de Open Graph so ficam certas com o dominio real, e as absolutas do index.html precisam acompanhar.`,
      ondeEsta('src/lib/brand.ts', /SITE_URL/),
    )
  }
  if (/cidade:\s*['"]\s*['"]/.test(brand)) {
    aviso(
      'cidade vazia em brand.ts',
      'sem cidade nao ha SEO local, e o mapa escolhe o endereco mais provavel, que costuma ser outro',
      ondeEsta('src/lib/brand.ts', /cidade:/),
    )
  }
}

/* -------------------------------------------------------------------------- */
/* 4. SEO em duas camadas                                                     */
/* -------------------------------------------------------------------------- */

const indexHtml = ler('index.html')
const mainTsx = ler('src/main.tsx')

if (indexHtml) {
  const estaticas = (indexHtml.match(/data-seo-estatico/g) || []).length
  if (estaticas === 0) {
    aviso(
      'index.html sem tags data-seo-estatico',
      'a camada estatica de Open Graph e o que os robos do WhatsApp e do Facebook leem, porque eles nao executam JavaScript',
      'index.html',
    )
  } else if (mainTsx && !/data-seo-estatico/.test(mainTsx)) {
    erro(
      'a limpeza das meta estaticas nao roda',
      'sem a linha que remove [data-seo-estatico] antes do render, o documento fica com duas <meta name="description"> e o Google considera a generica',
      'src/main.tsx',
    )
  }
  for (const m of indexHtml.matchAll(/<meta[^>]+property=["']og:(image|url)["'][^>]+content=["']([^"']+)["']/gi)) {
    if (!/^https?:\/\//i.test(m[2])) {
      erro(
        `og:${m[1]} com caminho relativo`,
        `"${m[2]}". Robo de preview nao resolve caminho relativo: a URL precisa ser absoluta.`,
        'index.html',
      )
    }
  }
  if (/vercel\.app/.test(indexHtml)) {
    aviso('index.html ainda com dominio provisorio nas URLs absolutas', 'atualize junto com o SITE_URL', 'index.html')
  }
}

/* -------------------------------------------------------------------------- */
/* 5. Deploy                                                                  */
/* -------------------------------------------------------------------------- */

const vercel = ler('vercel.json')
if (!vercel) {
  erro(
    'vercel.json ausente',
    'sem o rewrite de SPA, abrir /catalogo direto ou dar F5 numa rota interna da 404',
    'vercel.json',
  )
} else if (!/"rewrites"/.test(vercel) || !/index\.html/.test(vercel)) {
  erro('vercel.json sem o rewrite de SPA', '{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }', 'vercel.json')
}

/* -------------------------------------------------------------------------- */
/* 6. Armadilhas de codigo                                                    */
/* -------------------------------------------------------------------------- */

for (const arquivo of fontes) {
  const conteudo = ler(arquivo)
  const linhas = conteudo.split('\n')

  linhas.forEach((linha, i) => {
    const onde = `${arquivo}:${i + 1}`

    if (/duration-DEFAULT/.test(linha)) {
      erro('duration-DEFAULT nao e classe', 'a chave DEFAULT alimenta o atalho transition e nao gera a utility: o build quebra', onde)
    }

    if (/import\s*\{[^}]*\b(Instagram|Facebook|Twitter|Youtube|Linkedin)\b[^}]*\}\s*from\s*['"]lucide-react['"]/.test(linha)) {
      erro(
        'icone de marca importado do lucide-react',
        'os logotipos de terceiros foram removidos da biblioteca por marca registrada: o import quebra o build. Use src/components/icones.tsx.',
        onde,
      )
    }

    if (/\b(w|h|min-w|max-w|basis)-\[\d+(\.\d+)?vw\]/.test(linha) || /\b(width|min-width):\s*\d+vw/.test(linha)) {
      aviso(
        'dimensao em vw',
        '100vw inclui a barra de rolagem e vira estouro horizontal. Dentro de container rolavel, use rem.',
        onde,
      )
    }
  })

  if (arquivo.endsWith('.css') && /\bhtml\b[^{]*\{[^}]*overflow-x:\s*hidden/s.test(conteudo)) {
    erro(
      'overflow-x: hidden na raiz',
      'transforma o html em container de rolagem e quebra o position: sticky do cabecalho. Use clip.',
      arquivo,
    )
  }
}

/* Layout: o Suspense precisa envolver o Outlet, nao as Routes. */
const app = ler('src/App.tsx')
if (app && /<Suspense/.test(app) && /<Routes/.test(app)) {
  const trecho = app.slice(app.indexOf('<Suspense'), app.indexOf('<Routes'))
  if (trecho && !trecho.includes('</Suspense>')) {
    aviso(
      'Suspense em volta das Routes',
      'com ele por fora, cabecalho e rodape somem e voltam a cada troca de rota. O lugar dele e dentro do Layout, em volta do Outlet.',
      'src/App.tsx',
    )
  }
}

/* -------------------------------------------------------------------------- */
/* 7. Conteudo que nao pode ser inventado                                     */
/* -------------------------------------------------------------------------- */

for (const arquivo of varrer('src/data', ['.ts'])) {
  const conteudo = ler(arquivo)
  if (/\bTODO\b|\bPENDENTE\b|\bCONFIRMAR\b/i.test(conteudo)) {
    aviso('pendencia marcada no arquivo de dados', 'confirme com a cliente antes de publicar', arquivo)
  }
  if (/(depoimentos|avaliacoes)/i.test(path.basename(arquivo))) {
    const temItem = /\{[\s\S]*?(nome|autor)\s*:/m.test(conteudo)
    const temAviso = /invent|rascunho|placeholder|exemplo|TODO/i.test(conteudo)
    if (temItem && !temAviso) {
      aviso(
        'depoimento sem marca de origem',
        'depoimento com nome de pessoa nao se conserta depois de publicado. Se for rascunho, diga isso em comentario no topo; se for real, ignore este aviso.',
        arquivo,
      )
    }
  }
}

/* Imagens em src/assets, que quebram o caminho em texto. */
if (existe('src/assets') && varrer('src/assets', ['.jpg', '.jpeg', '.png', '.webp']).length) {
  erro(
    'foto em src/assets',
    'caminho em texto so funciona a partir de public/. Em src/assets o Vite exige import e a string vira link quebrado no build.',
    'src/assets',
  )
}

/* og-image precisa existir e ser JPEG. */
if (existe('public')) {
  if (!existe('public/og-image.jpg')) {
    aviso(
      'public/og-image.jpg ausente',
      'e a imagem que aparece ao compartilhar o link. Em WebP o preview sai sem imagem: gere com npm run og.',
      'public/',
    )
  }
  const semAlt = varrer('public', ['.jpeg', '.jfif'])
  if (semAlt.length) {
    aviso(`${semAlt.length} arquivo(s) nao convertido(s)`, 'rode npm run webp', 'public/')
  }
}

/* -------------------------------------------------------------------------- */
/* Relatorio                                                                  */
/* -------------------------------------------------------------------------- */

if (JSON_SAIDA) {
  console.log(JSON.stringify(achados, null, 2))
} else {
  const erros = achados.filter((a) => a.nivel === 'ERRO')
  const avisos = achados.filter((a) => a.nivel === 'AVISO')

  console.log('')
  for (const grupo of [erros, avisos]) {
    for (const a of grupo) {
      console.log(`${a.nivel}  ${a.titulo}`)
      console.log(`      ${a.onde}`)
      console.log(`      ${a.detalhe}\n`)
    }
  }

  if (!achados.length) console.log('nada a apontar por leitura de arquivo.\n')
  console.log(`${erros.length} erro(s), ${avisos.length} aviso(s)\n`)
  console.log('o que este script NAO ve, e voce confere no navegador:')
  console.log('  375, 768 e 1440 sem estouro horizontal (use ?overflow na URL)')
  console.log('  lightbox e menu navegaveis so pelo teclado')
  console.log('  prefers-reduced-motion ligado e o hero para de girar')
  console.log('  o corte 3:4 nao decapitou ninguem')
  console.log('  o link colado numa conversa de WhatsApp mostra o preview certo\n')
}

process.exit(achados.some((a) => a.nivel === 'ERRO') ? 1 : 0)
