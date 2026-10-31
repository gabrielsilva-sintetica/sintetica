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
| Heredoc grande no Bash falha com aspas e acentos | quoting do shell | para arquivos usar a ferramenta de escrita |
| `GET /v1/environments` do Cursor diz "Legacy" | defeito do endpoint | ignorar |
| PostgREST responde 500 para erro de regra | códigos SQL que ele não mapeia (ex.: P0002) | ler a mensagem; não é queda do banco |
| Mensagem do agente recusada: `message.text: Too big` (20.000) mesmo com os dados cortados | `String.replace(texto, json)` interpreta `$&` e `$'` do JSON como padrão de troca e infla o texto | trocar com função: `.replace('{dados}', () => json)`; cortar o pedido final em 19.900 (31/10, revisão diária) |
| `node --test test/` quebra com `Cannot find module '.../test'` no Node 24 | pasta como argumento é tratada como módulo | `node --test` sem argumento (descobre `test/`) ou o padrão `"test/**/*.test.ts"` (31/10, caça a bugs) |
| Prompt do Vega com dois itens "14." | item acrescentado sem renumerar (`papeis.ts`, MANAGER) | auditoria de prompts do Spider (`prompt_numeracao`); conserto proposto na branch `spider/prompt-numeracao-*`; mudar o system esfria o cache uma vez: aplicar em lote com outras mudanças de prompt (31/10) |
| Conversa fria depois de deploys em rajada | o boot muda `ferramentas_sha`, `base_sha` ou o `cache_ttl` (a VPS estava em "5m") | checagem `cache-do-agente` lê `agente_no_ar` do journal e atribui a causa; deploys do agente: um por hora, em lote (31/10) |
| Caso do Spider abre conversa de API toda vez que repete | o ciclo da painel-api abre conversa para todo caso com 2 repetições | achado que o Spider conserta na VPS usa `conserto = 'spider-vps'` (a migration 365000 tira esses casos do filtro): o conserto vai pelo Claude Code da VPS, não pela API (31/10) |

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
Cada frente que fecha deixa aqui (método, rotina, receita replicável) ou em `agentes/distilla/` (componente e conhecimento de front-end) o que funcionou, **citando a memória dela** (`docs/memorias/<arquivo>.md`). A checagem `receitas-das-frentes.mjs` lê as memórias dos últimos 2 dias e devolve um achado de info para cada uma que nenhum dos dois cita: é assim que o Spider recebe as receitas de todas as frentes.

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

### 7.4 Mudar uma função SQL de produção com prova antes (mesma memória)
Medir o efeito dentro de transação desfeita na VPS: arquivo `.sql` com `begin; \i /tmp/m.sql; select ...; rollback;` e `psql "$PAINEL_DATABASE_URL" -X -v ON_ERROR_STOP=1 -f` (variável em `~/.sintetica/vps-db-direta.env`). Deu o número antes e depois (ruído de `ritual_sem_md_de_execucao`: 6 → 0) sem gravar nada. Aplicar de verdade é o `supabase db push --db-url`, que o modo automático pode negar: pedir o sim do Gabriel com o comando pronto.

### 7.5 Conferir uma branch do painel com dado real, sem compilar no computador do Gabriel (memória `2026-10-31--claude-code--galaxia-posicoes-conexoes.md`)
| Passo | Como | Falha conhecida |
|---|---|---|
| Clone próprio na VPS | `git clone --depth 1 -b <branch> "$(git -C ~/build/sintetica remote get-url origin)" ~/build/<frente>`; atualizar com `git fetch --depth 1 origin <branch> && git reset --hard FETCH_HEAD` | `git pull` falha em clone raso; não usar o `~/build/sintetica` (o `construir-app` faz `reset --hard` nele) |
| Instalar e testar | `npm ci` na raiz; em `apps/painel`: `npm run typecheck`, `npx vitest run`, `PAINEL_API_URL=http://127.0.0.1:19400 npx next build` | o repositório é **npm** (`package-lock.json`): `pnpm --frozen-lockfile` falha sem lockfile |
| Dado real só-leitura | espelho no computador (`api-espelho.mjs` da frente, porta 19400: GET repassado ao Fly com `PAINEL_INTERNAL_KEY` de `~/.sintetica/painel-prod.env`, escrita volta 204, login local aceito) | porta 19400 ocupada = já há um espelho de pé; serve igual |
| Servir e abrir | `ssh -i ~/.ssh/sintetica_vps -L 3150:127.0.0.1:3150 -R 19400:127.0.0.1:19400 sintetica@187.41.108.43 'cd ~/build/<frente>/apps/painel && PAINEL_API_URL=http://127.0.0.1:19400 npx next start -H 127.0.0.1 -p 3150'`; no navegador do app, `http://localhost:3150`, `fetch('/api/auth/login', …)` com usuário de teste | sem `-R` o Next da VPS não acha o espelho e a galáxia fica vazia |
| Medir estouro | em 375 e 768: elementos com caixa fora de `clientWidth` sem ancestral com `overflow-x` que os recorte, e `scrollWidth` do documento; esperar os corpos carregarem (`[data-corpo]` > 0) antes de medir | medir cedo dá zero falso (galáxia ainda vazia) |
| Publicar | `git fetch && git merge origin/main`; se a main mexeu em `apps/painel`, refazer tsc e `next build` na VPS; `git push origin HEAD:main`; Vercel pela API (`/v6/deployments`, `/v13/deployments/<uid>`) até `READY` | build da Vercel com erro trava todos os chats |
| Encerrar | `pkill -f "next start -H 127.0.0.1 -p 3150"` na VPS | — |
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
| Gerar imagem | o agy tem o subagente `image-generator`: no teste real (pedido 159d7411) gerou `orbe.png` 1024×1024 RGB (890 KB) no worktree a partir de um prompt PromptLens | sem alfa (RGB): peça com transparência ainda passa pelo tratamento (`scripts/pecas/`) ou pelos Workers do navegador. Vídeo/WebM não testado |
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
