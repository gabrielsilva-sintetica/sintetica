# MD de execução — `24-mais-videos-ux-r3`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      24-mais-videos-ux-r3 (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão filha de local_0a661db4-3973-4b69-b121-b1469d79ed3b, 3ª rodada de vídeos)
Packet:      pedido do humano via sessão-mãe: "mais uma rodada de pesquisas" + "sempre salvar tudo de útil no aprendizado de frontend"
Ref_commit:  n/a (sem Git); K2CON lido em main 00627f7 e worktree feat/ux-parceiros-3 (não commitada)
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); sem Git, nada a mesclar
```

## Aceite

- [x] `24_mais_videos_ux_estudados_r3.md` na raiz com **≥ 20 vídeos novos** (nenhum dos 50 dos docs 18 e 21), de preferência 2025–2026, cobrindo os temas pedidos:
  - UX de desempenho;
  - autenticação e passkeys;
  - testes com leitor de tela;
  - visualização de dados e dashboards acessíveis;
  - onboarding;
  - notificações e erros;
  - busca e filtros;
  - design systems na prática (Config, Into Design Systems, Clarity);
  - agentes e IA além do chat;
  - formulários longos e multietapas;
  - microcopy.

  Conteúdo: fichas com a origem do conteúdo marcada, síntese por tema, checklist e "Aplicações para a K2CON" em (a) ferramentas, (b) componentes/padrões, (c) regras para o DESIGN_SYSTEM, sem repetir o que foi aplicado nem o backlog.
- [x] Método do doc 21:
  - legendas primeiro, sem insistir se houver bloqueio;
  - senão, transcrição oficial ou texto-base oficial do mesmo autor ou instituição;
  - no máximo 1 citação de menos de 15 palavras por vídeo;
  - temporários apagados.
- [x] Nada em `C:\dev\K2CON`; README, tópico 30 e arquivos existentes intocados; sem subagentes.
- [x] Relatório final ≤ 250 palavras.

## Ler (e só isto)

- Docs 18 e 21 (lista dos 50 vídeos a não repetir); doc 22 §6 (formato das três listas).
- K2CON (só leitura):
  - `main` `00627f7`: `docs/arquitetura/DESIGN_SYSTEM.md` §1.1 "Cume";
  - backlogs: `arquivo/feat-design-system-polimento--MELHORIAS.md`, `arquivo/feat-ux-parceiros--MELHORIAS.md`, `arquivo/feat-ux-parceiros-2--MELHORIAS.md` e, na worktree, `feat-ux-parceiros-3--MELHORIAS.md`.
- Vídeos, transcrições e textos-base oficiais.

## Touch

- `24_mais_videos_ux_estudados_r3.md` (novo)
- `docs/diario/execucoes/24-mais-videos-ux-r3--MD_EXECUCAO.md` (este)

## Do not touch

- `C:\dev\K2CON\**`; `README.md`; `03_conhecimento/topicos/30-...`; docs e tópicos existentes.

## Tópicos

### T1 — Ler contexto da K2CON e o que já existe
Estado: feito
Log:
- 2026-10-23 — `main` `00627f7`: redesenho "Cume" (DS §1.1): barra lateral grafite, tela dividida nas páginas públicas, faixa de abertura nos painéis, superfícies e sombras, sobretítulo, `CartaoIndicador` com `@container`/`cqi`, pílulas com ícone, tabela com rolagem focável; axe 0 violações em 13 telas × 2.
- 2026-10-23 — Worktree `feat/ux-parceiros-3` (não commitada): F1 `:user-invalid`; F2 gaveta recolhida; F3 reduced motion que reduz + `<details>` com transição; F4 `/novidades`; F5 DS com política Baseline, regras de IA, raio concêntrico e sem hover; F6 skill `modern-web-guidance`. Backlog novo: B20 `:target` depois do POST, B21 barra sticky no celular, B22 raio interno.
- 2026-10-23 — Continuam abertos:
  - B1 erro por campo do servidor; B2 CNPJ alfanumérico; B4/B16 painel; B5 rastreador por indicação; B7 ações por linha; B8 popover/dialog; B15 contrato de URL; B19 lista longa;
  - do polimento: 9 ordenação pela API; 11 escala tipográfica [DECISÃO]; 12 marca em `/entrar` e `/p/[slug]` [DECISÃO]; 17 futuro do `apps/portal`;
  - do doc 22 §6: (a) chrome-devtools-mcp; (b) mrml, ammonia, Typst, Uppy; (c) `role="status"`, limite de arquivo, foco em `outline`, checagens do WebAIM, e-mail e PDF acessíveis.

### T2 — Testar legendas e selecionar ≥ 20 vídeos
Estado: feito
Log:
- 2026-10-23 — venv recriado no scratchpad. **1 pedido de legenda → `IpBlocked`**; não insisti (método do doc 21).
- 2026-10-23 — Candidatos:
  - fontes: 320 envios da NN/g e 80 da Baymard (`yt-dlp --flat-playlist`), mais buscas por passkeys, INP, leitor de tela, Schema/Config 2026, WWDC25, onboarding, gráficos acessíveis, notificações e design systems;
  - metadados (data, duração, descrição, capítulos) de 30 candidatos via `yt-dlp --js-runtimes node --print-to-file`.
- 2026-10-23 — **21 escolhidos** (18 de 2025–2026), nenhum entre os 50 dos docs 18 e 21 (conferido por grep de ID nos dois docs).
- 2026-10-23 — Fora por falta de texto-base: Config 2026 "Design systems anarchy"; JLdQeE4I5YM (o artigo indicado não trata do tema do vídeo); auth I/O Connect Berlin (mesmo recap do Y14); palestras antigas de INP/LCP (2020–2024).

### T3 — Estudar (transcrição ou texto-base)
Estado: feito
Log:
- 2026-10-23 — **Transcrições oficiais da Apple** (HTML de developer.apple.com extraído no scratchpad): WWDC25 404, 316, 224 e 359 (2.554, 3.188, 3.698 e 3.220 palavras).
- 2026-10-23 — **Textos-base** baixados e extraídos no scratchpad:
  - Chrome: `io26-web-identity` e 3 posts do DevTools;
  - NN/g: 6 artigos;
  - Baymard: 5 artigos;
  - ensaio "UI Density" de Ström-Awn;
  - workbook Chartability;
  - recap Schema 2025 da Figma, via WebFetch, porque a página só carrega com JS.
- 2026-10-23 — Y04 e Y12 só pela descrição detalhada.
- 2026-10-23 — Leitura extra na K2CON (só leitura):
  - não há CEP, WebAuthn nem busca global;
  - "Pular para o conteúdo" existe (`layout-area.tsx:172`);
  - assuntos de e-mail da API começam pela marca (`rotas/parceiro.rs:1101–1173`).

### T4 — Escrever doc 24
Estado: feito
Log:
- 2026-10-23 — `24_mais_videos_ux_estudados_r3.md`:
  - §0 tabela; §1 21 fichas em 8 temas; §2 síntese; §3 checklist;
  - §4 K2CON em três listas: (a) 3 ferramentas e rotinas, (b) 6 componentes e padrões, (c) 12 regras para o DS, mais as 5 mais fortes e a ordem sugerida;
  - §5 limites; §6 fontes.

  Validado: 21 fichas, 21 citações (a maior com 14 palavras). Nada repete F, B ou o doc 22 §6.

### T5 — Limpar e relatar
Estado: feito
Log:
- 2026-10-23 — Venv, metadados, HTML, textos-base, transcrições, fichas-rascunho e scripts apagados do scratchpad.

## Sessões

### Sessão 2026-10-23 (3ª rodada)
Tipo: E
Feito: T1–T5. 21 vídeos (4 com transcrição oficial da Apple, 15 com texto-base oficial, 2 com descrição detalhada), doc 24 completo.
Não feito: transcrições do YouTube (bloqueio contínuo). Temas sem vídeo com texto-base: onboarding, Into Design Systems e Clarity.
Bloqueios para o humano: nenhum. As legendas do YouTube seguem limitadas nesta rede.
Teste rodado? não: estudo e texto. Recomendações não aplicadas nem testadas na K2CON.
Próximo ato (um): a sessão-mãe integra o doc 24 no índice e aplica (b)1, (c)1 e (c)2 (só texto) na K2CON.
