# Método do leitor na BASE do Vega e do Distilla (01/11/2026)

Fonte do texto: `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md` e `docs/integracoes/aviso-do-metodo.txt` (palavras do Gabriel; sem regra nova, R13).

- `services/agente/src/metodo.ts` guarda o aviso (cópia exata do .txt; `test/metodo.test.ts` confere) e `comAviso()` (idempotente, respeita limite de tamanho).
- Onde entra: depois do cabeçalho de `BASE.txt` e `DISTILLA_BASE.txt`; no começo do PAPEL de manager, worker, scout, estrategista e Distilla (`papeis.ts`, `distilla/laco.ts`); na frente de todo pacote: `repo_pelo_cursor` (`promptDoAgente`), `falar_com_agente`, `pedir_ao_bot_central`, `pedir_briefing_ao_diretor`, `invocar_distilla`, plano do Distilla ao Diretor e `gravarPedidoNaVps`. `processo/08` entrou na camada média da BASE. Item 15 do gerente diz que o Vega repassa o mapa exato do leitor, não a leitura em massa. Lista de ferramentas intacta.
- Se o texto do aviso mudar na fonte: atualizar `metodo.ts`, rodar `npm run cache:atualizar` (regrava o cache uma vez), testar na VPS, deploy `bash infra/deploy.sh`.
- Medido (VPS, `base:contar`): manager 115 mil tokens, worker/scout ~101 mil. Cache: 1ª chamada gravou ~120 mil; as seguintes leram 120–128 mil (cache_read alto).
- Turnos reais (Haiku, thread de teste em `painel.chat_threads`): leitura pesada → cita o leitor e repasse do mapa; tarefa de repositório → `achar_no_repo` e `repo_pelo_cursor`, com caminhos exatos. Custo ~US$ 0,12 (regravação) + centavos.
- Falhas de teste que não são deste trabalho: "Mapa das conexões" (`cursor-sintetica` sem Falar), de outra sessão.
