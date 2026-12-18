# Frente F — indice/ligacao-e-fechamento — MD de execução

> Branch `indice/ligacao-e-fechamento`, worktree `/workspace/af-fechamento`, base `main` (aff9ad7). Criado e atualizado em 2026-10-28. Sem commit, merge nem push (regra da frente). Índice da pasta: [README](README.md).

## Aceite
- [x] Cópia mesclada `/tmp/mergeF` (A + novos de B, C, D, E + F): `--conferir --seco --estrito` com **0 pendências e 0 lacunas** (depois de aplicar, só na cópia, as ligações abaixo e as voltas cruzadas).
- [x] Seções "Aplicações para a K2CON" dos docs 24–29 e 31 reescritas como lições gerais; scripts `exemplo-k2con-*` substituídos; AGENTS.md linha 3 corrigida.
- [x] README raiz, tópico 30, continuidade e MANIFESTO §2 (8 famílias) atualizados.
- [x] Reescrita K2CON completa (T6): docs 16–35, tópicos 17/29/34/35/36, METODO, AGENTS, MANIFESTO, especificação, PROMPT_ORQUESTRADOR, instruções e docstrings. Exceções: nome do arquivo do doc 35 e MDs históricos.

## Ler (e só isto)
Prompts de `/workspace/prompts` (primeira sessão, REGRAS, sessao1-saida, auditorias 3 A–E e auditoria 2); MDs de execução A–E; `04_recursos/ferramentas/gerar-mapa-de-design.mjs` (EXCECOES e cobertura); `05_terceiros/repos_ref/MANIFESTO.md`; MANIFESTO §2–3; as 7 seções K2CON; os 5 scripts `exemplo-k2con-*`.

## Touch
`24,25,26,27,28,29,31_*.md` (só a seção K2CON de cada); `04_recursos/ferramentas/exemplo-*` (novos) e remoção dos `exemplo-k2con-*`; `04_recursos/ferramentas/README.md`; `04_recursos/toolkits/README.md` (1 linha); `06_agente/especificacao.md` (1 linha); `continuidade/README.md`, `01`, `05`; `AGENTS.md` (linha 3); `MANIFESTO.md` (tabela §2); `README.md`; `03_conhecimento/topicos/30-*.md` (errata, antes do rodapé gerado); este MD. T6 acrescentou: docs 16–23, 32–35, `03_conhecimento/topicos/17,29,34,35,36`, `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md`, `DRIVE.md`, `PROMPT_ORQUESTRADOR.md`, `instrucoes/prompt-agente-novo.md` e `rituais-eficiencia-e-branches.md`, `continuidade/01`, `04_recursos/ferramentas/{auditoria-*.py,capturar-telas.mjs,mcp-aperto-de-mao.mjs}`, `04_recursos/toolkits/sistema-de-ilustracao/README.md` (1 linha).
## Do not touch
Arquivos gerados (mapa, grafo, indice-reverso, 03_conhecimento/design/README, conceitos/README, familias, rodapés, glossário) e qualquer arquivo de A–E.

## Tópicos
### T1 — Órfãos (feito)
- `/tmp/mergeF` = worktree A (sem `.git`) + arquivos novos de B, C, D, E; as linhas de `04_recursos/ferramentas/README.md` de B e E foram copiadas à mão. Antes de F: `docs 24/35 · clones 102/142 · pendências 0 · lacunas 53` (50 voltas cruzadas + 3 de cobertura: 11 docs, 10 ferramentas, 40 clones).
- Todos os 61 órfãos foram **ligados** (nenhuma exceção nova). Critério: o conceito cujo problema a peça resolve. Descrição de 4 clones sem doc (astro-paper, nextjs-subscription-payments, nim, starlight) lida na API do GitHub em 2026-10-28 [LIDO]; os demais seguem o que os docs 17, 20, 22, 23, 25, 27 já dizem. Clones não existem nesta máquina: só o nome do `MANIFESTO.md` (link "não clonado nesta máquina" no texto gerado).
- Mapa: docs 01→37; 02→18,62; 03→62; 04,05,08→18; 19→64; 20→23,28; 22→39,46; 23→28,42; 34→64. Ferramentas: clonar-repos-ref, gerar-manifesto-repos-ref, gerar-lista-videos, yt-legendas→62; mcp-aperto-de-mao→64; exemplos de formulário/validação→28; gaveta→32; menu e WebKit→38. Clones: animação (18) dom-examples, next-view-transitions, splitting, auto-animate; nim→20; cssremedy→22; moj-frontend, react-admin, refine, supabase→23; docusaurus, starlight→25; novel, tiptap, react-day-picker, uppy→28; novu→29; chrome-devtools-mcp, lighthouse-ci-action→34; taxonomy→37; mjml, react-email, serwist→38; file-type, ratelimit-js→42; astro-paper→43; reui→46; 4 starters de SaaS→58; medusa-dtc-starter, saleor-storefront, payload→59; getlayers (2)→62; msw, vitest, sentry-javascript, umami→64.
- Quando NÃO usar / como medir: herdam o do conceito (cada um tem as seções); os clones são só leitura e não entram no Git.

