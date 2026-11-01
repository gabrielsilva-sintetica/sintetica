import type { TopicoDoGuia } from '../types';

// Visualização criativa: como se lê.
export const VIZ_GALAXIA: TopicoDoGuia = {
  ] = [
  {
    id: 'viz-galaxia',
    grupo: 'visualizacoes',
    titulo: 'A Galáxia da frota',
    resumo: 'A estrutura multiagente desenhada como galáxia. Cada corpo é um dado real; nada é decoração.',
    href: '/',
    itens: [
      { titulo: 'Sol e estações', texto: 'O sol é o centro da operação. Os bots centrais e as duas estações do Vega ficam nos maiores vãos; as naves só aparecem onde há tráfego e seguem o sentido dos dados (pedido indo, resultado voltando).' },
      { titulo: 'Planetas', texto: 'Um planeta por projeto. A posição tem um porquê tirado de dado (o cartão "Por que aqui" diz qual). Cinco projetos têm superfície própria: K2CON, IOCUS, Áurea Custódia, FENSOR e Via Permuta.' },
      { titulo: 'Luas e agentes', texto: 'Os agentes orbitam o planeta do projeto em que trabalham. Passe o mouse (ou toque) para o cartão: o que é, de quem é, o que está fazendo agora e o que fez por último.' },
      { titulo: 'Naves', texto: 'Tráfego real entre dois corpos. Clique numa nave para abrir a conversa da rota no rádio.' },
      { titulo: 'Cinturão', texto: 'O cinturão de asteroides reúne corpos menores; planetas ainda sem agente ficam na fila do Task Giver conforme as tarefas em aberto (critério em POSICOES.md).' },
      { titulo: 'Seções por projeto', texto: 'Aproximando, o planeta mostra as seções reais do projeto, tiradas dos repositórios (por exemplo, Admin, App e Site do IOCUS). Clicar numa seção abre o painel do projeto sem perder o zoom. Quem está agindo ali aparece trabalhando e vai embora quando acaba; commits das últimas 48 h viram rastro.' },
      { titulo: 'Aranhas', texto: 'Uma aranha do Spider por caso aberto, ligada à estação dela por um fio de teia; o fio recolhe quando o caso fecha. É a mesma aranha do mapa do Spider.' },
      { titulo: 'Níveis de zoom', texto: 'A câmera vai de 0,5x a 400x. O motor de níveis de detalhe troca a imagem de cada corpo por uma pirâmide de ladrilhos conforme a aproximação, para não perder definição. Com o planeta ocupando a tela, a superfície dele aparece; no zoom máximo, um close-up em ladrilho.' },
      { titulo: 'Rádio', texto: 'Do zoom 3x em diante, o corpo sob o mouse (ou escolhido, no toque) toca o boletim e mostra cada fala num balão sobre quem fala.' },
      { titulo: 'Controles', texto: 'Grupos retráteis que lembram o estado: Navegação, Buscar, Camadas, Minimapa e "Como ler a galáxia". Os nomes ficam desligados e aparecem por proximidade.' },
    ],
    passos: [
      { titulo: 'Afaste', texto: 'Aperte 0 para a visão inicial e veja a estrutura toda.' },
      { titulo: 'Escolha um planeta', texto: 'Use a busca ou o ?foco=<projeto> na URL para ir direto a ele.' },
      { titulo: 'Aproxime até a seção', texto: 'Use + ou a roda do mouse; ao chegar, o "Ir até aqui" das seções leva ao ponto.' },
    ],
    fonte: 'apps/painel/features/agentes/frota/README.md, docs/integracoes/niveis-de-detalhe.md, GVI-galaxia-viva--MD_EXECUCAO.md',
};
