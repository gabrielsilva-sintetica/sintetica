# EDWIN — o gravador de bordo (MD de Execução)

> **Branch:** `feat/edwin` (worktree `C:\dev\Sintetica\.claude\worktrees\clientes-campos-702c87`)
> **Responsável:** Claude Code, chat "Painel | Clientes: cadastro, CRM agêntico e polimento"
> **Data:** 2026-10-30
> **Pedido do Gabriel:** selecionar cliente, projeto ou demanda (no painel ou no chat), gravar até 1 h pelo microfone (celular ou computador), mandar a um Diretor com o contexto; Workers transcrevem; o Edwin planeja blocos (tarefas, demandas, CRM, propostas, Docs e Sheets pelo Drive, conversas do Vega que delegam aos Grok Bots) para o Gabriel escolher; página própria com identidade visual, Edwin flutuante como o Vega. Visão completa: `docs/integracoes/edwin.md`.

## RETOMADA (leia isto primeiro)
- **Pronto e testado na branch (`feat/edwin`), NÃO publicado.**
  - Banco: `20261030291000_painel_edwin.sql`.
  - API: `rotas/edwin.rs`.
  - Vega: 3 ferramentas.
  - CLI do Grok 1.11.0 (o `a2a edwin` entrou na 1.10.0): `a2a edwin`.
  - Tela: página `/edwin`, Edwin flutuante e atalhos (cliente, gaveta do CRM, Conversa); `/chat?thread=<id>` abre a conversa.
  - Suítes: banco, API (5 do Edwin), Vega 156/156, CLI 67/67, interface 459/459.
- **Bloqueio:** o modo automático negou a escrita da migration em produção ("Production Deploy"). Falta o Gabriel liberar.
- **Próximo ato, nesta ordem:**
  1. `git fetch origin && git merge origin/main`, conferindo antes o `migration list` do remoto.
  2. Aplicar a migration em produção, em transação, com a linha em `supabase_migrations.schema_migrations` (version `20261030291000`, name `painel_edwin`, statements = o SQL), por `docker exec -i crm-api-pg psql "$PAINEL_DATABASE_URL" -v ON_ERROR_STOP=1` (ou `supabase db push --db-url`). Registrar `INFRA-EDWIN-001` em `docs/ambiente/MUDANCAS_INFRA.md` e dar push (R8).
  3. Push na `main` (a Vercel publica a interface).
  4. IMEDIATAMENTE antes do Fly: `git fetch origin && git merge origin/main` de novo (lição do v39) e `bash infra/deploy.sh`. A máquina do Vega troca por cerca de 1 min. A BASE do Vega é versionada em `services/agente/base` e já foi regenerada (`npm run cache:atualizar -w @sintetica/agente`).
  5. Conferir no ar com o login do Gabriel: `/edwin`, Edwin flutuante, atalhos e um pedido só de texto de ponta a ponta (cria, envia, a conversa "Edwin: plano …" abre, os blocos aparecem, executar). O áudio real só se testa no navegador do Gabriel (o do app bloqueia o microfone). Capturas 1440 e 375 em `docs/diario/execucoes/capturas/edwin-no-ar/`.
  6. Mandar o primeiro pedido com áudio real e acompanhar até a transcrição voltar (`a2a edwin entregar`).

## Decisões
- **E1.** O Edwin é o Vega vestido numa conversa com nome próprio ("Edwin: plano", "Edwin → bloco"), sem papel nem `system` próprio (cache da BASE). Vira agente próprio pela API depois.
- **E2.** Blocos `tarefa`, `demanda`, `crm`, `cliente` e `nota` o painel executa na hora; `proposta`, `drive`, `chat` e `diretor` viram conversa do Vega que delega aos Diretores (Docs e Sheets sempre por eles). Sem confirmação nenhuma (R10).
- **E3. Custo da API** (estudo do chat do cache; detalhe em `docs/integracoes/edwin.md`):
  - ferramentas no fim do catálogo;
  - texto fixo no guia §13;
  - esforço médio nos blocos;
  - o primeiro bloco abre na hora e os outros 15 s depois;
  - transcrição acima de 40 mil caracteres em resumo e trechos (`de` e `ate`).
- **E4.** O pedido só é criado depois que o microfone abre (negado não deixa pedido vazio). Gravação em partes de 20 s no Storage, com nova tentativa; limite de 1 h.

## Ler / Touch / Do not touch
- **Touch:** a migration `20261030291000_*`, `supabase/tests/edwin.sql`, `services/painel-api/src/rotas/edwin.rs` (mais `rotinas.rs` e `chat.rs` só para `options`), `services/agente/src/tools/edwin.ts`, guia §13, `agentes/grokbot/cli` (`comandos-edwin.js`), `apps/painel/features/edwin/**`, os atalhos em `clientes/ClienteDetalhe.tsx`, `clientes/NegocioSheet.tsx` e `chat/ChatReal.tsx`, e `packages/ui` (menu e ícone).
- **Do not touch:** galáxia, frota, Manual de Bordo, comercial, WhatsApp e voz (outros chats).

## Tópicos
- [x] Banco, API, Vega, CLI, tela, atalhos, flutuante, testes, docs e regras de custo.
- [ ] Aplicar a migration em produção (bloqueado: libera o Gabriel), publicar e conferir no ar.
- [ ] Primeiro pedido com áudio real de ponta a ponta.

## Sessões
- 2026-10-30 (noite): tudo acima, até o bloqueio da migration.
