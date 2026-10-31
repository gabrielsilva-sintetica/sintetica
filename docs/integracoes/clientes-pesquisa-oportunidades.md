# Clientes: o que a pesquisa de 28/10 sugere somar à plataforma (proposta, C2g)

> **Proposta para o Gabriel decidir. Nada aqui foi implementado.** Escrita pelo chat "Painel | Pesquisa e enriquecimento dos clientes" depois de pesquisar as 12 empresas (Carteira e CRM). A pesquisa em si está no banco (`painel.clients.research_md`, aba Pesquisa) e nos Docs "00 Contexto" do Drive. O script que gravou é `supabase/scripts/clientes_crm_dados.py` (modo `pesquisa`).

## 1. Integrações úteis

Ordenadas pelo número de clientes que cada uma atende.

| Integração | Para quem | O que faria | Como se conecta (o que se sabe) | Esforço |
|---|---|---|---|---|
| **WhatsApp (API oficial ou Periskope)** como canal dos agentes de cliente | DOIZ, Grupo Colabor, Mercure, Piemonte, Azzas, FENSOR, IOCUS, Via Permuta | Um só módulo de canal para os agentes Zombee: entrada e saída de mensagens, transferência para humano, registro da conversa como atividade do cliente no painel | Os agentes já rodam no Sim Studio com Periskope (Via Permuta, IOCUS). Desde 01/10/2026 a Meta cobra também as mensagens de serviço (R$ 0,035 depois de 1.000/mês por número). | Médio |
| **Omnibees** (motor de reservas e channel manager) | Piemonte | Ler reservas do motor para o painel do hotel e para o agente de hóspedes (pré-check-in) | O Piemonte já usa o motor Omnibees. A Omnibees integra com mais de 60 PMS por meio do Bee Connect, mas não publica a API: é preciso pedir a documentação. | Médio, depende da Omnibees |
| **PMS do hotel** (Desbravador, Cloudbeds ou o que o Piemonte usar) | Piemonte; Mercure só para leitura | Levar o consumo do restaurante e dos eventos para a conta do hóspede e para o financeiro | A Mercure segue a Accor, que migra para o Oracle OPERA Cloud: lá a Sintetica não troca o PMS, só lê dados se a unidade liberar. O Piemonte é independente e pode escolher. | Alto |
| **Dito (CRM de varejo)** | Azzas | O agente da vendedora lê a carteira e o histórico da cliente e grava o resultado da mala (venda condicional) | O Dito lista integrações com Linx, VTEX, TOTVS e Shopify, mas não publica documentação de API. Pedir acesso pela loja. | Médio |
| **ERP contábil e financeiro** (exportação para o escritório: Domínio, Omie, Conta Azul) | FAENOL, Piemonte, Mercure, Áurea | Exportar lançamentos e balancete para o contador, sem redigitar | Definir com cada contador o formato aceito (planilha padrão ou API). | Médio |
| **Agenda e alocação de instrutores** | Grupo Colabor | O cliente pede a turma, o agente consulta a disponibilidade do instrutor qualificado por WhatsApp e fecha a data; a régua de reciclagem avisa antes de a NR vencer | Pode ser feito sobre as tabelas do painel (tarefas e atividades), sem sistema de terceiro. | Baixo a médio |
| **Asaas, Pagar.me e Mercado Pago (leitura)** | Via Permuta (Asaas), IOCUS (Pagar.me), Áurea (Mercado Pago) | Mostrar na Carteira se o cliente está faturando: cobranças do mês e falhas | Só leitura, com a chave que o cliente der. Hoje não há nenhuma no painel. | Baixo |
| **Fontes públicas para as rotinas do Vega** | Todos | Notícias e dados de mercado: B3/CVM e RI (Azzas), ABAC (K2CON), Accor (Mercure), Adibra e Sindepat (IOCUS) | Busca na web pela ferramenta que o Vega já tem, com a lista de fontes de cada cliente guardada no cadastro (ver campo `sources` abaixo). | Baixo |

## 2. Campos que faltam no cadastro

Hoje a pesquisa entra como texto em `research_md`, `pains_md` e `offer_md`. A pesquisa mostrou dados que deveriam ser campos, para filtrar, somar e alertar.

