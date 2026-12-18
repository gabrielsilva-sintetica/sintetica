# Crate `a2a-core`

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Crate de domínio puro da arquitetura multiagente A2A da Sintetica.

## Arquivos e Conexões
- `src/lib.rs` — Ponto de entrada do crate, reexportações e contratos em memória.
- `src/estados.rs` — Máquinas de estado puras: `TaskStatus`, `PacketStatus`, `CommandStatus`, `RunState`, `PendingActionStatus`, com transições estritas.
- `src/schemas.rs` — Schemas JSON canônicos embarcados via `include_str!` de `painel/contratos/` e validadores compilados.
- `src/packet.rs` — Validação do formato técnico de Task Packets (código, branch, commit, números do orçamento). `acceptance`, `read`, `touch` e `do_not_touch` são opcionais: ausentes ou vazios valem (decisão do Gabriel, 2026-10-28); não há regra de aceite nem de escopo.
- `src/idempotencia.rs` — Geração e verificação de chaves de idempotência para eventos, packets e continuidade.
- `src/erro.rs` — Tipos de erro de validação e transição de estado de domínio.

## Invariantes
- Zero I/O, zero chamadas de rede ou banco de dados.
- Schemas lidos em tempo de compilação sem duplicação manual.
