# Merge da B8, B11 e B12 (com a versão publicada) — relatório

```
RETOMADA
Estado: integrado na main em 2026-10-28, sobre a versão publicada (feat/painel-deploy, a que está no Fly e na Vercel).
Próximo ato: a sessão do deploy republica o backend (Fly) e a interface (Vercel) a partir da main
             (bash infra/deploy.sh e bash infra/deploy-web.sh). Este merge não mexe em infra/ nem publica.
Agente: Claude Code (agente de merge), sem subagentes.
```

## 1. O que entrou
| Origem | O que é |
|---|---|
| B8 `feat/painel-vega` (passadas 1 a 4) | pacote `@painel/vega`, página `/vega`, ativos de Gemini, GPT e Grok com descritores, capturas e vídeo |
| B11 `feat/geracao-multimodelo` | geração de mídia em três faixas (`agentes/geracao/`, `docs/integracoes/geracao-de-midia.md`, referências do `a2a/`) |
| B11, lado do front-end | commit `a5f15bc` e merge `150579d` na main de `gabrielsilva-sintetica/aprendizado-frontend`, com push |
| B12 `feat/painel-frontend-ligado` | o agente lê o front-end; contrato 11 na BASE; importação do mapa de design (`agentes/frontend/`) |
| Versão publicada `feat/painel-deploy` (até `734b8ce`) | C1 (Fly e Vercel), B9 (ligação real), alerta de chaves, Drive para o agente, checagem real de conexões, travas removidas, terminal do agente, BASE ampliada, kit do Grok, estado de produção nos MDs de ambiente |
| Planejamento da main | `painel/README.md`, `painel/branches/{README,00_COMO_DESPACHAR,B8-4_*}.md` e o plano curto da B9 que o Antigravity deixou no worktree da B8 |

Commits na main: `3bf1d27` (B8, B11 e B12 sobre `c8099af`), `be6088f` (junta a versão publicada `4e490a8`), `bf709b8` (junta `734b8ce`), `a39b0f8` (costuras com a versão publicada, Vega ligado, barra de vida, correções) e o commit com os resultados deste relatório.

## 2. Costuras
| Costura | Como ficou |
|---|---|
| BASE do agente | lista da versão publicada (07, 09, 10, 11, documentos de integração, guias). Somados os documentos de integração do Vega, da geração de mídia e do front-end. Seções obrigatórias dos dois lados (07, 11, guia do painel, guia do banco). Testes: os da versão publicada, os dois da B12 (contrato 11) e o da B8, ajustado para "o 10 depois do 07 e antes do 11" |
| Padrões do agente e da API | ficam os da versão publicada (qualquer repositório, teto de US$ 20, 40 voltas); a descrição do parâmetro `repo` das ferramentas cita o front-end e a porta de entrada do contrato 11 (pedido da B12) |
| Tabela de ambiente | linhas da versão publicada para `PAINEL_REPOS_PERMITIDOS` e `AGENTE_REPOS_PERMITIDOS`; somadas a seção da B11 e a linha `A2A_FRONTEND_GRAFO` (caminho padrão corrigido: tinha perdido as barras) |
| `package.json` e lock | workspace `packages/vega` somado ao lock publicado; `postcss` 8.5.30 por `overrides` |
| Colab | dados pela API (versão publicada) e a duração de job aberto calculada só no navegador |
| Teste de navegador do Vega × `loading.tsx` da onda B | por ~200 ms o streaming deixa uma cópia escondida (`div[hidden]` id `S:0`) do cabeçalho; o seletor estrito achava dois símbolos (11 e 9 falhas de 19 em duas rodadas). O `abrir()` espera o streaming terminar |
| Teste "sem dado falso fora da demonstração" (B9) | a lista de telas do grupo `(painel)` ganhou `vega` (a tela fica sob o mesmo layout) |
| Banco de teste | o `painel_test` estava sem a 4ª migration e sem as colunas `request_id` e `purpose` de `llm_usage` (a migration 1 foi editada no lugar depois de ele ser criado). Aplicadas as 4ª a 7ª migrations e o delta; o esquema agora bate com um banco criado do zero |

