# features/auditoria

Tela **Auditoria** (`/auditoria`), só para o admin do painel (o Gabriel; `panel_users.role = admin`). O menu esconde o item para os outros usuários e a API responde 403.

| Arquivo | O que faz |
|---|---|
| `Auditoria.tsx` | Números do dia, cartões dos usuários (online agora, tela aberta, aparelho, IP, último login, ações de hoje, gasto do Vega no dia e no mês com o teto editável) e a linha do tempo da atividade por dia, com filtro por usuário e por tipo. Atualiza sozinha a cada 20 s. |
| `api.ts` | `GET admin/users`, `PATCH admin/users/{id}` (teto do Vega; `null` = sem teto), `GET admin/activity` e os mapeadores (`aparelhoDo`, `haQuanto`, `dolares`). |
| `auditoria.module.css` | Visual da tela (vidro, anel de presença, barras de gasto, linha do tempo). |

Conexões: a auditoria é gravada pela camada `services/painel-api/src/usuarios.rs` em toda escrita em `/v1/painel/*`; as telas abertas chegam por `POST me/visit` (`lib/usuario.ts`, chamado no layout do painel). Quem é quem vem de `GET me` (`lib/usuario.ts`), que também decide o menu (`itemVisivel` em `packages/ui/src/lib/nav.ts`: foco `crm` = o painel do comercial).
