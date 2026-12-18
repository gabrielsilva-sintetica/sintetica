# MD de execução — `indice/marca-processo` (frente E do índice)

```
Projeto:     aprendizado-frontend (super-repositório de design; ver MANIFESTO.md)
Branch:      indice/marca-processo (worktree /workspace/af-marca, a partir da main aff9ad7)
Assignee:    Claude Code (chat próprio da frente E)
Packet:      pedido do Gabriel, 2026-10-28 (/workspace/prompts/frente-E.md): conceitos 44, 45, 47, 48 (marca) e
             62, 63, 64 (processo), no formato da frente A; evidência de mercado com ≥ 2 grandes marcas lidas ou
             medidas e datadas; índices nas pastas tocadas. Sem commit, merge nem push.
Ref_commit:  aff9ad7
Aberta em:   2026-10-28
Estado da branch: execução concluída (2026-10-28); sem commit, à espera do merge final
```

## Contexto e prioridade
1. Prioridade 1: 7 conceitos (44, 45, 47, 48, 62, 63, 64) com as 13 seções de `03_conhecimento/design/modelo-de-conceito.md` (frente A).
2. Prioridade 2: "Evidência de mercado" com ≥ 2 grandes marcas ou design systems de fontes diferentes, lidas (WebFetch)
   ou medidas e datadas no fim da fonte (`— AAAA-MM-DD`).
3. Prioridade 3: índices nas pastas tocadas e lista "Para somar no merge final".
Número só vira regra se a fonte lida confirmar; senão [NÃO CONFIRMADO] ou [INFERÊNCIA]. Regra sem limiar com fonte →
`rascunho`.

## Ler (e só isto)
1. `/workspace/prompts/aprendizado-frontend-primeira-sessao.md`, `REGRAS_DE_EXECUCAO.md`, `sessao1-saida.md`.
2. `/workspace/aprendizado-frontend/design/modelo-de-conceito.md`, `…/conceitos/11-gestalt.md`, `46-sistema-de-design.md`,
   `16-processo-e-brief.md` e o gerador `04_recursos/ferramentas/gerar-mapa-de-design.mjs` (frente A; SOMENTE LEITURA);
   `/workspace/af-copy/design/conceitos/59-atrito.md` (frente D; só leitura).
3. `/workspace/prompts/auditoria-2.md` (erros concretos) e `referencias-auditoria-1.md` (marcas de referência).
4. Evidência do repo (proposta §3): marca → conceitos 12 e 17; tópicos 02, 22, 34, 36 p17–18; docs 16, 29, 30, 32, 33;
   toolkits direcao-de-design, sistema-de-ilustracao, geracao-de-imagens. Processo → conceito 16; tópico 33;
   docs 26 §1.5, 31 §1.2; METODO_DE_PESQUISA; toolkits pesquisa-na-vm e estudo-de-videos; detectar-pilha e capturas.

## Touch
- `04_recursos/ferramentas/medir-assinatura-de-marca.py` (nova) e 1 linha em `04_recursos/ferramentas/README.md` (índice da pasta)
- `03_conhecimento/design/conceitos/44-*.md`, `45-*.md`, `47-*.md`, `48-*.md`, `62-*.md`, `63-*.md`, `64-*.md` (7 arquivos novos)
- este MD

## Do not touch
- Arquivos gerais da raiz (README, MANIFESTO, AGENTS, RITUAIS…) e gerados: `03_conhecimento/design/README.md`, `03_conhecimento/design/mapa.md`,
  `03_conhecimento/design/grafo.json`, `03_conhecimento/design/indice-reverso.md`, `03_conhecimento/design/glossario.md`, `03_conhecimento/design/fontes.md`,
  `03_conhecimento/design/trilha-de-treino.md`, `03_conhecimento/design/conceitos/README.md`, docs 01–35, `03_conhecimento/topicos/*`, `docs/diario/execucoes/README.md`.
- Conceitos 01–43 e 46, 49–61 (de outras frentes).
- Qualquer arquivo em `/workspace/aprendizado-frontend` (frente A) e `/workspace/af-copy` (frente D).
- Gerador sem `--seco`.

## Aceite
- [x] 7 conceitos com YAML completo, 13 seções (12 escritas + "Ligações", gerada no merge), marcas com data, regras
      com limiar e fonte na linha, medida com ferramenta, treino.