**Em `painel.clients`:**
- **`legal_name` e `cnpj`.** Na FAENOL o CNPJ do Doc de contexto e o do cadastro público não batem. No Grupo Colabor há dois CNPJs de nome parecido. É campo que se confere antes de assinar contrato.
- **`city` e `region`.** Seis das doze empresas ficam em Nova Lima ou BH. Com cidade, o Gabriel enxerga a rota de visitas (Piemonte, Colabor e FENSOR ficam na Vila da Serra).
- **`size` (porte).** Funcionários, unidades e faturamento público, com fonte. Exemplos: Azzas com cerca de 2 mil lojas; Allhands com cerca de 100 membros; Piemonte com cerca de 75 quartos.
- **`competitors`.** Lista com nome e link. Exemplos: o Clube de Permuta para a Via Permuta, o AppFUT para a FENSOR.
- **`tools`.** Sistemas que a empresa já usa: Dito, Omnibees, OPERA Cloud, Sim Studio, Piperun, RD Station, Asaas. Daqui saem as integrações da seção 1.
- **`sources`.** Fontes que o Vega deve reler. Hoje os links estão soltos no texto da pesquisa.
- **`researched_at`.** Data da última pesquisa, separada de `vega_synced_at`, para a rotina saber o que está velho.

**Em `painel.crm_deals`:**
- **`ticket_ref_min_cents` e `ticket_ref_max_cents`.** O ticket de referência é uma estimativa e não deve se misturar com o `ticket_cents` combinado. Hoje a estimativa está só no texto da oferta. Com o campo, o funil mostra o potencial da coluna.
- **`decision_maker`.** Quem decide, separado da lista de contatos. Hoje está "a confirmar" em quase todos.
- **`next_step_at`.** O campo já existe, mas a carga não o preenche. Ele deveria receber o prazo da primeira tarefa comercial, para o cartão do CRM mostrar atraso.

**Para os clientes ativos:**
- **Oportunidade de expansão.** Pode ser um negócio aberto ligado a um cliente `active` (upsell), na própria esteira, ou uma coluna "CS e upsell", que é como o Gabriel organiza o CRM interno dele.

## 3. Rotinas novas do Vega

| Rotina | Cadência | O que faz |
|---|---|---|
| `crm-noticias` | semanal (sexta) | Para cada prospect, busca notícias novas nas `sources` (por exemplo, a cisão da Azzas ou o contrato do Mercure Lourdes) e grava atividade `research` só quando muda algo. |
| `crm-follow-up` | diária | Lista os negócios sem atividade há mais de 14 dias, ou com `next_step_at` vencido, e abre uma tarefa. A proposta da FAENOL, por exemplo, está parada desde 24/08. |
| `carteira-expansao` | mensal | Relê a pesquisa de cada cliente ativo e propõe uma oportunidade de expansão e os riscos do mês: IOCUS (inauguração e lançamento), Áurea (custódia contra o valor da moeda), K2CON (números da ABAC), FENSOR (agente de agendamento), Via Permuta (painel de BI). |
| `drive-contexto` | junto da `clientes-diario` | Mantém a seção "Pesquisa (gerada pelo agente)" do Doc "00 Contexto" igual à aba Pesquisa do painel, trocando a seção em vez de acrescentar. |
| `ticket-referencia` | quando um negócio muda de etapa | Recalcula a faixa do ticket de referência com os contratos fechados da casa: FENSOR a R$ 2.000/mês, FAENOL proposta a R$ 3.500/mês, IOCUS a R$ 4.000/mês (a confirmar). |

## 4. Um achado que muda o funil

A **Allhands** do Tiago Patrício é uma comunidade de cerca de 100 empresários mineiros que já faturam. Os "100 clientes mapeados" são os membros. A Allhands pode ser **um canal, e não um cliente só**. O painel ganharia com:
- um campo `channel` (origem) no cliente;
- uma visão "por canal" no CRM, para acompanhar quantos membros viraram lead, proposta e contrato.

## 5. Onde está cada coisa
- Dados: `supabase/scripts/clientes_crm_dados.py`, dicionário `PESQUISA` e função `sql_pesquisa()`.
- Drive: seção "Pesquisa (gerada pelo agente, 28/10/2026)" no fim de cada Doc "00 Contexto", com os ids em `docs/memorias/2026-10-28--claude-code--drive-clientes.md`.
- Execução: `docs/diario/execucoes/C2g-clientes-pesquisa--MD_EXECUCAO.md`.
