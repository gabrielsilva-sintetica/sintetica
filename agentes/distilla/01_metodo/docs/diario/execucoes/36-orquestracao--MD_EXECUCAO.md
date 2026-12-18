# MD de execução — `36-orquestracao`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end → super-repositório)
Branch:      main (frente "orquestração do repositório"); rodadas em rodada-05, rodada-06, rodada-07
Assignee:    Claude Code — chat orquestrador aberto em C:\dev\aprendizado_frontend (único dono da pasta desde 2026-10-23)
Packet:      PROMPT_ORQUESTRADOR.md + pedido do humano, nas palavras dele: "programe mais 3 rodadas de pesquisas (mesmo
             padrão, 10 repositórios, 10 links, 20 vídeos sobre design e UX e layouts e copywriting e usuabilidade e
             formulários e conversão e landing page) e some também na busca de cada rodada 20 sites de grandes marcas de
             e-commerce, tecnologia, moda ou arte, assim como 20 apps/programas/plataformas dos mesmos setores de grande
             magnitude (para absorver layout, qualidade de uso, etc). E então, já crie um novo chat dentro especificamente
             da pasta do aprendizado de frontend (...) e transforme de fato num repositório, publicado no GitHub da
             Sintetica, com tudo de útil; o que for arquivo pesado ou mídia ou componente maior, joga no Drive (...)
             Esse repositório vai virar um super repositório de toolkits, conexões de Drive, MCPs e CLIs e APIs, MDs e
             documentos de instrução, massas de links úteis, etc" · "Lembre-se de sempre salvar tudo de útil no
             aprendizado de frontend."
Ref_commit:  n/a no ato 1 (pasta ainda não é Git)
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: aberta
```

## Aceite
- [ ] **A** — Docs 23 e 24 integrados (README, tópico 30, README das execuções); listas (a)/(b)/(c) dos dois repassadas ao Controle (`local_95af2cbc-7535-439e-a6c8-dfce7ea83cee`).
- [ ] **B** — `git init -b main`, `.gitattributes`, `.gitignore`, `05_terceiros/repos_ref/MANIFESTO.md` gerado por `04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs`, `04_recursos/ferramentas/clonar-repos-ref.mjs`, varredura de > 5 MB e de segredos, `AGENTS.md` + `CLAUDE.md`, README "Como este repositório funciona"; repositório **privado** `gabrielsilva-sintetica/aprendizado-frontend` publicado; URL no README, AGENTS.md, DRIVE.md; Google Doc "LEIA-ME — repositório" no Drive.
- [ ] **C** — Pastas `04_recursos/mcp/`, `04_recursos/cli/`, `04_recursos/apis/`, `04_recursos/toolkits/`, `04_recursos/links/`, `instrucoes/`, `06_agente/` com README e conteúdo inicial vindo dos docs; README "Mapa do repositório" e tópico 30 atualizados; commit + push.
- [ ] **D** — Rodadas 5, 6 e 7 (docs 25–30), cada uma em branch `rodada-0R`, integrada, repassada, higienizada, commitada, mesclada com `--no-ff` e com push.
- [ ] Este MD fechado com feito, não feito (com motivo) e próximo ato.

## Ler (e só isto)
- `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md`, `DRIVE.md`, `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` — manual, plano, Drive e mapa.
- `docs/diario/execucoes/README.md`, `35-ux-acoes-formularios--MD_EXECUCAO.md`, `24-mais-videos-ux-r3--MD_EXECUCAO.md` — histórico e estado do doc 24.
- Docs 23 (§0, §3, §4, §6) e 24 (§0, §4, §5) — para integrar e repassar.
- Rituais (só leitura): `Standard_Rituals_v2/{02.5,03,04,05,06,07,08,09,13,14}` e `K2CON/docs/rituais/REGRAS_COMPLEMENTARES_2026-10.md` (R1–R12).

## Touch
- Arquivos gerais: `README.md`, `03_conhecimento/topicos/30-…`, `docs/diario/execucoes/README.md`, `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md`, `DRIVE.md`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`, `.gitattributes`.
- `04_recursos/ferramentas/` (scripts de manifesto e clonagem), `05_terceiros/repos_ref/MANIFESTO.md`, `05_terceiros/repos_ref/README.md`.
- Pastas novas: `04_recursos/mcp/`, `04_recursos/cli/`, `04_recursos/apis/`, `04_recursos/toolkits/`, `04_recursos/links/`, `instrucoes/`, `06_agente/`.
- Tópico-guia novo (rodada 5): `03_conhecimento/topicos/36-padroes-de-grandes-marcas.md`.
- Docs das rodadas 25–30 (pelas sessões de pesquisa ou por mim) e seus MDs de execução.

