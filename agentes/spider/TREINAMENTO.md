# Treinamento do Spider: playbook de debugging e plano de cache

> Cada linha vem de um incidente ou medição real do repositório (fonte entre parênteses). Fato técnico, não proibição (R13). **Ao resolver um erro novo, acrescente a linha** (sintoma, causa, checagem, conserto, fonte e data). Ordem: tente o código antes de abrir IA.

## 1. Como diagnosticar (ordem)
1. `node scripts/eficiencia/varredura-de-saude.mjs` (SQL, segundos): o que está preso, atrasado, frio ou fora do normal.
2. Cada achado tem `conserto`: `codigo:*` o script aplica com `--consertar`; `ia` vem para quem está lendo.
3. Ler o estado antes de mexer (`a2a ...`, SQL de leitura). Fato medido: o modo automático costuma negar escrita em produção ("Production Deploy"); quando acontecer, avisar o Gabriel na hora com o comando pronto (R7).
4. Registrar o que resolveu aqui e em `docs/memorias/` (R11).

## 2. Catálogo de falhas conhecidas
### Cache e custo do Vega
| Sintoma | Causa provável | Checagem | Conserto |
|---|---|---|---|
| Conversa nova com `cache_read = 0` e `cache_write` ~200 mil | algo antes do system mudou: lista de ferramentas, modelo ou BASE | `llm_usage` da 1ª chamada; `tools` da chamada; `BASE.meta.json` | restaurar a lista fixa de ferramentas; mudar BASE só em lote (`npm run cache:atualizar -w @sintetica/agente`) (memória 2026-10-30 cache-e-modelos-do-vega) |
| Várias conversas frias seguidas depois de deploy | primeiro uso regrava a BASE; disparos simultâneos regravam N vezes | contar chamadas com `cache_write > 100000` na mesma hora | disparar o primeiro, esperar ~15 s, disparar os outros (nota do Edwin, 30/10) |
| Conversa fria logo depois de um deploy que criou ferramenta | ferramenta nova fora do núcleo sem `defer_loading`, ou descrição de uma ferramenta do núcleo mudada (medido em 30/10: 5 conversas frias em 4 h, US$ 4,35, uma por deploy) | `services/agente/src/tools/nucleo.ts`: a ferramenta nova está fora da lista? `ferramentasParaApi()` marca `defer_loading` nela? | ferramenta nova fica fora do núcleo (adiada, achada pela busca); mudança no núcleo só junto de `cache:atualizar` |
| Ligar a web mudou o custo | lista de ferramentas diferente por conversa | ferramentas de `anexos.ts` e `loop.ts` | web e código sempre declarados; opção vai como `<opcoes_da_mensagem>` na mensagem |
| `cache_read` cai a 0 depois de horas sem uso | TTL de 1 h; renovador só até 6 h sem uso | `cache-do-vega.json` no volume do Fly | juntar pedidos; conversa depois de 6 h parada começa fria |
| Esforço mudou e o cache continuou | esforço não invalida o cache da BASE | (medido 30/10) | nada a fazer |
### Deploy e produção
| Sintoma | Causa provável | Checagem | Conserto |
|---|---|---|---|
| Manual de Bordo sumiu do ar depois de deploy | deploy a partir de árvore velha (v39) | `git log origin/main..HEAD`; versão no Fly | `git fetch origin` e `git merge origin/main` imediatamente antes do deploy |
| `infra/deploy.sh` responde `unauthorized` | `FLY_API_TOKEN` exportado (token de app não lista apps) | `env \| grep FLY` | `unset FLY_API_TOKEN` e usar o login do flyctl |
| Aplicar migration sem a senha | — | `~/.sintetica/painel-prod.env` | `npx supabase@2.121.0 db push --db-url "$PAINEL_DATABASE_URL" --yes` |
| SDK recusa chamada sem streaming com `max_tokens` alto | limite do SDK (~21 mil) | erro no log do agente | `max_tokens` do estrategista em 16 mil |
### Fila e Grok Bots
| Sintoma | Causa provável | Checagem | Conserto |
|---|---|---|---|
| Comando some, bot não vê | `pull_commands` marca `delivered`: quem só observa roubou o comando | status do comando | quem observa usa `peek_commands`; reenfileirar |
| Bot não acorda na hora | rotina do Grok tem mínimo de 5 min; não há API da xAI para mandar mensagem | ouvinte da fila (`a2a ouvinte`) | webhook nos Diretores e no Cobaia; ouvinte acorda os bots de tarefa |
| Agente em `busy` sem sinal há horas | sessão importada em lote como retrato (início = fim) ou bot que parou | `saude_varredura` (`agente_preso`) | `--consertar` (marcar offline); retrato < 5 s não conta como execução |
| Pedido a Diretor demora | latência média 22 min (canal assíncrono) | `a2a metricas --dias 14` | paralelizar, não esperar em fila |
| Painel A2A (Windows) aberto pelo instalador não grava `registro.log` | `registrar` não criava a pasta de `userData` e engolia o erro; instância duplicada saía sem log | `apps/desktop/src/main.js`, `lib/configuracao.js` | `anexarRegistro` com `mkdirSync` recursivo e log na saída por trava de instância (31/10, branch `vps/win-log-pelo-instalador`) |
| `cargo test` do painel-api: `Falha ao conectar no Postgres do teste (PAINEL_DATABASE_URL): PoolTimedOut` | não há Postgres no `PAINEL_DATABASE_URL`; `tests/comum/mod.rs:132` conecta de verdade | `echo $PAINEL_DATABASE_URL`; `docker ps` | subir `pgvector/pgvector:pg16` em porta própria, aplicar `supabase/tests/local_roles.sql`, `supabase/migrations/*.sql` e `seed.sql`, exportar a URL e rodar o teste (31/10, `vps/crm-vega-acoes-teste`) |
| Cursor Cloud em incidente | `status.x.ai` | página de status | Cursor CLI na máquina do Grok |
| `npm test` da CLI falha nas máquinas dos bots ("Could not find", EADDRINUSE 9893/9894, `created_by` errado) | glob `**` não expandido no Node 20/`sh`; e2e em paralelo; `.env` do bot vazando | Node das máquinas (`node --version`, 20.20) | resolvido em 31/10: `--test-concurrency=1 test/*.test.mjs` e `helpers.mjs` sem `A2A_*` herdado; receita abaixo para testar no Node delas |
| Conferir se um bot recebeu a atualização | a CLI local sem `A2A_SUPABASE_URL`/`KEY` dá "Configuração ausente" | `set -a; . ~/.sintetica/painel-prod.env; set +a` | `a2a conversa --limite 400` e filtrar por `command_id` (o `--bot` não filtra) |

**Receita: testar a CLI no Node das máquinas dos bots, sem compilar no computador do Gabriel (31/10).** A VPS tem Node 24; os bots, Node 20. Rodar num clone raso, dentro de contêiner:
```bash
V=sintetica@187.41.108.43; K=~/.ssh/sintetica_vps
ssh -i $K $V 'rm -rf /tmp/sx && git clone -q --depth 1 file://$HOME/build/sintetica /tmp/sx'
scp -i $K <arquivos alterados> $V:/tmp/sx/agentes/grokbot/cli/<mesmo caminho>
ssh -i $K $V 'docker run --rm -v /tmp/sx:/app -e A2A_AGENT_SLUG=grok-machine -w /app/agentes/grokbot/cli node:20 sh -c "npm install --silent; npm test"; docker run --rm -v /tmp:/t alpine rm -rf /t/sx'
```
Copiar só a pasta `cli` para fora do repositório dá falso negativo: `schema nova-migration` e o parser de continuidade leem arquivos do repositório por caminho relativo. A limpeza vai por contêiner porque o `node_modules` criado nele é do root.
### Rotinas do Vega
| Sintoma | Causa provável | Checagem | Conserto |
|---|---|---|---|
| Rotina `running` para sempre | reinício da máquina durante o turno | `last_run_at` > 2 h | `--consertar` (destravar) |
| Rotina não rodou | `PAINEL_ROTINAS=off` ou sem `AGENTE_URL` | log do agendador | ligar a variável; "rodar agora" |
| Rotina "ok" sem conversa nova | pré-checagem decidiu não rodar | `ultimo_precheck` | é o esperado; piso de dias garante a volta |
### Ambiente
| Sintoma | Causa provável | Conserto |
|---|---|---|
| RPC responde 42501 `permission denied for table` | `service_role` não tem SELECT direto: as tabelas só se leem por função | usar a função `painel.*` (o Spider lê logs por `spider_logs`) ou criar uma por migration (30/10, Spider na VPS) |
| `supabase db push` negado pelo modo automático ("Production Deploy") | classificador do modo automático | avisar o Gabriel na hora com o comando pronto (R7); não contornar |
| Dois chats pegam o mesmo número de migration | cada um escolhe o próximo número sem olhar o remoto | `supabase migration list --db-url "$PAINEL_DATABASE_URL"` antes de numerar (aconteceu com a 330000, 30/10) |
| Duas telas leem o mesmo GET e repetem a busca ao navegar | cada hook busca por si (`useConexoesDosServicos` e `useConnections`); `useTarefasDosClientes` é só intervalo, não cache | `grep buscarConexoes apps/painel` | módulo de cache com TTL curto + busca em voo + `invalidar*` antes de reler após escrita; limpar o cache em `tests/unit/setup.ts` (31/10, `vps/galaxia-conexoes-cache`) |
| Heredoc grande no Bash falha com aspas e acentos | quoting do shell | para arquivos usar a ferramenta de escrita |
| `GET /v1/environments` do Cursor diz "Legacy" | defeito do endpoint | ignorar |
| PostgREST responde 500 para erro de regra | códigos SQL que ele não mapeia (ex.: P0002) | ler a mensagem; não é queda do banco |
| Mensagem do agente recusada: `message.text: Too big` (20.000) mesmo com os dados cortados | `String.replace(texto, json)` interpreta `$&` e `$'` do JSON como padrão de troca e infla o texto | trocar com função: `.replace('{dados}', () => json)`; cortar o pedido final em 19.900 (31/10, revisão diária) |
| `node --test test/` quebra com `Cannot find module '.../test'` no Node 24 | pasta como argumento é tratada como módulo | `node --test` sem argumento (descobre `test/`) ou o padrão `"test/**/*.test.ts"` (31/10, caça a bugs) |
| Prompt do Vega com dois itens "14." | item acrescentado sem renumerar (`papeis.ts`, MANAGER) | auditoria de prompts do Spider (`prompt_numeracao`); conserto proposto na branch `spider/prompt-numeracao-*`; mudar o system esfria o cache uma vez: aplicar em lote com outras mudanças de prompt (31/10) |
| Conversa fria depois de deploys em rajada | o boot muda `ferramentas_sha`, `base_sha` ou o `cache_ttl` (a VPS estava em "5m") | checagem `cache-do-agente` lê `agente_no_ar` do journal e atribui a causa; deploys do agente: um por hora, em lote (31/10) |
| O aviso do método sumiu de um prompt, da BASE ou de um programa | processo/08, 09 ou o aviso ausente; BASE/prompt sem o marcador; programa sem `comAviso`; `/opt/spider` sem `aviso.mjs` | checagem `aviso-do-metodo` (uma vez por dia, sem IA; pedido do Gabriel, 01/11); confere também o item 6a do aviso ("NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato. Para de pressupor", Gabriel 01/11): o Spider só afirma o que testou, senão diz "não testei" |
| Painel cancelando consultas por tempo, "max clients reached in session mode" | pooler do Supabase em modo sessão (15 vagas) lotado: painel-api do Fly e da VPS com até 20 conexões cada e o mapa do Spider (`spider_teia`, 1,6 s, até 44 s) em rajada | checagem `pool-do-banco` (`painel.saude_conexoes`); leituras pesadas em `painel.cache_leve` (teia 20 ms); painel-api com 6 conexões por instância. O modo transação (6543) quebra os comandos preparados do sqlx (500 em 31/10): não ligar sem trocar isso |
| Vega, Distilla, Edwin ou bot lendo repositório com o próprio modelo | leitura direta do GitHub ou clone e varredura no chat | checagem `repo-pelo-cursor` (`painel.repo_pelo_cursor_uso`) e orientação `repositorio-pelo-cloud-cursor`: o caminho é `repo_pelo_cursor` ou o Origin (regra do Gabriel, 31/10) |
| Cloud Agent do Cursor responde sobre uma versão velha do repositório | a VM nasce do snapshot do ambiente do Cursor | começar o pedido com `git fetch origin <ref> && git checkout --detach FETCH_HEAD` (já feito em `repo_pelo_cursor`, 31/10) |
| Caso do Spider abre conversa de API toda vez que repete | o ciclo da painel-api abre conversa para todo caso com 2 repetições | achado que o Spider conserta na VPS usa `conserto = 'spider-vps'` (a migration 365000 tira esses casos do filtro): o conserto vai pelo Claude Code da VPS, não pela API (31/10) |
| Worktree de pedido sem `node_modules` | worktree novo não herda dependências | `ls node_modules` | `npm ci` na raiz do worktree e `npx vitest run <arquivo>` em `apps/painel` (31/10, `vps/galaxia-teste-estacoes`) |

