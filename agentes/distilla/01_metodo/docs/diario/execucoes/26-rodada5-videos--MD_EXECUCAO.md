# MD de execução — `26-rodada5-videos`

```
Projeto:     aprendizado_frontend (super-repositório de conhecimento de front-end/UX)
Branch:      rodada-05 (ativa; esta sessão não roda git que mude estado)
Assignee:    Claude Code — sessão de pesquisa 5B (filha de local_2b353817-ef42-4bea-bd42-357b006a780d, orquestrador)
Packet:      pedido do humano (PLANO_DE_RODADAS.md, 2026-10-23): "programe mais 3 rodadas de pesquisas (mesmo padrão, 10
             repositórios, 10 links, 20 vídeos sobre design e UX e layouts e copywriting e usabilidade e formulários e
             conversão e landing page) …"
Ref_commit:  5d2752e (rodada-05); K2CON só leitura
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); nada commitado (o orquestrador faz o commit da rodada)
```

## Aceite

- [x] `26_rodada5_videos.md` na raiz com **20 vídeos novos** (nenhum dos 71 de `04_recursos/links/videos-ux.md`, conferido por ID), de
  preferência 2025–2026, no tema "conversão, e-commerce e landing pages": checkout sem atrito, PDP, landing page que
  converte, copywriting de CTA e de erro, prova social, formulário curto × longo, preço e planos, testes A/B na prática,
  mobile commerce, confiança e segurança percebida.
- [x] Formato do brief (modelo: doc 24): §0 tabela, §1 fichas por tema, §2 síntese, §3 checklist, §4 aplicações K2CON
  (a)/(b)/(c) + 5 mais fortes e ordem, §5 limites, §6 fontes datadas.
- [x] Linha de ficha "Canal · data · duração · <link> · **[marca]**"; no máximo 1 citação de < 15 palavras por vídeo.
- [x] Legendas: um pedido só; se bloquear, plano B do METODO §7 com a origem marcada.
- [x] §4 sem repetir o que a K2CON tem nem o backlog nem as listas já repassadas (docs 22 §6, 23 §6, 24 §4).
- [x] Só estes dois arquivos; nada em `C:\dev\K2CON`; sem git que mude estado; sem subagentes; nada global.
- [x] Scratchpad limpo (venv, transcrições, textos-base) e relatório final ≤ 250 palavras.

## Ler (e só isto)

- `AGENTS.md`, `instrucoes/brief-rodada-videos.md`, `METODO_DE_PESQUISA.md` (§4, §7, §11, §12, §17, §18),
  `PLANO_DE_RODADAS.md` (rodada 5), `04_recursos/links/videos-ux.md` (71 IDs), `24_mais_videos_ux_estudados_r3.md` (formato e §4).
- Docs 22 §6 e 23 §6 (listas já repassadas).
- K2CON, só leitura: `docs/arquitetura/DESIGN_SYSTEM.md` e `docs/diario/execucoes/**/*--MELHORIAS.md`.
- Vídeos (metadados via `yt-dlp`), transcrições oficiais e textos-base oficiais.

## Touch

- `26_rodada5_videos.md` (novo)
- `docs/diario/execucoes/26-rodada5-videos--MD_EXECUCAO.md` (este)

## Do not touch

- `C:\dev\K2CON\**`; README, `03_conhecimento/topicos/`, `04_recursos/links/`, DRIVE, METODO, PLANO, AGENTS; docs existentes; o doc 25 e o MD da
  outra sessão; git (sem commit, sem troca de branch).

## Tópicos

### T1 — Ler o método e o que já existe
Estado: feito
Log:
- 2026-10-23 — Lidos AGENTS, brief, METODO, PLANO (rodada 5), `04_recursos/links/videos-ux.md` (71 vídeos) e doc 24 (formato).

### T2 — Testar legendas e selecionar 20 vídeos
Estado: feito
Log:
- 2026-10-23 — venv no scratchpad: `youtube-transcript-api` 1.2.4 e `yt-dlp` **2026.8.19** (a 2026.10.21 tinha 2 dias;
  fixada a anterior, ≥ 2 semanas, regra do AGENTS).
- 2026-10-23 — **1 pedido de legenda → `IpBlocked`** (vídeo `UR8jF5xqjnk`, já da base). Não insisti: plano B do METODO §7.
- 2026-10-23 — Candidatos: 400 envios recentes da NN/g (`--flat-playlist`), filtrados por palavra-chave; 30 buscas
  (`ytsearch8–12`) por Baymard (checkout, PDP, carrinho, avaliações, confiança, preço), NN/g (preço, landing, prova
  social), CXL, Growth.Design, WWDC25 Apple Pay, Chrome/Google Pay, Smashing/Vitaly Friedman, Boagworld e Unbounce.
  Datas e durações de ~45 candidatos via `--print`.
