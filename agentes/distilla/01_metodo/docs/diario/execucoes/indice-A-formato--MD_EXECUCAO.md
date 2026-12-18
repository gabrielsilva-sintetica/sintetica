# MD de execução — `indice-A-formato`

```
Projeto:     aprendizado-frontend
Branch:      indice/formato
Assignee:    Claude Code — orquestrador (máquina Linux, /workspace/aprendizado-frontend; sem VM do Colab)
Packet:      tarefa nº 1 do MANIFESTO §5, frente A de 6 (proposta aprovada por Gabriel em 2026-10-27):
             formato final do índice, gerador novo, migração dos 17 conceitos, conceitos 18 e 46 (saem do 09 e do 12)
Ref_commit:  aff9ad7
Aberta em:   2026-10-27
Atualizada em: 2026-10-27
Estado da branch: concluída, local, sem commit (aguarda o merge final de todas as frentes)
```

## Decisões do humano (2026-10-27)
1. 8ª família `processo` (muda o MANIFESTO §2).
2. Os 17 caminhos ficam; conceitos novos numerados de 18 a 64.
3. Rodapé gerado também nos docs `NN_*.md`.
4. Reescrever (generalizar) as seções "Aplicações para a K2CON" dos docs 24–31 e os scripts `04_recursos/ferramentas/exemplo-k2con-*`
   — **na frente F**, não aqui.
5. Seis frentes sequenciais: A formato · B qualidade+layout · C UX · D copy+conversão · E marca+processo · F ligação e fechamento.

## Aceite
- [x] `03_conhecimento/design/modelo-de-conceito.md`: YAML e 13 seções fixas, com a regra de `estado: pronto`.
- [x] Gerador: famílias fechadas + `grupo`; clones conferidos contra `05_terceiros/repos_ref/MANIFESTO.md`; `starter_kit`, `links`, `mcp`;
      seções e campos obrigatórios; reciprocidade e órfãos como **lacunas** (`--estrito` as torna falha, para a frente F);
      `--seco`; tabela do `03_conhecimento/design/README.md`, "Ligações" de cada conceito, rodapé em tópicos e docs; `grafo.json` ampliado.
- [x] Os 17 conceitos no formato novo (família `grafico`, exceto o 16 em `processo`).
- [x] Conceito 18 (animação e transição) com a parte animada do 09; conceito 46 (sistema de design) com a parte de
      design system do 12.
- [x] `--conferir --rodapes` com 0 pendências nesta máquina (sem clones).
- [x] 03_conhecimento/design/README, trilha e glossário apontando para 18 e 46 onde couber; `04_recursos/ferramentas/README`, `continuidade/04` e a
      linha da família `processo` no MANIFESTO §2.
- [x] ~~Commit, merge, push~~ → branch pronta para o merge final (regra de 2026-10-27).

## Ler (e só isto)
MANIFESTO, RITUAIS, AGENTS, continuidade/README e 04, 03_conhecimento/design/README, os 17 conceitos, o gerador, 03_conhecimento/design/trilha-de-treino,
03_conhecimento/design/glossario, 03_conhecimento/design/fontes (só para referência de fontes), 04_recursos/toolkits/direcao-de-design (links para o 12),
05_terceiros/repos_ref/MANIFESTO.md (lista de clones), 04_recursos/mcp/catalogo.md (nomes).

## Touch
`03_conhecimento/design/` (tudo), `04_recursos/ferramentas/gerar-mapa-de-design.mjs`, `04_recursos/ferramentas/README.md`, rodapés gerados em `03_conhecimento/topicos/*.md` e
`NN_*.md` (só entre marcadores), `continuidade/04-design-indices-e-conexoes.md`, `MANIFESTO.md` (§2, linha da família),
`04_recursos/toolkits/direcao-de-design/*.md` (só links para 12 → 46), este MD e `docs/diario/execucoes/README.md`.

## Do not touch
Texto dos docs `NN_*.md` fora dos marcadores; seções K2CON (frente F); `README.md` raiz, `03_conhecimento/topicos/30`, `continuidade/README`
(frente F); conceitos 19–64 exceto 18 e 46 (frentes B–E). Cortes no 08 (LCP, herói), 14 (escada de ações) e 15
(responsivo) ficam para as frentes B e C, quando os conceitos de destino existirem.

## Tópicos

### T0 — Mudança de regras (Gabriel, 2026-10-27, `/workspace/prompts/REGRAS_DE_EXECUCAO.md`)
Estado: aplicada
- **Sem commit, merge nem push nesta frente**: tudo fica local na branch `indice/formato`; um agente só faz o merge de
  todas as frentes no fim. O Aceite "commit/merge/push" virou "branch pronta para o merge final".
