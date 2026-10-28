# 04 — Track n Field (histórico) e F360

> Fonte: `Contexto GPT\Track n Field Aplicações\` — 4 PDFs "PROJETO Track n Field - …" (impressos 19/06/2026 14:20–14:21), `Escopo Prático.docx` (1.464 blocos), 5 JSONs de fluxos Sim Studio, 1 ZIP com 11 planilhas, conferidos com `Presentation\` (slide 7) e `LinkedIn\`. Período: **mai–jun/2026**.
> Status (06): **Track n Field NÃO é mais cliente (histórico).** Contrato citado no chat de tese: **R$ 2.000,00 mensais** (rede de franquias de lojas; "primeiras 18 unidades" a confirmar). Via Permuta (hoje cliente ativo) aparece nesta relação: em 18/06/2026 Luiz quis aplicar a solução lá (origem do contrato = **hipótese**, confirmar).

## Resumo
Piloto financeiro sob o guarda-chuva Veluna: um **conferidor diário/auditor operacional do F360** (sistema financeiro/contábil), não automação de lançamento. Pergunta-mãe: *"O que deveria existir no financeiro, o que existe de fato, o que está faltando, o que está estranho e quem precisa resolver?"* Problema central da reunião: **"o que não foi registrado no F360"**. Entregas: chat no Sim Studio que recebe NFs (unidade + data + números), cruza com contas a pagar e classificação de despesa, grava numa planilha consolidada e responde com tabela de alertas; mais conexões de API F360 (parcelas de títulos, NFe, extrato bancário) para o Google Sheets.

## O que foi decidido
1. **Escopo em fases**: 0 diagnóstico da base (planilha *contas a pagar 2025*) → 1 piloto manual em **uma franquia** → 2 motor de conferência (despesa recorrente que não apareceu, valor 38% acima da média, NF no WhatsApp sem F360, lançamento F360 sem evidência) → 3 WhatsApp como **fonte auxiliar** (evidência, não base) → 4 API/F360. Funcionamento ganha de elegância (exportação manual se a API falhar).
2. **Classificação**: despesa **rotineira fixa**, **rotineira variável/calculada** (impostos, folha, aluguel sobre faturamento) e **avulsa**, mais **inconclusiva** quando o plano de contas é *Rateado*. **Condição**: *Liquidado* (pago, lançado manualmente), *Liquidado e conciliado* (casado com banco), *Liquidado sem conciliação*, *Baixado/Verificar*, não liquidado.
3. **Rotina real das gerentes** (reunião): exportar F360 no início do dia, filtrar a pagar de amanhã; checar banco; Luiz autoriza; à tarde a gerente lança como liquidado; à noite o F360 concilia. Alertas: valor exatamente igual em despesa fixa com parte variável; valor muito acima/abaixo; fixa ausente; registro que sumiu de um dia para o outro.
4. **Dois chats** (reunião 28/05): **Luiz** (pergunta alertas/classificações) e **gerente** (ao enviar uma NF, o bot avisa quais NFs da mesma data de emissão não foram enviadas — indício de extravio); identificar unidade ↔ CNPJ (nomes diferentes para a mesma loja: "Passeio" e "Meet").
5. **Fluxo Sim Studio (MVP Chat para Notas Fiscais)** — 9 blocos: `Start → MemoryChat`, `KB_Contas_Pagar`, `KB_Classifica_Despesa → Search → Classify → Unify → Google Sheets → OutputResposta`; versão "| Luiz" (12 blocos) adiciona `RouteIntent` (gpt-5.4-nano) + condição `tipo_pedido === "pergunta_auditoria"` → `AuditAnswer` (responde direto em markdown, sem Search/Classify/Unify). Todos os agentes gpt-5.4-nano, temp 0,3. Limite de **10 NFs por mensagem**; saída = **6 colunas** (Data, Unidade, Despesa, Classificação, Condição, Alerta). Regra: `input_valido=false` **só** se nenhuma NF foi extraída; **NF não encontrada no F360 é alerta (gravidade alta, `nota_recebida_nao_encontrada_no_f360`), nunca erro de input**; resposta só em chat (sem XLSX/CSV).
6. **API F360** (`financas.f360.com.br`): login `PublicLoginAPI/DoLogin` com token → JWT; "contas a pagar" = **parcelas de títulos**; busca paginada; **janela máxima 31 dias** por requisição, datas `yyyy-MM-dd`; match forte de NF = número em `numero`/`numero_do_titulo`/`numero_documento_candidato` + `tipo_de_documento = Nota Fiscal`. Fluxo de API sem LLM: `Start → F360_API → NormalizeF360Sheets → Google Sheets` (3 variantes: parcelas, NFE, extrato; abas Snapshot_F360, Alertas_F360, Resumo_Execucao, Log_Execucao, Extrato_F360). Cada parcela vira linha com chave única, `hash_registro` (detecta mudança), status de liquidação/conciliação/vencimento, alerta e gravidade (vencida não liquidada = alta; vence hoje/amanhã e liquidada sem conciliação = média; cancelada = baixa).
7. **Próximas features**: atualização diária via API, bot de WhatsApp nos grupos, chat dedicado a Luiz, tarefas de acompanhamento (NF faltante), dados no **SharePoint** (pasta separada para arquivos dos agentes; em 18/06 Luiz quis evitar rotinas manuais).

## O que foi tentado e não funcionou
- **Copilot do Sim Studio deu variável errada**: mensagem do chat é `<start.input>`, **não** `<start.content>` (6 ocorrências a corrigir; Gabriel pretendia pedir créditos de volta). Também para referenciar o JSON completo de um bloco usa-se só o nome (`<Classify>`).
- **`OutputResposta` tratava NF não encontrada como erro** → patch no Unify/Output (propagar NF mesmo sem match; reconstruir linhas por `google_sheets_values` se `unify.notas` vier incompleto — colunas 1–36 documentadas).
- **API**: a tela do F360 "Webservices > Criar > API Pública" **não existe mais** (chave por outro caminho); o **endpoint de extrato bancário documentado retorna centros de custo** (`ListarCentrosDeCusto`) → planilha só com cabeçalho; usar bloco de validação que detecta esse retorno; erro "Falha ao buscar a primeira página de parcelas" era **período > 31 dias** (datas erradas pelo próprio Gabriel), não código travado.
- **Rateios incompletos na API** (05/06/2026): o F360 não exporta parcelas com rateios somados; hipótese: API pega o "plano de contas mãe" ou o título não aglutinou rateios; investigar `titulo.id`/`parcela.id`; usar a planilha exemplo do Luiz. **Não resolvido.**
- Classificação por "recorrência histórica" inclui 179 **inconclusivas** finais (principalmente plano *Rateado*).
- Conflito conhecido: se outro sistema também consulta a Receita ao mesmo tempo que o F360 (contabilidade), o F360 não atualiza NFs.
- Dúvidas fiscais abertas por Gabriel (NF-e × NFS-e × CT-e, DANFE, "total adquirente", "título de nota fiscal gerado", "nota confirmada"): o GPT apontou que o escopo mistura NFS-e (serviço) com **NF-e de mercadoria** (produto/embalagem para revenda), e sugeriu glossário fiscal + mapa do fluxo real.

## Números/métricas (preservados)
- **Planilha consolidada março/2026**: **1.636** despesas — Avulsa **773**, Calculada **451**, Rotina **281**, Inconclusiva **131** (todas Plano de Contas = Rateado); condição: Liquidado e Conciliado **1.547**, Liquidado sem conciliação **89**.
- **Consolidado 3 meses** (mar–mai/2026): 4.651 linhas → **4.630** após remover **21** duplicatas; reclassificações: 125 inconclusiva→calculada e 12 → rotina (137); final: **Avulsa 2.235 · Calculada 1.456 · Rotina 760 · Inconclusiva 179**; condição: **Liquidado e conciliado 4.147 · Liquidado sem conciliação 477 · Baixado/Verificar 6**.
- Planilhas de teste (linhas aprox.): Snapshot API "MVP 2" ~1.523; "Teste 3" ~7.217; parcelas Mar–Abr ~3.404, Abr–Mai ~3.474, Mai–Jun (até 17/06) ~2.889; CSV de despesas Mai–17/06 ~3.826 (colunas `E5_*`); extrato sintético 29/05–02/06 ~53 linhas; NFE teste ~100.
- Via Permuta: moeda interna **1 Real = 1 VP**; Track n Field gasta ~**R$ 10 mil/mês** em faxina via Permuta.
- Deck público (slide 7): "Ambiente de Testes de Notas Fiscais T&F" com tabela NF/Valor/Status (conciliada/não conciliada) e logo "sim".
- Proposta (mestre): implantação em **3 meses** (estrutura → operação → estabilidade), "retorno sobre tempo".

## Pessoas e papéis
Gabriel (executa); **Luiz** (dono/decisor; autoriza pagamentos; também liga ao Via Permuta); gerentes de loja (enviam NFs no grupo de WhatsApp; exportam F360); contabilidade (usa F360). Terceiros não nomeados.

## Ferramentas e prompts reutilizáveis
Sim Studio (Start, Memory, Knowledge, Agent, Condition, Function, Google Sheets), F360 API, Google Sheets, SharePoint/OneDrive (Power BI base), ChatGPT (apoio). Reaproveitável: prompts/schemas de `Search`, `Classify`, `Unify`, `OutputResposta`, `RouteIntent`; validação de período ≤ 31 dias; normalizador "API → arrays 2D para Sheets" (snapshot, alertas, resumo, log); hash de registro para detectar alteração; JSON exports em `Contexto GPT\Track n Field Aplicações\*.json` (**exportados 13 e 19/06/2026**).

## Riscos / segredos (só existência)
`Escopo Prático.docx` contém **chave de API F360** e **login+senha do Sim Studio**; `Teste de API F360.pdf` mostra o **token de login** no código; links de SharePoint. Não copiados. (06: troca eventual de tokens = risco aceito.)

## O que está desatualizado
Não é cliente (06). O método foi destilado em `agents/zombee` (Via Permuta MVP-4, 23 guardas) e na ideia "conferidor e interpretador primeiro". Modelos/pastas do Sim podem ter mudado. FP&A/auditoria continua como produto (site/deck "Auditoria financeira e conciliação") e como Faenol (dashboard SP&A/FP&A, ver `07_...`).

## Lacunas
"Apresentação Final Track n Field" e "Chat 1 de Concepção" (citados) não estão na pasta; proposta e contrato não estão; definição final de escopo/18 unidades e status de produção real **não** registrados; o `Escopo Prático.docx` tem ~700 linhas de explicação didática de código (apenas resumidas).
