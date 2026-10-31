# C4 — propostas-e-contratos (MD de Execução)

> **Branch:** `claude/propostas-sintetica-6d31c3` (worktree `.claude/worktrees/propostas-sintetica-6d31c3`, cortada da `main` em `578a840`)
> **Responsável:** Claude Code (chat "Painel | Propostas e contratos da Sintetica", aberto pelo "Painel A2A | Controle")
> **Data:** 2026-10-30
> **Pedido do Gabriel (texto dele):** "Se for fazer as propostas facilitadas assim, aproveita e pesquisa no meu Drive todas as propostas que fizemos até hoje para entender como fazemos as facilitadas e as que são em forma de contrato de serviços; e claro, a que montamos padrão da SINTETICA que tá na pasta da SINTETICA e no geral no meu Drive para colocar a marca d'água, mas claro que pode melhorar ela toda e a formatação e etc."

## Ampliação do pedido (2026-10-30, ~18h, vinda do Gabriel pelo chat de controle)
> "Minha ideia é que tenhamos uma área dentro do CRM, no card do cliente, a depender da fase da esteira que ele estiver, onde preenchemos os campos que precisamos para a proposta, mandamos mais um texto ou áudio ou documento, e aí ele monta a proposta com todo o contexto, escopo, etc."
>
> "Inclusive seria legal nos campos pedir as execuções principais do escopo, já que isso faz parte do jeito que pensamos as propostas."

O que muda (mensagem do controle): as tarefas 1 a 3 (inventário, método, modelos) viram a base do recurso; a tarefa 4 (rascunhos à mão) passa a sair do recurso novo, como teste no ar. Recurso: área **Proposta** na gaveta do negócio do CRM (`NegocioSheet`), que muda com a etapa da esteira; campos do método (incluindo a lista de **execuções principais do escopo**), usando os campos do cadastro do C2h; entradas extras de texto, áudio transcrito e documento; o Vega monta a proposta com todo o contexto do cliente, gera .docx e Google Doc na pasta `02`, grava a versão no banco (migration aditiva), registra atividade e mostra link e histórico na gaveta. Ponta a ponta: migration (commit e push na hora), API Rust com testes, ferramenta do Vega com testes e guia, tela com a identidade do painel, Fly e Vercel, teste no ar com a DOIZ e mais um prospect, capturas.

## RETOMADA (leia isto primeiro)
- **Fase 1 (método, inventário, modelos, rascunhos) CONCLUÍDA em 2026-10-30 ~17h50 e na main (`c5c3343`). Fase 2 (área Proposta no CRM): **no ar desde 30/10** (migration, `main`, Fly v51), testada no ar sem gastar crédito de API. Ver "Fase 2" abaixo.** Método em `docs/comercial/propostas-e-contratos.md` (cópia em Google Doc), inventário em `docs/comercial/inventario-propostas-e-contratos.md`, gerador em `docs/comercial/modelos/`.
- **Drive:** pasta nova `SINTETICA SOLUTIONS › Modelos comerciais (propostas e contratos)` (`1SHwfLngsuMcJpI-g7HFj9n9KP2LwBehH`) com os dois modelos em .docx e Google Doc, as prévias em PDF e o Doc do método. O modelo de junho (`SINTETICA_modelo_word_marca_dagua`) ficou intocado. Ids na seção 5 do método.
- **Rascunhos (nada enviado):** DOIZ `SIN-P-2026-001`, Piemonte `SIN-P-2026-002`, All Hands `SIN-P-2026-003` (propostas facilitadas) e FAENOL `SIN-C-2026-001` (contrato), cada um em .docx e Google Doc na pasta `02 Contratos e propostas` da empresa, com linha no "01 Índice de arquivos" dela. Ids na seção 6 do método.
- **Painel:** 4 atividades `proposal` gravadas em produção (`painel.client_activities`, keys `proposta-c4-doiz`, `contrato-c4-faenol`, `proposta-c4-piemonte-hotel`, `proposta-c4-all-hands`) por `supabase/scripts/propostas_atividades.py`. Conferido no banco; a tela do cliente não foi aberta.
- **Próximo ato (do Gabriel):** revisar os rascunhos, preencher os campos lavanda (CNPJ e sede da FAENOL, responsáveis da DOIZ e do Piemonte, comissão da All Hands) e decidir os itens **[novo]** do método (reajuste IPCA, multa e juros, teto de responsabilidade, numeração, validade). **Do controle:** decidir a sugestão para o Vega (seção 7 do método).

