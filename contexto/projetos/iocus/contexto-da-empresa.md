# contexto-da-empresa.md — IOCUS Park Indoor

```
Projeto:        iocus
Empresa:        IOCUS Park Indoor (parque de diversão indoor, Buritis)
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/iocus.md (levantamento de 2026-10-20), contexto/06_respostas_do_gabriel_2026-10-27.md, contexto/MESTRE_CONTEXTO_SINTETICA.md §3, painel.clients (slug iocus), docs/memorias/2026-10-31--claude-code--iocus-admin-remodelagem.md, docs/memorias/2026-10-28--claude-code--drive-clientes.md
```

## 1. Quem é a empresa
Parque de diversão indoor no Buritis ("IOCUS Park Indoor", site `iocuspark.com.br`), com capacidade para **350 visitantes simultâneos**, ingressos e passes com tempo de permanência, festas de aniversário e restaurante. Usuários: visitantes (responsáveis, crianças, dependentes) e a equipe (caixa/PDV, check-in, atendimento, restaurante, gestão).
- Quem decide e a estrutura societária do parque: **não documentado** (o levantamento de 20/10 diz que a relação com a Sintetica não está clara nos docs). Segundo o Gabriel (27/10): IOCUS é o **único cliente com fluxo real e formalizado** com a Sintetica.

## 2. Serviços que a Sintetica faz para ela
| Serviço | O que entregamos | Estado | Quem toca |
|---|---|---|---|
| Plataforma completa | backend Rust/Axum (Fly), Supabase, Admin Next.js (Vercel), app Expo, site, agente Windows de NFC | em produção | Gabriel (coordenação, deploys e migrations), Anderson (backend e pagamentos), Guilherme (app) |
| Admin remodelado | remodelagem visual do Admin pela frota da VPS (31/10), sem parar nenhuma função | no ar (PR #239 mesclado) | frota + Distilla |
| Agente de WhatsApp | vende extensão de tempo só por Pix; consome a API com o papel `agent` (Sim Studio) | em produção (MVP-1) | Gabriel |
| Marketing/mídia | a confirmar | — | — |

## 3. Objetivos dela com o serviço
- Operar o parque inteiro num sistema só: venda, check-in por pulseira NFC, controle de tempo, festas, caixa, financeiro/DRE, notificações.
- Cobrar corretamente (Pix e cartão por Pagar.me, extensão de tempo cobrada) e enxergar receita real em Resultados e Financeiro.
- Metas numéricas e prazos do cliente: **a confirmar**.

## 4. Marca, linguagem e regras do cliente
- Tem brandbook próprio (usado na remodelagem do Admin, família do WebApp e do site). Caminho: **a confirmar** (pasta 03 Produto e design do Drive, ou `admin/docs/remodelagem/` no repositório).
- Interface em pt-BR; público inclui crianças: protocolo de saída de crianças e textos legais (CD-10) ainda não homologados.
- Cor da pulseira por horário de entrada faz parte da operação (B41–B44).

## 5. Ponteiros exatos
| O quê | Onde |
|---|---|
| Pasta da empresa no Drive | `1LTdFfwjehsfZJZDeSeXtCXS4N-nemw8I` (Clientes › IOCUS); subpasta 05 `1nw3vnaFpSKdHkr-tNo0096eCWTEXRlpw`; Doc "00 Contexto IOCUS" `1XEqc6HnhQtzxUsN56eRHa0O5CU68eq8PGODeWsQ8GTs` |
| Cliente no CRM | `painel.clients` slug `iocus` |
| Repositório (é do cliente; o nosso é fork) | `iocusapp/iocus` (privado); fork `gabrielsilva-sintetica/iocus`; conta Git para escrita: `iocusapp` (`gh auth switch`) |
| Levantamento completo | `contexto/projetos/iocus.md` (13 KB) |
| Atas do Gemini | Drive: 31/08, 08/09, 10/09, 15/09, 05/10 |

## 6. A confirmar
- [ ] Vínculo contratual e quem é o dono do parque — Gabriel.
- [ ] Brandbook: onde está o arquivo oficial — Gabriel.
- [ ] Metas e prazos do cliente — Gabriel.
