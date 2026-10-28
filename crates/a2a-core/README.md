# Crate `a2a-core`

Crate de domínio puro da arquitetura multiagente A2A da Sintetica.

## Arquivos e Conexões
- `src/lib.rs` — Ponto de entrada do crate, reexportações e contratos em memória.
- `src/estados.rs` — Máquinas de estado puras: `TaskStatus`, `PacketStatus`, `CommandStatus`, `RunState`, `PendingActionStatus`, com transições estritas.
- `src/schemas.rs` — Schemas JSON canônicos embarcados via `include_str!` de `painel/contratos/` e validadores compilados.
- `src/packet.rs` — Validação semântica e estrutural de Task Packets (invariantes de touch/do_not_touch, acceptance, budget, git).
- `src/idempotencia.rs` — Geração e verificação de chaves de idempotência para eventos, packets e continuidade.
- `src/erro.rs` — Tipos de erro de validação e transição de estado de domínio.

## Invariantes
- Zero I/O, zero chamadas de rede ou banco de dados.
- Schemas lidos em tempo de compilação sem duplicação manual.
