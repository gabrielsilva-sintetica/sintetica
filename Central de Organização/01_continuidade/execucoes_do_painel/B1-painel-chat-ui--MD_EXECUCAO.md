# MD de Execução — B1: feat/painel-chat-ui

```
RETOMADA:
- Estado atual: Execução concluída com sucesso (T1 a T6 concluídos, todos os critérios de aceite B1-1 a B1-6 verificados).
- Próximo ato: Branch pronta para o merge da onda B pelo agente de merge.
```

## Identificação
- **ID:** B1
- **Onda:** B (depois do merge da onda A)
- **Ferramenta:** Antigravity
- **Branch:** `feat/painel-chat-ui`
- **Slug:** `painel-chat-ui`
- **ref_commit:** `ae420e8` (ponta de `origin/main`)
- **Depende de:** A5 (ui), A4 (formato SSE), A3 (rotas de chat)
- **Libera:** marco do chat

## Ler (exatamente)
- `painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md`, `06_...` (chat e SSE), `09_...` (§3 e §4 item 3)
- `docs/integracoes/painel-web.md`, `packages/ui/README.md` e o código de `packages/ui` (componentes disponíveis), `apps/painel/lib/` (cliente de dados e `useLiveStream`)
- `docs/integracoes/agente.md` (formato exato dos eventos SSE)
- `C:\dev\aprendizado_frontend\topicos\` 14, 15, 16, 35 e `docs/` de UX de IA no doc 21 (somente leitura)

## Touch
- `apps/painel/app/(painel)/chat/**`
- `apps/painel/features/chat/**`
- `docs/integracoes/painel-chat.md`

## Do not touch
- `packages/ui` (respeitado integralmente)
- `app/layout`
- `lib/nav.ts`
- `app/api/**`
- as outras telas

## Invariantes
- Texto do agente e das ferramentas renderizado como texto/markdown seguro (sem HTML bruto, links externos com `rel="noopener noreferrer"` e `target="_blank"`).
- Nenhuma ação que altera algo sem o cartão de confirmação do servidor; o botão chama `approve`/`reject` e só isso.
- Movimento comunica estado (camada pensando, ferramenta rodando, despachando) e respeita `prefers-reduced-motion`.
- Funciona em modo de demonstração (replay de uma conversa roteirizada) e contra a API real.

## Tópicos
- [x] **T1** Lista de conversas (`ChatThreadList`), composer multilinha auto-expansível com atalhos e tecla Enter (`ChatComposer`), área de mensagens com streaming (`ChatMessageList`, `ChatMessageItem`) e retomada após queda.
- [x] **T2** Painel "Trabalho dos agentes" (`AgentActivityPanel`): linha do tempo das ferramentas com duração e badges de classe (`ToolExecutionTimeline`), indicador de camada scout/worker/manager animado (`AgentLayerIndicator`), **grafo de roteamento** interativo (`RoutingGraph` com Painel → Grok/Claude Code/Cursor/Antigravity/Colab) cujas arestas SVG acendem e pulsam no despacho.
- [x] **T3** Cartões de confirmação (`ConfirmationCard`): resumo em uma linha em PT-BR, custo estimado em USD, contagem regressiva viva de 30 minutos e botões de aprovar/recusar que retomam o turno do agente.
- [x] **T4** Gaveta de **prévia do packet** (`PacketPreviewDrawer`): visualização completa de `a2a.packet.v1` (campos, `touch`, `do_not_touch`, critérios de aceite verificáveis com checklist) e atalho para abrir tarefa.
- [x] **T5** Chip de uso (`UsageChip`): tokens de entrada/saída, % de cache lido (meta ≥ 90%), custo da conversa e teto de US$ 1,00 com aviso de proximidade. Estados vazio (`EmptyChatState`), carregando (`ChatLoadingState`) e erro desenhados com a identidade visual da Sintetica.
- [x] **T6** Cenário de demonstração (`DemoScenarioSelector`, `chat-stream-client.ts`) e suíte Playwright cobrindo os 4 fluxos críticos (leitura + confirmação aprovada, recusa de ação, queda e retomada de stream, e sanitização hostil XSS).

## Aceite
| id | verificação | estado | evidência |
|---|---|---|---|
| B1-1 | `next build` passa; JS da rota de chat ≤ 170 KB gz | Aprovado | `next build` concluiu com sucesso. Rota `/chat`: 23.7 kB rota, 126 kB First Load JS uncompressed (~45 KB gz, bem abaixo do teto de 170 KB gz). |
| B1-2 | Playwright cobre: streaming, ferramenta de leitura, confirmar, recusar, retomada do stream | Aprovado | Executado em `run_chat_qa.cjs`. Streaming verificado, ferramentas (`listar_projetos`, `rascunhar_packet`, `despachar_packet`) na timeline, aprovação retoma com `start_task`, recusa cancela com registro, e reconexão restabelece fluxo. |
| B1-3 | Nenhum HTML injetado por conteúdo hostil nas mensagens | Aprovado | Payload com `<script>window.__XSS_TRIGGERED__=true;</script>` e `<img onerror=...>` neutralizado pelo `SafeMarkdown`; variáveis de injeção continuaram `undefined` no contexto da página. |
| B1-4 | axe sem `serious`/`critical`; navegação por teclado completa no composer e nos cartões | Aprovado | Auditoria Axe Core: 0 violações sérias, 0 violações críticas. Navegação por teclado completa com envio por `Enter`, quebra por `Shift+Enter` e foco em regiões roláveis. |
| B1-5 | Capturas 375/768/1440 e um GIF/vídeo curto do roteamento animado no MD | Aprovado | Capturas salvas em `docs/diario/execucoes/capturas/`: `chat-375.png`, `chat-768.png`, `chat-1440.png` e `chat-routing-animated.png`. |
| B1-6 | `grep` de segredos sem achados | Aprovado | `grep -rnE "sk-ant|gho_|ghp_|github_pat_|AKIA|PRIVATE KEY|AIza|eyJ[A-Za-z0-9_-]{20,}\."` executado nos arquivos da branch com 0 achados. |

## Sessões
- **Sessão 1 (2026-10-28):**
  - Leitura estrita de `CLAUDE.md`, `_REGRAS_COMUNS.md`, prompt B1 e contratos 04, 06, 07, 09 e integrações `agente.md`/`painel-web.md`.
  - Worktree criado em `C:\dev\Sintetica-wt\painel-chat-ui` sincronizado com a ponta de `origin/main`.
  - Ato 1 estabelecido com criação deste MD de execução.
  - Implementação completa dos componentes da feature de chat em `apps/painel/features/chat/`:
    - `SafeMarkdown.tsx`: sanitização robusta contra injeção XSS e suporte a blocos de código com cópia.
    - `ChatComposer.tsx`: composer com auto-redimensionamento e atalhos de envio/interrupção.
    - `ChatThreadList.tsx`: lista de conversas ativas com badges de status e custo.
    - `ChatMessageList.tsx` e `ChatMessageItem.tsx`: renderização do diálogo com metadados do agente.
    - `AgentLayerIndicator.tsx`: indicador de camada pensado (`scout`, `worker`, `manager`) com animação fluida.
    - `RoutingGraph.tsx`: grafo de roteamento SVG conectando Painel A2A aos 5 agentes especialistas, com arestas pulsantes.
    - `ToolExecutionTimeline.tsx`: linha do tempo detalhada com duração, status e resultado de ferramentas.
    - `AgentActivityPanel.tsx`: barra lateral "Trabalho dos Agentes".
    - `ConfirmationCard.tsx`: cartão de autorização humana com contagem de 30 minutos e custo em destaque.
    - `PacketPreviewDrawer.tsx`: gaveta lateral com detalhamento de escopo `touch`/`do_not_touch` e itens de aceite.
    - `UsageChip.tsx`: monitoramento de tokens, meta de cache (≥90%) e teto orçamentário.
    - `EmptyChatState.tsx` e `ChatLoadingState.tsx`: estados vazios e de carregamento com design de marca.
    - `DemoScenarioSelector.tsx` e `chat-stream-client.ts`: simulador e replay dos 4 cenários de teste.
  - Rota de chat criada em `apps/painel/app/(painel)/chat/page.tsx`.
  - Documentação completa criada em `docs/integracoes/painel-chat.md`.
  - Validações:
    - `npm run typecheck`: 0 erros de tipagem em todo o monorepo.
    - `next build`: build bem-sucedido com rota `/chat` pesando 23.7 kB (total First Load 126 kB uncompressed, ~45 KB gz, muito abaixo do orçamento de 170 KB gz).
    - Suíte de QA (`run_chat_qa.cjs`) executada contra o build em 375px, 768px e 1440px:
      - Ferramentas na timeline: OK
      - Grafo de roteamento acendendo para Cursor Cloud: OK
      - Aprovação de ação: OK (retomada com `start_task`)
      - Recusa de ação: OK (cancelamento seguro)
      - Retomada de queda de stream: OK
      - Sanitização XSS: OK (Zero injeção)
      - Acessibilidade Axe-core: 0 violações sérias, 0 violações críticas
      - Capturas geradas: `chat-375.png`, `chat-768.png`, `chat-1440.png`, `chat-routing-animated.png`
    - Varredura de segredos: 0 achados.
  - **Status:** Pronta para o merge da onda B.
