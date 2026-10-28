# Veluna / Prompt-Lens (agente do monorepo Veluna)

> Subagente da stack Veluna que traduz ideia criativa ou mídia de referência em peça executável (prompt + JSON + ordem de produção), hoje na versão 4.0 em treino por lotes; o 5.0 (programa publicado + backend tipo Sim Studio) é plano.

Levantamento de 2026-10-20, somente leitura. Fontes: `main` em `C:\dev\VELUNA-wt-main` (9783fddd, 19/10/2026), checkout `prompt-lens/lote2-branchA` em `C:\dev\VELUNA`, worktree `prompt-lens/fluxo-sim-studio` em `C:\dev\VELUNA-wt-fluxo-pl`, e o compêndio `C:\dev\VELUNA\multi_agent_continuity\`. Repositório: `gabrielsilva-sintetica/veluna` (GitHub privado).

## Resumo

- **O que é:** um dos três agentes de `agents/` do monorepo Veluna (os outros: `veluna` = superagente de copy/funil/benchmarking; `finder` = leads B2B; mais `zombee` = agentes conversacionais). O Prompt-Lens não decide o que dizer; recebe o briefing da Veluna e sabe "como pedir ao gerador".
- **Como existe hoje:** não é software, é **pasta + processo + agente** (`agents/prompt-lens/TREINO_PL4.0/`). Duas árvores de conhecimento (Applications e Parameters) preenchidas por treino retroativo em cima de mídia real (Instagram e Threads).
- **Tamanho (main, 19/10):** 1.476 folhas `.md` nas duas árvores (964 em Applications, 512 em Parameters; 12,3 MB), 283 logs visuais, 160 educativos, 61 conclusivos, 179 arquivos em `useful_Veluna/`, 70 scripts em `tools/ig-extract/`; 1.758 commits no repo, 2.986 arquivos versionados só em `agents/prompt-lens`.
- **Marco recente:** em 15–18/10/2026 todas as branches de treino (L8_RESTANTE a L16G, mais as linhagens A e B antigas) foram mescladas na `main`; árvore reorganizada por classe em 18/10; conferência de integridade em 19/10 (0 referências quebradas).
- **Plano:** Prompt-Lens 4.5 (fábrica de `SKILL.md`) e 5.0 (programa publicado na Vercel + backend em fluxo tipo Sim Studio + repo/bucket), "parte oficial da Veluna v1.0". Nada disso existe ainda (`platform/` no README é "futuro", sem pasta).

## Status

Legenda: FEITO / EM ANDAMENTO / PLANO.

**FEITO**
- Método 3.0 (parágrafo + JSON + avoid) importado como base; estrutura 4.0 criada em 20/09/2026 (commit inicial) e ciclos C1–C10 iniciais.
- Linhagens antigas de branches A1–A6, B1–B21, M01–M14, R1–R9 (set/2026) mescladas; registro em `_treino/historico/` e `_treino/registros_de_merge/`.
- Lotes 2 a 16G executados (links de benchmarking do diretor): ver tabela em "Como funciona". Commits dos lotes L8–L16: 13 a 18/10/2026 (pico de 855 commits em 15/10 e 491 em 16/10).
- Todas as branches de treino L8_RESTANTE, L9, L10, L10G, L11, L12, L13, L13G, L14, L15 (parada), L16, L16G mescladas e na `main` em 15–18/10; `main` enviada ao GitHub em 19/10 (`8e9d604c`) com a palavra do Gabriel; passada única da Tipologia (V1–V43, S1–S16, T1–T3).
- Mapa de entrada `00_bases/Do_pedido_a_entrega.md` (E0–E11) testado em 18/10 sem geração.
- Test-Run_1 (3 gerações de imagem) e Test-Run_2 (5 geradores de vídeo), 24–25/09: geraram de fato e alimentaram `Geradores.md`.
- Toolkit `tools/ig-extract/` (70 arquivos), `tools/colab/` (VM do Colab comandada do Windows via WSL) e `tools/cloud_linux/` (computador Linux na nuvem para os agentes Grok).

**EM ANDAMENTO (20/10/2026, nada commitado)**
- **Test-Run_3** (20/10): duas peças, `ugc` (T3U) e `animacao` (T3A), recriando a *forma* de referências com outro tema (Real Olímpico, do cliente Áurea Custódia), tudo no Grok, até 5 referências por geração, 30 s. Pasta `agents/prompt-lens/test-runs/Test-Run_3/` está **não rastreada** na worktree da main. Estado: prompts entregues, **nada gerado** ("o diretor gera"); para a peça UGC, 5 prompts de imagem + 1 de vídeo com legenda e narração.
- **Fluxo Sim Studio** (20/10, branch `prompt-lens/fluxo-sim-studio`): ver seção própria abaixo. Fase 1 (leitura + relatório) feita; Fase 2 (toolkit) não criada; aguarda OK do Gabriel.
- Checkout compartilhado `C:\dev\VELUNA` segue na `prompt-lens/lote2-branchA` com sobras sem commit (ver riscos).

**PLANO**
- 4.x: folhas mais fundas; critério de promoção 4.0 → 4.1 "definido depois de teste", nunca no meio de lote (ainda não fechado).
- 4.5: "fábrica" que lê as duas árvores e emite `SKILL.md` + JSON da configuração pedida.
- 5.0: programa publicado + backend + repositório próprio.
- Geração sistemática nos geradores como prova de recriação: **suspensa desde 05/10/2026** por pedido do Gabriel ("só prompt"); Test-Run_3 é a primeira retomada, ainda sem saída gerada.

## Negócio e pessoas

- **Dono/diretor:** Gabriel (gabriel@hermesia.ia.br), chamado de "diretor" nos documentos. Decide merges, pastas, regras ("folha nova sempre, mesmo com n = 1", 15/10) e libera push. Não digita comandos: o agente executa e relata.
- **Executores:** agentes Claude em chats-branch (um chat por lote); em 3 branches o executor é o agente **Grok** (computador Linux na nuvem). Leitor B (revisor) em worktree próprio.
- **Papel no negócio:** é a "mão" de produção de mídia da Veluna (MVD = minimal viable distribution; "agent as a service"; tudo que se aprende precisa virar skill reutilizável). Alimenta o ecossistema de agentes da Sintetica; hoje o uso comercial direto visível é o Test-Run_3 para o cliente Áurea Custódia (a conferir: não há contrato/escopo nos arquivos lidos).
- Regras de conteúdo duras: zero dado de cliente no núcleo (tudo em `[SLOT]`); handle de conta só em `PESQUISA_*`; qualquer pessoa descrita é adulta (25+ no README, "adulta declarada" no CLAUDE.md); presença de menor no material de terceiro não é problema, sexualização é (analisa técnica, não copia a idade para o núcleo).
- Contas estudadas: sempre por código (W/X/N/Y/R/M/Q/P + número), nunca por handle fora dos arquivos privados.

## Stack e infraestrutura

- **Conteúdo:** Markdown em português; prompts em inglês; nomes ASCII sem acento. Verificadores em Python (`_treino/verificacao/verificar_arvore.py`, `links_estritos.py`).
- **Extração e medida (toolkit `tools/ig-extract/`):** yt-dlp, ffmpeg/ffprobe (usado em 243 pontos), Playwright (rota B por navegador), `ig-igexport.js`, numpy/librosa, **faster-whisper** (transcrição), **Florence-2** (descrição de quadros, "índice, nunca prova"). Instrumentos: probe, cortes, movimento, pele, áudio/LUFS, batida, ritmo, texto na tela, etc.
- **VMs:** Google Colab via `google-colab-cli` dentro do WSL Ubuntu no Windows (uma VM por branch; limite prático ≈ 5 sessões; T4 frequentemente recusada, então CPU). Operador: `tools/colab/colab-vm.sh`. Regra: VM nunca é desligada em parada (`07_VM_NUNCA_DESLIGAR_EM_PARADA.md`), só com a fila acabada ou ordem do Gabriel.
- **Computador Linux na nuvem ("Grok Bot")** para L10G/L13G/L16G (`tools/cloud_linux/`): o próprio computador baixa, mede e transcreve; commit em `grok/*`.
- **Geradores de mídia citados nos arquivos** (`Geradores.md`, Test-Runs): Higgsfield (GPT Image 2.5 "Sunburst" e Soul), ChatGPT/GPT Image, Midjourney (MJ5 nas análises), **Seedance 2.5**, **Wan 2.1** (+ upscaler ByteDance), **Grok Imagine / Modo Agente**, **Google Omni 1.1**, **Minimax H3 Max**. O conector Higgsfield do ambiente está pendente de autorização. Test-Run_3 usa só Grok.
- **IA como executor:** Claude Code (agentes Claude Sonnet/Opus, sessões por branch), Grok (nuvem).
- **Git/GitHub:** monorepo, GitHub privado; `gh` autenticado no WSL; o Git do Windows **não tem credencial** do repo privado (fetch falhou em 20/10, tratado pelo `gh`).
- **Sim Studio:** plataforma de fluxos de agentes (código aberto `simstudioai/sim`), usada pelo Zombee; ligação com o Prompt-Lens só no plano 5.0 e no teste de 20/10.

## Estrutura do repositório

Monorepo `veluna` (main):

```
agents/veluna/        superagente (TREINO_V1.0)
agents/finder/        leads B2B
agents/zombee/        agentes conversacionais / Sim Studio
agents/prompt-lens/   README.md, CLAUDE.md, TREINO_PL4.0/, test-runs/
tools/                ig-extract/ (70 arq.), colab/, cloud_linux/, MELHORES_PRATICAS_TERMINAL.md
useful_Veluna/        achados de copy/hook do treino (treino da Veluna, não do Lens)
platform/             NÃO EXISTE (futuro, "entra com o Prompt-Lens 5.0")
```

`agents/prompt-lens/TREINO_PL4.0/`:
- `PL_4.0_Applications/` (para que serve a peça + fluxo): `00_bases/` (CONTEXTO_STACK_E_ARVORES, Gen_Method_4.0, Production_Map, Tipologia_de_conteudo, Do_pedido_a_entrega, Geradores, Negativo, Checklist_de_revisao, Diagnostico_de_falha, `localizacao/` = "como achar/reconhecer"), `01_fluxos/`, `02_still/` e `03_video/` (pastas por classe da Tipologia; `estilos/`, `receitas/`, `geradores/`), `04_adulto/` (só `_index.md`), `05_design/`.
- `PL_4.0_Parameters/` (como o pixel se comporta): `00_lexico/` (luz, óptica, pele, anatomia, movimento, texto_na_tela, áudio…), `01_dispositivos/`, `02_familias/`, `03_contextos/`, `_por_efeito.md`, `_indices/efeitos.json`.
- `Recomendacoes_Aplicaveis/` (síntese de fontes externas), `_treino/` (processo, fila, `logs/{visual,educativo,conclusivos}`, `historico/<branch>/`, `registros_de_merge/`, `leituras_de_ciclo/`, `links_recebidos/`, `verificacao/`).
- `test-runs/`: Test-Run_1/2/3, `Lote2…Lote16G`, `TESTE_RECRIACAO_*`, `PESQUISA_cherdleys`, `Teste_mapa_de_entrada_18-10-2026`. Log (`EXECUCAO_*`, `PESQUISA_*`) entra no Git; `media/` fica fora.

**Comparação das três cópias (verificada com git em 20/10):**

| Cópia | Caminho | HEAD | Relação com a main |
|---|---|---|---|
| main | `C:\dev\VELUNA-wt-main` | 9783fddd (19/10) | referência; limpa, exceto `test-runs/Test-Run_3/` não rastreado |
| lote2-branchA | `C:\dev\VELUNA` | 72bb1345 (16/10 20:03, "L10: onde_parou final") | **0 commits à frente, 398 atrás** da main: tudo que a branch fez já está na main. Layout **antigo** (ainda tem `_treino/branches/L8…L16G`, que na main viraram `historico/`). Sobras sem commit: 3 arquivos pequenos da L10/L13 (5 linhas), 1 staged (`tools/cloud_linux/setup_nuvem.sh`), `.agents/`, `N17a11`, `X1a08`, `meta-ads-library_P2…`, `multi_agent_continuity/` |
| fluxo-sim-studio | `C:\dev\VELUNA-wt-fluxo-pl` | 9783fddd (= main) | **0 commits próprios**. Só tem 1 arquivo modificado (`test-runs/README.md`, +1 linha) e a pasta não rastreada `test-runs/Fluxo_Sim_Studio/EXECUCAO_Fluxo_Sim_Studio.md` (20/10). Rastreia `origin/main` |

Observação: `prompt-lens/lote2-branchA` **não é um lote**; é o nome histórico da branch git única onde todas as sessões L8–L16 comitaram (checkout compartilhado). O nome vem do Lote 2 · branch A (set/2026).

## Como funciona (glossário)

**Método v4.0 (TREINO_PL4.0)** — "Um prompt genérico produz resultado genérico; o que separa peça convincente é o detalhe verificável" (luz nomeada, falha natural de captura, distorção real da lente, poro real). Comando verificável, não adjetivo ("luz de janela lateral, 4200K, sombra sob o maxilar", nunca "luz bonita").

**As duas árvores**
- **PL_4.0_Applications** = para que serve a peça + qual fluxo seguir (classe da peça, receita, ordem de execução, entrega).
- **PL_4.0_Parameters** = como o pixel se comporta. Três/quatro eixos com herança em um sentido só: `00_lexico` (fenômeno) → `01_dispositivos` (o que o hardware muda) → `02_familias` (tipo de registro) → `03_contextos` (lugar/hora, sobretudo luz).
- Um job lê só 2–3 folhas: a da classe em Applications, que aponta a folha de parâmetro. Cada folha tem cabeçalho (`herda de`, `sobrescreve`, `usado por`, `log origem`, `STATUS: n = contas`) e precisa servir a gerar uma skill: quando usar/não usar, inputs, parágrafo-padrão neutro com `[SLOT]`, JSON preenchido (nunca `null`), avoid, "como achar", vira skill quando.

**Ciclo / "ciclos de 10"** (forma original, set/2026): analisar 10 peças → um log por item (conclusões gerais e específicas + JSON) → parar e ler os 10 logs → log conclusivo → editar método e folhas → repetir. Os ciclos C1–C10 e as sub-branches A/B/M/R seguiam isso (conclusivos `Log_Conclusivo_A1_ciclo1…`).

**Ciclo de UM item** (regra de 05/10/2026, vigente nos lotes): extrair → medir com todos os instrumentos → ver → escrever nota (com "Minúcia") → enriquecer o método na mesma volta (acréscimo numerado, folha nova, "como achar", roteiro de execução, correlações, tipologia) → apagar a mídia → próximo. Janela de 2 itens.

**Lote (L8–L16)** — lista de links que o Gabriel manda; cada lote vira uma "branch" (chat + pasta `_treino/branches/L<nn>/` + VM). Profundidade: L8–L15 = post do link + 20 posts da conta; L16 = link + 5 posts. Lives (> 300 s) são ignoradas. Itens: `W1…` (Instagram, L16), `X` (L13), `Y` (L14), `N` (L10), `P` (L11), `Q` (L12), `M` (L9), `R` (L15); `a01…` = posts da conta; `WT` = Threads.

| Lote | Escopo (README de test-runs) | Obs |
|---|---|---|
| 2–7 | 12 / 24 / 66 / 74 / 185 peças (2, 4, 5, 6, 7) | início, primeira fase por lote; Lote 7 com teste de recriação por formato (9 formatos) |
| 8 e 8_RESTANTE | 34 links (20 Instagram, 14 Threads) | |
| 9 | 18 links (contas M1–M18) | |
| 10 / 10G | 45 links do Threads (N1–N36 / N37–N45) | G = Grok |
| 11 | 19 links do Threads (P) | |
| 12 | 23 links do Instagram (Q) | |
| 13 / 13G | 48 links do Instagram (X1–X29 / X30–X48) | |
| 14 | 48 reels (Y) | |
| 15 | 21 links (R) | mesclada **parada** em 16/10 por ordem do Gabriel (fila de 203 não feita) |
| 16 / 16G | 61 entradas (W1–W50, WT1–WT11) / G ficou com W29–W50 | |

Total de links/entradas L8–L16: ≈ 317 (somando os escopos acima).

**Double Agent MD (canal A/B)** — desde 12–13/10/2026: um arquivo por branch, `[Branch L<nn>] Double Agent MD - Read and Check.md`. **A** = executor, registra entradas `A-0NN` por grupo fechado. **B** = leitor, começa 10 min depois e roda ciclos de 10–15 min conferindo caminhos, comparando com a main, mantendo tabelas B1–B7 (inventário, comparação, plano de merge, conexões, pastas sugeridas, riscos, perguntas para Gabriel). Escrita anti-conflito (append-only, âncoras). B trabalha em worktree próprio e empurra só o MD para **`double-agent/l<nn>`**.

**Branches `double-agent/*`** (9, todas no remoto): `l8, l10, l10g, l11, l13, l13g, l14, l16, l16g`. Última atividade 15/10. Cada uma só difere pelo MD do canal; no merge final a Zona B entrou com `git merge origin/double-agent/l<nn>`. Os registros dos B estão em `_treino/historico/<branch>/agente_B/`.

**Branches `grok/*`** (3: `grok/l10g`, `grok/l13g`, `grok/l16g`): o 2.º tipo de treino (15/10). O executor é o agente Grok num computador Linux na nuvem (sem Colab, sem WSL, sem login de navegador), clone em `/content/veluna`. Divisão de contas com a branch irmã (L10G pega N37–N45, L13G pega X30–X48, L16G pega W29–W50). Commit/push só em `grok/*`. `grok/l16g` ainda tem 3 commits que a main não tem por hash (preparação de merge); o fechamento diz que foram absorvidos por outra via (a conferir).

**Merge** — agente separado, worktree própria (`C:\dev\VELUNA-merge`, removida depois), 14 passos por branch, um commit por branch, scripts em `_treino/verificacao/scratch/merge_15-10/`. Regras: acréscimo = seção datada no fim da folha-alvo com contagens em **delta**; duplicata de conceito = mãe + filhas; "folha nova sempre, mesmo n = 1"; n > 1 decide pasta/subpasta/mãe; `00_bases/localizacao/` é casa única do "como achar".

**Tipologia** — tabela de classes de peça (V1–V43 vídeo, S1–S16 still, T1–T3), cada uma com pasta em `02_still/` ou `03_video/estilos/`; renumerada na passada única de 16–18/10.

**RETOMADA** — seção no topo de cada `EXECUCAO_L<nn>.md`, regravada a cada item, para trocar de agente sem perder nada.

**Teste de recriação** — a régua é a mídia, não o log. Desde 05/10: só prompt, sem gerar. "n = 0 gerações" declarado em `Do_pedido_a_entrega.md` §5.

### Plano do Prompt-Lens 5.0

Do `CONTEXTO_STACK_E_ARVORES.md` e do README:
- **5.0** = "Programa publicado (Vercel) + backend (fluxo tipo Sim Studio) + repo/bucket"; "parte oficial da Veluna v1.0". Hoje a árvore vive no Drive/GitHub (arquivo antigo cita Drive; agora é Git). O formato da folha "não muda por causa do storage".
- **4.5** (antes do 5.0) = fábrica: lê as duas árvores e emite `SKILL.md` + JSON.
- Fronteira declarada: "fluxo de peça web / scroll" é do 5.0, não do 4.0.
- A pasta `platform/` (app, backend, deploy) "entra com o 5.0". Não existe ainda.

### Relação com `platform` e Sim Studio

- **Veluna-Plataforma** (repo separado `C:\dev\Veluna-Plataforma`, Next.js + Supabase, produção `veluna-plataforma.vercel.app`, time Vercel "Sintetica Solutions"): `/chat` conversa com o **fluxo principal da Veluna publicado no Sim Studio** e `/admin` guarda conexão com o Sim. É a plataforma da **Veluna (superagente)**, não do Prompt-Lens; não encontrei menção a Prompt-Lens nos arquivos dela.
- **Fluxo Sim Studio** (branch `prompt-lens/fluxo-sim-studio`, 20/10): é o primeiro passo concreto para o backend do 5.0. Objetivo: montar um **fluxo de teste com vários agentes de função especializada** no Sim Studio que usam os arquivos do repositório privado no GitHub como referência, reaproveitando o conhecimento do Zombee sobre o Sim. O que a corrida fez (só leitura, **nada executado no Sim, sem chave de API**):
  - mediu a árvore (1.476 `.md`, 12,3 MB, mediana 4,7 KB/folha, maior folha 262 KB, nenhuma passa de 1 MB, ≈ 3,7 milhões de tokens; não cabe nem em janela de 1 milhão);
  - mapeou como o bloco `github_v2` do Sim lê arquivo/árvore (limite 1 MB por arquivo), a existência de um **conector Knowledge para GitHub** (OAuth/PAT, filtro por pasta/extensão) e janelas de contexto/anexos por provedor (vídeo só Gemini/Bedrock; bloco Vision limita saída a ~1.000 tokens; STT extrai áudio de vídeo);
  - lembrou o antecedente do DOIZ-SDR v2 (Agents sem tools; leitura de documentos por bloco determinístico antes);
  - registrou o caminho de entrada de um pedido (≈ 97 KB ≈ 30 mil tokens) e defeitos de documentação no Zombee e no método (ver riscos);
  - **plano não executado**: Fase 2 (toolkit: mapa do método para agentes, doc de leitura do repo privado por `github_v2` e API REST, manifesto da árvore, scripts de teste, skill) aguarda OK do Gabriel.
- **Zombee** (`agents/zombee/`, método de agentes conversacionais no Sim Studio, catálogo de 364 blocos e skills `simstudio-*`) é a fonte de conhecimento do Sim usada aqui; DOIZ-SDR e DOIZ-Treinamento são casos nomeados dele.

## Conexões com outros projetos da Sintetica

- **Veluna (superagente) / `agents/veluna`**: invoca o Prompt-Lens com briefing; recebe de volta `useful_Veluna/` (hooks/copy achados no treino).
- **Veluna-Plataforma** (`C:\dev\Veluna-Plataforma`): futura casa do 5.0; hoje só roda o chat do fluxo da Veluna no Sim Studio.
- **Zombee / Zombee-Plataforma / Zombee Agents** (`C:\dev\Zombee*`): fornecem o conhecimento e o padrão de deploy (Vercel + Git Integration) para o backend em Sim Studio.
- **Finder** (`agents/finder`): irmão no monorepo; compartilha o regime de worktrees e de commits por caminhos.
- **AureaCustodiaMVP** (`C:\dev\AureaCustodiaMVP`): cliente do Test-Run_3 (Real Olímpico / Áurea Custódia); o Prompt-Lens leu CLAUDE.md, README, landing e marca para recriar a forma de duas referências.
- **DOIZ-SDR / DOIZ-Treinamento** (casos do Zombee): antecedente citado no fluxo Sim Studio.
- **Máquina de vendas / IOCUS_Park / K2CON / sintetica_site**: sem ligação direta encontrada nos arquivos lidos.

## Ativos reutilizáveis

- **Árvore de conhecimento** (1.476 folhas) e o mapa de entrada `Do_pedido_a_entrega.md` + `Production_Map.md` §K (formato do pacote por tarefa: JOB · TAREFA · GERADOR · ANEXOS · PROMPT · CONSISTÊNCIA · NÃO FAZER).
- **`Geradores.md`**: comportamento medido de Higgsfield/GPT Image/Seedance/Wan/Grok/Omni/Minimax (regra: gerar planos individuais e montar na pós; proporção é parâmetro de ferramenta, não de prompt; `no speech, no voiceover, lips closed` em plano sem fala).
- **Toolkit `tools/ig-extract/`** (70 arquivos) para extração e medida de qualquer mídia, "reutilizável em qualquer projeto", mais `tools/colab/` (execução pesada em VM) e `MELHORES_PRATICAS_TERMINAL.md`.
- **`useful_Veluna/`** (179 arquivos): modelos de gancho, carrossel, copy de gatilho; insumo da Veluna.
- **Processos prontos para colar**: `multi_agent_continuity/00_LEIA_PRIMEIRO.md` §4 (prompts de abertura), regras de commit por caminhos, protocolo Double Agent, RETOMADA, verificadores de árvore.
- **`Familias_de_forma.md`, `Tipologia_de_conteudo.md`, `Matriz_de_correlacao_de_formatos.md`**: classificação de peças por classe.

## Riscos, dívidas e pendências

1. **Merge está na main local e no GitHub (19/10), mas decisões do Gabriel esperam**: sobras do checkout compartilhado `C:\dev\VELUNA` (ainda na `lote2-branchA`, layout velho, arquivos soltos `N17a11`, `X1a08`, `meta-ads-library_P2…`, `.agents/`), as `media/` de `test-runs/` (inclusive Test-Run_3 com 565 arquivos locais), e o que fazer com `multi_agent_continuity/` (fora do Git, só nesse checkout).
2. **Segurança:** o `CONCLUSIVO_L16G.md` §6 registra um token do GitHub **exposto** na máquina de nuvem dos agentes Grok (trocar o token). Não verifiquei se já foi trocado. Também 28 handles reais em arquivos vivos de lotes antigos (lista no `PESQUISA_lote7.md`) contra a regra "handle só em `PESQUISA_*`", limpeza dependia de autorização (não conferido se foi feita).
3. **Método nunca provado gerando:** n = 0 gerações para as receitas; muitas classes têm n = 1 conta (hipótese, não regra); retenção não é medida. Test-Run_3 é a primeira chance, mas a geração é do diretor e está pendente.
4. **Defeitos no próprio método apontados em 20/10 (fluxo Sim Studio), nada editado:** `Checklist_de_revisao.md` com título "§8 Áudio" colado no fim da linha anterior e dois §8 contraditórios; ≈ 20 folhas ainda com o prompt-padrão antigo acima do bloco CORREÇÃO (reproduz o defeito: −14 LUFS, camada de texto no prompt de geração); decisão de 19/10 já alterou o prompt-padrão de 20 folhas, conferir o que sobrou.
5. **Fluxo Sim Studio:** sem chave de API do Sim, sem execução; incerteza `<b.content>` × `<b.data.content>` do bloco GitHub só se fecha rodando; 12,3 MB não cabem em contexto, então o fluxo precisa ler por folha/índice; o Git do Windows não alcança o repo privado (depende do `gh` no WSL); Fase 2 aguarda OK. Divergências de documentação no Zombee (`GUIA_DO_PROJETO.md` §8, `blocos/github_v2.md` × manual, `tagFilters`, modelo padrão do Agent).
6. **L15 parada** (fila de 203 não feita; R5, R11, R12, R19–R21 pendentes); L16G pacote do agente B não mesclado; X37, X45, X48 da L13G pendentes; H4a05/a08/a09 (L8_RESTANTE) à luz da regra de 14/10.
7. **Dívida de toolkit:** defeitos medidos listados no executivo do merge (§5); `pacote_post_vm.py` precisava de correção para cards > 9; 10 receitas da L9 sem linha `etapas:`; auditoria de transferibilidade de folhas com nome de cenário.
8. **Dependência de infraestrutura frágil:** VMs Colab expiram (`Session not found`), T4 recusada, WSL via PowerShell 5.1 come aspas; tudo depende de commit/push por bloco. `tools/MELHORES_PRATICAS_TERMINAL.md` e `VM_COMO_USAR_NO_METODO.md` documentam os erros pagos.
9. **Escopo ambíguo do 5.0:** não há PLANO executivo do Prompt-Lens 5.0 versionado na main (o `agents/veluna/PLANOS/` citado pela Plataforma não existe nesta cópia da main); definição de "parte oficial da Veluna v1.0" está só em duas linhas do contexto/README.
10. **Higgsfield desconectado** (conector pede autenticação); geração em Higgsfield/Seedance/Wan/Omni/Minimax só foi feita nos Test-Runs 1 e 2.

## Onde ler mais

Raiz e agente (main):
- `C:\dev\VELUNA-wt-main\README.md` e `C:\dev\VELUNA-wt-main\CLAUDE.md` (regras do monorepo)
- `C:\dev\VELUNA-wt-main\agents\prompt-lens\README.md` e `...\CLAUDE.md`
- `C:\dev\VELUNA-wt-main\agents\prompt-lens\TREINO_PL4.0\PL_4.0_Applications\00_bases\CONTEXTO_STACK_E_ARVORES.md` (stack, versões 4.0 a 5.0)
- `...\00_bases\Do_pedido_a_entrega.md`, `Tipologia_de_conteudo.md`, `Production_Map.md`, `Gen_Method_4.0.md`, `Geradores.md`
- `...\TREINO_PL4.0\_treino\PROCESSO_TREINO_PL4.md`, `historico\README.md`, `registros_de_merge\EXECUCAO_MERGE_15-10.md`, `registros_de_merge\REORGANIZACAO_18-10-2026.md`, `registros_de_merge\CONFERENCIA_DA_ARVORE_19-10-2026.md`, `leituras_de_ciclo\ALERTAS.md`
- `C:\dev\VELUNA-wt-main\agents\prompt-lens\test-runs\README.md`
- `C:\dev\VELUNA-wt-main\agents\prompt-lens\test-runs\Test-Run_3\` (ugc e animacao; não rastreado)
- `C:\dev\VELUNA-wt-main\tools\colab\VM_COMO_USAR_NO_METODO.md`, `tools\cloud_linux\SETUP_COMPUTADOR_NA_NUVEM.md`, `tools\ig-extract\README.md`, `tools\MELHORES_PRATICAS_TERMINAL.md`

Compêndio de execução (fora do Git, checkout compartilhado):
- `C:\dev\VELUNA\multi_agent_continuity\00_LEIA_PRIMEIRO.md`, `02_PROMPT_LENS.md` (método vigente em 15/10: ciclo por item, VM, Double Agent, retomada), `05_ESTADO_EM_15-10-2026.md`, `07_VM_NUNCA_DESLIGAR_EM_PARADA.md`, `08_MERGE_DAS_BRANCHES_FINALIZADAS.md` (fechamento de 18/10)

Fluxo Sim Studio:
- `C:\dev\VELUNA-wt-fluxo-pl\agents\prompt-lens\test-runs\Fluxo_Sim_Studio\EXECUCAO_Fluxo_Sim_Studio.md`
- Plataforma: `C:\dev\Veluna-Plataforma\README.md`; Zombee: `C:\dev\VELUNA-wt-main\agents\zombee\README.md`
