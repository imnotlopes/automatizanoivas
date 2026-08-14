#!/usr/bin/env node
/**
 * Prepara um dump de fotos (Instagram, WhatsApp, pasta da cliente) para virar
 * catalogo: descarta lixo, normaliza para 3:4 sem cortar a peca, e converte
 * para WebP.
 *
 *   node normalizar-fotos.mjs --origem Instagram --destino public/pecas
 *   node normalizar-fotos.mjs --origem Instagram --destino public/pecas --seco
 *
 * Rode a partir da RAIZ DO PROJETO: o `sharp` e resolvido do node_modules dele.
 *
 * O que ele faz, e por que cada passo existe:
 *
 *   1. descarta duplicata por hash. O download traz o mesmo arquivo com
 *      sufixo "(1)".
 *   2. descarta o que for menor que 400px de lado. Abaixo disso sao avatares
 *      de 150px e icones da interface, que vieram junto.
 *   3. corta tarja preta ou branca gravada no arquivo, com trim. Preencher em
 *      cima de uma tarja soma moldura a moldura.
 *   4. o que ficar mais alto que 3:4 ganha preenchimento lateral com uma versao
 *      desfocada e escurecida da propria foto, em vez de perder altura no
 *      object-cover. Uma foto 1:2,6 mostraria so 51% de si mesma, o que corta
 *      cabeca e barra do vestido.
 *   5. limita o lado maior a 1400px. Acima disso nao ha ganho visivel num card
 *      3:4, e o peso da pagina dobra.
 *   6. converte para WebP com qualidade 82.
 *
 * Nao renomeia sozinho: nome de peca e decisao de conteudo, nao de script.
 * A saida vai para <destino>/000.webp, 001.webp... e o relatorio traz a ordem,
 * as dimensoes e o que foi feito em cada uma.
 */
import crypto from 'node:crypto'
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
const ORIGEM = argv.origem
const DESTINO = argv.destino || 'public/pecas'
const RELATORIO = argv.relatorio || 'fotos.json'
const LARGURA_MAX = Number(argv.largura || 1400)
const MINIMO = Number(argv.minimo || 400)
const SECO = argv.seco === 'true'
const PROPORCAO = 3 / 4

if (!ORIGEM) {
  console.error('uso: node normalizar-fotos.mjs --origem <pasta> [--destino public/pecas] [--seco]')
  process.exit(1)
}
if (!fs.existsSync(ORIGEM)) {
  console.error(`pasta de origem nao encontrada: ${path.resolve(ORIGEM)}`)
  process.exit(1)
}

/* --- 1 e 2: lista estavel, sem duplicata e sem miniatura ------------------- */

function listar(dir) {
  const saida = []
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const caminho = path.join(dir, entrada.name)
    if (entrada.isDirectory()) saida.push(...listar(caminho))
    else if (/\.(webp|png|jpe?g|jfif)$/i.test(entrada.name)) saida.push(caminho)
  }
  return saida
}

const vistos = new Set()
const candidatos = []

for (const caminho of listar(ORIGEM).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  const hash = crypto.createHash('md5').update(fs.readFileSync(caminho)).digest('hex')
  if (vistos.has(hash)) continue
  vistos.add(hash)
  candidatos.push(caminho)
}

const descartadas = []
const fila = []

for (const caminho of candidatos) {
  let meta
  try {
    meta = await sharp(caminho).metadata()
  } catch {
    descartadas.push({ caminho, motivo: 'arquivo ilegivel' })
    continue
  }
  if (!meta.width || !meta.height) {
    descartadas.push({ caminho, motivo: 'sem dimensao' })
    continue
  }
  if (meta.width < MINIMO || meta.height < MINIMO) {
    descartadas.push({ caminho, motivo: `menor que ${MINIMO}px (${meta.width}x${meta.height})` })
    continue
  }
  fila.push({ caminho, largura: meta.width, altura: meta.height })
}