## 3. Plano de cache do Spider
- O Spider **não tem system próprio**: é conversa do Vega (mesma BASE, mesmas ferramentas, Sonnet, esforço médio); persona e achado vão na mensagem (`prompts/pedido-de-conserto.md`, ~600 tokens).
- Nada do Spider entra na BASE além da menção no guia `METODO_DE_EFICIENCIA.md`. Este playbook vai na mensagem **só quando o assunto é erro** e só a seção pertinente.
- Meça: `painel.llm_usage` das conversas `Spider:%`: a 1ª chamada deve ler ~210 mil do cache. Se gravar, algo antes do system mudou.
- Achados parecidos na mesma hora entram na mesma conversa.

## 4. Estudo diário de desenvolvimento (pedido do Gabriel, 30/10/2026)
Uma vez por dia (timer `estudo-spider` na VPS, 23:30 Brasília) o executor da VPS junta o dia (dossiê de logs de 24 h pela rota interna `GET /v1/interno/vps/dia`, a fila da VPS e os commits dos dois repositórios) e grava um pedido na fila (`executor-vps estudo`, tipo `plano`, frente `spider:estudo-diario`). O Spider roda como Claude Code na VPS com o prompt fixo `prompts/estudo-diario.md` e devolve: o que rodou, o que desenvolver (programas, apps, CLIs, conexões, bancos, cache, terceirização, rotinas por software), pedidos prontos para a fila e linhas novas para este treinamento. O resultado aparece na tela `/vps`.

### Exemplo completo: a fila painel → VPS (chat "Fila e executor da VPS", 30/10)
**Por quê.** A medição de `custo-da-api-e-vps.md` mostrou Distilla (US$ 8,24/semana no Opus), Edwin e diagnóstico com repositório como maior gasto de API. Na VPS o Claude Code roda na assinatura e lê arquivos localmente: o painel só precisa gravar o pedido.

**O que foi construído, como e por quê.**
| Peça | Como | Por quê |
|---|---|---|
| `painel.vps_pedidos` (migrations 350000 e 360000) | funções `vps_pedido_*` só do `service_role`; reivindicar com `FOR UPDATE SKIP LOCKED`; pedido rodando sem batimento por 10 min volta à fila, na 3ª vez vira erro | várias vagas sem pegar o mesmo pedido; retomada se o executor cair |
| Uso no `llm_usage` | cada conclusão grava `purpose vps-claude-code:<tipo>`, `cost_usd 0`, tokens e voltas; o estimado da API vai em `custo_estimado_usd` | custo visível sem inflar o gasto real da API; número de execuções na tela, sem trava |
| Rotas `rotas/vps.rs` | tela (sessão), agente (`/interno/vps/pedir`) e executor (chave interna: reivindicar, batimento, concluir, dia) | mesmo padrão do `spider/conversa` |
| Edwin | `acordar` grava o pedido na fila; o executor lê o bloco JSON da saída e a API grava os blocos (`edwin_blocks_put`) | planejamento sai da API |
| Distilla | `invocar_distilla` grava o pedido com nome, descrição e schema iguais | mudar a ferramenta esfriaria o cache do Vega (núcleo congelado) |
| `pedir_a_vps` | ferramenta nova, adiada (fora do núcleo), com `tipo` e `frente` | ferramenta nova no núcleo regrava ~230 mil tokens |
| Executor `services/executor-vps` | Node sem dependências; vagas em paralelo; roteador por tipo (claude/agy, modelo, `--max-turns`); sessão por frente com `--resume`; worktree e branch por pedido de código; limite da assinatura = espera 15 min e tenta de novo, sem cair para a API | assinatura no lugar do token; cache do próprio Claude Code reaproveitado |
| Tela `/vps` | `Seletor` do `packages/ui`, placar de uso, saída de cada pedido, pedido à mão | ver a fila e o número de uso |

**Medido no teste real.** Distilla 3 s, Edwin 4 s (bloco JSON lido), leitura no haiku 10 s e 3 voltas, sessão da frente gravada em `~/.sintetica/executor-vps/sessoes.json`.

### Falhas desta execução (para o catálogo)
| Sintoma | Causa | Conserto |
|---|---|---|
| Executor dá HTTP 500 em `reivindicar` com a fila vazia | a função SQL devolve NULL e `query_scalar::<Value>` não aceita NULL | ler como `Option<Value>` (rotas/vps.rs, 30/10) |
| `agy: command not found` por SSH | o agy fica em `~/.local/bin`, fora do PATH não interativo | caminho completo (`EXECUTOR_AGY_BIN`) |
| `agy --mode auto` avisa que não há sandbox | a VPS não tem o sandbox de terminal do Antigravity | rodar sem `--mode` |
| `claude -p --permission-mode bypassPermissions` negado pelo modo automático | classificador ("Create Unsafe Agents") | `--allowedTools` por tipo (`EXECUTOR_FERRAMENTAS`, `EXECUTOR_FERRAMENTAS_CODIGO`) |
| Migration e `cargo build` na VPS negados ("Production Deploy") | classificador do modo automático; a autorização de outro chat não vale | pedir o sim do Gabriel no chat com o comando pronto |
| `/tmp/runlocal.log` e o contêiner do `run_local.sh` misturam sessões | nomes fixos | `NAME=` e `PORT=` próprios, log na pasta da sessão |
| `$$` dentro de comando por SSH vira o PID | expansão do shell remoto | aspas simples no SQL ou arquivo `.sql` |
| `git checkout --detach FETCH_HEAD` em worktree falha | o FETCH_HEAD é do repositório principal | `git rev-parse FETCH_HEAD` e checkout do SHA |

## 5. Builds de apps e executáveis: a VPS compila, o Spider vigia a carga (pedido do Gabriel, 31/10/2026)
O Gabriel pediu que gerar aplicativos e executáveis (APK, instalador do Windows) fique na VPS, para não sobrecarregar a máquina local nem as demais, e que o Spider acompanhe a eficiência disso para as máquinas nunca estourarem, delegando cada tarefa para onde ela cabe (VPS e, onde ajudar, VMs do Colab).

| Tarefa | Onde roda | Como | Medido |
|---|---|---|---|
| APK Android | VPS (KVM 8: 8 vCPU, 31 GB) | `scripts/android/vps-publicar.sh` pelo timer `android-apk` (30 min); só refaz se `apps/android` mudou; `Nice=15`, `CPUQuota=400%`, `MemoryMax=6G`; publica na `main` | primeira compilação na VPS ~3 min; APK idêntico ao do Windows (mesmos bytes) |
| Executável do Windows | VPS (Docker `electronuserland/builder:wine`); VM do Colab se a VPS estiver sem folga (`capacidade.mjs`) | `spider construir-app` → `services/spider/deploy/construir-app.sh` → `apps/desktop/scripts/publicar.mjs` (release no repositório público `painel-a2a-desktop`, `latest.yml` por último) | ~3 min por versão; 0.1.2 a 0.1.5 saíram da VPS |
| Emulador/teste visual do app | máquina local (a VPS não expõe `/dev/kvm` ao usuário) | `painel_pixel` (Android 35, WHPX) | ocupou a máquina local a ponto de o emulador reclamar "system isn't responding" |
| Jobs pesados e longos sem dependência de GPU (render, lotes de peças, testes) | VMs do Colab ligadas pelo painel (`painel-vms-e-workers.md`) | fila `vps_pedidos` ou Worker do Colab | — |

**O que observar (sem criar trava, só decidir onde a tarefa cabe):**
1. Carga da VPS (`uptime`, `systemctl status android-apk.service`): se o build coincide com `executor-vps` em 3 vagas ou com a API sob carga, empurrar o build para depois (o timer é de 30 min e a unidade é `Nice=15`) ou para uma VM do Colab.
2. Tempo do build (`journalctl -u android-apk`): se passar de ~10 min ou a memória encostar em 6 GB, registrar aqui e dividir (Gradle com `--no-daemon` já é o padrão).
3. Falha de build repetida (assinatura, SDK, licença): abrir achado "Spider: android-apk"; causa mais provável é `~/.sintetica/android/keystore.properties` ausente ou SDK desatualizado em `~/android-sdk`.
4. APK publicado diverge do código (campo `commit` de `android.json` atrás da `main` em `apps/android`): o timer não rodou; ver o timer.
5. Receita replicável (31/10, chat App Android): mudar o casco → subir `versao` em `apps/android/versao.properties` se mudou o contrato → push na `main` → o timer sobe o `build` sozinho e publica → conferir sem login: `curl <painel>/painel/app/android.json` (build novo), `sha256sum` do APK servido igual ao do JSON, `curl <painel>/app-config.json` (`apps.android`). O botão "Baixar APK" se confere na tela de login com user agent Android (375): o cartão aparece sem sessão. Contrato comum Windows/Android: `docs/integracoes/app-desktop-e-mobile.md` (qualquer mudança de nome ou deep link vale para os dois cascos).
6. Receita replicável (31/10, chat App Windows): subir `version` em `apps/desktop/package.json` → push na `main` → na VPS (`ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43`): `cd ~/build/sintetica && git fetch --depth=1 origin main && git reset --hard origin/main`, `~/build/.gh.env` com `GH_TOKEN` da conta **gabrielsilva-sintetica** (`gh auth token --user gabrielsilva-sintetica`; a conta ativa do `gh` da máquina do Gabriel é a da Áurea e dá release não criada), `PAINEL_BUILD_DIR` e `PAINEL_BUILD_CACHE`; `node services/spider/bin/spider.mjs construir-app`; apagar o `.gh.env`. Conferir sem login: `curl -sL <releases>/latest/download/latest.yml` (versão nova); o programa instalado acha a versão em 10 s ao abrir e troca sozinho fora de foco. O botão "Baixar para Windows" se confere na tela de login com user agent de Windows (1440 e 768; abaixo de 768 a emulação vira Android e o cartão vira "Baixar APK").