- **Arquivos gerais da raiz não são editados**: as mudanças de MANIFESTO, README raiz, AGENTS, tópico 30 e
  `continuidade/` ficam escritas em `indice-A-formato--SOMAR-NO-MERGE.md` (nesta pasta) para o agente do merge.
- **Testes (gerador --conferir) só no fim da frente.**
- **Escopo novo:** padrão de índice em todas as pastas, em hierarquia (geral → assunto → grupo), documentado no modelo.

### T1 — Modelo e gerador
Estado: feito
- `03_conhecimento/design/modelo-de-conceito.md`: YAML, 13 seções, critério de `pronto`, numeração reservada.
- Gerador reescrito: 8 famílias + `grupo`; campos e seções obrigatórios; clones contra `05_terceiros/repos_ref/MANIFESTO.md`;
  `starter_kit`, `links`, `mcp`, `tensoes`; pendências × lacunas (`--estrito`); `--seco`; gera `mapa.md` por família,
  `indice-reverso.md` (clones com link para a origem), `grafo.json` v2, tabela do `03_conhecimento/design/README.md`, seção "Ligações
  (gerado)" de cada conceito, `03_conhecimento/design/familias/<f>.md`, `03_conhecimento/design/conceitos/README.md`, rodapé "Conceitos do índice" em
  tópicos e docs (substitui o rodapé antigo `design:inicio`).

### T2 — Migração dos 17
Estado: feito
- Todos com `familia: grafico` (16 em `processo`), `grupo`, `pergunta`, `estado: pronto`, `medidas`, `tensoes`.
- Seções novas escritas a partir do próprio texto de cada conceito: "Quando importa e quando não usar", "Regras de
  decisão", "Piso técnico". "No repositório" dissolvida em "Tokens e componentes → Peças do repositório e para quê".
- "Onde aplicar" generalizado (landing/loja, painel, app); restos de "área logada da área logada" corrigidos.
- 08, 14 e 15: conteúdo de LCP/herói, escada de ações e responsivo **mantido**, com nota de escopo; o corte vai para
  as frentes B e C quando os conceitos 19, 22, 27 e 34 existirem.

### T3 — Conceitos 18 e 46
Estado: feito
- 18 `animacao-e-transicao` (grafico/tempo): os 17 clones, 3 da VM, tópicos 07–09, 12–15, 24, 27, a tabela de reduced
  motion e os dois kits de partida. 09 ficou só com a direção do olhar (tópicos 11, 28, 36; docs 29, 30).
- 46 `sistema-de-design` (marca/sistema): 16 clones, 6 da VM, tópicos 02, 22, 27, 34, `inventariar-biblioteca.py`, MCP
  shadcn, kits de partida. 12 ficou com repetição e ritmo (tópicos 04, 28, 36).
- `gerar-manifesto-repos-ref.mjs` saiu do 12 (não é design system) → vira lacuna para a frente E (benchmarking).

### T4 — Padrão de índice em todas as pastas
Estado: feito
- Padrão documentado em `03_conhecimento/design/modelo-de-conceito.md` §Padrão de índice: nível 0 (README raiz) → 1 (assunto) → 2
  (grupo); formato fixo (frase, "Sobe para", tabela de itens, conexões, como acrescentar).
- `04_recursos/ferramentas/conferir-indices.mjs` (novo, só lê): README em cada pasta, link ao pai, cada item citado.
- 23 índices novos: `03_conhecimento/topicos/`, `docs/`, `docs/diario/`, `04_recursos/starter_kit/` e 9 subpastas dos kits, 10 subpastas de
  `04_recursos/toolkits/`; gerados: `03_conhecimento/design/conceitos/README.md`, `03_conhecimento/design/familias/README.md` + 8 índices de família.
- 18 índices existentes ganharam "Sobe para"; citações que faltavam em `execucoes/`, `yt-legendas/`, `04_recursos/starter_kit/nextjs/`.

### T5 — Integração e teste final
Estado: feito
- `03_conhecimento/design/README.md` reescrito como índice de assunto (tabela gerada por família); `fontes.md`, `trilha-de-treino.md`
  e `04_recursos/toolkits/direcao-de-design/*` apontam para 18 e 46; `04_recursos/ferramentas/README.md` com o gerador novo e o conferidor.
