// Os dois modelos da SINTETICA. Cada função recebe os dados; sem dados, sai o modelo com [[campos]] a preencher.
const L = require("./lib");
const { P, rotulo, titulo, secao, sub, bullet, clausula, item, alinea, destaque, meta, precos, quadro, cronograma, assinaturas,
  cabecalho, rodape, documento, pageProps, capa, C, F, PageBreak, Paragraph, AlignmentType } = L;

const CONTRATADA = "SINTETICA SOLUTIONS";
const CNPJ_SIN = "25.551.205/0001-72";

// ================================================================ PROPOSTA FACILITADA (1 a 2 páginas)
function proposta(x = {}) {
  const v = (k, padrao) => (x[k] !== undefined ? x[k] : padrao);
  const numero = v("numero", "[[SIN-P-AAAA-NNN]]");
  const corpo = [];
  if (x.rascunho) corpo.push(rotulo("Rascunho · não enviar · itálico dourado = estimativa", { color: C.champagne, size: 13, after: 120 }));
  corpo.push(rotulo("Proposta comercial", { after: 100 }));
  corpo.push(titulo(v("titulo", "[[Nome da solução em uma linha]]"), { size: 44, after: 220 }));
  corpo.push(meta([["Para", v("para", "[[Empresa]] · A/C [[Nome do contato]]")], ["Data", v("data", "[[dd/mm/aaaa]]")], ["Validade", v("validade", "[[15 dias]]")], ["Nº", numero]]));
  corpo.push(P("", { after: 200 }));
  corpo.push(destaque(v("resumo", "[[Uma frase com o problema e o resultado. Ex.: hoje os leads do WhatsApp esperam horas por resposta; com o agente, todo lead é atendido em minutos e chega qualificado ao time.]]")));

  corpo.push(secao("O que resolvemos"));
  for (const t of v("problema", ["[[Duas ou três linhas sobre a dor do cliente, com número quando houver: volume de leads, horas perdidas, dinheiro parado.]]"])) corpo.push(P(t, { align: AlignmentType.JUSTIFIED }));

  corpo.push(secao("O que está incluso"));
  const frentes = v("frentes", [
    { nome: "[[Frente 1 — ex.: Agente de atendimento no WhatsApp]]", itens: ["[[O que o cliente recebe, em linguagem de resultado.]]", "[[Volume ou limite: ex.: até 4 criativos por mês.]]"] },
    { nome: "[[Frente 2 — ex.: Painel de acompanhamento]]", itens: ["[[Entrega concreta.]]"] },
  ]);
  frentes.forEach((f, i) => { corpo.push(sub(`${i + 1}. ${f.nome}`)); f.itens.forEach((t) => corpo.push(bullet(t))); });

  const crono = v("cronograma", [["[[Implantação]]", "[[Semana 1]]", "[[O que fica pronto]]"], ["[[Teste real]]", "[[Semana 2]]", "[[O que fica pronto]]"], ["[[Operação]]", "[[A partir da semana 3]]", "[[Rotina e relatório]]"]]);
  if (crono) { corpo.push(secao("Como vamos trabalhar")); corpo.push(cronograma(crono)); }

  corpo.push(secao("Investimento"));
  corpo.push(precos(v("precos", [
    ["Implantação", "Pagamento único: configuração, treinamento e entrada em operação.", "[[R$ 0.000,00]]"],
    ["Mensalidade", "Operação, manutenção, ajustes e acompanhamento.", "[[R$ 0.000,00]]/mês"],
    ["Custos de IA (tokens)", "Custo variável dos modelos; cota mensal prevista. Uso acima da cota é combinado antes.", "[[R$ 000,00]]/mês"],
    ["Mídia paga", "Quando houver: paga pelo cliente direto à plataforma.", "Não incluída"],
  ]), v("total", ["Primeiro mês", "[[R$ 0.000,00]]"])));
  corpo.push(P("", { after: 120 }));
  corpo.push(L.quadro2(v("condicoes", [
    ["Pagamento", "[[Pix, boleto ou link de cartão]], com nota fiscal. Primeira parcela no aceite; as demais todo dia [[10]]."],
    ["Vigência", "[[3 meses]], com renovação automática por iguais períodos. Cancelamento com aviso de 30 dias."],
    ["Início", "Em até [[5 dias úteis]] depois do aceite e dos acessos liberados."],
    ["Reajuste", "Anual, pelo IPCA."],
  ])));

  corpo.push(secao("Limites e combinados"));
  corpo.push(L.duasListas(["Fora deste escopo", v("fora", ["[[Itens que não entram. Ex.: landing pages, redes sociais, custos de terceiros (WhatsApp, APIs, licenças).]]", "Qualquer item extra vira conversa à parte, com valor combinado antes."])],
    ["O que precisamos de vocês", v("precisamos", ["Acessos às contas e sistemas do escopo, de preferência em nome da empresa.", "Uma pessoa que aprova e responde em até [[2 dias úteis]].", "[[Materiais e informações: preços, políticas, perguntas frequentes.]]"])]));

  corpo.push(secao("Aceite"));
  corpo.push(P(v("aceite", "De acordo com esta proposta. Com o aceite, formalizamos o início [[por esta proposta / pelo contrato de prestação de serviços]].") + "   Data: ____ / ____ / ________", { after: 0, keepNext: true }));
  corpo.push(assinaturas([[CONTRATADA, `CNPJ ${CNPJ_SIN}`, v("assinaSintetica", "Gabriel Silva · Diretor Técnico")], v("assinaCliente", ["[[Razão social do cliente]]", "CNPJ [[00.000.000/0000-00]]", "[[Nome e cargo]]"])], { espaco: 280 }));

  const head = cabecalho(`Proposta · ${numero.replace(/\[\[|\]\]/g, "")}${x.rascunho ? " · rascunho" : ""}`);
  return documento([{ properties: pageProps(), headers: { default: head }, footers: { default: rodape() }, children: corpo }],
    { title: x.docTitle || "Modelo — Proposta facilitada SINTETICA", subject: "Proposta comercial", description: "Modelo de proposta facilitada (1 a 2 páginas) da SINTETICA SOLUTIONS" });
}

