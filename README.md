# automatizanoivas

Marketplace de plugins do Claude Code para montar previa de site vitrine de
atelie e loja de noiva.

Hoje tem um plugin: **previa-vitrine**.

---

## Instalar

Dentro do Claude Code:

```
/plugin marketplace add imnotlopes/automatizanoivas
/plugin install previa-vitrine@automatizanoivas
```

Se a instalacao avisar `Run /reload-plugins to activate.`, rode esse comando.

Para testar uma alteracao antes de subir, aponte para a pasta local:

```
/plugin marketplace add ./automatizanoivas
```

Depois de um push novo:

```
/plugin marketplace update automatizanoivas
```

---

## Os dois moldes

O plugin nao carrega o projeto base dentro dele: ele duplica um dos dois moldes
que ficam na sua maquina, em `Desktop\SITES`.

| apelido | pasta | quando usar |
| --- | --- | --- |
| `simone` | `site ateliê` | marca sobria, preto e branco. Ja traz sitemap e JSON-LD gerados no build, secao do Google com avaliacoes e mapa, mosaico de casamentos, YouTube com fachada e o diagnostico de rolagem lateral |
| `sarah` | `site prévia ateliê sarah` | marca com cor propria e presenca editorial. Ja traz hero de tres fotos em cross-fade, cabecalho transparente, reveal on scroll, lightbox, depoimentos e diferenciais, e os scripts de logo e og-image |

Nenhum outro projeto da pasta serve de base.

O esqueleto e o mesmo nos dois, entao levar uma peca de um para o outro e copiar
o componente, o arquivo de `data/` e o trecho que o monta na pagina. A tabela do
que cada um tem esta em `plugins/previa-vitrine/referencias/molde.md`, secao 0.

Aponte a pasta que contem os dois, uma vez so:

```powershell
setx PREVIA_MOLDES "C:\Users\Familia\Desktop\SITES"
```

Abra um terminal novo depois: `setx` so vale para processos criados dali em
diante.

---

## O que o plugin faz

Substitui a corrente de prompts manuais que montava cada previa.

| skill | quando dispara |
| --- | --- |
| `nova-previa` | "faz uma previa para a loja X", "novo site vitrine" |
| `identidade` | "troca as cores para a marca X", "o acento agora e vinho" |
| `catalogo` | "importa as fotos do Instagram", "monta o catalogo" |
| `auditar` | "revisa antes de publicar", "esta pronto para subir?" |
| `publicar` | "sobe o site", "manda para a Vercel" |

Os scripts sao o que economiza tempo de verdade:

| script | o que resolve |
| --- | --- |
| `duplicar.mjs` | copia o molde sem o que nao deve viajar e renomeia o projeto |
| `tokens.mjs` | le os tokens e mede todos os pares de contraste, mais o modo avulso `--hex` |
| `normalizar-fotos.mjs` | dedupe, trim, preenchimento ate 3:4, 1400px, WebP |
| `catalogo-dimensoes.mjs` | preenche largura e altura reais e acha caminho quebrado |
| `auditar.mjs` | vira lint das armadilhas conhecidas e das pendencias que sobram |

E as referencias, que sao o conhecimento destilado dos ARQUITETURA dos dois
projetos: `molde.md`, `armadilhas.md`, `decisoes-de-conteudo.md` e
`checklist.md`.

---

## Rodar os scripts fora do Claude Code

Todos aceitam ser chamados direto. Os que usam `sharp` precisam rodar a partir da
raiz de um projeto que ja tenha feito `npm install`, porque resolvem a
dependencia do `node_modules` de la.

```bash
node plugins/previa-vitrine/scripts/tokens.mjs --hex "#8E1226" "#F3F2F1"
node plugins/previa-vitrine/scripts/auditar.mjs
node plugins/previa-vitrine/scripts/duplicar.mjs --molde simone --destino "../site loja nova" --nome loja-nova
```

---

## Requisitos

Node 20 ou mais novo. Nenhuma dependencia propria: o `sharp` vem do projeto que
esta sendo montado.