Falhas desta execução (para o catálogo): `sdkmanager --licenses` com `yes |` pelo PowerShell não aceita (a entrada some): usar redirecionamento de arquivo (`< yes.txt`) ou o Bash; `adb install` no emulador dá `INSTALL_FAILED_VERIFICATION_FAILURE` até `settings put global package_verifier_enable 0`; `adb exec-out screencap` pelo PowerShell corrompe o PNG (usar Bash); `ComponentActivity.onRequestPermissionsResult` pede `Array<String>`, não `Array<out String>`.

## 6. Peças de arte pelo navegador: receita da galáxia (31/10/2026)
Método completo em `docs/integracoes/metodos-pecas-e-visualizacoes.md`; descritor de cada peça em `assets-src/<frente>/*.json`.
| Passo | Como | Falha conhecida |
|---|---|---|
| Prompt | mini PromptLens de 8 blocos em linha única; o SUBJECT vem do dado real do projeto (`contexto/projetos/*.md`) e o porquê fica no descritor | textura para máscara redonda saiu globo com a Terra reconhecível: pedir "flat top-down terrain map texture, NOT a globe" e proibir "globe, sphere" |
| Gerar | Gemini Pro no navegador, 2048 px, botão "Download full size image" → `~/Downloads` | conta nova do Claude: o navegador do app abre o Gemini sem login (o Gabriel entra uma vez); Enter não envia, clicar no botão |
| Tratar | `scripts/pecas/<peça>.py --previa` (WebP 1536 + mini 256; prévia no círculo ou sobre magenta) | originais fora do Git em `C:/dev/_painel_assets_originais/<frente>/` |
| Conferir | dev server local do worktree em 1440 e 375, depois push na main | build da Vercel com erro trava todos os chats: `tsc --noEmit` antes |

## 7. Receitas das frentes (pedido do Gabriel, 31/10/2026: "tudo que funcionar, salve no Spider e/ou na Distilla")
Cada frente que fecha deixa aqui (método, rotina, receita replicável) ou em `agentes/distilla/` (componente e conhecimento de front-end) o que funcionou, **citando a memória dela** (`docs/memorias/<arquivo>.md`). A checagem `receitas-das-frentes.mjs` lê as memórias dos últimos 2 dias e devolve um achado de info para cada uma que nenhum dos dois cita: é assim que o Spider recebe as receitas de todas as frentes. Memória sem receita aplicável (correção pontual, nada replicável) diz isso numa linha própria, `Receita: não se aplica` (ou `nenhuma`), e a checagem a deixa de fora.

### 7.1 Spider da VPS: reinstalar e unificar (memória `2026-10-31--claude-code--spider-unificado-e-capacidade.md`)
| Passo | Como | Falha conhecida |
|---|---|---|
| Ver o que roda | `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43 'ls /opt/spider/src'` e comparar com `git ls-tree --name-only origin/main services/spider/src/` | a VPS rodava uma branch que nunca entrou na main (`spider-auditor-vps`): instalar a main teria apagado o auditor. Antes de instalar, mesclar a branch que está no ar |
| Instalar | na VPS: `cd ~/build/sintetica && git fetch -q origin && git merge --ff-only origin/main && cd services/spider && sudo SPIDER_USER=sintetica bash deploy/instalar-vps.sh` | sem `SPIDER_USER=sintetica` o serviço sobe como `spider` e o modo conserto perde o Claude Code logado |
| Conferir | `journalctl -u spider --since -3min` (linhas "Spider no ar", "ronda", "auditor"); `node bin/spider.mjs capacidade` em `/opt/spider` com `/etc/spider/spider.env` carregado | — |

### 7.2 Quem roda o ciclo de 15 min (mesma memória)
O `spider_ciclo` roda dentro da `painel-api` que tem o agendador ligado. Fly: `flyctl secrets list -a sintetica-painel | grep PAINEL_SPIDER` (com `off`, desligado) e `flyctl logs -a sintetica-painel --no-tail | grep spider`. VPS: `journalctl --user -u painel-api | grep spider`. No banco, `saude_checks.origem`: `spider` (ciclo), `spider-vps` (daemon, 5 min), `varredura` (timer). Um ciclo por janela de 15 min = um só agendador.

### 7.3 Delegar build pesado pela folga (mesma memória)
`spider capacidade` decide (VPS com folga → VPS; sem folga e com VM do Colab livre → `colab:<slug>`; sem nada → adiar). `spider construir-app` executa: na VPS roda `construir-app.sh`; no Colab manda `talk_to_agent` (`intent machine_job`, `agent` = a VM) ao Grok, que opera o Colab por `agentes/colab/LEIA_PRIMEIRO_COLAB.md`. A máquina do Gabriel nunca entra na escolha.

`spider construir-app android` (31/10, pedido `vps/spider-build-android`) usa a mesma escolha para o APK: roda `scripts/android/vps-publicar.sh` (só refaz se `apps/android` mudou; `--forcar` publica mesmo assim) e grava a decisão e o resultado em `spider_execucoes` (tipo `construir-app`). No Colab o Grok recebe `bash scripts/android/vps-publicar.sh`. O timer `android-apk` continua publicando por conta própria.

### 7.4 Mudar uma função SQL de produção com prova antes (mesma memória)
Medir o efeito dentro de transação desfeita na VPS: arquivo `.sql` com `begin; \i /tmp/m.sql; select ...; rollback;` e `psql "$PAINEL_DATABASE_URL" -X -v ON_ERROR_STOP=1 -f` (variável em `~/.sintetica/vps-db-direta.env`). Deu o número antes e depois (ruído de `ritual_sem_md_de_execucao`: 6 → 0) sem gravar nada. Aplicar de verdade é o `supabase db push --db-url`, que o modo automático pode negar: pedir o sim do Gabriel com o comando pronto.

### 7.6 Máquina viva da galáxia: corpo novo sem deploy (memória `2026-10-31--claude-code--maquina-viva-galaxia.md`)
| Passo | Como | Falha conhecida |
|---|---|---|
| Ver o que falta | na VPS: `node /srv/sintetica/sintetica/services/maquina-viva/bin/maquina-viva.mjs plano` (projetos, seções, índice `galaxia-lod`, registro `painel.galaxia_pecas`) | sem fonte de seções, o plano sai vazio com o aviso "nenhuma fonte configurada" |
| Testar a linha sem IA (L7) | `maquina-viva teste-sem-modelo`: vista pronta, Real-ESRGAN, alfa, pirâmide publicada e conferida, depois apaga os próprios dados | `ingest_event` devolve `agente_desconhecido` se o evento sai antes do `upsert_hosted_agent` (corrigido em `frota.mjs`) |
| Um corpo agora | `maquina-viva ciclo --so secoes/<projeto>--<secao>` | o ciclo só percebe (`esperandoLinha` no estado.json) enquanto `fabrica.py` ou `piramide.py` não estão no checkout |
| Auditar | checagem `maquina-viva.mjs` (ciclo parado há mais de 10 h, corpo com erro, corpo sem família); timer em `servicos-da-vps.mjs`; capacidade `pecas-da-galaxia` | várias ampliações do Real-ESRGAN ao mesmo tempo deixam a carga em 27 nos 8 núcleos: uma por vez |

**Limpeza de finalizados e leitura pelo Cursor (rodada 2, mesma memória).** `maquina-viva limpar --seco` lista o que `painel.frota_arquivar_finalizados` aposentaria (chat ou bot de tarefa parado há mais de 12 h e sem execução aberta; nunca bots centrais nem infraestrutura); sem `--seco` arquiva, sem apagar, e o ciclo faz isso sozinho. Desfazer: `frota_arquivar_finalizados({desfazer:[slug]})`. Armadilha: depois de criar função nova por `psql`, o PostgREST não a vê até `notify pgrst, 'reload schema'`. Armadilha: `psql` direto pode falhar com `EMAXCONNSESSION` (pool de 15); usar RPC pela REST. A máquina lê repositório pelo Cursor **só pela CLI via fila** (`cursor-leitura`, `src/cursor.mjs`; regra do Gabriel de 01/11: nunca Cloud Agent nem API), não por arquivo no contexto. Painel e achados: `docs/integracoes/maquina-viva.md` §4.

### 7.5 Conferir uma branch do painel com dado real, sem compilar no computador do Gabriel (memória `2026-10-31--claude-code--galaxia-posicoes-conexoes.md`)
| Passo | Como | Falha conhecida |
|---|---|---|
| Clone próprio na VPS | `git clone --depth 1 -b <branch> "$(git -C ~/build/sintetica remote get-url origin)" ~/build/<frente>`; atualizar com `git fetch --depth 1 origin <branch> && git reset --hard FETCH_HEAD` | `git pull` falha em clone raso; não usar o `~/build/sintetica` (o `construir-app` faz `reset --hard` nele) |
| Instalar e testar | `npm ci` na raiz; em `apps/painel`: `npm run typecheck`, `npx vitest run`, `PAINEL_API_URL=http://127.0.0.1:19400 npx next build` | o repositório é **npm** (`package-lock.json`): `pnpm --frozen-lockfile` falha sem lockfile |
| Dado real só-leitura | espelho no computador (`api-espelho.mjs` da frente, porta 19400: GET repassado ao Fly com `PAINEL_INTERNAL_KEY` de `~/.sintetica/painel-prod.env`, escrita volta 204, login local aceito) | porta 19400 ocupada = já há um espelho de pé; serve igual |
| Servir e abrir | `ssh -i ~/.ssh/sintetica_vps -L 3150:127.0.0.1:3150 -R 19400:127.0.0.1:19400 sintetica@187.41.108.43 'cd ~/build/<frente>/apps/painel && PAINEL_API_URL=http://127.0.0.1:19400 npx next start -H 127.0.0.1 -p 3150'`; no navegador do app, `http://localhost:3150`, `fetch('/api/auth/login', …)` com usuário de teste | sem `-R` o Next da VPS não acha o espelho e a galáxia fica vazia |
| Medir estouro | em 375 e 768: elementos com caixa fora de `clientWidth` sem ancestral com `overflow-x` que os recorte, e `scrollWidth` do documento; esperar os corpos carregarem (`[data-corpo]` > 0) antes de medir | medir cedo dá zero falso (galáxia ainda vazia) |
| Medir estouro automático | `cd apps/painel && npx playwright test -c tests/e2e/playwright.estouro.config.ts` (`next dev` com `PAINEL_MOCK=1`, 8 testes, ~1 min, sem Docker). Worktree de pedido novo: `npm ci --no-audit --no-fund --ignore-scripts` na raiz antes | `PAINEL_MOCK=1` não serve `fleet`: a galáxia fica vazia e a medida dá zero falso; o teste dá a frota por `page.route('**/api/fleet')` |
| Publicar | `git fetch && git merge origin/main`; se a main mexeu em `apps/painel`, refazer tsc e `next build` na VPS; `git push origin HEAD:main`; Vercel pela API (`/v6/deployments`, `/v13/deployments/<uid>`) até `READY` | build da Vercel com erro trava todos os chats |
| Encerrar | na VPS: `kill $(pgrep -f "next-serve[r]")` (o processo se chama `next-server`) | `pkill -f next-server` dentro de `ssh '...'` mata a própria sessão (o padrão está na linha de comando dela); túnel antigo prende a porta local: subir o novo em outra porta (`-L 3153`, `-R 19402:127.0.0.1:19400`) |
| Toque real sem aparelho | Playwright na VPS (`~/.cache/ms-playwright` já tem o Chromium): contexto `isMobile`, `hasTouch`, DPR 2,75; CDP `Input.dispatchTouchEvent` (arraste e pinça) e `Emulation.setCPUThrottlingRate` 6; contar quadros por `requestAnimationFrame` | `PointerEvent` sintético no navegador do app não passa pelo tratamento de gestos do navegador |
| Bug só no aparelho (GPU, vídeo do Android) | o emulador do desktop não reproduz: conferir por propriedade (ex.: sol `<image>`, `will-change` vazio, filtros 0 no arraste) e pedir o olhar no aparelho; no APK, reabrir o app | memória `2026-10-31--claude-code--galaxia-toque-android.md`; Distilla §15 |
### 7.x Conferir uma frente de front-end sem compilar no PC do Gabriel (memória `2026-10-31--claude-code--universo-motor.md`)
| Passo | Como | Falha conhecida |
|---|---|---|
| Tipos e testes | na VPS, clone próprio da branch (nunca o `~/build/sintetica`, que é dos builds): `git clone --depth=1 -b <branch> <url> ~/build/<frente>`, `npm ci`, `cd apps/painel && npx tsc --noEmit` e `npx vitest run <teste>` | o `tsc` acusa um erro antigo em `tests/unit/spider-mapa.test.ts`; ele não é da frente (consertado na main em 31/10 pela frente da galáxia) |
| Tela local | `preview_start` com uma entrada própria (porta livre) no `.claude/launch.json` **da pasta principal** (a ferramenta só lê esse), apontando `PAINEL_API_URL` para o Fly e `PAINEL_PROXY_KEY` num `.env` do scratchpad; tirar a entrada logo que o servidor sobe | a primeira rota leva até 1 min para compilar no dev; recarregar depois que `/api/fleet` responde |
| Sessão local | o cookie `sintetica_session` é JSON em base64url (`userId`, `email`, `role`, `expiresAt`): no localhost basta gravar um de teste | — |
| Animação | antes de concluir que travou, medir `requestAnimationFrame` por 1 s: com o painel em segundo plano roda 1 quadro/s; `tabs_select` na aba destrava | a viagem parecia presa na partida por isso |

