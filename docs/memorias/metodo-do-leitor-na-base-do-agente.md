# Método do leitor na BASE do Vega e do Distilla (01/11/2026)

Fonte do texto: `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md` e `docs/integracoes/aviso-do-metodo.txt` (palavras do Gabriel; sem regra nova, R13).

- `services/agente/src/metodo.ts` guarda o aviso (cópia exata do .txt; `test/metodo.test.ts` confere) e `comAviso()` (idempotente, respeita limite de tamanho).
- Onde entra: depois do cabeçalho de `BASE.txt` e `DISTILLA_BASE.txt`; no começo do PAPEL de manager, worker, scout, estrategista e Distilla (`papeis.ts`, `distilla/laco.ts`); na frente de todo pacote: `repo_pelo_cursor` (`promptDoAgente`), `falar_com_agente`, `pedir_ao_bot_central`, `pedir_briefing_ao_diretor`, `invocar_distilla`, plano do Distilla ao Diretor e `gravarPedidoNaVps`. `processo/08` entrou na camada média da BASE. Item 15 do gerente diz que o Vega repassa o mapa exato do leitor, não a leitura em massa. Lista de ferramentas intacta.
- Se o texto do aviso mudar na fonte: atualizar `metodo.ts`, rodar `npm run cache:atualizar` (regrava o cache uma vez), testar na VPS, deploy `bash infra/deploy.sh`.
- Medido (VPS, `base:contar`): manager 115 mil tokens, worker/scout ~101 mil. Cache: 1ª chamada gravou ~120 mil; as seguintes leram 120–128 mil (cache_read alto).
- Turnos reais (Haiku, thread de teste em `painel.chat_threads`): leitura pesada → cita o leitor e repasse do mapa; tarefa de repositório → `achar_no_repo` e `repo_pelo_cursor`, com caminhos exatos. Custo ~US$ 0,12 (regravação) + centavos.
- Falhas de teste que não são deste trabalho: "Mapa das conexões" (`cursor-sintetica` sem Falar), de outra sessão.

## Atualização 02/11/2026 (ordem do Gabriel: "SIM INCLUA" os MDs novos)
- Aviso ganhou o item 6a (testar de verdade; sem teste, "não testei") e o 7 (`processo/09`). BASE do Vega: `processo/08`, `09` e `10` na camada média; BASE do Distilla: os três na camada estável.
- Modelos antigos ("Haiku mínimo", "Sonnet alto", "Opus mínimo") corrigidos em `processo/05`, `07`, `manual-de-bordo`, `GUIA_DO_PAINEL_E_DO_VEGA`, `METODO_DE_EFICIENCIA` (agente), `papeis.ts` e descrições de `consultar_opus`/`invocar_distilla`. Hoje: Vega e Edwin Haiku 5.5 médio; Distilla Sonnet 5.5 médio; Spider Sonnet 5.5 baixo; Opus 5.5 baixo; scout/worker Haiku baixo. A citação de 31/10–01/11 do Gabriel em `processo/07` ficou como estava (histórico).
- "Leitor" definido no papel do gerente (item 15): só quem lê e entrega o exato; não é o estrategista (`consultar_opus`) nem o redator (`delegar_redacao`).
- Distilla em produção = `invocar_distilla` → fila da VPS (Claude Code, Sonnet 5.5), não o laço da API (`src/distilla/laco.ts`, sem uso pela ferramenta). O aviso vai no começo do prompt do pedido (`gravarPedidoNaVps`); a DISTILLA_BASE só vale se o laço da API voltar.
- Observado em produção: Vega explicou a hierarquia citando `processo/10`, definiu o leitor certo (≠ estrategista ≠ redator) e disse "não testei" onde não testou; pedido ao Distilla (id f23c131f…) respondeu "não consigo confirmar nem negar... não testei" e indicou o leitor (repo_pelo_cursor) para localizar o botão.
