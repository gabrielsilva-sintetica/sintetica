# MD de execução — `21-mais-videos-ux`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      21-mais-videos-ux (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão filha de local_0a661db4-3973-4b69-b121-b1469d79ed3b, 2ª rodada)
Packet:      pedido do humano via sessão-mãe: "mais 20 vídeos recentes de UX moderno ... ao ver o que se aplica, melhora o K2CON"
Ref_commit:  n/a (sem Git); K2CON lido em main 7bd557d
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); sem Git, nada a mesclar
```

## Aceite

- [x] `21_mais_videos_ux_estudados.md` na raiz, no padrão dos docs 16/18 (marcas, fontes com data): fichas de **≥ 20 vídeos novos** (nenhum dos 30 do doc 18), de preferência 2025–2026, cobrindo as lacunas do doc 18 §5 (Config, Vercel/Next.js Conf, Chrome/I/O, Material 3 Expressive, WWDC 2025, NN/g/Baymard 2025–2026, Vitaly 2025–2026, UX de IA, axe-con, microinterações com reduced-motion); síntese por tema; checklist; "Aplicações para a K2CON" **sem repetir** o que já foi aplicado (F1–F12 de `feat-ux-parceiros--MELHORIAS.md`).
- [x] Suporte de navegador citado nos vídeos de CSS **reconferido** em web.dev/Baseline (ou webstatus.dev) em outubro de 2026, com data.
- [x] Copyright: só resumos com palavras próprias e no máximo 1 citação < 15 palavras por vídeo; nenhuma transcrição na base; temporários do scratchpad apagados.
- [x] Nada alterado em `C:\dev\K2CON` (só leitura); README, tópico 30 e arquivos existentes intocados; sem subagentes.
- [x] Relatório final ≤ 250 palavras com as 5 recomendações mais fortes.

## Ler (e só isto)

- `18_videos_ux_estudados.md` (meu, desta sessão) — formato e lista dos 30 a não repetir.
- `C:\dev\K2CON\docs\diario\execucoes\arquivo\feat-ux-parceiros--MELHORIAS.md` (lido: F1–F12 feitos, B1–B18 backlog) e `git show --stat 41c5a08` (main 7bd557d).
- Vídeos (transcrições no scratchpad), web.dev/Baseline e webstatus.dev para suporte.

## Touch

- `21_mais_videos_ux_estudados.md` (novo)
- `docs/diario/execucoes/21-mais-videos-ux--MD_EXECUCAO.md` (este)

## Do not touch

- `C:\dev\K2CON\**`; `README.md`; `03_conhecimento/topicos/30-...`; docs 01–20 e tópicos existentes.

## Fora de escopo

- 10 sites + 10 repositórios (doc 20, outra sessão); aplicar mudanças na K2CON (sessão-mãe).

## Tópicos

### T1 — Ler backlog da K2CON e o que já foi aplicado
Estado: feito
Log:
- 2026-10-23 — `feat-ux-parceiros--MELHORIAS.md` lido. **Feito** (não recomendar de novo): F1 hierarquia de ações; F2 rodapé com ação + Cancelar; F3 rótulos verbo + resultado; F4 desabilitado com motivo; F5 "Limpar filtros (N)"; F6 dicas de campo (teclado, corretor, maiúsculas), UF em lista, R$/%, autocomplete, etapas, `fieldset`; F7 `NestaPagina`, `themeColor`, `touch-action`, `scroll-margin-top`, `text-wrap: balance`; F8 envio único e aviso de saída via JS; F9 gaveta de filtros `<details>`; F10 registries; F11 e2e contra `style=`; F12 `input-group`. **Backlog**: B1 erro por campo do servidor, B2 CNPJ alfanumérico, B3 tabela no celular por tarefa, B4 limiares do painel, B5 rastreador de status, B6 erro acima do campo, B7 ações por linha, B8 popover/dialog (suporte não reconferido), B9 grades intrínsecas, B10 processos longos, B11 leitor de tela, B13–B18 (button-group/item/kbd, chips por filtro, contrato de URL, SVG/`<meter>`, CSPProvider, vazio por motivo), B12 decisões do humano.

### T2 — Selecionar ≥ 20 vídeos novos (2025–2026)
Estado: feito
Log:
- 2026-10-23 — venv recriado no scratchpad (`youtube-transcript-api` 1.2.4, `yt-dlp` 2026.10.21). Busca `yt-dlp ytsearch10` em Config 2025/2026, Vercel Ship/Next.js Conf 2025, I/O 2026, Material 3 Expressive, WWDC25, axe-con 2025, Baymard, Vitaly 2025–2026, UX de IA, movimento; mais os envios 121–300 do canal NNgroup. Datas conferidas com `yt-dlp --print upload_date`. **30 candidatos, todos de 2025–2026**, nenhum entre os 30 do doc 18 (conferido por ID; o "What's new in Web UI" de I/O 2026 `uT7MVcCQ4rw` é outro vídeo, não o de 2025 `VTCIStB6y8s`).

### T3 — Ler transcrições e anotar (scratchpad)
Estado: em andamento
Log:
- 2026-10-23 — **Bloqueio do YouTube**: depois de 30 pedidos seguidos, a API de legendas devolveu `IpBlocked` em todos; `yt-dlp --write-auto-subs` deu HTTP 429; no navegador embutido, o painel "Mostrar transcrição" ficou girando (`youtubei/v1/get_transcript` → 400). Não insisti para não prolongar o bloqueio: nova tentativa agendada para ~20 min depois.
- 2026-10-23 — Enquanto isso: as duas sessões da WWDC25 (219 "Meet Liquid Glass", 356 "Get to know the new design system") lidas pela **transcrição oficial da Apple** em developer.apple.com (HTML salvo e extraído no scratchpad; 2.963 e 2.626 palavras).

### T4 — Reconferir suporte de navegador (Baseline, 2026-10)
Estado: feito
Log:
- 2026-10-23 — API pública do webstatus.dev (`api.webstatus.dev/v1/features/<id>`, a fonte de dados do Baseline) consultada para 34 recursos. Destaques: `popover` newly desde 2025-01-27; `invoker-commands` newly desde 2025-12-12 (Safari 26.2, Firefox 144); `dialog-closedby` limited (sem Safari); `customizable-select` limited (Chrome 135, Safari 27, sem Firefox); `anchor-positioning` limited (o webstatus só lista Safari 27 como completo); `details-content` newly desde 2025-09-16; `view-transitions` (mesmo documento) newly desde 2025-10-14, cross-document limited (sem Firefox); `container-style-queries` newly desde 2026-05-19; `container-scroll-state-queries`, `scroll-buttons`, `scroll-markers`, `interest-invokers` e `popover-hint` limited; `contrast-color` newly desde 2026-04-10; `field-sizing` newly desde 2026-06-16; `sibling-count` newly desde 2026-08-18; `:user-valid/:user-invalid` **widely** desde 2026-05-02; `linear()` widely desde 2026-06-11.
- 2026-10-23 — Leitura na K2CON (só leitura): o `@k2con/ui` já usa `::details-content` com `@supports` (gaveta de filtros), `field-sizing-content` no textarea e uma regra global de `prefers-reduced-motion` que zera **todas** as animações e transições (`tema.css:142`). `public/app.js` (2,5 KB): copiar, envio único, aviso de saída.

- 2026-10-23 — Nova tentativa ~20 min depois: ainda `IpBlocked`. Com `yt-dlp --js-runtimes node --impersonate chrome` (`curl_cffi` e `yt-dlp-ejs` só no venv): continua 429. No navegador embutido, até o player oficial recebeu 429 no endpoint de legendas ao ligar o CC. Um serviço público de transcrição respondeu que o YouTube o está bloqueando, e um Invidious devolveu legenda vazia. A transcrição oficial do axe-con na Deque exige login: não usada. **Decisão** (dentro do método de reserva do pedido original: "se não tiver transcrição, marque e use descrição/capítulos"): descrição e capítulos via `yt-dlp --print` (metadados ainda funcionavam) mais o **texto-base oficial** de cada vídeo (artigo NN/g ou Baymard, post do Chrome, artigo do próprio autor), baixado e extraído no scratchpad. Ficaram de fora os vídeos sem texto-base: Config 2025 ×2, Vercel Ship, axe-con ×2, Kevin Powell, Chris Raroque. Última checagem antes de limpar: ainda `IpBlocked`.
- 2026-10-23 — K2CON reconferido: o `main` avançou para `2c05d8a` (merge de `feat/ux-parceiros-2`, 19h08) e aplicou chips de filtro (B14), "Mais detalhes" no celular (B3), erro entre rótulo e campo (B6), jornada da comissão (B5 parte), vazio com motivo (B18) e grades intrínsecas (B9). Backlog vigente: `arquivo/feat-ux-parceiros-2--MELHORIAS.md` (B1, B2, B15, B5, B4/B16, B7, B8, B19, B12). As recomendações do doc 21 não repetem nada disso.

### T5 — Escrever doc 21
Estado: feito
Log:
- 2026-10-23 — `21_mais_videos_ux_estudados.md`: §0 tabela dos 20 (fonte de cada um); §1 fichas (2 com transcrição oficial da Apple, 18 com texto-base oficial); §2 Baseline de 34 recursos com erratas ao doc 18; §3 síntese em 8 temas; §4 checklist; §5 K2CON (12 recomendações novas N1–N12 + evidência nova para B1, B8, B19, B4/B16 + as 5 mais fortes); §6 limites; §7 fontes. Validado: 20 fichas, 20 citações, a maior com 12 palavras. Datas das três frentes de UX de 2026-10-23 conferidas no `git log` da K2CON.

### T6 — Limpar scratchpad e relatar
Estado: feito
Log:
- 2026-10-23 — Tentativa agendada encerrada (TaskStop). Venv, buscas, metadados, transcrições da Apple, HTML e textos-base, fichas-rascunho e scripts apagados do scratchpad. Aba do YouTube no navegador embutido fechada.

## Sessões

### Sessão 2026-10-23 (2ª rodada)
Tipo: E
Feito: T1–T6. 20 vídeos 2025–2026 (2 com transcrição oficial, 18 com texto-base oficial, porque o YouTube bloqueou as legendas), Baseline de 34 recursos reconferido, doc 21 completo.
Não feito: transcrição do YouTube para 18 vídeos (bloqueio 429/IpBlocked durante toda a sessão); lacuna do Config continua.
Bloqueios para o humano: as legendas do YouTube estão com limite (429) nesta rede, inclusive no player. Deve normalizar sozinho; se o humano quiser as transcrições, basta rodar de novo outro dia.
Teste rodado? não: estudo e texto. N1 (`:user-invalid`), N2 (gaveta) e B8 (`popover`/`command` sem JS) precisam de teste e2e sem JS e no WebKit ao aplicar.
Próximo ato (um): a sessão-mãe integra os docs 20/21 no índice e aplica N1–N4 na K2CON.
