# features/contas

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Tela **Contas** (`/contas`), só para o admin e quem tem `panel_users.acesso_creditos` (Gabriel e Fernando; mesmo controle dos Créditos: `somenteCreditos` em `packages/ui/src/lib/nav.ts`, 403 na API). Ordem do Gabriel (03/11/2026): um lugar só para adicionar contas, usando o Atlas.

Mostra todas as contas de `painel.ai_accounts` por tipo (APIs de modelo, Workers de navegador, VMs e Colab, assinaturas, outros), com estado (`active`, `pending_login`, `limit_reached`, `disabled`), quem usa cada uma (agente e máquina), crédito e gasto quando existem e as vagas aguardando login ou chave. O assistente **Adicionar conta** (4 passos: serviço do catálogo, dados e credencial, revisão, resultado) manda o segredo só ao cofre (`painel.acessos`, Vault) pela painel-api; o **Atlas** (rotina `adicionar_conta` em `services/agente/src/atlas/contas.ts`) lê o cofre, prova a conta com uma chamada real e barata, registra (`ai_accounts`, conexão, `contas_ativas`) e audita. Contrato e nomes: `docs/integracoes/agentes-por-conta-de-api.md` e a migration `20261103160000_painel_contas.sql`.

| Arquivo | O que faz |
|---|---|
| `Contas.tsx` | A tela: números, faixa de vagas pendentes, cartões por tipo (testar de novo, colar chave, login feito) e a área de agentes por conta. |
| `AssistenteDeConta.tsx` | O assistente em gaveta (Sheet), com o campo de segredo `type=password` que se limpa ao enviar. |
| `PropostaDeAgentes.tsx` | Agentes de hoje por conta e a PROPOSTA de agentes novos da HermesAI (falta o Gabriel decidir). |
| `proposta.ts` | O texto da proposta (espelho do MD de integrações). |
| `api.ts` | `GET contas`, `GET contas/catalogo`, `POST contas/adicionar`, `POST contas/{label}/testar`, `POST contas/{label}/estado`; mapeadores. |
| `contas.module.css` | Visual (mobile primeiro). |

Testado em 03/11/2026 na tela publicada: Testar de novo (painel-api → Atlas → Claude API, HTTP 200), assistente simulado e colagem de uma chave falsa em conta de teste (foi ao cofre, o Atlas deu 401, a conta ficou `pending_login`; sem rastro da chave em auditoria, atividade ou notas), em 375, 768 e 1280 px sem rolagem horizontal da página.
