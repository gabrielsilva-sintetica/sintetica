# contexto-da-empresa.md — K2CON

```
Projeto:        k2con
Empresa:        K2CON (consultoria de consórcios multi-administradora, Nova Lima/MG)
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/k2con.md (documento "Processos K2CON", lido em 2026-10-27), contexto/06_respostas_do_gabriel_2026-10-27.md, contexto/MESTRE_CONTEXTO_SINTETICA.md §3, painel.clients (slug k2con), docs/memorias/2026-10-28--claude-code--drive-clientes.md
```

## 1. Quem é a empresa
Consultoria de **consórcios** em Nova Lima/MG, que vende cotas de várias administradoras e trabalha com **parceiros** (Embaixador, Indicador, Parceiro Comercial e Covendedor) que indicam e vendem. Ferramentas que já usa: WordPress (site e plugin de formulário), RD Station, Piperun (CRM, com webhook RD→Piperun), D4Sign (assinaturas, "provavelmente"), Drive (notas fiscais) e WhatsApp. Vendas anteriores foram emitidas em outro CNPJ; novas saem no CNPJ da K2CON.
- Quem decide e contatos: **a confirmar** (não há contatos no Drive; ficam no CRM do painel quando o Gabriel os registrar).

## 2. Serviços que a Sintetica faz para ela
| Serviço | O que entregamos | Estado | Quem toca |
|---|---|---|---|
| Sistema de Parcerias | Portal de Parceiros "AutoCollection Clube" (painel do parceiro, comissões, criativos, landing pages, auditoria, papéis interno/externo) | primeiro sistema entregue (código desde 2026-10-23; demonstração simples) | Gabriel + agentes de código |
| Social selling | fluxo de recebimento de documentos para análise de crédito e análises de perfil | proposto (prioridade 1 declarada) | a definir |
| Landing pages e automações | LPs conectadas a RD Station, Piperun e WordPress com taxonomia de códigos | proposto | a definir |
| Marketing | "máquina de criativos" e "máquina de benchmarking" (notícias diárias, benchmarking semanal, capa de Reels automática) | proposto | Veluna/Prompt-Lens |
| Administrativo e financeiro | unificação de cotas, comissões pré-calculadas, DRE, conciliações, conexão de WhatsApp (marcada como essencial) | proposto | a definir |

## 3. Objetivos dela com o serviço
- Ordem de ataque declarada: abordagem comercial → administrativo → sistema de marketing; prioridades 1 e 2: **estrutura de social selling** e **estrutura de benchmarking**.
- Calcular comissões automaticamente e dar ao parceiro um painel com vendas, recebidos e indicações; saber quantos leads chegaram, **vendidos e cancelados**.
- Evitar inadimplência e lançamentos informais perdidos no WhatsApp.
- Metas numéricas: **a confirmar**.

## 4. Marca, linguagem e regras do cliente
- Materiais e tabelas levam a logo do parceiro **e** da K2CON. Nas LPs só mudam logo do parceiro, foto principal e conexão do formulário; links de parceiros seguem um padrão e carregam o código do parceiro para o CRM.
- Lances automáticos e checagem de inadimplência nos sistemas das administradoras são marcados como **risco**: verificar permissão e termos de cada administradora. Dados de crédito de clientes finais: LGPD.
- Brandbook da K2CON: **a confirmar** onde está.

## 5. Ponteiros exatos
| O quê | Onde |
|---|---|
| Pasta da empresa no Drive | `1KI1cS2_Hbnh2AL2nu4c_TYk3qYNjnPhr` (Clientes › K2CON); subpasta 05 `1Ud3L8jKErqVewlBw6_an-EgMxrMEirzr`; Doc "00 Contexto" `1lL3WOXhUnIVEKw9BNU-RMiU29ibWylGL-9OG2Tben8I` |
| Cliente no CRM | `painel.clients` slug `k2con` |
| Repositório | `gabrielsilva-sintetica/k2con` (privado, Rust axum + Next.js 16) |
| Documento de processos | Google Docs "Processos K2CON": `https://docs.google.com/document/d/1K7z-BSEVOM8dT2t3l0_Ssl2wQa3DSB5UKgflUFRF_2I/edit` |
| Levantamento | `contexto/projetos/k2con.md` |

## 6. A confirmar
- [ ] Contatos, contrato e status contratual — Gabriel (adiado para o painel de clientes em 27/10).
- [ ] Regra de cancelamento de cota e efeito na comissão parcelada — K2CON.
- [ ] Papel exato do Gabriel e da Sintetica no contrato — Gabriel.
