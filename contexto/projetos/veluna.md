# VELUNA (monorepo núcleo)

> Monorepo `gabrielsilva-sintetica/veluna` (privado): o superagente Veluna (copy, funil, benchmarking), os subagentes que ele comanda (Prompt-Lens, Finder, Zombee), o toolkit compartilhado (`tools/`) e a caixa de entrada `useful_Veluna/`. Levantado em 2026-10-20, somente leitura.

## Resumo

- **Veluna** = superagente de marketing: decide *o que dizer, para quem, quando e por quê* (copy, hooks, oferta, persona, dor, funil, estratégia, benchmarking). **Não gera peça**: escreve o briefing e invoca o subagente certo.
- Desenho "agent as a service". O objetivo de produto declarado no README é **MVD (minimal viable distribution)**, não MVP isolado: tudo que um agente aprende deve virar skill reutilizável.
- O repositório é um **monorepo de 4 agentes + toolkit**:
  - `agents/veluna` (copy/estratégia; ~220 arquivos MD, treino V1.0);
  - `agents/prompt-lens` (método de produção de mídia; é de longe o maior: só as duas árvores têm ~1.476 MD, 12,3 MB);
  - `agents/finder` (aquisição de leads B2B);
  - `agents/zombee` (agentes conversacionais no Sim Studio).
- `tools/` serve a todos: `ig-extract` (extração e medição de mídia pública), `colab` (VM do Google Colab comandada pelo WSL), `cloud_linux` (computador Linux na nuvem usado pelo "Grok Bot").
- `useful_Veluna/` (raiz) recebe, do treino do Prompt-Lens, tudo que é "o que dizer" (hook, copy, oferta, algoritmo): 178 logs.
- Em volume de commits, o repositório é praticamente o treino do Prompt-Lens: 1.758 commits na `main`, 1.346 deles entre 15 e 16/10/2026 (merges de branches).
- O repo também guarda, **fora do Git**, o compêndio de continuidade multiagente (`multi_agent_continuity/`), que é a melhor fonte de regras operacionais e de preferências do Gabriel.

## Status

Datas conferidas com `git log` em 2026-10-20.

| Peça | Estado | Evidência |
|---|---|---|
| Monorepo (`main`) | **FEITO/atual**: ponta `9783fddd` (19/10/2026), igual a `origin/main`; 1.758 commits desde 20/09/2026 | `git log main` |
| `agents/veluna` v1.0 | **FEITO em 90%**, **parado desde 27/09/2026** (um único commit, `8e384995`, "treino V1.0 completo em 90%") | `git log -- agents/veluna` |
| Veluna: ciclo de manutenção (benchmarking semanal, promoção mensal, "por cliente") | **PLANO**: descrito em `PROCESSO_TREINO_V1.md` §4, sem evidência de execução | idem |
| Veluna: "treino por empresa" (próximo passo declarado no README) | **PLANO** | README do agente |
| `MAPA_useful_Veluna.md` | **DESATUALIZADO**: mapeia 45 logs (27/09); a pasta tem hoje 178 | comparação |
| `useful_Veluna/` | **EM ANDAMENTO**: 1º arquivo em 20/09, último commit 19/10/2026 (ajuste de tabelas); logs do Lote 8 ao 15 chegaram até 13/10 | `git log -- useful_Veluna` |
| Prompt-Lens 4.0 | **FEITO (treino L8–L16G encerrado e mesclado na `main` em 15–18/10)**; falta decisão do Gabriel sobre sobras (ver Riscos) | `multi_agent_continuity/08` |
| Finder | método pronto; `test-run_2_predios` mesclado em 13/10; frentes abertas (ver Conexões) | `05_ESTADO` |
| Zombee | método + 9 skills + catálogo Sim Studio commitados em 15/10; DOIZ-SDR **aguarda import no Sim** | `05_ESTADO` |
| `platform/` | **PLANO que virou outro repo**: a pasta nunca foi criada; a aplicação vive em `C:\dev\Veluna-Plataforma` | README × disco |
| Fluxo Sim Studio (worktree `VELUNA-wt-fluxo-pl`) | **EM ANDAMENTO hoje (20/10/2026)**: toolkit para montar o fluxo principal do Prompt-Lens no Sim Studio; só arquivo de execução, sem commit | `EXECUCAO_Fluxo_Sim_Studio.md` |

**Checkouts e branches (estado em 20/10/2026)**

