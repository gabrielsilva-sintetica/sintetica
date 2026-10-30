# C2i — crm-agentico (MD de Execução)

> **Branch:** começou em `claude/clientes-campos-702c87` (até `63caebc`) e continuou em `claude/recursing-stonebraker-b8706d` (worktree `C:\dev\Sintetica\.claude\worktreesecursing-stonebraker-b8706d`), sessão própria "Painel | CRM agêntico, radar, sons e publicação", porque o chat de origem passou a fazer o Edwin.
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
- [x] T1. Check-up: 17 telas no ar abrem; único erro de console comum era `navigator.vibrate` antes do primeiro toque (corrigido em `packages/vega/src/som.ts`); rotinas sem erro; nenhum evento de erro em 24 h. Suítes locais: as falhas que aparecem com a suíte inteira do front sob carga (alerta de chaves, custos, demonstração, operação, frota) passam sozinhas (78/78): tempo esgotado, não defeito.
- [x] T2. Pesquisa de mercado dos 7 prospects (modo `mercado` do script; APLICADA EM PRODUÇÃO): NR-1 psicossocial (Colabor), FNRH digital e ocupação de BH (Mercure, Piemonte), temporada de luxo e Réveillon (DOIZ), cisão da Azzas e WhatsApp no varejo, MROSC (FAENOL), redes de empresários (Allhands), preço do WhatsApp desde 01/10; fontes no cadastro e uma tarefa comercial por empresa (`tarefa-c2i-*`).
- [x] T3. CRM agêntico: migration `20261030281500_painel_crm_agentico.sql` (radar no `list_crm` e rotinas `crm-follow-up` e `crm-noticias`), teste local verde; API `POST /crm/deals/{id}/vega?acao=` com seis ações (testes 8/8 em `clientes.rs`); guia §9 e ferramentas do Vega; `cache:atualizar`.
- [x] T4. Telas: `RadarDoCrm.tsx` (novo, no topo do CRM, quatro faixas com ação do Vega), "Ações do Vega" na gaveta (seis cartões no lugar do botão único), chip "parado há N d" no cartão; sons `acaoVega`, `radar`, `carimbo` (ficha salva); animações de entrada, varredura do radar, pulso do atraso e brilho do potencial, desligadas com `prefers-reduced-motion`.
- [ ] T5. Melhorias e polimento do que o check-up achar.
- [ ] T6. Publicar, conferir no ar e fechar (memória, READMEs, main).

## Sessões
- 2026-10-30 (noite): abertura.
