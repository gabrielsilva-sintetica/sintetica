# A Sintetica como empresa: o que o repositório VELUNA e as memórias da conta dizem

> Extraído em 2026-10-20 (somente leitura) de `C:\dev\VELUNA\multi_agent_continuity\`, `C:\dev\VELUNA-wt-main\` (main `9783fddd`) e, para conexões, de leitura de cabeçalho em `C:\dev\Veluna-Plataforma` e na lista de `C:\dev`. Cada item traz a fonte. Onde a fonte não diz, está escrito **não encontrado**. Nenhuma credencial foi copiada; dados pessoais de terceiros foram omitidos.

**Como ler a procedência.** `MC/xx` = `C:\dev\VELUNA\multi_agent_continuity\xx_*.md` (compêndio de 15–19/10/2026, **fora do Git**). `ZCTX` = `C:\dev\VELUNA-wt-main\agents\zombee\_fontes\contexto\sintetica-e-maquina-de-vendas.md`. `ZGROK` = `...\agents\zombee\_fontes\grok\licoes-dos-chats.md`. `VCASOS` = `...\agents\veluna\TREINO_V1.0\casos\`. `VREAD` = `...\agents\veluna\README.md`. `RAIZ` = `README.md`/`CLAUDE.md`/`AGENTS.md` da raiz do monorepo.

**Aviso de limite.** O repositório documenta a Sintetica pela ótica da engenharia. Preços de venda da Sintetica, tabela de serviços, sócios, proposta comercial e posicionamento escrito **não estão neste material**: a fonte que os teria, `SINTETICA - Apresentação Institucional.pdf` no Desktop do Gabriel, tem **0 byte** (ZCTX, cabeçalho e §8.1). A frase "a criação da Veluna absorveu informação das contas de IA nos navegadores" é coerente com o que está aqui (71 memórias da conta Claude condensadas em `MC/06`, lições destiladas de 8 chats do projeto Grok em `ZGROK`, Google Docs do diretor em `FONTES.md`), mas os chats originais não estão no repositório (a regra da raiz proíbe versionar export bruto).

---

## 1. Identidade e porte da empresa

- **Nome:** Sintetica. Grafia técnica sem acento nos documentos de engenharia; "Sintética" com acento nos textos do Zombee. Também "Sintetica Solutions" no cabeçalho da doutrina do Finder ("Stack OSINT — Sintetica Solutions") e "metodologia OSINT Sintetica/Veluna". Fontes: ZCTX §1.1; `agents\finder\metodo\topicos\00_INDICE.md` linha 1; `...\01_Intelligence_Requirements_PIRs\pesquisa\R01_...md` linha 28.
- **Dono/diretor:** Gabriel, tratado como **"o diretor"** em todo o repositório. Fonte: RAIZ, `MC/01` §1, VREAD. (O vínculo "Gabriel é dono da Sintetica" vem do enunciado desta tarefa; o repositório só diz "diretor".)
- **Conta GitHub da empresa:** `gabrielsilva-sintetica`. Repositórios privados citados: `veluna`, `zombee-plataforma`, `maquina_de_vendas`, `veluna-plataforma`. Fontes: `MC/00` (cabeçalho), `MC/03` (cabeçalho), ZCTX §1.1, `C:\dev\Veluna-Plataforma` (remoto). O repositório `veluna` é descrito como **privado** em `tools\cloud_linux\SETUP_COMPUTADOR_NA_NUVEM.md` §2.
- **O que a Sintetica faz** (único trecho que afirma): "presta serviço de **produção de software e consultoria** e **tem clientes pessoa jurídica**". Fonte: ZCTX §1.1, citando `Maquina_de_Vendas\docs\ARQUITETURA_E_SISTEMA.md` §23 e §30–32.
- **Sistemas internos planejados da casa (federação):** (1) **Máquina de Vendas** (funil comercial, conversas, rede); (2) **Demandas** (produção de software e consultorias); (3) **Financeiro** (entradas, saídas, recebíveis); (4) **CRM interno** (clientes da Sintetica). Mapeamento escrito: `companies` = "Clientes da Sintetica"; `deals` = "Demandas: projeto, entrega, consultoria". Fonte: ZCTX §1.1.
- **Pergunta que a empresa quer responder sobre si mesma:** "quanto da nossa operação inteira acontece sem ninguém tocar?"; o indicador de automação é "o número que diz se a tecnologia própria da Sintetica está trabalhando ou enfeitando". Fonte: ZCTX §1.1 (citando `ARQUITETURA_E_SISTEMA.md` §25 e §33).
- **Tecnologia fundacional:** o núcleo OSINT/Finder é descrito como "tecnologia fundacional da Sintetica Solutions". Aplicações listadas: expansão de listas B2B / networking / look-alike (The Finder); disponibilidade de marcas no Brasil (branch INPI/RPI); playbooks A–L (empresas, pessoas, jurídico, arquivos, imóveis, domínios, histórico web, social, geo, compras públicas, internacional, monitoramento). Fonte: `agents\finder\metodo\topicos\00_Fundamentos_e_Modelo\doutrina\doutrina.md` §6.
- **Sócios, funcionários, endereço, CNPJ, faturamento da Sintetica:** **não encontrado**. A palavra "sócio" no repositório refere-se sempre a sócios das empresas-alvo do Finder, não da Sintetica.

## 2. Produtos e serviços (o "portfólio" visível no repositório)

| Produto | O que é | Estado (20/10/2026) | Fonte |
|---|---|---|---|
| **Veluna** | superagente de marketing: copy, hook, oferta, persona, funil, benchmarking; comanda os demais; "agent as a service"; objetivo **MVD** (minimal viable distribution) | núcleo v1.0 (27/09), parado em ~90% | RAIZ, VREAD |
| **Veluna-Plataforma** | app web `/chat` + `/admin` sobre o fluxo principal da Veluna no Sim Studio; Supabase; Vercel | commits até 28/09; repositório próprio | `C:\dev\Veluna-Plataforma\README.md` |
| **Prompt-Lens 4.0** | método para traduzir ideia/referência em prompt de mídia executável (still, vídeo, layout, deck, animação) | treino L8–L16G mesclado na main (15–18/10) | `agents\prompt-lens\README.md`, `MC/08` |
| **Finder** | aquisição e expansão de leads B2B com contato e rede societária; 3 canais (deep research → script → navegador) | método pronto; testes em andamento | `agents\finder\README.md`, `MC/04` |
| **Zombee / ZomBee** | arquitetura de agentes conversacionais **operacionais** (não chatbot), no Sim Studio + WhatsApp + Sheets; "a LLM interpreta, a Function decide" | método e 9 skills commitados 15/10; nenhum JSON aceito ainda pelo Sim | `agents\zombee\README.md`, `MC/03` |
| **Zombee-Plataforma** | CRM Next.js do Zombee ("CRM A–F concluídas") | existe em `C:\dev\Zombee-Plataforma` | `MC/03` §7 |
| **Máquina de Vendas** | "camada de inteligência comercial conectada ao WhatsApp, ao CRM e aos dados públicos"; PoC local (Next.js 16, store JSON); pergunta: "quem abordar agora, por que motivo, com que contexto" | PoC com 3 telas; 9 trocas mock→real planejadas | ZCTX §2 |
| **Toolkit `ig-extract` / `colab`** | extração e medição de mídia pública; VM do Colab | funcional | `tools\ig-extract\README.md` |

- **Origem de nomes:** o ZomBee "nasceu no projeto SINTETICA e foi aplicado em Track n Field e Via Permuta". Fonte: ZGROK, Chat 5.
- **Frases de posicionamento do produto (verbatim curto):** "Conferidor e interpretador primeiro; ator autônomo só depois." / "Zombee não é um chatbot." / "Um painel de números é o que o produto mostra, não o que ele é." Fontes: `agents\zombee\README.md`; ZCTX §2.1.
- **Vocabulário proibido** (inclusive em texto de interface): *chatbot, bot, FAQ, dashboard*. Fonte: ZCTX §1.2 (`Maquina_de_Vendas\AGENTS.md` §2).
- **Tom praticado nos documentos:** frase curta e declarativa; cada regra com o custo de violá-la; admite o que é fingido; aforismos de fecho; "silêncio é indistinguível de esquecimento". Tom de mensagem de erro: primeira pessoa do plural, sem jargão, sem culpa no usuário. Fonte: ZCTX §4.4. **Guia de tom de voz com cliente: não existe como documento.**
- **Identidade visual:** roxo SINTETICA `#B1AAE4`, branco `#FFFFFF`, cáqui; regra "roxo é a máquina, branco é uma pessoa". Ativos em `C:\dev\Maquina_de_Vendas\visual_id\` (logos Purple/Cáqui/BW, elementos, animação MP4). Fonte: ZCTX §4.1–§4.2.
- **MVD:** definido em `README.md` da raiz ("minimal viable distribution, não MVP isolado: tudo que um agente aprende precisa poder virar skill reutilizável"). Atenção: o documento ZCTX afirma que "MVD não existe em nenhum repositório"; está errado, porque só leu `CLAUDE.md`/`AGENTS.md` da raiz e não o README.