| Caminho | Branch | Situação |
|---|---|---|
| `C:\dev\VELUNA-wt-main` | `main` | limpo, exceto `agents/prompt-lens/test-runs/Test-Run_3/` (não versionado) |
| `C:\dev\VELUNA` | `prompt-lens/lote2-branchA` (HEAD `72bb1345`, 16/10) | **checkout compartilhado** das sessões do treino. Está 0 commit à frente da `main` (tudo já mesclado) mas **398 atrás**. Tem 13 itens sujos: edições da L10 e índices da L12 sem commit; `.agents/`, `N17a11`, `X1a08`, `meta-ads-library_P2-…md`, `multi_agent_continuity/` fora do Git |
| `C:\dev\VELUNA-wt-fluxo-pl` | `prompt-lens/fluxo-sim-studio` (`9783fddd`, = `main`) | worktree criada em 20/10 a partir de `origin/main`; só tem `Fluxo_Sim_Studio/EXECUCAO_...md` (não versionado) e um README alterado |

**Mapa das branches** (`git branch -a`)

- `main` / `origin/main`: tronco; recebe merges só com a palavra do Gabriel.
- `prompt-lens/lote2-branchA`: branch **de trabalho compartilhada** do treino em VM (L10–L16). Cada branch de treino empurra essa branch inteira a cada bloco. Totalmente mesclada na `main`.
- `merge/prompt-lens-finalizadas`: branch da worktree de merge (`C:\dev\VELUNA-merge`, já removida). Última 18/10; 0 commit exclusivo, tudo na `main`.
- `finder/etapa6-expansao`: branch antiga (último commit 29/09) com trabalho de Prompt-Lens (Lista F); mistura de agentes que a regra "trabalho do Prompt-Lens nunca na pasta do Finder" proíbe hoje. Mesclada (1.618 commits atrás da `main`).
- `double-agent/l8, l10, l10g, l11, l13, l13g, l14, l16, l16g`: **canal do agente B (leitor/verificador)** de cada branch de treino, em worktree próprio. Guardam as leituras e planos de merge de B. **Ainda não mescladas** no Git, mas os registros de B já estão copiados na `main` em `_treino/historico/<branch>/agente_B/`. Datas: 13–16/10.
- `grok/l10g, l13g, l16g`: treino rodado pelo **Grok Bot** (computador Linux na nuvem, sem VM do Colab; ver `tools/cloud_linux`). Branch própria do Grok para não colidir com a compartilhada. `l10g` e `l13g` mescladas; `grok/l16g` ainda não (pacote de B da L16G não foi mesclado).
- `claude/amazing-volta…, brave-hawking…, loving-heisenberg…, optimistic-lamport…, prompt-lens-b9/b10…`: branches **automáticas de sessões Claude em nuvem** de 24–25/09 (B8–B11 do Prompt-Lens e o Finder test-run_1). Só existem no remoto; mescladas.
- Convenção "L<nn>": lote de treino do Prompt-Lens (um chat, uma VM, um lote de links); sufixo "G" = rodada feita pelo Grok.

## Negócio e pessoas

- **Dono do repositório:** Gabriel, chamado de **"o diretor"** em toda a documentação. É ele quem dirige, decide (decisões numeradas D1, D2…), loga o navegador, cola tokens no terminal e autoriza commit, push e merge. **Não digita comandos**: o agente propõe, ele confirma, o agente executa.
- **Remoto GitHub:** conta/organização `gabrielsilva-sintetica`, repositório privado. O Git do Windows **não tem credencial** para ele; remoto só pelo `gh` autenticado no WSL (falha registrada em 20/10).
- **O que a Veluna faz pela Sintetica:** é o núcleo de marketing/copy da casa; os casos reais do diretor (BrainTune e São José Viagens) são a prova de que o método foi aplicado em clientes.
- **Clientes e casos presentes neste repositório** (dado concreto só em `casos/` ou `test-runs/`, nunca no núcleo):
  - **BrainTune / método Elixir**: aulas particulares de piano e teclado para adultos 40+, em casa, região sul de BH/Nova Lima; set/2025 a abr/2026; anúncios de 20 s; produzidos com VEO 3, InVideo e Canva. É o caso de **copy** (29 roteiros, 30 ganchos, 10 Big Ideas).
  - **São José Viagens (SJV)**: agência de viagens rodoviárias de BH; abr a set/2026; 14 peças publicadas e medidas. É o caso de **produção** (roteiro → briefing → Prompt-Lens → peça → medição). Também é um dos 3 agentes conversacionais em produção do Zombee.
  - **DOIZ Life** (Zombee): SDR de WhatsApp + treinamento com 234 casas e a 513.
  - **IOCUS Park**, **Via Permuta** e **Track n Field**: casos de produção do Zombee (ver `zombee.md`).
