# contexto-da-empresa.md — Franco Leilões

```
Projeto:        franco-leiloes   (painel.projects.slug; kind = client)
Empresa:        Franco Leilões (leiloeira de Belo Horizonte/MG)
Atualizado em:  2026-11-09
Atualizado por: coordenador do estudo (Claude, sessão "coordenador")
FASE:           ESTUDO e BENCHMARKING (pré-proposta). Tudo que a Sintetica entregou até aqui é estudo, benchmark e derivados; proposta, contrato, valor e escopo comercial: a confirmar. Índice: indice/00_LEIA_PRIMEIRO_INDICE.md
Fontes:         docs/CONTINUIDADE_GERAL.md (§1, §6, §10, §11), docs/01_funcional/00b_panorama_operacional.md,
                docs/02_mercado_juridico/ (M01, M13), docs/03_engenharia_reversa/00a_catalogo_api.md,
                docs/04_benchmark_concorrentes/99_sintese_o_que_aprender.md, docs/06_plano_executivo/01_plano_executivo_ecossistema_v1.md,
                palavras do Gabriel no chat de 09/11/2026. O que não consta nessas fontes está como "a confirmar".
```

> Cópia-espelho do padrão `processo/11_OS_DOIS_MDS_BASE_E_O_PACOTE_DE_PEDIDO_AO_WORKER.md` da Sintetica. A fonte da verdade é este arquivo no Git (`gabrielsilva-sintetica/franco-leiloes-estudo`, pasta `docs/_painel/franco-leiloes/`); a cópia do painel fica em `contexto/projetos/franco-leiloes/` do repositório `gabrielsilva-sintetica/sintetica`.

## 1. Quem é a empresa
Leiloeira de Belo Horizonte/MG (site público `https://www.francoleiloes.com.br`). Faz leilões **judiciais** (TJMG), **extrajudiciais** de bancos (Caixa, Inter, BMG e outros comitentes) e **particulares**. Publica em **modalidades com 1ª e 2ª praça**, praça única e pós-leilão. Quem decide, quem são os sócios e o porte da equipe: **a confirmar** (não consta nas fontes; contato só por ponteiro, nunca dado pessoal solto neste MD).

**Plataforma que ela usa:** white-label "Sua Plataforma de Leilão" da **Degrau Publicidade** (ASP.NET Core atrás da Cloudflare, jQuery, SignalR). A Franco **não é dona do código** da plataforma; a relação contratual Franco × Degrau é **a confirmar** (pendência D3 em `docs/00_pendencias_acesso.md`).

**Números públicos observados (panorama de 08/11/2026, de dados abertos do site; não são dados internos):**
- 4.859 lotes e 1.413 leilões (2024–2026); 800 arrematados (63% na 1ª praça, 37% na 2ª); cerca de R$ 240 mi em lances vencedores; cerca de R$ 12 mi de comissão (5% em 99,9% dos lotes).
- Caixa 2.637 lotes e Inter 2.048 lotes (~72% do volume).
- Venda: duas praças vendem ~11%, contra 20–27% em praça única/pós-leilão; com financiamento a taxa de venda é 24,8% contra 14,1% sem; 36% dos arremates têm um lance só; ágio mediano +8,3%; desconto mediano da 2ª praça 24%; 9,3 lances por lote arrematado; média de 1.189 visitas por lote.

## 2. Serviços que a Sintetica faz para ela (fase ESTUDO e BENCHMARKING; contratação formal: a confirmar)
| Serviço | O que entregamos | Estado | Quem toca (Sintetica) |
|---|---|---|---|
| Estudo profundo do sistema (funcional, mercado/jurídico, engenharia reversa passiva) | 3 tópicos de MDs massivos em PT-BR, por módulo (M01–M13), mais pendências de acesso | **feito** (09/11/2026), com `[verificar]` em conteúdo jurídico/fiscal | Gabriel + 4 sessões de IA (tópicos 1–4) |
| Benchmark de 3 concorrentes | Leilão Imóvel, Portal Zuk, Mega Leilões; síntese com backlog LAB-01..25 | **feito** | Tópico 4 |
| Redesign visual (método Distilla) | Protótipo local em `prototipo_distilla/` (vitrine, lote, sala ao vivo, minha jornada) | **protótipo pronto**; lentes 4–5 pendentes; **uso restrito (marca e fotos da Franco só como referência; não publicar)** | coordenador |
| Laboratório (recriação como teste) | Repositório `leilao-lab` + Vercel protegida, marca neutra, Postgres no Supabase | **em andamento** (fatias 1–3) | Tópico 4 |
| Plano executivo do ecossistema | `docs/06_plano_executivo/01_plano_executivo_ecossistema_v1.md` (trilhas A, B, C) | v1 vigente; v1.1 aguarda o briefing da reunião | coordenador |