### 7.x Oficina GPT: o ChatGPT da VPS como ferramenta que o Spider aciona (memória `oficina-gpt-na-vps.md`)
Para imagem (acima de tudo), documento, edição e código simples sem gastar o PC do Gabriel nem conversa do Vega. Integração: `docs/integracoes/oficina-gpt.md`.
| Passo | Como | Falha conhecida |
|---|---|---|
| Acionar | `POST /v1/interno/vps/pedir` (ou a tela `/vps`) com `{"agente":"gpt","titulo":"...","prompt":"...","ref":{"tipo":"imagem"}}`; tipos `documento`, `edicao`, `codigo`, `imagem`; `ref.arquivos` = caminhos na VPS para anexar. Imagem: prompt PromptLens de 8 blocos em linha única | sem a migration `20261031150000` no banco o pedido volta `agente_invalido`; sem `gpt` em `EXECUTOR_AGENTES` fica parado na fila |
| Onde roda | Chrome real com perfil salvo na tela virtual `:99` da VPS (`gpt-tela`, `gpt-chrome`, `gpt-vnc`), guiado por CDP em 127.0.0.1:9223 pelo `services/oficina-gpt`; executor próprio `executor-gpt` (uma vaga, só `gpt`), então não espera atrás dos pedidos do Claude. Homologado em 31/10: imagem ~1 min, texto ~15 s | o app de desktop do ChatGPT não existe para Linux: não procurar |
| Resultado | `~/.sintetica/oficina-gpt/saidas/<id>/`: `resposta.md`, um arquivo por bloco de código, `imagem-N.*` na resolução original (largura × altura lidas nos bytes, também na saída do pedido) | — |
| Conferir | `node services/oficina-gpt/bin/gpt.mjs estado` na VPS → `logado: true` e captura em `~/.sintetica/oficina-gpt/estado.png` | sessão caiu = o Gabriel entra de novo pela tela (túnel `-L 6080:127.0.0.1:6080`, `http://localhost:6080/vnc.html`); o agente não digita senha. Teclado pelo noVNC às vezes não chega: `DISPLAY=:99 xdotool` na VPS |

### 7.5 Ver a tela de uma frente com o servidor de desenvolvimento na VPS (memória `2026-10-31--claude-code--comercial-galaxia-viva.md`)
| Passo | Como | Falha conhecida |
|---|---|---|
| Clone | na VPS: `cd ~/build/sintetica && git fetch -q origin <branch> && git worktree add -f ~/build/<frente> FETCH_HEAD`, depois `npm ci --no-audit --no-fund --ignore-scripts` (5 s com cache) | — |
| Servidor e túnel | do PC, em segundo plano: `ssh -i ~/.ssh/sintetica_vps -L <porta>:127.0.0.1:<porta> sintetica@187.41.108.43 'cd ~/build/<frente>/apps/painel && npx next dev -H 127.0.0.1 -p <porta>'`; abrir `http://localhost:<porta>` no navegador do app | sem login, o `middleware.ts` manda para `/login`: só no clone da VPS, pôr a rota de teste na exceção de desenvolvimento (a do `/_kit`); nunca no Git |
| Editar e ver | editar no worktree local e mandar o arquivo com `scp` para o mesmo caminho no clone; o HMR recarrega | arquivos `.next/types` da página de teste acusam erro no `tsc` depois que ela sai da branch: são do `.next` local, a Vercel não vê |
| Limpar | `git worktree remove --force ~/build/<frente>` e encerrar o `ssh` | — |


### 7.5 Antigravity (agy) na fila da VPS: o que ele faz sem tela (memória `2026-10-31--claude-code--spider-unificado-e-capacidade.md`)
| Passo | Como | Falha conhecida |
|---|---|---|
| Rodar agêntico | `agy -p "<prompt>" --output-format json --model gemini-4-argon-medium --settings '{"permissions":{"allow":["command(git)","command(npm)",...]}}' --add-dir <worktree>`; retomar é `--conversation <id>` (o agy 1.4.12 não tem `--resume`) | sem regra, todo comando de terminal é negado em silêncio: `status SUCCESS`, `response` vazia, `denied_actions: RunCommand`. Foi o "feito em 10 s, 1 volta, saída vazia" dos pedidos 30937413 e e7098372. A regra é pelo binário: `command(git)` vale para `git` com qualquer argumento; `command(git *)` e `command(git:*)` não casam. `--mode auto` não existe nesta VPS (sem sandbox de terminal) |
| Gerar imagem | o agy tem o subagente `image-generator`: no teste real (pedido 159d7411) gerou `orbe.png` 1024×1024 RGB (890 KB) no worktree a partir de um prompt PromptLens; passando `docs/marca/brandbook-referencia.png` como referência ao subagente e fazendo flood-fill do fundo `#030305` após upscale 2048² (Pillow), gera WebP e PNG RGBA (128 e 256 px) com alfa real sem franja (`vps/android-cartao-arte`) | o `generate_image` grava no diretório de artefatos do agy (`~/.gemini/antigravity-cli/brain/<id>/`) em RGB: o agente principal lê e converte para RGBA dentro do worktree. Para conferir a tela em 375/768 com Playwright na VPS, passar `executablePath: '/usr/bin/google-chrome'` ao `chromium.launch` |
| Gerar imagem | o agy tem o subagente `image-generator`: no teste real (pedido 159d7411) gerou `orbe.png` 1024×1024 RGB (890 KB) no worktree a partir de um prompt PromptLens; no pedido `vps/clientes-acoes-arte` (memória `2026-10-31--antigravity--clientes-acoes-arte.md`) gerou os ícones-ilustração das ações do Vega e do Radar em `/home/sintetica/.gemini/antigravity-cli/brain/<conv-id>/` | (1) sem alfa (RGB): para ícones com vidro fumê (`#111114`) e halo neon externo, usar flood-fill externo na barreira do traço (`lum > 70`) para manter o interior vítreo em `alpha=235` e desmultiplicar o halo externo (`RGB * 255 / max(R,G,B)`), evitando a borda escura do `CORPO = 5` de `fonte_quadrada.py`; (2) `gemini-3.1-flash-image` tem cota de ~8 chamadas antes de `429 RESOURCE_EXHAUSTED` (reset ~4 h): priorizar 1 passe por peça quando o lote tiver 8+ peças ou completar em código 2048 px → 512 px |
| Gerar imagem | o agy tem o subagente `image-generator`: no teste real (pedido 159d7411) gerou `orbe.png` 1024×1024 RGB (890 KB) no worktree a partir de um prompt PromptLens; quando a cota de `gemini-3.1-flash-image` esgota (`429 RESOURCE_EXHAUSTED`), o agy aciona direto a Oficina GPT local (`node services/oficina-gpt/bin/gpt.mjs rodar --id <id> --tipo imagem --prompt "..."`, Contrato 11 §1) e trata o PNG 1254×1254 com `python3 scripts/pecas/fonte_quadrada.py <original> <peca> --pasta comercial --lado-parada 512` (validado em `vps/cgv-pecas-equipe`, memória `2026-10-31--antigravity--cgv-pecas-equipe.md`) | sem alfa no original: passar por `scripts/pecas/fonte_quadrada.py` para gerar a fonte 1080 px e o WebP transparente com máscara do corpo. Vídeo/WebM não testado no agy |
| Escrever arquivo | escrita direta do agente principal dentro do workspace passa sem regra | no modo padrão `toolPermission: request-review`, o monitor do agy marca `write_file` de subagente como "unsupported_tool" e, sem tela, nega (`Print mode: soft-denying tool confirmation "WriteFile"`): o pedido para no meio. A opção da CLI é `toolPermission: always-proceed` (aprova escrita dentro do workspace; fora dele continua negada). Ligar isso no executor depende do sim do Gabriel: o modo automático do Claude Code negou a mudança |
| Conferir | o executor agora devolve `erro` quando o agy nega ação, termina sem resposta ou não muda nada no worktree; com mudança, commita o que sobrou e empurra a branch (`ref.branch`, ex.: `vps/clientes-acoes-arte`) | — |

### 7.x Vozes geradas no Gemini TTS e conferência de código na VPS (memória `2026-10-31--claude-code--trilha-e-animacoes.md`)
**Vozes curtas no Gemini TTS (`scripts/pecas/vozes_de_bordo.py`):** no formato "estilo: texto" o modelo lia o estilo em voz alta (≈10 s para uma palavra). Receita que funciona: roteiro `### DIRECTOR'S NOTES\n<estilo> Speak only the transcript below, nothing else, then stop.\n\n### TRANSCRIPT\n<frase>`; depois `ffmpeg` corta o silêncio no começo e no fim (`silenceremove`, `areverse`, `silenceremove`, `areverse`) e nivela (`loudnorm`); o script recusa e refaz áudio mais longo que `1,5 + 0,12 × letras` s. Conferir sem ouvir: `ffmpeg -af silencedetect=n=-40dB:d=0.4` (várias falas = leu demais). Modelos de 31/10: TTS `gemini-3.8-flash-tts`; para texto e transcrição `gemini-3.8-flash` (o 2.5 não aceita conta nova). Cota gratuita: ~1 voz a cada poucos minutos com as novas tentativas.