- **Fontes de terceiros homologadas** (compradas/escolhidas pelo diretor): curso VTSD (produto perpétuo, copy, picos, stories 10x), 1.000 Viral Hooks, apostila Light Copy 2023, guias de copy e de carrossel. Entram como "exemplo citado" com autor, nunca como regra do diretor.
- **Sócios, preços da Sintetica e ofertas comerciais:** não aparecem neste repositório. Ver `_insumos/empresa_veluna_memorias.md`.

## Stack e infraestrutura

- **Conteúdo:** Markdown em português (termos técnicos de prompt em inglês), nomes de arquivo ASCII sem acento. Não há aplicação, `package.json` nem build no monorepo.
- **Scripts do toolkit:** Bash (Git Bash e WSL), Python, Node (`ig-igexport.js`, Playwright), PowerShell 5.1 em poucos pontos. `yt-dlp`, `ffmpeg`, Whisper (`faster-whisper`), Florence-2 (serviço de 72 quadros), numpy.
- **Execução pesada:** VM do **Google Colab** comandada por `colab-vm.sh` via **WSL Ubuntu** (CLI `google-colab-cli` e `gh` autenticados lá). Uma VM por branch; limite prático ≈ 5–6 sessões na conta; CPU ≈ 0,08 unidade de computação/h, T4 ≈ 1–2/h. Alternativa: computador Linux na nuvem (Grok Bot) com `setup_nuvem.sh`.
- **Ambiente local:** Windows 11, PowerShell 5.1 + Git Bash; `core.autocrlf=true` (CRLF quebra `.sh` no WSL).
- **Sim Studio** (orquestrador de fluxos de agentes): usado pelo Zombee; o fluxo principal do Prompt-Lens e a Veluna-Plataforma (`/chat`) o consomem.
- **Navegador do app (painel):** logado no Instagram e no Threads pelo Gabriel; o agente nunca digita senha nem troca de conta.
- **Segredos:** nada versionado. `.gitignore` bloqueia mídia (jpg/png/mp4/…), `media/`, `frames/`, `*_urls*.txt`, `scratch/`, exports de conversa, `.env`.

## Estrutura do repositório

```
VELUNA/  (main em C:\dev\VELUNA-wt-main)
├── README.md · CLAUDE.md · AGENTS.md     regras do monorepo (CLAUDE e AGENTS são espelhos)
├── agents/
│   ├── veluna/        superagente
│   │   └── TREINO_V1.0/  00_fundamentos … 08_handoff_prompt_lens · casos/ · logs/ (35) · _treino/
│   ├── prompt-lens/   TREINO_PL4.0/{PL_4.0_Parameters, PL_4.0_Applications, Recomendacoes_Aplicaveis, _treino} + test-runs/Lote*
│   ├── finder/        metodo/ · instrucoes/ · _execucao/ · operacoes/ · test-runs/
│   └── zombee/        METODO/ · PLANOS/ · .claude/skills/ · _fontes/ · test-runs/ (DOIZ-SDR, DOIZ-Treinamento, Skill-*)
├── tools/             ig-extract/ (≈75 scripts) · colab/ · cloud_linux/ · MELHORES_PRATICAS_TERMINAL.md
└── useful_Veluna/     178 logs "o que dizer"

Só no checkout compartilhado C:\dev\VELUNA (não versionado):
├── multi_agent_continuity/   00_LEIA_PRIMEIRO … 08_MERGE_DAS_BRANCHES_FINALIZADAS (compêndio de 15–19/10)
├── N17a11, X1a08             arquivos JSON de medição (não são pastas)
├── .agents/skills/           cópia ANTIGA (02/10) das skills do Sim Studio; não usar
└── meta-ads-library_P2-…md   resultado do Finder (108 empresas) solto na raiz
```

**`agents/veluna/TREINO_V1.0` por pasta**