**Situação comercial: no painel a Franco entra como cliente `active` (decisão do Gabriel, 09/11/2026). Contrato, escopo fechado e valor: a confirmar com o Gabriel.** Nada consta nas fontes além de: o Gabriel disse em 09/11/2026 que "são clientes meus" e que "o cliente vai pagar os custos até o fim da semana" (não está dito neste texto se o pagador é a Franco).

## 3. Objetivos dela com o serviço
- **Objetivo do Gabriel (09/11/2026):** conhecer a fundo o sistema da Franco para construir depois um **ecossistema enorme** em torno dela.
- **Objetivo declarado pela Franco:** **a confirmar**. A reunião com a Franco **aconteceu em 09/11/2026**; o briefing está em redação pelo Gabriel (não gravado ainda). Quando chegar, atualizar esta seção e as pendências D1/D3/D6/D7.
- **Hipóteses de valor (do estudo, não confirmadas com a Franco):** subir a taxa de venda das praças, aumentar lances por lote, reduzir o 36% de arremates de lance único, ativar recursos hoje desligados (venda direta, lance a prazo, agendamento de visita, WhatsApp/SMS, assinatura digital, ao vivo/auditório). Detalhe em `docs/02_mercado_juridico/M13_*` e no plano v1.
- **Trilhas do plano v1:** A = camada de experiência sobre a plataforma atual (depende de acordo Franco/Degrau); B = plataforma própria + laboratório; C = produtos de ecossistema. Escolha A × B: **decisão aberta do Gabriel**.

## 4. Marca, linguagem e regras do cliente
- Marca, logotipo e fotos da Franco: **só referência de estudo local**. O laboratório e tudo que for publicado na internet usam **marca neutra** (decisão do Gabriel, 09/11/2026). O repositório do estudo (privado) guarda `_material_bruto/` e `prototipo_distilla/` por decisão dele de 09/11/2026 (noite).
- Tom de voz, paleta e brandbook da Franco: o protótipo extraiu tokens visuais do site público (`docs/05_redesign_distilla/`); brandbook formal: **a confirmar**.
- Linguagem do segmento (útil para peças e textos): leilão judicial/extrajudicial, 1ª e 2ª praça, lance, arrematação, comitente, edital, imóvel desocupado/ocupado, financiamento; público: arrematantes, investidores, comitentes (bancos, juízos).

## 5. Ponteiros exatos
| O quê | Onde |
|---|---|
| Repositório do estudo (privado) | `https://github.com/gabrielsilva-sintetica/franco-leiloes-estudo` (branch `main`); local `C:\dev\franco_leiloes` |
| Repositório do laboratório (privado) | `https://github.com/gabrielsilva-sintetica/leilao-lab` (branch `main`); local `C:\dev\leilao_lab`; Vercel `leilao-lab`, time `sintetica-solutions` |
| Ler primeiro (retomada) | `docs/PENDENCIAS_ABERTAS.md`, `docs/CONTINUIDADE_GERAL.md`, depois `docs/_processo/00_INDICE.md` e o `CONTINUIDADE.md` da pasta (01–06) |
| Índice e contexto básico do projeto | `docs/_painel/franco-leiloes/INDICE_E_CONTEXTO_BASICO.md` |
| Catálogo de API da plataforma | `docs/03_engenharia_reversa/00a_catalogo_api.md` (~79 endpoints) |
| Modelo de dados | `docs/03_engenharia_reversa/00b_modelo_de_dados.md` |
| Plano executivo | `docs/06_plano_executivo/01_plano_executivo_ecossistema_v1.md` |
| Pendências de acesso (A–F) | `docs/00_pendencias_acesso.md` |
| Conta de teste na plataforma | existe (usuário criado pelo Gabriel, "não liberado"); **login e senha só no cofre do painel (`painel.acessos`)**, nunca em MD |
| Cliente no CRM / pasta no Drive | `painel.clients` e `painel.projects.drive_folder_id`: **a confirmar** (não criados ainda) |
| Contrato, proposta, escopo | **a confirmar** |

## 6. A confirmar
- [ ] Contrato e valor (o status no painel é `active`, decidido em 09/11/2026) — Gabriel.
- [ ] Objetivos declarados pela Franco na reunião de 09/11/2026 — Gabriel (briefing).
- [ ] Participação da Degrau (dona da plataforma) em qualquer acordo — Gabriel.
- [ ] Quem decide na Franco e contato (só ponteiro para o CRM) — Gabriel.
- [ ] Brandbook oficial da Franco — Gabriel/Franco.
- [ ] Pasta da empresa no Drive e linha no CRM do painel — Gabriel.
