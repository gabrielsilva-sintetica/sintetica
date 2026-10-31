# Projetos dentro dos planetas (galáxia viva, frente 2) — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto/branch:** painel-a2a / `claude/gvi-projetos-dos-planetas-69e02f`

## 1. Estado em uma tela
- `painel.project_sections` em produção, com 19 seções dos 5 clientes (IOCUS: Admin, App e WebApp, Site, Backend, Agente NFC, Admin no Android; K2CON: Sistema de Parcerias, Portal, API e 4 frentes do contexto; Áurea: Plataforma, Admin, Estação, Academy; Via Permuta e FENSOR: uma frente cada, do contexto).
- Agentes, execuções e eventos têm `section_id`; a frota marca por `metadata.section` (agente) ou `data.section` (evento).
- A galáxia desenha as seções no chão da superfície, como estruturas vivas (desenho provisório em luzes de cidade dentro do `CorpoEmNiveis`), e lista no painel do projeto focado. A arte vem da fábrica (brief de recorte do terreno enviado).

## 2. Decisões e o porquê
- Seções como **estruturas vivas no chão** (região, cidade, complexo, obra), nunca selos ou bolinhas — Gabriel, 31/10: "tudo dentro do planeta, dentro da estrutura viva da narrativa... ALTO NÍVEL SEMPRE", sempre na identidade visual. Elas moram no grupo que gira da superfície; por isso a posição não depende do sol (núcleo = mais arquivos, anéis na ordem fixa dos tipos) e a arte sai por img2img do recorte do próprio terreno.
- (rodada 1, superada) Bases **dentro** do planeta, não estações em órbita — o Gabriel pediu "os projetos Admin, WebApp e Site dentro do IOCUS"; as órbitas já são dos agentes.
- (rodada 1, superada) Lado do sol = tem código; lado da noite = só no contexto. Hoje: obra (sem código) no anel da borda.
- Execução sem marca ganha a seção **deduzida pela branch e pelo resumo** no cliente (`secaoPelaPista` em `frota-api.ts`), só quando uma seção só bate; a marca do banco vence; o painel diz "seção pela branch". Melhoria retroativa sem tocar no banco (rodada 5).
- Marcação retrocompatível por gatilho (metadata/data), sem mudar assinatura de função — nenhum agente antigo quebra.
- Atividade medida nos 30 dias antes do último commit do repositório — o clone local pode estar parado.

## 3. O que aprendi
- O número `20261031210000` já estava ocupado no remoto por outro chat; conferir `supabase_migrations.schema_migrations` antes de aplicar.
- `git fetch` do IOCUS e da K2CON falha com a conta ativa do git (outras contas); o script lê o ref mais novo entre `HEAD` e `origin/HEAD`.
- Testes na VPS: `git worktree add` a partir de `~/build/sintetica` (o `--reference` não aceita checkout ligado), `npm ci` e `npx tsc` / `npx vitest` em `apps/painel`; `cargo check` com `CARGO_TARGET_DIR=~/build/cache/painel-api-target`.
- Nesta máquina (box): `git fetch/push` só com o token de `gabrielsilva-sintetica` (o `GH_TOKEN` ativo é de outra conta); testes do painel com `PATH=/usr/local/bin:$PATH` (Node 24), porque o Node 20 de `~/.local/bin` quebra o vitest. Sem banco nem VPS aqui.
- Variáveis (só nomes): `PAINEL_DATABASE_URL`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `GITHUB_READ_TOKEN`.

## 4. Como continuar
1. Projeto ou pasta nova: `python scripts/galaxia/varrer_secoes.py` (a máquina viva chama; `action=created` = encomendar arte).
2. Arte: `EstacoesDoPlaneta.tsx` já desenha cada seção dentro do `<CorpoEmNiveis corpo={b.corpo}>`; a arte publicada pela fábrica cobre o desenho próprio sozinha.
3. Marca no passado do banco (execuções fechadas sem `section_id`): a regra de `secaoPelaPista` em SQL, uma vez, na VPS — só se o Gabriel quiser.
4. Agente trabalhando numa seção: `"secao": "admin"` no JSON do `registrar_sessoes.py` ou `data.section` no evento.

## 5. Ligações
`docs/integracoes/secoes-dos-projetos.md`, `docs/diario/execucoes/GVI-projetos-dos-planetas--MD_EXECUCAO.md`, `docs/integracoes/niveis-de-detalhe.md`, `apps/painel/features/agentes/frota/POSICOES.md`.