## Ler / Touch / Do not touch
- **Ler:** `contexto/historico/05_concepcao_marca_bruno.md`, `06_identidade_visual.md`, `contexto/06_respostas_do_gabriel_2026-10-27.md`, `docs/memorias/2026-10-28--claude-code--drive-clientes.md`, `supabase/scripts/clientes_crm_dados.py`, Doc do Drive "SINTETICA Solutions — Identidade Visual da Marca" (`1nwYRSRdOwl0zWN_El5QDAndPObLq0zt517LdmK_yvDA`).
- **Touch:** `docs/comercial/**` (pasta nova), este MD, `docs/memorias/`, `docs/README.md` (linha da pasta nova), `supabase/scripts/propostas_atividades.py` (novo, só chama `upsert_client_activity`).
- **Do not touch:** `apps/painel/**`, `packages/**`, `services/**`, `supabase/migrations/**` (chat "Campos novos do cadastro"), guia do Vega.

## Tópicos
- [x] T0. Worktree atualizado (`git merge origin/main`: já em dia). MDs lidos.
- [x] T1. Inventário: 308 resultados brutos no Drive + varredura de Desktop/Documents/Downloads; 17 propostas, 7 contratos/NDA/recibo, 3 versões do modelo, achados fora do escopo registrados. Docs de credenciais não abertos.
- [x] T2. Método escrito (`docs/comercial/propostas-e-contratos.md`, com README da pasta) e cópia em Google Doc `1kvap5O6TSBrXyUqvHnPdoJolU6u3VRw_pxXOXOAvkmg`.
- [x] T3. Dois modelos novos (.docx com fontes embutidas + Google Doc) na pasta nova dentro de SINTETICA SOLUTIONS. Validação XSD do .docx (skill docx): todos passaram.
- [x] T4. Prévias conferidas página a página no LibreOffice e no PDF exportado do Google Doc (marca d'água, capa, cabeçalho, rodapé, numeração) e enviadas ao Gabriel com SendUserFile.
- [x] T5. Rascunhos nas pastas `02` + índices atualizados + atividade `proposal` no painel.
- [x] T6. Memória `docs/memorias/2026-10-30--claude-code--propostas-e-contratos.md`, commit, merge na main, push.

## Decisões
- **Marca d'água = símbolo de quatro traços** (o Doc de identidade indica esse símbolo para marca d'água), em lavanda com transparência, centralizado na página. O original usava o wordmark.
- **Logo do SVG oficial do site** (`C:\dev\sintetica_site\public\SINTETICA-PRETO.svg`), com o E de três barras. O PNG do modelo de junho tinha o E comum.
- **Fontes embutidas** (Montserrat e Inter, OFL, `fsType 0`): sem isso o Word do Gabriel troca por outra fonte. Script próprio (`ferramentas/embed_fonts.py`), ofuscação ECMA-376.
- **Cabeçalho e rodapé em tabela sem borda**: o Google Docs perdeu a tabulação à direita no primeiro teste.
- **Proposta facilitada com 2 páginas no modelo e 3 nos rascunhos** (cronograma + três frentes). Tentativas de caber em 2 cortavam conteúdo útil; regra: assinatura nunca sozinha numa página ("Limites" desce junto).
- **Rascunhos escolhidos pelo banco:** DOIZ, FAENOL e Piemonte têm tarefa explícita de proposta; All Hands precisa da proposta de parceria para a conversa com o Tiago. Azzas, Colabor e Mercure ficaram de fora (o próximo passo ainda é diagnóstico ou confirmação).
- **FAENOL:** escopo da versão de 28/10 (gestão financeira e painéis) com as condições de 24/08 (R$ 3.500, 8 h semanais, mínimo de 6 meses). CNPJ marcado para confirmar: no CNES aparece ligado ao Serviço Social Autônomo de Nova Lima.
- **Fontes fora do Git:** os .ttf são baixados por `baixar_fontes.py`, para não redistribuir fonte modificada.

## O que quebrou e foi corrigido
- `soffice` travou uma vez (processo da conversão anterior preso): encerrar `soffice.bin` antes de converter.
- A tabela de fontes vazia do `docx` vem como `<w:fonts …/>`: o embed passou a abrir a tag.
- Atualização dos "01 Índice": a primeira escrita copiou duas linhas da tabela vizinha para a seção 02 (o HTML exportado pelo Google tem `<thead>` sem fechar). Corrigido na mesma hora e conferido em texto nas quatro empresas.

