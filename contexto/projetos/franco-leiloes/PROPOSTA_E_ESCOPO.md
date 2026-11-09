# PROPOSTA_E_ESCOPO.md — Franco Leilões: proposta comercial, forma de trabalho, objetivos e tarefas

```
Projeto:        franco-leiloes   (cliente active no painel; cadastro EM ESPERA)
Criado em:      2026-11-09 (noite), pelo coordenador, a pedido do Gabriel
Estado:         ESQUELETO, EM ESPERA: o Gabriel ainda não tem estes dados e os passará aos poucos, em outra conta (ordem de 09/11/2026). Hoje tudo é ESTUDO e BENCHMARKING. Só entra aqui o que já consta em fonte; o resto está "a confirmar" e é o Gabriel (ou o briefing da reunião de 09/11/2026) quem preenche.
Por que existe: ordem do Gabriel (09/11/2026): o projeto só vai ao painel (tabelas) depois de ter proposta comercial, forma de trabalho, objetivos e tarefas, para ir com o contexto completo.
Destino:        painel.crm_deals (title, stage, ticket_cents, ticket_kind, offer_md, pains_md, next_step, owner, source), painel.crm_proposals (kind facilitada|contrato; fields), painel.tasks e demandas (a2a demanda upsert), e os 2 MDs base.
```

> Nada aqui é inventado (R13). Valor, prazo, contrato e escopo fechado **não constam em nenhuma fonte do estudo**.

## 1. Proposta comercial (a confirmar com o Gabriel)
| Campo (painel) | Valor | Fonte / quem confirma |
|---|---|---|
| Título do negócio (`crm_deals.title`) | a confirmar | Gabriel |
| Estágio (`stage`: inbound, contacted, follow_up, proposal, closed) e resultado (`outcome`: open, won, lost) | cliente `active`; estágio do negócio: **a confirmar** | Gabriel |
| Ticket (`ticket_cents`) e tipo (`one_off`, `monthly`, `yearly`) | **a confirmar**. Só consta: "o cliente vai pagar os custos até o fim da semana" (Gabriel, 09/11/2026; não está dito que o pagador é a Franco) | Gabriel |
| Tipo de proposta (`crm_proposals.kind`: facilitada ou contrato) | a confirmar | Gabriel |
| O que oferecemos (`offer_md`) | ver §2 (rascunho do que já fazemos) | Gabriel valida |
| Dores do cliente (`pains_md`) | ver §3 (hipóteses do estudo, **não** confirmadas com a Franco) | briefing da reunião |
| Próximo passo e data (`next_step`, `next_step_at`) | a confirmar | Gabriel |
| Responsável (`owner`) e origem (`source`) | Gabriel (condutor, pelas fontes); origem a confirmar | Gabriel |
| Decisor na Franco (`decision_maker`) e contato | a confirmar (só ponteiro para o CRM, nunca dado pessoal solto) | Gabriel |
| Contrato, prazo, forma de pagamento, participação da Degrau | a confirmar | Gabriel / D3 em `docs/00_pendencias_acesso.md` |

## 2. O que fazemos para a Franco (já entregue ou em curso)
| Serviço | Entrega | Estado em 09/11/2026 |
|---|---|---|
| Estudo passivo do sistema (funcional, mercado/jurídico, engenharia reversa) | MDs por módulo M01–M13 e a rodada `logica_plataformas/` | feito (jurídico/fiscal com `[verificar]`, sem validação profissional) |
| Benchmark de concorrentes | Leilão Imóvel, Portal Zuk, Mega Leilões, síntese, backlog LAB-01..25 | feito; 2ª rodada (6 casas) aguarda ordem do Gabriel |
| Redesign visual (método Distilla) | protótipo local em `prototipo_distilla/` | pronto; lentes 4–5 pendentes; marca da Franco só como referência local |
| Laboratório de recriação | repositório `leilao-lab`, marca neutra, Vercel protegida | congelado desde 09/11 |
| Plano executivo do ecossistema | `docs/06_plano_executivo/01_plano_executivo_ecossistema_v1.md` (trilhas A, B, C; MVP ≈ 208 pessoas-semana, ≈ 17–22 meses com 3 devs, ±33%, não validado) | v1 vigente; v1.1 espera o briefing |