- Reciprocidade de vizinhos fechada nos 19 conceitos (14 lacunas → 0).
- Arquivos gerais da raiz **não** editados: o que somar está em `indice-A-formato--SOMAR-NO-MERGE.md`.

## Sessões

### 2026-10-27 — sessão única (Linux, sem VM)
**Feito:** T0–T5 acima. Branch `indice/formato` com tudo local (147 caminhos alterados ou novos), **sem commit**.
**Não feito (com motivo):**
- Commit, merge e push: regra nova — o merge final de todas as frentes é de um agente só.
- Cortes de conteúdo em 08 (LCP, herói), 14 (escada de ações) e 15 (responsivo): os conceitos de destino (19, 22, 27,
  34) não existem ainda; ficam para B e C, com nota de escopo em cada conceito.
- Glossário com coluna família: só faz sentido quando houver termos das famílias novas (frentes B–E).
- Lacunas restantes (4, para a frente F): 18 docs, 12 ferramentas, 1 toolkit (`nano-banana-antigravity`), 77 clones
  sem conceito.
- MANIFESTO, README raiz, AGENTS, RITUAIS, tópico 30, `continuidade/`: arquivos gerais → SOMAR-NO-MERGE.
**Teste rodado (fim da frente):**
- `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` → 19 conceitos · 34/36 tópicos · 17/35 docs ·
  65/142 clones · 468 ligações · **0 pendências** · 4 lacunas; saída 0. Funciona sem clones na máquina.
- `node 04_recursos/ferramentas/conferir-indices.mjs --conferir` → 48 pastas · **0 falhas**; saída 0.
**Próximo ato (um):** frente B (`indice/qualidade-layout`): conceitos 19–23 e 34–43 no modelo, cortando 08 (LCP →
34, herói → 19) e 15 (responsivo → 22) e tirando o tópico 01 das exceções do gerador.
**Ler para a frente B (e só isto):** este MD, `03_conhecimento/design/modelo-de-conceito.md`, `03_conhecimento/design/familias/grafico.md`, conceitos
08 e 15, docs 06–14 e 35, doc 31 §1.3 e §1.5, tópicos 01, 04, 05, 11, 15–20, 26–29, 36 (passo 17).

### 2026-10-27 — correções da auditoria do orquestrador (sem commit)
**Feito:**
1. Datas AAAA-MM-DD em toda fonte do YAML e em toda marca do corpo dos 19 conceitos (data da fonte: docs 06–15
   2026-10-01, 16–28 2026-10-23, 29–35 2026-10-24, apostilas 2026-10-24, tópico 16 2026-10-01, tópico 36 2026-10-23).
2. Rebaixados para `rascunho`: 09, 11 (pedido), 10 (limiares 1,2 e 6–8 sem fonte) e 17 (sem regra com limiar). Os
   outros 15 ficaram `pronto` com regra reescrita com número/comparador e fonte na própria linha.
3. Evidência de grandes marcas a partir do tópico 36 (passos 7, 12, 13, 14) e do doc 33: 11 (Uber, Booking, Apple,
   Grafana, Cloudscape, Figma/Slack/Webflow, Nuxt UI, Chakra; 3 regras novas com fonte), 12, 06; 09 com lacuna
   declarada e `[SEM VISUAL]` no trecho de vídeo (regra de vídeo de `REGRAS_DE_EXECUCAO.md`).
4. Gerador confere: fonte sem data, marca sem data, e `pronto` sem regra com limiar e fonte (regras de várias linhas
   juntadas; números de referência ignorados). "Evidência de mercado" virou seção obrigatória. Modelo atualizado.
5. 16 ganhou "Evidência de mercado" (SmoothUI, Kokonut + lacuna).
6. `## Sessões` duplicado removido.
7. SOMAR-NO-MERGE com inventário: 19 READMEs alterados, 23 novos, outros arquivos fora de `03_conhecimento/design/`, e os rodapés de
   36 tópicos e 35 docs marcados como **regerados no merge**.
**Teste rodado:** gerador `--conferir --rodapes` → 19 conceitos (15 prontos, 4 rascunhos), 472 ligações,
**0 pendências**, 4 lacunas; `conferir-indices.mjs --conferir` → 48 pastas, **0 falhas**. Teste extra: o 11 passaria
como `pronto` pelo critério novo (09, 10 e 17 não); ficou `rascunho` como pedido — promoção é decisão do orquestrador.
**Próximo ato (um):** sem mudança — frente B.

