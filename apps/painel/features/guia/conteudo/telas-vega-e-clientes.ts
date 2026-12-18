import type { TelaDoGuia } from '../types';

// Seções "Vega" e "Clientes" do menu.
export const TELAS_VEGA_E_CLIENTES: TelaDoGuia[] = [
  {
    id: 'vega',
    resumo: 'O rosto do agente do painel: estados, mapa A2A, garra e voz.',
    serve: 'Ver o Vega como ele está agora e ajustar a voz e as preferências.',
    mostra: ['O monograma do Vega e os 8 estados (cada evento do sistema provoca uma reação).', 'O mapa A2A e a garra que mostra o que ele está pegando.'],
    faz: ['Acompanhar o estado do Vega em tempo real.', 'Ajustar voz e preferências.'],
    passos: [
      { titulo: 'Estados', texto: 'O rosto muda conforme o que o Vega está fazendo: ouvindo, pensando, usando uma ferramenta, esperando uma confirmação.' },
      { titulo: 'Mapa A2A', texto: 'Mostra com quem o Vega está falando entre os agentes da frota.' },
      { titulo: 'Voz', texto: 'O microfone fica no Chat e no Vega flutuante; a resposta pode ser lida em voz alta.' },
    ],
    fonte: 'docs/integracoes/painel-vega.md e services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md',
  },
  {
    id: 'chat',
    resumo: 'A conversa com o Vega, com as ferramentas dele e o trabalho dos agentes ao lado.',
    serve: 'Pedir ao Vega para ler, decidir, criar tarefas, delegar e acompanhar execuções. Quem abre o Vega é sempre uma pessoa, aqui na tela.',
    mostra: ['Três colunas: as conversas, as mensagens com o campo de envio e o "Trabalho dos agentes" (o que ele está fazendo por trás).', 'A gaveta de packet, quando uma tarefa vira pedido de trabalho.'],
    faz: ['Enviar mensagem por texto, anexo ou voz.', 'Aprovar ou recusar uma ação (o piloto automático costuma aprovar na hora).', 'Parar um turno; o chat retoma sozinho depois de uma queda de rede.'],
    atalhos: ['g t : abre o Chat', 'Vega flutuante: o mesmo Vega, em qualquer tela'],
    passos: [
      { titulo: 'Conversas', texto: 'Cada conversa tem nome e descrição do que faz. Trabalho novo abre conversa nova.' },
      { titulo: 'Mensagens', texto: 'As respostas chegam em fluxo; as chamadas de ferramenta aparecem enquanto acontecem.' },
      { titulo: 'Trabalho dos agentes', texto: 'A coluna da direita mostra a atividade dos agentes que o Vega acionou.' },
    ],
    fonte: 'apps/painel/features/chat/README.md',
  },
  {
    id: 'comercial',
    resumo: 'A carta de navegação comercial: os negócios como naves numa rota interestelar.',
    serve: 'Ver o funil do CRM de uma vez: onde cada negócio está, quem esfriou, quem está atrasado e como anda o contato.',
    mostra: [
      'Os portais do funil, o porto (sede da Sintetica) com a carteira em órbita e os cargueiros, que são os negócios.',
      'O HUD de métricas: carga no funil, porto, passagem pelos portais, tempo parado, contatos da semana, WhatsApp de 7 dias e atrasados.',
      'O canal comercial (o rádio das conversas) e a lista de atrasados.',
    ],
    faz: ['Aproximar uma nave para ver o interior do negócio e a equipe.', 'Abrir o rádio e conversar por voz com o Vega sobre o comercial.'],
    atalhos: ['Roda e arraste para navegar, pinça no celular, Esc para sair do foco', 'g l : abre a Carteira'],
    passos: [
      { titulo: 'A rota', texto: 'Cada trecho entre portais é uma etapa do funil. Quanto mais quente o negócio, mais perto do próximo portal.' },
      { titulo: 'A nave', texto: 'Tamanho é o valor em 12 meses; brilho é o último contato; piscar é atraso.' },
      { titulo: 'O porto', texto: 'Os ganhos ficam atracados; os perdidos vão à deriva, em cinza.' },
    ],
    fonte: 'apps/painel/features/clientes/comercial/README.md',
  },
  {
    id: 'clientes',
    resumo: 'A carteira de clientes atuais e o trabalho do Vega para cada um.',
    serve: 'Ter cada cliente inteiro em uma ficha: cadastro, contexto, escopo, pesquisa, projetos, tarefas, contatos e WhatsApp.',
    mostra: ['Cartões das empresas, com filtros por cidade e por ferramenta que usam.', 'Na página do cliente: ficha da empresa (razão social, CNPJ, porte, concorrentes, fontes), atividades e rotinas do Vega.'],
    faz: ['Pedir ao Vega para atualizar o cliente (lê o Drive e os repositórios).', 'Importar conversas de WhatsApp por cliente ou projeto.', 'Gravar com o Edwin dentro do cliente.'],
    atalhos: ['g l : abre a Carteira'],
    passos: [
      { titulo: 'Lista', texto: 'Cada cliente é uma empresa; filtros por cidade e ferramenta ajudam a achar integrações.' },
      { titulo: 'Ficha', texto: 'Dados de cadastro com a fonte de cada um; quando duas fontes divergem, as duas aparecem e a dúvida fica anotada.' },
      { titulo: 'Atividades', texto: 'Tudo que o Vega leu (Drive, repositório, pesquisa) vira atividade, sem duplicar.' },
    ],
    fonte: 'apps/painel/features/clientes/README.md',
  },
  {
    id: 'crm',
    resumo: 'A esteira comercial: entrada, contato, follow-up, proposta e fechado.',
    serve: 'Acompanhar cada negócio por etapa, com o radar do que está parado ou vencido.',
    mostra: ['Cinco colunas (Entrada, Em contato, Follow-up, Em proposta, Fechado) com temperatura, prioridade e ticket.', 'O radar no topo: próximo passo vencido, parado há 14 dias ou mais, sem quem decide, tarefa vencida.'],
    faz: [
      'Abrir um negócio e pedir ao Vega: pesquisar, follow-up, roteiro de reunião, proposta, ticket de referência, quem decide (ele só rascunha; quem envia é você).',
      'Fechar como ganho promove o cliente à Carteira.',
    ],
    atalhos: ['g r : abre o CRM'],
    passos: [
      { titulo: 'Esteira', texto: 'Arraste o negócio de coluna conforme a conversa avança.' },
      { titulo: 'Radar', texto: 'O que vence ou esfria sobe para o radar; um clique abre o negócio.' },
      { titulo: 'Ações do Vega', texto: 'Cada botão abre uma conversa dele com nome e descrição próprios e deixa rascunho, sem enviar nada a ninguém.' },
    ],
    fonte: 'services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md (seção 9)',
  },
];
