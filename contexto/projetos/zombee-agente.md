# Zombee — agente conversacional (método + casos DOIZ-SDR)

> Método da Sintetica para construir agentes de WhatsApp no Sim Studio ("a LLM interpreta; a Function decide"), mais o primeiro agente novo sob medida: o SDR da DOIZ Life.

Atualizado em 2026-10-20. Fonte: leitura dos MDs do repositório e `git log` (somente leitura).

## Resumo

- **Zombee não é um chatbot nem um código de agente.** É um **método** (pasta de conhecimento) para construir agentes conversacionais operacionais: WhatsApp + planilha/CRM/API, orquestrados no **Sim Studio** (fluxos em JSON).
- Nasceu de três agentes de produção do Gabriel: **São José Viagens** (maior volume de vendas, logs de atribuição CTWA), **IOCUS Park** (cascata leitor → estrategista → redator) e **Via Permuta MVP-4** (23 guardas nomeadas, grupo + privado, idempotência).
- Regra-mãe: **"A LLM interpreta; a Function decide."** Status, gravação, roteamento e envio saem de campo tipado (booleano/enum) lido por Condition/Function, nunca de texto livre do modelo. Filosofia: "conferidor e interpretador primeiro; ator autônomo só depois".
- Dois usos: (1) **agente comercial 1:1** (modelo IOCUS/São José) e (2) **agente controlador de operação** (modelo Via Permuta: um evento dispara cascata para várias pessoas/sistemas).
- O CRM próprio do Zombee é **outro repositório** (`Zombee-Plataforma`, ver `zombee-plataforma.md`). O catálogo de casas da DOIZ está descrito em `doiz-catalogo.md`.
- O nome "ZomBee" também é, na **Máquina de Vendas**, o agente classificador comercial (origem `agente_zombee`, saída `ZombeeOutput` com `intent`, `should_handoff`...). Ver "Conexões".

## Status

- **FEITO (commitado em 2026-10-15, main do VELUNA; 7 commits em `agents/zombee`, o primeiro de 2026-09-27):**
  - Método `METODO/00` a `07` (arquitetura canônica, prompts, guardas, telemetria, procedimento, abstração de provedor, dashboard/notificação), atualizado em 08/10 com o MVP-4 do Via Permuta.
  - Fluxos de produção reescritos em JSON limpo com `[SLOT]` (`_fontes/fluxos/reescritos/`), mais 4 PDFs de infográfico.
  - Skills do Sim Studio (9 `simstudio-*` + `periskope-api`) em `agents/zombee/.claude/skills/`.
  - Catálogo extraído do código oficial do Sim: 364 blocos, 509 triggers; 303 + 71 `API.md` de integrações/triggers; `TIPOS_DE_CAMPO.md`; `API_V2_ENDPOINTS.md` (303 endpoints).
  - Branches 2, 3 e 4 (provedor, plano do CRM, logs/dashboard) e as 6 branches de construção do CRM (A-F, mescladas no `Zombee-Plataforma`, 2026-09-28).
  - Reconstrução dos 3 agentes de produção a partir dos reescritos (2026-10-12): validação offline sem erros, 100% de blocos e arestas.
  - **DOIZ-Treinamento**: 234 casas + a 513 (só no Instagram) com docs 01/02/03 e mídia no Drive; conferência de IDs 702/702 (12/10).
  - **DOIZ-SDR v1**: 20 blocos, 21 arestas; 60 verificações de Function passam; índice de 234 casas gerado e publicado no Drive (14/10). Existe também `fluxo/doiz-sdr-v2.json` (arquivos de 18/10).
- **EM ANDAMENTO / AGUARDANDO O GABRIEL:**
  - DOIZ-SDR: **aguarda o import no Sim Studio e o CSV do primeiro teste real**. Nenhum JSON gerado pelo método foi aceito pelo Sim ainda (`import-preview`/`dryRun` não rodados, sem chave de API).
  - Decisões do Gabriel e avisos à DOIZ (pinos de mapa) listados em `test-runs/DOIZ-Treinamento/RETOMADA.md` (itens 5-E e 5-F).
- **PLANO / NÃO FEITO:**
  - Branch 5 (`BRANCH_agente_referencia_zombee.md`): agente de referência somando o melhor dos 3 fluxos — pendente.
  - Branch 1 (fluxos-base importáveis) — deliberadamente não executada.
  - `PROPOSTA_EXTENSAO_TELEMETRIA_04.md` ainda não aplicada ao `METODO/04`.
  - Lote 04 de `_fontes/apis-simstudio/` (fireflies a google_tasks) sem a revisão extra com OpenAPI de GitHub/GitLab.
