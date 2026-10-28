# ADR-002 — JSON Schema é a fonte dos formatos dos agentes; OpenAPI serve a interface

**Status:** adotada no plano mestre (decisão do arquiteto, sem pedido de confirmação). **Data:** 2026-10-28. **Origem:** D2.

## Contexto
Os formatos que os agentes trocam com o painel (evento, comando, packet, continuidade) são usados por quem não fala Rust: Grok Bot, Colab, Cursor, o CLI `a2a`, o agente em TypeScript. A interface, por outro lado, só precisa das rotas da API.

## Decisão
- Os **schemas JSON (draft 2020-12)** em `painel/contratos/` são a fonte canônica dos quatro formatos.
- `packages/contracts/schemas/` é cópia **conferida por teste** (byte a byte), nunca editada à mão. Dali saem os tipos TypeScript gerados, os validadores (Ajv) e as fixtures.
- A interface usa **OpenAPI gerado do Rust** para as rotas da API.
- Mudar um contrato é decisão do Gabriel, vale para todas as branches e vira um ADR.

## Consequências
- Rust, CLI e TypeScript validam contra o mesmo schema e podem reaproveitar as fixtures.
- O gerador de tipos não traduz o `if/then` que liga `type`/`kind` ao formato de `data`/`payload`; quem garante isso é o validador, não o tipo.
- O Ajv compila com `new Function`: validar no servidor (BFF), nunca em página com CSP sem `unsafe-eval`.
- Se o schema ganhar um tipo de evento ou `kind` de comando, o teste de cobertura falha até existir a fixture.