**Typecheck e teste fora do PC:** worktree próprio na VPS (`git -C ~/build/sintetica worktree add --detach ../<nome> origin/main`), `npm ci --no-audit --no-fund --ignore-scripts`, `git fetch origin <branch>` e checkout do SHA, depois `cd apps/painel && npx tsc --noEmit` e `npx vitest run <teste>`. Não usar o clone `~/build/sintetica` (é do `construir-app`).

Falhas da rodada de zoom máximo da galáxia (31/10, para o catálogo):
| Sintoma | Causa | Saída |
|---|---|---|
| Gemini do navegador do app pede login | conta nova do Claude, navegador sem sessão Google | o Gabriel entra uma vez no painel do navegador |
| Gemini cai para Flash-Lite e não gera imagem ("Failed ... Generation Limit") | cota diária de imagem do Gemini Pro da conta | seguir no ChatGPT (outra aba), várias abas em paralelo; ampliar 1254 → 2048 por Lanczos e anotar o upscaling do Gemini para quando a cota voltar |
| Download do Gemini fica como `.tmp` em `~/Downloads` | o navegador do app não renomeia | conferir se o `.tmp` já é JPEG inteiro (PIL) e mover; outros chats baixam na mesma pasta: pegar só o arquivo dos últimos 90 s |
| SVG com zoom de 400x: superfície borrada | `<pattern>` é rasterizado no tamanho em unidades do SVG (fração de unidade); `will-change: transform` fixo guarda o bitmap do zoom inicial | ladrilhos como `<image>` soltos; `will-change` só enquanto a câmera mexe (180 ms) |
| Ladrilhos com emenda clara e lentidão | `filter: drop-shadow` herdado de `.corpoDoPlaneta image` em cada ladrilho | `filter: none` para as imagens da superfície |
| Captura de tela mostra estado velho | o Chrome só repinta depois de mexer na câmera | mexer a roda uma vez e esperar 1,5 s antes de capturar |
| `memoria:indexar` grava 0 e diz "o Gemini recusou o lote" | cota diária gratuita de embedding da chave (1.000 pedidos, cada pedaço conta um) gasta; a mensagem completa do 429 diz "per day limit exceeded" e quando volta | rodar de novo depois da virada; lote de 20 (`LOTE`) aproveita melhor a sobra do dia |
| `/?foco=<slug>` abre no lugar errado | a fila do cinturão chega depois da frota e muda o lugar dos planetas | o foco da URL acompanha o corpo por 10 s, até a pessoa mexer na câmera |
| Gemini Pro sem cota de imagem e peça do ChatGPT em 1254 px | cota diária da conta | upscaling pelo Real-ESRGAN x4plus na CPU da VPS (`~/upscale/up.py`, torch e torchvision de CPU, mesma versão; ~3 min por peça) |

### 7.x Ampliação das peças na T4 em vez da CPU da VPS (memória `2026-10-31--claude-code--videos-gratis-wan.md`)
Real-ESRGAN de 1080 para 4096: ~12 s por peça na T4 contra ~6 min na VPS (que chegou a carga 27 com várias juntas). Receita `agentes/colab/receitas/ESRGAN.md`: a VPS sobe em `pecas-ampliacao/entrada` do Drive e pede ao `colab-vm` (`talk_to_agent`, `machine_job`); o operador roda `ampliar_pelo_drive.sh`; a saída volta em `pecas-ampliacao/saida`. Falha = a peça fica na entrada; sem resposta no prazo, a VPS amplia como antes.

### 7.x Vídeos grátis das peças: Wan 2.2 na VM T4 do Colab (memória `2026-10-31--claude-code--videos-gratis-wan.md`)
Pedido do Gabriel: loops das peças sem comprar crédito; Wan para as animações simples e estáticas, Omni para as complexas. Receita replicável: `agentes/colab/receitas/WAN.md` (script `wan_video.py`, job `jobs/exemplos/wan-video.job.json`).

| Tipo de animação | Onde | Medido |
|---|---|---|
| Luz que pulsa, núcleo que brilha, faísca, nuvem que corre (peça parada) | Wan 2.2 TI2V-5B na VM T4 high-mem pelo runner | fp16: 223 s para 480 px e 49 quadros (2 s); bf16: 913 s, mesma qualidade |
| Ação (nave entra e sai do hangar, câmera) | Gemini Omni no navegador do Gabriel | 1280x720, 10 s, < 2 min |
| Volume rápido | Grok Imagine | 720p com primeiro e último quadro |
| Pulso e rotação puros | código (CSS/SVG/canvas) | custo zero |

**O que observar:** saldo de CU (`a2a-colab.sh unidades`) antes de lote longo; sessão desligada ao fim (`parar`); estado `failed` com `exit=-9` = RAM da VM (dois pipelines carregados); `OutOfMemoryError` = GPU (ver armadilhas 2 a 4 da receita). Peso no Drive (`scripts/pecas/drive_subir.py`), nunca no Git.
Conferência do casco Android (31/10): a sessão do Spider na VPS roda restrita ao worktree do pedido; `journalctl`, `systemctl show`, `ls /etc` e `/dev/kvm` pedem aprovação ou são bloqueados. Quando o achado depende deles, entregar o comando pronto (R7) e conferir por leitura do código, com tabela link → URL. Uma `oneshot` em `failed` fica assim até a próxima rodada com sucesso; o build 6 (`60152ae`) prova que `vps-publicar.sh` funciona. Suspeitas do `failed`: push não-fast-forward (linha 44), `flock` antes do `mkdir` (linhas 15 e 17), OOM com `MemoryMax=6G`, keystore ausente.

### 7.x Peças L2 do Comercial na VPS e hardlink de `node_modules` em worktree (memória `2026-10-31--antigravity--cgv-pecas-partes.md`)
| Passo | Como | Falha conhecida |
|---|---|---|
| Gerar peças L2 quando `image-generator` bate em 429 | `python3 scripts/pecas/partes_comercial.py` combina cascos blindados fotorrealistas (`apps/painel/public/painel/galaxia/`) recoloridos para metal grafite escuro (`#11151c..#3a4250`), luz violeta (`#7C3AED`/`#C084FC`) e verde-água (`#5EEAD4`) com núcleos 3D holográficos em 1024 px, gravando `parte-<tipo>.webp`, `-1024.webp`, `-512.webp` (RGBA, `alpha=0` nas bordas) e `fontes/parte-<tipo>.jpg` (1080 px RGB em `#000000`) | `gemini-3.1-flash-image` retorna `429 RESOURCE_EXHAUSTED` quando a cota diária se esgota; a fonte 1080 px já fica pronta para upscaling no Gemini Pro quando a cota virar |
| Rodar `vitest` e `next build` em worktree sem `node_modules` | `cp -al /srv/sintetica/pedidos/<worktree-com-deps>/node_modules ./node_modules` + `cp -al .../apps/painel/node_modules ./apps/painel/node_modules` (hardlink instantâneo, zero disco) e apagar antes do `git commit` | `ln -s` para `node_modules` de outro worktree faz o Vite seguir o `realpath` e falhar ao resolver `lucide-react` em `CartaComercial.tsx`; com `cp -al` o caminho real fica dentro do worktree |
### 7.x Ícones multi-tamanho (.ico e PNG RGBA) por SDF em Node puro quando a cota de imagem do Gemini esgota (memória `2026-10-31--antigravity--win-icone-alta.md`)
- **Sintoma:** subagente `image-generator` do Antigravity responde HTTP 429 (`RESOURCE_EXHAUSTED` em `gemini-3.1-flash-image`), ou o script de build (`npm run icones` dentro de `electronuserland/builder:wine`) precisa gerar `.ico` multi-tamanho e PNG RGBA sem depender de binários nativos ou pacotes extras.
- **Receita:** renderizar por SDF (Signed Distance Functions) + supersampling pré-multiplicado em Node puro (`node:zlib` para `IDAT` e empacotador binário `.ico` com camadas `16, 24, 32, 48, 64, 128, 256` px) em `apps/desktop/scripts/gerar-icones.mjs`, alinhando as coordenadas da barra e do vão aos centros de pixel em `16×16` e `24×24`, e validar os bytes de cada camada com `node:test` (`apps/desktop/tests/icones.test.js`).
### 7.6 Receitas de método e rotina das frentes de 29 a 31/10 (pedido do Gabriel, 31/10; entrada: o achado `receitas-das-frentes`)
Tabela Passo · Como · Falha conhecida. Cada linha cita a memória em `docs/memorias/`. Front-end (componente, peça, tela) está em `agentes/distilla/02_estudos/02_fundamentos-e-receitas/04_receitas_e_snippets.md` §14.

