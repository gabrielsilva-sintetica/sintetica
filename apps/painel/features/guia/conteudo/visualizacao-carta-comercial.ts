import type { TopicoDoGuia } from '../types';

// Visualização criativa: como se lê.
export const VIZ_CARTA_COMERCIAL: TopicoDoGuia = {
  id: 'viz-comercial',
    grupo: 'visualizacoes',
    titulo: 'A carta comercial',
    resumo: 'O funil do CRM como mar de negociações: cada negócio é uma nave, com zoom que abre o interior dele.',
    href: '/clientes/comercial',
    itens: [
      { titulo: 'Rota e portais', texto: 'As etapas do funil são trechos entre portais. A passagem pelo portal é quantos chegaram à etapa dividido por quantos chegaram à anterior (no fechamento, só os ganhos).' },
      { titulo: 'Naves', texto: 'Tamanho = valor em 12 meses (mensal x 12), pela raiz até o maior; sem ticket, a menor. Brilho = último contato (ligação, reunião, e-mail, nota, proposta ou WhatsApp), de 1 hoje até 0,35 com 30 dias. Piscando = próximo passo ou tarefa comercial vencida.' },
      { titulo: 'Posição', texto: 'Negócio quente fica mais perto do próximo portal. Ganhos atracam no porto; perdidos vão à deriva, em cinza.' },
      { titulo: 'Níveis de zoom', texto: 'Ao aproximar uma nave aparece o interior do negócio, com módulos orbitais (proposta, contrato, contatos, reuniões…), e depois a equipe que trabalha nele (estação do Vega, Edwin, worker, astronauta).' },
      { titulo: 'HUD e rádio', texto: 'Métricas de jogo (carga no funil, porto, passagem, parado, contatos da semana, WhatsApp, atrasados) e o canal comercial com as interações recentes. Dá para conversar por voz com o Vega sobre o comercial.' },
    ],
    passos: [{ titulo: 'Procure o que pisca', texto: 'Uma nave piscando tem atraso: abra e veja o próximo passo.' }],
    fonte: 'apps/painel/features/clientes/comercial/README.md',
};
