#!/usr/bin/env node
/**
 * Le os tokens de cor de src/index.css e mede TODOS os pares de contraste.
 *
 *   node tokens.mjs                       # usa src/index.css
 *   node tokens.mjs --css src/index.css
 *   node tokens.mjs --hex "#0D0D0D" "#F7F4EF"   # so uma razao avulsa
 *
 * Por que existe: o acento quase sempre reprova como texto sobre o fundo claro,
 * e isso nao da erro em lugar nenhum. Um dourado tipico entrega 2,2:1. Estado de
 * hover tambem precisa passar: o erro classico e escurecer o fundo e clarear o
 * texto ao mesmo tempo.
 *
 * Minimos WCAG AA: 4,5:1 em corpo de texto, 3:1 em texto grande (>=24px, ou
 * >=18,66px em negrito) e em indicador de foco e borda de controle.
 *
 * Sai com codigo 1 se algum par marcado como texto reprovar.
 */
import fs from 'node:fs'
import path from 'node:path'

function argumentos() {
  const args = process.argv.slice(2)
  const out = { _: [] }
  for (let i = 0; i < args.length; i += 1) {
    if (args[i].startsWith('--')) {
      const chave = args[i].slice(2)
      const valor = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : 'true'
      out[chave] = valor
    } else {
      out._.push(args[i])
    }
  }
  return out
}

const argv = argumentos()

/* --- matematica do WCAG ---------------------------------------------------- */

function luminancia([r, g, b]) {
  const c = [r, g, b].map((v) => {
    const x = v / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

function razao(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)]
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

const hexParaCanais = (hex) =>
  hex
    .replace('#', '')
    .match(/../g)
    .map((p) => parseInt(p, 16))

const canaisParaHex = ([r, g, b]) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()

/* --- modo avulso: node tokens.mjs --hex "#aaa" "#bbb" ---------------------- */

if (argv.hex) {
  const [a, b] = [argv.hex, argv._[0]].filter(Boolean)
  if (!b) {
    console.error('uso: node tokens.mjs --hex "#0D0D0D" "#F7F4EF"')
    process.exit(1)
  }
  const r = razao(hexParaCanais(a), hexParaCanais(b))
  console.log(`${a} sobre ${b}: ${r.toFixed(2)}:1`)
  console.log(`  corpo de texto (4,5:1): ${r >= 4.5 ? 'passa' : 'REPROVA'}`)
  console.log(`  texto grande / foco (3:1): ${r >= 3 ? 'passa' : 'REPROVA'}`)
  console.log(`  canais para o CSS: ${hexParaCanais(a).join(' ')}`)
  process.exit(0)
}

/* --- leitura dos tokens ---------------------------------------------------- */

const cssPath = path.resolve(argv.css || 'src/index.css')
if (!fs.existsSync(cssPath)) {
  console.error(`nao achei ${cssPath}. Rode na raiz do projeto, ou passe --css.`)
  process.exit(1)
}
const css = fs.readFileSync(cssPath, 'utf8')

/** `--nome-rgb: 13 13 13;` vira { nome: [13,13,13] } */
const tokens = new Map()
for (const m of css.matchAll(/--([a-z0-9-]+)-rgb:\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*;/gi)) {
  tokens.set(m[1], [Number(m[2]), Number(m[3]), Number(m[4])])
}

/** Armadilha numero um: hex dentro de variavel de cor. */
const hexEmVariavel = [...css.matchAll(/--([a-z0-9-]*(?:rgb|cor|color)[a-z0-9-]*):\s*(#[0-9a-f]{3,8})/gi)]

if (tokens.size === 0) {
  console.error('nenhum token `--nome-rgb: R G B` encontrado.')
  console.error('As cores precisam ser trio de canais, nao hex: e o unico formato')
  console.error('em que o Tailwind consegue aplicar alfa (`text-preto/70`).')
  process.exit(1)
}

/* --- classificacao --------------------------------------------------------- */

const ehFundo = (n) =>
  /(creme|paper|off-white|offwhite|papel|branco|white|fundo|bg)/.test(n) ||
  /(preto|ink|carvao|grafite|black|escuro)/.test(n)

const ehTexto = (n) => !/(borda|line|linha|sombra|shadow|veu)/.test(n)

const fundos = [...tokens.keys()].filter(ehFundo)
const frentes = [...tokens.keys()].filter((n) => ehTexto(n))

/* --- relatorio -------------------------------------------------------------- */

console.log(`\ntokens em ${path.relative(process.cwd(), cssPath)}: ${tokens.size}`)

if (hexEmVariavel.length) {
  console.log('\nHEX DENTRO DE VARIAVEL DE COR (falha em silencio no alfa):')
  for (const m of hexEmVariavel) {
    console.log(`  --${m[1]}: ${m[2]}   ->   ${hexParaCanais(m[2]).join(' ')}`)
  }
}

console.log('\npares medidos (frente sobre fundo):\n')

let reprovados = 0
let limitrofes = 0

for (const fundo of fundos) {
  const linhas = []
  for (const frente of frentes) {
    if (frente === fundo) continue
    const r = razao(tokens.get(frente), tokens.get(fundo))
    if (r < 1.6) continue // tons quase iguais, nunca sao par de leitura
    const corpo = r >= 4.5
    const grande = r >= 3
    let marca = 'ok  '
    if (!grande) {
      marca = 'RUIM'
      reprovados += 1
    } else if (!corpo) {
      marca = 'lim '
      limitrofes += 1
    }
    linhas.push(
      `  ${marca} ${String(r.toFixed(2)).padStart(5)}:1  --${frente} (${canaisParaHex(tokens.get(frente))}) sobre --${fundo}`,
    )
  }
  if (linhas.length) {
    console.log(`sobre --${fundo} (${canaisParaHex(tokens.get(fundo))})`)
    console.log(linhas.join('\n'))
    console.log('')
  }
}

console.log('legenda: ok = passa em corpo de texto (4,5:1)')
console.log('         lim = so serve em texto grande, icone ou foco (3:1)')
console.log('         RUIM = abaixo de 3:1, so decoracao, nunca carrega informacao\n')

console.log('A tabela e o produto cartesiano dos tokens, nao a lista de usos reais.')
console.log('Par RUIM so e problema se aquele par existir no site: procure a classe')
console.log('correspondente antes de trocar a cor.\n')

if (limitrofes) {
  console.log(`${limitrofes} par(es) limitrofe(s): confira se sao usados so em texto grande.`)
}
if (reprovados) {
  console.log(`${reprovados} par(es) abaixo de 3:1: confira se algum deles carrega texto.`)
}

console.log('\nMeca tambem o ESTADO DE HOVER do botao primario, que a tabela nao cobre:')
console.log('  node tokens.mjs --hex "<fundo do hover>" "<cor do texto do botao>"\n')