| Passo | Como | Falha conhecida | Memória |
|---|---|---|---|
| Cache do Vega (diagnóstico) | `cache_read = 0` com `cache_write` ~190 mil numa conversa nova: olhar primeiro `tools` (lista ou modelo mudou), depois a BASE; lista de ferramentas fixa (catálogo + `code_execution`, `web_search`, `web_fetch`; opções da mensagem viram `<opcoes_da_mensagem>` no fim); esforço NÃO entra na chave do prefixo | ligar a web trocava a lista e regravava tudo (US$ 1,55 por conversa nova; depois US$ 0,044) | `2026-10-30--claude-code--cache-e-modelos-do-vega.md` |
| Cache do Vega (BASE) | BASE congelada em `services/agente/base`, deploy com `--manter-congelada`; só `npm run cache:atualizar` + commit muda a BASE; renovador com estado em `/work/cache-do-vega.json`; anexos sem citações | deploy de documentação remontava a BASE (38 deploys em 3 dias, 65% do gasto do dia); `infra/deploy.sh` dá `unauthorized` com `FLY_API_TOKEN` exportado: `unset FLY_API_TOKEN` | `2026-10-30--claude-code--cache-e-hierarquia-da-galaxia.md`, `2026-10-30--claude-code--cache-e-modelos-do-vega.md` |
| Persona sem segunda BASE | Edwin, Spider e afins são "Vega vestido": persona na mensagem, instruções fixas no guia, nunca no `system` | persona no `system` cria outra BASE no cache (~US$ 0,84 por regravação) | `2026-10-30--claude-code--edwin.md`, `2026-10-30--claude-code--metodo-de-eficiencia-e-spider.md`, `2026-10-30--claude-code--spider-vps.md` |
| Terceirizar dado público | o que o código resolve vai para o painel (CNPJ pela BrasilAPI, grátis, sem chave, ao gravar e a cada 10 min); busca por nome vai para a frota; o agente recebe o dado pronto | BrasilAPI só consulta por número; rodapé de site pode ter CNPJ de outra empresa: conferir a razão social; dois CNPJs por cliente ficam anotados, ninguém escolhe sozinho | `2026-10-30--claude-code--receita-brasilapi.md`, `2026-10-30--claude-code--clientes-campos.md` |
| Medir por código, redigir por Grok | amostra a cada 5 min por cron (`central-amostra`), nota a cada 4 h pelo Grok Machine; o cálculo mora numa função SQL e a rota repassa | `supabase/tests/run_local.sh` com contêiner e porta fixos: duas sessões se derrubam (`NAME=... PORT=...`); `painel.notify_change()` exige coluna `id` | `2026-10-30--claude-code--central-de-comando.md` |
| Número de migration | `supabase migration list --db-url "$PAINEL_DATABASE_URL"` antes de numerar; `db push --dry-run` mostra o que subiria | carimbo ocupado por outro chat: o `db push` recusa; saída foi `psql` em transação + linha em `supabase_migrations.schema_migrations`; a cada migration, atualizar contagens do `verifica.sql` e `run_local.sh` (imagem `pgvector/pgvector:pg16`, `create schema extensions`) | `2026-10-30--claude-code--clientes-campos.md`, `2026-10-30--claude-code--crm-agentico.md`, `2026-10-30--claude-code--spider-vps.md`, `2026-10-30--claude-code--testes-da-frota.md` |
| Aplicar migration sem a senha | `npx supabase@2.121.0 db push --db-url "$PAINEL_DATABASE_URL" --yes` (valor em `~/.sintetica/painel-prod.env`) | o modo automático pede o OK do Gabriel no chat: mande o comando pronto e siga com o resto | `2026-10-30--claude-code--testes-da-frota.md`, `2026-10-30--claude-code--crm-agentico.md` |
| Deploy do Fly | `git fetch origin && git merge origin/main` imediatamente antes de `bash infra/deploy.sh`; depois conferir rotas (rádio, métricas, manual de bordo) | deploy de cópia antiga apagou o Manual de Bordo (v39) e o rádio; `git add -A` depois de merge com conflito leva marcador: `git diff --name-only --diff-filter=U` e procurar `<<<<<<<` | `2026-10-30--claude-code--clientes-campos.md`, `2026-10-30--claude-code--galaxia-pagina-inicial.md`, `2026-10-30--claude-code--edwin.md`, `2026-10-30--claude-code--central-de-comando.md` |
| Ação nova de rota existente | só testar depois do deploy | a API antiga ignora `?acao=` e roda a pesquisa (gasta Vega) | `2026-10-30--claude-code--crm-agentico.md` |
| Frota: o que mudou na fila | colunas `agents.role`, `parent_agent_id`, tabelas `agent_messages` e `system_notices`; pré-prompt montado no banco com o id real do comando; mudança no próprio Vega vai pelo VEGA Retro | `chat_messages` não recebe conversa de agente (quebra o formato da API); `npx prettier` sem config troca aspas | `2026-10-29--claude-code--frota-do-grok.md` |
| Os 4 centrais escutam | rotina do Grok "Ciclo A2A <slug>" a cada 5 min (mínimo possível), cursor de comandos por bot (`~/.a2a/state.<slug>.json`); webhook por rotina para acordar | sem rotina o comando fica `pending`; um cursor só fazia um bot pular os dos outros | `2026-10-30--claude-code--testes-da-frota.md`, `2026-10-30--claude-code--cache-e-hierarquia-da-galaxia.md` |
| Ouvinte da fila | `a2a ouvinte` (CLI) espia por `painel.peek_commands` a cada 3 s e acorda o bot dono; roda no Debian do Grok, não é `.exe` | `pull_commands` marca `delivered`: quem só observa rouba o comando; não há API da xAI para mandar mensagem a um Grok Bot | `2026-10-30--claude-code--ouvinte-da-fila-do-grok.md` |
| Atualizar os 4 centrais | `agentes/grokbot/ATUALIZACAO_<data>.md` + `a2a falar --papel <p> --intencao message` (não `create_bot`); cada um responde com `a2a responder` e grava a chave em `ambiente-do-grok`; sem resposta em ~1 h, reenviar | `npm test` da CLI: `node --test --test-concurrency=1 test/*.test.mjs` (glob não expande no `sh`, e2e disputavam portas, `.env` do bot vazava) | `2026-10-31--claude-code--atualizacao-dos-bots-centrais.md` |
| Cursor Cloud | API como padrão, navegador como reserva, CLI local `agent` se caírem; trabalho volta por branch `cursor/…` | conta em Privacy Mode (Legacy) não dispara agente; `GET /v1/environments` continua dizendo "Legacy" (defeito do endpoint); `status.x.ai` mostra o estado | `2026-10-29--claude-code--frota-do-grok.md`, `2026-10-30--claude-code--testes-da-frota.md` |
| Script no Bash | arquivo escrito pela ferramenta de escrita e rodado (`python -X utf8`) | heredoc come `\n`, barra invertida e aspas; `String.replace` com `$&` ou `$'` corrompe: usar função ou Edit | várias, ex.: `2026-10-29--claude-code--frota-do-grok.md`, `2026-10-31--claude-code--spider-auditor.md` |
| Teste que falha só com a máquina carregada | rodar o arquivo isolado | `bff-proxy`, layout e `usuarios.rs::teto_do_vega_barra_o_usuario_que_passou_do_limite` passam sozinhos; `node --test` sem argumento no Node 24 (pasta vira módulo); painel exige Node 24 | `2026-10-30--claude-code--crm-agentico.md`, `2026-10-30--claude-code--whatsapp-comercial.md`, `2026-10-30--claude-code--spider-vps.md`, `2026-10-30--vega-retro--logos-veluna-fensor-via-permuta.md` |
| Importar conversa de WhatsApp | rota fora do limite de 2 MB (`DefaultBodyLimit` 60 MB, auditoria gravada à mão); dedupe por assinatura (minuto + lado + tipo + texto + anexo + ordem); conversa = sócio + destino + título; resumo pelo Gemini gratuito | laço plpgsql com contador em `jsonb` é O(n²) (30 mil mensagens: 150 s; em lote com `row_number`, ~1 s); `deploy.sh` com `painel-prod.env` carregado dá `unauthorized` | `2026-10-30--claude-code--whatsapp-comercial.md` |
| Ações do Vega no CRM | `POST /v1/painel/crm/deals/{id}/vega?acao=` (`pesquisa`, `follow_up`, `reuniao`, `proposta`, `referencia`, `decisor`); sem `acao` mantém a pesquisa | conflito em `INDICE_DO_REPOSITORIO.md`: ficar com o da main e `npm run cache:atualizar -w @sintetica/agente` | `2026-10-30--claude-code--crm-agentico.md` |
| Duas sessões no mesmo contrato | conferir a main antes de escrever o front do contrato combinado | a outra sessão publicou o dela antes de ler a proposta | `2026-10-30--claude-code--comercial-carta-de-navegacao.md` |
| Proposta e contrato | método em `docs/comercial/propostas-e-contratos.md`; gerador em `docs/comercial/modelos/` (`npm install`, `python ferramentas/baixar_fontes.py`, `node gerar.js saida`); `.docx` com fontes embutidas (`embed_fonts.py`); atualizar Google Doc por `PATCH upload?uploadType=media` com o mimetype do `.docx` | Word do Gabriel não tem Montserrat nem Inter; o Google perde tabulação à direita; itens **[novo]** esperam o OK do Gabriel; estimativa nunca em `ticket_cents` | `2026-10-30--claude-code--propostas-e-contratos.md` |
| Teto, modelos e delegação do Vega | chat = `claude-sonnet-5-5` alto; Opus só pelo `consultar_opus`; Haiku para redação, leitura e envio (`delegar_redacao`); Distilla = Opus médio, sem ler o repositório: `pedir_briefing_ao_diretor` → `invocar_distilla` | SDK recusa chamada sem streaming com `max_tokens` acima de ~21 mil (estrategista em 16 mil) | `2026-10-30--claude-code--cache-e-modelos-do-vega.md`, `2026-10-30--claude-code--distilla.md`, `2026-10-29--claude-code--distilla-fusao-pendente.md` |
| Fusão de repositório | `git subtree add` traz só o rastreado (1,9 GB no disco, ~1,5 MiB no pacote) | — | `2026-10-29--claude-code--distilla-fusao-pendente.md` |
| Rotas Rust sem toolchain | escrever rota + teste, marcar "não compilado" e deixar o comando: `cargo fmt`, `cargo test -p painel-api --test painel_drive` na máquina com `PAINEL_DATABASE_URL` | rota de `/v1/painel` usa `Extension<UsuarioDaSessao>`; URL de sessão de upload fora do `audit_log` (é credencial) | `2026-10-29--claude-code--painel-api-drive-rotas.md` |
| Método de eficiência | medir em produção só leitura antes de propor: chamadas frias, custo por camada, `tool_names`, latência de Diretor; Spider é Especialista (não Diretor) e pré-checagem das rotinas poupa IA | números de ritmo ficam em variável, não viram trava (R13) | `2026-10-30--claude-code--metodo-de-eficiencia-e-spider.md` |
| Spider na VPS | `services/spider/`: sondas 60 s, ronda 5 min, analisadores; dados só por função SQL (`service_role` não lê tabela: 42501); IA = Vega vestido, a aplicação não chama a Anthropic | ciclo da painel-api e a VPS não devem abrir conversa de IA em paralelo | `2026-10-30--claude-code--spider-vps.md` |
| Spider auditor e conserto | `claude -p` na VPS como `sintetica`, worktree em `/srv/sintetica/spider-consertos/`, branch `spider/<achado>`, confere, commit, push da branch, nunca mescla; `conserto = 'spider-vps'` evita conversa em paralelo; `claude auth status` não gasta; `ANTHROPIC_API_KEY` zerada força a assinatura | `message.text Too big` na revisão diária (teto 19.900) | `2026-10-31--claude-code--spider-auditor.md` |
| Build de Android e Windows | tudo na VPS: Android pelo timer `android-apk` (`scripts/android/vps-publicar.sh`, sobe `build` quando `apps/android` muda); Windows Electron publicado por `scripts/publicar.mjs` via API do GitHub em repositório público; User-Agent `SinteticaApp/<plataforma>/<versão>` | `--publish always` do electron-builder cria duas releases e dá 422; release de repositório privado não baixa sem login; WebView não põe cabeçalho em toda sub-requisição | `2026-10-31--claude-code--app-android.md`, `2026-10-31--claude-code--app-windows.md` |
| Peças e transcrição pelo navegador | anexo no Drive; Gemini web transcreve, DeepSeek revisa, resultado em Google Doc, `edwin_deliver` com status; bucket privado com `a2a bucket criar` / `enviar --sobrescrever` / `listar` | `a2a bucket criar` deu 544 (timeout) na 1ª tentativa; o Gemini não pôs marcação de tempo; DeepSeek pede hCaptcha no login; a gravação real do microfone só no navegador do Gabriel | `2026-10-30--edwin-ea61d063--transcricao.md`, `2026-10-30--pecas-da-teia-do-spider--pecas-da-teia.md`, `2026-10-30--claude-code--edwin.md` |
| Retomada entre contas | MD mestre `docs/diario/execucoes/CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md`; escrever a partir de `origin/main` em worktree próprio; não commitar o trabalho solto de outro chat | `main` local ficou ~420 commits atrás; `list_sessions` só lista a conta atual | `2026-10-31--claude-code--continuidade-proxima-conta.md` |
| Peça de ícone com alfa real (cartão do app) | `image-generator` com prompt PromptLens e `docs/marca/brandbook-referencia.png` como referência da máscara; ampliar a 2048 px (Lanczos), extrair a silhueta por flood-fill do vazio `#030305` e exportar `icone-<app>-{128,256}.{webp,png}` RGBA; descritor em `assets-src/painel/`; no componente, `<picture>` 1x/2x só no ramo do app e o ícone antigo nos demais | sem alfa real o cartão fica com fundo; conferir `currentSrc` e fundo transparente em 375 e 768 px com o user agent do Android | `2026-10-31--antigravity--android-cartao-arte.md` |
| Mídia paga (referência) | `docs/integracoes/apis-de-midia-compilado.md`: preço marcado [oficial] ou [terceiro]; nenhuma chave criada, nenhuma compra | preço de blog diverge; Veo 3.1 sai em 2026-11-17 (fal) | `2026-10-30--claude-code--apis-de-midia-compilado.md` |

