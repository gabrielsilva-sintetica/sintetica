# Rotas `/clientes`, `/clientes/comercial`, `/clientes/[slug]` e `/clientes/crm`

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