## 3. Objetivos
- **Do Gabriel (09/11/2026):** conhecer a fundo o sistema da Franco para construir depois um ecossistema enorme em torno dela.
- **Da Franco:** **a confirmar** (briefing da reunião de 09/11/2026, ainda não gravado).
- **Hipóteses de valor do estudo (não confirmadas com a Franco):** subir a taxa de venda das praças (duas praças vendem ~11% contra 20–27% em praça única/pós-leilão), reduzir os 36% de arremates com lance único, ativar recursos hoje desligados (venda direta, lance a prazo, agendamento de visita, WhatsApp/SMS, assinatura digital, ao vivo/auditório). Detalhe em `docs/02_mercado_juridico/M13_*`.
- **Decisão aberta do Gabriel:** trilha A (camada de experiência sobre a plataforma atual, exige acordo Franco/Degrau) × B (plataforma própria) e orçamento/equipe.

## 4. Como vamos trabalhar para o cliente (como já fazemos; a confirmar o que muda com a proposta)
- Quatro sessões de IA por tópico (T1 a T4) e um chat de controle (coordenador); o Gabriel decide e responde as pendências em `docs/PENDENCIAS_ABERTAS.md`.
- Método da Sintetica: rituais de abertura e fechamento, kit diário, memórias (`docs/_processo/`). Fechamento começa pelo estado do Git; disco vale mais que relato.
- Regras invioláveis: só observação passiva; nada de lance, habilitação ou mensagem em nome do usuário sem pedido explícito; sem dados pessoais; segredos só nos cofres; publicação privada e com marca neutra.
- Quem na Sintetica toca: Gabriel + sessões de IA. Equipe e papéis de um eventual MVP: **a confirmar** (Q-33).
- **Como a Franco participa** (acessos, reuniões, validações, aprovações): **a confirmar** (briefing).

## 5. Tarefas (rascunho a partir de `docs/PENDENCIAS_ABERTAS.md`; o Gabriel aprova antes de virar demanda no painel)
| # | Tarefa | Quem | Dep. | Conceito (demanda) |
|---|---|---|---|---|
| 1 | Gravar o briefing da reunião, cruzar com M13 §10.3 e D1/D3/D6/D7 e fazer o plano v1.1 | coordenador | briefing do Gabriel | conteudo |
| 2 | Decidir trilha A × B, orçamento e equipe | Gabriel | tarefa 1 | conteudo |
| 3 | Validação profissional (advogado, contador, DPO) do Tópico 2 e do plano | Gabriel | — | conteudo |
| 4 | Conta de teste da Franco liberada e retomada (ou não) da observação E1–E4 | Gabriel / T1 | liberação | dados |
| 5 | Concorrentes P02: caixa de e-mail do estudo, contas nível 1, 2ª rodada | Gabriel / T4 | ordem do Gabriel | dados |
| 6 | Decidir o código de terceiros em `_material_bruto/concorrentes_js/` (manter ou tirar) | Gabriel | — | conteudo |
| 7 | Laboratório: retomar ou manter congelado; revogar token de bypass da Vercel; Supabase próprio | Gabriel / T4 | pagamento do cliente | front |
| 8 | Lentes 4–5 do Distilla e reconciliar `CONTINUIDADE_GERAL` com a rodada | coordenador | — | front |

## 6. Como preencher e enviar
1. O Gabriel responde os campos "a confirmar" (no chat ou com o briefing); o coordenador grava aqui e em `contexto-da-empresa.md` §2, §3 e §6 e `contexto-do-projeto.md` §5.
2. Só então o cadastro roda (`COMANDOS_DO_PAINEL.md`): cliente, projeto, negócio/proposta e demandas já com esses campos, e o espelho dos MDs (este arquivo entra na lista).
3. Atualizar o `docs/PENDENCIAS_ABERTAS.md` (item 1) e fechar o CD-09.