## 3. O Vega ligado ao painel (o "conecta e melhora")
- **Eventos reais:** `apps/painel/lib/vega-ao-vivo.ts` converte o evento do SSE no evento do contrato 02; a página `/vega` e o layout reagem ao fluxo real (desligado no modo demonstração, como o resto do layout). O simulador da página continua, rotulado como demonstração.
- **Em todas as telas:** `VegaProvider` no layout, estado no ícone da aba, prefixo "(n) Vega espera você" no título, avatar e fala no cabeçalho (nova propriedade `cabecalhoExtra` do `AppShell`). Na `/vega`, a própria página cuida disso.
- **Menu:** item Vega e atalho `g v`.
- **Chat:** o "gerando resposta" mostra o Vega pensando.
- **Custos:** cartão "Barra de vida do custo", configurável pelo Gabriel: liga ou desliga, limite em US$ por dia ou para o período, e a partir de quando aparece (sempre, 50%, 80% ou 100% do limite). Preferência neste navegador.
- **Agente:** guia do painel e do Vega com a tela Vega, o pacote, a geração em três faixas e as coleções; índice do repositório regerado.

## 4. Erros achados e corrigidos (inclusive os que já existiam)
| Erro | Correção |
|---|---|
| Menu lateral e paleta com Chat, Tarefas, Agentes, Execuções, Colab, Continuidade, Conexões e Custos desativados (`ready: false`), embora as telas existam | marcadas como prontas; a cópia sem uso `apps/painel/lib/nav.ts` agora repassa a fonte única do `@painel/ui` |
| Migalha do cabeçalho dizia "Centro de comando" em todas as telas | o nome vem do item de menu da rota atual |
| Hidratação #418 na página inicial (hora do `LiveFeed`), no Colab (duração de job aberto) e risco no `AgentCard` ("há X") | o texto que depende do relógio ou do fuso só sai no navegador (`useAgora`, `HoraDoEvento`); 11 rotas × 6 rodadas sem erro de página |
| Pacote do Vega quebrava sem `matchMedia`/`IntersectionObserver` (testes do layout em jsdom) | `movimento.ts` cai no movimento normal quando o navegador não tem essas APIs |
| Procedência falsa nas peças g1–g7: `g3` dita "Gemini, 4K nativo" mas desenhada por código; `g4`–`g6` cópias byte a byte de peças da B8-3 e da T23; `g7` sem master | descritores com `origem.procedencia_conferida`; script da `g3` guardado em `assets-src/painel/vega/g3-particulas-proximas.gerador.mjs`; manifesto e README corrigidos (classes CSS que não existiam mais) |
| Peças g1–g6 fora do catálogo | coleção `componentes`: 29 registros `vega-*` (g1–g6 como `referencia`) |
| AVIF da A6 (`agent-core-*`) sem trilha de alfa | refeitos dos originais de 1024 px com alfa (cantos ≈ 0); `MANIFEST.md` com os pesos novos |
| `npm audit`: `postcss` vulnerável dentro do Next 15 | `overrides` para 8.5.30 (publicada há 16 dias); `npm ls` válido, 0 vulnerabilidades |
| `cargo fmt --check` e `clippy -D warnings` vermelhos | formatado; `is_none_or`, `if let` juntados no `stream.rs`, linha em branco no comentário do chat, alias de tipo no mock do Drive |
| Contagem de tokens da BASE nunca rodada | rodada pela API (contagem gratuita): ver seção 5 |
| B12 dizia que a senha do banco remoto não estava nesta máquina | está no `.env.local` do worktree da A2; nota no MD da B12 |