## 3. Clientes, casos e projetos de terceiros

Todos os nomes abaixo são marcas/empresas (dado de negócio). Pessoas físicas ligadas aos clientes foram omitidas.

| Cliente/projeto | Negócio | Trabalho da Sintetica | Período / estado | Fonte |
|---|---|---|---|---|
| **BrainTune (método Elixir)** | aulas particulares de piano/teclado para adultos 40+, na casa do aluno, sul de BH / Nova Lima; renda alta | copy e anúncios de vídeo de 20 s (8 estruturas, 29 roteiros, 30 ganchos), marketing de movimento, Click to WhatsApp; produção com VEO 3, InVideo, Canva | set/2025 a abr/2026 | VCASOS `braintune_aulas_de_musica/_index.md`, `ficha_de_producao.md` |
| **São José Viagens (SJV)** | agência de viagens rodoviárias de BH (ônibus leito + hotel + guia); famílias, casais, grupos de amigas | copy, roteiros de vídeo com IA (fluxo de 4 chats + Higgsfield + Grok modo Agent), artes de preço, 14 peças publicadas e medidas; **também agente de WhatsApp no Zombee** | abr a set/2026 | VCASOS `sao_jose_viagens/_index.md`, `analise_das_14_pecas.md`; `MC/03` |
| **IOCUS Park** | parque indoor / family entertainment centers (bilheteria, festas, passes) | plataforma completa (backend Rust/Axum, Supabase, admin Next.js, app Expo); site `iocuspark.com.br`; licença "Proprietary — KODA"; **agente de WhatsApp em produção no Zombee** (padrão leitor → estrategista → redator) | em desenvolvimento (módulos tickets, workers, notifications prontos; bookings, checkins, parties, payments planejados) | ZCTX §6.1; `MC/03` |
| **Via Permuta** | rede de permuta/marketplace com ~4.700 associados em grupos de WhatsApp (maior ~900), ~4.000 interações/mês, ~80 mil transações/ano; comissão 8% venda / 5% compra; 1 BRL = 1 VP; BI em Oracle | agente Zombee de WhatsApp em produção (MVP-4 Periskope depurado); migração Track n Field → Via Permuta | produção | ZGROK Chat 5.5, Chat 1, Chat 7, Chat 8 |
| **Track n Field** | cliente cujo problema era conferir "o que deveria existir × o que existe × o que falta × o que está estranho × quem resolve" (conferidor financeiro) | agente conferidor; contrato D4Sign via WhatsApp | produção (anterior à Via Permuta) | ZGROK Chat 2, Chat 5.2, Chat 7 |
| **DOIZ Life** | imóveis/casas de temporada (site com 234 casas + a 513) | **DOIZ-Treinamento** (mídia e 3 docs por casa no Drive, 702 IDs conferidos) e **DOIZ-SDR** (agente SDR de WhatsApp, 20 blocos/21 arestas, 60 testes de Function) | out/2026; aguarda import no Sim e CSV de teste real | `agents\zombee\test-runs\DOIZ-*\README.md`; `MC/05` §3 |
| **AureaCustodiaMVP** | cliente listado em `C:\dev` | **não encontrado** no repositório VELUNA | — | `C:\dev` (lista) |
| **Cliente de prédios comerciais (Finder)** | recorte de 26/27 prédios em BH/Nova Lima/SP; 3.287 empresas descobertas | test-run do Finder (uso interno/prova de método; cliente final do recorte **não nomeado**) | etapa 2 e dossiês (250 + 877) em 13/10 | `MC/05` §4 |

