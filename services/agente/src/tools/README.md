# src/tools — catálogo de ferramentas do contrato 07

| Arquivo | Para quê |
|---|---|
| `catalog.ts` | o catálogo de ferramentas (46, contadas em `test/fundacao.test.ts`) com esquema estrito (zod), descrição em PT-BR e execução via `/v1/interno/*`; `ferramentasParaApi()` gera a lista determinística enviada à API (fora do núcleo, com `defer_loading`) |
| `nucleo.ts` | o núcleo congelado de ferramentas: só essas entram no prefixo do cache; as outras vão adiadas e o Vega acha pela busca |
| `edwin.ts` | Edwin, o gravador de bordo: `edwin_ver_pedido`, `edwin_gravar_blocos`, `edwin_etapa`, via `/v1/interno/edwin/*`; no fim do `CATALOGO` |
| `clientes.ts` | ferramentas da seção Clientes (C2): `ver_clientes`, `ver_cliente`, `ver_crm`, `gravar_cliente`, `gravar_negocio_crm`, `registrar_atividade_cliente`, `ajustar_rotina`, via `/v1/interno/clients`, `/crm` e `/routines`; registradas no fim do `CATALOGO`. Desde a C2h: cadastro (`legal_name`, `cnpj`, `city`, `region`, `size`, `competitors`, `tools`, `sources`, `researched_at`), ticket de referência e `decision_maker` no negócio, filtros `city` e `tool` |
| `clientes.ts` | ferramentas da seção Clientes (C2): `ver_clientes`, `ver_cliente`, `ver_crm`, `gravar_cliente`, `gravar_negocio_crm`, `registrar_atividade_cliente`, `ajustar_rotina`, via `/v1/interno/clients`, `/crm` e `/routines`; registradas no fim do `CATALOGO`. Desde a C2h: cadastro (`legal_name`, `cnpj`, `city`, `region`, `size`, `competitors`, `tools`, `sources`, `researched_at`), ticket de referência e `decision_maker` no negócio, filtros `city` e `tool`; `ver_crm` traz `last_activity_at` e `overdue_tasks` (radar, C2i) |
| `frota.ts` | frota do Grok (D1): `ver_frota`, `ver_conversa_com_agente`, `falar_com_agente`, `pedir_ao_bot_central`, `avisar_painel`, `ver_metricas_de_velocidade`, `ver_maquinas_e_workers`, via `/v1/interno/fleet`, `/agent-messages`, `/agents/talk`, `/notices`, `/metrics/speed` e `/compute`; registradas no fim do `CATALOGO`, depois das de clientes. Método em `instrucoes/FROTA_DO_GROK.md` |
| `distilla.ts` | o Distilla (D3): `invocar_distilla` (plano, polimento 5x, consulta; roda `src/distilla/laco.ts` dentro do turno) e `atribuir_distilla` (coleção `distilla-atribuicoes`); registradas no fim do `CATALOGO` |
| `delegar.ts` | `delegar_leitura`: busca o material, entrega ao scout (saída estruturada) ou ao worker (resposta curta) |
| `packet.ts` | espelho em zod do contrato 04 (um teste compara com o JSON Schema real) (aceite, `read`, `touch` e `do_not_touch` opcionais; `acceptance` é texto livre ou lista) |
| `whatsapp.ts` | C3: `ver_conversas_whatsapp`, `ler_conversa_whatsapp`, `buscar_no_whatsapp`, `resumo_comercial` (todas leitura, porta interna `/v1/interno/whatsapp/*`; mensagens em linhas curtas) |
| `propostas.ts` | C4: `ver_proposta` (leitura) e `gerar_proposta` (escrita interna) da área Proposta do CRM: lê a versão pedida (`/v1/interno/crm/proposals/{id}`), monta o .docx com `propostas/gerar.mjs` e entrega em `…/document` (a API salva .docx e Google Doc na pasta 02 do cliente); `erro` vai para `…/fail`. Registradas no fim do `CATALOGO` |
| `cursor.ts` | repositório pelo Cloud Cursor (regra do Gabriel, 31/10): `repo_pelo_cursor` (modo ler ou alterar; cria o Cloud Agent pela API v1 e espera o resultado) e `ver_agente_cursor`. Contas `CURSOR_API_KEY_SINTETICA` (cursor-2) e `CURSOR_API_KEY` (cursor-1), com troca automática quando uma recusa. No núcleo e emprestadas ao Distilla. Ver `docs/integracoes/cursor.md` §7 |
| `tipos.ts` | tipos `ToolDef`, `ToolCtx`, `ToolOutput` e `ErroDeFerramenta` |

Regra: ferramenta `confirm` **não** tem `executar`; o laço só cria a `pending_action`. Como adicionar: `docs/integracoes/agente.md` (seção 10).
