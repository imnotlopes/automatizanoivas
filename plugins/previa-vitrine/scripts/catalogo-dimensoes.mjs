#!/usr/bin/env node
/**
 * Preenche `largura` e `altura` de cada item do catalogo com as dimensoes reais
 * dos arquivos em public/, e avisa sobre caminho que nao existe.
 *
 *   node catalogo-dimensoes.mjs                        # src/data/pecas.ts
 *   node catalogo-dimensoes.mjs --arquivo src/data/decoracoes.ts
 *   node catalogo-dimensoes.mjs --conferir             # so relata, nao escreve
 *
 * Rode a partir da RAIZ DO PROJETO.
 *
 * Por que existe: as dimensoes eram preenchidas a mao, e sem elas o card salta
 * enquanto a foto carrega. Errar um numero e pior do que nao ter: o navegador
 * reserva o espaco errado.
 *
 * Ele nao interpreta TypeScript. Trabalha por objeto de texto: para cada bloco
 * que contem `imagens: [...]`, usa a PRIMEIRA imagem da lista, e insere ou
 * corrige a linha de largura e altura logo depois dela.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const requireDoProjeto = createRequire(path.join(process.cwd(), 'indefinido.js'))

let sharp
try {
  sharp = requireDoProjeto('sharp')
} catch {
  console.error('sharp nao encontrado a partir de', process.cwd())
  console.error('Rode este script na raiz do projeto, depois do npm install.')
  process.exit(1)
}

function argumentos() {
  const args = process.argv.slice(2)
  const out = {}
  for (let i = 0; i < args.length; i += 1) {
    if (!args[i].startsWith('--')) continue
    const chave = args[i].slice(2)
    const valor = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : 'true'
    out[chave] = valor
  }
  return out
}

const argv = argumentos()
const ARQUIVO = path.resolve(argv.arquivo || 'src/data/pecas.ts')
const CONFERIR = argv.conferir === 'true'
const PUBLICO = path.resolve(argv.publico || 'public')

if (!fs.existsSync(ARQUIVO)) {
  console.error(`nao achei ${ARQUIVO}`)
  process.exit(1)
}

let texto = fs.readFileSync(ARQUIVO, 'utf8')

/** Cada ocorrencia de `imagens: [ ... ]`, com a posicao no arquivo. */
const blocos = [...texto.matchAll(/imagens:\s*\[([\s\S]*?)\]/g)]

if (blocos.length === 0) {
  console.error('nenhum campo `imagens: [...]` encontrado. Confira o --arquivo.')
  process.exit(1)
}

const faltando = []
const conferidos = []
/** Substituicoes, aplicadas de tras para frente para nao deslocar indices. */
const edicoes = []

for (const bloco of blocos) {
  const primeira = bloco[1].match(/['"]([^'"]+)['"]/)
  if (!primeira) continue

  const rel = primeira[1].replace(/^\//, '')
  const caminho = path.join(PUBLICO, rel)

  if (!fs.existsSync(caminho)) {
    faltando.push(primeira[1])
    continue
  }

  const { width, height } = await sharp(caminho).metadata()
  conferidos.push({ imagem: primeira[1], width, height })

  /* Trecho entre o fim de `imagens: [...]` e o fim do objeto. */
  const inicio = bloco.index + bloco[0].length
  const trecho = texto.slice(inicio, inicio + 400)
  const jaTem = trecho.match(/^,?\s*largura:\s*\d+,\s*altura:\s*\d+,?/)

  const indentacao = (texto.slice(0, bloco.index).match(/\n([ \t]*)$/) || [, '  '])[1]
  const linha = `\n${indentacao}largura: ${width},\n${indentacao}altura: ${height},`

  if (jaTem) {
    edicoes.push({ de: inicio, ate: inicio + jaTem[0].length, texto: ',' + linha })
  } else {
    const virgula = texto.slice(inicio, inicio + 1) === ',' ? 1 : 0
    edicoes.push({ de: inicio + virgula, ate: inicio + virgula, texto: (virgula ? '' : ',') + linha })
  }
}

if (!CONFERIR) {
  for (const e of edicoes.sort((a, b) => b.de - a.de)) {
    texto = texto.slice(0, e.de) + e.texto + texto.slice(e.ate)
  }
  fs.writeFileSync(ARQUIVO, texto)
}

console.log(`\n${path.relative(process.cwd(), ARQUIVO)}`)
console.log(`${conferidos.length} item(ns) com dimensao real${CONFERIR ? ' (nada escrito)' : ' escrita'}`)

const foraDe34 = conferidos.filter((c) => Math.abs(c.width / c.height - 0.75) > 0.02)
if (foraDe34.length) {
  console.log(`\n${foraDe34.length} foto(s) fora de 3:4, o card vai cortar:`)
  for (const c of foraDe34.slice(0, 20)) {
    const r = c.width / c.height
    const perda =
      r > 0.75
        ? `corta ${Math.round((1 - 0.75 / r) * 100)}% da largura`
        : `corta ${Math.round((1 - r / 0.75) * 100)}% da altura`
    console.log(`  ${c.imagem}  ${c.width}x${c.height}  ${perda}`)
  }
}

if (faltando.length) {
  console.log(`\n${faltando.length} caminho(s) que nao existem em public/:`)
  for (const f of faltando.slice(0, 30)) console.log(`  ${f}`)
  process.exit(1)
}

console.log('')
