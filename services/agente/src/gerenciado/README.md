# src/gerenciado — agentes gerenciados da Claude Platform no chat do painel

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Ordem do Gabriel (02/11): "colocando os agentes VEGA e Edwin como os agentes em produção no painel, para testar em execuções MUITO simples e baratas, mas reais". No chat (principal e flutuante), o seletor **Quem responde** escolhe entre o **Vega** de sempre (padrão, todas as ferramentas), o **VEGA gerenciado** e o **Edwin gerenciado**. Os gerenciados chamam o **Atlas** (camada 1) sozinhos, por MCP (`https://sintetica-atlas.fly.dev/mcp`, credencial no cofre da Platform); o painel não roda laço de ferramenta para eles. Desde 03/11 também o **Spider gerenciado** (Sonnet 5.5 baixo, conselheiro Opus; `agentes/camadas-piloto/README.md` § Spider gerenciado) e a **Distilla gerenciada** (Sonnet 5.5 alto, com o repositório da Sintetica montado na sessão em `/workspace/sintetica`; publica e confere pela fila da VPS; § Distilla gerenciada). A escolha vai em `options.agente` (`vega` · `vega-gerenciado` · `edwin-gerenciado` · `spider-gerenciado` · `distilla-gerenciada`); a painel-api repassa as opções como vieram.

| Arquivo | Para quê |
|---|---|
| `agentes.ts` | ids dos agentes gerenciados: lê `agentes/camadas-piloto/estado.json` (ou `AGENTE_GERENCIADOS_ESTADO`): `agente`/`versao`, `edwin`/`edwin_versao`, `ambiente_mcp`, `cofre_atlas`, `memoria`, `memoria_edwin`; sem arquivo (Fly), os padrões de 02/11 (VEGA v4, Edwin v1) |
| `agentes.ts` (Distilla) | com `distilla` no estado: a Distilla roda no ambiente `ambiente_front` com o repositório montado; com `vega_com_distilla`, o VEGA também (o time divide o contêiner da sessão) e leva a memória dela junto (só leitura). Sem `DISTILLA_GITHUB_TOKEN`, a sessão nasce sem o repositório (log `sessao_sem_repositorio`) |
| `sessoes.ts` | uma sessão da Platform por conversa e agente, em `sessoes-gerenciadas.json` na pasta de estado (sobrevive ao reinício) |
| `turno.ts` | o turno: cria ou retoma a sessão no ambiente do MCP com o cofre (orçamento = menor entre `AGENTE_GERENCIADO_TETO_USD` e o que resta do teto da conversa), transmite os eventos como SSE do chat (`text_delta`, `tool_call`/`tool_result` das ferramentas, do MCP do Atlas, do time e do conselheiro, `usage`, `done`) e grava cada chamada em `painel.llm_usage` (conta `vega`). Ferramenta customizada recebe erro (a sessão não fica presa) |

## Custo gravado em `painel.llm_usage`
- `purpose = vega-gerenciado` (ou `edwin-gerenciado`, `spider-gerenciado`), `layer = manager`: cada `span.model_request_end` pelo preço de tabela do modelo do agente (Haiku 5.5; Sonnet 5.5 no Spider).
- O Atlas (o `services/agente` atrás do MCP, `services/agente/src/atlas`) grava o próprio uso, na conversa "Atlas: …" que cada pedido abre; o painel só mostra o custo dele no resumo do passo e dá a essa conversa o dono da conversa da pessoa (`POST /v1/interno/threads/{atlas}/dono`), para o custo do Atlas entrar no teto por usuário.
- `purpose = vega-gerenciado:tempo`: segundos ativos da sessão × US$ 0,08/hora.
- `purpose = vega-gerenciado:ajuste`: diferença para o custo de tabela da sessão (`list_cost`, arredondado ao centavo), quando passa de um centavo (o conselheiro Opus aparece aqui).

- Agente do time dentro da sessão do VEGA (Distilla, Spider, Edwin): o fio dele não manda as chamadas ao fluxo principal; no fim do turno o painel lê o custo de tabela de cada fio (`sessions.threads.list`, cumulativo, em centavos) e grava a diferença como linha do agente (`purpose = distilla-gerenciada`, `spider-gerenciado`, `edwin-gerenciado`, com o modelo dele). Só o resto vai para o `:ajuste`.

O teto por usuário (Bruno: US$ 5/dia, US$ 20/mês) continua na painel-api, que soma estas linhas antes de cada mensagem.

## Conexões
- Claude Platform (Managed Agents, beta) pela conta do Vega: `ANTHROPIC_API_KEY_VEGA` (`docs/ambiente/MAPA_DAS_CONEXOES.md`, seção `anthropic-vega`).
- Atlas: servidor MCP no Fly `sintetica-atlas` (chat atlas-mcp-edwin); a sessão só leva o cofre `cofre_atlas`.
- GitHub (Distilla): `DISTILLA_GITHUB_TOKEN` monta `gabrielsilva-sintetica/sintetica` na sessão (`resources` `github_repository`; o token não entra no contêiner, o push vai pelo proxy de git da plataforma). Cofre `distilla-github`.
- Variáveis (só nomes): `ANTHROPIC_API_KEY_VEGA`, `DISTILLA_GITHUB_TOKEN`, `AGENTE_GERENCIADO_TETO_USD` (padrão 1), `AGENTE_GERENCIADOS_ESTADO` (opcional), `AGENTE_ESTADO_DIR`.
- Teste sem modelo: `test/gerenciado.test.ts`.
