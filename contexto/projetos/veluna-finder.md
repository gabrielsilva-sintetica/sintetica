# Veluna Finder

> Agente da Veluna que transforma um recorte (prédio, rua, bairro, setor) em lista de empresas B2B reais, com sócios, contato verificável e rede societária, sem inventar dado.

Levantamento de 2026-10-20, somente leitura, sobre `C:\dev\VELUNA-wt-main\agents\finder` (worktree da `main`), `C:\dev\lote_rfb_2026-09`, `C:\dev\ferramentas_externas`, `C:\dev\socio_redo_input.json` e `C:\dev\union_merge.py`. Datas vêm do `git log` do monorepo (`gabrielsilva-sintetica/veluna`).

## Resumo

- **O que é:** subagente da Veluna (a Veluna decide o que prospectar; o Finder sabe onde o dado está e por qual canal buscá-lo). Vive em `agents/finder/` do monorepo Veluna.
- **Ideia central:** o relatório de erros de 2025 mostrou que o dado existia em 100% das empresas reinvestigadas; o que falhava era o método de coleta (navegar rápido, concluir cedo, preencher com plausível). O método atual organiza tudo por **como o dado é obtido**, não por "o que procurar".
- **Três canais, nesta ordem:** deep research (emoldura o terreno) -> script (colhe, com volume e exatidão) -> agente de navegador (confirma e aprofunda, é o gargalo). Subir de degrau exige razão escrita no `00_job.md`.
- **Regra de ouro:** zero ficção. Lead só existe com "pacote mínimo" fechado (empresa, CNPJ, situação, endereço, dono, um canal de contato, origem, fontes), cada campo com URL e data. Faltou um: `incompleto`.
- **Acervo:** 21 módulos de método (doutrina + playbook + scripts), cerca de 12 mil linhas escritas à mão, mais ~30 scripts (~6.200 linhas) e 4 ferramentas Docker homologadas.
- **Execuções reais:** 1 operação (Icon, Nova Lima), 2 test-runs do método (test-run_1: eixos de BH/Nova Lima/SP; test-run_2: 26 prédios) e várias rodadas de Biblioteca de Anúncios da Meta.
- **Insumo-base:** dados abertos do CNPJ da Receita Federal, competência 2026-09, baixados localmente em `C:\dev\lote_rfb_2026-09` (13 GB).

## Status

Legenda: **FEITO** / **EM ANDAMENTO** / **PLANO**. Datas do `git log` (primeiro commit do Finder: 2026-09-21; 136 commits em `agents/finder`; último trabalho de conteúdo: 2026-10-15; último merge: 2026-10-18).

### FEITO
- 2026-09-21: método em três canais + primeira fonte homologada (lote cadastral da Receita). Operação Icon (555 estabelecimentos enumerados, 406 ativos).
- 2026-09-21 a 09-23: branches B a F homologaram fontes e ferramentas (lote RFB, SearXNG, ArchiveBox, gallery-dl, changedetection; cobalt recusado com teste).
- 2026-09-24: método reorganizado em 21 módulos executáveis (G1 a G8); `test-run_1` começa (BH, Nova Lima e São Paulo).
- 2026-09-24/25 (test-run_1): enumeração de 299.663 estabelecimentos, ficha e quadro societário, etapa 6 (contato) do lote 1 (200 empresas), etapa 7 (expansão societária) e QA do lote 1.
- 2026-09-28 (test-run_1): expansão do contato para as ordens 201-340 e pesquisa institucional (etapa 8) de 151 empresas.
- 2026-09-30 a 10-01 (test-run_2_predios): 26 prédios comerciais, 3.287 empresas descobertas, ficha/QSA, contato institucional e dossiê das 250 verificadas.
- 2026-10-01 a 10-13: dados-base (CNPJ, sócio, site, Instagram) para toda a planilha, dossiês de mais 877 empresas, Biblioteca de Anúncios da Meta, contato de sócios em 16 lotes.
- 2026-10-13: merge de tudo na `main` (`finder/predios-*`, `finder/etapa6-500-contatos`, `finder/pesquisa-institucional`, `finder/etapa6-expansao`).
- 2026-10-15: resultados das consultas à Biblioteca de Anúncios da Meta (lotes 101, 108 e P2) commitados.

### EM ANDAMENTO
- Etapa 6 (contato) do test-run_1 na fila de expansão: 340 de 1.000 empresas processadas, 90 com contato institucional contra a meta de 500 (parou na ordem 341, 2026-09-28).
- Descoberta de site para ~2.800 empresas do test-run_2 (rota Bing por nome rendeu ~0 e caiu em desafio anti-robô; rota Google Maps por prédio rendeu mais).
- 2ª rodada de deep research do Gemini: 18 prompts entregues em 2026-10-02, resultados ainda não consolidados (segundo `multi_agent_continuity/05_ESTADO_EM_15-10-2026.md`).
- Contato de sócios: 16 lotes de ~100 empresas produzidos (consolidado de 15 lotes: 1.500 empresas); aproveitamento baixo (ver Volumes).