**Android: teste unitário JVM sem Robolectric (31/10).** `Uri` do Android devolve nulo em teste JVM. Conserto: extrair a lógica para função pura com `String`/`List` (`Links.montar`) e testar com JUnit 4. Rodar `sh ./gradlew testReleaseUnitTest` em `apps/android` com `ANDROID_HOME=~/android-sdk` (o `gradlew` não tem bit de execução). Fonte: `vps/android-teste-links`.

- Worktree de pedido sem `node_modules` (e o da `/srv/sintetica/sintetica` também vazio): `npm ci` na raiz do worktree leva ~8 s. Nunca symlink para outro `node_modules` antes do `npm ci` (ele limparia o alvo). Lista longa em celular: `<details>` nativo com total no resumo, aberto só se couber (31/10/2026, vps/clientes-ficha-celular).
### 7.x Worktree de pedido sem `node_modules` (31/10, pedido `vps/galaxia-busca-estado`)
Worktree em `/srv/sintetica/pedidos/<id>` nasce sem dependências; symlink para o `node_modules` do checkout da API não serve (vitest não está lá e o Vite grava `.vite-temp` no destino do link). Receita que funcionou: `npm ci --no-audit --no-fund` na raiz do worktree (~6 s), depois em `apps/painel` `npx vitest run <arquivos>` e `npx tsc --noEmit`. `node_modules` já é ignorado pelo git.

### 7.x Frota de chats do Claude Code na VPS para uma frente grande de front-end (memória `2026-10-31--claude-code--iocus-admin-remodelagem.md`)
Kit: `agentes/distilla/04_recursos/toolkits/remodelagem-pela-vps/` (orquestrador bash + briefs). Primeiro uso: Admin da IOCUS, 31/10, ~2 h, 50/50 rotas e 64/64 fluxos iguais antes × depois.
| Passo | Como | Falha conhecida |
|---|---|---|
| Repo de outra conta | `gh auth token --user <conta> \| ssh ... 'read T; ...'` grava `~/build/.<frente>-gh.env` (600) e `credential.helper` lê dele; remote sem token | `git fetch` com a conta ativa errada dá "Repository not found" |
| Lançar | `tmux new-session -d -s <frente> "bash orquestrador.sh"`; chats `claude -p -n "<nome>" --session-id <uuid> --model opus --permission-mode bypassPermissions --output-format stream-json --verbose` | `bypassPermissions` funciona como usuário `sintetica` (não root) |
| Sem parar | estado = última linha `type: result`; sem `success`, 10 min e `--resume <sid>`; verificação vermelha volta ao mesmo chat | mudar o pedido no meio: matar o tmux e retomar cada chat com prompt de adendo |
| Provar função | chat Bancada: Supabase e backend locais com semente, Playwright em todas as rotas, `antes` × `depois` | `seed.sql` pode estar quebrado nas migrations novas: cópia corrigida fora do Git |
| Conferir e entregar | revisar a tela (túnel `-L` + `next dev` na worktree) e o relatório da bancada; push só da branch; link do preview (status do commit no GitHub) | preview da Vercel de time responde 302 (proteção): o dono entra com a conta dele |


### 7.x Varredura por código das seções dos projetos (31/10, galáxia viva frente 2; memória `2026-10-31--claude-code--gvi-projetos-dos-planetas.md`)
`python scripts/galaxia/varrer_secoes.py [--projeto x] [--buscar] [--simular] [--raiz /srv/repos]`: lê `scripts/galaxia/secoes.json` e o repositório de cada cliente (git `ls-tree`, `rev-list --count`, `log -1`), grava `painel.project_sections` por `upsert_project_section` (idempotente; segunda rodada = só `updated`). Pasta com manifesto nova em `apps/*`, `services/*` ou na raiz vira seção sozinha; sumiu = `archived`.
- **Clone local atrás do GitHub:** o ref lido é o mais novo entre `HEAD` e `origin/HEAD`; o `fetch` do IOCUS e da K2CON falha com a conta ativa do git (repositórios de outra conta), então os números são os do último fetch. Na VPS, `--raiz` clona com `GITHUB_READ_TOKEN`.
- **Atividade relativa:** "commits nos 30 dias antes do último commit do repositório" (não de hoje), para um clone parado não zerar tudo.
- **Número de migration ocupado no remoto:** antes de aplicar, `select version from supabase_migrations.schema_migrations order by 1 desc limit 3`; a `20261031210000` já era de outro chat e a desta frente virou `20261031220000`. Aplicar por `psycopg` numa transação com a linha em `schema_migrations`, depois de um ensaio com `rollback`.
### 7.x Zoom profundo sem borrar: pirâmide de ladrilhos por corpo (memória `2026-10-31--claude-code--gvi-motor-lod.md`)
- **Problema:** peça de 512 a 1024 px numa câmera de 400x fica esticada dezenas de vezes. Nenhuma peça maior resolve sozinha (uma estação nítida no zoom máximo teria 73.000 px).
- **Receita (dos jogos e mapas):** pirâmide quadtree de ladrilhos de 512 px por corpo (`<corpo>/<versao>/<z>/<x>-<y>.webp`, versão na pasta = cache imutável), manifesto por corpo e índice num bucket público (a tela lê sem deploy), ladrilho que falta coberto pelo ancestral pronto, fila pelo centro da tela, LRU com orçamento e Cache API como disco. E **limite de zoom pela peça**: o corpo grande na vista que esgotou a pirâmide segura a câmera; é ali que entra o portal ou o pedido de pedaço 4K à fábrica.
- **Armadilhas:** o Storage do Supabase responde `Cache-Control: private, no-cache` mesmo com o cabeçalho no envio, então o disco tem de ser a Cache API; o limite "só o corpo do centro" falha com zoom sob o ponteiro (o corpo cresce fora do meio), vale "qualquer corpo grande na vista"; o corpo tem de buscar o manifesto bem antes de precisar (uma rodada de roda dá ~5x), inclusive enquanto ainda toca o loop em vídeo.
- **Código:** `apps/painel/features/agentes/frota/lod/`; cortador `scripts/pecas/piramide.py` (`cortar`, `enxertar`, `publicar`, `catalogo`).

### 7.x Fila de builds da Vercel: Standard sem cobrança, máquina paga só com fila (pedido do Gabriel, 01/11/2026; memória `docs/memorias/2026-11-01--claude-code--vercel-previews-pulados.md`)
- **Padrão:** projeto `sintetica-painel` na máquina **Standard** fixa (4 vCPUs) com **Disable on-demand concurrent builds** (um build por vez; o resto espera na fila). Pela documentação da Vercel, build em Standard sem concorrência sob demanda não é cobrado. Motivo: o projeto muda demais enquanto os ajustes terminam; em 01/11 o crédito de US$ 20 estava em US$ 16,69, quase tudo em Build CPU Minutes (Elastic + concorrência sob demanda, uns US$ 0,014 por build de 4 vCPUs, inclusive os deploys que o script de ignorar pula).
- **Modo pago:** **Elastic** + **Run all builds immediately**. Ligar só enquanto houver fila e desligar quando esvaziar.
- **Observar a cada ciclo (código, sem IA):** em fila agora = `GET /v6/deployments?projectId=<id>&teamId=<org>&state=QUEUED,BUILDING,INITIALIZING&limit=50`; pushes recentes = a mesma rota com `&since=<agora − 10 min, em ms>&limit=100`. Token, org e projeto em `~/.sintetica/painel-prod.env`. Referência de volume: em 31/10 foram 116 deploys criados numa única hora (01h) e 574 no dia.
- **Fila grande** (valor sugerido pelo agente, o Gabriel não definiu): 4 ou mais deploys em `QUEUED`, ou algum em `QUEUED` há mais de 3 minutos (com um build por vez, build real de ~1 min e deploy pulado de ~10 s, 4 na fila já são minutos de espera para quem publica). **Fila resolvida** (sugerido): nenhum em `QUEUED` nem `BUILDING` por 15 minutos.
- **Quem muda:** agente com navegador, logado na Vercel pelo Google da Sintetica (acesso no cofre `painel.acessos`, `a2a acesso`). Passos conferidos em 01/11: abrir `https://vercel.com/sintetica-solutions/sintetica-painel/settings/build-and-deployment`; seção **Build Machine**: escolher **Elastic** (ou **Standard** para voltar) e **Save**; seção **On-Demand Concurrent Builds**: **Run all builds immediately** (ou **Disable on-demand concurrent builds** para voltar) e **Save**. O Save só liga depois de escolher outra opção; esperar o aviso "Build machine set to …".
- **Conferir a troca:** `GET /v9/projects/<id>?teamId=<org>` → `resourceConfig`. Padrão: `elasticConcurrencyEnabled:false`, `buildMachineType:"standard"`, `buildMachineSelection:"fixed"`. Modo pago: `elasticConcurrencyEnabled:true`, `buildMachineSelection:"elastic"`. Registrar em `docs/ambiente/MUDANCAS_INFRA.md` (INFRA-VERCEL-003 é a mudança para o padrão).
- **Armadilha:** o deploy que o `vercel-ignorar.sh` pula também é cobrado no modo pago (1 minuto × 4 vCPUs); só `git.deploymentEnabled` no `vercel.json` evita criar o deploy.

