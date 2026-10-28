# Veluna Plataforma

> Camada web da Veluna: `/chat` (conversa com o fluxo principal da Veluna no Sim Studio) e `/admin` (configuração da conexão). Uso interno da Sintetica.

## Resumo
- App Next.js com 2 páginas e rotas de API; **não contém o método da Veluna**, só a casca de aplicação.
- O método/conhecimento vive no monorepo `VELUNA` (`agents/veluna`). Spec viva: `agents/veluna/PLANOS/EXECUTIVO_plataforma_veluna.md` (vence qualquer divergência).
- A montagem do fluxo no Sim Studio é feita **pelo Gabriel, à mão**, em chat dedicado — nenhum agente faz isso. O ponto de contato é a URL/chave colada em `/admin`.
- Supabase guarda 3 tabelas: `platform_config`, `platform_flows`, `platform_params` (RLS ligado, sem policy; só a secret key lê/escreve).
- Em produção na Vercel (deploy automático a cada push em `main`).

## Status
- Último commit: 2026-09-28 (4 commits no total), branch `main`. Maturidade: **funcional, mas sem fluxo real publicado**.
- FEITO: scaffold, schema aplicado, `/admin` (chaves, lista de fluxos, parâmetros), `/chat`, merge das branches `build-admin` + `build-chat`, check-up de segurança, deploy Vercel.
- PENDENTE: o registro `platform_flows` com `slug='veluna-main'` apontava para um **mock local** (`localhost:3001/mock-flow`); só troca quando o Gabriel publicar o fluxo real no Sim Studio. A branch `prompt-lens/fluxo-sim-studio` do monorepo sugere trabalho de fluxo em curso (ver `veluna-prompt-lens.md`).
- As pastas `Veluna-Plataforma-build-admin` e `Veluna-Plataforma-build-chat` estão **vazias** (worktrees descartadas após o merge).

## Negócio e pessoas
- Dono do produto: Gabriel. Time Vercel: "Sintetica Solutions".
- É a interface de controle da superagente Veluna (marketing/copy/benchmarking) e porta de entrada para os subagentes.

## Stack e infraestrutura
- Next.js (App Router) + TypeScript + ESLint. **Atenção:** o `AGENTS.md` avisa que é uma versão do Next com breaking changes — ler `node_modules/next/dist/docs/` antes de codar.
- Supabase (projeto único, chaves novas `Publishable`/`Secret`, não `anon`/`service_role`); SQL direto via Session Pooler (porta 6543, modo transação) porque o host direto não resolve nesta máquina (IPv6).
- Vercel (Git Integration). Sim Studio como motor de fluxos.
- Variáveis (só nomes): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `DATABASE_URL` (só scripts). Detalhe em `docs/ENV_E_CHAVES.md`.

## Estrutura do repositório
- `src/app/admin` + `src/app/api/admin/{config,flows}` — painel.
- `src/app/chat` + `src/app/api/chat` — chat.
- `src/lib/supabase-admin.ts` (client de servidor, `server-only`), `src/lib/mask.ts`.
- `supabase/migrations/0001_platform_schema.sql`; `scripts/` (aplicar schema, mock server); `docs/ENV_E_CHAVES.md`.

## Como funciona
- `/admin` grava chaves/URL de fluxos em `platform_*`; `/chat` lê o fluxo ativo e repassa a conversa ao Sim Studio.
- Regras herdadas do monorepo: branches concomitantes em pastas isoladas, "nunca placeholder", toda variável nova vai para `ENV_E_CHAVES.md`, toda pasta tem `README`/`_index`, commit só na sessão de controle.

## Conexões com outros projetos da Sintetica
- **VELUNA** (método e agentes) · **Sim Studio** (fluxos) · mesmo padrão de deploy de `zombee-plataforma` e `maquina_de_vendas` · metodologia de branches vem do **Standard Process**.

## Ativos reutilizáveis
- Padrão "painel de chaves + registro de fluxos" (RLS sem policy + secret key só no servidor) serve a qualquer painel interno.
- Script de aplicação de migration via pooler.

## Riscos, dívidas e pendências
- `/admin` sem autenticação documentada — conferir antes de usar com chaves reais em produção.
- Dependência de fluxo manual no Sim Studio (gargalo humano).
- Credenciais cruas em arquivos temporários (`CREDENCIAIS_SUPABASE_TEMP.md`) foram prometidas para eliminação — verificar se sumiram.

## Onde ler mais
- `C:\dev\Veluna-Plataforma\CLAUDE.md`, `README.md`, `docs\ENV_E_CHAVES.md`, `EXECUCAO_MERGE.md`, `EXECUCAO_CHECKUP.md`