- [x] "Evidência de mercado" com ≥ 2 grandes marcas/design systems de fontes diferentes, lidas ou medidas, datadas.
- [x] Vídeo: nenhum exemplo visual vira regra sem quadro visto; senão [SEM VISUAL AAAA-MM-DD: não confirmado].
- [x] Clones: `05_terceiros/repos_ref/<nome>` só se existir nesta máquina; senão link do GitHub + "não clonado nesta máquina".
- [x] Índices: pastas tocadas citam os arquivos novos (ou o item vai para o SOMAR-NO-MERGE se o índice é gerado).
- [x] Teste no fim: cópia mesclada (worktree A + arquivos desta frente) → gerador `--conferir --seco` e
      `conferir-indices.mjs --conferir`; números relatados.

## Tópicos
### T0 — Abertura
Estado: feito
Log:
- 2026-10-28 — Leitura feita (prompts, regras, proposta, modelo e exemplares A/D, auditorias). MD criado.
  `05_terceiros/repos_ref/` desta máquina só tem `MANIFESTO.md` e `README.md` (nenhum clone): todo repositório citado no texto vai
  como link do GitHub + "não clonado nesta máquina"; o YAML `repos:` usa a 1ª coluna do MANIFESTO.

### T1 — Evidência do repositório
Estado: feito
Log:
- 2026-10-28 — Lidos pelos índices de seção: tópico 36 passos 17–18; doc 32 §0–§6; doc 30 M01–M06, M28–M30, §1.9,
  §2–§4; doc 31 R06–R08, R19–R23; doc 26 C15; doc 29 §0.2–§3.1; toolkits direcao-de-design, sistema-de-ilustracao,
  pesquisa-na-vm (README e `vm.sh`); continuidade/05; conceitos 16 e 46 da frente A.

### T2 — Medição na VM do Colab (sessão `indice-marca-processo`)
Estado: feito
Log:
- 2026-10-28 — Ferramenta nova `04_recursos/ferramentas/medir-assinatura-de-marca.py` (Playwright; só lê DOM/CSSOM): famílias de
  fonte com fatia do texto, cor e raio das ações, tokens `--*` na raiz, tema escuro, logo. Linha nova em
  `04_recursos/ferramentas/README.md` (índice da pasta).
- VM: `vm.sh abre indice-marca-processo` (PREP_OK) → upload do script e da lista (20 páginas de 15 marcas: Apple ×2,
  Stripe ×2, Airbnb ×2, Mailchimp ×2, Spotify ×2, Linear ×2, GOV.UK ×2, Duolingo, Wise, Notion, IBM, Shopify, Nubank)
  → disparo destacado → 40 medições (1440 e 375 px), **0 bloqueios, 0 erros** → `traz` (tar) → `vm.sh para` (PAROU).
  Só JSON numérico no scratchpad (`/tmp/fe-marca/vm/marca/`); nada de captura, nada no Git nem no Drive.
- Achados usados nos conceitos 44, 47, 48 e 62: ≤ 2 famílias com ≥ 5% do texto em 19/20 páginas; família igual entre
  páginas em 7/7 marcas; raio da ação igual em 5/7 (Stripe 4 × 16,5 px; Airbnb 8 × 12 px); Stripe com dois roxos de
  ação; tokens na raiz de 0 (Stripe início, Spotify, Duolingo) a 581 (Airbnb).
- Para repetir: `vm.sh abre <s>`; `colab upload -s <s> 04_recursos/ferramentas/medir-assinatura-de-marca.py /content/pv/marca.py`;
  `colab upload -s <s> lista.tsv /content/pv/marca.tsv`; disparo com `subprocess.Popen(["python3","-u",
  "/content/pv/marca.py","/content/pv/marca.tsv","/content/pv/marca"], start_new_session=True)` por `colab exec`;
  `tar` de `/content/pv/marca` → `colab download`; `vm.sh para <s>`.

### T3 — Fontes externas (WebFetch, 2026-10-28)
Estado: feito
Log:
- **Lidas e citadas:** Mailchimp Voice and tone e Brand assets; NN/g tone dimensions (Moran), Consistency (Krause),
  Icon usability (Harley), Photos as web content (Nielsen), Competitive usability evaluations (Neusesser), 5 users
  (Nielsen); Microsoft Brand voice e Top 10 tips; Atlassian Voice and tone, Iconography, Illustrations, DACI; GOV.UK
  Clear language, Images, Start by learning user needs; Spotify Design guidelines; Apple App Store Marketing
  Guidelines; IBM Carbon Icons usage; Figma Learn Extended collections; Ehrenberg-Bass Brands of Distinction; Baymard
  Research methodology; MeasuringU SEQ; Nygard ADR; HEART (PDF do Google, CHI 2010, texto extraído no scratchpad e
  apagado).