- **Git:** `git status` limpo para `agents/zombee` no worktree `C:\dev\VELUNA-wt-main` (branch `main`). Último commit do Zombee: 2026-10-15 ("treinamento DOIZ e agente SDR"). Mudanças posteriores do repositório (até 19/10) são do Prompt-Lens, não do Zombee.

## Negócio e pessoas

- **Dono do método e do Zombee:** Gabriel (diretor da Sintetica). Todas as decisões de fluxo vêm dele; o agente de IA "não desenha a lógica por conta própria", confirma a estrutura com ele.
- **Cliente do caso DOIZ-SDR: DOIZ Life** (site `doiz.life`, Instagram `@doiz.life`, ~17,6 mil seguidores em 09/10/2026). Plataforma que aluga **casas de luxo/temporada no Nordeste** (Preá-CE, Trancoso-BA, Arraial d'Ajuda-BA, Santo André-BA, Praia do Forte-BA e outras). Há 234 casas no site: **231 parceiras** (dono particular; data e horário dependem de confirmação com o proprietário) e **3 exclusivas** da DOIZ (Botanik Preá, Vila Maya, Maraú 516). Nos docs, a DOIZ é "caso nomeado de cliente"; nome de contato/responsável na DOIZ **não aparece** nos MDs lidos.
- **Clientes de origem do método:** São José Viagens, IOCUS Park, Via Permuta (dados concretos viram `[SLOT]`; ver "Riscos").
- **Lead da DOIZ** (cliente final) conversa 1:1 no WhatsApp; grupos são ignorados. Um **atendente humano** da DOIZ assume quando falta informação ou na hora de confirmar data.

## Stack e infraestrutura

- **Orquestrador:** Sim Studio (open source `simstudioai/sim`; fluxos em JSON; blocos Agent, Function, Condition, Memory, Webhook, Drive...). Export do Sim **omite** credencial, `spreadsheetId` e nome de aba (passos manuais do Gabriel).
- **WhatsApp (provedores não oficiais):** **Periskope** (usada no DOIZ-SDR; envio provado, skill `periskope-api`) e **UAZAPI** (recomendada como principal na comparação de 27/09: filtro de webhook na origem, CTWA nativo, custo menor em multi-cliente). Camada de abstração em `METODO/06` (contrato canônico + guarda contra `@g.us`). Risco de ban: médio-alto (Periskope) e alto (UAZAPI).
- **Modelos do DOIZ-SDR:** leitor `gemini-2.5-flash` (com ferramenta Google Drive), estrategista `gpt-5.4-nano`, redator `glm-5.2` (temperaturas 0.2 / 0.3 / 0.7). Escolhas do agente de IA, ajustáveis pelo Gabriel.
- **Dados:** Google Drive (docs 01/02/03 por casa, mídia, índice de texto público por link) via Drive para computador sincronizado em `C:\dev\Zombee Agents\DOIZ`; Google Sheets nos agentes de produção.
- **Scripts:** Python (extração do site Webflow, Pillow no venv, OpenStreetMap/Overpass, dHash de duplicatas) e Node (`reconstruir-fluxo.mjs`, `validar-fluxo.mjs`, `testar_funcoes.mjs`).
- **Telemetria canônica:** `zb_eventos`, `zb_lead`, `zb_atribuicao`, `zb_conversao` (chave `lead_id` = telefone normalizado), destino: API do CRM interno.

## Estrutura do repositório

Pasta: `C:\dev\VELUNA-wt-main\agents\zombee` (monorepo VELUNA, pode ser aberta sozinha como projeto).

- `COMO_LER_E_BUSCAR.md` — MD mestre: ordem de leitura e hierarquia de fontes (catálogo > docs oficiais > API.md > skills > METODO > fluxos > memória).
- `CLAUDE.md`, `README.md`, `GUIA_DO_PROJETO.md` — regras, mapa e guia para usar a pasta sozinha.
- `METODO/00..07` — o treinamento.
- `PLANOS/` — prompts de branch e `00_indice.md` (mapa de status das branches 1-26).
- `HISTORICO_EXECUCAO.md` (sessões 1-4) e `LOG_EXECUCAO.md` (só a pesquisa Periskope x UAZAPI).
- `.claude/skills/` — 9 `simstudio-*` + `periskope-api`.
- `_fontes/` — `fluxos/` (dissecação e `reescritos/*.json`), `contexto/` (Sintetica/Máquina de Vendas, Periskope x UAZAPI), `grok/` (lições destiladas), `apis-simstudio/`, `simstudio-catalogo/`.
- `test-runs/` — `Skill-*` (logs das branches 7-14), `DOIZ-Treinamento/`, `DOIZ-SDR/`.
- Há também cópia do monorepo em `C:\dev\VELUNA` (branch `prompt-lens/lote2-branchA`), com `multi_agent_continuity/03_ZOMBEE.md` (resumo de continuidade de 15/10). Existe `.agents/skills/` na raiz do monorepo com cópia **desatualizada** das skills: não usar.

## Como funciona (glossário)

- **Seis responsabilidades de um agente:** ingestão, normalização, resolução de identidade, interpretação, decisão/persistência, devolutiva.
- **Cascata leitor → estrategista → redator** (padrão IOCUS): leitor extrai dado sujo em JSON; estrategista decide; redator só escreve com o que pode citar. Evita o modelo citar preço/vaga errados.
- **Triagem determinística antes do 1.º Agent** (padrão Via Permuta): allowlist exata, grupo ignorado, eco do bot, mídia sem texto, idempotência (`data.unique_id`).
- **Trava humana / transbordo:** o bot não fecha negócio sozinho; "handoff" para humano só dispara com sinal explícito (campo tipado), nunca pela mera completude. No CRM, ganho/perdido exige confirmação humana (`DEAL_STAGE_REQUIRES_HUMAN`, HTTP 403). No DOIZ-SDR o campo `enviadaPorHumanoNoCelular` já existe em `extrairDadosWpp`, **mas o Condition que desliga o bot quando o humano assume ainda não foi feito**. Kill-switch de conversa pode viver como mensagem na memória (Via Permuta).
- **Fluxo do DOIZ-SDR:** webhook Periskope (só `message.created`) → `extrairDadosWpp` (telefone canônico 13 dígitos = `lead_id`/`conversationId`) → Condition: mensagem do bot grava `[bot]`, do cliente grava `[cliente]` → memória + índice de casas (Function baixa texto do Drive) → `prepararContexto` → `leitorContexto` → `calcularPendencias` (ordem: casa → evento → experiência → pessoas → região → datas) → `estrategista` → `prepararParaRedator` (valida casa/fotos/mapa; monta pacote limpo) → `redator` (1 ou 2 mensagens) → fotos (máx. 4, `lh3...=w640`) → envio via Periskope `send-sync`.
- **O redator nunca escreve link**: o link do mapa é anexado pela Function só se `mapa_confiavel`; sem isso vira item "endereço exato" para o atendente. Se perguntarem se é robô, responde com honestidade que é o atendimento virtual e que um humano pode assumir.
- **Docs por casa:** DOC01 (fatos), DOC02 (análise e como vender; índice das fotos), DOC03 (público e região; hipóteses, vai para `notas_internas`, nunca ao redator).
- **`[SLOT: NOME]`:** marcador para dado de cliente ou segredo; a estrutura é método, o dado é slot.
- **Entrada dual:** chat de ensaio primeiro, webhook de produção depois (troca de variáveis, não redesenho).

## Conexões com outros projetos da Sintetica

- **Zombee-Plataforma** (`C:\dev\Zombee-Plataforma`): CRM próprio, implementa `PLANOS/EXECUTIVO_crm_plataforma.md`; o agente grava/lê por API (`/api/v1/crm/ingest-event`, `/crm/conversion`, webhook de mensageria). Ver `zombee-plataforma.md`.
- **Máquina de Vendas** (`C:\dev\Maquina_de_Vendas`): o Zombee é "o componente conversacional" do produto maior. A Máquina já declara `agente_zombee` como origem de evento e `zombeeAdapter.ts` (classificador por palavra-chave, provisório) com assinatura definitiva `ZombeeInput`/`ZombeeOutput`. **Mesma lógica "roxo é a máquina, branco é uma pessoa"**: na Máquina é a regra semântica da paleta (`actor`: system/agent/human/rule); no `Zombee-Plataforma` repete-se em `--auto` (roxo) vs `--human` (branco) no chat embutido. Mesmo trio de travas: a classificação sugere, a função aplica, a pessoa confirma ganho/perdido. Erro de arquitetura já pago duas vezes: o CRM foi construído dentro da Máquina e teve de ser extraído para repositório próprio.
- **Veluna / monorepo VELUNA:** hospeda a pasta; regras do `CLAUDE.md` da raiz valem junto (não commitar sem pedir, não `git add -A`).
- **Finder / Prompt-Lens:** no mesmo monorepo; o Finder é o caminho caso o Zombee precise "quem abordar" (campo `playbook?` do `ZombeeInput` é a costura). Sem integração construída.
- **IOCUS_Park** (`C:\dev\IOCUS_Park`): fonte do padrão leitor-estrategista-redator.
- **Sintetica (empresa):** o PDF institucional estava com 0 byte quando o método foi montado; o posicionamento comercial não está nos repositórios.

## Ativos reutilizáveis

- `METODO/` inteiro; catálogo de guardas (`METODO/03`, 20+ nomeadas) e modos de falha confirmados.
- Fluxos reescritos em `_fontes/fluxos/reescritos/*.json` + `reconstruir-fluxo.mjs`/`validar-fluxo.mjs` (geram e validam export do Sim offline).
- Catálogo do Sim (`_fontes/simstudio-catalogo/`) e 374 `API.md`.
- Skill `periskope-api` (envio de texto e imagem provado em 14/10/2026).
- Padrão de treinamento com dados do cliente (scripts em `DOIZ-Treinamento/scripts`: listar, extrair, baixar/validar fotos, folhas de contato, mapa, OSM, duplicatas por dHash, verificação MD5).
- `testar_funcoes.mjs` (testa Functions fora do Sim) e `gerar_indice.py`.
- Procedimento de edição de Google Doc via conector (ler → criar novo → mover antigo para `_versoes-antigas`).

## Riscos, dívidas e pendências

1. **Nada foi aceito pelo Sim Studio ainda** (import-preview/dryRun nunca rodados). O primeiro agente novo é o primeiro teste real do método.
2. **DOIZ-SDR v1/v2:** colar o token Periskope nos três blocos de envio (revogar o que apareceu nos logs), ligar contas do Drive, cadastrar webhook. O briefing cita que o token apareceu em log: tratar como vazado.
3. **Riscos não provados:** ferramenta + saída estruturada no Gemini; formato de saída do Memory `get`; `{{PERISKOPE_TOKEN}}` dentro de código; rajada de mensagens (3 mensagens = 3 execuções paralelas).
4. **Falta no DOIZ-SDR:** desligar o bot quando humano assume, aviso ao atendente (`METODO/07`), telemetria `zbLog`, tratamento de áudio/imagem, metodologia de vendas (slot `METODOLOGIA_DE_VENDAS`), filtro de índice por região (~35 mil tokens enviados por mensagem).
5. **Dado de cliente nomeado** (São José, IOCUS, Via Permuta, DOIZ) vive no repositório do monorepo; a regra é só nos `test-runs/` e `_fontes/`. Os exports originais do Sim contêm token Periskope em texto puro e telefones: ficam fora do repositório. Histórico de que a senha do CRM da São José estava em texto puro em 7 Functions (trocada por `[SLOT]`).
6. Risco regulatório/operacional dos provedores não oficiais (ban do número); sem validar HMAC no webhook (Periskope não documenta; UAZAPI valida por token no corpo).
7. 101 casas do índice com `PESSOAS=n/i`; muitos pinos de mapa genéricos (lista em `PINOS_PARA_DOIZ.md` para pedir à DOIZ).
8. Pendências de documentação: Lote 04 das `API.md`; `PROPOSTA_EXTENSAO_TELEMETRIA_04`; Branch 5.

## Onde ler mais

- `C:\dev\VELUNA-wt-main\agents\zombee\COMO_LER_E_BUSCAR.md` (ler primeiro)
- `C:\dev\VELUNA-wt-main\agents\zombee\GUIA_DO_PROJETO.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\CLAUDE.md` e `README.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\METODO\00_o_que_e_zombee.md`, `01_arquitetura_canonica.md`, `03_guardas_e_robustez.md`, `06_abstracao_de_provedor.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\HISTORICO_EXECUCAO.md` e `PLANOS\00_indice.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\_fontes\contexto\sintetica-e-maquina-de-vendas.md` (seção 7: ganchos do Zombee) e `periskope-vs-uazapi.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\test-runs\DOIZ-SDR\BRIEFING.md` e `EXECUCAO.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\test-runs\DOIZ-Treinamento\RETOMADA.md`, `README.md`, `EXECUCAO.md`
- `C:\dev\VELUNA\multi_agent_continuity\03_ZOMBEE.md` e `05_ESTADO_EM_15-10-2026.md` (seção 3)
