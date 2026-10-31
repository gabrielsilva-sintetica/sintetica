# EDWIN — o gravador de bordo (MD de Execução)

> **Branch:** `feat/edwin` (worktree `C:\dev\Sintetica\.claude\worktrees\clientes-campos-702c87`)
> **Responsável:** Claude Code, chat "Painel | Clientes: cadastro, CRM agêntico e polimento"
> **Data:** 2026-10-30
> **Pedido do Gabriel:** selecionar cliente, projeto ou demanda (no painel ou no chat), gravar até 1 h pelo microfone (celular ou computador), mandar a um Diretor com o contexto; Workers transcrevem; o Edwin planeja blocos (tarefas, demandas, CRM, propostas, Docs e Sheets pelo Drive, conversas do Vega que delegam aos Grok Bots) para o Gabriel escolher; página própria com identidade visual, Edwin flutuante como o Vega. Visão completa: `docs/integracoes/edwin.md`.

## RETOMADA (leia isto primeiro)
- **NO AR desde 2026-10-30 (noite), conferido com o login do Gabriel.** Banco (`INFRA-EDWIN-001`), API e agente no Fly (release a partir de `c8523b8`), interface na Vercel (`5c457bb` e seguintes), CLI do Grok 1.11.0 com `a2a edwin`. Capturas em `docs/diario/execucoes/capturas/edwin-no-ar/`.
- **Testado no ar de ponta a ponta com texto:** pedido da FAENOL criado, "Edwin: plano" aberto, o Edwin (Vega) leu o contexto e propôs 2 blocos de CRM, os dois executados pelo painel. **Esse teste deixou dados reais na FAENOL em produção:** uma tarefa ("Tarefa: conferir o cadastro da FAENOL (CNPJ, sede, representante, natureza)") e uma nota ("Nota no CRM: retrato da FAENOL e o que falta confirmar"), além do pedido no histórico do Edwin. São úteis (a dúvida do CNPJ é real), mas nasceram de um teste: apague na tela se não quiser.
- **Não testado:** captura de áudio de verdade (o navegador do app bloqueia o microfone) e a transcrição pelo Diretor e Workers. Próximo ato: o Gabriel grava um áudio curto na página (celular ou computador), envia, e acompanhamos a cápsula até a transcrição voltar (`a2a edwin entregar`); depois o planejamento sai sozinho.
- **Identidade (30/10, a pedido do Gabriel):** o "gravador de bordo" em cobre e latão: robô-gravador com carretes nos olhos, deck com VU de agulha e carretes que passam a fita, LCD, cápsula-cassete na rota, blocos por quem executa, boletim com números reais e sons próprios (`edwinRec`, `edwinParar`, `edwinFita`, `edwinSelo`).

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
- [x] Migration em produção, publicação e conferência no ar (com texto).
- [x] Identidade própria do Edwin (gravador de bordo).
- [x] Primeiro pedido com áudio real de ponta a ponta (30/10, pedido ea61d063: 13 s, transcrito pelos Workers, 1 bloco de nota proposto, viagem exibida certa).

## Sessões
- 2026-10-30 (noite): tudo acima; o Gabriel liberou a migration; publicado e conferido no ar; identidade reforçada a pedido dele.
