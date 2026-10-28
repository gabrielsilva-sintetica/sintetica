# Crate `a2a-core`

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
