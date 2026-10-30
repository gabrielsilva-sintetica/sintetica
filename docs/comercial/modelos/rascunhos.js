// Rascunhos dos negócios do CRM que esperam proposta (2026-10-30). Fonte: painel.crm_deals (oferta, dores, próximo passo),
// supabase/scripts/clientes_crm_dados.py (pesquisa C2g) e as propostas antigas do Drive. ~~texto~~ = estimativa.
// Nada aqui é enviado a cliente: cada arquivo vai para a pasta "02 Contratos e propostas" da própria empresa.
const HOJE = "30/10/2026";

const doiz = {
  slug: "doiz", tipo: "proposta", numero: "SIN-P-2026-001", rascunho: true,
  arquivo: "RASCUNHO — Proposta DOIZ — Agente de WhatsApp com o catálogo (SIN-P-2026-001)",
  titulo: "Agente de atendimento e vendas no WhatsApp com o catálogo das 234 casas",
  para: "DOIZ Life · A/C [[responsável comercial]]", data: HOJE, validade: "15 dias",
  resumo: "Todo lead do WhatsApp atendido em minutos, a qualquer hora, com a casa, a data e o preço certos — e passado ao atendente só quando está pronto para confirmar.",
  problema: [
    "Na alta temporada (Réveillon e Carnaval), os pedidos de casa, data e preço chegam pelo WhatsApp mais rápido do que o time responde, e o lead que espera esfria. São 234 casas em seis destinos (231 parceiras e 3 exclusivas DOIZ), difíceis de dominar para um atendente novo.",
  ],
  frentes: [
    { nome: "Agente de atendimento e vendas no WhatsApp (Zombee)", itens: [
      "Responde na hora, 24 horas, com o catálogo das 234 casas: fotos, links, capacidade e destino.",
      "Qualifica o pedido (destino, datas, número de hóspedes, faixa de preço) e separa casa parceira de casa exclusiva DOIZ.",
      "Passa a conversa ao atendente na hora de confirmar data e valor, com o resumo pronto. O agente para de responder quando o atendente assume."] },
    { nome: "Catálogo vivo e acompanhamento", itens: [
      "Base das 234 casas já pronta (702 de 702 registros conferidos), mantida pelo agente conforme a DOIZ informa mudanças.",
      "Relatório quinzenal (conversas, leads qualificados, passados ao time) e ajustes a partir do que o time apontar."] },
  ],
  cronograma: [
    ["Agente no Sim Studio", "Semana 1", "Agente respondendo com o catálogo em ambiente de teste"],
    ["Teste real com o time", "Semana 2", "Conversas reais com supervisão; ajustes de tom e regras"],
    ["Operação", "Semana 3 em diante", "Agente no número oficial, antes do Réveillon; relatório quinzenal"],
  ],
  precos: [
    ["Implantação", "Entrada em operação e testes; catálogo já treinado.", "~~R$ 3.000 a R$ 6.000~~"],
    ["Mensalidade", "Operação, catálogo, ajustes e relatório quinzenal.", "~~R$ 1.000 a R$ 2.500/mês~~"],
    ["Tokens de IA", "Custo variável; cota fixada depois do teste real.", "~~a medir no teste~~"],
    ["WhatsApp (Meta)", "R$ 0,035 por mensagem acima de 1.000/mês; pago à Meta.", "Conforme uso"],
  ],
  total: ["Primeiro mês (implantação + mensalidade)", "~~R$ 4.000 a R$ 8.500~~"],
  condicoes: [
    ["Pagamento", "Implantação [[50% no aceite e 50% na entrada em operação]]. Mensalidade todo dia [[10]], por Pix ou link de cartão, com nota fiscal."],
    ["Vigência", "[[3 meses]], com renovação automática por iguais períodos. Cancelamento com aviso de 30 dias."],
    ["Início", "Teste real em até [[5 dias úteis]] depois do aceite, para o agente entrar em operação antes do Réveillon."],
    ["Reajuste", "Anual, pelo IPCA."],
  ],
  fora: [
    "Integração com o CRM da Zombee: fase seguinte, orçada à parte.",
    "Tráfego pago, criativos e gestão de redes sociais.",
    "Confirmação da reserva e cobrança do hóspede: ficam com o time da DOIZ.",
    "Custos da API do WhatsApp e tokens acima da cota combinada.",
  ],
  precisamos: [
    "Número de WhatsApp oficial da DOIZ e acesso à conta Meta Business.",
    "Uma pessoa que aprova as respostas, a política de preços e as regras de reserva, e responde em até 2 dias úteis.",
    "A localização exata (pino) das casas que ainda não têm.",
    "Como o time consulta hoje a disponibilidade e o preço de cada casa [[planilha, sistema ou proprietário]].",
  ],
  aceite: "De acordo com esta proposta. Com o aceite, formalizamos o início pelo contrato de prestação de serviços da SINTETICA.",
  assinaCliente: ["[[Razão social da DOIZ]]", "CNPJ [[00.000.000/0000-00]]", "[[Nome e cargo]]"],
  atividade: "Rascunho de proposta facilitada no modelo novo: agente SDR de WhatsApp (Zombee) com o catálogo das 234 casas. Valores em estimativa (implantação R$ 3 a 6 mil; R$ 1.000 a 2.500/mês; tokens a medir no teste). Não enviado. Falta: responsável da DOIZ, razão social, CNPJ e o teste real no Sim Studio.",
};