- 2026-10-23 — **20 escolhidos** (19 de 2025–2026; C04 de 2024-12), nenhum entre os 71 de `04_recursos/links/videos-ux.md` (Grep dos
  20 IDs em todos os `.md` fora de `05_terceiros/repos_ref/`: 0 ocorrências).
- 2026-10-23 — Fora: `LMups3Uj8O0` (indisponível); `33S8Bz-YKAg` (imagem de dimensões, repete C05); palestras da Baymard
  de 2014–2020 (VWO, Segmentify, Front Zurich); Boagworld sobre preço e landing (2019–2021); `hyzm9jGv4tY` (anúncios na
  home, fora do foco); vídeos de agência sem pesquisa por trás.

### T3 — Estudar (transcrição ou texto-base)
Estado: feito
Log:
- 2026-10-23 — **Transcrições oficiais da Apple** (HTML de developer.apple.com, extraído com `python -I`): WWDC25 201
  Apple Pay (3.798 palavras) e 241 StoreKit (3.342).
- 2026-10-23 — **Textos-base** (curl + extração local): 9 artigos da Baymard, 3 páginas da NN/g (princípios visuais,
  pirâmide de confiança, ementa do curso de A/B) e o post do Google Pay no developers.googleblog.com (I/O 2026).
- 2026-10-23 — **Só descrição:** C06 (diretriz paga), C12 (NN/g sem artigo próprio; a página do vídeo tem só o resumo),
  C14 (orbitmedia.com e marketingprofs.com → 403), C20 (as notas completas do episódio estão na descrição).
- 2026-10-23 — Resultado: 2 transcrições oficiais · 14 texto-base · 4 descrição.

### T4 — Ler a K2CON e as listas já repassadas
Estado: feito
Log:
- 2026-10-23 — `main` em `d646ff0` (a `feat/ux-parceiros-3` já foi mesclada). Lidos o DESIGN_SYSTEM inteiro e os 4
  MELHORIAS (`arquivo/`); docs 22 §6, 23 §6 e 24 §4.
- 2026-10-23 — Achados para a §4: a conversão do Portal está em `/p/[slug]` (lead), `/seja-parceiro` e nas LPs por
  parceiro (fora do Portal, RD Station/Piperun); cliques e leads já contados por link; **nome e telefone na URL** no erro
  do `/p/[slug]` (`rotas/publico.rs:345–353`); senha na etapa 4 do cadastro público; beneficiário pedido apesar de ter
  de ser o próprio parceiro.

### T5 — Escrever o doc 26
Estado: feito
Log:
- 2026-10-23 — `26_rodada5_videos.md` (495 linhas) no formato do brief: §0 tabela, §1 fichas em 7 temas, §2 síntese,
  §3 checklist, §4 aplicações (a) 4 · (b) 8 · (c) 10, as 5 mais fortes e a ordem, §5 limites, §6 fontes.
- 2026-10-23 — Conferido com a lógica do `04_recursos/ferramentas/gerar-lista-videos.mjs` (cópia em `node -e`, sem gravar em
  `04_recursos/links/`): 20 links, 20 IDs únicos, 0 repetidos, marcas 14/4/2. 7 citações, no máximo uma por vídeo, todas com menos
  de 15 palavras.

### T6 — Limpar o scratchpad
Estado: feito
Log:
- 2026-10-23 — Apagados o venv, as transcrições, os textos-base, os metadados e os scripts do scratchpad.

## Sessões

### 2026-10-23 — sessão 5B
**Feito**
- Doc 26 com 20 vídeos novos (19 de 2025–2026) e este MD.
- Temas cobertos: checkout sem conta e formulário curto, erro e segurança no pagamento, PDP e custo total, prova social,
  landing page, testes A/B, planos e pagamento no celular, confiança.

**Não feito (motivo)**
- Legendas do YouTube: `IpBlocked` no primeiro pedido.
- Página de preço (2025–2026) e copywriting de CTA dedicado: nenhum vídeo recente com texto-base; CTA já coberto nos
  docs 18 (V13) e 24 (Y04).
- `04_recursos/links/videos-ux.md` não regenerado: é arquivo do orquestrador (`node 04_recursos/ferramentas/gerar-lista-videos.mjs`).

**Bloqueios:** nenhum. **Git:** nenhum comando que mude estado; nada commitado.

**Teste rodado:** checagem de formato e de repetição (T5).

**Próximo ato (orquestrador):** integrar o doc 26 no README, no tópico 30 e no README das execuções; rodar
`node 04_recursos/ferramentas/gerar-lista-videos.mjs` (91 vídeos esperados); repassar a §4 ao chat da K2CON, começando por (b)2
(dado pessoal na URL do `/p/[slug]`).