### 2026-10-27 — segunda passada da auditoria (pacote `/workspace/prompts/referencias-auditoria-1.md`, sem commit)
**T-a (11 Gestalt) — feito.** Fontes lidas por WebFetch em 2026-10-27: NN/g proximity, similarity, common region,
principles-visual-design; Atlassian, Carbon, GOV.UK spacing; Apple HIG layout (pela versão JSON). Não abriram como texto:
Material 3 (só título) e Polaris (redireciona; URL nova falhou 2×) → `[NÃO CONFIRMADO]`, sem números citados.
Medição própria (Chrome headless local, uma página por site, só leitura): GOV.UK 5→30/20 px, Carbon 8→36 px, Atlassian
6→13 px: entre ≥ 2,2× dentro em 3 de 3 — a regra "≥ 2×" do orquestrador fica como [INFERÊNCIA] apoiada nessa medida.
Ferramenta nova: `04_recursos/ferramentas/medir-espacos-de-formulario.mjs` (+ linha no README). O 11 foi reescrito com uma linha por
princípio (regra com limiar, exemplo de marca, como medir, quando não usar) e cumpre o critério → `pronto`.
**T-b (09 Movimento/olhar) — feito.** Lidos: NN/g F-pattern (Pernice 2017), layer-cake (2019), text scanning (2019),
zigzag (Flaherty 2017), scrolling and attention (Fessenden 2018); Apple HIG (ordem de leitura). Confirmados na fonte:
57% do olhar na 1ª tela e 74% nas 2 primeiras (estudo 2018); CTA acima da dobra; 2 primeiras palavras do título;
zigue-zague só com 2–3 linhas. **Não confirmado:** "subtítulo a cada 1–3 parágrafos" (não está na fonte). Regras com
limiar e fonte → `pronto`. Evidência de mercado: Waze, HelloFresh, Splitwise, Boxycharm (NN/g) + Tate (doc 29).
**T-c (16 Processo/brief) — feito.** Lidos: Shape Up cap. 6 (5 ingredientes; apetite 6 semanas ou 2 semanas, como
exemplos do livro) e GV Sprint (5 dias). **Não confirmados:** "5 usuários no dia 5" e "Decider" (não estão na página do
GV); Design Sprint Kit (página não abriu). Regras novas do brief com fonte; Evidência: 37signals e GV.
**T-d (item 4, os 19 conceitos) — feito.** Fontes lidas em 2026-10-27: WCAG 2.2 1.4.3, 1.4.11, 2.5.8; web.dev Web Vitals
(só os limiares "bons" estão em texto: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 no p75; "ruim" está só em imagem → não
citado); Carbon Color tokens; GOV.UK Colour. Cada conceito tem ≥ 2 marcas ou design systems na "Evidência de mercado"
(05, 14 e 17 em tabela) e limiares da seção 5 onde cabem (02, 03, 04, 05, 07, 08, 18). Citações literais da Carbon
trocadas por paráfrase (máximo uma por fonte).
**Estados finais:** 17 `pronto`, 2 `rascunho` — 06 (nenhum limiar lido nem medido; Apple HIG não dá número) e 17
(direção estética sem limiar). 10 voltou a `pronto` (NN/g: ≤ 3 tamanhos), 12 voltou a `pronto` (NN/g: 1 cor reservada
ao clicável), 09 e 11 `pronto` com fontes lidas e medição.
**Gerador:** regras em tabela contam; datas e anos não contam como limiar; fontes reconhecidas ampliadas.
**Teste rodado (fim):** gerador `--conferir --rodapes` → 19 conceitos, 473 ligações, **0 pendências**, 4 lacunas;
`conferir-indices.mjs --conferir` → 48 pastas, **0 falhas**.
**Próximo ato (um):** sem mudança — frente B.

### 2026-10-28 — auditoria 2 do orquestrador (`/workspace/prompts/auditoria-2.md`, frente A; sem commit)
Regras relidas (inclusive a seção nova "VM do Google Colab").
1. **11:** razão da Atlassian corrigida para 13 ÷ 6 = 2,17× ("≈ 2,2× (2,17)" na tabela; "2,17× a 6×" nas Regras;
   "≥ 2,1×" na Evidência).
2. **18:** a fonte `bc: 3.3 Movement` ganhou "— 2026-10-24". O gerador agora exige a data **no fim** da fonte
   (`— AAAA-MM-DD`); antes, uma data no meio do texto bastava, e foi assim que esta escapou.
