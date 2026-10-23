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
- [ ] **B** — `git init -b main`, `.gitattributes`, `.gitignore`, `repos_ref/MANIFESTO.md` gerado por `ferramentas/gerar-manifesto-repos-ref.mjs`, `ferramentas/clonar-repos-ref.mjs`, varredura de > 5 MB e de segredos, `AGENTS.md` + `CLAUDE.md`, README "Como este repositório funciona"; repositório **privado** `gabrielsilva-sintetica/aprendizado-frontend` publicado; URL no README, AGENTS.md, DRIVE.md; Google Doc "LEIA-ME — repositório" no Drive.
- [ ] **C** — Pastas `mcp/`, `cli/`, `apis/`, `toolkits/`, `links/`, `instrucoes/`, `agente/` com README e conteúdo inicial vindo dos docs; README "Mapa do repositório" e tópico 30 atualizados; commit + push.
- [ ] **D** — Rodadas 5, 6 e 7 (docs 25–30), cada uma em branch `rodada-0R`, integrada, repassada, higienizada, commitada, mesclada com `--no-ff` e com push.
- [ ] Este MD fechado com feito, não feito (com motivo) e próximo ato.

## Ler (e só isto)
- `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md`, `DRIVE.md`, `README.md`, `topicos/30-mapa-de-evidencias-e-indice.md` — manual, plano, Drive e mapa.
- `docs/diario/execucoes/README.md`, `35-ux-acoes-formularios--MD_EXECUCAO.md`, `24-mais-videos-ux-r3--MD_EXECUCAO.md` — histórico e estado do doc 24.
- Docs 23 (§0, §3, §4, §6) e 24 (§0, §4, §5) — para integrar e repassar.
- Rituais (só leitura): `Standard_Rituals_v2/{02.5,03,04,05,06,07,08,09,13,14}` e `K2CON/docs/rituais/REGRAS_COMPLEMENTARES_2026-10.md` (R1–R12).

## Touch
- Arquivos gerais: `README.md`, `topicos/30-…`, `docs/diario/execucoes/README.md`, `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md`, `DRIVE.md`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`, `.gitattributes`.
- `ferramentas/` (scripts de manifesto e clonagem), `repos_ref/MANIFESTO.md`, `repos_ref/README.md`.
- Pastas novas: `mcp/`, `cli/`, `apis/`, `toolkits/`, `links/`, `instrucoes/`, `agente/`.
- Tópico-guia novo (rodada 5): `topicos/36-padroes-de-grandes-marcas.md`.
- Docs das rodadas 25–30 (pelas sessões de pesquisa ou por mim) e seus MDs de execução.

## Do not touch
- `C:\dev\K2CON\**` — só leitura; quem aplica é o Controle.
- Docs 01–24 — registro histórico; erratas vão no índice.
- `webstar_raw/` — código de terceiros, fica só local (ignorado no Git).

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
Estado: em andamento
Log:

## Sessões
