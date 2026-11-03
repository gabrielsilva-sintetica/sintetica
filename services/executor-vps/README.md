# services/executor-vps — executor da fila da VPS

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Reivindica os pedidos de `painel.vps_pedidos` (porta interna `/v1/interno/vps/*`), roda cada um com a ferramenta do tipo e devolve a saída. Agentes: `edwin`, `distilla`, `spider`, `gpt` (Oficina GPT, unidade `executor-gpt`) e `atlas` (o Atlas usa as ferramentas da VPS por aqui, 02/11). Tudo fica registrado: o pedido na fila e uma linha em `llm_usage` por conclusão, com o motor de verdade.

| Arquivo | Para quê |
|---|---|
| `bin/executor.mjs` | `rodar` (o laço, serviço `executor-vps`) e `estudo` (estudo diário do Spider, timer `estudo-spider`) |
| `src/config.mjs` | variáveis e o roteador por tipo: `leitura`, `plano`, `codigo` (Claude Code), `cursor-*` (CLI do Cursor, cai para o Claude Code), `front` (Antigravity), `comando` (bash sem IA), mais os tipos por agente |
| `src/laco.mjs` | vagas em paralelo, sessão por frente, worktree e branch para código, batimento, relato na frota e conclusão |
| `src/claude.mjs` | `claude -p`, `agy -p` e a CLI do Cursor, com a espera no limite da assinatura |
| `src/shell.mjs` | o tipo `comando`: bash na pasta do repositório, sem o aviso do método, teto `EXECUTOR_COMANDO_MIN` |
| `src/gpt.mjs` | pedidos do agente gpt para a Oficina GPT |
| `src/frota.mjs`, `src/api.mjs`, `src/prompts.mjs`, `src/aviso.mjs`, `src/estudo.mjs` | relato na galáxia, porta interna, prompt por agente, aviso do método e o estudo do Spider |
| `deploy/` | unidades do systemd do usuário (`executor-vps`, `espelho-de-mds`, `estudo-spider`, `skills-das-camadas`) |
| `test/executor.test.mjs` | testes sem Claude Code e sem painel (`npm test`) |

## Conexões
- Painel: `PAINEL_API_URL`, `PAINEL_INTERNAL_KEY`; env em `~/.sintetica/executor-vps.env` (`EXECUTOR_AGENTES=edwin,distilla,spider,atlas`).
- Programas da VPS: `claude`, `agy`, `agent` (CLI do Cursor), `bash` e o que o comando chamar.
- Uso em `llm_usage` (conta assinatura): `vps-claude-code:<tipo>`, `vps-cursor:<tipo>`, `vps-agy:front`, `vps-comando`, `vps-gpt:<tipo>`; quem pediu em `tool_names`. Mapa: `docs/ambiente/MAPA_DAS_CONEXOES.md`, seção `vps-pedidos`.