- **Não abriram ou sem texto (não citadas):** Polaris voice and tone (redireciona), Uber brand (JS), IBM logo (404),
  Material 3 customization (JS), GOV.UK measuring success (404), NN/g 5-second test (404), Design Sprint Kit (JS),
  Marketing Week (403). Números não confirmados ficaram marcados: "regra dos 10" da Figma (só na palestra, doc 31 R19),
  "25%" da McKinsey citado pela Atlassian.

### T4 — Conceitos 44, 45, 47, 48, 62, 63, 64
Estado: feito
Log:
- 2026-10-28 — 7 conceitos `pronto`, 13 seções (12 escritas + Ligações geradas no merge). Ids:
  identidade-e-assinatura-visual, voz-e-tom, consistencia-e-arquitetura-de-marca, imagem-ilustracao-e-iconografia
  (marca); benchmarking-e-repertorio, pesquisa-e-teste-com-usuarios, decisao-registrada-e-medicao (processo).
- Cada um com "Evidência de mercado" de ≥ 2 marcas/design systems de fontes diferentes, lidas ou medidas e datadas.
- Vizinhos no YAML só com ids que existem na frente A (01–18, 46) ou nesta frente; os da frente D (49–61) ficam no
  texto e na lista abaixo. Limiares sem fonte primária marcados [INFERÊNCIA] (reconhecimento < 50%, tipologia de
  arquitetura de marca, prazo de 30 dias para medir depois, retenção de 7 dias).
- Vídeos: só regras de fala (legenda lida). Único exemplo visual usado como regra: receita de foto do M04, com quadros
  já vistos (doc 30 §1.9, 19:30–23:30, texto de slide). Docs de vídeo citados como apontador levam [SEM VISUAL] no 63.
- Clones: `05_terceiros/repos_ref/` desta máquina não tem nenhum clone → no texto, link do GitHub + "não clonado nesta máquina"; no
  YAML `repos:`, só nomes que estão no `05_terceiros/repos_ref/MANIFESTO.md`.

### T5 — Teste final (cópia mesclada `/tmp/sim-E` = worktree A + 7 conceitos + ferramenta + este MD)
Estado: feito
Log:
- `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --seco` → **conceitos 26 · ligações 610 · pendências 0 ·
  lacunas 19 · arquivos que mudariam 24** (gerados, esperado antes do merge). Lacunas: 16 "vizinho sem volta" desta
  frente (lado dos conceitos da A, item 3 abaixo) + 3 da frente F (docs, ferramentas e clones sem conceito).
- `node 04_recursos/ferramentas/conferir-indices.mjs --conferir` (com a linha nova do `04_recursos/ferramentas/README.md` aplicada sobre a
  versão da A) → **48 pastas · 2 falhas**, ambas do merge: `03_conhecimento/design/conceitos/README.md` (gerado) não cita 44–48/62–64;
  `docs/diario/execucoes/README.md` não cita este MD.
- Links relativos dos 7 conceitos: 0 quebrados na cópia mesclada.

## Para somar no merge final (arquivos gerais que esta frente NÃO edita)
1. **Ordem:** depois da frente A (formato, gerador e conceito 46) e, se possível, da D (ids 49–61 citados no texto).
2. **Gerador sem `--seco`:** `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` → `03_conhecimento/design/mapa.md`,
   `grafo.json`, `indice-reverso.md`, tabela do `03_conhecimento/design/README.md`, `03_conhecimento/design/conceitos/README.md` (passa a citar
   44, 45, 47, 48, 62, 63, 64), `03_conhecimento/design/familias/marca.md` e `processo.md`, seções "Ligações" dos 7 conceitos e rodapés.
3. **Volta dos vizinhos (conceitos da frente A):** `02-cor` += identidade-e-assinatura-visual; `05-tipografia` +=
   identidade-e-assinatura-visual; `17-historia-e-direcao-estetica` += identidade-e-assinatura-visual,
   benchmarking-e-repertorio; `46-sistema-de-design` += identidade-e-assinatura-visual,
   consistencia-e-arquitetura-de-marca, imagem-ilustracao-e-iconografia; `12-ritmo-e-repeticao` +=
   consistencia-e-arquitetura-de-marca; `04-textura-e-padrao`, `01-elementos-de-forma`, `18-animacao-e-transicao` +=
   imagem-ilustracao-e-iconografia; `16-processo-e-brief` += voz-e-tom, benchmarking-e-repertorio,
   pesquisa-e-teste-com-usuarios, decisao-registrada-e-medicao. No 16 e no 46, trocar "vêm na frente E" pelo link.