### T2 — Reescrita K2CON (feito)
Antes → depois, por doc (cópias originais em `/tmp/k2/*.orig`, não versionadas; o histórico está no Git):
| Doc | Antes | Depois |
|---|---|---|
| 24 §4 | "Aplicações para a K2CON (Portal de Parceiros)": bloco "já existe" (`main 00627f7`, ramo, backlog B1…), "lido na K2CON" (rotas, arquivos Rust), 3 listas | "Lições gerais para produtos com área logada": mesmas 3 listas e 5 recomendações, sem produto; nota de edição; links aos conceitos 28, 30, 52, 34, 39, 32 |
| 25 §8 | idem (`d82ef2a`, `/p/[slug]`, `publico.rs volta_form`) | "…sites públicos com cadastro e área logada"; o achado do telefone na URL virou "armadilha comum" marcada [INFERÊNCIA]; marcas e medidas mantidas |
| 26 §4 | idem (`d646ff0`, 3 achados de código com linha) | "…páginas de conversão e cadastros"; vídeos C01–C20 mantidos; links 59, 57, 60, 61, 28, 58 |
| 27 §8 | idem (DS, painel do parceiro) | "…painéis e áreas logadas"; "NÃO CONFIRMADO" de cookie generalizado |
| 28 §4 | idem + `docs/qa/avisos.md` | "…painéis, avisos e filas de trabalho"; S01–S20 mantidos |
| 29 §6 | "vitrine pública e Portal de Parceiros" (9 itens) | mesmos 9 itens em linguagem geral; marcas Louvre, MoMA, LV, Chanel, Met, A24, Rijksmuseum mantidas |
| 31 §4 | idem + "74 ocorrências" [MEDIDO no código do cliente] | método da catraca no lugar do número; R02–R30 mantidos |
Doc 30 não tinha seção. Numeração das seções preservada (referências cruzadas continuam válidas). Fatos preservados: marcas, versões (`@growthbook/mcp@2.2.0` etc.), vídeos-fonte, limiares. Removido: hashes de commit, caminhos de arquivo do cliente, backlog interno (B1…), nomes de componentes internos (`@k2con/ui`, `ConfirmarEnvio`…), e-mails e rotas do produto.
- Scripts: os 5 `exemplo-k2con-*` (dependiam de `scripts/qa/lib` do cliente, rotas `/admin/parceiros`, login, textos) foram **removidos** e substituídos por `exemplo-qa-comum.mjs` + `exemplo-verificar-envio-unico`, `-gaveta-de-filtros`, `-listas-e-formularios`, `-validacao-e-movimento`, `-menu-details` e `exemplo-webkit-gaveta` (Playwright; rotas e seletores num JSON; login opcional por variável de ambiente). Cabeçalhos documentam o JSON.
- Teste local dos scripts (desvio: sem VM, pois só precisa de Chrome local; página de teste mínima em `/tmp/pwtest`, `playwright-core` + `/usr/bin/google-chrome`): menu-details e validacao-e-movimento ✔; gaveta e envio-unico **detectaram corretamente** os defeitos da página de teste (gaveta fechada no desktop; 2 POST sem envio único). `listas-e-formularios` e `webkit-gaveta` só passaram em `node --check` (sem página/WebKit para rodar). Repetir na VM: `04_recursos/toolkits/pesquisa-na-vm` e `QA_PLAYWRIGHT=… node 04_recursos/ferramentas/exemplo-verificar-<assunto>.mjs <base> <config.json>`.
- Citações antigas dos nomes `exemplo-k2con-*`: atualizadas em `04_recursos/ferramentas/README.md`, `04_recursos/toolkits/README.md`, `06_agente/especificacao.md:35`, `continuidade/05`. Mantidas (registro histórico): `docs/diario/execucoes/35-ux-acoes-formularios--MD_EXECUCAO.md`.
- `AGENTS.md` linha 3: "Sintetica" trocado pelo propósito real (8 famílias, 3 pilares). A linha 75 (`C:\dev\K2CON` como exemplo de projeto só leitura) e `06_agente/especificacao.md` (várias menções) **não** foram tocadas — ver pendências.