- **Preço de cliente citado (dado de caso, não da Sintetica):** pacotes da SJV parcelados em 12x R$ 139,90 a R$ 199,90 (exemplo medido); posicionamento "experiência cultural high ticket" no brief de Campos do Jordão. Fonte: VCASOS SJV `_index.md`.
- **Preço, contrato ou mensalidade que a Sintetica cobra de qualquer cliente:** **não encontrado**.
- **Desempenho medido (SJV):** reel de 27 s com 13 planos = 554 curtidas; carrosséis conceituais 8–23; 10 das 14 peças com 0 comentários. Fonte: VCASOS `analise_das_14_pecas.md` §2.1.
- **Fontes de conteúdo de terceiros adquiridas:** curso VTSD (produto perpétuo, módulos 1–3, stories 10x; 102 arquivos, 37,9 GB, só o índice no Drive), "1,000 Viral Hooks", apostila Light Copy 2023, guias de carrossel e transcrições de copy/e-mail (T1–T16 em `FONTES.md`). Regra: entram como "exemplo citado" com autor, nunca como regra do diretor.
- **Alertas de segurança de dado de cliente:** exports originais do Sim têm token da Periskope em texto puro; um chat do Grok tem credenciais do Oracle de produção da Via Permuta; ambos **não foram copiados** e a regra é vir de variável de ambiente (`[SLOT: ...]`). Fonte: `MC/03` §6; ZGROK Chat 8.