### PLANO / NÃO FEITO
- Etapas 9 (dedup/QA completo) e 10 (entrega: `leads.csv`, `relatorio.md`, ledger de evidências, vigias) dos test-runs não foram fechadas; só há planilhas parciais.
- Etapa 6 nas 1.202 empresas novas da expansão societária; confirmação externa dos vínculos; etapa 8 em escala.
- Rodar o motor de expansão societária no universo todo (77.881 raízes como âncora).
- Qualquer pipeline automático até a Máquina de Vendas ou o Zombee (hoje o elo é manual: planilha/CSV).

### Sobre a branch `finder/etapa6-expansao`
- Já está **integralmente na `main`** (merge `2a518c20`, 2026-10-13). A ponta da branch (`19ef69fb`, 2026-09-29) é ancestral da `main`; por isso `git diff main...finder/etapa6-expansao --stat` e `git log main..finder/etapa6-expansao` voltam **vazios**.
- Seu conteúdo: etapa 6 do lote 1, rodada LinkedIn/OSINT, etapa 7 (resultado 0 pela regra do CPF mascarado, depois 1.202 empresas com a chave "documento mascarado + nome"), QA do lote 1 e a regra de recusa por diretriz do agente. A ponta é um commit do Prompt-Lens porque a branch recebeu merges da `main`.

### Divergências na documentação
- `agents/finder/README.md` ainda diz que a etapa 6 "nunca rodou de ponta a ponta", e o `README.md` da raiz da Veluna diz "nenhuma fonte verificada ainda". Ambos estão defasados: a etapa 6 rodou em centenas de empresas e há fontes homologadas.
- `00_job.md` e `DIVISAO_BRANCHES.md` do test-run_2 falam em 27 prédios; `predios.csv` tem 26.
- Os índices herdados (`instrucoes/_index.md`, `toolkit/README.md`) estão marcados como "estrutura superada" desde 2026-09-23; valem os caminhos de `metodo/topicos/`.

## Negócio e pessoas

- **Dono/diretor:** Gabriel, chamado de "diretor" nos documentos. As decisões dele ficam registradas com data (ex.: 2026-09-25 liberou contato de sócio de qualquer fonte aberta e o login com conta própria; 2026-10-01 fixou a ordem das etapas; incluiu o varejo de shopping no produto).
- **Para quem o Finder trabalha:** para a própria Sintetica. O `00_job.md` do test-run_1 define a decisão que a lista serve: *prospecção de vendas* de estratégia de marketing, produção de criativos e agente conversacional; na ponta alta de faturamento, software integrado com IA (controle de demandas, FP&A, inteligência de dados, dados preditivos). Não há cliente externo nomeado nos jobs.
- **Nichos/alvos:** empresas de médio porte (proxy de faturamento mensal R$ 100 mil a R$ 1,5 milhão, com faixa separada acima de R$ 1 milhão) instaladas em edifícios comerciais e eixos empresariais. Categorias fortes nos prédios: serviços (advocacia, engenharia, tecnologia, contabilidade, saúde, consultoria, holdings). Ficam de fora: administradoras, síndicos, condomínios e imobiliárias do próprio prédio; filiais em outros estados; MEI/ME.
- **Cidades/recortes cobertos:**
  - Belo Horizonte (Lourdes, Savassi, Sion, Pampulha, Belvedere, Santo Antônio, São Pedro) e Nova Lima (Vila da Serra: Alameda Oscar Niemeyer, Rua Ministro Orozimbo Nonato, Rua da Paisagem).
  - São Paulo capital (Faria Lima, Paulista, Vila Olímpia, Pinheiros, Chácara Santo Antônio e eixos similares).
  - 26 prédios nomeados em BH/Nova Lima (Icon, E-Office, Golden Business, Atlanta, Lumiere Place, Belvedere Business Center, BH Shopping etc.), incluindo 3 shoppings.
- **Executores e agentes:** sessões do Claude Code (nuvem e local), navegador embutido, agente externo "Grok Bot" (coletou contato de sócio no lote 1 do test-run_1; teve falhas de execução apontadas no QA), Gemini Deep Research (pesquisa larga) e lotes de Meta Ads em chats separados (o agente de cada chat não está identificado nos arquivos lidos).
- **Regra de conduta do agente (do diretor):** se a tarefa não puder ser feita por inteiro por diretriz do agente, a primeira linha avisa em **negrito e caixa alta** o que não será feito e o agente não executa nem a parte que sobra. Erro do método e limite do agente são registrados separados.

## Stack e infraestrutura

