# B12 — feat/painel-frontend-ligado — MD de execução

```
RETOMADA
Estado: feita (2026-10-28). Aceite B12-1 a B12-8 com evidência; B12-7 com 2 das 3 perguntas pelo agente real e a
        terceira provada pelo Supabase remoto (motivo abaixo). Nada commitado: quem commita é o agente de merge.
Próximo ato: merge (junto com a B11 ou na próxima onda). Antes do deploy (C1), o Gabriel cria o token fino de
             leitura do GitHub (docs/integracoes/frontend.md §3).
Worktree: C:\dev\Sintetica-wt\painel-frontend-ligado   Branch: feat/painel-frontend-ligado   ref_commit: 5ca54f6 (origin/main)
Executor: Claude Code (pedido do Gabriel em 2026-10-28: "faz tanto B11 quanto B12 aqui")
Prompt: C:\dev\Sintetica\painel\branches\B12_feat-painel-frontend-ligado.md   Contrato: 11 (na main)
```

## Aceite
| id | verificação | estado | evidência |
|---|---|---|---|
| B12-1 | Listas com o front-end; `repo/tree` e `repo/file` respondem; `.env` recusado | **passou** | API local (binário da branch, banco de teste, GitHub real). `repo/tree?repo=gabrielsilva-sintetica/aprendizado-frontend&depth=1` → `commit_sha fa721b98…` e a lista da raiz; `repo/file` de `toolkits/README.md` → `sha 60c9058d…`, 6.650 bytes; `repo/commits` → `fa721b98f85d` e `8c71b03c49e6`; `path=.env` → `validation_failed` ("Caminho recusado…"); `repo=gabrielsilva-sintetica/outro` → `forbidden`. Nenhum token no log da API |
| B12-2 | Lista mudada em ambiente que roda: commit e push na hora | **não se aplica** | Nenhum ambiente que roda define as listas: o `.env.local` só tem `ANTHROPIC_API_KEY` e o Fly não tem deploy. A mudança é só no valor padrão do código, que vai no merge |
| B12-3 | BASE com o contrato 11 depois do 07; tamanho e sha antes e depois; testes verdes | **passou** | Ordem: …, 07, **11**, guia do banco. Antes: 44.155 caracteres, sha `ffa3b667ddc6`. Depois: 53.335 caracteres (+9.180, ≈ +2.700 tokens a ~3,4 caracteres por token), sha `15d70832c7b9`. `npm test` em `services/agente`: **107/107**. `npm run typecheck -w services/agente`: sem erro. Testes novos: ordem 07 → 11 → guia; o build falha sem `## 1. Qual gerador para quê` ou `## 5. Ligação com o repositório de front-end`; a BASE real traz Gemini, GPT, Grok, o repositório e as duas coleções |
| B12-4 | Coleções criadas; contagem colada | **passou** | Supabase remoto do painel, pelo CLI `a2a`: `componentes` (created; 0 registros; schema com os campos do contrato 11 §3) e `conhecimento-frontend` (created; projeto `aprendizado-frontend`; **72** registros = 8 famílias + 64 conceitos) |
| B12-5 | Importação idempotente; teste sem rede; `--previa` | **passou** | `--previa`: criar 72. 1ª importação: criar 72, recusados 0. Comparação corrigida (o banco devolve as chaves do JSON em outra ordem). Nova rodada: **iguais 72**, criar 0, atualizar 0, remover 0. `node --test agentes/frontend/test/importar.test.mjs`: **5/5** |
| B12-6 | `docs/integracoes/frontend.md` e `agentes/frontend/README.md`; sem segredo | **passou** | os dois escritos; só nomes de variáveis |
| B12-7 | Três perguntas ao Vega | **passou em 2 de 3 com o agente real; a 3ª provada pelo banco remoto** | Agente real (API do Claude, BASE da branch) contra a API local. (1) "Que kit de geração de imagem existe no front-end?" → usou `ler_arquivo_repo` e `ver_commits_repo`; citou `gabrielsilva-sintetica/aprendizado-frontend`, `toolkits/geracao-de-imagens/README.md`, o sha do arquivo e os commits `e67ac0819c84` e `c3253e17773a`. (2) "Qual gerador para 20 texturas simples?" → "Grok Imagine (faixa simples e em volume do contrato 11), primeiro pelo navegador". Custo das duas: US$ 0,27; chaves fora dos eventos: OK. (3) "Conceitos sobre ênfase" **não rodou pelo agente**: a API local aponta para o banco de teste, sem as funções de coleção, e a senha do banco remoto não está nesta máquina. Prova pelo CLI no remoto: `conhecimento-frontend` tem 64 conceitos; o de ênfase é `conceito:enfase-e-ponto-focal` → `design/conceitos/08-enfase-e-ponto-focal.md`, com 23 tópicos ligados |
| B12-8 | Varredura de segredos | **passou** | `grep -rnE "sk-ant|gho_|ghp_|github_pat_|AKIA|PRIVATE KEY|AIza|eyJ…"` nos 13 arquivos da branch: zero achados |