### T3 — Fechamento (feito)
`MANIFESTO.md` §2 (tabela de 8 famílias, 64 conceitos, 62 prontos); `README.md` (tabelas de design, nova seção "Índice de conceitos e famílias"); `continuidade/README.md` §1, `01`, `05`; `03_conhecimento/topicos/30` (errata de 2026-10-28). Números vêm da cópia mesclada.

### T4 — Índices (feito)
Não criei pasta. Pastas tocadas já têm README: `04_recursos/ferramentas/` (atualizado), `04_recursos/toolkits/` (1 linha), `continuidade/`, `06_agente/`, `03_conhecimento/topicos/`. Este MD é citado no README de execuções pelo item 2 abaixo.

### T5 — Testes (só no fim, em `/tmp/mergeF`)
- `gerar-mapa-de-design.mjs --conferir --seco --estrito`: **64 conceitos · tópicos 36/36 · docs 35/35 · clones 142/142 · 1437 ligações · 0 pendências · 0 lacunas** (após ligações de F e as 50 voltas cruzadas; sem as voltas, 50 lacunas).
- `--conferir --rodapes --seco`: mesmos números, 125 arquivos mudariam (rodapés).
- `conferir-indices.mjs --conferir`: 58 pastas, **1 falha**: `docs/diario/execucoes/README.md` não cita os MDs de B, C, D, E (e deverá citar o de F) — só o merge resolve.
- VM do Colab: não usada (nada pesado). Nenhuma sessão a parar.

