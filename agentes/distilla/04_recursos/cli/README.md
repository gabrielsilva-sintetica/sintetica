# 04_recursos/cli/ — linhas de comando úteis para pesquisa e QA de front-end

> Sobe para: [índice geral](../../README.md).

CLIs que a base usou de verdade, com o comando que funcionou, a versão e a armadilha encontrada. **Quem atualiza:** o
orquestrador, a partir dos docs das rodadas. **Formato:** uma seção por CLI, sempre com versão fixa e data.
Regras: nada instalado globalmente (use `npx <pacote>@<versão>` ou um venv no scratchpad); telemetria desligada.

| CLI | Versão usada (data) | Para quê | Doc |
|---|---|---|---|
| `shadcn` | 4.22.1 (2026-10) | criar projeto, adicionar componente de registry, ver item, MCP | 16 §1.4, §5; 19 §3 |
| `skills` | 1.7.1 (2026-10-06) | instalar skills de agente | 19 §0, §2 |
| `gh` | da máquina | licença, estrelas, último push, arquivado; criar repositório | METODO §19 |
| `npm view` | Node 24 | datas de cada versão (fixar ≥ 2 semanas), licença, peer deps | METODO §10, §19 |
| `git` (clone raso/sparse) | da máquina | clonar só o que se lê | METODO §5 |
| `yt-dlp` | venv no scratchpad | buscar vídeos, data, duração, capítulos | METODO §7 |
| `youtube-transcript-api` | venv no scratchpad | ler legenda (nunca salvar) | METODO §7 |
| `csp_evaluator` | 1.1.8 | avaliar uma CSP real | 23 §2.4, §6 (a)2 |
| `esbuild` + `gzip -9` | npx | medir o peso de uma biblioteca | 11 §0 |
| `curl` | da máquina | status HTTP, cabeçalhos, API do webstatus.dev | 10 §9, 21 §2 |
| scripts de `04_recursos/ferramentas/` | — | aperto de mão MCP, auditorias por grep, manifesto, links | [04_recursos/ferramentas/README.md](../ferramentas/README.md) |

## shadcn (4.22.1)
```bash
npx shadcn@4.22.1 init -d                         # Next 16 + React 19.3 + Tailwind 4 + Base UI (medido, doc 16 §5)
npx shadcn@4.22.1 add @react-bits/<item>          # registry do diretório instala sem declarar
npx shadcn@4.22.1 add <item> --dry-run            # SEMPRE leia os caminhos antes
npx shadcn@4.22.1 view <item>                     # imprime o JSON do registry (escrever à mão)
npx shadcn@4.22.1 mcp                             # servidor MCP (ver 04_recursos/mcp/catalogo.md)
```
- **Armadilha:** numa worktree do Git, o `--dry-run` listou arquivos **fora do repositório** (`..\..\..\..\..\button.tsx`). Use `view` e escreva à mão (doc 19 §3).
- `shadcn` vira dependência do app depois do `init` (doc 16 §5).

## skills (1.7.1)
```bash
npx skills@1.7.1 add vercel-labs/agent-skills --list
npx skills@1.7.1 add vercel-labs/agent-skills -s web-design-guidelines -a claude-code --copy -y   # numa pasta temporária
```
- **Armadilha:** a skill pode buscar instruções na internet a cada uso (`web-design-guidelines`, `modern-web-guidance`). Leia tudo; fixe uma cópia local e reescreva o `SKILL.md` com origem, commit e licença (doc 19 §2).

## gh
```bash
gh auth status                                     # confira a conta ativa antes de criar/pushar
gh api repos/<dono>/<repo> --jq '.license.spdx_id, .stargazers_count, .pushed_at, .archived'
```
- **Armadilha:** com várias contas logadas, `gh` usa a ativa; neste repositório, só `gabrielsilva-sintetica`.
- No Git Bash, `gh api` pode não imprimir nada: use `GH_PAGER= gh api …`.

## npm view
```bash
npm view <pacote> time --json        # data de cada versão
npm view <pacote>@<versão> license peerDependencies exports
```
- **Regra:** versão com ≥ 2 semanas (em 2026-10-23, `@sentry/nextjs` 11.9.0 tinha 0 dia → ficou 10.76.2; doc 23 §6 (b)4).

## git (raso e sparse)
```bash
git clone -q --depth 1 --filter=blob:none --sparse https://github.com/<dono>/<repo>.git 05_terceiros/repos_ref/<nome>
git -C 05_terceiros/repos_ref/<nome> sparse-checkout set <pasta1> <pasta2>
git -C 05_terceiros/repos_ref/<nome> log -1 --format='%h %cs'
```
- **Armadilha:** Git Bash converte `/rota` em caminho do Windows → `MSYS_NO_PATHCONV=1`.

## yt-dlp e youtube-transcript-api (venv no scratchpad)
```bash
python -m venv <scratch>/venv && <scratch>/venv/Scripts/pip install youtube-transcript-api yt-dlp
<scratch>/venv/Scripts/yt-dlp "ytsearch8:<tema> 2026" --flat-playlist --print "%(id)s %(upload_date)s %(duration_string)s %(title)s"
<scratch>/venv/Scripts/yt-dlp --print upload_date,duration_string "https://www.youtube.com/watch?v=<id>"
```
- **Armadilha:** legendas bloqueadas por IP (`IpBlocked`, 429) nas rodadas 2 e 3 — **não insistir**; plano B do METODO §7 (transcrição oficial ou texto-base). `yt-dlp` pode precisar de `--js-runtimes node` (doc 24 T2).
- Transcrição nunca vai para o Git nem para o Drive; apague no fim.

## csp_evaluator (1.1.8)
```bash
npm i --prefix <scratch>/csp csp_evaluator@1.1.8   # no scratchpad
# script de ~25 linhas: lê o cabeçalho Content-Security-Policy da resposta e roda o avaliador (doc 23 §6 (a)2)
```
- Rodado na CSP real de um produto: 3 avisos informativos, nada HIGH/MEDIUM [MEDIDO, doc 23].

## esbuild + gzip (peso de biblioteca)
```bash
echo "export * from '<pacote>'" > <scratch>/e.js && npx esbuild@<versão> <scratch>/e.js --bundle --minify --outfile=<scratch>/o.js && gzip -9 -c <scratch>/o.js | wc -c
```
- Pesos medidos assim no doc 11 §0 (cobe 4,9 KB gz, motion 20,4…).

## curl
```bash
curl -s https://api.webstatus.dev/v1/features/<id> | python -I -m json.tool   # Baseline de um recurso
curl -sI -o /dev/null -w "%{http_code}" <url>                                  # status de um link (pausa entre pedidos)
```
- Para muitos links, use `node 04_recursos/ferramentas/conferir-links.mjs` (pausa e reescrita da tabela).
- **Armadilha:** `w3.org` responde 403 a cliente que não é navegador (proteção contra robôs): confira no navegador.