## Ler / Touch / Do not touch
- **Ler:** a lista do prompt.
- **Touch (o que mudou):**
  - `services/agente/src/base-build.ts` (contrato 11 na lista e nas seções obrigatórias) e `services/agente/test/fundacao.test.ts` (o teste de ordem passou a aceitar o 11 entre o 07 e o guia, mais 2 testes novos);
  - `services/agente/src/tools/catalog.ts` (só textos de descrição);
  - valor padrão das listas em `services/painel-api/src/config.rs`, `services/agente/src/config.ts` e `services/agente/.env.example`;
  - `agentes/frontend/**` (novo), `docs/integracoes/frontend.md` (novo);
  - `docs/ambiente/ENV_E_CHAVES.md` (as duas linhas das listas e a nova `A2A_FRONTEND_GRAFO`);
  - este MD.
- **Do not touch:** respeitado. A slug `conhecimento-frontend` (com hífen, porque o Supabase só aceita kebab-case) foi corrigida **na main** (commit `5ca54f6`), não no worktree.
- **Índice de integrações:** `docs/integracoes/README.md` é da A1 e do merge. Linha a somar no merge: `frontend.md` — ligação com o repositório de front-end (B12).

## Tópicos
- [x] T1 Corte e MD
- [x] T2 Leitura pelo agente. O da Sintetica continua primeiro nas duas listas, porque é o padrão das ferramentas
- [x] T3 BASE e descrições
- [x] T4 Coleções
- [x] T5 Importação
- [x] T6 Documentos
- [x] T7 Prova (ver B12-7)

## Decisões
- **Token de leitura:** o token fino só leitura (`GITHUB_READ_TOKEN`) ainda não existe, como a B10 registrou. Na prova local, o processo da API recebeu o login da conta `gabrielsilva-sintetica` do `gh` só por variável de ambiente do processo, sem gravar nem mostrar. Os dois repositórios são dessa conta. O token fino de leitura, com os dois repositórios, fica para o deploy (C1): `docs/integracoes/frontend.md` §3.
- **Ponto de encontro com a B8:** a B8 (sem merge) põe o contrato 10 logo depois do 07, e o teste dela confere isso. Ordem esperada depois do merge: 07, 10, 11, guia do banco. O teste desta branch só exige o 11 depois do 07 e antes do guia. A B8 foi cortada antes da entrada do guia do banco na main, então o merge também precisa manter o guia por último.
- **`rustfmt`:** `cargo fmt --check` acusa diferença em quase todo o crate `painel-api` (já existia antes desta branch, em arquivos que ela não tocou). Não reformatei nada.

## Sessões
### Sessão 1 — 2026-10-28
- **Feito:** T1 a T7.
- **Não feito e por quê:** a 3ª pergunta pelo agente real (banco de teste local sem as funções de coleção; a senha do banco remoto não está na máquina).
- **Teste rodado:** `npm test` (107/107) e `typecheck` em `services/agente`; `importar.test.mjs` (5/5); importação real 3 vezes; rotas reais da API local; 2 perguntas ao agente real.
- **Próximo ato:** merge. Mensagem de commit sugerida: `Painel: front-end ligado (contrato 11 na BASE, leitura do aprendizado-frontend, coleções componentes e conhecimento-frontend)`.

## Merge (2026-10-28)
Integrada na main no merge da B8, B11 e B12 (relatório: `docs/diario/execucoes/MERGE-B8-B11-B12--RELATORIO.md`).
- BASE: ordem final 07, 10, 11 e guia do banco; os testes desta branch e o da B8 somados (agente: 108/108).
- O banco de teste local (`painel_test`) recebeu a 4ª migration, que faltava; `cargo test` verde contra ele.
- **Correção da seção "Sessões":** a senha do banco remoto está nesta máquina, no `.env.local` do worktree da A2, que saiu na limpeza; hoje fica em `C:\Users\Gabriel\.sintetica\painel-supabase-a2.env.local` (como diz `docs/integracoes/supabase.md`). O CLI `a2a` do merge usou esse arquivo para gravar o catálogo.
- Linha `A2A_FRONTEND_GRAFO` da tabela de ambiente: o caminho padrão tinha perdido as barras; corrigido.
- **B12-7, 3ª pergunta, agora pelo agente real (no merge):** "Que conceitos de design o repositório de front-end tem sobre ênfase?", com a API local num banco de teste com a coleção `conhecimento-frontend` copiada do remoto (só leitura; nada gravado no remoto). O agente usou `consultar_colecao` duas vezes (72 itens, depois 12) e respondeu: o conceito central é `design/conceitos/08-enfase-e-ponto-focal.md` ("onde o olho entra?"), com os 12 conceitos ligados e os caminhos (hierarquia, contraste, escala, cor, espaço negativo, movimento, equilíbrio, animação, primeira dobra, ações, velocidade de carga, chamada para ação). Custo: US$ 1,10 (inclui gravar a BASE nova no cache). Chave fora dos eventos: OK. **B12-7 passa nas 3 perguntas.**