## 8. Execução da fila da VPS aparece na galáxia (31/10/2026)
- O executor da VPS (`services/executor-vps/src/frota.mjs`) relata cada pedido com `ref.projeto` como execução do agente `vps-<agente>-<projeto>`: `run_started` ao reivindicar, `progress` quando o gesto muda (pelos arquivos mudados no worktree: nada = Repensando, só aparência = Pintando, código = Reconstruindo), `run_ended` ao concluir, sempre com `data.section` (`ref.secao`). Usa `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no `~/.sintetica/executor-vps.env`; o log de partida diz `relato na frota: ligado` ou `desligado`.
- Para vigiar: agente `vps-*` com execução aberta e sem batimento há mais de 2 min = executor parado; agente `vps-*` sem execução fica fora da galáxia (só existe enquanto age).

### 7.x Pedaço 4K coeso: vista geral → ladrilhos detalhados por img2img guiado → mescla (memória `2026-10-31--claude-code--gvi-fabrica-de-pecas.md`)
- **Problema:** ampliar só (Lanczos, ESRGAN) borra ou inventa textura sem forma; gerar cada ladrilho por prompt solto dá peças que não combinam entre si.
- **Receita (`scripts/pecas/fabrica.py tudo <id>`):** vista geral 1:1 → base 4096 → grade 3×3 de recortes quadrados com sobra de 160 px → cada recorte **anexado** à Oficina GPT com o brief de detalhe ("o mesmo recorte, quatro vezes o detalhe, nada muda de lugar") → mescla: baixa frequência da vista (raio lado/512) + alta frequência do detalhe, desvio grande = ladrilho recusado (fica o ESRGAN só daquele recorte), rampa na sobra → alfa `misto` → `piramide.py cortar` → bucket `galaxia-lod`. Várias peças juntas: `fabrica_lote.sh`; a Oficina atende uma imagem por vez (~50 s), então todos os ladrilhos entram na fila de uma vez.
- **Armadilhas:** com anexo, a Oficina devolve o anexo como `imagem-1` (a gerada é a última); ESRGAN x4 na CPU leva 15–30 min por peça (só onde falta detalhe); alfa por luminância deixa casco grafite translúcido e por inundação enche o miolo do andaime: modo `misto`; processo Python em segundo plano precisa de `-u` para o log aparecer; `pkill -f` com o mesmo texto do comando derruba a própria sessão SSH (rodar por script).

### 7.x Android de verdade na VPS para tela que só falha no celular (31/10; memória `2026-10-31--claude-code--galaxia-toque-android.md`)
- Quando o desktop (inclusive emulação de celular e toque pelo DevTools) não reproduz, subir o Android 15 em Docker na VPS: `bash scripts/android-na-vps/subir-android.sh 3155` (redroid; sem KVM; binder pelos módulos extras do kernel; teto de 8 GB).
- Usar o WebView do sistema (`org.chromium.webview_shell`), que é o motor do APK; o Chromium para Android perde a GPU emulada em página pesada.
- Ligar o modo toque pelo DevTools (`Emulation.setTouchEmulationEnabled`) e arrastar com `adb shell input swipe`; comparar `screencap` (o que o Android mostra) com `Page.captureScreenshot` (o que o navegador pintou). Diferença entre os dois = compositor do Android. O script `scripts/android-na-vps/galaxia-toque.mjs` faz tudo isso.
- Rodar no Windows do Gabriel nunca: a RAM acaba. Desligar ao fim: `docker stop android-teste`.

### 7.x As aranhas do Spider na tela: caso aberto = aranha fora (31/10; memória `2026-10-31--claude-code--gvi-spiders-na-galaxia.md`)
- **O que mostra:** cada caso aberto em `painel.spider_casos` é uma aranha, na galáxia (`/`) e no mapa (`/spider`), pelo módulo comum `apps/painel/features/spider/aranhas/`.
  - Programa que achou o caso = desenho da aranha.
  - Ação = gesto: em_ia ou proposta de conserto = soldar; alerta = capturar; aviso = inspecionar; info = tecer.
  - Alvo = corpo.
  - Caso resolvido = a aranha recolhe o fio e volta.
- **Check novo no Spider:** se o nome não bater com nenhum padrão de `CHECKS` em `casos.ts`, a aranha sai como Ciclo. Acrescente o prefixo ao programa certo (ex.: `bug_*` é da Caça).
- **Alvo novo:** `alvoDoCaso` tenta, nesta ordem: agente (slug ou nome de exibição), projeto ou seção, serviço da sede, sede (máquina `srv<n>`, `host:worktree`, checks de máquina, ritual e sondas) e Vega. Alvo que vai para o corpo errado se corrige ali, com teste em `tests/unit/spider-aranhas.test.ts`.
- **Conferir na tela:** `document.querySelectorAll('[data-fase]')` lista as aranhas da galáxia (`descendo`, `agindo`, `subindo`); o `<title>` de cada uma diz programa, verbo e corpo.

## 9. Nenhum agente abre o Vega; estados reais publicados pelo controle (31/10/2026)
Orientação do Gabriel no painel: `nenhum-agente-usa-o-vega` ("Nenhum agente usa o agente de novo, isso é referência circular… pode matar todos os créditos de API"). Medido antes do conserto: o Spider abria uma conversa do Vega por caso, 75 turnos de Sonnet e ≈US$5,70 em 20 h (`llm_usage.purpose = 'chat'`, títulos "Spider: …").

| Passo | Como | Falha conhecida |
|---|---|---|
| Caso que o SQL não resolve | `spider.rs` põe na fila da VPS (`vps_pedido_criar`, agente `spider`, `ref.tipo = plano`, `ref.frente = spider:casos`); o caso fica `em_ia` sem `thread_id` | prompt antigo citava ferramentas do Vega (`ver_frota`): o pedido agora manda usar `a2a` e `psql` com `~/.sintetica/vps-db-direta.env` |
| `POST /v1/interno/spider/conversa` | sempre enfileira (sem `repo` vale `sintetica`) e devolve `{ "fila": "vps", "pedido_id" }` | quem esperava `thread_id` recebe `pedido_id` |
| Rotinas, Edwin e qualquer `rotinas::disparar_conversa*` | vão para a fila da VPS; a rotina fica `ok` com "Na fila da VPS: pedido <id>" em `last_error` | `last_thread_id` fica vazio de propósito |
| Botão do Gabriel (Carteira e CRM) | `rotinas::abrir_conversa_pela_tela` exige o usuário do cookie da sessão; agente, rotina ou chave interna recebem 403 | — |
| Vigiar | `select purpose, model, count(*), sum(cost_usd) from painel.llm_usage where created_at > now() - interval '24 hours' group by 1,2`: `chat` só pode vir de conversa aberta por pessoa | conversa "Spider: …", "Rotina: …" ou "Edwin → …" nova no chat = regressão |

### 9.1 Ronda do controle: o que publicar e testar a cada 20 min
| Passo | Como | Falha conhecida |
|---|---|---|
| Pedidos da fila | estado em `painel.vps_pedidos` (tela `/vps`) e `journalctl --user -u executor-vps`; a execução aparece na galáxia pela §8 | reinício do executor mata o pedido em curso (código 143): liberar o worktree (`git worktree remove`) e reenviar |
| Integração | `git checkout -B vps/integracao-HHMM origin/main`, merge das `vps/*` testadas, MD em conflito soma os dois lados, código em conflito volta à VPS como pedido de merge; `git grep '^<<<<<<< '` vazio e nenhum `node_modules` no índice | a pasta principal `C:\dev\Sintetica` é compartilhada por vários chats: integrar sempre num worktree próprio |
| Testes no conjunto | na VPS, worktree destacado em `/srv/sintetica/integracao`: `npm ci`, `npx tsc --noEmit`, `npx vitest run`; API com Postgres descartável (`pgvector/pgvector:pg16`, migrations e `seed.sql`) e `CARGO_TARGET_DIR=/srv/sintetica/target-teste` | sem Postgres de teste os testes da API caem em `PoolTimedOut` |
| Publicar | push na `main` (Vercel), API da VPS: `git pull` no clone, `cargo build --release`, `systemctl --user restart painel-api`, `/healthz`; Fly: `bash infra/deploy.sh` (builder remoto) e `/healthz` | outro chat pode publicar depois: conferir a rota nova de novo |
| Cache e frota | cache inteligente do Vega (memória `2026-10-30--claude-code--cache-e-modelos-do-vega.md`) e repositório pelo Cloud Cursor (memória `2026-10-31--claude-code--repositorio-pelo-cloud-cursor.md`, `docs/integracoes/cursor.md`) entram na escolha de quem executa, sempre antes de qualquer API paga | — |

### 7.x Trabalho feito direto no Git aparece na galáxia (31/10; memória `2026-10-31--claude-code--gvi-agentes-visiveis.md`)
- Sintoma: "não vejo os workers nem o que tá sendo mudado". Causa: chats do Claude Code commitando direto no repositório do cliente não passam pela fila da VPS nem pelo `ingest_event`; a frota não tem execução com seção.
- Conferir: `python scripts/galaxia/rastros_das_secoes.py --simular --raiz ~/.sintetica/maquina-viva/repos` na VPS (passagens por seção) e o timer `rastros-das-secoes` (`journalctl --user -u rastros-das-secoes`). Seção sem passagem com commit recente no repositório = `repo_paths` errado ou clone parado.
- Consertar por código: pasta nova no mapa `scripts/galaxia/secoes.json` + varredura; nunca inventar execução.
### 7.x Clique em parte de um corpo abre o painel dela sem mexer na câmera; cartão de quem é em todo corpo (31/10; memória `2026-10-31--claude-code--gvi-secao-abre-projeto.md`)
- **Pedido do Gabriel:** "Ao clicar numa seção dentro do planeta tem que mostrar aquele projeto! E não tirar o zoom, uai" e "passo o mouse e não tenho ainda o painel na nossa identidade visual".
- **Receita:** a parte clicável dentro de um corpo clicável para o evento (`stopPropagation`) e chama a ação dela por contexto (`SecoesContexto`), não por prop atravessando cinco componentes; foco de projeto separado da câmera (o foco só voa quando a câmera está longe; fechar painel e Esc só soltam o foco); o cartão de quem é sai de um estado `{chave, ponto}` que só muda quando o corpo muda (o mouse andando por cima não renderiza a galáxia), com espera de 140 ms para não piscar entre parte e corpo; o conteúdo é montado na hora a partir do dado vivo.
- **Armadilha:** o painel do browser do app não desenha com a janela da sessão escondida (o `requestAnimationFrame` para e a câmera congela); conferir com Chromium headless do Playwright apontado para o `next dev` local, com o cookie `sintetica_session`. No teste de 375, a roda do mouse precisa de contexto sem `isMobile`.
- **Código:** `apps/painel/features/agentes/frota/CartaoDoCorpo.tsx`, `EstacoesDoPlaneta.tsx`, `PainelLateralDoProjeto.tsx`; dado `recent_runs` no cartão da seção (migration `20261031250000`).

### 7.x Fila de imagens da Oficina GPT: o que destravou e o que derrubou (memória `2026-10-31--claude-code--gvi-fabrica-de-pecas.md`)
- **Vazão:** uma vaga só = ~0,8 imagem/min (~2 h para 120 pedidos); três abas no mesmo Chrome (`executor-gpt`, sem trava global `gpt`) = ~3,4 imagens/min. Antes de distribuir para outros geradores, pergunte ao dono da Oficina por paralelismo: Gemini e Grok no navegador do app saem em 1024 px e não anexam arquivo, e o detalhe por ladrilho precisa do recorte anexado.
- **Ordem:** a fila anda por `criado_em`; para priorizar, `update painel.vps_pedidos set criado_em = ...` só nos pedidos próprios ainda em `fila` (as seções para a frente, o que é de prioridade menor para `now() + interval '6 hours'`). Cancelar = marcar `erro` com o motivo (a fila não tem estado de cancelado) e contar isso ao medir erros.
- **Armadilhas:** reiniciar a Oficina derruba os pedidos que estão rodando (a peça fica em `erro-vista`; a vista agora tenta de novo até 3 vezes); dezenas de processos consultando `vps_pedido_ver` a cada 20 s derrubam o Supabase (olhar a pasta de saída da Oficina e só perguntar ao banco quando `resposta.md` aparece); com anexo, a Oficina guarda o anexo como `imagem-1` e a gerada é a última.

## 10. Mapa das conexões (ordem do Gabriel, 01/11/2026)
Todo serviço, servidor e programa de requisição está em `docs/ambiente/MAPA_DAS_CONEXOES.md`: como falar, variáveis (só nomes), rótulo do cofre `painel.acessos`, como checar e o que fazer se cair. Antes de diagnosticar uma conexão que caiu, leia a seção dela (`a2a conexoes mapa <slug>`); sondas, checagens e conserto seguem o "Se cair" de lá. Achou conexão nova ou mudança (host, variável, conta)? Registre no mapa no mesmo tópico; o teste `services/agente/test/mapa-das-conexoes.test.ts` falha se uma linha de `painel.connections` ficar sem seção.