## 4. Contas de IA, VMs e ferramentas usadas pela Sintetica

| Recurso | Uso | Fonte |
|---|---|---|
| **Claude Code (contas da Sintetica/Gabriel)** | agente principal de execução e das sessões de controle; **71 memórias da conta** condensadas em `MC/06`; a execução pode migrar de conta quando créditos ou limite de uso acabam | `MC/00`, `MC/06`, `MC/07` |
| **Claude em nuvem (branches `claude/*`)** | sessões automáticas em 24–25/09 (B8–B11 do Prompt-Lens; Finder test-run_1) | `git branch -a` |
| **Grok (projeto "Track n Field / Via Permuta", 9 chats; "Grok modo Agent"; "Grok Bot" em computador Linux na nuvem)** | origem do ZomBee e dos agentes de produção; produção de vídeo SJV; treino do Prompt-Lens nas branches `grok/l10g, l13g, l16g` (L10G, L13G, L16G) | ZGROK; VCASOS SJV; `tools\cloud_linux\SETUP_COMPUTADOR_NA_NUVEM.md` |
| **Gemini / deep research externo** | pesquisa externa do Finder (2ª rodada, 18 prompts entregues em 02/10); regra: deep research é prompt colado pelo Gabriel, não branch | `MC/05` §4; `MC/04` §5; `MC/01` §7.9 |
| **Higgsfield** | geradores de imagem/vídeo (upscaling, vídeo). Conector MCP pede autenticação; geração **fora por pedido de 05/10/2026** ("foque apenas nos prompts") | `MC/05` §2; VCASOS SJV |
| **VEO 3, InVideo, Canva** | produção dos anúncios BrainTune | VCASOS BrainTune `ficha_de_producao.md` |
| **Google Colab** | VMs de treino (uma por branch: `l10`, `l13`, `l13b`, `l14g`, `l16`, `l16b`…); limite prático ≈ 5–6 sessões na conta; CPU ≈ 0,08 unidade/h, T4 ≈ 1–2/h; VM é da conta Colab, não do agente | `MC/05` §1; `MC/07` §1 e §5 |
| **WSL Ubuntu (root)** | roda `colab` CLI e `gh`; repositório visto em `/mnt/c/dev/VELUNA` | `tools\colab\README.md` |
| **Google Drive (conector) e Docs/Sheets** | fonte dos documentos do diretor; DOIZ (mídia e docs por casa); Sheets como fonte da verdade e trilha de auditoria do Zombee | `FONTES.md`; `MC/03` §8; ZGROK Chat 5.1 |
| **Sim Studio** | orquestrador dos agentes Zombee e do fluxo principal da Veluna/Prompt-Lens | `agents\zombee\README.md`; `Veluna-Plataforma\README.md` |
| **Periskope e UAZAPI** | WhatsApp (UAZAPI recomendada como principal; guarda contra grupos `@g.us`) | `MC/03` §3 |
| **D4Sign** | assinatura de contrato por WhatsApp (sandbox e produção; exige tokenAPI + cryptKey) | ZGROK Chat 2.4 |
| **Supabase, Vercel, Fly.io, Expo, Grafana, Resend** | IOCUS (Fly.io + Supabase + Expo + OTel/Grafana + Resend) e Veluna-Plataforma (Supabase + Vercel) | ZCTX §6.1; `Veluna-Plataforma\README.md` |
| **Oracle BI** | fonte de dados da Via Permuta (DSN `host:1521/SID`; credencial não transcrita) | ZGROK Chat 8 |
| **Navegador do app (painel)** | Instagram e Threads logados **pelo Gabriel**; os acessos ficam no cofre do painel; o agente não muda de conta | `MC/02` (seção do painel logado, linhas ~197-200); `MC/01` §4 |
| **GitHub `gh`** | autenticado no WSL; a conta ativa já foi `iocusapp` (não a `gabrielsilva-sintetica`) e causou `Repository not found` no push (Lote 3); o Git do Windows não tem credencial do repo privado (20/10/2026) | `agents\prompt-lens\test-runs\Lote3\EXECUCAO_lote3.md`; `Fluxo_Sim_Studio\EXECUCAO...md` §1 |
| **Git (identidade)** | `gabrielsilva-sintetica` com e-mail noreply do GitHub; o autor git é a conta do Gabriel mesmo quando o texto foi escrito por agente | `SETUP_COMPUTADOR_NA_NUVEM.md` §2; `MC/01` §5 |