## Sugestão para o Vega (para o controle decidir)
Ver seção 7 de `docs/comercial/propostas-e-contratos.md`: ao pedir proposta, seguir o método, gerar pelo `rascunhos.js` ou copiar o Google Doc do modelo, salvar como `RASCUNHO — …` na pasta `02`, registrar atividade `proposal`; nunca enviar; nunca pôr estimativa em `ticket_cents`; na rotina `crm-follow-up`, negócio em `proposal` sem atividade `proposal` vira tarefa.

## Ambiente
- LibreOffice 26.x instalado pelo `winget` (TheDocumentFoundation.LibreOffice) para as prévias.
- Python: `fonttools`, `psycopg[binary]`, `defusedxml`, `lxml` instalados no Python do usuário.
- Nenhuma variável nova; usados `GOOGLE_DRIVE_*` (`~/.sintetica/painel-drive-b6.env.local`) e `PAINEL_DATABASE_URL` (`~/.sintetica/painel-prod.env`).

## Ampliação 3 (2026-10-30, noite): a geração vai pela frota, não pelo Vega
> "Por que caralhos iria gastar 3 dólares só pra isso ??? Tem que terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre"

**O erro:** a Fase 2 gerava a proposta com uma conversa do Vega (API do Claude): medido em `llm_usage` (28 a 30/10), cada conversa custa US$ 2 a 3 (9 a 11 rodadas a US$ 0,28 a 0,38). O método de eficiência (`processo/05`, escada de decisão) já mandava descer para Worker gratuito antes de Haiku e Sonnet, e eu fui direto ao degrau caro.

**O que mudou (Edwin como modelo):**
- `POST /crm/deals/{id}/proposal/generate` abre a versão e manda o pedido ao **Task Giver** (`talk_to_agent`, `create_bot`), no modelo da frota, com uma conversa "Proposta SIN-P-… vN · Empresa". Sem Vega, sem `checar_limite_do_vega`, sem API paga. O pedido leva só instruções e o formato (limite de 12.000 caracteres do `talk_to_agent`); o contexto inteiro o Diretor lê com `a2a proposta ver <id>`.
- **CLI `a2a` 1.12.0:** `a2a proposta ver | etapa | entregar` (`comandos-proposta.js`, 4 testes; 73 no total). `entregar` valida o mínimo do JSON antes de gravar (objeto, `titulo`, `frentes`, `precos`, listas) e diz o que corrigir. Sem a CLI nova, RPC `deliver_crm_proposal_content`.
- **Migration `20261030301000_painel_proposta_pela_frota.sql`** (aditiva): estados `drafted` e `building`, colunas `director`, `command_id`, `via`, `claimed_at`, funções `step_crm_proposal_version` e `deliver_crm_proposal_content`, `update_crm_proposal_version` e o retrato com os campos novos.
- **Agendador** (`rotas::propostas::acordar`, a cada minuto, junto com o do Edwin): pega a versão `drafted`, pede o .docx à rota de código do agente (`POST /v1/propostas/docx`, `montarDocx`, esquema tolerante: chave a mais é ignorada e texto comprido não corta), salva .docx e Google Doc na subpasta 02 e fecha (`ready` + atividade). Conteúdo fora do formato vira `error` com a lista do que corrigir; sem entrega em 90 minutos vira `error`; montagem travada há 15 min volta para a fila.
- **Tela:** estados *na frota* → *montando o documento* → *pronta* (ou *com erro*), com o Diretor e a etapa; textos "para a frota"; sem menção ao Vega como executor.
- **Vega:** `ver_proposta` e `gerar_proposta` continuam (só se o Gabriel pedir a ele); guia §14 diz que ele **não** abre conversa para isso e delega ao Task Giver.
- **Método, sempre (pedido do Gabriel):** `processo/05` ganhou **L6** (terceirizar com a frota) e **L7** (testar sem modelo) com a frase dele e o registro numérico; `CLAUDE.md` ganhou a regra; `docs/integracoes/manual-de-bordo.md` manda documento comercial para o Task Giver; `agentes/grokbot/LEIA_PRIMEIRO_GROK.md` §12 explica a proposta ao Diretor; método de propostas (seção 3c) reescrito.
- **Testes:** API `tests/propostas.rs` reescrito (gerar → pedido ao Task Giver com o link de `a2a proposta ver`, RPC do Diretor, agendador com agente e Drive falsos, erro de formato, 90 minutos, remontagem, porta do Vega); agente 164; CLI 73; painel `proposta-do-crm`. `painel_telas::usage_devolve_total…` falha depois das 21h de Brasília por causa do relógio (já era assim; não é desta mudança).

