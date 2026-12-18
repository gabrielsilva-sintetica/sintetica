# tests/e2e — Playwright contra a pilha REAL local

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Sobe Postgres 16 (Docker, migrations reais) + `painel-api` (binário Rust) + **agente falso** que fala o contrato de eventos + `next dev`, tudo em portas altas livres (>= 19000), e derruba no fim. Nenhum valor de chave vai para arquivo ou saída: as chaves são geradas na hora e só existem no ambiente dos processos.

## Rodar
```bash
cd apps/painel
npm run test:e2e            # sobe a pilha, roda as especificações, derruba tudo
npm run e2e:pilha           # só sobe a pilha e fica de pé (Ctrl+C derruba) para ver o painel ligado à mão
node tests/e2e/pilha.mjs down   # limpa o que um `up` interrompido deixou
```
Precisa de Docker, Node 24 e do binário da API (`target/debug/painel-api`; se não existir a pilha roda `cargo build -p painel-api`; `PAINEL_API_BIN` aponta para outro binário, `PAINEL_E2E_REBUILD=1` força a compilação). `PAINEL_E2E_CHANNEL=msedge|chrome` usa o navegador instalado em vez do Chromium do Playwright.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `pilha.mjs` | sobe/derruba a pilha (`subirPilha`), cria o usuário de teste (hash argon2id, senha aleatória), porta de controle para derrubar/subir a API |
| `agente-falso.mjs` | serviço do agente falso (`POST /v1/chat/turn`): texto em pedaços, `despachar:<packet>`, `queda`, `lento`, `erro`, `action_result` |
| `playwright.config.ts`, `global-setup.mjs` | configuração e subida única da pilha |
| `apoio.ts` | login real, consulta ao banco da pilha (`sql`), semear projeto/packet, controle da API |
| `chat-real.spec.ts` | B9-1 e B9-5: texto em pedaços, camada/ferramentas/custo, cartão de confirmação, aprovar e recusar mudam o estado na API, queda e retomada, parar, erro do agente, conversas |
| `playwright.estouro.config.ts`, `estouro.spec.ts` | medidor de estouro de largura (375 e 768) em `/`, `/spider`, `/vega`, `/vega?aba=conexoes`; só `next dev` com `PAINEL_MOCK=1`, sem Docker nem pilha; `/` ganha uma frota de exemplo por `page.route` |
| `playwright.clientes.config.ts`, `clientes-filtros.spec.ts` | filtro de cidade/ferramenta no endereço (`/clientes?city=&tool=`: lista, seletor marcado, troca muda a URL) e Ficha em 375 (blocos abrem/fecham, dúvida de CNPJ); `next dev` com `PAINEL_MOCK=1`, `/api/clients` por `page.route`; porta `PAINEL_CLIENTES_PORTA` (19651) |
| `api-fora.spec.ts` | B9-2: API fora do ar = erro com "Tentar de novo" e nenhuma marca de demonstração (chat e as demais telas) |

## Conexões
- Lê: `supabase/tests/local_roles.sql`, `supabase/migrations/*.sql`, `services/painel-api` (binário), `apps/painel` (Next).
- Variáveis (só nomes): `PAINEL_API_BIN`, `PAINEL_E2E_PORTA_BASE`, `PAINEL_E2E_SEM_NEXT`, `PAINEL_E2E_REBUILD`, `PAINEL_E2E_CHANNEL`. Os testes recebem `PAINEL_E2E_*` do global-setup.
- A API sobe com `PAINEL_AUTOAPROVAR=nenhum` para o cartão esperar o clique (em produção o padrão é o piloto automático ligado).

## Estouro (VPS)
`cd apps/painel && npx playwright test -c tests/e2e/playwright.estouro.config.ts` (variável `PAINEL_ESTOURO_PORTA`, padrão 19650; `reuseExistingServer`). Falha se um elemento sair da largura sem ancestral com `overflow-x` que o recorte, ou se `scrollWidth` do documento passar de `clientWidth`.
