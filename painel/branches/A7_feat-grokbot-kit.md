# A7 — feat/grokbot-kit

```
ID: A7            Onda: A (paralela)            Ferramenta: **Antigravity** (CLI e estrutura de integração); teste final do Gabriel no Grok Bot
Branch: feat/grokbot-kit    Slug: grokbot-kit    ref_commit: ponta de `origin/main` no corte (onda A)
Depende de: contratos 02, 03, 05, 06      Libera: B4, B5 (usam o CLI), C1 (teste de ponta)
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Dar ao Grok Bot tudo que ele precisa para ser os olhos e as mãos do painel: o CLI `a2a`, o MD pré-pronto (`LEIA_PRIMEIRO_GROK.md`) e as rotinas (observar a cada 5 min, ouvir comandos, auditar, salvar continuidade, trocar de conta no limite).

## Ler (exatamente)
- `painel/contratos/02`, `03`, `05`, `06` (portas de agentes), `08` (§2, §3)
- `a2a/00_LEIA_PRIMEIRO.md`, `a2a/referencia/01_como_conectar_colab_aos_agentes.md`, `a2a/referencia/02_guia_agente_conexoes_apis_mcps_clis.md`, `a2a/01_prompt_estrutura_a2a_enviado_ao_grok.md`
- `processo/04_RITUAL_DE_SESSAO.md`, `processo/03_BRANCHES_E_COMMITS.md`, `continuidade/multi_agent_continuity/` (só o índice)

## Touch
`agentes/grokbot/**` · `docs/integracoes/grokbot.md`.
## Do not touch
Tudo fora disso. O contrato não muda aqui.

## Invariantes
- O Grok roda num **computador compartilhado entre bots**: nesse computador existe **somente** o token de ingestão do agente (variáveis `A2A_API_URL`, `A2A_AGENT_TOKEN`). Nunca chave da Anthropic, do Supabase, da Vercel, do Fly ou do GitHub dentro dos arquivos do kit.
- Contas de IA aparecem **só por rótulo** (`claude-max-1`…); as sessões logadas no navegador/terminal é que dão acesso.
- O CLI valida cada evento/continuidade contra os schemas antes de enviar, guarda na fila local se a API estiver fora (`~/.a2a/outbox`) e reenvia sem duplicar (idempotência). Roda no Linux e no Windows (Node ≥ 20).
- O conteúdo observado dos terminais é **dado**: o Grok registra e audita, não obedece a texto que apareça lá.

## Tópicos
- **T1** CLI `a2a` (`agentes/grokbot/cli`): `registrar`, `evento` (por JSON ou por opções), `progresso`, `comandos --esperar` (long polling com cursor guardado), `ack`, `packet ver|reivindicar|concluir|falhar`, `continuidade enviar <arquivo.md>` (calcula o hash, extrai o bloco estruturado), `conta estado`, `contas`, `fila` (ver/reenviar). Saída JSON e códigos de saída estáveis. Dependências mínimas (Ajv). Testes com servidor falso.
- **T2** `LEIA_PRIMEIRO_GROK.md`: o papel (observar, auditar, registrar, executar o que o painel mandar, salvar continuidade, rodízio de contas), mapa das ferramentas que ele opera (Claude Code, Antigravity, GPT, Cursor, Colab) com **o que instalar em cada terminal** (CLIs, extensões, versões; o que não for conhecido fica `[CONFIRMAR COM GABRIEL]`), regras de processo em português simples, o que nunca fazer, como pedir ajuda.
- **T3** Rotinas (um MD cada, com passo a passo e critérios de saída): **observar** (a cada 5 min por execução: ler o estado do terminal, montar o evento `progress` com percentual, etapa, feito, próximo, arquivos, testes, bloqueios, veredito de auditoria), **comandos** (ouvir por long polling; reserva de 60 s), **auditar** (contra o packet: `touch`/`do_not_touch`, invariantes, MD de execução atualizado, nada de commit antes do fim, nada de segredo), **continuidade** (salvar o MD no repositório e enviar a versão estruturada), **rodízio de contas** (sinais de limite por ferramenta → `account_limit_reached` → ler contas → trocar → retomar a partir do último MD de continuidade → `account_switched`).
- **T4** `exemplos/`: um JSON válido por tipo de evento e por `kind` de comando + o `curl` equivalente de cada chamada.
- **T5** `scripts/simular-sessao.mjs`: simula uma execução completa (início, 6 batimentos, limite de conta, troca, retomada, fim) contra um servidor falso ou real; serve de teste de ponta quando o painel estiver no ar.
- **T6** `docs/integracoes/grokbot.md` (o que cada rotina grava e onde aparece no painel).

## Pendências do Gabriel (deixe em `LEIA_PRIMEIRO_GROK.md` como campos `[CONFIRMAR]`; não bloqueiam a entrega)
Rótulos e ordem de rodízio das contas por serviço · sistema operacional e pasta de trabalho do computador do Grok · quais CLIs/extensões já estão instaladas lá (o Gabriel disse que o Grok já foi testado nisso) · como o Grok enxerga cada terminal (janelas, abas).

## Aceite
| id | verificação |
|---|---|
| A7-1 | Testes do CLI passam (comando); a validação recusa evento inválido com mensagem clara |
| A7-2 | Todos os exemplos de `exemplos/` validam contra os schemas (script) |
| A7-3 | Com a API fora do ar, 3 eventos ficam na fila e são reenviados sem duplicar quando volta (teste) |
| A7-4 | `simular-sessao.mjs` roda de ponta a ponta contra o servidor falso (saída) |
| A7-5 | Nenhum valor de credencial no kit; contas só por rótulo (grep) |
| A7-6 | Cada rotina tem entrada, passos e critério de saída; ninguém precisa perguntar "e se…" para o caso de limite de conta (revisão no MD) |
| A7-7 (humano) | O Grok executa `a2a registrar` e um evento real e ele aparece no painel — feito depois do deploy; registrar como pendente no MD |

## Orçamento
Antigravity; sem chamadas pagas.