// ================================================================ CONTRATO DE PRESTAÇÃO DE SERVIÇOS
function contrato(x = {}) {
  const v = (k, padrao) => (x[k] !== undefined ? x[k] : padrao);
  const numero = v("numero", "[[SIN-C-AAAA-NNN]]");
  const ct = v("contratante", { nome: "[[RAZÃO SOCIAL DO CLIENTE]]", curto: "[[CLIENTE]]", cnpj: "[[00.000.000/0000-00]]", sede: "[[endereço completo, cidade/UF, CEP]]", rep: "[[nome, cargo e CPF do representante]]" });
  const cidade = v("cidade", "Belo Horizonte");
  const data = v("data", "[[dd de mês de aaaa]]");
  const R = v("r", {}); // valores do contrato
  const r = (k, padrao) => (R[k] !== undefined ? R[k] : padrao);
  const objeto = r("objeto", "[[descrever o serviço em uma frase: ex.: implantação e operação de agente conversacional de vendas no WhatsApp, com painel de acompanhamento]]");

  const corpo = [];
  // capa
  corpo.push(...capa({
    rotulo: x.rascunho ? "Contrato de prestação de serviços · rascunho" : "Contrato de prestação de serviços",
    titulo: v("titulo", "[[Nome do serviço]]"),
    subtitulo: `${ct.nome}  ×  ${CONTRATADA}`,
    campos: [["Nº", numero], ["Data", data], ["Vigência", r("vigenciaCurta", "[[12 meses]]")]],
  }));
  corpo.push(new Paragraph({ children: [new PageBreak()] }));

  // quadro-resumo
  if (x.rascunho) corpo.push(rotulo("Rascunho · não enviar · itálico dourado = estimativa · lavanda = preencher", { color: C.champagne, size: 13, after: 120 }));
  corpo.push(rotulo("Quadro-resumo", { after: 60 }));
  corpo.push(titulo("Condições principais", { size: 34, after: 200 }));
  corpo.push(quadro([
    ["Contratante", `${ct.nome} · CNPJ ${ct.cnpj}`],
    ["Contratada", `${CONTRATADA} · CNPJ ${CNPJ_SIN}`],
    ["Objeto", objeto.startsWith("[[") ? objeto : objeto.charAt(0).toUpperCase() + objeto.slice(1)],
    ["Implantação", r("implantacao", "[[R$ 0.000,00, pagamento único / não há]]")],
    ["Mensalidade", r("mensalidade", "[[R$ 0.000,00]] por mês")],
    ["Custos variáveis", r("variaveis", "Tokens de IA, APIs, WhatsApp e mídia paga: fora da mensalidade; estimativa no Anexo I.")],
    ["Vigência", r("vigencia", "[[12 meses]] a partir da assinatura, com renovação automática por iguais períodos.")],
    ["Permanência mínima", r("minimo", "[[6 meses]]")],
    ["Pagamento", r("pagamento", "Todo dia [[10]], por [[Pix, boleto ou link de cartão]], com nota fiscal.")],
    ["Reajuste", r("reajuste", "Anual, pelo IPCA acumulado.")],
    ["Foro", "Comarca de Belo Horizonte/MG."],
  ], 2700));

  // partes
  corpo.push(secao("Partes", "secoes", 0));
  corpo.push(P(`**CONTRATANTE:** ${ct.nome}, pessoa jurídica de direito privado, inscrita no CNPJ sob o nº ${ct.cnpj}, com sede em ${ct.sede}, neste ato representada por ${ct.rep}, doravante denominada “CONTRATANTE”.`, { align: AlignmentType.JUSTIFIED }));
  corpo.push(P(`**CONTRATADA:** ${CONTRATADA}, inscrita no CNPJ sob o nº ${CNPJ_SIN}, com sede em ${v("sedeSintetica", "[[endereço da SINTETICA]]")}, neste ato representada por ${v("repSintetica", "[[Gabriel Silva / Bruno Sabino]]")}, doravante denominada “CONTRATADA”.`, { align: AlignmentType.JUSTIFIED }));
  corpo.push(P("As Partes celebram este Contrato de Prestação de Serviços, que se rege pelas cláusulas a seguir e pelos seus Anexos.", { align: AlignmentType.JUSTIFIED }));
  corpo.push(secao("Considerandos", "secoes", 0));
  for (const t of v("considerandos", [
    `A CONTRATANTE [[descreve a atividade e o momento da empresa]].`,
    "A CONTRATANTE pretende [[o que quer resolver]], e a CONTRATADA apresentou proposta para isso.",
    "A CONTRATADA atua com automação, inteligência artificial aplicada, integração de dados, agentes conversacionais e painéis de gestão.",
    "A execução depende de acessos, aprovações, dados e serviços de terceiros, e do alinhamento recorrente entre as equipes.",
  ])) corpo.push(bullet(t));

  // cláusulas
  corpo.push(clausula("Objeto"));
  corpo.push(item(`Este Contrato tem por objeto a prestação, pela CONTRATADA à CONTRATANTE, dos serviços de ${objeto}, nos termos deste instrumento e do Anexo I.`));
  corpo.push(item("O objeto é obrigação de meio: a CONTRATADA se obriga à execução diligente e à melhoria contínua, e não garante quantidade de leads, vendas, faturamento, economia ou outro resultado financeiro específico."));

  corpo.push(clausula("Escopo, entregas e limites"));
  corpo.push(item("O escopo detalhado, as entregas, os volumes e as exclusões constam do Anexo I, parte integrante deste Contrato."));
  corpo.push(item("Não integram o escopo, salvo previsão expressa no Anexo I: mídia paga, licenças e assinaturas de terceiros, custos de API, de WhatsApp e de infraestrutura externa, desenvolvimento de sites e landing pages, gestão completa de redes sociais e produção audiovisual presencial."));
  corpo.push(item("Volumes acima do contratado, integrações complexas ou módulos novos dependem de orçamento complementar aprovado por escrito antes do início."));

  corpo.push(clausula("Governança, aprovações e comunicação"));
  corpo.push(item("Cada Parte indica um responsável com autonomia para aprovar entregas, campanhas, regras de atendimento, orçamentos e mudanças. Os nomes constam do Anexo I."));
  corpo.push(item(`As aprovações e respostas devem ocorrer em até ${r("prazoAprovacao", "[[2 (dois) dias úteis]]")}. Atrasos de validação, falta de acesso, dados indisponíveis ou orçamento não liberado deslocam as entregas sem caracterizar atraso da CONTRATADA.`));
  corpo.push(item(`As Partes fazem reuniões de alinhamento ${r("reunioes", "[[quinzenais]]")}, em dia e horário combinados.`));
  corpo.push(item("Nada é publicado, ativado ou enviado a clientes da CONTRATANTE sem a aprovação dela quando houver impacto comercial, jurídico ou de marca."));

  corpo.push(clausula("Preço"));
  corpo.push(item(`Pelos serviços, a CONTRATANTE paga à CONTRATADA ${r("precoTexto", "mensalidade de [[R$ 0.000,00 (valor por extenso)]] e, quando houver, implantação de [[R$ 0.000,00 (valor por extenso)]], conforme o Anexo I")}.`));
  corpo.push(item("Os custos variáveis (tokens de inteligência artificial, APIs, WhatsApp, armazenamento e licenças) não integram a mensalidade. As estimativas do Anexo I são referências e variam com o volume, os modelos usados, o câmbio e os preços dos fornecedores. Gasto acima da estimativa é avisado e aprovado antes."));
  corpo.push(item("A mídia paga, quando houver, é definida, aprovada e paga pela CONTRATANTE diretamente às plataformas."));
  corpo.push(item("Os valores já incluem a emissão da nota fiscal pela CONTRATADA."));

  corpo.push(clausula("Faturamento e pagamento"));
  corpo.push(item(r("pagamentoClausula", "O primeiro pagamento é devido na assinatura. Os seguintes vencem todo dia [[10]] de cada mês, por [[Pix, boleto ou link de cartão]], mediante nota fiscal.")));
  corpo.push(item("Custos variáveis pagos pela CONTRATADA em nome da operação são cobrados à parte, conforme o uso efetivo e os comprovantes."));
  corpo.push(item("O atraso gera multa de 2% (dois por cento) e juros de 1% (um por cento) ao mês, proporcionais aos dias, sobre o valor em atraso."));
  corpo.push(item("Com atraso superior a 15 (quinze) dias, a CONTRATADA pode suspender as atividades depois de aviso por escrito, sem prejuízo da cobrança."));

  corpo.push(clausula("Vigência, permanência mínima e renovação"));
  corpo.push(item(r("vigenciaClausula", "Este Contrato vigora por [[12 (doze) meses]] a partir da assinatura e se renova automaticamente por iguais períodos, salvo aviso contrário com 30 (trinta) dias de antecedência.")));
  corpo.push(item(r("minimoClausula", "A permanência mínima é de [[6 (seis) meses]]. Encerrado o Contrato sem justa causa antes desse prazo, a Parte que o encerrou paga as mensalidades que faltam para completá-lo, salvo acordo escrito diferente.")));
  corpo.push(item("Depois da permanência mínima, qualquer Parte pode encerrar o Contrato com aviso escrito de 30 (trinta) dias."));

  corpo.push(clausula("Reajuste"));
  corpo.push(item(r("reajusteClausula", "Os valores são reajustados a cada 12 (doze) meses de vigência pela variação acumulada do IPCA/IBGE no período. Se o índice for extinto, aplica-se o que o substituir.")));

  corpo.push(clausula("Obrigações da CONTRATADA"));
  for (const t of ["Executar os serviços com diligência técnica, conforme o escopo, as prioridades e as aprovações.", "Documentar fluxos, regras, integrações e decisões relevantes, e manter a CONTRATANTE informada sobre riscos, limitações e decisões pendentes.",
    "Usar acessos e informações só para este Contrato, com controles de segurança compatíveis com a natureza dos dados.", "Usar técnicas de segmentação, automação e coleta de dados só dentro da lei e das políticas das plataformas."]) corpo.push(item(t));

  corpo.push(clausula("Obrigações da CONTRATANTE"));
  for (const t of ["Fornecer a tempo os acessos, dados, documentos, materiais de marca, preços, políticas e demais informações necessárias.", "Indicar o responsável pelas aprovações e responder nos prazos combinados.",
    "Pagar os valores nos prazos e contratar, quando aprovados, os serviços de terceiros necessários.", "Garantir que listas, bases e dados entregues à CONTRATADA podem ser usados legitimamente para as finalidades do Contrato.",
    "Validar preços, ofertas, promessas e regras antes de serem usados pelos agentes, pelas campanhas ou pelos painéis."]) corpo.push(item(t));

  corpo.push(clausula("Inteligência artificial e supervisão humana"));
  corpo.push(item("Agentes e ferramentas de IA são instrumentos de apoio e podem produzir respostas incompletas ou imprecisas. Por isso são configurados com limites, regras e encaminhamento para pessoas, definidos com a CONTRATANTE."));
  corpo.push(item("Decisões de preço fora da política, concessões, obrigações contratuais, promessas de resultado e decisões jurídicas, clínicas ou financeiras relevantes ficam sob supervisão e aprovação humana da CONTRATANTE."));
  corpo.push(item("A CONTRATANTE avisa prontamente a CONTRATADA sobre respostas ou comportamentos que precisem de correção."));

  corpo.push(clausula("Proteção de dados (LGPD)"));
  corpo.push(item("As Partes tratam dados pessoais conforme a Lei nº 13.709/2018, só para as finalidades deste Contrato e com observância dos princípios de necessidade, adequação, segurança e transparência."));
  corpo.push(item("Quando tratar dados em nome da CONTRATANTE, a CONTRATADA atua como operadora e a CONTRATANTE como controladora, responsável pelas bases legais e pela origem dos dados."));
  corpo.push(item("A CONTRATADA limita o acesso aos dados às pessoas e fornecedores que precisam deles, e comunica sem demora indevida incidentes de segurança relevantes de que tenha conhecimento."));
  corpo.push(item("Ao fim do Contrato, os dados da CONTRATANTE são devolvidos ou eliminados, conforme instrução dela, ressalvada a guarda exigida por lei."));

  corpo.push(clausula("Confidencialidade"));
  corpo.push(item("Cada Parte mantém em sigilo as informações técnicas, comerciais, financeiras, estratégicas e operacionais da outra, incluindo credenciais, listas, métricas e documentos, e não as usa fora deste Contrato."));
  corpo.push(item("O sigilo não alcança informação comprovadamente pública, já conhecida de forma legítima, recebida licitamente de terceiros ou exigida por lei ou autoridade."));
  corpo.push(item("Esta obrigação continua depois do fim do Contrato enquanto a informação for confidencial."));

  corpo.push(clausula("Propriedade intelectual"));
  corpo.push(item("Cada Parte continua titular de suas marcas, sistemas, bases, métodos, códigos, modelos, prompts, fluxos e conhecimentos anteriores ao Contrato."));
  corpo.push(item("A CONTRATANTE é titular dos seus dados, contas, listas, identidade visual e materiais, e pode usar as entregas feitas para ela (criativos, textos, painéis, configurações) depois do pagamento correspondente."));
  corpo.push(item("Componentes genéricos, bibliotecas, integrações, estruturas reutilizáveis e métodos da CONTRATADA continuam dela, com licença de uso à CONTRATANTE pelo tempo necessário para usar as entregas."));
  corpo.push(item("Software encomendado especificamente segue a Lei nº 9.609/1998 e o que as Partes acordarem por escrito. Ferramentas de terceiros seguem as licenças e termos de cada fornecedor."));

  corpo.push(clausula("Responsabilidade"));
  corpo.push(item("Cada Parte responde pelos danos diretos que comprovadamente causar por descumprimento deste Contrato ou da lei."));
  corpo.push(item("A CONTRATADA não responde por atrasos ou prejuízos causados por falta de acesso, demora de aprovação, dados incorretos, orçamento não liberado, falhas, bloqueios ou mudanças de plataformas e serviços de terceiros."));
  corpo.push(item("A responsabilidade da CONTRATADA fica limitada ao total pago pela CONTRATANTE nos 12 (doze) meses anteriores ao fato, salvo dolo, violação de confidencialidade ou de proteção de dados."));

  corpo.push(clausula("Independência e subcontratação"));
  corpo.push(item("Este Contrato não cria vínculo de emprego, sociedade, representação, mandato ou exclusividade entre as Partes."));
  corpo.push(item("A CONTRATADA pode usar profissionais e fornecedores especializados para tarefas específicas, mantendo a coordenação do serviço e os deveres de sigilo e proteção de dados."));

  corpo.push(clausula("Rescisão"));
  corpo.push(item("O Contrato pode ser rescindido por acordo, por aviso nos termos da cláusula de vigência ou por descumprimento relevante."));
  corpo.push(item("Em caso de descumprimento que possa ser corrigido, a Parte prejudicada notifica a outra, que tem 10 (dez) dias úteis para corrigir, salvo urgência, fraude, incidente grave de segurança ou violação de sigilo."));
  corpo.push(item("A rescisão não dispensa o pagamento dos serviços prestados, dos custos aprovados, do aviso prévio e, se for o caso, do saldo da permanência mínima."));
  corpo.push(item("Ao fim, as Partes cooperam por prazo razoável para encerrar campanhas e agentes, devolver acessos e entregar materiais e dados."));

  corpo.push(clausula("Disposições gerais"));
  corpo.push(item("Aprovações, mudanças de escopo e notificações valem por meio eletrônico que identifique autoria e conteúdo, como e-mail, ferramenta de gestão ou WhatsApp das equipes."));
  corpo.push(item("Mudanças de preço, escopo, volume ou responsabilidade exigem acordo escrito: aditivo, proposta complementar ou aceite eletrônico inequívoco."));
  corpo.push(item("A tolerância com um descumprimento não é renúncia nem novação. A invalidade de uma cláusula não afeta as demais."));
  corpo.push(item("Este Contrato e seus Anexos são o acordo integral sobre o objeto e prevalecem sobre propostas e conversas anteriores."));
  corpo.push(item("As Partes reconhecem a validade da assinatura eletrônica, inclusive nos termos da MP nº 2.200-2/2001, e o Contrato pode ser assinado em vias eletrônicas."));

  corpo.push(clausula("Foro"));
  corpo.push(item("Fica eleito o foro da Comarca de Belo Horizonte/MG, com renúncia a qualquer outro, por mais privilegiado que seja."));

  corpo.push(P(`E, por estarem de acordo, as Partes assinam este instrumento.`, { before: 240, after: 60, keepNext: true }));
  corpo.push(P(`${cidade}, ${data}.`, { color: C.cinza, after: 0, keepNext: true }));
  corpo.push(assinaturas([
    [ct.nome, `CNPJ ${ct.cnpj}`, "Representante: [[nome]]"], [CONTRATADA, `CNPJ ${CNPJ_SIN}`, v("repSinteticaAssina", "[[Gabriel Silva · Diretor Técnico]]")],
    ["Testemunha 1", "Nome: __________________________", "CPF: ___________________________"], ["Testemunha 2", "Nome: __________________________", "CPF: ___________________________"],
  ], { espaco: 640 }));

  // Anexo I
  corpo.push(new Paragraph({ children: [new PageBreak()] }));
  corpo.push(rotulo("Anexo I · parte integrante do contrato", { after: 60 }));
  corpo.push(titulo("Escopo técnico e condições comerciais", { size: 34, after: 120 }));
  corpo.push(secao("Objetivo", "secoes", 1));
  corpo.push(P(v("objetivo", "[[O que o projeto deve mudar na operação do cliente, em duas ou três linhas.]]"), { align: AlignmentType.JUSTIFIED }));
  corpo.push(secao("Frentes e entregas", "secoes", 1));
  const frentes = v("frentes", [{ nome: "[[Frente 1]]", itens: ["[[Entrega concreta, com volume ou limite.]]", "[[Entrega concreta.]]"] }, { nome: "[[Frente 2]]", itens: ["[[Entrega concreta.]]"] }]);
  frentes.forEach((f, i) => { corpo.push(sub(`${i + 1}. ${f.nome}`)); f.itens.forEach((t) => corpo.push(bullet(t))); });
  const crono = v("cronograma", [["[[Imersão e diagnóstico]]", "[[Dias 1 a 10]]", "[[Levantamento, acessos, prioridades]]"], ["[[Implantação]]", "[[Semanas 3 a 6]]", "[[Primeira entrega em uso]]"], ["[[Evolução]]", "[[Mês 3 em diante]]", "[[Ciclos mensais de melhoria]]"]]);
  if (crono) { corpo.push(secao("Cronograma", "secoes", 1)); corpo.push(cronograma(crono)); }
  corpo.push(secao("Condições comerciais", "secoes", 1));
  corpo.push(precos(v("precos", [
    ["Implantação", "Pagamento único, se houver.", "[[R$ 0.000,00]]"], ["Mensalidade", "Operação, manutenção, evolução e acompanhamento.", "[[R$ 0.000,00]]/mês"],
    ["Tokens de IA", "Estimativa mensal; varia com o uso.", "[[R$ 000,00]]/mês"], ["Terceiros", "APIs, WhatsApp, licenças, infraestrutura.", "Conforme uso"], ["Mídia paga", "Paga pela CONTRATANTE às plataformas.", "Não incluída"],
  ]), v("total", null)));
  corpo.push(secao("Exclusões e dependências", "secoes", 1));
  for (const t of v("fora", ["[[O que não está incluso neste contrato.]]", "Custos de terceiros não listados acima.", "Resultados financeiros e de mídia não são garantidos: dependem de mercado, oferta, orçamento, plataforma e do processo comercial da CONTRATANTE."])) corpo.push(bullet(t));
  corpo.push(secao("Responsáveis", "secoes", 1));
  corpo.push(quadro(v("responsaveis", [["Pela CONTRATANTE", "[[Nome · cargo · e-mail · WhatsApp]]"], ["Pela CONTRATADA", "[[Gabriel Silva · Diretor Técnico]] · [[e-mail]]"]]), 2700));

  const head = cabecalho(`Contrato · ${numero.replace(/\[\[|\]\]/g, "")}${x.rascunho ? " · rascunho" : ""}`);
  return documento([
    { properties: { ...pageProps({ top: 1134 }), titlePage: true }, headers: { default: head, first: new L.d.Header({ children: [new Paragraph({ children: [] })] }) },
      footers: { default: rodape({ rubrica: true }), first: new L.d.Footer({ children: [new Paragraph({ children: [] })] }) }, children: corpo },
  ], { title: x.docTitle || "Modelo — Contrato de prestação de serviços SINTETICA", subject: "Contrato de prestação de serviços", description: "Modelo de contrato de prestação de serviços da SINTETICA SOLUTIONS" });
}

module.exports = { proposta, contrato };
