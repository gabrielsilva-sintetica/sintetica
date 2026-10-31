# `src/whatsapp/` — WhatsApp dos sócios (C3)

| Arquivo | O que faz |
|---|---|
| `mod.rs` | `importar` (lê o arquivo, decide quem é "nós", chama `painel.whatsapp_ingest`, devolve contagens, participantes e período) e `resumir` (resumo curto pelo Gemini gratuito, ou dos dados sem IA; grava em `whatsapp_chats.summary`, na memória vetorial com `memoria_gravar` e como atividade do cliente) |
| `parser.rs` | leitura do "Exportar conversa": Android e iPhone, pt-BR e inglês, `.txt` e `.zip`, várias linhas, sistema, mídia (só referência), apagada, editada, ordem dia/mês |
| `provedores.rs` | ingestão ao vivo: webhook da Periskope (tolerante a nomes de campo) e formato genérico (agentes do Zombee, webhook) → pedido do `whatsapp_ingest` |

## Conexões
- Rotas: `src/rotas/whatsapp.rs`. Banco: `supabase/migrations/20261030220000_painel_whatsapp.sql`. Memória: `20261030150000_painel_memoria_vetorial.sql`.
- Contrato: `docs/integracoes/painel-whatsapp.md`. Testes: `tests/whatsapp.rs` e os `#[cfg(test)]` deste módulo.
- Variáveis (só nomes): `GEMINI_API_KEY`, `GEMINI_API_URL`, `GEMINI_RADIO_MODELOS` (os mesmos do rádio), `WHATSAPP_INGEST_KEY`.
