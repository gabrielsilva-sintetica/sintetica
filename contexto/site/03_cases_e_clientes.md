# Clientes, cases e métricas exibidos no site (e o lastro nos repositórios)

> Regra: números **exatos como estão no site**. "Site diz" = texto publicado; "Repositório comprova" = o que os repositórios e MDs de contexto mostram, com a fonte. Situação contratual vem de `06_respostas_do_gabriel_2026-10-27.md`; onde o site diverge do 06, vale o 06. Dados pessoais de clientes finais não são reproduzidos.

## 1. Visão geral
- **Depoimentos:** nenhum. **Logos de clientes:** nenhum (apenas nomes em texto). **Citações de pessoas dos clientes:** nenhuma. **Valores em R$ de contrato/preço:** nenhum.
- **Nomes na faixa "Clientes e resultados":** São José Viagens · Via Permuta · Real Olímpico · IOCUS Park · K2CON · DOIZ.
- **Cases completos (com texto e números):** São José Viagens, Via Permuta (em `/zombee`); Real Olímpico, IOCUS Park (em `/sistemas`).
- **Aparições sem case:** K2CON (tela "exemplo real" de CRM na home); DOIZ (demonstração de conversa em `/zombee`, também citada em `Atendimento 24hrs`).
- **Cliente exibido em página própria:** Dra. Rosana Amato (`/drarosana`).
- **Métricas de resultado publicadas (todas):** 60x ROI · 1200+ contatos atendidos · 100+ vendas · R$5.000,00 economizados /mês · "o dobro do faturamento com 30% do investimento em tráfego" · "3 meses" (Real Olímpico) · "3 meses" (IOCUS) · "painel mínimo funcional em 1 mês" · "em até 15 dias" (implantação do Zombee) · "3 a 5 dias" (site).

## 2. Quadro cliente a cliente

| Cliente (como no site) | Onde aparece | O que o site afirma | Situação segundo o 06 | Estado frente aos repositórios |
|---|---|---|---|---|
| **São José Viagens** | Faixa de clientes; métricas 60x e 1200+; case `/zombee#sao-jose-viagens`; demonstração SDR; 7 Reels na home | Ver seção 3 | **ex-cliente** "está no site como case" | Método Zombee e caso de produção Veluna existem; **os números do site não estão em nenhum repositório** |
| **Via Permuta** | Faixa; case `/zombee#via-permuta` | Ver seção 4 | ativo (cliente do Gabriel) | Fluxos de produção existem em `agents/zombee/_fontes/fluxos/` |
| **Real Olímpico** | Faixa; métrica "3 meses"; case `/sistemas#real-olimpico`; telas de mercado e NFS-e na home | Ver seção 5 | É a marca da **Áurea Custódia** (cliente do Gabriel; Gabriel é sócio com 16%) | Repositório `AureaCustodiaMVP` em produção desde 2026-09-20 |
| **IOCUS Park** | Faixa; métrica "3 meses"; case `/sistemas#iocus-park`; demonstração de agendamento | Ver seção 6 | ativo; **único com fluxo real e formalizado** para a Sintetica | Repositório do cliente (`iocusapp`), em produção |
| **K2CON** | Faixa; módulo "CRM e funil comercial" (tela de painel de parceiros) | Só nome e tela ilustrativa | ativo, **recém-iniciado** (cliente do Gabriel) | Repositório `C:\dev\K2CON` já tem código (primeiro commit 2026-10-23) |
| **DOIZ** | Faixa; demonstração "Atendimento 24hrs" | Só nome e conversa simulada (Casa Life Preá - 81) | **prospect** "em desenvolvimento para fechar contrato" | Catálogo de 234 casas e DOIZ-SDR prontos, aguardando import no Sim Studio |
| **Dra. Rosana Amato** | Página `/drarosana` ("Criado por Sintética Solutions"), sem cases | Landing de lipedema/emagrecimento/celulite | **não consta no 06** | Código no repositório do site (commits de 2026-10-07); nenhum MD de contexto |

