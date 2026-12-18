# features/auditoria

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Tela **Auditoria** (`/auditoria`), só para o admin do painel (o Gabriel; `panel_users.role = admin`). O menu esconde o item para os outros usuários e a API responde 403.

| Arquivo | O que faz |
|---|---|
| `Auditoria.tsx` | Números do dia, cartões dos usuários (online agora, tela aberta, aparelho, IP, último login, ações de hoje, gasto do Vega no dia e no mês com o teto editável) e a linha do tempo da atividade por dia, com filtro por usuário e por tipo. Atualiza sozinha a cada 20 s. |
| `api.ts` | `GET admin/users`, `PATCH admin/users/{id}` (teto do Vega; `null` = sem teto), `GET admin/activity` e os mapeadores (`aparelhoDo`, `haQuanto`, `dolares`). |
| `auditoria.module.css` | Visual da tela (vidro, anel de presença, barras de gasto, linha do tempo). |

Conexões: a auditoria é gravada pela camada `services/painel-api/src/usuarios.rs` em toda escrita em `/v1/painel/*`; as telas abertas chegam por `POST me/visit` (`lib/usuario.ts`, chamado no layout do painel). Quem é quem vem de `GET me` (`lib/usuario.ts`), que também decide o menu (`itemVisivel` em `packages/ui/src/lib/nav.ts`: foco `crm` = o painel do comercial).
