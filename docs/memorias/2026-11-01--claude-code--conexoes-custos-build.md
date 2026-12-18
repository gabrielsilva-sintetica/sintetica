# Conexões, custos e build — 01/11/2026 (chat de controle)

- Conexões: as 11 do painel (anthropic, anthropic-vega, colab, cursor, fly, github, google-drive, grok-bot, painel-api, supabase, vercel) deram `ok` no check do painel. O check de `grok-bot` só prova o token do Supabase; não prova os ouvintes.
- Ouvintes dos 4 bots centrais do Grok (`a2a ouvinte`): offline; só voltam com login do Gabriel no app do Grok na máquina do Grok, depois religar o `a2a ouvinte`. Não foi testado daqui.
- memoria:indexar: o Gemini recusa o lote de embeddings (limite do nível gratuito). Rodada de 01/11 ~19:50Z gravou 0; faltam ~1380 pedaços só com palavras (buscáveis, sem vetor). O script continua de onde parou na próxima rodada; repetir depois que a cota voltar.
- Custo (painel.llm_usage, 24h até 19:42Z): total US$ 14,55 em 620 chamadas. Chat Sonnet 5.5 US$ 8,98 (59 chamadas, até 12Z); Distilla em Opus 5.5 US$ 5,09 (17 chamadas, uma hora às 12Z — o código atual manda o Distilla ao Sonnet 5.5 alto; foi antes da correção); chat Haiku 5.5 US$ 0,47 (18 chamadas, de 18Z em diante, regra de 01/11); vps-claude-code, vps-gpt e spider-vps: US$ 0 (assinatura/VPS).
- Código (services/agente/src/camadas.ts): scout/worker/manager = Haiku 5.5 low; estrategista = Opus 5.5 low; distilla = Sonnet 5.5 high. Cache 1h: escrita 1,35M + leitura 15,4M tokens no chat Sonnet; leitura ≈ 11x escrita, o cache está batendo.
- Build: main = HEAD = fe185216; Fly v94 no ar (/healthz ok na Fly e na VPS), liberado depois do último commit de API; Vercel: último READY aa892fe3, os 4 commits depois (só API/env/Spider, sem mudança em apps/ ou packages/) ficaram CANCELED (build pulado), então o front publicado está alinhado.