4. **Vizinhos com a frente D (quando os ids estiverem juntos):** voz-e-tom ↔ microcopy-de-acao (51),
   mensagens-de-erro-e-sistema (52), texto-escaneavel (54); identidade ↔ chamada-para-acao (56);
   decisao-registrada-e-medicao ↔ experimentacao (61), atrito (59); benchmarking ↔ titulo-que-diz-o-trabalho (49),
   ordem-do-argumento (55); pesquisa-e-teste ↔ experimentacao (61). No 45, ligar `03_conhecimento/copy/` e `03_conhecimento/copy/ferramentas/revisar-copy.mjs`.
5. **Vizinhos com as frentes B e C:** imagem-ilustracao ↔ velocidade-de-carga (34) e primeira dobra (19);
   decisao-registrada ↔ velocidade-de-carga (34); pesquisa-e-teste ↔ conceitos de UX (24–33).
6. **`04_recursos/ferramentas/README.md`:** a frente A também mudou este arquivo — no merge, manter a linha nova
   `medir-assinatura-de-marca.py` (antes de `fichas-google-play.py`).
7. **`docs/diario/execucoes/README.md`:** linha deste MD (link para o caminho da main).
8. **`03_conhecimento/design/glossario.md`** (+ família): voz, tom, anti-palavra de tom, assinatura visual, ativo distintivo (fama ×
   unicidade), área de proteção, arquitetura de marca (monolítica, endossada, casa de marcas), coleção estendida,
   catraca, spot, benchmarking competitivo, SEQ, SUS, SUPR-Q, ADR, DACI, HEART, Objetivos → Sinais → Métricas.
9. **`03_conhecimento/design/fontes.md`** (família marca e processo, data 2026-10-28): as fontes de T3.
10. **`03_conhecimento/design/trilha-de-treino.md`:** bloco marca e processo com os treinos dos 7 conceitos.
11. **`04_recursos/links/`:** `grandes-marcas.md` ou `design-systems.md` += Spotify Design guidelines, Apple Marketing Guidelines,
    Mailchimp brand assets e voice and tone, Microsoft style guide, Atlassian voice/iconography/illustrations, Carbon
    icons, GOV.UK images; `ux-pesquisa.md` += NN/g (5 users, competitive, icon usability, photos, tone, consistency),
    MeasuringU SEQ, Baymard methodology, Nygard ADR, Atlassian DACI, HEART; conferir com `conferir-links.mjs`.
12. **Tópico 30 e MANIFESTO (tabela de estado):** famílias marca (44–48) e processo (16, 62–64) completas.
13. **Errata/confirmação:** o pacote `referencias-auditoria-1.md` §4 cita "5 usuários" e "Decider" pela GV; o "5 com
    ~85%" está confirmado na NN/g (Nielsen 2000), não na página da GV.
14. **Clones** citados e ausentes nesta máquina (todos no MANIFESTO): style-dictionary, storybook, dotlottie-web,
    web-interface-guidelines, getlayers-ai-design-vault, posthog-js, growthbook, lighthouse-ci —
    `node 04_recursos/ferramentas/clonar-repos-ref.mjs <nomes>` (ou VM) se a máquina do merge precisar.

## Sessões
### Sessão 1 — 2026-10-28 (Claude Code, chat da frente E)
- **Feito:** 7 conceitos `pronto` (44, 45, 47, 48, 62, 63, 64); ferramenta `medir-assinatura-de-marca.py` + linha no
  índice de `04_recursos/ferramentas/`; medição de 20 páginas na VM (sessão própria, desligada); 25+ fontes externas lidas e datadas;
  este MD com a lista do merge.
- **Não feito (com motivo):** commit, merge e push (proibidos nesta frente); arquivos gerais e gerados (lista acima);
  volta dos vizinhos nos conceitos da A (arquivos de outra frente); mediana de 5 de LCP (nenhum conceito desta frente
  usa LCP como evidência própria); capturas de tela (só números eram necessários); quadros novos de vídeo (nenhum
  exemplo visual novo foi generalizado).
- **Teste rodado:** T5 (gerador `--conferir --seco`: 0 pendências, 19 lacunas; conferir-indices: 48 pastas, 2 falhas
  do merge; links: 0 quebrados).
- **Próximo ato:** merge A → (D) → E pelo agente do merge, itens 2–14 acima, gerador sem `--seco`,
  `conferir-indices.mjs --conferir`.