3. **Arquivos gerais — saída (a) para docs e tópicos, (b) para o resto:**
   - (a) **Revertidos** com `git checkout --` os 71 arquivos que mudaram só no bloco gerado: 35 docs `NN_*.md` da raiz e
     36 `03_conhecimento/topicos/NN-*.md`. Antes de reverter, conferi por script que, tirado o bloco, o arquivo era idêntico ao de
     `aff9ad7`. A geração fica para o agente do merge (comando no SOMAR-NO-MERGE). O gerador não grava mais o bloco
     "Ainda sem conceito ligado (lacuna)": doc sem ligação e sem exceção fica sem bloco (e o bloco que houver é removido).
   - (b) **Exceção justificada:** os README de pasta (19 alterados só com "Sobe para:" e itens que faltavam; 23 novos) são
     o **padrão de índice** pedido por Gabriel para esta frente (regra "Índices" do REGRAS_DE_EXECUCAO), não arquivos
     gerais da raiz; `03_conhecimento/design/**` (inclusive `fontes.md`, `mapa.md`, `grafo.json`) é o escopo próprio da frente (Touch).
     Nenhum arquivo geral da raiz (README, AGENTS, MANIFESTO, RITUAIS, `03_conhecimento/topicos/30`, `continuidade/`) foi editado.
4. **Regra de vídeo:** as únicas regras apoiadas em exemplo visual de vídeo vêm do doc 28 S06–S07 (pelo tópico 36,
   passo 14): a linha "Continuidade" do 11 e um item de evidência do 06. As duas foram marcadas
   `[SEM VISUAL 2026-10-28: não confirmado]`. Nas outras menções aos docs de vídeo (11, 14, 16, 17), que são só
   apontadores, foi anotado que nenhuma regra depende delas. Nenhum frame foi visto. O gerador agora **não conta** para
   `pronto` regra marcada `[SEM VISUAL]` ou `[NÃO CONFIRMADO]`; o 11 continua `pronto` pelas outras regras (proximidade
   medida, similaridade lida).
5. **Desvio de VM registrado e corrigido:** a medição de 2026-10-27 rodou no Chrome **local** (7 páginas leves), porque
   não constava VM conectada nesta máquina (nota do prompt inicial) e a medida era pequena. Em 2026-10-28 a CLI do Colab
   estava logada, então a medição foi **repetida na VM**, com os mesmos valores. Comandos exatos:
   ```bash
   export PATH="$HOME/.local/bin:$PATH"
   bash 04_recursos/toolkits/pesquisa-na-vm/vm.sh abre fe-indice-formato          # PREP_OK em ~4 min (Playwright + Chromium 153)
   colab upload -s fe-indice-formato 04_recursos/toolkits/pesquisa-na-vm/vm_medir.py /content/pv/vm_medir.py
   colab upload -s fe-indice-formato <scratch>/tarefas.json /content/pv/tarefas.json   # [{slug,url,largura,modo}]
   # disparo destacado (Popen + start_new_session) de: python3 -u /content/pv/vm_medir.py > /content/pv/medir.log
   colab download -s fe-indice-formato /content/pv/medidas.json <scratch>/medidas.json
   colab stop -s fe-indice-formato                                     # só a sessão desta frente
   ```
   12 de 12 medições ok (status 200). Uma queda conhecida de conexão da CLI ao ler o log foi resolvida repetindo a
   chamada (RITUAIS §8). A sessão foi desligada e não há outras ativas. Script novo no kit:
   `04_recursos/toolkits/pesquisa-na-vm/vm_medir.py` (+ linha no README do kit).
6. **13:** evidência de grande marca medida na VM em 2026-10-28: Stripe com eixo deslocado (texto e CTA a 14% da
   borda; mídia centrada em 72%); Apple bilateral (mídia centrada em 50%, sangrando); Airbnb inconclusivo (buscador, sem
   herói de imagem). Nova medida no YAML; o 13 continua `pronto` com a regra do 1/3 (BCcampus §3.4) e agora tem duas
   marcas medidas além de COS e Acne.
7. **Testes:** só no fim (abaixo).
**Teste rodado (fim, 2026-10-28):** `gerar-mapa-de-design.mjs --conferir --seco` → 19 conceitos (17 prontos, 2 rascunhos),
475 ligações, **0 pendências**, 4 lacunas, 0 arquivos mudariam; `conferir-indices.mjs --conferir` → 48 pastas,
**0 falhas**. Simulação do merge (`--seco --rodapes`): 53 arquivos receberiam o rodapé (36 tópicos + 17 docs ligados);
os 18 docs sem conceito ficam sem bloco. Nenhum doc `NN_*.md` nem `03_conhecimento/topicos/NN-*.md` está alterado na branch.
**Próximo ato (um):** sem mudança — frente B.
