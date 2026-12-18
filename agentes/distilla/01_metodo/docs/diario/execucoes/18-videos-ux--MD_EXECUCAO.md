# MD de execução — `18-videos-ux`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      18-videos-ux (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão filha de local_0a661db4-3973-4b69-b121-b1469d79ed3b)
Packet:      pedido da sessão-mãe (estudar ≥ 20 vídeos de UX no YouTube e aplicar na K2CON)
Ref_commit:  n/a (sem Git)
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); sem Git, nada a mesclar
```

## Aceite

- [x] `18_videos_ux_estudados.md` na raiz, no padrão do doc 16 (marcas [LIDO]/[ESTIMADO]/[NÃO CONFIRMADO], fontes com data):
  (1) uma ficha por vídeo (título, canal, link, data, duração, status da transcrição, 5–10 lições), **≥ 20 vídeos**;
  (2) síntese por tema (layout, hierarquia de botões/ações, formulários, celular × desktop, dashboards/tabelas, feedback e estados, acessibilidade);
  (3) checklist de UX aplicável;
  (4) "Aplicações para a K2CON": recomendações concretas e priorizadas para o Portal de Parceiros (POST HTML puro, navegação sem JS, CSP sem `'unsafe-inline'`).
- [x] Copyright: na base só resumos com palavras próprias, lições e no máximo 1 citação < 15 palavras por vídeo, com link/canal/data/duração. Nenhuma transcrição salva na base.
- [x] Ferramenta de transcrição só num venv do scratchpad (nada global); temporários apagados ao final.
- [x] Nada alterado em `C:\dev\K2CON` (só leitura); `README.md` e `03_conhecimento/topicos/30-...` intocados (a sessão-mãe integra).
- [x] Relatório final ≤ 250 palavras: pasta não é Git, nº de vídeos com transcrição, arquivo criado, 5 recomendações mais fortes.

## Ler (e só isto)

- `16_shadcn_reactbits_layers_estudados.md` e `docs/diario/execucoes/16-shadcn-reactbits-layers--MD_EXECUCAO.md` — formato (lidos).
- `C:\dev\K2CON\docs\arquitetura\DESIGN_SYSTEM.md`, `C:\dev\K2CON\apps\parceiros\README.md` — contexto da plataforma (lidos, só leitura).
- Vídeos do YouTube (transcrições lidas no scratchpad), páginas de canal/descrição quando faltar transcrição.

## Touch

- `18_videos_ux_estudados.md` (novo)
- `docs/diario/execucoes/18-videos-ux--MD_EXECUCAO.md` (este)

## Do not touch

- `C:\dev\K2CON\**` — só leitura.
- `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` e qualquer arquivo existente — a sessão-mãe integra.
- Docs 01–17 e tópicos — registro histórico.

## Fora de escopo

- Aplicar mudanças na K2CON (a sessão-mãe aplica numa branch própria).
- Estudo de sites/repositórios de UI (doc 17, outra sessão).

## Tópicos

### T1 — Ler formato e contexto K2CON
Estado: feito
Log:
- 2026-10-23 — Doc 16 e MD de execução 16 lidos (formato); `DESIGN_SYSTEM.md` e README do `apps/parceiros` lidos (Next 16.4.2, React 19.3, `@k2con/ui` com componentes sem JS: `Campo`, `TabelaDados` com cartões no celular, `PaginacaoLinks`, `ConfirmacaoSensivel`, `ConfirmarEnvio`, `LayoutArea` com menu `<details>`, `Migalhas`, `AbasLink`; padrões: um primário por tela, filtros na URL, erro no campo, sem `loading.tsx`).

### T2 — Montar ferramenta de transcrição (venv no scratchpad)
Estado: feito
Log:
- 2026-10-23 — `python -m venv` no scratchpad (Python 3.14.7) + `youtube-transcript-api` 1.2.4 + `yt-dlp` 2026.10.21; nada global. Script próprio baixa a legenda (manual > automática, `en`/`pt`) em texto com marca de minuto, só no scratchpad.

### T3 — Selecionar ≥ 20 vídeos (2023–2026, canais de referência)
Estado: feito
Log:
- 2026-10-23 — Busca por `yt-dlp ytsearch` (NN/g, Baymard, Pencil & Paper, Smashing/Vitaly Friedman, Kevin Powell, Chrome for Developers, Config, Steve Schoger, Remix, Kent C. Dodds, Jon Yablonski, Kole Jain) + listagem dos 120 envios mais recentes do canal NNgroup. Datas e durações conferidas com `yt-dlp --print upload_date`. Escolhidos **30 vídeos**: 28 de 2023–2026 e 2 anteriores (V06 de 2021, V07 de 2020), mantidos por cobrir exatamente o pedido (validação inline, `autocomplete`). Correção na mesma data: a primeira versão deste log dizia "26 + 4"; a contagem certa é 28 + 2. Temas: formulários 10, botões/ações 4, layout/navegação/responsivo 5, dashboards/tabelas 6, feedback/estados 2, acessibilidade 1, plataforma/progressive enhancement 2.
- 2026-10-23 — **30/30 com transcrição** (19 manuais, 11 automáticas; todas em inglês), ~77 mil palavras, só no scratchpad.

### T4 — Ler transcrições e anotar lições (só no scratchpad)
Estado: feito
Log:
- 2026-10-23 — 30 transcrições lidas inteiras (as longas pelo arquivo, sem resumo automático). Fichas com lições em palavras próprias em `scratchpad/notas/fichas.md` (fora da base). Achados que mudam a recomendação para a K2CON: (a) Baymard/NN/g/Vitaly convergem em **validar no `blur`, nunca ao focar, e limpar o erro assim que corrigido**; (b) Vitaly (axe-con 2025) defende **erro acima do campo** (teclado/autofill cobrem o de baixo) — contraste com o padrão atual (abaixo); (c) NN/g 2025: **botão desabilitado engana**; usar só para "processando"/envio duplo; (d) Chrome 2025/2026: `popover`, `<dialog closedby>`, `command`/`commandfor`, `<select>` estilizável funcionam **sem script** → casam com a restrição "sem JS"; (e) Pencil & Paper: checklist de tabela (cabeçalhos humanos, filtro visível, visão mantida ao voltar) e Vitaly: tabela no celular = reorganizar dados, não encolher.

### T5 — Escrever doc 18 (fichas, síntese, checklist, K2CON)
Estado: feito
Log:
- 2026-10-23 — Leitura extra, só leitura, para tornar as recomendações concretas (fora da lista Ler, justificada pelo §4 do aceite): `packages/ui/src/components/campo.tsx` (o erro vem **depois** do controle), cabeçalho de `tabela-dados.tsx`, grep em `apps/parceiros`. Achados: o wrapper `Campo` de `components/ui.tsx` não recebe `erro` (`erro={` só 1×, em `campo-imagem.tsx`), e o retorno de validação chega só pelo `Flash` no topo; `admin/landing-pages/page.tsx:116` tem um `disabled` sem explicação; 13 telas com `form method="get"` + `FiltroPeriodo` e **0** "Limpar"; `/p/[slug]` repõe `nome`/`telefone` de `searchParams` (possível dado pessoal na URL, origem [NÃO CONFIRMADA]); `autocomplete` certo em entrar, cadastro público, 2FA e senha; consentimento desmarcado.
- 2026-10-23 — `18_videos_ux_estudados.md` criado: §0 tabela dos 30; §1 fichas (5–10 lições + 1 citação < 15 palavras cada); §2 síntese em 7 temas, com as tensões (erro acima × abaixo do campo; validação inline × só no envio; contraste do botão desabilitado); §3 checklist (~45 itens); §4 K2CON (o que já está alinhado + 14 recomendações P0/P1/P2 com arquivo, vídeos e esforço [ESTIMADO] + as 5 mais fortes); §5 limites; §6 fontes.

### T6 — Limpar scratchpad e relatar
Estado: feito
Log:
- 2026-10-23 — Transcrições (`data/tx`), buscas (`data/search`), fichas-rascunho, script e venv apagados do scratchpad. Nada ficou fora da base além disso.

## Sessões

### Sessão 2026-10-23
Tipo: E
Feito: T1–T6. 30 vídeos (30/30 com transcrição: 19 manuais, 11 automáticas), doc 18 completo.
Não feito: nada do aceite. Fora de escopo e pendente para a sessão-mãe: integrar o doc 18 no `README.md` e no `03_conhecimento/topicos/30-...`; aplicar as recomendações §4 na K2CON (branch própria).
Bloqueios para o humano: decidir com o negócio os limiares do painel (rec. 7) e confirmar se a API devolve `nome`/`telefone` na URL após erro (rec. 1).
Teste rodado? não: estudo e texto. O comportamento sem JS de `popover`/`command` (rec. 11) e o erro acima do campo (rec. 9) ficaram como teste a fazer.
Próximo ato (um): a sessão-mãe aplica as P0 do doc 18 §4.2 na K2CON.