### T6 — Correções da auditoria 3 (feito, 2026-10-28)
Antes → depois, por arquivo (hashes, branches, caminhos, componentes e backlog do produto removidos; fatos, fontes, versões, marcas [MEDIDO]/[LIDO]/[INFERÊNCIA] e vídeos-fonte mantidos):
| Arquivo | Antes | Depois |
|---|---|---|
| 24–29, 31 (fora da seção) | tabela de fontes "K2CON … `main` <hash>", linhas "K2CON, só leitura" com caminhos, 18 "Para a K2CON" no 27, notas de edição citando o título antigo | "Produto real … detalhes omitidos (MANIFESTO §3)"; "Quando aplicar:"; coluna "Para um produto com área logada"; 0 ocorrências |
| 17 §6, 18 §4, 20 §6, 21 §5, 22 §6, 23 §6, 33 §4, 34 §5 | "Aplicações para a K2CON" com inventário do produto, backlog (B1…, N1…), caminhos e componentes internos | "Lições gerais …" com o mesmo número, nota de edição e links aos conceitos; recomendações P1–P10, 1–14, R1–R10, N1–N12, (a)–(d) preservadas |
| 16, 19, 32, 35 | stack "do K2CON", `C:\dev\K2CON`, commits, branch, "sessão S1" | "um produto real"; lições e [MEDIDO] mantidos; só o nome do arquivo 35 fica |
| 03_conhecimento/topicos/34, 35, 36, 17, 29 | estudos de caso com nome, branches, rotas, `@k2con/ui`, `so_digitos` | "Produto real (monorepo Next 16 + React 19 + Tailwind 4; só leitura, 2026-10-23)"; contagens [MEDIDO] (82 telas, 28 tabelas…) mantidas |
| METODO, PLANO, DRIVE, MANIFESTO, AGENTS, instrucoes/* | exemplos "K2CON" | "um produto do Gabriel", "um cliente" |
| 06_agente/especificacao, continuidade/01,/README | K2CON, branches, `C:\dev\K2CON` | "um produto real", `/caminho/do/projeto` |
| PROMPT_ORQUESTRADOR | ID de sessão, hash, caminhos, "Controle", D5 | genérico; D5 = "Lições gerais (sem cliente)" |
| 04_recursos/ferramentas/*.py, capturar-telas.mjs, mcp-aperto-de-mao.mjs | docstring/cache/clientInfo com K2CON | docstring genérica; cache `~/.cache/qa-playwright`; `teste-aperto-de-mao` |
| 03_conhecimento/topicos/30 | errata parcial | errata completa (antes do rodapé gerado) |
Teste (c) — saída de `rg -n -i "k2con|00627f7|d82ef2a|d646ff0|parceiros-api|feat/ux-parceiros|C:\\dev" --glob '!docs/diario/execucoes/**' --glob '!design/{grafo.json,mapa.md,indice-reverso.md}' .` após T6: restam só (a) `03_conhecimento/topicos/30` (errata), (b) `README.md:121` (link do doc 35), (c) `04_recursos/cli/README.md:76` (arquivo da A; item do merge) e caminhos `C:\dev` **sem relação com o cliente** (`aprendizado_frontend`, `VELUNA*`, `Standard Process`, `sintetica_site`: máquina original e projetos próprios do Gabriel, não generalizados).
Testes em `/tmp/mergeF` recopiada: gerador `--conferir --seco --estrito` e `--rodapes --seco`: 64 conceitos, tópicos 36/36, docs 35/35, clones 142/142, 1437 ligações, **0 pendências, 0 lacunas**; `conferir-indices`: 58 pastas, **1 falha** (`docs/diario/execucoes/README.md` sem B–E); `node --check` nos `exemplo-*.mjs`, `capturar-telas`, `mcp-aperto-de-mao` e `py_compile` nos `.py`: ok.

## Para somar no merge final (ordem A → D → C → B → E → F)
1. **Aplicar o F por último**: os arquivos de F não colidem com A–E, exceto `04_recursos/ferramentas/README.md` (A, B, E e F mexem em linhas vizinhas): manter a linha de B (`medir-qualidade-layout.py`), a de E (`medir-assinatura-de-marca.py`), as de A (`gerar-mapa…`, `medir-espacos…`, `conferir-indices`) e as 7 linhas `exemplo-*` de F no lugar das 5 `exemplo-k2con-*`; manter a nota "Sobe para" de A e o parágrafo de F (Playwright, sem K2CON).
2. `docs/diario/execucoes/README.md`: linhas para os MDs de B, C, D, E e F (este).
3. **Ligações a acrescentar nos conceitos de outras frentes** (aplicar depois de A–E; arquivo e linha do worktree de origem; só acrescentar à lista existente):
- `aprendizado-frontend/design/conceitos/18-animacao-e-transicao.md` linha 20 (`docs:`): acrescentar 02, 04, 05, 08
- `aprendizado-frontend/design/conceitos/18-animacao-e-transicao.md` linha 21 (`repos:`): acrescentar dom-examples, next-view-transitions, splitting, auto-animate
- `af-layout/design/conceitos/20-estrutura-e-sequencia-de-secoes.md` linha 25 (`repos:`): acrescentar nim
- `af-layout/design/conceitos/22-grade-responsiva.md` linha 28 (`repos:`): acrescentar cssremedy
- `af-layout/design/conceitos/23-dados-densos.md` linha 27 (`docs:`): acrescentar 20
- `af-layout/design/conceitos/23-dados-densos.md` linha 28 (`repos:`): acrescentar moj-frontend, react-admin, refine, supabase
- `af-ux/design/conceitos/25-arquitetura-de-informacao-e-navegacao.md` linha 27 (`repos:`): acrescentar docusaurus, starlight
- `af-ux/design/conceitos/28-formularios.md` linha 25 (`docs:`): acrescentar 20, 23
- `af-ux/design/conceitos/28-formularios.md` linha 26 (`repos:`): acrescentar novel, tiptap, react-day-picker, uppy
- `af-ux/design/conceitos/28-formularios.md` linha 28 (`ferramentas:`): acrescentar exemplo-qa-comum.mjs, exemplo-verificar-envio-unico.mjs, exemplo-verificar-listas-e-formularios.mjs, exemplo-verificar-validacao-e-movimento.mjs
- `af-ux/design/conceitos/29-estados-e-retorno.md` linha 27 (`repos:`): acrescentar novu
- `af-ux/design/conceitos/32-busca-e-filtros.md` linha 27 (`ferramentas:`): acrescentar exemplo-verificar-gaveta-de-filtros.mjs
- `af-layout/design/conceitos/34-velocidade-de-carga.md` linha 28 (`repos:`): acrescentar chrome-devtools-mcp, lighthouse-ci-action
- `af-layout/design/conceitos/37-fronteira-cliente-servidor.md` linha 24 (`docs:`): acrescentar 01
- `af-layout/design/conceitos/37-fronteira-cliente-servidor.md` linha 25 (`repos:`): acrescentar taxonomy
- `af-layout/design/conceitos/38-melhoria-progressiva.md` linha 25 (`repos:`): acrescentar mjml, react-email, serwist
- `af-layout/design/conceitos/38-melhoria-progressiva.md` linha 27 (`ferramentas:`): acrescentar exemplo-verificar-menu-details.mjs, exemplo-webkit-gaveta.mjs
- `af-layout/design/conceitos/39-semantica-e-nomes.md` linha 26 (`docs:`): acrescentar 22
- `af-layout/design/conceitos/42-seguranca-e-terceiros.md` linha 25 (`docs:`): acrescentar 23
- `af-layout/design/conceitos/42-seguranca-e-terceiros.md` linha 26 (`repos:`): acrescentar file-type, ratelimit-js
- `af-layout/design/conceitos/43-encontrabilidade.md` linha 25 (`repos:`): acrescentar astro-paper
- `aprendizado-frontend/design/conceitos/46-sistema-de-design.md` linha 22 (`docs:`): acrescentar 22
- `aprendizado-frontend/design/conceitos/46-sistema-de-design.md` linha 23 (`repos:`): acrescentar reui
- `af-copy/design/conceitos/58-preco-e-ancoragem.md` linha 21 (`repos:`): acrescentar nextjs-subscription-payments, next-saas-stripe-starter, saas-starter, SaaS-Boilerplate
- `af-copy/design/conceitos/59-atrito.md` linha 22 (`repos:`): acrescentar medusa-dtc-starter, saleor-storefront, payload
- `af-marca/design/conceitos/62-benchmarking-e-repertorio.md` linha 23 (`docs:`): acrescentar 02, 03
- `af-marca/design/conceitos/62-benchmarking-e-repertorio.md` linha 24 (`repos:`): acrescentar getlayers-getlayers-plugin, getlayers-next16-claude-starter
- `af-marca/design/conceitos/62-benchmarking-e-repertorio.md` linha 26 (`ferramentas:`): acrescentar clonar-repos-ref.mjs, gerar-manifesto-repos-ref.mjs, gerar-lista-videos.mjs, yt-legendas
- `af-marca/design/conceitos/64-decisao-registrada-e-medicao.md` linha 23 (`docs:`): acrescentar 19, 34
- `af-marca/design/conceitos/64-decisao-registrada-e-medicao.md` linha 24 (`repos:`): acrescentar msw, vitest, sentry-javascript, umami
- `af-marca/design/conceitos/64-decisao-registrada-e-medicao.md` linha 26 (`ferramentas:`): acrescentar mcp-aperto-de-mao.mjs
4. **Voltas cruzadas** (conferência — normalmente já nas listas das frentes; se faltar alguma, o `--estrito` acusa "vizinho sem volta"): acrescentar em `conceitos:` de
- `aprendizado-frontend/design/conceitos/01-elementos-de-forma.md` linha 21 (`conceitos:`): acrescentar imagem-ilustracao-e-iconografia
- `aprendizado-frontend/design/conceitos/02-cor.md` linha 28 (`conceitos:`): acrescentar dados-densos, identidade-e-assinatura-visual, preferencias-do-usuario
- `aprendizado-frontend/design/conceitos/03-espaco-negativo.md` linha 24 (`conceitos:`): acrescentar densidade
- `aprendizado-frontend/design/conceitos/04-textura-e-padrao.md` linha 23 (`conceitos:`): acrescentar imagem-ilustracao-e-iconografia
- `aprendizado-frontend/design/conceitos/05-tipografia.md` linha 25 (`conceitos:`): acrescentar estabilidade-visual, identidade-e-assinatura-visual, texto-escaneavel
- `aprendizado-frontend/design/conceitos/06-alinhamento.md` linha 22 (`conceitos:`): acrescentar dados-densos, grade-responsiva
- `aprendizado-frontend/design/conceitos/07-contraste.md` linha 26 (`conceitos:`): acrescentar dados-densos, preferencias-do-usuario
- `aprendizado-frontend/design/conceitos/08-enfase-e-ponto-focal.md` linha 25 (`conceitos:`): acrescentar acoes-e-affordance, chamada-para-acao, primeira-dobra-e-heroi, velocidade-de-carga
- `aprendizado-frontend/design/conceitos/09-movimento.md` linha 29 (`conceitos:`): acrescentar preferencias-do-usuario
- `aprendizado-frontend/design/conceitos/11-gestalt.md` linha 36 (`conceitos:`): acrescentar carga-cognitiva-e-decisao, densidade, formularios, toque-e-modos-de-entrada
- `aprendizado-frontend/design/conceitos/12-ritmo-e-repeticao.md` linha 24 (`conceitos:`): acrescentar consistencia-e-arquitetura-de-marca, estrutura-e-sequencia-de-secoes
- `aprendizado-frontend/design/conceitos/14-hierarquia.md` linha 25 (`conceitos:`): acrescentar acoes-e-affordance, arquitetura-de-informacao-e-navegacao, carga-cognitiva-e-decisao, dados-densos, encontrabilidade, estrutura-e-sequencia-de-secoes, primeira-dobra-e-heroi, semantica-e-nomes, texto-escaneavel, titulo-que-diz-o-trabalho
- `aprendizado-frontend/design/conceitos/15-grid-e-sistemas.md` linha 22 (`conceitos:`): acrescentar grade-responsiva
- `aprendizado-frontend/design/conceitos/16-processo-e-brief.md` linha 26 (`conceitos:`): acrescentar benchmarking-e-repertorio, decisao-registrada-e-medicao, experimentacao, pesquisa-e-teste-com-usuarios, voz-e-tom
- `aprendizado-frontend/design/conceitos/17-historia-e-direcao-estetica.md` linha 22 (`conceitos:`): acrescentar benchmarking-e-repertorio, identidade-e-assinatura-visual
- `aprendizado-frontend/design/conceitos/18-animacao-e-transicao.md` linha 26 (`conceitos:`): acrescentar estados-e-retorno, imagem-ilustracao-e-iconografia, preferencias-do-usuario, resposta-a-interacao
- `af-marca/design/conceitos/44-identidade-e-assinatura-visual.md` linha 33 (`conceitos:`): acrescentar pesquisa-e-teste-com-usuarios
- `aprendizado-frontend/design/conceitos/46-sistema-de-design.md` linha 29 (`conceitos:`): acrescentar consistencia-e-arquitetura-de-marca, identidade-e-assinatura-visual, imagem-ilustracao-e-iconografia
4b. **Arquivos da A que F também tocou** (aplicar a linha de F sobre a versão da A): `04_recursos/cli/README.md:78` (A): "CSP real da K2CON" → "CSP real de um produto"; `04_recursos/toolkits/sistema-de-ilustracao/README.md:61`: "valem para o Portal de Parceiros e para" → "valem para uma área logada e para"; `04_recursos/ferramentas/README.md`: "`~/.cache/k2con-qa`" → "`~/.cache/qa-playwright`".
4c. Os gerados (`mapa.md`, `grafo.json`, `indice-reverso.md`) ainda citam `exemplo-k2con-*`: o gerador os refaz no merge.
5. Exceções novas no gerador: **nenhuma**. Quando A→E estiverem mescladas, tirar o tópico 01 das exceções (item já listado pela B).
6. Rodar na main: `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes --estrito` e `node 04_recursos/ferramentas/conferir-indices.mjs --conferir`; esperado: 0/0 e 0 falhas.
7. Docs 24–31 e `03_conhecimento/topicos/30` entram sem mexer no rodapé gerado (o gerador o regrava).

## Pendências / lacunas conhecidas
- Renomear `35_licoes_aplicacao_rodadas_5_6.md` depende de decisão do Gabriel (o caminho é citado por A–E). Os MDs históricos de `docs/diario/execucoes/` ainda citam o cliente (registro histórico, não editados). Caminhos `C:\dev\…` de outros projetos (VELUNA, Standard Process, sintetica_site) permanecem.
- `listas-e-formularios` e `webkit-gaveta` sem execução real.

## Sessões
### 2026-10-28
- **Feito:** T1–T5.
- **Não feito (motivo):** reescrita fora de 24–31 (escopo); execução de 2 scripts (sem alvo/WebKit); VM (desnecessária).
- **Teste rodado:** ver T5.
- **Próximo ato:** merge A→D→C→B→E→F e itens 1–7 acima.

### 2026-10-28 (correções da auditoria 3)
- **Feito:** T6. **Não feito (motivo):** renomear o doc 35 (decisão do Gabriel); editar MDs históricos (regra). **Teste rodado:** ver T6. **Próximo ato:** merge.