## 5. Testes (saídas)
Rodados uma vez antes (main `c8099af`) e uma vez no fim, sobre a árvore do commit `a39b0f8`. Banco de teste: container `painel-api-postgres-test`, banco `painel_test` com as 7 migrations.

| Teste | Antes (`c8099af`) | Depois (`a39b0f8`) |
|---|---|---|
| `npm test -w @painel/contracts` | 109/109 | 109/109 |
| `npm test -w services/agente` | 105/105 | **114/114** (os da versão publicada, os 2 da B12 e o da B8) |
| `npm test -w packages/vega` | não existia | 60/60 |
| `npm test -w painel-web` (vitest) | não existia | **261/261** (17 arquivos; inclui `vega-ao-vivo` e `barra-de-vida-custo`) |
| `npm run typecheck` (5 workspaces) | sem erro | sem erro |
| `npm run build -w painel-web` | ok | ok; `/vega` 9,72 kB, First Load 131 kB |
| `npx playwright test -c packages/vega/playwright.config.ts` | não existia | **19 passed** duas vezes seguidas; fps Visão 60, Mapa 60, Abertura 60 |
| `npm run test:e2e -w painel-web` (pilha real: Postgres, API, agente falso, Next) | não existia | **11 passed** |
| Varredura de hidratação (11 rotas × 4 rodadas, build de produção) | erro #418 em `/` e `/colab` | **nenhum erro de página** |
| `node --test agentes/frontend/test/importar.test.mjs` | não existia | 5/5 |
| `cargo test --workspace` | 76 ok, 1 ignorado | **114 ok**, 2 ignorados (testes reais do Drive) |
| `cargo fmt --all --check` | vermelho | limpo |
| `cargo clippy --workspace --all-targets -- -D warnings` | vermelho | limpo |
| `npm ls --all` / `npm audit` | 2 vulnerabilidades (`postcss`) | válido / **0 vulnerabilidades** |
| Contagem de tokens da BASE (`npm run base:contar`) | — | gerente 42.089 (com 31 ferramentas), executor 28.692, batedor 28.711 na BASE da B8/B11/B12; a BASE publicada é maior (guias e integrações) e é medida no deploy |
| 3ª pergunta da B12 ao agente real ("conceitos sobre ênfase"), API local com a coleção copiada do remoto | não rodava (banco de teste sem coleções) | **passou**: `consultar_colecao` 2×, resposta com `design/conceitos/08-enfase-e-ponto-focal.md` e os 12 conceitos ligados; US$ 1,10; chave fora dos eventos |
| Varredura de segredos do contrato 08 nos 237 arquivos que mudaram | — | 3 achados, todos falsos positivos (o próprio comando no MD da B12 e um teste que confere que a resposta **não** tem `ghp_`) |

**Commits da `feat/painel-deploy` que ficaram para o próximo merge:** `22f15df` e `5293dc1` (regras R10 e R11, aceite sem trava). Juntos com a main, eles deixam 8 testes vermelhos (5 nos contratos, 3 no agente): as fixtures de packet mudaram de inválidas para válidas, mas o esquema, os validadores e o `packet.ts` correspondentes ainda estão sem commit no worktree do deploy. A sessão do deploy junta a main quando terminar essa mudança.

## 6. Fora da main
- `scripts/processar-assets-4k.mjs` do worktree da B8: uso único (caminhos absolutos do worktree, depende do `sharp`); o que ele produziu já entrou, e o kit `imagem_para_web.sh` faz o mesmo.
- Alteração sem commit em `services/painel-api/src/rotas/painel.rs` no worktree da B9 (16:13): versão antiga da checagem de conexão, superada pela `crate::conexoes::verificar` que já está na main.

## 7. Higiene (nada apagado; espera o OK do Gabriel)
Ver a resposta de fechamento: worktrees e branches que podem sair, o banco temporário do Docker e as cópias repetidas na pasta de originais.