## Do not touch
- `C:\dev\K2CON\**` — só leitura; quem aplica é o Controle.
- Docs 01–24 — registro histórico; erratas vão no índice.
- `05_terceiros/webstar_raw/` — código de terceiros, fica só local (ignorado no Git).

## Fora de escopo
- Aplicar recomendações na K2CON. Instalar apps. Criar contas. Publicar o repositório como público.

## Tópicos

### T1 — Tarefa A: integrar docs 23 e 24 e repassar ao Controle
Estado: feito
Log:
- 2026-10-23 — Lidos os MDs da casa e os rituais. O MD do doc 24 diz "concluída" (sessão `local_4ca001b4…` terminou T1–T5): os dois docs são integrados juntos.
- 2026-10-23 — README (2 linhas na tabela de docs; 10 clones do doc 23 em "Material bruto"), tópico 30 (erratas do doc 23 §4 + nuance `webauthn-rs` entre 24 e 23 + GOV.AU fora do ar; docs de estudo; 10 linhas no mapa problema → guia; 2 linhas de confiança), README das execuções (MDs 23, 24 e 36), `PLANO_DE_RODADAS.md` (doc 24 pronto). Só acréscimos.
- 2026-10-23 — Listas (a)/(b)/(c) dos docs 23 e 24 enviadas numa mensagem ao Controle (SendMessage; entregue na fila da sessão, leitura não confirmada pela rota).

