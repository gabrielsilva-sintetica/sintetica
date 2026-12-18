# Edwin, o gravador de bordo

> Pedido do Gabriel em 2026-10-30. O Gabriel escolhe um cliente, um projeto ou uma demanda (ou nada) e grava uma reunião ou um pedido longo (até 1 h), escreve um texto ou anexa arquivos. Um Diretor (Grok Bot) transcreve com Workers. O Edwin planeja e propõe blocos de ação. O Gabriel escolhe os blocos, e o painel e o Vega executam.

## Identidade visual
O Vega é o roxo; o **Edwin é o cobre**. O mundo dele é o **gravador de bordo**: uma caixa-preta de cobre e latão com fita.
- **A marca** é um robozinho-gravador: olhos de carretes de fita (giram ao gravar), boca de equalizador, fones nas orelhas e antena com LED de REC.
- **O deck** (painel de gravação) tem VU de agulha com zona de pico, dois carretes em que a fita passa de um lado para o outro até o limite de 1 h, o Edwin como botão de gravar, mostrador LCD âmbar e lâmpada de estado.
- **A viagem** do pedido é uma cápsula-cassete que anda por cinco paradas com ícone: microfone, Diretor, Workers, o próprio Edwin e os blocos.
- **Os blocos** levam a faixa de quem executa: cobre quando o painel faz na hora, roxo quando o Vega delega aos Diretores.
- **O boletim** do topo mostra o Edwin e três números reais: em viagem, esperando a sua escolha e feitos.
- **Sons próprios**: `edwinRec` (a fita engata), `edwinParar`, `edwinFita` (a cápsula parte) e `edwinSelo` (blocos aprovados).

## Onde aparece
- **Página `/edwin`**, na seção **Painel** (antes "Início"), com a cor cobre:
  - à esquerda, a captura: contexto, título, texto, anexos e o gravador;
  - à direita, as viagens e o pedido aberto: a rota da cápsula, o resumo, a transcrição e os blocos.
- **Edwin flutuante**: botão em cobre acima do Vega, em toda tela menos a dele, inclusive na Conversa. Abre `/edwin?gravar=1&origem=…&cliente=…&projeto=…&negocio=…` com o contexto da tela (o mesmo foco que a tela dá ao Vega) e começa a gravar.
- **Atalhos "Gravar com o Edwin"**:
  - no herói da página do cliente;
  - na gaveta do negócio no CRM;
  - no cabeçalho da Conversa, com o projeto da conversa aberta.

## O caminho de um pedido
1. **Gravação.**
   - O navegador abre o microfone e só então cria o pedido (`POST /v1/painel/edwin`).
   - O `MediaRecorder` entrega uma parte a cada 20 s. Cada parte sobe direto no Storage (`anexos-vega/edwin/<pedido>/<n>-….webm` ou `.m4a` no iPhone), pela URL assinada de `POST /edwin/{id}/partes`, e é confirmada em `/partes/ok`.
   - A fila tenta de novo até 6 vezes. A tela fica acesa (Wake Lock). Na marca de 1 h a gravação para sozinha.
   - As partes só tocam juntas: o Diretor faz `cat` na ordem antes de transcrever.
2. **Envio** (`POST /edwin/{id}/enviar`).
   - Abre a conversa "Edwin: <título>" e manda ao Task Giver (`talk_to_agent`, papel `task_giver`, intenção `create_bot`) o pedido no modelo da frota: contexto, partes na ordem e como entregar.
   - Pedido sem áudio vai direto ao passo 4.
3. **Diretor e Workers.**
   - O bot da transcrição abre Workers (Gemini no navegador para o áudio; DeepSeek para revisar), salva a transcrição num Doc do Drive e entrega com `a2a edwin entregar <id> --arquivo t.md --link <Doc> --resumo "…"`. Sem a CLI 1.10 ou mais nova, a entrega vai por RPC direto em `edwin_deliver`.
   - As etapas vão com `a2a edwin etapa`.
4. **Edwin planeja.**
   - A cada minuto, o agendador das rotinas (`rotas::edwin::acordar`) pega o pedido "transcrito" e abre a conversa "Edwin: plano <título>", em que o Vega veste o Edwin.
   - O Edwin lê o contexto e grava os blocos com `edwin_gravar_blocos`. O pedido passa a "pronto".
   - O botão "replanejar com o Edwin" faz o mesmo na hora.
5. **Execução** (`POST /edwin/{id}/executar {blocks}`), sem confirmação:
   - **tarefa, demanda, CRM, cadastro e nota**: o painel executa na hora (`upsert_task`, `upsert_demand`, `upsert_crm_deal` e `upsert_client_activity`, `upsert_client`);
   - **proposta, Drive (Docs e Sheets), Diretor e conversa**: viram uma conversa do Vega ("Edwin → <bloco>"), que planeja e delega aos Diretores. O andamento volta com `edwin_etapa`.