| Pasta | Arquivos | Conteúdo |
|---|---|---|
| `00_fundamentos` | 10 | mapa de funil 1–8, Big Idea, pirâmide do perpétuo, 3 identidades, 10 erros do perpétuo, 7 dimensões, valor percebido e precificação, categorização antes de criar |
| `01_metodologias_de_copy` | 91 | estruturas (AIDA, PAS, CJN, Hard Sell 1/2/3, Hero's Journey, Lesson Learned, Limiting Beliefs, comparação sinestésica, marketing de premissas/movimento/stories…), light copy (16 elementos ladeirísticos), e-mail, página de vendas, vídeo de vendas, IA na escrita |
| `02_hooks` | 22 | 31 afirmações, 6 categorias, 3 famílias, biblioteca de 1.000 hooks, como escolher o hook, barreira instintiva |
| `03_modelos_de_conteudo` | 6 | UGC, POV, carrosséis, home office |
| `04_formatos` | 7 | anúncio de vídeo 20 s + 6 variantes, carrossel (capa, deslize, gancho/desenvolvimento/conectiva), legenda (6 regimes + comment gate), reel falado, roteiro UGC |
| `05_persona_e_dores` | 5 | matriz persona × Big Idea, urgências ocultas, banco de histórias, categorias/temas/tags |
| `06_estrategia` | 9 | visão geral do perpétuo, picos de venda, stories 10x (38 dispositivos), MVP/primeira venda, marketing de movimento, massificação por planilha, calendário de story, ideias por categoria |
| `07_benchmarking_e_clonagem` | 5 | método de benchmarking e clonagem, pesquisa de contexto, extração e medição pelo toolkit, inner mentor e swipe file |
| `08_handoff_prompt_lens` | 4 | molde de briefing, fluxo multi-chat, arte de preço |
| `casos/` | 17 | BrainTune e São José Viagens por extenso |
| `logs/` | 35 | um log por fonte lida e por peça analisada |
| `_treino/` | 10 | CONVENCOES, FONTES (registro de fontes G1–G12 do diretor e T1–T17 de terceiros), PROCESSO_TREINO_V1, MAPA_useful_Veluna, DIVISAO_BRANCHES |

## Como funciona (inclui glossário)

**Cadeia de decisão da Veluna** (cada seta é uma folha):

```
Big Idea → Persona → Frases do público → Mensagem/Premissas/Promessas/Dores/Ataques
→ Nível de funil (1-8) → Estrutura de copy → Modelo de conteúdo → Formato + Estilo
→ Roteiro/copy → BRIEFING → Prompt-Lens → peça → legenda/classificação → log volta ao benchmarking
```

O agente que escreve não lê a árvore inteira: lê fundamento, estrutura escolhida, modelo de conteúdo e a folha de handoff (4 a 5 folhas).

**Como o treino V1.0 foi feito (27/09/2026):** homologação, não descoberta. Inventário das fontes (`FONTES.md`) → leitura de 100% → **um log por fonte** → folha escrita **a partir do log, nunca direto da fonte** → dado concreto separado em `casos/` → índice por pasta. Quatro regras: não descartar acervo (31 fórmulas = folha com 31 fórmulas); zero dado de cliente no núcleo; separar o que é da fonte do que é detalhamento do agente; medir antes de afirmar (hipótese de poucos itens vira "hipótese", não lei).

**Hooks:** 31 afirmações de copy + 6 categorias + 3 famílias + 1.000 viral hooks (fonte de terceiro) + ganchos medidos em peça real (`ganchos_medidos_em_peca_real.md`) + `useful_Veluna` (escadas de gancho, gancho temporizado, gancho de revelação, negativo, etc.). A pasta diz como escolher o hook por nível de funil.

**Funil (níveis 1–8):** Prontidão (1–2) · Urgência Oculta (3–6) · Oportunidade (7–8). Pirâmide do perpétuo: Prontidão primeiro, Oportunidade por último; "produto e venda antes de conteúdo e audiência" (`mvp_primeira_venda`).

**Persona:** matriz por Big Idea (perfil × frases do público; mensagem/premissas/promessas/dores/ataques; dores/medos/desejos/necessidades/sonhos/recursos), urgências ocultas e banco de histórias (16 perguntas).

**Benchmarking:** 7 perguntas de diagnóstico; "copia-se o mecanismo, nunca a peça"; "medir antes de opinar" (cadência, áudio e razão de fala medidos pelo toolkit); rotina SEMANAL (3 a 5 peças), MENSAL (promover mecanismo a folha) e POR CLIENTE (novo caso).

**Casos reais:** BrainTune prova a cadeia Big Idea → roteiro de 20 s; SJV prova roteiro → Prompt-Lens → peça → medição. Na SJV, o reel mais curto (27 s, 13 planos) teve o maior engajamento (554 curtidas); reels de 40–50 s com gancho de segmentação ficaram na casa de 260; carrosséis conceituais ficaram em 8–23 (a análise separa o **medido** da **hipótese**).

**TREINO_V1.0 e Prompt-Lens:** o treino do Prompt-Lens (L8–L16G) analisa links de contas de terceiros. O que ensina "como o pixel se comporta" vai para `PL_4.0_Parameters`; "como a peça se monta" vai para `PL_4.0_Applications`; "o que dizer" vai para `useful_Veluna/`, que a Veluna lê e mapeia, **sem mover nem editar**.

### `tools/`

- **`ig-extract`**: toolkit de extração e medição de mídia pública do Instagram/Threads/YouTube em resolução máxima. Rotas: A (curl, 1080 px), B (igexport, 4096 px, carrossel inteiro + vídeo), C, D (embed), E/G (perfil), `yt-dlp` sem navegador. Medição: `ig-probe`, `ig-cuts`, `ig-frames`, `ig-audio`/`ig-transcribe` (Whisper), `ig-movimento`, `ig-ficha`, `ig-agregar`. README de 3.872 linhas; "script falhou: registrar URL, comando e erro; operação sem script: acrescentar script"; correção de defeito medido entra na hora, capacidade nova se conversa antes.
- **`colab`**: VM do Colab por WSL; `colab-vm.sh` (ações toolkit/roda/prontos/para), `lanca_conta.sh`, `baixa_pacote.sh`, `limpa_pacote.sh`, `pacote_post_vm.py`, `ciclo_lista_logada.sh`. Regra de 15/10: **a VM nunca desliga quando a execução para no meio**; só com a fila acabada ou por ordem do Gabriel (arquivo `07_VM_NUNCA_DESLIGAR_EM_PARADA.md`).
- **`cloud_linux`**: 2º tipo de treino em nuvem, "o computador do agente É a VM" (Grok Bot): clona o repo em `/content/veluna`, roda `setup_nuvem.sh` (ffmpeg, node, yt-dlp, faster-whisper, Playwright, torch…), branch própria `grok/l<nn>g`.
- **`MELHORES_PRATICAS_TERMINAL.md`**: erros de shell já pagos (errado → certo → origem); consultar antes de montar comando para outro shell.

### `useful_Veluna/` (o que é, como é alimentado, temas)

- **O que é:** caixa de entrada com os logs de conteúdo que apareceram na fila do Prompt-Lens mas **não são matéria dele**: hook, marketing, abordagem comercial, modelos de conteúdo, algoritmo, branding, estratégia de feed. Treino da Veluna.
- **Como é alimentado:** durante a análise de um link, o agente do Prompt-Lens triagem: pixel → Parameters; montagem → Applications; "o que dizer, para quem, quando, por quê" → aqui. Um mesmo post pode gerar log nos dois lados e os logs se citam. Nome: `AAAA-MM-DD__Lote<nn>__<assunto>__conta_<código>.md`; as branches guardam o seu em `branches/L<nn>/useful_Veluna/` até o merge. É **pasta única na raiz** (nunca dentro de `TREINO_PL4.0`).
- **Volume:** 178 logs + `_index.md`, 1,2 MB. 160 com data (20/09 a 13/10/2026) e 19 temáticos sem data.
- **Temas recorrentes (por categoria):**
  - *Hooks:* gancho que sai da peça e transporta para a legenda; gancho temporizado; gancho de revelação; gancho negativo e a escada de quatro passos; escada de três ganchos; gancho como decisão tipográfica; 6 fórmulas com slot tipado; capa fora do assunto; promessa contra vitrine.
  - *Chamada para ação e algoritmo:* "comente a palavra" (chamada por palavra) com a razão comentário/curtida como métrica; comment gate em card dedicado; onde o portão mora e os seis regimes de legenda; CTA para si mesmo; escada de CTA barato → caro.
  - *Modelos de copy:* espinho de venda (8 etapas), demonstração ao vivo, carrossel script binário (errado/certo), carrossel de tese em 8 cards, listicle com gatilho, deck de diagnóstico, negação enumerada, antagonista de grupo, tabela de substituição (NUNCA DIGA / SEMPRE DIGA), custo evitado ↔ custo real.
  - *Oferta e prova:* oferta gratuita como mecanismo de lista, derrubada de preço, depoimento de cliente como ativo, prova antes de afirmação, escada de prova de processo, oferta no último beat.
  - *Legenda e formato:* seis regimes de legenda, legenda como única via de copy, afiliado (marca, código, hashtag), séries numeradas, reaproveitamento de clipe, plano fixo barato e alcance sem produção.
  - *Contas e perfis (Threads/Instagram):* formas de post de opinião, perfis de reflexão/fitness/militância, razão comentário/curtida por conta e por tipo de chamada (30 contas, L14).
  - *Estratégia:* calendário de story, variáveis de plataforma (o que o upload faz com o arquivo), proporção de quadros sem rosto, ideias de foto em locação urbana.
- **Como a Veluna absorve:** `agents/veluna/TREINO_V1.0/_treino/MAPA_useful_Veluna.md` liga cada log à folha do núcleo que o absorve. Ele cobre só os primeiros 45; reexecutar quando o Prompt-Lens depositar (regra do `PROCESSO_TREINO_V1.md`).

### Glossário

- **Veluna / superagente / subagente:** Veluna comanda; Prompt-Lens, Finder e Zombee são subagentes.
- **MVD:** minimal viable distribution (README da raiz).
- **Big Idea:** parâmetro central de onde saem títulos e anúncios; **não é promessa**.
- **Estrutura de copy / modelo de conteúdo / formato / estilo / hook (=gancho) / conectiva / CTA:** termos canônicos de `CONVENCOES.md`; sinônimos das fontes são mapeados.
- **Dor · urgência oculta · objeção · crença limitante:** quatro coisas distintas, nunca trocar.
- **`[SLOT]`:** marcador de dado de cliente (marca, hex, preço, bairro, fala); o concreto vive só em `casos/` ou `test-runs/`.
- **Caso:** pasta com o preenchimento real de um cliente.
- **Lote / L<nn> / branch de treino:** conceito de execução (um chat, uma pasta de trabalho), nem sempre branch Git.
- **Código de conta/item:** `N17a11` = conta N17 (Lote 10), post a11; `X1a08` = conta X1 (Lote 13), post 08. Handles reais só em arquivos `PESQUISA_*`.
- **Double Agent MD:** canal A/B de cada branch; A executa e registra entradas `A-0NN`; B lê num worktree próprio e mantém B1–B7.
- **Sessão de controle:** chat que audita, divide o trabalho e escreve os prompts; não executa trabalho pesado.
- **RETOMADA / EXECUCAO_<branch>.md / DIVISAO_BRANCHES:** os "MDs vivos" que dão memória entre execuções.
- **Tipologia:** classificação das peças em classes (V1–V43 vídeo, S1–S16 still, T1–T3), passada única de reorganização em 18/10.
- **N17a11 / X1a08 (arquivos):** saídas JSON de medida de movimento (resolução 720×1280, 30 fps, grau de câmera "A"; N17a11 com ~87 s, X1a08 com ~22 min e métricas de pele e timbre). Gravadas na raiz por engano; o lugar seria a `media/` do lote.

## Conexões com outros projetos da Sintetica

- **Prompt-Lens** (detalhado por outro agente): subagente que recebe o briefing da Veluna e entrega prompts/JSON/ordem de execução da peça. Árvore de 1.476 MD (Parameters × Applications), treino por lotes L8–L16G, mesclado na `main` em 15–18/10. Porta de entrada: `00_bases/Do_pedido_a_entrega.md`. Alimenta `useful_Veluna/`.
- **Finder** (detalhado por outro agente): subagente de listas B2B; a Veluna decide o que prospectar. Frentes: `test-run_2_predios` (3.287 empresas em 26 prédios, saturação medida), lote RFB local `C:\dev\lote_rfb_2026-09`, Meta Ads Library, deep research externo (Gemini). Sistema "Stack OSINT Sintetica" (doutrina "tecnologia fundacional da Sintetica Solutions").
- **Zombee** (detalhado por outro agente): método de agentes conversacionais no Sim Studio; casos São José Viagens, IOCUS Park, Via Permuta, DOIZ. O CRM é o repositório `C:\dev\Zombee-Plataforma`. A São José Viagens é cliente nos dois lados (copy/mídia aqui; agente de WhatsApp lá).
- **Veluna-Plataforma** (`C:\dev\Veluna-Plataforma`, e as cópias `-build-admin` e `-build-chat`): app Next.js com `/chat` e `/admin`, Supabase, Vercel, que conversa com o fluxo principal da Veluna publicado no **Sim Studio**; é "só a camada de aplicação". Repositório próprio no GitHub (`veluna-plataforma`). O README dela aponta `agents/veluna/PLANOS/EXECUTIVO_plataforma_veluna.md`, que **não existe** em nenhuma branch deste repo.
- **Maquina_de_Vendas** (`C:\dev\Maquina_de_Vendas`): camada de inteligência comercial (Next.js 16, store JSON, sem banco), usa o agente "ZomBee" como classificador e os jobs OSINT do Finder; é um dos quatro sistemas internos citados da Sintetica. Mesmo vocabulário de convenções (envelope de erro, centavos, idempotência).
- **IOCUS_Park\iocus**: plataforma de parque indoor (Rust/Axum + Supabase + Next.js + Expo); fonte do padrão leitor → estrategista → redator do Zombee. Não toca a Veluna diretamente.
- **AureaCustodiaMVP**: cliente; nada neste repositório o cita. **sintetica_site**, **aprendizado_frontend**, **Standard Process**: sem citação no núcleo; o "Standard Process" (`C:\dev\Standard Process`, rituais de sessão para agentes: ritual de sessão, primeiras ações do dia, leitura de repositório, critical debugs) cobre o mesmo terreno do `multi_agent_continuity/01_REGRAS_GERAIS` (ritual de abertura de sessão), mas são arquivos separados e não se referenciam; não comparei os dois em detalhe.
- **Google Drive / Docs:** fonte dos documentos do diretor (Copy e ADs, Flow Reestruturado, MOVIMENTO BrainTune, ADs SJV, Método de Massificação) e de materiais de terceiros; leitura pelo conector do Drive.

## Ativos reutilizáveis

- **Método de copy completo e neutro** (`TREINO_V1.0/00` a `08`), pronto para cliente novo: copiar a *estrutura* do `casos/<caso>/`, não o conteúdo.
- **Molde de briefing para o Prompt-Lens** (`08_handoff_prompt_lens/briefing_para_o_prompt_lens.md`) e as três regras de arte de preço.
- **Biblioteca de 1.000 hooks**, 31 afirmações, 38 dispositivos de stories 10x, 16 elementos literários.
- **`useful_Veluna/`**: 178 mecanismos medidos em peças reais, nomeados e transferíveis.
- **Toolkit `ig-extract`** (≈75 scripts) e **`colab`**: extração, medição e transcrição em escala; serve a qualquer pipeline de benchmarking.
- **Compêndio de continuidade multiagente** (`multi_agent_continuity/`): regras de papéis, ritual de sessão, git por caminhos, branches A/B, prompts de abertura prontos, 71 memórias da conta. Reaproveitável por qualquer repositório da Sintetica.
- **Convenções** (`[SLOT]`, zero dado de cliente no núcleo, "documentar método que funciona com os caminhos que falharam", README em toda pasta) válidas para todos os projetos.

## Riscos, dívidas e pendências

1. **Compêndio fora do Git:** `C:\dev\VELUNA\multi_agent_continuity\` (e `N17a11`, `X1a08`, `.agents/`, `meta-ads-library…`) só existe no disco do checkout compartilhado, sem commit nem backup remoto. Decidir: versionar na `main` (ou em outro repo de contexto), mover ou apagar.
2. **Checkout compartilhado sujo:** `C:\dev\VELUNA` ainda está em `prompt-lens/lote2-branchA` (já totalmente mesclada, 398 atrás da `main`) com edições da L10 e índices da L12 sem commit. Conferir se esse conteúdo já está na `main` antes de trocar de branch ou limpar.
3. **Veluna parada em 90%:** nenhum commit em `agents/veluna` desde 27/09; README e "Estado" desatualizados (ex.: diz Prompt-Lens "em treino" e Finder "nenhuma fonte verificada", e lista `platform/` e `CONCLUSOES_DO_TREINO.md`, que não existem); `MAPA_useful_Veluna` cobre 45 de 178 logs; ciclo semanal/mensal de benchmarking e "treino por empresa" não executados.
4. **Referência quebrada:** `agents/veluna/PLANOS/EXECUTIVO_plataforma_veluna.md` (citado pela Veluna-Plataforma) não existe; a especificação da plataforma está perdida ou nunca foi versionada aqui.
5. **Credenciais:** token do GitHub exposto na máquina de nuvem do Grok Bot (`CONCLUSIVO_L16G.md` §6): trocar. O Git do Windows não autentica no repo privado; o `gh` ativo já esteve na conta `iocusapp` (log do Lote 3), não na `gabrielsilva-sintetica`. Chats do Grok contêm credenciais de banco de produção em texto puro (não transcritas).
6. **Sobras do Prompt-Lens:** pacote do agente B da L16G não mesclado; branches `double-agent/*` e `grok/l16g` ainda fora da `main`; 8 "irmãs" em branches pendentes; `media/` dos test-runs; prompt-padrão de 20 folhas a corrigir; correção do `pacote_post_vm.py` para cards > 9; 28 contas reais (handles) em arquivos vivos de lotes antigos (não conferido se já foi limpo); L15 entrou parada (R5, R11, R12, R19–R21 e fila de 203 não feitos).
7. **Geração real fora:** por pedido de 05/10/2026 ("foque apenas nos prompts"), nenhuma peça foi gerada nos geradores (o conector Higgsfield pede autenticação); a prova de recriação por geração segue pendente.
8. **Zombee:** nenhum JSON do projeto foi importado no Sim Studio ainda (até 15/10); DOIZ-SDR aguarda import e CSV de teste real.
9. **Sem teste automatizado** para scripts do toolkit além de fixtures pontuais; defeitos medidos do toolkit listados no MD executivo do merge (§5).
10. **Regra dos subagentes:** a conta do Gabriel proíbe subagentes nas execuções do monorepo (`01_REGRAS_GERAIS` §1); trabalho paralelo vira prompt para chat separado.
11. **Logo da Veluna (pendência do VEGA Retro, 2026-10-30, comando A2A `27131fc9`):** não há marca real achável, por isso o planeta `veluna` da galáxia do painel fica sem selo (nada inventado nem gerado). Onde se procurou: GitHub `gabrielsilva-sintetica/veluna` (árvore inteira, 7.715 caminhos: nenhum logo, brand kit, `public/brand` ou SVG; só 3 imagens de test-run do Prompt-Lens) e busca de código por "logo"; `gabrielsilva-sintetica/veluna-plataforma` (`public/` só tem os SVGs padrão do Next/Vercel e `src/app/favicon.ico` padrão, que não é logo); site no ar `veluna-plataforma.vercel.app` (redireciona para `/admin`, favicon padrão); demais repos da conta (`zombee-plataforma`, `maquina_de_vendas`, `sintetica`, `docs/marca`) e a organização `Sintetica-Solutions` (sem repos visíveis); busca na web ("Veluna" achou só homônimos sem relação: velunacorp.com, veluna34.netlify.app). Falta olhar o que pede login: Drive (SINTETICA SOLUTIONS) e o disco do Windows (`C:\dev\VELUNA`, `C:\dev\Veluna-Plataforma`); pedido ao Grok Machine (`a2a falar --papel machine`, comando `b046e029`). Quando a marca existir: `python scripts/pecas/marca_do_projeto.py veluna <arquivo> <alfa|claro|escuro> [recorte]` e a chave `veluna` em `LOGO_DO_PROJETO` (`apps/painel/features/agentes/frota/galaxia.ts`).

## Onde ler mais

- Regras do monorepo: `C:\dev\VELUNA-wt-main\README.md`, `C:\dev\VELUNA-wt-main\CLAUDE.md`, `C:\dev\VELUNA-wt-main\AGENTS.md`
- Veluna: `C:\dev\VELUNA-wt-main\agents\veluna\README.md`, `...\CLAUDE.md`, `...\TREINO_V1.0\_treino\CONVENCOES.md`, `...\_treino\PROCESSO_TREINO_V1.md`, `...\_treino\FONTES.md`, `...\_treino\MAPA_useful_Veluna.md`
- Casos: `C:\dev\VELUNA-wt-main\agents\veluna\TREINO_V1.0\casos\_index.md` (BrainTune e São José Viagens)
- Handoff: `C:\dev\VELUNA-wt-main\agents\veluna\TREINO_V1.0\08_handoff_prompt_lens\_index.md`
- Toolkit: `C:\dev\VELUNA-wt-main\tools\ig-extract\README.md`, `...\tools\colab\README.md`, `...\tools\cloud_linux\SETUP_COMPUTADOR_NA_NUVEM.md`, `...\tools\MELHORES_PRATICAS_TERMINAL.md`
- `useful_Veluna`: `C:\dev\VELUNA-wt-main\useful_Veluna\_index.md`
- Compêndio de continuidade (fora do Git): `C:\dev\VELUNA\multi_agent_continuity\00_LEIA_PRIMEIRO.md`, `01_REGRAS_GERAIS_DE_EXECUCAO.md`, `05_ESTADO_EM_15-10-2026.md`, `06_MEMORIAS_DA_CONTA.md`, `07_VM_NUNCA_DESLIGAR_EM_PARADA.md`, `08_MERGE_DAS_BRANCHES_FINALIZADAS.md`
- Prompt-Lens: `C:\dev\VELUNA-wt-main\agents\prompt-lens\README.md` e `...\TREINO_PL4.0\PL_4.0_Applications\00_bases\Do_pedido_a_entrega.md`
- Finder: `C:\dev\VELUNA-wt-main\agents\finder\README.md`; Zombee: `C:\dev\VELUNA-wt-main\agents\zombee\README.md` e `...\_fontes\contexto\sintetica-e-maquina-de-vendas.md`
- Worktree em andamento hoje: `C:\dev\VELUNA-wt-fluxo-pl\agents\prompt-lens\test-runs\Fluxo_Sim_Studio\EXECUCAO_Fluxo_Sim_Studio.md`
- Insumos de empresa extraídos deste repo: `C:\dev\Sintetica\contexto\_insumos\empresa_veluna_memorias.md`