## 3. Case São José Viagens (Zombee + mídia)
**O que o site diz (literal)**
- Título: "AGÊNCIA DE VIAGENS COM SDR AUTOMÁTICO LUCROU MAIS SEM INVESTIR MAIS EM TRÁFEGO".
- Problema: "já era referência de mercado mas estava sujando seu nome deixando clientes sem atendimento, perdendo compras no horário que o cliente mais precisa: fora do horário comercial".
- Solução: "agente conversacional que conhece todos os pacotes da empresa"; resultado: "ROI de 60x" e "reconverteram clientes antigos, sem aumentar o investimento em tráfego".
- Números: **1200+ contatos atendidos · 100+ vendas · R$5.000,00 economizados /mês**; home: **60x ROI**, **1200+ contatos atendidos**.
- PS.: "nós também fizemos os criativos e tráfego deles e convertemos o dobro do faturamento com 30% do investimento em tráfego."
- Persona do agente na demonstração: **Jesse**, "da São José Viagens"; transfere para "equipe de fechamento" (atendente humana) e não fala preço (diz que "os valores dependem da disponibilidade atual").
- Mídia: 7 Reels 9:16 hospedados no site (códigos de publicação do Instagram nos nomes dos arquivos).

**O que os repositórios comprovam**
- `contexto/00_a_sintetica_em_uma_pagina.md`: SJV "ex-cliente, case no site"; "776 contatos → 40 vendas, ROI citado ~50".
- `contexto/07_contexto_historico.md` (proposta de 2026): **776 contatos, 613 leads tratados pelo chatbot, 40 vendas rastreadas, investimento R$ 2.734,70, retorno R$ 129.757,35, "ROI médio de 50"**. (Cálculo do analista: 129.757,35 ÷ 2.734,70 ≈ 47,4 vezes.) São números **menores** que os do site (1200+, 100+, 60x).
- VELUNA: caso SJV em `agents/veluna/TREINO_V1.0/casos/sao_jose_viagens/` (abr–set/2026, **14 peças publicadas e medidas**, vídeo/imagem fotorrealistas gerados com IA); SJV é "um dos 3 agentes conversacionais em produção do Zombee" (`projetos/veluna.md`).
- Zombee: `_fontes/fluxos/sao-jose-viagens.md` e `reescritos/sao-jose-viagens.json`.
- **Não encontrado em lugar nenhum:** 60x, 1200+, 100+ vendas, R$5.000,00/mês, "dobro do faturamento com 30% do investimento". Podem ser medições mais novas que o material arquivado; precisam de fonte (planilha do cliente ou relatório de atribuição) antes de seguir como prova pública.
- Divergência de enquadramento: o 06 diz que SJV é **ex-cliente**; o texto do site fala no passado ("implementamos", "atingiram"), sem dizer que o contrato terminou.

## 4. Case Via Permuta (Zombee)
**O que o site diz:** "EMPRESA DE E-COMMERCE SIMPLIFICOU PROCESSO DE VENDAS COM GRUPOS NO WHATSAPP SEM PRECISAR DE SISTEMA". Tinha "sistema de compras entre empresas com nomes fortes do mercado", mas "o grupo do whatsapp venceu o aplicativo"; agente "realiza as compras sozinho por grupos de whatsapp ou contato direto, faz cadastro de novos clientes com contrato pronto e ainda envia dados para equipes de CS e financeiro". Tópicos: "Integrado com controle financeiro e de compras" · "Integrado com estoque de itens e serviços". **Sem número de resultado.** Conversas mostram moeda **VP$** (Bolsa Boss 4000 VP$, Sapato social 1.200 VP$); nomes de pessoas são fictícios.

**O que os repositórios comprovam**
- `agents/zombee/_fontes/fluxos/via-permuta-mvp4-grupos.md` (MVP-4: grupo + privado, 23 guardas, idempotência, 13 Functions, **9 blocos Google Sheets**, 5 Memory, ramo de compra, aviso ao time de CS) e `teste-contratos.md` (coleta de 27 campos de dados PJ → PDF do contrato → **D4Sign** → linha de cadastro → link por WhatsApp).
- Rede de permuta com cerca de 4.700 associados (`00`).
- "Integrado com controle financeiro e de compras / estoque": o que os fluxos mostram é **leitura/escrita em planilhas** (cadastros, ofertas, status, pedido de compra) e envio de ficha ao CS. **Não há** integração com ERP/estoque documentada. O aviso "financeiro" está no site, mas no fluxo o destino é a equipe de CS.
- O diálogo de grupo reproduz "log real de teste (22/10/2026)" (comentário no código do site).

