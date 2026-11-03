# src/gerenciado — agentes gerenciados da Claude Platform no chat do painel

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Ordem do Gabriel (02/11): "colocando os agentes VEGA e Edwin como os agentes em produção no painel, para testar em execuções MUITO simples e baratas, mas reais". No chat (principal e flutuante), o seletor **Quem responde** escolhe entre o **Vega** de sempre (padrão, todas as ferramentas) e o **VEGA gerenciado**. A escolha vai em `options.agente` (`vega` · `vega-gerenciado` · `edwin-gerenciado`); a painel-api repassa as opções como vieram.

| Arquivo | Para quê |
|---|---|
| `agentes.ts` | ids dos agentes gerenciados: lê `agentes/camadas-piloto/estado.json` (ou `AGENTE_GERENCIADOS_ESTADO`); sem arquivo, os do VEGA. O Edwin entra quando o estado tiver `edwin_agente` |
| `sessoes.ts` | uma sessão da Platform por conversa e agente, em `sessoes-gerenciadas.json` na pasta de estado (sobrevive ao reinício) |
| `turno.ts` | o turno: cria ou retoma a sessão (orçamento = menor entre `AGENTE_GERENCIADO_TETO_USD` e o que resta do teto da conversa), transmite os eventos como SSE do chat (`text_delta`, `tool_call`/`tool_result`, `usage`, `done`), atende `pedir_a_camada_1` pelo Atlas e grava cada chamada em `painel.llm_usage` (conta `vega`) |
| `atlas.ts` | o Atlas (camada 1), porte do `agentes/camadas-piloto/atlas.mjs`: Haiku 5.5 alto; repositório pela CLI do Cursor da VPS, banco por consultas nomeadas (psql da VPS) |

## Custo gravado em `painel.llm_usage`
- `purpose = vega-gerenciado`, `layer = manager`: cada `span.model_request_end` pelo preço de tabela do Haiku 5.5.
- `purpose = atlas`, `layer = worker`: cada chamada do Atlas.
- `purpose = vega-gerenciado:tempo`: segundos ativos da sessão × US$ 0,08/hora.
- `purpose = vega-gerenciado:ajuste`: diferença para o custo de tabela da sessão (`list_cost`, arredondado ao centavo), quando passa de um centavo (o conselheiro Opus aparece aqui).

O teto por usuário (Bruno: US$ 5/dia, US$ 20/mês) continua na painel-api, que soma estas linhas antes de cada mensagem.

## Conexões
- Claude Platform (Managed Agents, beta) pela conta do Vega: `ANTHROPIC_API_KEY_VEGA` (`docs/ambiente/MAPA_DAS_CONEXOES.md`, seção `anthropic-vega`).
- Atlas: CLI do Cursor (`~/.local/bin/agent`, `CURSOR_API_KEY_SINTETICA`) e `~/.sintetica/vps-db-direta.env` na VPS; fora da VPS ele avisa que não lê.
- Variáveis (só nomes): `ANTHROPIC_API_KEY_VEGA`, `AGENTE_GERENCIADO_TETO_USD` (padrão 1), `AGENTE_GERENCIADOS_ESTADO` (opcional), `AGENTE_ESTADO_DIR`.
- Teste sem modelo: `test/gerenciado.test.ts`.
