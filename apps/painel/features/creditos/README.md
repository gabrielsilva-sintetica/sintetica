# features/creditos

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Tela **Créditos da API** (`/creditos`), só para o admin e para quem tem `panel_users.acesso_creditos` (hoje Gabriel e Fernando). O menu esconde o item dos outros (`somenteCreditos` em `packages/ui/src/lib/nav.ts`) e a API responde 403.

A Anthropic não tem API de saldo nem de compra de crédito. A tela, então: mostra o gasto real do painel (`painel.llm_usage`), **estima** o saldo (recargas registradas − gasto desde a 1ª recarga), avisa quando o crédito está acabando e leva ao Console (`LINK_DA_COBRANCA`) para carregar ou ligar a recarga automática, que cobra o cartão sozinha. Nada aqui compra ou paga.

| Arquivo | O que faz |
|---|---|
| `Creditos.tsx` | Aviso de saldo, números (saldo, hoje, mês, dias de crédito), gráfico de 30 dias, formulário de recarga, avisos, recargas registradas, gasto por finalidade e por modelo. |
| `api.ts` | `GET creditos`, `POST creditos/recargas`, `DELETE creditos/recargas/{id}`, `PATCH creditos/config`; mapeadores e `avisoDoSaldo`. |
| `creditos.module.css` | Visual da tela. |

Conexões: rotas em `services/painel-api/src/rotas/creditos.rs`; migration `supabase/migrations/20261101020000_painel_creditos_da_api.sql` (tabelas `api_creditos` e `api_creditos_config`, função `creditos_resumo`); permissão vem de `GET me` (`creditos`, em `lib/usuario.ts`).
