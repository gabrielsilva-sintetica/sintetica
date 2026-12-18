# B1 — feat/painel-chat-ui

```
ID: B1            Onda: B (depois do merge da onda A)            Ferramenta: **Antigravity**
Branch: feat/painel-chat-ui    Slug: painel-chat-ui    ref_commit: ponta de `origin/main` depois do merge da onda A
Depende de: A5 (ui), A4 (formato SSE), A3 (rotas de chat)      Libera: marco do chat
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
A tela de chat do painel em altíssimo nível: conversa com o agente, painel lateral **"Trabalho dos agentes"** com as ferramentas, camadas e o roteamento animados, cartões de confirmação, prévia do packet e indicadores de uso.

## Ler (exatamente)
- `painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md`, `06_...` (chat e SSE), `09_...` (§3 e §4 item 3)
- `docs/integracoes/painel-web.md`, `packages/ui/README.md` e o código de `packages/ui` (componentes disponíveis), `apps/painel/lib/` (cliente de dados e `useLiveStream`)
- `docs/integracoes/agente.md` (formato exato dos eventos SSE)
- `C:\dev\aprendizado_frontend\topicos\` 14, 15, 16, 35 e `docs/` de UX de IA no doc 21 (somente leitura)

## Touch
`apps/painel/app/(painel)/chat/**` · `apps/painel/features/chat/**` · `docs/integracoes/painel-chat.md`.
## Do not touch
`packages/ui` (precisa de componente novo? peça no MD de execução; não edite), `app/layout`, `lib/nav.ts`, `app/api/**`, as outras telas.

## Invariantes
- Texto do agente e das ferramentas renderizado como texto/markdown seguro (sem HTML bruto, links externos com `rel` seguro).
- Nenhuma ação que altera algo sem o cartão de confirmação do servidor; o botão chama `approve`/`reject` e só isso.
- Movimento comunica estado (camada pensando, ferramenta rodando, despachando) e respeita `prefers-reduced-motion`.
- Funciona em modo de demonstração (replay de uma conversa roteirizada) e contra a API real.

## Tópicos
- **T1** Lista de conversas, composer (multilinha, atalhos, envio), área de mensagens com streaming e retomada após queda.
- **T2** Painel "Trabalho dos agentes": linha do tempo das ferramentas (nome, argumentos resumidos, duração, resultado), indicador de camada (scout/worker/manager) animado, **grafo de roteamento** (Painel → Grok/Claude Code/Cursor/Antigravity/Colab) com arestas que acendem no despacho.
- **T3** Cartões de confirmação (resumo em uma linha, custo estimado, contagem regressiva de 30 min, aprovar/recusar) e retomada do turno com o resultado.
- **T4** Gaveta de **prévia do packet** (campos, `touch`/`do_not_touch`, itens de aceite) e atalho "abrir tarefa".
- **T5** Chip de uso (tokens, % de cache, custo da conversa, teto), estados de erro/limite, vazio e carregando desenhados.
- **T6** Cenário de demonstração e testes Playwright (conversa com 1 ferramenta de leitura, 1 confirmação aprovada, 1 recusada, queda e retomada do stream).

## Aceite
| id | verificação |
|---|---|
| B1-1 | `next build` passa; JS da rota de chat ≤ 170 KB gz (saída) |
| B1-2 | Playwright cobre: streaming, ferramenta de leitura, confirmar, recusar, retomada do stream (relatório) |
| B1-3 | Nenhum HTML injetado por conteúdo hostil nas mensagens (teste com payload) |
| B1-4 | axe sem `serious`/`critical`; navegação por teclado completa no composer e nos cartões (relatório) |
| B1-5 | Capturas 375/768/1440 e um GIF/vídeo curto do roteamento animado no MD |
| B1-6 | `grep` de segredos sem achados |
