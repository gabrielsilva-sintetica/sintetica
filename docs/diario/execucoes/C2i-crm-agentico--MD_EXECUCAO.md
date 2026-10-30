# C2i — crm-agentico (MD de Execução)

> **Branch:** `claude/clientes-campos-702c87` (mesmo worktree da C2h, juntado com a `main` em `8b7c693`)
> **Responsável:** Claude Code, chat "Painel | Clientes: cadastro, CRM agêntico e polimento" (antes "Campos novos do cadastro de clientes")
> **Data:** 2026-10-30
> **Pedido do Gabriel:** "Faz um check-up de tudo; melhorias onde puder; polimento simples onde puder usando dos métodos que aplicamos em todos aqui (não precisa invocar o Distilla agora); e tudo que puder somar de ferramentas agênticas dentro do processo, por favor, além de pesquisas úteis de mercado para cada empresa do CRM; e depois rodada de melhorias de tudo no painel, onde fizer sentido; E gera mais efeitos sonoros onde fizer sentido, assim como animações e elementos e etc, por favor. Veja toda função útil de CRM agêntica que você puder colocar, por favor."

## RETOMADA (leia isto primeiro)
- Em andamento. Ver os tópicos.

## Ler / Touch / Do not touch
- **Ler:** MD C2h, proposta `docs/integracoes/clientes-pesquisa-oportunidades.md` §3 (rotinas), `apps/painel/lib/sons.ts`.
- **Touch:** migration nova, `rotas/clientes.rs`, `tools/clientes.ts`, guia §9, `features/clientes/**` (menos `comercial/` e WhatsApp), `lib/sons.ts` (só sons novos no fim da lista), `clientes_crm_dados.py`, `docs/`.
- **Do not touch:** áreas de outros chats (galáxia, frota, Manual de Bordo, comercial, WhatsApp, voz) além de correção pontual de erro achado no check-up, com aviso ao dono.

## Decisões
- **I1. Ações agênticas por negócio** pela rota que já existe (`POST /crm/deals/{id}/vega`), com `acao` no corpo: pesquisa (padrão de hoje), follow-up, reunião, proposta, referência. Cada uma abre uma conversa com nome e descrição próprios (R12).
- **I2. Rotinas da proposta §3** que fazem sentido sem decisão pendente: `crm-follow-up` (diária) e `crm-noticias` (semanal). A "Oportunidade de expansão" continua fora: o formato ainda não foi escolhido.

## Tópicos
- [ ] T1. Check-up do painel no ar e dos testes.
- [ ] T2. Pesquisa de mercado dos 7 prospects (seção nova na pesquisa, com fonte).
- [ ] T3. CRM agêntico: banco (última atividade por negócio, rotinas), API (ações), Vega (guia).
- [ ] T4. Telas: radar do CRM, menu de ações do Vega, sons e animações.
- [ ] T5. Melhorias e polimento do que o check-up achar.
- [ ] T6. Publicar, conferir no ar e fechar (memória, READMEs, main).

## Sessões
- 2026-10-30 (noite): abertura.