## Fase 2 — área Proposta no CRM (no ar)
- [x] F2.1 Execuções principais no método (seção 3b, com a frase do Gabriel) e a área do CRM (seção 3c). Estrutura do campo tirada das propostas antigas: nome, o que entrega, fase/prazo, valor separado (FENSOR, FAENOL, Real Olímpico, Áurea, SJV).
- [x] F2.2 Migration aditiva `20261030261000_painel_crm_propostas.sql` (`crm_proposals`, `crm_proposal_versions`, `crm_proposal_counters`; funções `get_crm_proposal`, `upsert_crm_proposal`, `start_crm_proposal_version`, `update_crm_proposal_version`, `get_crm_proposal_version`; números SIN-P-2026 a partir de 004 e SIN-C-2026 a partir de 002). Testada no Postgres 16 local; **commit e push na branch na hora (`c437948`)**. **NÃO APLICADA EM PRODUÇÃO: o modo automático bloqueou ("Production Deploy").**
- [x] F2.3 API Rust `services/painel-api/src/rotas/propostas.rs`: tela (`GET/PATCH /crm/deals/{id}/proposal`, `POST …/generate`) e porta interna (`GET /crm/proposals/{id}`, `POST …/document`, `POST …/fail`); conversa do Vega com os documentos anexados (`chat::abrir_conversa_do_vega_com_anexos`); entrega sobe .docx e Google Doc (conversão pelo `upload_bytes_as` novo do conector) na subpasta "02"; versão vira erro se o turno acabar sem entrega; evento ao vivo `client` para as tabelas novas. Testes: `tests/propostas.rs` (ponta a ponta com agente e Drive falsos) + 3 de unidade; chat, clientes e Drive seguem verdes.
- [x] F2.4 Vega: gerador em `services/agente/propostas/` (ESM; fontes embutidas em Node com `fflate`), ferramentas `ver_proposta` e `gerar_proposta` (`src/tools/propostas.ts`, fim do catálogo: 69 ferramentas), guia §14, BASE regenerada (`cache:atualizar`). Testes: `test/propostas.test.ts` (5) e a suíte inteira do agente (158 verdes). Imagem do Fly inclui a pasta (`infra/Dockerfile`, `.dockerignore`).
- [x] F2.5 Tela: `apps/painel/features/clientes/proposta/` na gaveta do negócio. Fase pela etapa (briefing, proposta, contrato, encerrada), cadastro do C2h no topo, execuções em cartões, campos do método, entradas (texto, ditado com `useDitado`, arquivo de áudio transcrito, documento pelo `subirAnexo`), gerar, versões com links. `Seletor` do `packages/ui`, nenhum select nativo. Testes: `tests/unit/proposta-do-crm.test.ts`; suíte do painel 454 verdes; typecheck limpo.
- [x] F2.6a **Teste local ponta a ponta** (API + agente + Next na máquina, banco local com a DOIZ e a FAENOL copiadas de produção, Drive real numa pasta de teste `SINTETICA SOLUTIONS › Modelos comerciais › _teste local da área Proposta (pode apagar)`): campos e duas execuções preenchidos na tela, texto, documento (Storage) e áudio em português (transcrito pelo Gemini) entraram; "Gerar proposta" → o Vega montou e entregou `SIN-P-2026-006 v1` (número do banco local) com .docx e Google Doc na subpasta 02 de teste e a atividade `proposal`. Capturas em `docs/diario/execucoes/capturas/c4-local/`. Corrigido no teste: "mudanças não salvas" falso na primeira carga, execução sem linha inicial, gaveta estreita (execução em cartão), número repetido no nome da frente ("1. 1.").
- [x] F2.6b **Produção, publicada em 30/10 (OK do Gabriel: "Pode publicar")**:
  - Migration `20261030261000` aplicada no Supabase por `psql` em transação, com a linha em `supabase_migrations.schema_migrations`. Contadores: `SIN-P-2026` em 3 (os 001 a 003 são os rascunhos à mão) e `SIN-C-2026` em 1.
  - `main` com tudo (Vercel publicou a tela); merges com o Edwin e o CRM agêntico resolvidos (ferramentas do Vega: 72; guia §13 Edwin, §14 Propostas).
  - Fly: **v51** (API + Vega). Duas tentativas falharam antes, sem tirar nada do ar: (1) o Dockerfile tinha um CR literal no `sed` do `start.sh` que o meu editor em Python partiu; agora é `s/$//`; (2) o estágio de compilação do agente não copiava `services/agente/propostas` (o `tsc` importa o gerador). Corrigido nos dois Dockerfiles e validado com `docker build --check` e com o estágio do agente construído localmente antes do deploy.
  - Teste no ar **sem gastar crédito da API**: `docs/comercial/modelos/ferramentas/teste_no_ar.py` (12 conferências ok: login, BFF, API, banco, gerador, Drive, atividade, limpeza). Captura da gaveta da DOIZ no ar em `docs/diario/execucoes/capturas/c4-no-ar/`.