## 5. Case Real Olímpico (sistemas) — marca da Áurea Custódia
**O que o site diz:** marketplace, trading e custódia de itens de colecionador, "MVP perfeitamente funcional de moedas de coleção", "Entregamos em **3 meses**", "integrado com Mercado Pago, Correios e Google", "painel administrativo exclusivo, auditoria transparente de todas as transações e acontecimentos no site" e "DRE automatizado". Telas da home (dados de demonstração): book de ofertas (Entrega da Bandeira 2012: R$ 180,00/R$ 200,00; Direitos Humanos 1998: R$ 95,00/R$ 110,00), recibo **RO-000002**, NFS-e (Custódia R$ 12,90; Comissão de compra R$ 16,00; Comissão de venda R$ 9,60; Tarifa de saque R$ 3,50; Taxa de retirada R$ 25,00), cascata 100 → 14 → 9 → 31 → 46.

**O que os repositórios comprovam** (`contexto/projetos/aurea-custodia.md`, 2026-10-20, e `C:\dev\AureaCustodiaMVP`)
- Razão social AUREA CUSTODIA LTDA, nome fantasia **Real Olímpico**; Next.js 15, Supabase, Vercel; 274 commits, primeiro em **2026-08-15**; domínio `realolimpico.com.br` no ar desde **2026-09-20**; opera com gente real e dinheiro real.
- Mercado Pago (Pix, cartão, webhook com HMAC), Correios (rastreio e logística), Google OAuth, ledger com hash encadeado, DRE, painel `/admin` com RBAC e auditoria — **tudo confirmado**.
- NFS-e automática para custódia e comissões **implementada em 2026-10-23** (`docs/fiscal-contabil/NFSE_INTEGRACAO_NO_SITE.md`); portanto a tela de notas fiscais é real, mas recente. Os valores por nota nas telas (R$ 12,90, R$ 16,00 etc.) são **ilustrativos** ("dados de demonstração"): o repositório define custódia de **R$ 2,00 por moeda/mês** (faturada por lote), comissão de **0,5% + R$ 1,00** por moeda de cada lado e tarifa de saque de **R$ 5,00** (o site mostra "Tarifa de saque R$ 3,50" e "Taxa de retirada R$ 25,00"). Não é contradição provada, porque o total de cada nota depende do lote ou do negócio, mas a tarifa de saque exibida não bate com a do repositório.
- Prazo "3 meses": do primeiro commit (2026-08-15) ao estado atual são cerca de 2 meses e 2 semanas; a alegação "3 meses" é plausível como ciclo, mas não está medida em documento.
- **Vínculo:** pelo 06, Áurea é cliente do Gabriel e ele é sócio com 16%; o site a trata como entrega de cliente da Sintetica e usa a marca **Real Olímpico** (não cita "Áurea Custódia").
- Riscos que afetam a prova pública: regime tributário ainda em definição, DRE sem alíquota codificada, política LGPD de vídeo/foto pendente (`aurea-custodia.md`).

## 6. Case IOCUS Park (sistemas)
**O que o site diz:** "TICKETERIA, APLICATIVO, PDV, CHECK-IN E NFC, UM ECOSSISTEMA COMPLETO DE PARQUE DE DIVERSÃO"; "site, webapp e painel administrativo funcionais em **3 meses**"; "Fomos pessoalmente ao parque"; "tecnologia própria de NFC e Check-In diretamente pelo celular"; "controle de lotação"; "O parque não depende de Sympla"; "o cliente consegue comprar sem pegar fila". Painel de demonstração: lotação **412 de 650 pessoas**, vagas físicas livres 238, alertas ativos 0.

**O que os repositórios comprovam** (`contexto/projetos/iocus.md`, 2026-10-20)
- Parque indoor IOCUS Park (Buritis), site `iocuspark.com.br`; backend Rust/Axum no Fly.io, Admin Next.js, app Expo, **nfc-agent** (leitor USB PC/SC) e Admin como PWA/APK para NFC no Android; venda de ingressos, QR, pulseira NFC, controle de tempo/lotação, festas, caixa, financeiro/DRE, notificações; 784 commits, primeiro em **2026-07-28** (≈ 12 semanas até 2026-10-20, coerente com "3 meses").
- Agente de WhatsApp (Sim Studio) vende extensão de tempo por Pix; as tabelas de preço "30 minutos R$ 70 / 1 hora R$ 120" e "10:00 às 22:00" vieram dos prompts do agente.
- **Divergências de demonstração:** a lotação real configurada é **350 visitantes simultâneos** (não 650); o painel do site é recriação com dados fictícios.
- Pendências que o site não menciona: NFC em "modo teste" (aceita qualquer cartão), carteira (wallet) e protocolo de saída de crianças sem homologação, Pagar.me real com taxa não lida, textos legais pendentes.
- Relação: repositório oficial é do cliente (`iocusapp`); o do Gabriel é fork (06). A frase "fomos pessoalmente" e a "tecnologia própria" não têm documento de contrato no repositório.

