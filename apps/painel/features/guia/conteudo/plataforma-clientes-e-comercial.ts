import type { TopicoDoGuia } from '../types';

export const PLAT_CLIENTES_CRM: TopicoDoGuia = {
  id: 'plat-clientes-crm',
  grupo: 'plataforma',
  titulo: 'Clientes e CRM',
  resumo: 'Carteira, esteira comercial e rotinas do Vega para cada empresa.',
  href: '/clientes',
  itens: [
    { titulo: 'Empresa', texto: 'Cada cliente é uma empresa. Ativo ou pausado é Carteira; prospect é CRM; ex-cliente fica à parte. Projetos ligados à empresa trazem as tarefas que o Vega executa para ela.' },
    { titulo: 'Cadastro', texto: 'Razão social, CNPJ (a Receita é consultada por código, via BrasilAPI), cidade, porte com fonte, concorrentes, ferramentas, fontes e data da última pesquisa. Dúvida entre fontes é anotada; quem decide é você.' },
    { titulo: 'CRM', texto: 'Etapas Entrada, Em contato, Follow-up, Em proposta e Fechado; temperatura, prioridade 1 a 5 e ticket. O ticket de referência é estimativa e fica separado do valor combinado.' },
    { titulo: 'Rotinas do Vega', texto: 'Diária de clientes (07:30), semanal do CRM (segunda, 08:00), follow-up (todo dia, 08:30) e notícias (sexta, 09:00). O Vega só rascunha: quem envia mensagem ou proposta é você.' },
    { titulo: 'Drive', texto: 'As pastas ficam em SINTETICA SOLUTIONS › Clientes e › CRM. O que se joga lá (atas, documentos) é fonte de contexto do Vega.' },
  ],
  fonte: 'services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md (seção 9)',
};

export const PLAT_WHATSAPP: TopicoDoGuia = {
  id: 'plat-whatsapp',
  grupo: 'plataforma',
  titulo: 'WhatsApp comercial',
  resumo: 'As conversas dos sócios viram dado do funil.',
  href: '/clientes/comercial',
  itens: [
    { titulo: 'Importação', texto: 'Conversas exportadas são importadas por cliente ou por projeto.' },
    { titulo: 'Ingestão ao vivo', texto: 'Pronta para Periskope e Zombee; entra no brilho das naves (último contato) e nas métricas de WhatsApp dos últimos 7 dias.' },
    { titulo: 'Voz', texto: 'O Vega fala do comercial por voz, a partir da carta.' },
  ],
  fonte: 'docs/memorias/2026-10-30--claude-code--whatsapp-comercial.md',
};

export const PLAT_PROPOSTAS: TopicoDoGuia = {
  id: 'plat-propostas',
  grupo: 'plataforma',
  titulo: 'Propostas e contratos',
  resumo: 'Do negócio à proposta, pela frota.',
  href: '/clientes/crm',
  itens: [
    { titulo: 'Método', texto: 'Há um método de propostas facilitadas e contratos, com modelos no Drive. Cada negócio do CRM tem uma área de proposta.' },
    { titulo: 'Quem gera', texto: 'A geração vai pela frota (comando a2a proposta), não pela conversa do Vega. O Vega rascunha; você envia.' },
    { titulo: 'Modelos', texto: 'Marca d\'água de quatro traços, fontes embutidas e versão em Google Doc.' },
  ],
  fonte: 'docs/memorias/2026-10-30--claude-code--propostas-e-contratos.md',
};