- **Custo medido (llm_usage de 28 a 30/10):** cada conversa do Vega custa em média **US$ 2 a 3** (9 a 11 rodadas de US$ 0,28 a 0,38). Por isso **nenhuma geração real do Vega foi feita no ar**; a única geração real foi a do teste local (conta Anthropic, custo não medido). O pedido ao Vega agora limita a 6 chamadas de ferramenta e 2 leituras do Drive.
- **Geração real da DOIZ:** pela frota (ver a Ampliação 3), sem custo de API; razão social e CNPJ da DOIZ faltam no cadastro.

### Scripts (sem gastar token)
- `bash scripts/painel/publicar.sh [--tudo] [--fly] [--sem-push]`: merge da `origin/main` (conflito em arquivo gerado, como a BASE do Vega, é resolvido sozinho), testes, push na `main` e, com `--fly`, deploy e conferência.
- `bash scripts/painel/testar-local.sh [--sem-rust]`: testes da área Proposta (agente, painel, API Rust), ~12 s.
- `python docs/comercial/modelos/ferramentas/teste_no_ar.py --pasta-drive 1Ph9KD2KQlzKy7yBfYtDjLHqjPQulLTXL`: teste no ar sem modelo; cria e apaga um cliente de teste e devolve os contadores.

### Proposta pela frota: no ar (30/10, noite; OK do Gabriel: "Pode aplicar e publicar")
- Migration `20261030301000_painel_proposta_pela_frota.sql` aplicada no Supabase (transação + linha em `supabase_migrations.schema_migrations`). `main` publicada (`f4da3a1`, Vercel). **Fly v53** (API + Vega + rota `/v1/propostas/docx`), `/readyz` 200, login da Vercel 200.
- **Teste no ar sem modelo:** `teste_no_ar.py` com 13 conferências ok na v53 (login, BFF, campos/execuções, versão, RPC do Diretor, agendador montou o .docx, Google Doc na pasta de teste, atividade `proposal`, limpeza e contadores devolvidos). Custo de API: zero.
- **DOIZ pela frota (pedido real):** campos e execuções preenchidos pela tela (BFF) a partir do rascunho SIN-P-2026-001 e `Gerar` pedido às ~21h45 (Brasília). Número **SIN-P-2026-004 v1**, via frota, Diretor Task Giver; versão `94c92c28-fc20-4641-8c07-97e4a6a52b81`. O Task Giver criou o bot `proposta-94c92c28` em ~80 s ("Proposta · SIN-P-2026-004 v1 · DOIZ Life"), a versão foi a "lendo o contexto" e **ficou aí por 35+ min**: o bot não deu mais sinal, enquanto Task Giver e Grok Machine estavam ocupados com outras tarefas da frota. O painel continua sozinho: se o Diretor entregar (`a2a proposta entregar`), o agendador monta o .docx/Google Doc em até 1 min; se não entregar, a versão vira erro aos 90 min e o botão Gerar abre outra. Custo de API: zero. Outro prospect (FAENOL/Piemonte) não foi pedido para não empilhar na frota ocupada.
- Observação técnica (fato, sem regra): o pool de sessão do Supabase (15 conexões) saturou durante a espera com vários chats ligados; o acompanhamento passou a ser pela tela (BFF), que não abre conexão.
- Faltam: ver a DOIZ entregue pela frota (versão `94c92c28…` na gaveta do negócio DOIZ), razão social e CNPJ da DOIZ no cadastro, e os itens [novo] do método para o Gabriel decidir (reajuste IPCA, multa/juros, teto de responsabilidade, numeração, validade).