console.log(`\norigem:    ${path.resolve(ORIGEM)}`)
console.log(`candidatos: ${candidatos.length} unicos, ${fila.length} com tamanho de foto`)
console.log(`descartadas: ${descartadas.length} (duplicata contada a parte)\n`)

if (SECO) {
  for (const d of descartadas.slice(0, 40)) console.log(`  fora: ${d.caminho}  ${d.motivo}`)
  console.log('\nmodo seco: nada foi escrito.')
  process.exit(0)
}

fs.mkdirSync(DESTINO, { recursive: true })

/* --- 3 a 6: normalizacao --------------------------------------------------- */

const relatorio = []
let bytes = 0

for (let i = 0; i < fila.length; i += 1) {
  const item = fila[i]
  const acoes = []

  /* 3. tarja gravada no arquivo */
  let buffer = await sharp(item.caminho).trim({ threshold: 12 }).toBuffer()
  let meta = await sharp(buffer).metadata()
  if (meta.width !== item.largura || meta.height !== item.altura) {
    acoes.push(`trim ${item.largura}x${item.altura} para ${meta.width}x${meta.height}`)
  }

  /* 4. preenchimento desfocado ate 3:4, so quando a foto e mais alta que isso */
  const proporcao = meta.width / meta.height
  if (proporcao < PROPORCAO - 0.01) {
    const larguraAlvo = Math.round(meta.height * PROPORCAO)
    const fundo = await sharp(buffer)
      .resize(larguraAlvo, meta.height, { fit: 'cover', position: 'centre' })
      .blur(40)
      .modulate({ brightness: 0.55 })
      .toBuffer()
    buffer = await sharp(fundo)
      .composite([{ input: buffer, left: Math.round((larguraAlvo - meta.width) / 2), top: 0 }])
      .toBuffer()
    meta = await sharp(buffer).metadata()
    acoes.push(`preenchido ate 3:4 (${larguraAlvo}x${meta.height})`)
  } else if (proporcao > PROPORCAO + 0.01) {
    /*
      Num container 3:4 o object-cover escala pela altura, entao foto mais larga
      que 3:4 perde LARGURA nas duas laterais. Uma quadrada perde 25%.
    */
    const perda = Math.round((1 - PROPORCAO / proporcao) * 100)
    acoes.push(`mais larga que 3:4 (${proporcao.toFixed(2)}): o card corta ${perda}% da largura`)
  }

  /* 5 e 6 */
  const nome = `${String(i).padStart(3, '0')}.webp`
  const destino = path.join(DESTINO, nome)
  const info = await sharp(buffer)
    .resize({ width: LARGURA_MAX, height: LARGURA_MAX, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(destino)

  bytes += info.size
  relatorio.push({
    indice: i,
    arquivo: path.join(DESTINO, nome).split(path.sep).join('/'),
    origem: item.caminho.split(path.sep).join('/'),
    largura: info.width,
    altura: info.height,
    kb: Math.round(info.size / 1024),
    acoes,
  })

  process.stdout.write(`\r  ${i + 1}/${fila.length}`)
}

fs.writeFileSync(
  RELATORIO,
  JSON.stringify({ origem: ORIGEM, destino: DESTINO, descartadas, fotos: relatorio }, null, 2) + '\n',
)

const media = relatorio.length ? Math.round(bytes / relatorio.length / 1024) : 0
console.log(`\n\n${relatorio.length} imagens, ${(bytes / 1024 / 1024).toFixed(1)} MB, media ${media} KB`)
console.log(`relatorio: ${RELATORIO}\n`)
console.log('proximo passo: olhe as fotos, escolha as que entram, renomeie e monte')
console.log('o array de src/data/pecas.ts. Fora do catalogo devem ficar:')
console.log('  - foto com marca dagua de outra empresa')
console.log('  - foto com texto de story sobreposto')
console.log('  - flyer, print e icone de destaque do perfil\n')
