# Integração: repositório de front-end (fase 1, ligado → fase 3, absorvido)

> **Fase 3 feita em 2026-10-29 (branch `feat/distilla`):** o repositório entrou no painel em `agentes/distilla/` com o histórico e virou o conhecimento do **Distilla**, o subagente de front-end do Vega (`invocar_distilla`, `atribuir_distilla`). Para ler o front-end, use agora a pasta `agentes/distilla/` do próprio repositório da Sintetica (porta de entrada `agentes/distilla/DISTILLA.md`); a integração nova está em `docs/integracoes/distilla.md`. O texto abaixo é o histórico da fase 1.

> Branch B12, contrato 11 §5. O painel, pelo Vega, vai absorver o repositório de front-end (`gabrielsilva-sintetica/aprendizado-frontend`, local `C:\dev\aprendizado_frontend`) e ganhar um subagente de front-end. Enquanto o repositório treina, ele fica **ligado**: o agente o lê, sabe o que há lá e consulta o mapa de design no Supabase.

## 1. As três ligações
| Ligação | Como | Onde está |
|---|---|---|
| **Leitura do repositório** | ferramentas `listar_arvore_repo`, `ler_arquivo_repo`, `buscar_no_repo`, `ver_commits_repo` e `ler_md_repositorio`, pela porta interna da API (`/v1/interno/repo/*`, `/v1/interno/repo-md`). Só leitura | `gabrielsilva-sintetica/aprendizado-frontend` no valor padrão das listas `PAINEL_REPOS_PERMITIDOS` (`services/painel-api/src/config.rs`) e `AGENTE_REPOS_PERMITIDOS` (`services/agente/src/config.ts`). O da Sintetica continua primeiro, porque é o padrão das ferramentas |
| **O agente sabe o que há lá** | o contrato 11 entra na BASE, logo depois do 07 e antes do guia do banco. O §5 traz a porta de entrada (que arquivo responde a cada pergunta). As descrições das ferramentas de repositório citam o front-end e as de coleção citam `componentes` e `conhecimento-frontend` | `services/agente/src/base-build.ts`, `services/agente/src/tools/catalog.ts` |
| **Catálogo no Supabase** | coleção `componentes` (peças geradas, contrato 11 §3) e coleção `conhecimento-frontend` (o mapa de design, projeto `aprendizado-frontend`) | criadas em 2026-10-28 pelo CLI `a2a`; importação em `agentes/frontend/` |

## 2. Variáveis (só nomes)
| Nome | Para quê |
|---|---|
| `GITHUB_READ_TOKEN` | token fino do GitHub, **só leitura** (Contents: read), com acesso aos dois repositórios. **Ainda não existe** (ver §3) |
| `PAINEL_REPOS_PERMITIDOS`, `AGENTE_REPOS_PERMITIDOS` | listas de repositórios legíveis; o padrão já traz os dois. Definir a variável substitui o padrão inteiro |
| `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` | as do CLI `a2a`, usadas pela importação |
| `A2A_FRONTEND_GRAFO` | caminho do `grafo.json` (opcional) |

## 3. Passo manual pendente: o token de leitura
Sem `GITHUB_READ_TOKEN`, a API responde que a leitura do repositório está indisponível. Na prova local da B12, o processo da API recebeu, só no ambiente do processo, o login da conta `gabrielsilva-sintetica` do `gh`, que enxerga os dois repositórios. Nada foi gravado.

Para o deploy (C1), o Gabriel cria o token fino de leitura no GitHub:
- conta `gabrielsilva-sintetica`;
- só os repositórios `sintetica` e `aprendizado-frontend`;
- permissões `Contents: read` e `Metadata: read`;
- validade de 1 ano.

O valor vai direto para `fly secrets` (ou para o `.env.local`, na máquina). Também vai para o cofre do painel (`a2a acesso`); no Git, só o nome (R5).

## 4. Fase 2 e fase 3
- **Fase 2 (alimentado):** a cada rodada de treinamento do front-end, regerar o mapa lá e rodar `node agentes/frontend/importar_mapa_de_design.mjs`. Cada peça gerada e escolhida vira registro em `componentes`.
- **Fase 3 (absorvido), não feita aqui:**
  - o repositório entra no monorepo com o histórico (`git subtree add --prefix=<pasta> <remoto> main`), numa pasta própria, depois da rodada final de treinamento e com a decisão do Gabriel;
  - nasce o subagente de front-end do Vega: uma camada com BASE própria (o conhecimento de front-end) e as ferramentas de despacho de geração;
  - antes dela, decidir: a pasta, o nome do subagente, o que sai da BASE geral para a BASE dele, e se `toolkits/` vira pacote do monorepo.

## 5. Falhas conhecidas
- A busca do GitHub (`buscar_no_repo`) pode atrasar minutos depois de um push.
- `ler_md_repositorio` lê do espelho `continuity_docs`, não do GitHub. Para o front-end, prefira `ler_arquivo_repo`.
- O CLI `a2a` no Windows quebra JSON longo na linha de comando: use `@arquivo.json` (a importação não passa por isso, porque chama o cliente direto).