- **Token do GitHub exposto** na máquina de nuvem do Grok: pendência de troca. Fonte: `MC/08` §5 (citando `CONCLUSIVO_L16G.md` §6).
- **Ambiente de máquina:** Windows 11 Pro; PowerShell 5.1 + Git Bash; `core.autocrlf=true`; pastas de trabalho em `C:\dev\` (VELUNA e worktrees, Veluna-Plataforma e duas pastas de build, Zombee-Plataforma, Maquina_de_Vendas, IOCUS_Park, AureaCustodiaMVP, sintetica_site, aprendizado_frontend, Standard Process, lote_rfb_2026-09, ferramentas_externas, Zombee Agents, K2CON vazia). Fonte: listagem de `C:\dev`.

## 5. Preferências de trabalho do Gabriel (verbatim ou fiel, com fonte)

Todas de `MC/01`, `MC/06` e `MC/00` §3, salvo indicação.

**Papéis e comunicação**
- Gabriel **não digita comandos de terminal**: o agente propõe curto, ele confirma, o agente executa. Entregar bloco de comandos é entrega incompleta. Token e senha nunca passam pelo chat.
- **Arquivos vão enviados no chat como arquivo, não como caminho local**; **prompts vão escritos por inteiro no corpo da mensagem**, sem placeholder (`M0N`, `[REPO]`, "repita para os outros").
- Pedido de handoff = **só o prompt**, sem aparato de runbook em volta ("volume de arquivo não é qualidade").
- **Toda resposta de fechamento começa pelo estado do Git**, verificado com `git status`.
- Status no chat: (1) o que está pronto, (2) que etapa é, (3) o que falta. Nunca "finalizando" solto; nunca dizer que acabou com pendência.
- Citação do Gabriel (15/10/2026) sobre commit: *"no processo de treinamento usando nuvem/Virtual Machine e etc, faz sentido commitar de pouco em pouco; já nos processos locais de edição de repositório para sistemas, sites, plataformas e etc, é importante não realizar typecheck, lint ou commit ou testes no geral antes de terminar uma execução completa"*.
- Para system prompts e fluxos: *"me entregue inteiros e não apenas o que deve modificar"*, com **onde colar** e **ordem de aplicação**; edição pequena = só o delta; reimportar JSON cria workflow novo e apaga credenciais. Fonte: ZGROK §1.9; `MC/01` §11.

**Falhas e honestidade**
- **Falha de ferramenta: avisar na hora, em destaque, em mensagem própria**, e parar naquele item; nunca enterrar no relatório final. "Reportar falha é obrigatório. Trabalho truncado em silêncio é pior que trabalho não feito."
- O que **não puder ser feito por inteiro**: primeira linha em **NEGRITO E CAIXA ALTA** dizendo o que NÃO será feito; não executar nem a parte que sobra sem permissão.
- Escrever **causa só se medida** (falha de memória já foi chamada de "modelo corrompido").
- Painel pedindo login: mensagem própria em negrito; nunca escrever "aguarda login" em arquivo.
- CAPTCHA/anti-robô: nunca contornar.

**Escopo e completude**
- **Completude acima de rapidez**: nenhum item se corta por prioridade de tempo ou economia de tokens; Gabriel "nunca pediu pressa".
- **Escopo exato**: pedido direto ou pergunta simples não vira análise extra, diff ou commit.
- **Branch com plano escrito executa sem pedir aprovação.**
- **Não inventar regra**: regra só existe se Gabriel a definiu; opinião do agente vai rotulada ("recomendação do agente, não é regra").
- Não reler o repositório quando um MD de execução já responde. Ordem de leitura: MDs → logs → código por último.
- Quando uma correção não nomeia o alvo (qual pasta/arquivo): **perguntar antes de agir**.

**Preservação**
- Nunca excluir arquivo de método sem aviso e permissão; nunca renomear pasta que ele conhece; acervo nunca vira resumo; nunca descartar link da fila ("a fila é de Gabriel"); merge é revisar e fundir, não só acrescentar; consolidar antes de acumular.
- Não mudar a hierarquia de dados de um esquema (sócio e dono são colunas de primeira classe no Finder).

**Eficiência**
- **Máximo na VM do Colab, mínimo local**; o agente **não espera a VM** (sem laços de `sleep`, vigias ou monitores); um item por vez; usar o script dono da operação em vez de montar `curl`/`ffmpeg` à mão.
- Regra de 15/10/2026: **VM nunca desliga quando a execução para no meio**; só com fila acabada ou com a palavra "desligar" do Gabriel (`MC/07`).

**Conteúdo e dados**
- **Zero dado de cliente no núcleo de método** (`[SLOT]`); handle de rede e nome de pessoa só em arquivos `PESQUISA_*`; mídia de terceiros nunca no Git.
- Todo material criado precisa ser **transferível** (nome descreve a técnica, não o nicho).
- Todo conteúdo público do Instagram que ele envia é 18+ por definição; rosto jovem não pausa; só sexualização de menor no que o método gera é proibida.
- Toda pasta tem um README explicando seus arquivos e conexões; conexão de API tem MD próprio.

**Contas e infraestrutura externa**
- Criar recurso ou fazer deploy em provedor externo (Vercel, GitHub, nuvem): **sempre perguntar a conta e confirmar a ação**, mesmo dentro de tarefa aprovada; CLI autenticada é acesso, não permissão. Nunca editar DNS ou dado de servidor sem necessidade absoluta e registrar em MD.
- Trocar a conta `gh` ativa é decisão do Gabriel.
- Gabriel desenha os fluxos do Sim Studio; o agente só transcreve para JSON, sem inventar arquitetura.

## 6. Regras operacionais multiagente (como a Sintetica trabalha com vários agentes)

Fonte: `MC/01` §1, §6, §7; `MC/06` grupo E.

- **Sem subagentes, nunca** (ferramenta Agent, nem em segundo plano): trabalho paralelo vira um prompt completo para o Gabriel colar em chat separado. Motivo registrado: subagentes rodam sem controle, não seguem as regras, criam outros subagentes, gastam tokens fora da conta e o aprendido fica preso na transcrição.
- **Papéis:** Diretor (Gabriel) · **Sessão de controle** (audita, divide em branches, escreve `DIVISAO_BRANCHES` e os prompts; não carrega execução pesada) · **Agente A** (executor de uma branch) · **Agente B** (leitor/verificador em worktree próprio) · **Agente de merge** (separado, no fim, só quando as branches terminaram).
- **Branch de execução** é conceito (um chat, uma pasta), com posse de caminhos **disjunta**; cada uma cria `EXECUCAO_<nome>.md` com `## RETOMADA` no topo, regravada a cada item; nunca edita arquivo geral da raiz.
- **Double Agent MD:** canal único A/B por branch (entradas A-0NN e B-0NN, zonas append-only, vocabulário fixo, data do relógio).
- **Git:** `git add -- <caminhos>` e `git commit -m ... -- <caminhos>`; nunca `git add -A`; nunca commit sem caminhos; nunca `git pull` no checkout compartilhado; `index.lock` = esperar; merge só por agente separado, no worktree da main; check-up ao fim de cada merge antes de apagar worktree ou branch. Commit durante o processo só em treino com VM; edição local de sistema/site/plataforma comita só ao fim da execução completa (exceções escritas: infra crítica e Finder).
- **Commit sobe no push de outra branch:** fato confirmado em 15/10 (9 commits de controle subiram no push da L13).
- **Ritual de abertura:** ler `CLAUDE.md` da raiz + do agente → MD de execução (RETOMADA) → última entrada do Double Agent → `git status -sb` e `git log -5` → só então logs e código.
- **Prompts de abertura prontos** para retomar uma branch do Prompt-Lens, abrir um chat do Zombee e abrir um test-run do Finder: `MC/00` §4.
- **Migração entre contas:** `MC/06` traz as memórias como regras curtas com o motivo; recriar uma por regra (kebab-case, Why, How to apply); as de "estado" envelhecem e devem ser conferidas no Git antes.
- **Hierarquia de fontes quando duas discordam:** (1) o que Gabriel diz agora, (2) arquivos do repositório, (3) este compêndio, (4) memória do modelo (rotulada como não verificada).