const piemonte = {
  slug: "piemonte-hotel", tipo: "proposta", numero: "SIN-P-2026-002", rascunho: true,
  arquivo: "RASCUNHO — Proposta Piemonte Hotel — Hotel integrado em duas fases (SIN-P-2026-002)",
  titulo: "Hotel integrado: reservas, restaurante, eventos e financeiro em um só lugar",
  para: "Piemonte Hotel · A/C [[gerente geral]]", data: HOJE, validade: "30 dias",
  resumo: "Uma operação só para o hotel: reservas do Omnibees, hospedagem, restaurante e eventos caindo na conta do hóspede e no financeiro sem redigitar, com check-in pelo WhatsApp e o fechamento contábil pronto para o escritório.",
  problema: [
    "Hospedagem, restaurante e eventos estão em sistemas separados: o consumo não cai na conta do hóspede nem no financeiro sem retrabalho, as reservas do Omnibees não conversam com o resto e check-in e contábil são manuais. Este é o esboço para a visita técnica; rota e valores fecham depois dela.",
  ],
  frentes: [
    { nome: "Fase 1 — Diagnóstico e integração", itens: [
      "Visita técnica e escolha da rota: integrar sobre o PMS de mercado que o hotel usa, ou sistema próprio.",
      "Integração de reservas (Omnibees), hospedagem, restaurante e financeiro.",
      "Painel do gestor: ocupação, consumo e receita por área, no computador e no celular."] },
    { nome: "Fase 2 — Check-in, eventos e contábil", itens: [
      "Pré-check-in pelo WhatsApp, com os dados do hóspede antes da chegada.",
      "Eventos de ponta a ponta: proposta, contrato e consumo na conta do evento.",
      "Exportação contábil no formato do escritório, sem redigitar."] },
    { nome: "Agente de WhatsApp", itens: [
      "Hóspedes: reservas, pré-check-in e pedidos.",
      "Equipe e freelancers de eventos: convocação, confirmação de presença e horas."] },
  ],
  cronograma: [
    ["Visita técnica", "[[data a combinar]]", "Mapa dos sistemas e escolha da rota"],
    ["Fase 1", "[[Semanas 1 a 8]]", "Reservas, hospedagem, restaurante e financeiro integrados; painel do gestor"],
    ["Fase 2", "[[Semanas 9 a 16]]", "Pré-check-in, eventos, exportação contábil e agente de WhatsApp"],
  ],
  precos: [
    ["Implantação (Fases 1 e 2)", "Integrações, configuração, migração de dados e treinamento. Varia conforme a rota.", "~~R$ 20.000 a R$ 40.000~~"],
    ["Mensalidade", "Operação, suporte, agente de WhatsApp e evolução contínua.", "~~R$ 4.000 a R$ 8.000/mês~~"],
    ["PMS de mercado", "Só na rota de PMS de mercado: licença paga pelo hotel ao fornecedor.", "Conforme fornecedor"],
    ["Tokens e WhatsApp", "Custo variável da IA e das mensagens; cota definida depois da visita.", "~~a definir~~"],
  ],
  total: null,
  condicoes: [
    ["Pagamento", "Implantação em [[3]] parcelas mensais, a primeira no aceite. Mensalidade a partir da entrada em operação da Fase 1, todo dia [[10]], com nota fiscal."],
    ["Vigência", "[[12 meses]] a partir da entrada em operação, com renovação automática. Permanência mínima de [[6 meses]]."],
    ["Início", "Fase 1 em até [[10 dias úteis]] depois do aceite."],
    ["Reajuste", "Anual, pelo IPCA."],
    ["Formalização", "Proposta aceita vira contrato de prestação de serviços (modelo SINTETICA)."],
  ],
  fora: [
    "Equipamentos: tablets, impressoras, totens e rede.",
    "A contabilidade em si: fica com o escritório; entregamos a exportação pronta.",
    "Licenças de sistemas de terceiros, tráfego pago e marketing.",
  ],
  precisamos: [
    "Visita técnica com o gestor e os responsáveis pelo restaurante e pelos eventos.",
    "Acesso ao Omnibees (Bee Connect) e ao PMS atual.",
    "Contato do escritório contábil, para combinar o formato da exportação.",
    "Uma pessoa que aprova e responde em até 2 dias úteis.",
  ],
  aceite: "De acordo com esta proposta. Com o aceite, formalizamos pelo contrato de prestação de serviços da SINTETICA.",
  assinaCliente: ["[[Razão social do Piemonte Hotel]]", "CNPJ [[00.000.000/0000-00]]", "[[Nome e cargo]]"],
  atividade: "Rascunho de proposta facilitada em duas fases (integração e painel; check-in, eventos e contábil) para levar à visita técnica. Valores em estimativa (implantação R$ 20 a 40 mil; R$ 4 a 8 mil/mês), fecham depois da visita. Não enviado.",
};

