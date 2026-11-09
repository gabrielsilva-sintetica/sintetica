# Mapa de projetos e status (2026-10-20)

> Quadro único. Detalhe de cada linha no MD indicado. Datas vêm de `git log`; "maturidade" é avaliação baseada nos relatórios de leitura.

## Produtos próprios da Sintetica

| Projeto | O que é | Pasta / repositório | Último movimento | Maturidade | MD |
|---|---|---|---|---|---|
| **Veluna** (monorepo) | Superagente de marketing + subagentes e ferramentas | `C:\dev\VELUNA-wt-main` · `gabrielsilva-sintetica/veluna` (privado) | 2026-10-19 (1.758 commits desde 20/09) | Ativo; agente `veluna` parado em ~90% desde 27/09 | [veluna.md](projetos/veluna.md) |
| ↳ Prompt-Lens 4.0 | Traduz ideia/referência em prompt de mídia executável | `agents/prompt-lens` | 2026-10-20 (Test-Run_3 sem commit) | Em treino por lotes L8–L16G (mesclados); 0 gerações provadas | [veluna-prompt-lens.md](projetos/veluna-prompt-lens.md) |
| ↳ Finder | Aquisição/expansão de leads B2B + rede societária | `agents/finder` + `C:\dev\lote_rfb_2026-09` | 2026-10-18 (último merge) | Método pronto; sem `leads.csv` final (etapas 9–10 abertas) | [veluna-finder.md](projetos/veluna-finder.md) |
| ↳ Zombee (agente) | Agentes conversacionais operacionais (Sim Studio + WhatsApp + Sheets) | `agents/zombee` | 2026-10-15 | Método e skills commitados; nenhum JSON aceito pelo Sim ainda | [zombee-agente.md](projetos/zombee-agente.md) |
| **Veluna-Plataforma** | Web `/chat` + `/admin` sobre o fluxo da Veluna | `C:\dev\Veluna-Plataforma` · `veluna-plataforma` | 2026-09-28 | Funcional; fluxo real não publicado (mock) | [veluna-plataforma.md](projetos/veluna-plataforma.md) |
| **Zombee-Plataforma** | CRM Next.js ligado ao agente Zombee | `C:\dev\Zombee-Plataforma` · `zombee-plataforma` | 2026-09-28 (parado há 23 dias) | Construído; sem persistência nem login; sem credenciais | [zombee-plataforma.md](projetos/zombee-plataforma.md) |
| **Máquina de Vendas** | Inteligência comercial (rede, atendimento, regras) | `C:\dev\Maquina_de_Vendas` · `maquina_de_vendas` (público) | 2026-09-12 | PoC mockado; 9 trocas para o real planejadas | [maquina-de-vendas.md](projetos/maquina-de-vendas.md) |
| **Site Sintetica Solutions** | Landing institucional + `/zombee`, `/sistemas`, `/seu-site-novo` | `C:\dev\sintetica_site` · `sinteticabr/site` (privado) | 2026-10-01 | Publicado; SEO feito | [sintetica-site.md](projetos/sintetica-site.md) |
| **Standard Process** | Metodologia "Máquina de Softwares" (rituais p/ agentes) | `C:\dev\Standard Process` (sem git) | 2026-09-17 (v1.2) | Formalizada; aplicada na prática | [standard-process.md](projetos/standard-process.md) |
| **aprendizado_frontend** | Base de conhecimento de front-end + starter kits | `C:\dev\aprendizado_frontend` (sem git) | 2026-10-01 | Consolidada; Safari/Firefox não testados | [aprendizado-frontend.md](projetos/aprendizado-frontend.md) |

## Projetos de/para clientes
> Atualização 2026-10-27: **IOCUS** é o único cliente com fluxo formal para a Sintetica (repositório do cliente, fork nosso). **Áurea Custódia**: Gabriel é sócio com 16% e o contrato de marketing é dele; o repositório será fechado (privado) esta semana. Clientes ativos hoje: FENSOR, IOCUS, Via Permuta, K2CON, Áurea. Ver `06_respostas_do_gabriel_2026-10-27.md`.