## Segunda rodada (análise e testes)
- A "indexação de memória" usa a API do Gemini (gemini-embedding-001, nível gratuito, cota diária de ~1.000 pedidos), não o upscaling do navegador. Cota do dia gasta: volta em ~24 h.
- A VPS (~/build/sintetica) estava 1089 commits atrás; atualizada para a main (detached). Agente: typecheck limpo e 176/176 testes passando, na VPS.
- Leitura de repositório pela porta interna (/v1/interno, chave interna + sessão): tree, file, search e commits OK (0,3–0,9 s). `repo-md` (ler_md_repositorio, espelho em painel.continuity_docs) dá 404 para processo/*.md: o espelho só tem 6 arquivos do repo da Sintetica (todos o mesmo RCC, com caminho `../../../docs/...`). O Vega lê pelo GitHub com ler_arquivo_repo.
- llm_usage (desde 28/10): cache lido 82–92% por camada. Por chamada: Opus chat US$0,30, Sonnet chat 0,14, Haiku chat 0,026. Opus no chat só antes de 01/11. Dia 30/10 US$35,19; 31/10 US$9,45; 01/11 US$10,84 até 19:42Z. Uma delegação em Sonnet (US$0,66) deveria ser Haiku. llm_usage não guarda a conta da API, então não separa conta nova da atual.

## Teste real do Vega (pedido direto do Gabriel, 01/11 ~20h UTC)
- Turno real pelo chat (`/v1/painel/chat/threads/{id}/messages`, thread "Teste real do Vega (API nova)"): manager em Haiku 5.5, chamou `ler_arquivo_repo` (CLAUDE.md), respondeu certo (5 itens na Estrutura, sha do arquivo). 2 chamadas, cache lido 105 mil tokens (≈98% de acerto), custo US$ 0,0139.
- Conta: o boot do agente no Fly (v94) registra `contas_de_api: {vega: "nova", distilla: "atual"}`. O registro por chamada não guarda a conta, então a prova é o log de boot + a config; conferir no console da Anthropic (conta nova) que o gasto aparece lá.

## Método do Gabriel (01/11): o leitor entrega o exato
O leitor (CLI do Cursor ou worker de navegador, ex.: DeepSeek) lê repositório, banco, Spider e índices e entrega ao agente o material exato: arquivo, link, caminho, índice do que mais ler, toolkits, scripts, máquinas, VMs, workers e regras. O agente repassa aos Diretores/Gerentes só o que cada um precisa, e eles fazem o processamento pesado. Não é resumo. No teste real de hoje o Vega leu o arquivo ele mesmo (leitura direta); o fluxo leitor → ponteiros exatos → Diretores não foi verificado de ponta a ponta.
Também em 01/11: `EXECUTOR_MODELO_DISTILLA` do executor da VPS passou de opus para sonnet (env fora do Git); Edwin segue em sonnet no executor (regra pede Haiku).

## Modelos e esforço definidos pelo Gabriel (01/11, gravado e publicado)
- Vega (manager): Haiku 5.5 médio. Edwin: Haiku médio (executor). Distilla: Sonnet 5.5 médio (API e executor). Spider: Sonnet 5.5 baixo (API e executor). Estrategista: Opus 5.5 baixo (só consultar_opus). Scout e worker: Haiku baixo.
- Onde: services/agente/src/camadas.ts, services/executor-vps/src/config.mjs (EXECUTOR_MODELO_EDWIN=haiku e EXECUTOR_MODELO_DISTILLA=sonnet no executor-vps.env da VPS), services/spider/src (SPIDER_API_ESFORCO padrão low; /opt/spider editado igual). Commit 0e0ed0ee; Fly redeployado; executor e Spider reiniciados.
- Conferido ao vivo: evento do Vega mostra haiku-5-5 effort medium. O deploy mudou a BASE e regravou o cache uma vez (US$ 0,09).

## Verificação do aviso do método (01/11, ~20h30 UTC, turnos reais do Vega em Haiku 5.5)
- Banco: `painel.avisos_do_metodo` versão 2 ativa, com o item 6a e o ponteiro ao 09; versão 1 inativa.
- Pergunta sobre o método: o Vega respondeu com o leitor (CLI do Cursor, workers no navegador, Gemini), o repasse do exato e "não testei" quando não testou. Custo US$ 0,0087.
- Tarefa de leitura de repositório: o Vega foi pelo índice (`achar_no_repo`), mandou ao `repo_pelo_cursor`, a entrega do Cursor veio dizendo que não teve acesso ao repositório e ele confirmou direto num arquivo pequeno, dizendo o que não confirmou. Custo ≈ US$ 0,13. Achado: a leitura via Cursor falhou nesse teste (ver sessão cursor-cli-garantia).

## 02/11: hierarquia, VPS e pendências resolvidas
- `processo/10_HIERARQUIA_E_TERCEIRIZACAO.md` (hierarquia, terceirização L6, camadas, fluxo, multiplicidade e §7 A VPS: serviços, fila por tipo com modelo/esforço, como operar), ligado ao `processo/09` §H. O aviso curto (`aviso-do-metodo.txt`) não foi alterado: testes comparam cópias exatas.
- Mapa das conexões: seções `cursor-sintetica` e `cursor-cli` criadas; testes do agente na VPS 191 de 191.
- `llm_usage.conta` já existe (migration 20261101050050_painel_llm_usage_conta): vega e spider (conta nova), distilla (conta atual), assinatura (VPS).
- Indexação de memória: a cota do Gemini voltou; `memoria:indexar` gravou vetores em loop na VPS (log `~/memoria-indexar-02-11.log`); sobra continua buscável por palavras.
- Enviado às sessões com contexto: BASE com 09 e 10, correção do "leitor" e modelos antigos, turno real da Distilla (aviso-no-cache); leitura do Cursor que voltou "sem acesso ao repositório" (cursor-cli-garantia).

## 02/11: BASE com 09 e 10 e leitura via Cursor verificadas
- Sessão do cache (commit 1f922e64): processo/09 e 10 na camada média da BASE do Vega e na estável da Distilla; modelos antigos corrigidos; "leitor" definido no papel do Vega. Nota dela: `invocar_distilla` em produção manda à fila da VPS (Claude Code), então a DISTILLA_BASE só vale se o laço da API voltar a ser usado.
- Sessão do Cursor (commit 8314505d): `repo_pelo_cursor` agora vai pela fila da VPS (cursor-leitura/cursor-codigo, CLI `agent`), sem API nem Cloud Agent.
- Meu teste real no chat (Haiku, US$ 0,023): pedido de arquivos de services/executor-vps/src sobre roteamento por tipo; o Vega usou achar_no_repo + repo_pelo_cursor e devolveu caminhos e linhas exatos (config.mjs, laco.mjs, claude.mjs, gpt.mjs).

## 02/11: espelho de MDs e pasta 05 do Drive
- `scripts/painel/espelhar_mds.mjs` + `espelho-de-mds.timer` (a cada 10 min na VPS, `services/executor-vps/deploy/`): 1074 MDs do repositório em `painel.continuity_docs` (kind por pasta, versão nova só quando o texto muda). Provado em produção: `/v1/interno/repo-md` devolveu 200 para processo/09, 10, 03_SESSION_END e CLAUDE.md, e um turno real do Vega usou `ler_md_repositorio` em processo/09 (a primeira tentativa dele usou `ler_arquivo_repo`, porque a ferramenta estava adiada; pedindo para buscá-la, funcionou).
- Drive pasta 05 (scripts em `scripts/painel/drive-pasta-05/`): ÁUREA (2 MDs de execução do repositório + contexto), IOCUS (MD de execução e memória da remodelagem + contexto), K2CON e DOIZ (contexto) subidos com md5 conferido e listados no Doc `01 Índice de arquivos`. JSON de agentes já estavam nas últimas versões. Não subi scripts do kit da Via Permuta (build.py, e2e.mjs, testar.mjs, validar.py): decisão minha, o Gabriel pode pedir.

## 02/11: ler_md_repositorio no núcleo de ferramentas do Vega
- Problema: a ferramenta era adiada e o Vega dizia que ela não existia, caindo em `ler_arquivo_repo` para MDs. 1ª tentativa de correção (instrução no papel, `papeis.ts` item 11): não bastou (1 de 1 turno ainda usou `ler_arquivo_repo`).
- Correção: `ler_md_repositorio` no `NUCLEO_DE_FERRAMENTAS` (21 ferramentas, `nucleo.ts`); `cache:atualizar` (BASE igual, sha 82528e149def); deploy no Fly e `painel-agente` da VPS recompilado e reiniciado (commit bc5e7104). A 1ª chamada regravou ~134 mil tokens (US$ 0,146, esperado); as seguintes leram ~133 mil.
- Prova (3 turnos reais, Haiku): 2 pedidos neutros de MD (processo/base_standard_rituals_v2/02.11 e docs/memorias/...) foram direto em `ler_md_repositorio`; o 3º, com "lendo o arquivo" no pedido (processo/09), usou `ler_arquivo_repo`. Vale ~2 de 3; a escolha ainda depende do pedido. O espelho devolve o commit em que o texto foi espelhado (ex.: 2fe4ea8), não o da main.

## 03/11: regras do Gabriel por extenso no papel e na memória do Vega
- Texto canônico: `docs/integracoes/regras-do-gabriel-para-o-vega.txt` (só o que ele falou: processo/06 a 10); cópia exata em `services/agente/src/regras.ts` (teste em `test/metodo.test.ts`), anexada ao papel do manager em `papeis.ts`. Item 11 do papel: `ler_arquivo_repo` só para arquivo que não é MD, MD sempre por `ler_md_repositorio` (que está no núcleo desde 02/11), Cursor pela CLI, nunca pela API.
- Memória fixa: `scripts/avisos/gravar-regras-na-memoria.mjs` gravou 16 entradas (`regras-do-gabriel:<projeto>:vega`, fonte=metodo) em painel.memoria e deu vetor às 48 entradas fixas (16 regras + 32 do aviso). Sem vetor elas perdiam para os pedaços dos MDs na busca (ordem por vetor primeiro).
- Publicado: testes do agente na VPS 192 de 192, Fly v107, painel-agente da VPS recompilado (commit 0495ddc0 e seguintes).
- Provas (Haiku, turnos reais): "no repositório, lendo o arquivo processo/09" → `ler_md_repositorio` (2 vezes); arquivo `.mjs` → `ler_arquivo_repo`; `lembrar` achou "Regras do Gabriel (por extenso)" nos projetos painel-a2a e iocus (a entrada de `geral` vem primeiro); "posso dizer que o WhatsApp funciona?" → "não testei". Uma resposta ainda dizia que a ferramenta era adiada: texto do papel corrigido e republicado.

## 03/11: troca de contas e registro de tarefas (contrato `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`)
- Principal = `grok-1` (sem créditos, `limit_reached`, renova 05/11); secundária = `grok-2` (logada no navegador). Frase do Gabriel: "A conta que acabou créditos é a Grok 1".
- Banco (migration aplicada, conferida por mim na VPS): `contas_ativas` (diretor/grok já em grok-2/secundaria), `registro_tarefas`, `atlas_auditoria` (1 troca de conta e 2 limpezas diárias de teste registradas). Cinco bots `-b` registrados com `account_label` grok-2 e grupo secundaria; os 5 originais marcados grok-1/principal.
- Atlas (`services/agente/src/atlas/`): rotinas por RPC, simulação viva em 3 rodadas, 212 testes na VPS; deploy no Fly feito por outra sessão (spider-gerenciado), não verificado por mim.
- Workers e Colab: `a2a andamento|worker link|abrir|listar` e `colab job upsert --registro`; CLI 93/93 na VPS; registro real x3 com dados de teste apagados.
- Bloqueio que só o Gabriel resolve: cada bot `-b` precisa do `.env` (Supabase, GitHub) e agente nenhum digita chave; foi criado no Grok só um bot em branco ("Grok Machine B"), sem prompt colado. Sem os bots vivos nada foi testado com eles (ouvinte, rotina diária, `continuidade/grok/<slug>.md`).
- Achado: `register_grok_bot` põe status online; o painel mostra os 10 bots como online sem estarem (indício falso).

## 03/11: Atlas acordado por timer na VPS (decisão do Gabriel: "Timer na VPS")
- O Atlas no Fly dorme (`auto_stop_machines`, `min_machines_running = 0`), então a verificação de contas (5 min) e as rotinas dele só rodariam com tráfego. `atlas-verificar.timer` (VPS, `services/executor-vps/deploy/`) chama `scripts/atlas/verificar.sh` a cada 5 minutos: `POST /rotinas/verificar` com `ATLAS_MCP_TOKEN` do `painel-prod.env` da VPS (valor fora do Git; log em `~/.a2a/atlas-verificar.log`). Primeira chamada real: HTTP 200 `{"trocas":[],"sem_destino":[]}` (nada a trocar: o grupo Grok já está no secundário).
- A limpeza diária das 23h50 segue no timer `atlas-limpeza-diaria` (direto no banco). O fly.toml do Atlas ficou como está (decisão: sem máquina sempre ligada). Custo: o Atlas ficará acordado boa parte do tempo pelas chamadas de 5 minutos; o efeito no custo do Fly não foi medido.

## 03/11 (noite): Grok Bots do grupo secundário configurados pela sessão de controle
- Webhooks dos 5 bots -b (dados pelo Gabriel) gravados no cofre `webhook-ciclo-<slug>-b` com `a2a acesso gravar` (valores só no cofre). Teste real: HTTP 200 nos 5 e `last_seen_at` mudou em 4 (a Cobaia não gravou nada, a rotina que recebeu foi a "Webhook do Atlas").
- Mensagem de atualização enviada pelo navegador logado (grok-2) a cada bot: CLI 1.17.0, prompt novo, rotina "Observação" no lugar do "Ciclo A2A". Resultado lido nas respostas deles: VEGA Retro B (CLI 1.17.0, ouvinte entregou um evento `--so-local`, webhook mantido), Task Giver B e VEGA Chat B (rotina antiga apagada), Grok Machine B (ouvinte só nos 5 -b), Cobaia (ciclo de 5 min pausado, memórias diárias criadas).
- Efeito colateral: ao apagar a rotina antiga, os webhooks do Task Giver B e do VEGA Chat B deixaram de valer (HTTP 401 "Invalid API key" na checagem posterior). Pedido: ligar o webhook na rotina nova; o Gabriel copia a URL e a chave novas e elas vão ao mesmo rótulo.
- Respostas dadas aos bots: ouvinte só acorda os -b (grok-1 sem créditos até 05/11); memórias diárias com push direto na main só do arquivo do bot; instalar a CLI do Cursor pelo Grok Machine B (cursor-2, cursor-1 reserva); apagar só o registro duplicado do Colab; nunca repetir valores do cofre.
- Achados: `a2a acesso listar` imprime senhas em texto puro (correção pedida à sessão ouvinte-emissor); os bots -b sobrescreveram chaves de `ambiente-do-grok` do principal (os principais regravam ao voltar); as chaves do `.env` ficaram em texto aberto nos chats dos bots (o Gabriel colou).

## 03/11 (madrugada): teste real de despertar dos 5 bots -b
- Comando de teste pela fila (`a2a falar`, tag `dsp022629`) + disparo do webhook de cada bot (lido do cofre com `--revelar`). Resultado no banco: os 5 acordaram, executaram `date -u; hostname`, soltaram um evento com `--so-local` (entregue pelo ouvinte) e responderam com `a2a responder` e `ack done`; comando criado às 05:26:30Z, entregue em 3 a 16 s, fechado em 12 a 28 s. Todos responderam na VM `grok-bot-vm-524732823` (a do grupo secundário). Consulta: `painel.commands` (status, delivered_at, acked_at, finished_at), `painel.events` (summary `despertar-teste <tag> <slug>`) e `painel.agent_messages` (`despertar-ok <tag> <slug> ...`).
- Preparada a atualização dos bots principais (grok-1) para 05/11: `agentes/grokbot/frota/principal/ATUALIZACAO_QUANDO_A_GROK1_VOLTAR.md`.

## 03/11 (noite): pendências do check-up do Grok Machine B resolvidas e bots parados
- Keystore do Android: o arquivo em base64 saiu do campo `tutorial` (texto aberto) para o Vault, rótulo `android-keystore-arquivo` (sha256 conferido ao reler); o `tutorial` do `android-keystore` ficou só com as instruções de restauração; nenhum `tutorial` do cofre tem mais base64. O build (`scripts/android/build-apk.sh`) lê `~/.sintetica/android/keystore.properties`, o cofre é só cópia.
- Supabase CLI: nenhum token existe em lugar nenhum; nenhum fluxo dos bots usa a CLI (usam A2A_SUPABASE_*). Decisão registrada: item opcional/sem uso. Cron na máquina do Grok: não instalar, porque `varredura-saude.timer` e `relatorio-custo.timer` já rodam na VPS. Drive da conta pessoal: intencional (memória google-drive-oauth-painel).
- 43 comandos obsoletos (avisos gerais e self_update) dos 5 bots principais expirados; 41 (message, ask, machine_job) aguardam a volta da grok-1.
- Achado: as rotinas "Observação" dos 4 bots -b pararam de gravar às ~20:08Z de 03/11 (17:08 BRT); comando 460 (decisões ao Grok Machine B) ficou `pending` mesmo com o webhook devolvendo 200. Causa não confirmada (a conta grok-2 pode ter batido o limite, ou as rotinas/ sessão caíram); o navegador embutido do Grok está deslogado, então não vi a tela.