const allhands = {
  slug: "all-hands", tipo: "proposta", numero: "SIN-P-2026-003", rascunho: true,
  arquivo: "RASCUNHO — Proposta de parceria Allhands × Sintetica (SIN-P-2026-003)",
  titulo: "Parceria Allhands × Sintetica: tecnologia aplicada para os membros",
  para: "Grupo All Hands · A/C Tiago Patrício", data: HOJE, validade: "30 dias",
  resumo: "Os membros da Allhands ganham um parceiro de tecnologia de confiança dentro da rede: diagnóstico rápido, uma entrada pequena que resolve uma dor de verdade e o acompanhamento de cada empresa num painel da parceria.",
  problema: [
    "A Allhands reúne cerca de 100 empresários mineiros com negócios validados e dores de crescimento já mapeadas, sem um fornecedor de tecnologia de confiança dentro da rede. E quer dobrar de tamanho e chegar a outras capitais, com benefícios concretos para os membros.",
  ],
  frentes: [
    { nome: "Benefício Sintetica para membros", itens: [
      "Diagnóstico de 30 minutos por membro, com um resumo escrito das oportunidades.",
      "Proposta de entrada pequena: agente de WhatsApp (SDR), automação de CRM, esteira de criativos ou painel de gestão.",
      "Condição para membros: [[ex.: implantação com desconto de X%]]."] },
    { nome: "Apresentação num encontro da Allhands", itens: [
      "Casos reais: IOCUS, FENSOR e Via Permuta (clientes do Gabriel).",
      "Agenda dos diagnósticos aberta no próprio encontro."] },
    { nome: "Painel da parceria", itens: [
      "Cada membro entra como lead de origem \"Allhands\" no CRM da Sintetica.",
      "Relatório mensal ao Tiago: diagnósticos, propostas, contratos e receita gerada."] },
  ],
  cronograma: [
    ["Modelo da parceria", "Semana 1", "Conversa com o Tiago e termo de parceria"],
    ["Lista e agenda", "Semana 2", "Membros com segmento e dor principal; agenda dos diagnósticos"],
    ["Encontro", "[[data do encontro]]", "Apresentação da Sintetica com os casos"],
    ["Primeiras entradas", "Meses 1 a 3", "Diagnósticos, propostas e primeiros contratos"],
  ],
  precos: [
    ["Diagnóstico para membros", "30 minutos, com resumo escrito das oportunidades.", "[[Sem custo]]"],
    ["Entradas para membros", "Faixa dos contratos atuais da Sintetica, conforme a solução.", "~~R$ 600 a R$ 3.500/mês~~"],
    ["Comissão da Allhands", "Sobre o valor recebido de cada contrato fechado com membro, [[pelos primeiros 12 meses]].", "~~10% a 20%~~"],
  ],
  total: null,
  condicoes: [
    ["Comissão", "Paga até o dia [[10]] do mês seguinte ao recebimento, com relatório."],
    ["Vigência", "[[12 meses]], com renovação automática. Qualquer lado encerra com aviso de 30 dias; contratos já fechados mantêm a comissão até o fim do prazo combinado."],
    ["Exclusividade", "[[Sem exclusividade / a definir]]"],
    ["Formalização", "Termo de parceria simples depois do aceite."],
  ],
  fora: [
    "Projetos para a própria Allhands: orçados à parte.",
    "Comissão sobre contratos com empresas que não são membros.",
    "Garantia de volume de contratos.",
  ],
  precisamos: [
    "Lista dos membros com segmento e dor principal, com autorização deles.",
    "Espaço num encontro da Allhands para a apresentação.",
    "Um contato na Allhands para a agenda dos diagnósticos.",
  ],
  aceite: "De acordo com o modelo de parceria. Com o aceite, formalizamos por termo de parceria.",
  assinaCliente: ["[[Razão social do Grupo All Hands]]", "CNPJ [[00.000.000/0000-00]]", "Tiago Patrício · [[cargo]]"],
  atividade: "Rascunho de proposta de parceria (facilitada) para a conversa com o Tiago: diagnóstico de 30 min por membro, entrada pequena, apresentação num encontro e painel da parceria. Comissão de 10% a 20% e entradas de R$ 600 a 3.500/mês em estimativa. Não enviado.",
};