- **Linguagem:** Python (scripts de método e de job, ~30 no acervo mais os de cada test-run) e shell (`arquiva_conta.sh`). Dados em CSV/JSONL/SQLite; planilhas XLSX e Google Sheets para entrega.
- **Fonte-mãe:** Dados Públicos do CNPJ (Receita Federal), distribuídos por WebDAV em `arquivos.receitafederal.gov.br`, mensal. Arquivos em Latin1, sem cabeçalho, município em código TOM (não IBGE). O host da Receita **recusa IP de nuvem**: etapas 3 e 7 só rodam em rede residencial/local.
- **Ferramentas homologadas (Docker, local):**
  - SearXNG: metabusca local com saída JSON; tirou a etapa 2 do canal "pesquisa" para "script". O formato JSON vem desabilitado por padrão.
  - ArchiveBox: congela a página que sustenta uma afirmação. Extratores restritos baixaram de 12 min para ~30 s por URL.
  - gallery-dl: extração de menções/legendas de Instagram em modo só-metadado (`arquiva_conta.sh`).
  - changedetection.io: vigias com seletor (sem seletor deu 100% de alarme falso).
  - cobalt: avaliado e **recusado** como rota principal.
- **Navegador:** navegador embutido do Claude Code (Google Maps, sites, Biblioteca de Anúncios da Meta), `tools/ig-extract` da raiz do monorepo (Instagram).
- **Ferramenta externa testada e falha:** `gosom/google-maps-scraper` v1.18.1 (licença MIT), em `C:\dev\ferramentas_externas\`; devolveu `unexpected page type` em toda consulta e as saídas (`run1\out.csv`, `out2.csv`) estão vazias. Nada foi coletado por ela; o Maps foi lido pelo navegador embutido.
- **Ambientes:** nuvem (script, parse, dedup), local (navegador, Docker, lote RFB) e externo (deep research). O mapa etapa por etapa está em `metodo/01_canais/ambiente_de_execucao.md`, com blocos de PARADA/handoff.
- **Versionamento:** planilhas, listas e logs de job entram no Git de propósito (dão contexto ao job seguinte); ficam fora credencial, mídia de terceiro, URL assinada de CDN, export bruto de conversa, zips e dumps. Branches `finder/<nome>` concorrentes com posse de pasta disjunta, mesclagem por agente separado, por `cnpj14`.

## Estrutura do repositório

Caminho base: `C:\dev\VELUNA-wt-main\agents\finder\`.

- `README.md`, `CLAUDE.md`: visão, estado e regras inegociáveis (ler junto da `CLAUDE.md` da raiz do monorepo).
- `metodo/`
  - `00_fundamentos.md` (lead válido, zero ficção, grains de CNPJ, universo A/B/C, procedência), `01_canais/` (roteador, deep_research, script, navegador, ambiente_de_execucao), `02_fontes.md`, `03_expansao.md`, `04_qualidade.md`, `05_entrega.md` (esquema do lead).
  - `topicos/` com os **21 módulos** numerados (00 Fundamentos ... 20 Realimentação). Cada um tem `doutrina/`, `playbook/`, `scripts/`, `pesquisa/`, `toolkit/`. Mapa em `topicos/_index.md`; as dez regras em leitura curta em `topicos/_licoes.md`.
  - `homologacao/rfb_lote_cadastral/`: como a fonte da Receita foi validada (comando, data, o que falhou).
  - `_esquemas/00_modelo_de_dados.md`: chaves canônicas (`case_id`, `source_id`, `entity_id`, `evidence_id` etc.) e tokens de status.
- `instrucoes/`: `AGENTS.md` (entrada para agente externo) e `ciclo/` (instruções P00 a P20, tipo R pesquisa, S script, N navegador). Tópico explica, instrução executa.
- `operacoes/`: um job real por pasta (`2026-09-21__icon_nova_lima`, `2026-10-02__meta_ads_library_108`, `..._p2`).
- `test-runs/`: execuções do método de ponta a ponta (`test-run_1`, `test-run_2_predios`, `meta-ads-library_101`) com `HOMOLOGACAO.md` e `FLUXO_DE_EXECUCAO.md`.
- `toolkit/`: índice das ferramentas (superado; o toolkit real vive em cada módulo).
- `_execucao/`: runbook (`METODO_EXECUCAO.md`), planos de branch e `historico/` (branches B a F e G1 a G8, com conclusivos).
- `_acervo/`: contexto histórico (v0.1 a v0.5 do "The Finder") e a stack OSINT original íntegra. Não cresce.

## Como funciona (pipeline e glossário)

### As 10 etapas e o canal padrão
1. **Recorte e perguntas** (humano): conversa antes de coletar; define recorte, objetivo comercial, quantos leads, teto de profundidade, o que é lead bom. "Pesquisa tudo da empresa" é recusado.
2. **Moldura do universo** (script, via SearXNG; deep research quando não há semente literal): prédios, ruas, setores, listas setoriais. Resultado = universo C (candidatos).
3. **Enumeração** (script sobre o lote da Receita): quem está de fato nos endereços fiscais; universo A, cobertura declarável dentro do lote.
4. **Bruto vira campo** (script): preservação, parsing e normalização, com hash e data.
5. **Entidade** (script + navegador para confirmar ocupação): uma linha por estabelecimento; co-localização é relação, nunca fusão.
6. **Contato** (navegador, local obrigatório): telefone, e-mail, site, redes; é a etapa que transforma listagem em lead e o gargalo de custo.
7. **Expansão societária, nível 2** (script `expansao_societaria.py`): outras empresas dos sócios, `depth_cap` 2, teto de 10 novos nós por âncora, ledger, arestas, gaps e excedentes.
8. **Expansão digital, nível 3** (navegador/gallery-dl): clientes e parceiros na pegada digital, modo só-metadado.
9. **Dedup e QA** (script).
10. **Entrega e realimentação** (script + humano): `leads.csv`, `relatorio.md`, `backlog.csv`, ledger de evidências (SHA-256), `vigias.csv`.

Ordem fixada por Gabriel em 2026-10-01 para todo test-run: **(1)** descobrir TODAS as empresas do recorte e parar; **(2)** dados-base (CNPJ, sócio, site, Instagram); **(3)** dossiê (sites, Instagram, Meta Ads, notícias).

### Hierarquia de aquisição de fonte
dataset oficial em lote -> API documentada -> endpoint que o site já chama -> HTML estático/JSON-LD -> navegador. Descer um degrau sem testar o de cima exige justificativa. Exemplo: o lote local da Receita resolveu 229 CNPJs de 777 sem nenhuma consulta de rede.

### Glossário
- **Pacote mínimo:** empresa, CNPJ, situação, endereço, dono, canal de contato, origem, fontes. Sem ele, a linha é `incompleto`.
- **Status de linha:** `candidato` (apareceu, ninguém confirmou) · `verificado` (único que entra na entrega) · `incompleto` · `bloqueado` (fonte exige o que recusamos) · `descartado` (com a razão).
- **`not_found`:** "procurei aqui, assim, nesta data"; nunca "não existe".
- **Universo A/B/C:** A = lote fechado (cobertura declarável); B = lista com total declarado e paginação até o fim; C = índice (Maps, buscas, deep research), nunca declara cobertura.
- **Grains de CNPJ:** empresa = `cnpj_basico` (8 caracteres), estabelecimento = `cnpj14`, vínculo societário = linha do QSA. CNPJ é **string** (pode ter letra desde julho de 2026) e `/0001` já não prova matriz.
- **QSA:** quadro de sócios e administradores. **Pivô:** seguir um sócio até outras empresas dele. **Âncora:** empresa de partida da expansão.
- **Proxy de faturamento:** faturamento não é dado público; entra como estimativa rotulada `inferencia`, derivada do porte da Receita, com a base declarada.
- **Agregador:** portal de consulta de CNPJ (Casa dos Dados, cnpj.biz etc.) é declarado como agregador, nunca como "Receita Federal"; três portais concordando = um dado repetido.
- **Recusas:** resolver CAPTCHA, login de terceiro, burla de paywall, se passar por cliente, força bruta de identificador, base vazada. Login com conta própria ou autorizada é permitido.
- **Erro do método x limite do agente:** classificação obrigatória nos logs.

## Conexões com outros projetos da Sintetica

- **Veluna (monorepo):** o Finder é um dos agentes (`agents/finder`), ao lado de `prompt-lens`, `veluna` e `zombee`. Ferramentas que servem a mais de um agente sobem para `tools/` na raiz (ex.: `tools/ig-extract`, nascido no treino do Prompt-Lens e usado na etapa 8 do Finder sem cópia). A continuidade entre agentes está em `C:\dev\VELUNA\multi_agent_continuity\04_FINDER.md` e `05_ESTADO_EM_15-10-2026.md`.
- **Máquina de Vendas (`C:\dev\Maquina_de_Vendas`):** é o destino natural dos leads. A prova de conceito tem entidades de lista, procedência por campo com base legal, `contact_identities` por CNPJ, jobs `expansao_cnpj` e `job_osint`, e origens `scraping_cnpj`/`scraping_rede`; hoje tudo isso é **seed fictício com selo MOCK**, sem scraping real. O Finder é quem produz o dado real que a Máquina de Vendas ainda precisa (consulta de CNPJ, expansão de rede). **Não há integração automática**: nenhum código liga os dois; o encaixe seria importar o CSV do Finder como lista/contatos, mapeando `cnpj_basico`/`cnpj14` para a identidade `cnpj` e os campos de fonte/data para a procedência por campo. Também seria preciso preencher base legal e opt-out por contato, que o Finder não registra.
- **Zombee (`agents/zombee`):** o documento `agents/zombee/_fontes/contexto/sintetica-e-maquina-de-vendas.md` já registra a decisão de arquitetura: se o Zombee precisar de "quem abordar", **invoca o Finder, não constrói coleta**. Cita como saídas reais `test-run_1/03_enumeracao.csv`, `04_ficha/ficha_pj.csv`, `05_entidade/entidades.csv`, `05_socios/socios.csv`, `06_contato/fila_completa.csv`. Os blocos de enriquecimento catalogados no Sim Studio (Hunter, Leadmagic, Findymail, Enrich, Instantly) são alternativas/complementos pagos à etapa 6 manual; ainda não houve teste conjunto. Zombee atende (conversa/venda) e o Finder abastece (lista); o link prático é o campo `playbook`/lista de entrada do agente.
- **Prompt-Lens:** só compartilha ferramenta (`ig-extract`) e o padrão de branches/test-runs; vários arquivos do Prompt-Lens citam o Finder como exemplo de método.
- **Planilhas Google:** a entrega do test-run_2 espelha-se numa planilha Google Sheets (aba "Empresas", IDs `P2-xxxxx`) citada em `test-runs\test-run_2_predios\DADOS_PARA_AGENTES\README.md`.
- **Arquivos soltos fora do repositório (C:\dev):**
  - `union_merge.py`: utilitário descartável de merge, **não é do Finder**. Resolve conflitos de merge em arquivos `.md` concatenando os dois lados (recusa arquivo não-MD) e grava um log em `C:\dev\VELUNA-wt-main\_merge_log_tmp.txt` (hoje inexistente). Foi usado no merge geral de 13/10 das branches do monorepo.
  - `socio_redo_input.json`: lista JSON de 122 empresas do lote 1 do test-run_1 (ordens 1 a 122; BH 91, Nova Lima 31; 121 `incompleto` e 1 `bloqueado`) com colunas de cadastro e contato, gerada em 2026-09-24 como insumo para refazer a coleta de contato de sócio. Não é referenciada em nenhum arquivo do repositório; contém dado de contato, não reproduzido aqui.

## Ativos reutilizáveis

- **Método e doutrina (21 módulos):** reaproveitáveis em qualquer projeto de aquisição de dados B2B ou OSINT comercial. `metodo/topicos/_licoes.md` é a leitura de cinco minutos.
- **Roteador de canais e mapa de ambiente:** `metodo/01_canais/_index.md` e `ambiente_de_execucao.md`.
- **Modelo de dados e esquema de lead:** `metodo/_esquemas/00_modelo_de_dados.md` e `metodo/05_entrega.md` (grupo Pessoas como coluna de primeira classe).
- **Scripts:** `filtro_endereco.py` (S01), `expansao_societaria.py` (S02, com testes), `resolver_entidades.py` (S03), `busca_recorte.py` (S04/SearXNG), `evidencia.py` (S05), `cria_vigias.py` (S06), `extrair_contatos_html.py`, `correlaciona_claims.py`, `avalia_fontes.py`. Nos test-runs há scripts de job úteis: `coleta_site.py`, `atribui_contato.py`, `consolida.py`, `cnpj_do_site.py`, `nome_para_cnpj.py`, `dossie_script.py`, `monta_planilha_parcial.py`.
- **Lote RFB local (`C:\dev\lote_rfb_2026-09`, 13 GB):**
  - 10 zips de Estabelecimentos (~5,4 GB), 10 de Empresas (~1,5 GB), 10 de Sócios (~0,7 GB), Simples, Cnaes, Municípios, Naturezas e Qualificações, todos da competência 2026-09 (publicada em 14/09/2026, baixada em 24-25/09/2026).
  - `raw_municipios.csv` (1,4 GB, ~7,69 milhões de linhas): estabelecimentos já filtrados para Belo Horizonte, Nova Lima e São Paulo.
  - `expansao_cache.sqlite` (4,3 GB): índice somente de sócios (tabela `socios`, **28.341.092 vínculos**; colunas raiz, tipo de sócio, nome, nome normalizado, documento mascarado, qualificação, data de entrada, arquivo e linha de origem; índices por raiz e por tipo+documento). Refeito pelo próprio script se perdido; fora do Git.
  - Logs: só `baixa_estab.log` (reexecução do download de 6 zips de Estabelecimentos, 2,2 GB o maior, ~11 min). Não há outros logs na pasta.
- **Listas já produzidas (versionadas no Git, dados de empresas):** enumeração do test-run_1 (299.663 estabelecimentos), ficha das 77.881 raízes candidatas, 182.893 vínculos de sócios, 81.367 conexões de escopo, 47.013 relações de co-localização; planilha de 3.287 empresas do test-run_2.
- **Pacote `DADOS_PARA_AGENTES`** (test-run_2): CSVs somente leitura para outros agentes trabalharem em paralelo (dados-base, dossiês, Meta Ads, achados do Gemini).
- **Histórico de homologação:** `_execucao/historico/` e as seções "Falhas conhecidas" das instruções; útil para não repetir caminhos mortos (4 rotas oficiais da Receita estavam mortas ou bloqueadas, só o WebDAV vive).

## Volumes obtidos (o que existe, por execução)

| Execução | Recorte | Volume | Observações |
|---|---|---|---|
| Operação Icon (2026-09-21/23) | Condomínio Icon, Nova Lima | 555 estabelecimentos, 550 raízes; **406 ativos** | só enumeração cadastral; sem contato, dono ou procedência (declarado no `relatorio.md`) |
| Moldura test-run_1 (2026-09-24) | BH, Nova Lima, SP | 45 logradouros candidatos, 90 edifícios candidatos, 32 fontes setoriais | universo C, via pesquisa externa |
| Enumeração test-run_1 | ~53 grafias de eixos em BH, Nova Lima e SP | **299.663** estabelecimentos, 290.602 raízes | universo A, completo dentro do lote e dos eixos |
| Ficha test-run_1 | após cortes (ativas, sem MEI/ME, sem condomínio) | **77.881** raízes: SP 67.992, BH 7.830, Nova Lima 2.059 | porte 05 (demais) 54.987, porte 03 (EPP) 22.894 |
| Etapa 6, lote 1 (200 empresas) | primeiras 200 da fila | 8 `verificado`, 191 `incompleto`, 1 `bloqueado`; 52 com telefone ou e-mail institucional | o QA apontou que 49 de 52 celulares de sócio tinham o dígito 9 acrescentado por regra e 41 de 46 e-mails de sócio eram o cadastral da Receita; o Must (celular e e-mail de sócio) praticamente não fechou |
| Etapa 6, expansão (ordens 201-340) | 140 empresas | 38 com contato institucional (27%) | acumulado **90 de meta 500**; 860 linhas da fila continuam `candidato` |
| Etapa 7 (expansão societária) | 200 âncoras | rodada 1 (CPF mascarado): **0** empresas novas; rodada 2 (documento mascarado + nome): **1.202** empresas novas em 173 âncoras, 3.991 arestas, 3.067 excedentes | nenhuma das 1.202 confirmada por fonte externa; todas saíram como confiança `strong` |
| Etapa 8 (pesquisa institucional) | 113 do lote 1 + 38 da expansão | 151 dossiês | todas as 38 da expansão ficaram `incompleto` |
| test-run_2, enumeração | 26 prédios | 5.581 estabelecimentos; **3.726 ativos**; 3.678 raízes ativas; **2.471 candidatas** após cortes | meta era 300 a 500; superada com folga |
| test-run_2, etapa 1 | lote + Maps + sites de prédio + deep research | **3.287 empresas** (sala comercial/serviço 2.739; varejo de shopping 539; indeterminado 9) | todas `candidato`; não é contagem de empresas distintas |
| test-run_2, dados-base | planilha de 3.287 | vazios honestos: CNPJ ~450-500, site ~2.150-2.180, Instagram ~2.600, sócio ~529 | atualizado em 13/10 |
| test-run_2, dossiês | 250 verificadas + 877 novas | 1.127 dossiês; Meta Ads nas 250: 55 com anúncio, 65 sem, 130 `not_found` | 2.945 empresas sem contato verificado não têm dossiê |
| Contato de sócios | 16 lotes de ~100 empresas | consolidado dos 15 primeiros: 1.500 empresas; 47 com celular, telefone ou e-mail de sócio; 705 com LinkedIn de sócio; 777 sem nenhum dado | taxa muito baixa para o Must de contato de sócio |
| Biblioteca de Anúncios da Meta | lotes de ~100 a 108 empresas (101, 108, P2) | vários lotes com contagens `tem_anuncios`/`sem_anuncios`/`resultados_de_terceiros` | consulta por palavra-chave, sem login; `not_found` é fraco; marca/rede não prova unidade do prédio |

Referência de taxa: completude do pacote mínimo era 44% reportada em 2025; 70-80% foi estimada como alcançável. No test-run_1 o número ficou muito abaixo por causa do Must extra (celular e e-mail de sócio).

## Para quais clientes, nichos e cidades as listas servem

- **Cliente principal:** a própria Sintetica, para prospectar quem compra marketing/criativos, agente conversacional e software com IA.
- **Faixa de tamanho:** empresas ativas, EPP/demais, não MEI, com sala em prédio corporativo; faixa de faturamento mensal estimada R$ 100 mil a R$ 1,5 milhão (proxy). A faixa acima de R$ 1 milhão é a candidata a software com IA (FP&A, dados preditivos).
- **Nichos:** serviços profissionais e empresas de escritório (advocacia, engenharia/construção, tecnologia, contabilidade, saúde, consultoria, holdings). Os 539 de varejo de shopping (BH Shopping, Belvedere Mall, Portal Nova Lima) foram mantidos por decisão do diretor, mas são rotulados `varejo_shopping` e têm aderência menor.
- **Geografia:** Belo Horizonte (Belvedere, Lourdes, Savassi, Sion, Santo Antônio, Pampulha), Nova Lima (Vila da Serra) e São Paulo (ficha de 67.992 raízes, mas sem coleta de contato até agora).
- **Reuso para outros clientes:** o método é neutro (nome de cliente e prédio só vivem em `operacoes/` e `test-runs/`). Uma lista por recorte para cliente da Sintetica (ex.: Zombee atendendo outra empresa) exigiria um novo `00_job.md`.

## Riscos, dívidas e pendências

### Qualidade e entrega
- **Nenhum `leads.csv` final entregue:** etapas 9 e 10 não fecharam; os produtos são planilhas parciais (`10_entrega_parcial/*.xlsx`, planilha do test-run_2).
- **Contato de sócio (Must do job) não fecha:** só 47 de 1.500 empresas têm celular/telefone/e-mail de sócio; o resto é LinkedIn ou nada. Rever se o Must deve existir ou se muda o canal (provedor pago, enriquecimento do Zombee).
- **Dado do Grok no lote 1 com falhas de proveniência:** 9 acrescentado por regra, e-mail cadastral rotulado como de sócio, 6 de 8 `verificado` sem o Must. A correção (rebaixar status, separar campos) aguarda ordem do diretor; o export original foi mantido inalterado.
- **Etapa 7:** confiança `strong` rotulada sem merecer (chave de 6 dígitos mascarados + nome); risco de homônimo não medido; a confirmação externa do vínculo não foi feita. O script segue o S02 §4.1, enquanto a decisão do diretor adotou o §5 como opção `--chave-pf documento_nome`; há incoerência não resolvida no documento do método.
- **Fila de contato:** 860 empresas da expansão ainda `candidato`; fila do test-run_2 com ~2.800 empresas sem site; holdings/SPE no topo da fila diluem o rendimento (a ordenação por capital e sala não separa patrimonial de operacional).
- **Rotas de descoberta limitadas:** Bing cai em desafio anti-robô depois de ~10 buscas; Google Notícias RSS dá 429 em série; DuckDuckGo e Brave bloqueiam robô; `gosom/google-maps-scraper` falhou. O método proíbe contornar CAPTCHA; a escala depende do diretor liberar o painel ou de outro canal.
- **Meta Ads Library:** pública só por palavra-chave; `not_found` não prova ausência; marca/rede não confirma a unidade do prédio.
- **Documentação defasada** (ver Status) e índices herdados com caminhos antigos; arquivo de meta-ads solto na raiz do monorepo (registrado em `multi_agent_continuity/05`, já commitado em 15/10).
- **Dependência de máquina local:** lote RFB (13 GB) e cache SQLite (4,3 GB) só existem em `C:\dev`; não estão no Git; o host da Receita não baixa de nuvem.
- **Competência do lote:** 2026-09 já tem mais de um mês; empresas abertas depois e mudanças de situação não aparecem. Reprocessar mensalmente tem custo de download e reindexação.

### LGPD e termos de uso dos canais
- **Dados pessoais no Git:** o repositório versiona nomes de sócios, CPF mascarado, celulares e e-mails (inclusive pessoais), LinkedIn e Instagram de sócios, e a ficha de ~78 mil empresas com e-mail cadastral. Confirmar que o repositório `gabrielsilva-sintetica/veluna` é **privado** e restringir acesso; a partir do momento em que a lista circular para clientes ou agentes externos, é compartilhamento de dado pessoal.
- **Base legal e finalidade:** o dado do CNPJ é aberto, mas dado pessoal público continua sob a LGPD (finalidade, adequação, transparência). O diretor registrou em 2026-09-25 a declaração de que o uso "é dado público, não é ilegal e não é contra a LGPD"; isso é posição dele, não parecer jurídico. Recomenda-se parecer/Relatório de Impacto e registro do legítimo interesse (teste de balanceamento), canal de opt-out e política de retenção. A Máquina de Vendas já exige `legal_basis`, procedência por campo e `opt_outs`; o Finder ainda não grava base legal nem opt-out por contato.
- **Contato pessoal de sócio:** regra 8 do CLAUDE.md libera e-mail pessoal e celular pessoal de sócio "de qualquer fonte aberta". Mais sensível que contato institucional; abordagem fria por WhatsApp/e-mail pessoal tem risco regulatório (LGPD, regras de marketing, bloqueio da plataforma). Dados de nascimento/idade de sócio foram tentados (Should).
- **Base vazada:** vedada pelo método. Os logs `bases_vazadas_suspeitas.md` (test-run_1 e test-run_2) registram links suspeitos sem abrir; é controle correto e deve ser mantido.
- **Termos de uso:**
  - Google Maps e buscas: a extração automatizada vai contra os termos; o uso foi pelo navegador embutido, em volume modesto. O uso de scraper externo (gosom) foi tentado e falhou.
  - LinkedIn: scraping contraria os termos; a rodada de 25/09 usou login com a conta do Gabriel (permitido pelo método, mas arrisca restrição da conta).
  - Instagram (`ig-extract`, gallery-dl): termos da Meta proíbem coleta automatizada; mitigação: modo só-metadado, nada de mídia, nada de URL assinada no repositório.
  - Biblioteca de Anúncios da Meta: leitura pública sem login, um termo por vez; a API oficial é o caminho sustentável.
  - Agregadores de CNPJ (Casa dos Dados, cnpj.biz, CNPJá, Econodata): termos próprios; o método os declara como agregadores e não como fonte primária.
  - Receita Federal: dados abertos (Lei 12.527/2011, Decreto 8.777/2016); ritmo de download moderado.
  - CAPTCHA/anti-robô: respeitado (não se contorna), o que limita a escala.
- **Cadência de contato:** nenhum envio de mensagem ocorre pelo Finder; qualquer disparo (Zombee, Instantly) precisa de camada própria de consentimento/opt-out e limitação de taxa.

### As 5 pendências mais importantes
1. Fechar etapas 9 e 10 do test-run_2 (e do test-run_1): `leads.csv`, `relatorio.md`, ledger de evidências e vigias.
2. Decidir o destino do Must de contato de sócio (celular e e-mail) e aplicar as correções de proveniência do lote 1 do Grok.
3. Confirmar por fonte externa os vínculos das 1.202 empresas da expansão e rodar a etapa 6 nelas; corrigir o rótulo `strong`.
4. Retomar a descoberta de site/contato das ~2.800 empresas do test-run_2 e consolidar a 2ª rodada do Gemini.
5. Formalizar LGPD (base legal, privacidade do repositório, opt-out) e definir o contrato de importação dos leads para a Máquina de Vendas e para o Zombee.

## Onde ler mais

- `C:\dev\VELUNA-wt-main\agents\finder\README.md` e `CLAUDE.md`: visão e regras inegociáveis.
- `C:\dev\VELUNA-wt-main\agents\finder\metodo\00_fundamentos.md` e `metodo\01_canais\_index.md`: lead válido e roteador de canais.
- `C:\dev\VELUNA-wt-main\agents\finder\metodo\01_canais\ambiente_de_execucao.md`: onde cada etapa roda e blocos de PARADA.
- `C:\dev\VELUNA-wt-main\agents\finder\metodo\topicos\_index.md` e `_licoes.md`: mapa dos 21 módulos e as dez regras.
- `C:\dev\VELUNA-wt-main\agents\finder\metodo\05_entrega.md` e `metodo\_esquemas\00_modelo_de_dados.md`: esquema do lead e chaves.
- `C:\dev\VELUNA-wt-main\agents\finder\metodo\homologacao\rfb_lote_cadastral\fonte_cadastral.md`: como a fonte da Receita foi validada.
- `C:\dev\VELUNA-wt-main\agents\finder\metodo\topicos\14_Pivoting\scripts\expansao_societaria.py`: motor da etapa 7.
- `C:\dev\VELUNA-wt-main\agents\finder\operacoes\README.md` e `operacoes\2026-09-21__icon_nova_lima\relatorio.md`: formato de operação e primeiro job real.
- `C:\dev\VELUNA-wt-main\agents\finder\test-runs\README.md` e `test-run_1\HOMOLOGACAO.md`: como se conduz um teste e o que quebrou (a seção "Erro do método x limite do agente" é a mais valiosa).
- `C:\dev\VELUNA-wt-main\agents\finder\test-runs\test-run_1\07_expansao\DECISAO_diretor_chave_pivo.md` e `ACHADO_pivo_por_cpf_mascarado.md`: decisão sobre o pivô societário.
- `C:\dev\VELUNA-wt-main\agents\finder\test-runs\test-run_1\09_qa\QA_lote1.md`: auditoria de proveniência do lote 1.
- `C:\dev\VELUNA-wt-main\agents\finder\test-runs\test-run_2_predios\HOMOLOGACAO.md`, `cobertura_predios.md` e `DADOS_PARA_AGENTES\README.md`: resultado dos 26 prédios.
- `C:\dev\VELUNA-wt-main\agents\finder\_execucao\METODO_EXECUCAO.md` e `_execucao\historico\README.md`: runbook e registro das branches.
- `C:\dev\VELUNA-wt-main\agents\finder\_acervo\CONTEXTO_HISTORICO.md`: de onde o método veio (v0.1 a v0.5, relatório de erros de 2025).
- `C:\dev\VELUNA\multi_agent_continuity\04_FINDER.md` e `05_ESTADO_EM_15-10-2026.md`: regras, métodos que funcionaram e estado de 15/10.
- `C:\dev\VELUNA-wt-main\agents\zombee\_fontes\contexto\sintetica-e-maquina-de-vendas.md`: onde o Zombee decide usar o Finder.
- `C:\dev\Maquina_de_Vendas\docs\MAQUINA_DE_VENDAS_POC.md`: modelo de dados de destino (listas, procedência, opt-out).
- Insumos locais: `C:\dev\lote_rfb_2026-09\` (lote da Receita e `expansao_cache.sqlite`), `C:\dev\ferramentas_externas\` (gosom, sem resultado), `C:\dev\socio_redo_input.json`, `C:\dev\union_merge.py`.
