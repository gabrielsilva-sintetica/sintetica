# Rotas `/clientes`, `/clientes/comercial`, `/clientes/[slug]` e `/clientes/crm`

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Seção **Clientes** do painel (navegação por seções: Início, Vega, Clientes, Trabalho, Operação). As telas vivem em
`features/clientes/`; aqui só ficam os pontos de entrada.

## Arquivos
- `comercial/page.tsx` — `/clientes/comercial`: **Comercial** (`Comercial`), a carta de navegação comercial, primeira tela da seção e início do perfil comercial.
- `page.tsx` — `/clientes`: **Carteira** (`Carteira`), clientes atuais com as tarefas que o Vega executa e as rotinas do Vega.
- `[slug]/page.tsx` — `/clientes/<slug>`: **Cliente** (`ClienteDetalhe`). `params` é Promise no Next 16.
- `crm/page.tsx` — `/clientes/crm`: **CRM** (`Crm`), esteira de 5 etapas com arrastar e soltar. `?negocio=<id>` abre a gaveta do negócio.
- `README.md` — este arquivo.

## Conexões
- Dados: BFF `/api/clients`, `/api/crm`, `/api/routines`, `/api/activities`, `/api/whatsapp/*` (contrato `docs/integracoes/painel-whatsapp.md`) → `services/painel-api` (`/v1/painel/*`) → funções SQL da migration `20261028260000`.
- Ao vivo: evento SSE `client` (e `task`) pelo `lib/stream-hub.ts`.