| Projeto | Cliente / relação | Pasta / repositório | Último movimento | Maturidade | MD |
|---|---|---|---|---|---|
| **Áurea Custódia / Real Olímpico** | AUREA CUSTODIA LTDA (sócios; marketplace e custódia de moedas olímpicas) | `C:\dev\AureaCustodiaMVP` · `gabrielsilva-aureacustodia/AureaCustodiaMVP` (público) | 2026-10-14 (274 commits) | **Em produção** desde 2026-09-20 (`realolimpico.com.br`), com dinheiro real | [aurea-custodia.md](projetos/aurea-custodia.md) |
| **IOCUS Park** | Parque indoor em Buritis (plataforma completa); relação com a Sintetica **não clara** | `C:\dev\IOCUS_Park\iocus` · `iocusapp/iocus` (fork privado em `gabrielsilva-sintetica`) | 2026-10-20 (784 commits; release Fly.io v438) | **Em produção**, ativo | [iocus.md](projetos/iocus.md) |
| **DOIZ Life** (catálogo + SDR) | Aluguel de casas de luxo no Nordeste | `C:\dev\Zombee Agents\DOIZ` · `C:\dev\_doiz_midia_tmp` | 2026-10-14 (índice) | Treinamento 702/702 concluído; SDR aguarda import no Sim | [doiz-catalogo.md](projetos/doiz-catalogo.md) |
| **Franco Leilões (estudo + laboratório)** | Leiloeira de Belo Horizonte (plataforma white-label da Degrau); situação comercial **a confirmar** | `gabrielsilva-sintetica/franco-leiloes-estudo` (privado, local `C:devranco_leiloes`) + `gabrielsilva-sintetica/leilao-lab` (privado, local `C:devleilao_lab`) | 2026-11-09 | Estudo M01–M13 + benchmark + plano v1 feitos; laboratório em andamento; reunião com a Franco feita em 09/11 | [franco-leiloes/](projetos/franco-leiloes/) |

## Pastas sem projeto próprio
- `Veluna-Plataforma-build-admin`, `Veluna-Plataforma-build-chat`, `IOCUS_Park/iocus-b8`, `IOCUS_Park/docs_externo`: **vazias** (o Gabriel pediu para não mexer em nenhuma). **`K2CON` deixou de ser vazia em 2026-10-23**: é um monorepo Rust + Next.js 16 com o Portal de Parceiros (ver `projetos/k2con.md`). `iocus-b18`: só `node_modules` do admin. Candidatas a limpeza (com OK do Gabriel).
- `ferramentas_externas` (scraper do Google Maps, saídas vazias), `socio_redo_input.json`, `union_merge.py` (merge de `.md`, não é do Finder): ver `veluna-finder.md`.
- `C:\dev\VELUNA-wt-fluxo-pl`: worktree da branch `prompt-lens/fluxo-sim-studio` — 0 commits próprios; só um log (`Fluxo_Sim_Studio/EXECUCAO_Fluxo_Sim_Studio.md`) de 20/10 sobre montar o fluxo do Prompt-Lens no Sim Studio.
- `C:\dev\VELUNA` (checkout antigo): branch `lote2-branchA` está **398 commits atrás** da main, inteira já mesclada; guarda arquivos **só em disco** (`multi_agent_continuity/`, `N17a11`, `X1a08`, `.agents/`, `meta-ads-library…md`). `N17a11` e `X1a08` são JSONs de medição de vídeo, não pastas.

## Leitura rápida do portfólio
- **Gerando receita/uso real hoje:** Áurea Custódia e IOCUS (produção). DOIZ (SDR) e o recorte de prédios do Finder são os próximos casos de uso.
- **Motor interno de marketing:** Veluna + Prompt-Lens + Finder, ainda sem entrega externa comprovada (n = 0 gerações no Prompt-Lens; sem lista final no Finder).
- **Plataformas de apoio:** Veluna-Plataforma, Zombee-Plataforma e Máquina de Vendas, todas paradas desde setembro e dependentes de decisões/credenciais do Gabriel.
