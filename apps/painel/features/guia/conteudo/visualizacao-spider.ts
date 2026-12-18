import type { TopicoDoGuia } from '../types';

// Visualização criativa: como se lê.
export const VIZ_SPIDER: TopicoDoGuia = {
  id: 'viz-spider',
    grupo: 'visualizacoes',
    titulo: 'O mapa do Spider',
    resumo: 'A estrutura inteira (empresas, projetos, tarefas e agentes) como uma teia, com as aranhas trabalhando nela.',
    href: '/spider',
    itens: [
      { titulo: 'A teia', texto: 'Raios e anéis em vetor, nítidos em qualquer zoom. No fim da teia, no alto, está a estação do Spider; fios de cada empresa e da frota chegam nela.' },
      { titulo: 'Camadas de zoom', texto: 'De 0,025x a 14x: constelações, empresas, projetos, agentes, tarefas, títulos, núcleos de processo (arcos de eventos, execuções e mensagens, e um satélite por tarefa) e, por fim, o dossiê em texto.' },
      { titulo: 'Aranhas', texto: 'Uma aranha é um agente com atividade no dossiê de logs ou com tarefa em execução. Tamanho = atividade; vermelha = presa; amarela = há erro. Quando algo muda de verdade, a aranha dona vai até lá pelas estradas e solda; o corpo muda de cor no fim da obra.' },
      { titulo: 'Tripulação do Spider', texto: 'Cada caso aberto tem a sua aranha, presa à estação por um fio. Ela faz o gesto do caso (inspecionar, soldar, tecer, capturar) e volta quando ele fecha.' },
      { titulo: 'Estradas', texto: 'Caminho real agente → centro do projeto → tarefa. Sem tarefa, a aranha visita os vizinhos pelos fios da teia.' },
      { titulo: 'Rádio', texto: 'Cada fala de uma transmissão vira um pulso entre as aranhas que falam, com som e balão.' },
      { titulo: 'Foco', texto: 'O corpo mais perto do centro abre o painel e o rádio sem clique. O inspetor tem "Ver na galáxia" e "Falar com o Spider".' },
    ],
    passos: [
      { titulo: 'Ver tudo', texto: 'Aperte 0 para enquadrar tudo.' },
      { titulo: 'Seguir uma aranha', texto: 'Aproxime de uma aranha em movimento para ver o gesto e o rádio dela.' },
    ],
    fonte: 'apps/painel/features/spider/mapa/README.md',
};