### T2 — Tarefa B: Git e GitHub
Estado: feito
Log:
- 2026-10-23 — `gh auth status`: conta ativa `gabrielsilva-sintetica` (escopo `repo`); nome `aprendizado-frontend` livre.
- 2026-10-23 — Varredura: nenhum arquivo > 5 MB fora de `05_terceiros/repos_ref/`/`05_terceiros/webstar_raw/`; nenhum segredo (grep do prompt B5); único `.env*` é `04_recursos/starter_kit/nextjs/.env.example` (sem valor real). E-mails no Git: só a conta do Drive (já no DRIVE.md por decisão do humano) e exemplos `*.invalid`/`exemplo.com.br`.
- 2026-10-23 — `04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs` → `05_terceiros/repos_ref/MANIFESTO.md` (113 clones). Licença lida do LICENSE antes do `package.json`; correções feitas na 2ª passada: MPL cita as GNU (axe-core-npm, cssremedy não são GPL), sentry-javascript é MIT com parte FSL, htmx é 0BSD; 5 clones **sem licença** declarada (agent-skills, getlayers-plugin, nim, open-react-template, tailwind-landing-page-template — conferido na API do GitHub: `license: null`). `04_recursos/ferramentas/clonar-repos-ref.mjs` lê o manifesto (`--fixar` = sha exato).
- 2026-10-23 — Sem identidade global do Git: usei a mesma da K2CON (`Gabriel Silva <gabrielsilva@sinteticasolutions.com.br>`), configurada **só neste repositório** (`git config` local).
- 2026-10-23 — Commit `8d5daed` ("chore: repositório…", 145 arquivos) → `gh repo create gabrielsilva-sintetica/aprendizado-frontend --private --source . --remote origin --push` → `visibility: PRIVATE`, https://github.com/gabrielsilva-sintetica/aprendizado-frontend; `git status` limpo.
- 2026-10-23 — Drive: conector na conta `silva.gab.music539@gmail.com` (dono da pasta conferido). Google Doc [LEIA-ME — repositório](https://docs.google.com/document/d/1JNndk_5SSV_A40J7foiNZ365nu-tZsfyAlN1jDbZmZQ/edit) criado na raiz da pasta e relido. URL do repo no README, AGENTS.md e DRIVE.md (inventário com a 1ª linha).

### T3 — Tarefa C: estrutura de super-repositório
Estado: feito
Log:
- 2026-10-23 — Pastas novas com README: `04_recursos/mcp/` (catálogo: 10 MCPs por aperto de mão dos docs 19, 22, 23 + 5 lidos; `mcp.json.exemplo` com 7 entradas), `04_recursos/cli/` (11 CLIs com comando, versão e armadilha), `04_recursos/apis/` (7 APIs com `curl`), `04_recursos/toolkits/` (kits, 13 scripts, 4 skills), `04_recursos/links/` (10 temas, 121 links curados dos docs, dedupe por URL), `instrucoes/` (2 modelos de brief + checklist de fim de rodada), `06_agente/` (especificação v0).
- 2026-10-23 — `04_recursos/ferramentas/` ganhou `conferir-links.mjs` (status HTTP com pausa de 700–800 ms; HEAD e GET de reserva; `Accept: text/html` — sem ele ngccoin e crates.io davam 404), `gerar-lista-videos.mjs` (71 vídeos dos docs 18, 21, 24 → `04_recursos/links/videos-ux.md`) e `capturar-telas.mjs` (Chrome instalado via Playwright do cache `~/.cache/k2con-qa`; testado na Shopify: 200 nas duas larguras; arquivos de teste apagados).
- 2026-10-23 — Status dos 121 links: 121 respondem; 116 com 200 direto, 5 com 200 depois de redirecionar de domínio, 10 com 403 de proteção contra robôs (w3.org, securityheaders, Coinbase, PCGS, Numista, leilões), endpoints MCP 400/401/405 sem credencial (esperado). Vídeos: não conferidos de propósito (YouTube bloqueia).
- 2026-10-23 — **Decisão sobre capturas:** o conector do Drive leva o arquivo inteiro dentro da chamada (inviável para ~80 PNGs por rodada). Achei o Google Drive para Desktop montado em `G:\` com `G:\Meu Drive\SINTETICA SOLUTIONS\aprendizado-frontend\capturas` (mesma pasta). Fluxo: script grava PNG → copia para o `G:` → link pelo conector. Registrado em METODO §8, DRIVE.md regra 5 e no brief.
- 2026-10-23 — README ("Mapa do repositório"), tópico 30 (pastas novas + 4 linhas no mapa problema → guia), METODO §8, DRIVE.md, `04_recursos/ferramentas/README.md`.
- 2026-10-23 — Medida de base para a higiene: `05_terceiros/repos_ref/` 2,7 GB; `05_terceiros/webstar_raw/` 1,7 MB.
- 2026-10-23 — Commit `5d2752e` ("feat: estrutura de super-repositório…") na main + push.

### T4 — Tarefa D: rodada 5 (docs 25 e 26)
Estado: em andamento
Log:
- 2026-10-23 — Branch `rodada-05` criada a partir de `5d2752e` (sem worktree, na própria pasta).
- 2026-10-23 — Decisão (D3): rodadas em sequência (5 → 6 → 7, como o prompt pede "na ordem"), cada uma com duas sessões paralelas nesta pasta, para a rodada seguinte não repetir itens da anterior. Sessões abertas: `rodada5-doc25` ([local_f633ce76-9bd9-49c7-99c2-f75cfe6836d5]) para o doc 25 e `rodada5-doc26` ([local_2289968a-1069-4b47-a2d1-743c067a4d89]) para o doc 26, com os briefs de `instrucoes/` preenchidos. Regra para elas: só os próprios arquivos, sem commit, sem trocar de branch. Eu não troco de branch enquanto elas rodam.
- 2026-10-23 — As duas sessões terminaram ("Feito" nos MDs). Doc 25: 10 repos, 10 links, 20 sites (Magalu bloqueada → Americanas), 20 apps, 2 MCPs, 38 capturas no Drive (9 sites e 10 apps; 10 sites bloquearam o Chrome headless), 10 clones. Doc 26: 20 vídeos (2 transcrições oficiais, 14 textos-base, 4 descrição), nenhum repetido (lista gerada: 91 vídeos, cada ID num só doc).
- 2026-10-23 — Integração: manifesto (123 clones), `04_recursos/links/videos-ux.md` (91), inventário do DRIVE.md (+38 linhas), `04_recursos/links/ecommerce-conversao.md` (+10 links), `04_recursos/links/grandes-marcas.md` novo (20 sites + 20 apps; todos responderam ao conferidor), `04_recursos/mcp/catalogo.md` (+2 testados, +3 lidos), **tópico 36 novo** (padrões de grandes marcas), README (2 linhas de docs, clones, "Comece aqui"), tópico 30 (índice 36, erratas da rodada 5, 4 linhas no mapa, 2 de confiança), README das execuções, PLANO (rodada 5 feita + trocas), `06_agente/especificacao.md` (critério de páginas públicas, histórico).
- 2026-10-23 — Listas (a)–(d) dos docs 25 e 26 enviadas ao Controle (entregue; leitura não confirmada pela rota), com a **prioridade 0**: telefone e nome do contato na URL do redirecionamento de erro do `/p/[slug]` (achado pelos dois docs).
- 2026-10-23 — Higiene: projeto 2,499 GB (quase tudo `05_terceiros/repos_ref/`, material de estudo, não cache) + temporários 0,072 GB. Os 72 MB são o scratchpad de uma sessão antiga (rodadas 1–4): **remoção bloqueada** pelo ambiente (pasta de outra sessão protegida) — fica para o humano, se quiser. Meus temporários apagados (KB).
- 2026-10-23 — Commit `92f82ab` (rodada 5) → `git merge --no-ff rodada-05` (`43d5e4e`) → push; `git status` limpo. **Rodada 5 pronta.**

### T5 — Tarefa D: rodada 6 (docs 27 e 28)
Estado: feito (commit `db44cf0`, merge `11d93d6`, push em 2026-10-24)
Log:
- 2026-10-23 — Branch `rodada-06` criada a partir de `43d5e4e`.
- 2026-10-23 — **Bloqueio do ambiente:** abrir sessão nova só é aceito num turno iniciado por mensagem do humano; este turno foi aberto pelo aviso de fim das sessões da rodada 5, e o `start_session` foi recusado. Decisão (prompt D3: "se preferir fazer sozinho, faça um doc de cada vez"): faço os docs 27 e 28 nesta sessão, em sequência, com os mesmos briefs de `instrucoes/` e um MD de execução para cada doc.
- 2026-10-23/24 — Doc 27 (MD 27 fechado): 10 repos (Liveblocks pela API: nome de arquivo com `*` impede o clone no Windows), 10 links, 20 sites a 1440/375 px com roteiro de extração em JS + 4 páginas de preço, 20 apps (Google Play lido no navegador embutido — o WebFetch trunca a página), Supabase MCP 0.13.0 (13 ferramentas), 40 capturas sem bloqueio. Scripts novos: `04_recursos/ferramentas/medir-repo.py`.
- 2026-10-23/24 — Doc 28 (MD 28 fechado): 20 vídeos; `IpBlocked` no 1º pedido; 1 transcrição oficial (Apple), 15 textos-base NN/g/guia da autora, 4 descrições; páginas de vídeo da NN/g não têm transcrição.
- 2026-10-24 — Integração: manifesto (132 clones), `04_recursos/links/videos-ux.md` (111), DRIVE.md (+40), `04_recursos/links/` (+40 sites/apps em `grandes-marcas.md`, +22 em `ux-pesquisa.md`, +4 em `design-systems.md`, +1 MCP; todos responderam), `04_recursos/mcp/` (+Supabase), tópico 36 (passos 11–16), README, tópico 30 (índice, erratas, 4 linhas no mapa, 2 de confiança), README das execuções, PLANO, `06_agente/especificacao.md`, `04_recursos/ferramentas/` e `04_recursos/toolkits/`.
- 2026-10-24 — Listas (a)–(d) dos docs 27 e 28 enviadas ao Controle (entregue; leitura não confirmada).
- 2026-10-24 — Higiene: projeto 2,561 GB (+62 MB de clones novos, material de estudo) + temporários 0,072 GB (scratchpad protegido da sessão antiga); venv, metadados, capturas e cache do npm já apagados ao longo da rodada. `Higiene: 2,63 GB → 2,63 GB`.

### T6 — Tarefa D: rodada 7 (docs 29 e 30) + pedidos novos do humano (docs 31–34, malha de design, VM do Colab)
Estado: feito (commit único da rodada 7 na branch `rodada-07`, merge `--no-ff` e push — hash no próximo log)
Log:
- 2026-10-24 — Doc 29 (MD 29 fechado): 10 repos, 10 links, 20 sites com `04_recursos/ferramentas/detectar-pilha.js` (novo) e tabela
  "pilha → onde aprender", 20 apps na VM, 26 capturas. Pedido do humano no meio: anotar componentes e organização de
  scripts de cada site e ligar ao lugar onde se aprende — atendido na §3.1.
- 2026-10-24 — Pedidos novos do humano: (1) Nano Banana/Antigravity com pedaço do Prompt-Lens; (2) +30 vídeos com
  computação no Colab, depois corrigido para "não vídeos: mais 10 sites como shadcn/React Bits + 2 apostilas de design
  gráfico, tudo interconectado"; (3) notebook de Managed Agents. As sessões 5A, 5B e 7B receberam pedidos diretos do
  humano em paralelo; coordenação por mensagem: 7B → doc 30 com 30 vídeos; 5B → doc 31 + `04_recursos/toolkits/estudo-de-videos` +
  `04_recursos/toolkits/geracao-de-imagens` (absorveu o kit da 7B e o notebook); 5A → doc 32 + `04_recursos/toolkits/pesquisa-na-vm` +
  `04_recursos/toolkits/sistema-de-ilustracao`; orquestrador → docs 33 e 34 + `03_conhecimento/design/` + `04_recursos/toolkits/direcao-de-design`.
- 2026-10-24 — Computação terceirizada: VM do Colab `fe-r07c` (modelo do Prompt-Lens) para clones, medição, inventário,
  apostilas e apps; local só texto. Memória do projeto gravada.
- 2026-10-24 — Malha `03_conhecimento/design/`: 17 conceitos, 34/36 tópicos ligados, rodapé em todos os tópicos, 0 pendências no
  `--conferir`.
- 2026-10-24 — Integração: README, tópicos 30 e 36, AGENTS, METODO (§5, §8.5–8.6, §9.5, §14.5), PLANO, DRIVE (+51
  capturas r07/r08), `04_recursos/links/` (+10 bibliotecas, +10 links, +20 sites, +20 apps), `04_recursos/mcp/` (+3 + 2 "não usar/pago"),
  toolkits e ferramentas README, agente, brief-modelo, índice de execuções.
- 2026-10-24 — Exclusão de `04_recursos/toolkits/nano-banana-antigravity/` bloqueada pelo ambiente (ação irreversível); como os docs 30
  e 32 citam os prompts por arquivo, a pasta entra no commit marcada como absorvida por `geracao-de-imagens/`.

## Sessões

### 2026-10-24 — orquestrador (fechamento da rodada 7)
- Feito: T5 (estado corrigido) e T6.
- Não feito (motivo): passe interativo a 375 px na rodada 7 (tempo para pilha e malha); aperto de mão dos MCPs do doc 33
  (exigiria baixar pacotes); fusão `04_recursos/ferramentas/yt-legendas` × `04_recursos/toolkits/estudo-de-videos` (duas sessões, interfaces
  diferentes, sem teste conjunto); apagar a pasta da 7B (bloqueado; mantida como referência).
- Próximo ato: (1) retroaplicar `detectar-pilha.js` aos 40 sites das rodadas 5–6 e ligá-los à malha; (2) fundir os kits
  de vídeo; (3) aperto de mão dos MCPs novos na VM; (4) rodada 9 a partir do doc 35.