const faenol = {
  slug: "faenol", tipo: "contrato", numero: "SIN-C-2026-001", rascunho: true,
  arquivo: "RASCUNHO — Contrato FAENOL — Gestão financeira e painéis de controle (SIN-C-2026-001)",
  titulo: "Gestão financeira e painéis de controle",
  data: "[[data da assinatura]]",
  contratante: { nome: "FAENOL – Fundação de Atendimento Especializado de Nova Lima", cnpj: "64.269.898/0001-80 [[confirmar]]", sede: "[[endereço da sede, Nova Lima/MG, CEP]]", rep: "[[nome, cargo e CPF do representante]]" },
  r: {
    objeto: "estruturação dos fluxos financeiros, tributários e gerenciais e implantação de painéis de controle e dashboards executivos para a Diretoria e o Conselho, com treinamento da equipe",
    implantacao: "Não há.",
    mensalidade: "R$ 3.500,00 por mês, com nota fiscal, para até 8 horas semanais de trabalho.",
    vigencia: "Prazo indeterminado, a partir da assinatura.",
    vigenciaCurta: "Indeterminada · mín. 6 meses",
    minimo: "6 meses.",
    pagamento: "Mensal, todo dia [[10]], por [[Pix ou boleto]], com nota fiscal.",
    reajuste: "Anual, pelo IPCA acumulado. [[novo: as propostas de 29/07 e 24/08 não tinham reajuste]]",
    precoTexto: "mensalidade de R$ 3.500,00 (três mil e quinhentos reais), para até 8 (oito) horas semanais de trabalho técnico, consultivo e operacional",
    pagamentoClausula: "O primeiro pagamento vence [[na assinatura / 30 dias após a assinatura]]. Os seguintes vencem todo dia [[10]] de cada mês, por [[Pix ou boleto]], mediante nota fiscal.",
    vigenciaClausula: "Este Contrato vigora por prazo indeterminado a partir da assinatura.",
    minimoClausula: "A permanência mínima é de 6 (seis) meses. Encerrado o Contrato sem justa causa antes desse prazo, a Parte que o encerrou paga as mensalidades que faltam para completá-lo, salvo acordo escrito diferente.",
    prazoAprovacao: "5 (cinco) dias úteis",
    reunioes: "quinzenais, com validações periódicas junto à equipe",
  },
  considerandos: [
    "A CONTRATANTE atua desde 1983 em Nova Lima e região no atendimento especializado em saúde, educação e assistência social, inserida na rede pública de saúde.",
    "A CONTRATANTE pretende organizar seus fluxos financeiros, tributários e gerenciais e acompanhar os números por painéis, com rastreabilidade para a Diretoria e o Conselho.",
    "A CONTRATADA apresentou propostas em 29/07/2026, 24/08/2026 e outubro de 2026 (gestão financeira e painéis de controle), que este Contrato consolida.",
    "A execução depende de dados, planilhas, acessos e validações da CONTRATANTE, e envolve dados pessoais e sensíveis sujeitos à LGPD.",
  ],
  objetivo: "Transformar os dados operacionais, financeiros e tributários da FAENOL em informação organizada, auditável e fácil de ler, com painéis acessíveis no computador e no celular para a Diretoria e o Conselho.",
  frentes: [
    { nome: "Fase 1 — Estruturação dos fluxos financeiros e gerenciais", itens: [
      "Organização dos fluxos financeiros e dos fluxos financeiros diários.", "Separação e classificação dos fluxos tributários.",
      "Revisão dos centros de custo, separando despesas clínicas, administrativas, contratuais e operacionais.",
      "Definição dos indicadores financeiros e gerenciais e base estruturada para auditoria e decisão."] },
    { nome: "Fase 2 — Painéis de controle e dashboards", itens: [
      "Dashboards executivos com metas, realizado × planejado, alertas e desvios.", "Controle financeiro e de contratos, prazos e pendências.",
      "Consolidação das informações para a Diretoria e o Conselho, no computador e no celular."] },
    { nome: "Implantação e treinamento", itens: [
      "Configuração dos indicadores e parâmetros, treinamento da equipe e ajustes de uso.", "Evolução contínua dos painéis durante o contrato."] },
  ],
  cronograma: [
    ["Imersão e aprofundamento", "Dias 1 a 10", "Coleta de dados, fluxos, planilhas e sistemas; reuniões presenciais; responsáveis e prioridades"],
    ["Primeiro produto visual", "Dias 11 a 24", "Bases organizadas, indicadores prioritários e primeiros painéis para apreciação"],
    ["Primeiro painel funcional", "Dias 25 a 30", "Painel validado com a FAENOL ao fim do primeiro mês"],
    ["Refinamento e treinamento", "Segundo mês", "Rotinas de alimentação, melhorias, treinamento e versão para celular"],
    ["Consolidação", "Terceiro mês", "Processos consolidados e definição do próximo módulo"],
  ],
  precos: [
    ["Mensalidade", "Até 8 horas semanais de trabalho técnico, consultivo e operacional; nota fiscal inclusa.", "R$ 3.500,00/mês"],
    ["Implantação", "Não há cobrança à parte.", "—"],
    ["Ampliação de carga", "Até o dobro da dedicação, por aditivo.", "[[a combinar]]"],
    ["Módulos adicionais", "Relatórios automáticos e agente de consulta pelo WhatsApp.", "Proposta à parte"],
    ["Terceiros", "Licenças e infraestrutura externa, se aprovadas.", "Conforme uso"],
  ],
  total: null,
  fora: [
    "Módulos adicionais (relatórios corporativos automatizados e agente de WhatsApp): contratação à parte.",
    "Decisões clínicas, jurídicas e financeiras: ficam com os responsáveis da FAENOL; minutas e análises automáticas passam pelo jurídico.",
    "Licenças de terceiros, infraestrutura externa e integrações de maior complexidade não previstas.",
  ],
  responsaveis: [["Pela CONTRATANTE", "Larissa [[sobrenome · cargo · e-mail]]"], ["Pela CONTRATADA", "Gabriel Silva · Diretor Técnico · [[e-mail]]"]],
  atividade: "Minuta do contrato no modelo novo, com as condições da proposta: R$ 3.500/mês com nota, até 8 h semanais, prazo indeterminado e permanência mínima de 6 meses; escopo da versão de gestão financeira e painéis (Fase 1, Fase 2, implantação). Novo em relação às propostas: reajuste anual pelo IPCA, multa e juros por atraso e limite de responsabilidade. Falta: confirmar o CNPJ (no CNES aparece ligado ao Serviço Social Autônomo de Nova Lima), sede e representante. Não enviado.",
};

module.exports = { doiz, piemonte, allhands, faenol };