## 7. K2CON — nome e tela, sem case
- O site usa o painel do K2CON como "Exemplo real: K2CON" do módulo **CRM E FUNIL COMERCIAL** (sem link, sem texto de case): indicações com origem QR Code/Link/Integração, atribuição, resultado e **caminho da comissão** (Prevista → Aguardando documento → A receber → Paga).
- Repositório (`C:\dev\K2CON`, lido em 2026-10-27): consultoria de consórcios multi-administradora (Nova Lima/MG); monorepo Rust + Next.js 16; **primeiro sistema: Portal de Parceiros "AutoCollection Clube"** (`apps/parceiros`, `services/parceiros-api`): painel do parceiro, indicações, vendas, comissões, links/QR, materiais, treinamentos, documentos, auditoria; 39 commits, de 2026-10-23 a 2026-10-24; existe `legado/portal-parceiros-v1`. Supabase, Vercel e deploy da API **ainda não criados**.
- **Atualização de contexto:** `contexto/projetos/k2con.md` diz que "não há repositório nem código" — está desatualizado; há código e um sistema. O que o site chama de "CRM com movimentação automática de cards" é, na prática, **portal de parceiros com comissões**; o funil de cards existe no Zombee-Plataforma (memória, sem login) e na Máquina de Vendas (mock).
- Para o 06, K2CON é "projeto recém-iniciado"; o site o põe na mesma linha de clientes com entrega concluída.

## 8. DOIZ — nome e conversa, sem case
- Site: "Atendimento 24hrs · DOIZ"; diálogo às 23:48 sobre "Casa Life Preá - 81" (Preá, Ceará, até 12 pessoas, 4 quartos, piscina e ofurô); transferência para atendente humano. Também aparece na faixa de clientes.
- 06: DOIZ é **prospect**. Zombee: DOIZ-SDR v1/v2 prontos, catálogo de 234 casas (231 parceiras, 3 exclusivas) e treinamento; **aguarda import no Sim Studio** e CSV do primeiro teste real; nada foi aceito pelo Sim ainda (15–20/10).
- Risco: exibir um prospect como cliente e usar o nome e o imóvel dele em material público sem autorização documentada.

## 9. Dra. Rosana Amato (cliente novo, não listado)
- Landing no ar desde 2026-10-07 (primeiros commits no repositório do site, autor `sinteticabr`), rota `/drarosana`, no sitemap com prioridade 0.7. Conteúdo médico informativo, 3 CTAs temáticos de WhatsApp (lipedema, emagrecimento, celulite). A foto original tinha 418 × 743 px (pendência registrada em `app/drarosana/LEIA-ME.md`).
- Não há nenhum MD de contexto sobre ela; contrato, escopo e pagamento desconhecidos. Ver conflitos entre a página e a versão Markdown para IA em `06`.

## 10. O que o 06 e os MDs listam e o site **não** exibe
| Nome | Situação (06) | No site? |
|---|---|---|
| **FENSOR** | ativo; criativos + gestão de tráfego | **Não** — cliente que mais combina com a frente C está fora da prova social |
| **Áurea Custódia** (nome) | ativo; Gabriel sócio 16%; contrato de marketing | Só pela marca **Real Olímpico** |
| **BrainTune** | negócio próprio do Gabriel | Não (correto: não é cliente) |
| **Track n Field** | histórico, não é mais cliente | Não (alinhado com o 06) |
| **AEON** | prospect | Não |
| Mercure Hotels, Piemonte Hotel, Grupo All Hands, Grupo Colabor, Grupo Azzas, FAENOL | prospects | Não |
| **Laks / Adriano** | parceiro (infraestrutura de CRM/UAZAPI) | Não |

## 11. Síntese
- **Provados nos repositórios com produção real:** Real Olímpico (Áurea) e IOCUS Park; método e fluxos de Via Permuta e São José.
- **Números sem fonte arquivada:** todos os de São José (60x, 1200+, 100+, R$5.000,00, "dobro/30%") e o prazo "implementar em até 15 dias".
- **Nomes exibidos sem entrega equivalente:** DOIZ (prospect), K2CON (acabou de começar; o "CRM" mostrado é o portal de parceiros).
- **Ausências estratégicas:** FENSOR e os prospects; Dra. Rosana é novidade e pede decisão de posicionamento.
