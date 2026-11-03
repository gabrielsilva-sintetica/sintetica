# features/notificacoes

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->


Tela **Notificações** (`/notificacoes`, item "Notificações" na seção Operação): o que pede uma ação do Gabriel e o que os agentes querem que ele saiba.

- **Quem grava:** o Atlas e outros agentes, por `painel.notificacao_criar` (urgência `urgente`, `alta`, `normal` ou `info`; título, corpo, **passos** da ação manual; `chave` evita repetir a mesma pendência: só `ocorrencias` sobe). O Atlas resolve sozinho (`notificacao_resolver_chave`) quando a condição some. Hoje: o retorno do grupo de Grok Bots quando a conta renova (`services/agente/src/atlas/retorno-do-grupo.ts`: grupo sem confirmar a atualização, webhook sem chave no cofre).
- **API:** `GET /api/notificacoes?estado=abertas|resolvidas|todas` (lista, mais urgente primeiro) e `PATCH /api/notificacoes/{id}` com `{ "estado": "aberta" | "vista" | "resolvida" }` (painel-api `rotas/painel.rs`; funções `painel.notificacoes_listar` e `painel.notificacao_marcar`, migration `20261103140000`).
- **Arquivos:** `api.ts` (leitura defensiva e chamadas), `useNotificacoes.ts` (busca e marcar), `NotificacoesTela.tsx` (a tela: urgente em destaque com os passos, marcar como vista, resolvida ou reabrir), `FaixaDeNotificacoes.tsx` (faixa global no topo do painel enquanto houver urgente aberta; busca em silêncio a cada minuto). Testes: `tests/unit/notificacoes.test.tsx`.
- **Conexões:** só a API do painel (BFF `/api` → painel-api → Supabase). Sem dado de exemplo: erro da API aparece com "Tentar de novo".
