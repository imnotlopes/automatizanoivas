#!/usr/bin/env node
/**
 * Duplica o projeto-molde para uma pasta nova, ja limpa e renomeada.
 *
 *   node duplicar.mjs --molde "<caminho>" --destino "<caminho>" --nome "slug-da-marca"
 *
 * O que ele faz que um `cp -r` nao faz:
 *   - nao copia o que nao deve viajar (.git, node_modules, dist, acervo,
 *     Instagram, legado-html, settings locais do editor);
 *   - reescreve o campo `name` do package.json;
 *   - zera o CHANGELOG de marca: brand.ts e data/ continuam iguais de proposito,
 *     porque servem de gabarito na hora de trocar o conteudo;
 *   - recusa destino que ja existe e nao esta vazio, para nao sobrescrever
 *     trabalho.
 *
 * Cross-platform: usa fs.cp do Node, sem depender de robocopy ou rsync.
 */
import fs from 'node:fs'
import path from 'node:path'

const EXCLUIDOS = new Set([
  '.git',
  'node_modules',
  'dist',
  '.vercel',
  'acervo',
  'Instagram',
  'instagram',
  'imagens',
  'legado-html',
  '.DS_Store',
])

/** Arquivos que sao material de trabalho, nao entregavel. */
const ARQUIVOS_EXCLUIDOS = new Set([
  'prompts-claude-code.md',
  'package-lock.json',
])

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

const { molde, destino, nome, manterLock } = argumentos()

/**
 * Os dois moldes oficiais. Qualquer outro projeto da pasta e derivado e nao
 * serve de base. `--molde simone` e `--molde sarah` resolvem por aqui; um
 * caminho continua sendo aceito.
 *
 * A raiz vem de PREVIA_MOLDES, ou do pai da pasta onde este script foi
 * chamado com --raiz.
 */
const APELIDOS = {
  simone: 'site ateliê',
  sarah: 'site prévia ateliê sarah',
}

function resolverMolde(valor) {
  if (!valor) return null
  const apelido = APELIDOS[valor.toLowerCase()]
  if (!apelido) return path.resolve(valor)

  const raiz = process.env.PREVIA_MOLDES || argumentos().raiz
  if (!raiz) {
    console.error(`"--molde ${valor}" precisa saber onde ficam os moldes.`)
    console.error('Defina PREVIA_MOLDES com a pasta que contem os dois projetos,')
    console.error('ou passe o caminho completo em --molde.')
    process.exit(1)
  }
  return path.resolve(raiz, apelido)
}

if (!molde || !destino) {
  console.error('uso: node duplicar.mjs --molde <simone|sarah|caminho> --destino <caminho> [--nome slug]')
  console.error('')
  console.error('  simone  base sobria, preto e branco, com sitemap, Google e diagnostico')
  console.error('  sarah   base editorial, com hero em cross-fade, reveal e lightbox')
  process.exit(1)
}

const origemAbs = resolverMolde(molde)
const destinoAbs = path.resolve(destino)

if (!fs.existsSync(origemAbs)) {
  console.error(`molde nao encontrado: ${origemAbs}`)
  process.exit(1)
}
if (!fs.existsSync(path.join(origemAbs, 'package.json'))) {
  console.error(`isto nao parece um projeto: falta package.json em ${origemAbs}`)
  process.exit(1)
}
if (destinoAbs.startsWith(origemAbs + path.sep)) {
  console.error('o destino nao pode estar dentro do molde')
  process.exit(1)
}
if (fs.existsSync(destinoAbs) && fs.readdirSync(destinoAbs).length > 0) {
  console.error(`destino existe e nao esta vazio: ${destinoAbs}`)
  process.exit(1)
}

if (manterLock) ARQUIVOS_EXCLUIDOS.delete('package-lock.json')

let copiados = 0
let bytes = 0

await fs.promises.cp(origemAbs, destinoAbs, {
  recursive: true,
  force: false,
  errorOnExist: false,
  filter(src) {
    const rel = path.relative(origemAbs, src)
    if (!rel) return true
    const partes = rel.split(path.sep)
    if (partes.some((p) => EXCLUIDOS.has(p))) return false
    if (ARQUIVOS_EXCLUIDOS.has(partes[partes.length - 1])) return false
    if (rel === path.join('.claude', 'settings.local.json')) return false
    try {
      const st = fs.statSync(src)
      if (st.isFile()) {
        copiados += 1
        bytes += st.size
      }
    } catch {
      /* link quebrado, ignora */
    }
    return true
  },
})

/* --- package.json: nome novo, versao zerada -------------------------------- */
const pkgPath = path.join(destinoAbs, 'package.json')
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
const slug =
  nome ||
  path
    .basename(destinoAbs)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
pkg.name = slug
pkg.version = '0.0.0'
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')

/* --- lembrete de pendencias ------------------------------------------------ */
const pendencias = [
  'src/lib/brand.ts        nome, WhatsApp, Instagram, endereco, cidade, SITE_URL',
  'src/index.css           tokens da marca, em trio de canais RGB',
  'tailwind.config.ts      so se acrescentar ou remover token',
  'index.html              meta estaticas, Open Graph absoluto, Google Fonts',
  'src/data/*              catalogo, hero, faq, depoimentos',
  'public/*                fotos, logo, favicon, og-image',
]

console.log(`\nmolde:   ${origemAbs}`)
console.log(`destino: ${destinoAbs}`)
console.log(`${copiados} arquivos, ${(bytes / 1024 / 1024).toFixed(1)} MB`)
console.log(`package.json name: ${slug}\n`)
console.log('proximo passo: npm install, e depois trocar')
for (const linha of pendencias) console.log(`  ${linha}`)
console.log('')