## 7. Linha do tempo da empresa (o que o Git e as fontes datam)

| Data | Fato | Fonte |
|---|---|---|
| set/2025 a abr/2026 | caso BrainTune (anúncios) | VCASOS BrainTune |
| 04/04/2026 | criado o Google Doc "ADs SJV" (modificado até 02/07/2026) | `logs/2026-09-27__gabriel__ads_sjv.md` |
| abr a set/2026 | 14 peças publicadas da SJV | VCASOS SJV |
| 20/09/2026 | `Initial commit` e estrutura do monorepo (Prompt-Lens 4.0 + `ig-extract`) | `git log` |
| 24–25/09/2026 | sessões Claude em nuvem (B8–B11, Finder test-run_1) | `git branch -a` |
| 25/09/2026 | decisão do Gabriel: contato de sócio vem de qualquer fonte aberta (Finder) | `MC/04` §1.8 |
| 27/09/2026 | agente Veluna criado (treino V1.0 "90%") | commit `8e384995` |
| 28/09/2026 | Veluna-Plataforma implantada na Vercel | `Veluna-Plataforma` git log |
| 01/10/2026 | ordem das etapas do Finder fixada | `MC/04` §3 |
| 05/10/2026 | "foque apenas nos prompts": geração nos geradores fica fora | `MC/05` §2 |
| 13/10/2026 | treino em VM do Colab; `test-run_2_predios` mesclado na main | `MC/02` §4; `MC/05` |
| 15/10/2026 | compêndio de continuidade; regra de commit por tipo de processo; regra "VM nunca desliga em parada"; regra n = 1 | `MC/00`, `MC/01`, `MC/07` |
| 15–18/10/2026 | merge geral das branches L8–L16G na main | `MC/08` |
| 19/10/2026 | main enviada ao GitHub (`8e9d604c`, depois `9783fddd`) com a palavra do Gabriel | `MC/08` |
| 20/10/2026 | worktree para montar o fluxo do Prompt-Lens no Sim Studio | `Fluxo_Sim_Studio/EXECUCAO...md` |

## 8. Lacunas a perguntar ao Gabriel

1. O PDF institucional da Sintetica tem 0 byte: existe outra versão? Quais serviços, preços e promessa comercial devem entrar no contexto?
2. Quem são os sócios/parceiros e qual o papel de cada um? ("KODA" aparece como titular da licença do IOCUS; quem é?)
3. Quais clientes estão ativos hoje e quais são só histórico? Em especial AureaCustodiaMVP, DOIZ e o cliente do recorte de prédios do Finder.
4. BrainTune e SJV são clientes da Sintetica ou negócios do próprio Gabriel? A documentação os chama de "casos reais do diretor"; BrainTune tem contas de anúncio com nomes que parecem do próprio Gabriel.
5. Quais contas de IA e de VM existem hoje (número de contas Claude, Grok, Gemini, Colab) e quem paga cada uma?
6. Onde estão as especificações perdidas citadas por outros projetos (por exemplo `agents/veluna/PLANOS/EXECUTIVO_plataforma_veluna.md`)?