## Cancelar (pedido do Gabriel, 02/11)
Uma gravação de teste pausada no Doiz não tinha como ser cancelada e ficava guardada à toa. Agora:
- **Pedido aberto** (página `/edwin`, painel da direita): link "cancelar este pedido", em qualquer estado menos o já cancelado. **Captura em andamento** (gravando, pausada ou já com partes subidas): botão "Descartar" ao lado de Gravar/Pausar; para o microfone sem subir a parte que faltava, espera as que estavam subindo e cancela o pedido.
- **API:** `POST /v1/painel/edwin/{id}/cancelar` chama `edwin_cancel` e apaga do Storage (`anexos-vega/edwin/<pedido>/…`) o que a função devolveu em `paths`. Cancelar de novo não faz mal; pedido cancelado não envia (409).
- **O que sai:** partes do áudio, anexos, texto, transcrição, resumo, blocos propostos, descartados e com erro, e o planejamento que esperava na fila da VPS (vira `erro: cancelado pelo Gabriel`). **O que fica:** o pedido (título, contexto, linha do tempo, conversas) com o estado "Cancelado", e blocos `feito` ou `executando` (já viraram tarefa, demanda ou conversa).
- Um cancelado fica cancelado: o gatilho `trg_edwin_cancelado_fica` impede que uma entrega ou um plano atrasado reabram o pedido.
- Migration `20261102010000_painel_edwin_cancelar.sql`; testes em `supabase/tests/edwin.sql`, `services/painel-api/tests/edwin.rs` e `apps/painel/tests/unit/edwin.test.ts`.

## Modelo (pedido do Gabriel, 01/11)
O Edwin roda no Haiku em esforço mínimo: ele redireciona tarefas para outras IAs e Workers, e isso é trabalho simples. No chat ele é o Vega vestido (Haiku desde 01/11); na fila da VPS, `EXECUTOR_MODELO_EDWIN` (padrão `haiku`, `--effort low`).

## Contexto de repositório (regra do Gabriel, 31/10)
O Edwin absorve contexto de vários repositórios pelo Cloud Cursor: `repo_pelo_cursor` (modo ler), um Cloud Agent por repositório, em paralelo, cada um devolvendo só o que o plano precisa. Pelo navegador, o Origin.

## Banco (migration `20261030291000_painel_edwin.sql`)
- `painel.edwin_requests`: o pedido.
  - Estados: gravando, enviado, no_diretor, transcrevendo, transcrito, planejando, pronto, erro, cancelado.
  - Guarda o contexto, o texto, os anexos, as partes do áudio, o Diretor, as duas conversas, a transcrição, o resumo e a linha do tempo.
- `painel.edwin_blocks`: os blocos.
  - Tipos: tarefa, demanda, crm, cliente, proposta, drive, chat, diretor, nota.
  - Estados: proposto, executando, feito, descartado, erro.
- Funções, só para `service_role`: `edwin_upsert`, `edwin_get`, `edwin_list`, `edwin_deliver`, `edwin_step`, `edwin_blocks_put`, `edwin_block_update`. Teste: `supabase/tests/edwin.sql`.

## Código
- API: `services/painel-api/src/rotas/edwin.rs`, com testes em `tests/edwin.rs`.
- Vega: `services/agente/src/tools/edwin.ts` (`edwin_ver_pedido`, `edwin_gravar_blocos`, `edwin_etapa`), com teste em `test/edwin.test.ts`.
- CLI do Grok 1.11.0 (o `a2a edwin` entrou na 1.10.0): `agentes/grokbot/cli/src/comandos-edwin.js` (`a2a edwin ver|listar|etapa|entregar`).
- Tela: `apps/painel/features/edwin/` e `app/(painel)/edwin/page.tsx`, com testes em `tests/unit/edwin.test.ts`.

## Custo da API (estudo do chat "Vega: cache da API do Claude", 30/10)
- O Edwin é o Vega vestido: a persona vai na mensagem, nunca no `system` nem em papel próprio (outra BASE no cache custaria cerca de US$ 0,84 por regravação; lida do cache, cerca de US$ 0,04).
- As ferramentas `edwin_*` ficam no fim do catálogo, depois das da `main`. A lista não varia por conversa (as ferramentas vêm antes do `system` no cache).
- O texto fixo do planejamento e do bloco mora no guia do Vega (§13, na BASE); a mensagem leva só os dados.
- Conversas de bloco rodam com `options.esforco = "medium"` (só delegam); o planejamento fica em alto.
- Blocos aprovados juntos: o primeiro abre na hora e aquece o cache, os outros abrem 15 s depois (ficam `na_fila` no bloco). Com o cache quente nada muda.
- Transcrição acima de 40 mil caracteres não vai inteira: a mensagem traz o resumo por tópicos do Diretor, o link e o total; o Edwin lê trechos com `edwin_ver_pedido` (`de` e `ate`, até 30 mil caracteres por vez).
- Medir: `llm_usage` das conversas `Edwin:%` e `Edwin →%`; a 1ª chamada de cada conversa nova deve vir com `cache_read_tokens` perto de 210 mil.

## Depois (proposta)
- O Edwin como agente próprio pela API: hoje é o Vega vestindo o Edwin numa conversa com nome próprio.
- Registro do Edwin na frota como Especialista, com estação própria na galáxia.
- Transcrição ao vivo durante a gravação.
