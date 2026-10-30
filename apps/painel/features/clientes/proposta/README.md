# features/clientes/proposta/ — área Proposta do negócio do CRM (C4)

| Arquivo | O que faz |
|---|---|
| `AreaDaProposta.tsx` | Seção na gaveta do negócio (`NegocioSheet`): fase pela etapa (briefing, proposta, contrato, encerrada), dados do cadastro, execuções principais do escopo, campos do método, entradas extras (texto, ditado, arquivo de áudio transcrito, documento), botão de gerar e o histórico de versões com os links do Drive. Atualiza ao vivo pelo evento `client`. |
| `campos.ts` | Tipos, mapa de campos por fase, leitura e gravação das execuções e as chamadas `GET/PATCH /crm/deals/{id}/proposal` e `POST …/generate`. |
| `proposta.module.css` | Estilo da área (tokens do painel; o resto vem de `clientes.module.css`). |

Ligações: API em `services/painel-api/src/rotas/propostas.rs`, banco na migration `20261030261000_painel_crm_propostas.sql`, ferramentas do Vega em `services/agente/src/tools/propostas.ts`, método em `docs/comercial/propostas-e-contratos.md`. Voz: `lib/use-ditado.ts` (`useDitado`, `transcreverGravacao`); documento: `features/chat/lib/anexos.ts` (`subirAnexo`). Teste: `tests/unit/proposta-do-crm.test.ts`.
