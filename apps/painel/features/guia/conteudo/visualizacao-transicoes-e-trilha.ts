import type { TopicoDoGuia } from '../types';

// Visualização criativa: como se lê.
export const VIZ_TRANSICOES_E_TRILHA: TopicoDoGuia = {
  id: 'viz-transicoes',
    grupo: 'visualizacoes',
    titulo: 'Transições, trilha e vozes de bordo',
    resumo: 'O que faz o painel parecer um jogo: viajar entre telas, música por área e uma voz de comandante.',
    itens: [
      { titulo: 'Transições', texto: 'Mudar entre ambientes toca uma dobra (hiperespaço) com som, leva o corpo do portal ao centro e troca a tela dentro de uma View Transition. Com movimento reduzido ativado no sistema, vira só um esmaecer curto.' },
      { titulo: 'Trilha por área', texto: 'Cada rota pertence a uma área e cada área tem famílias de estilo musical. O tocador troca com uma transição de 3,5 s quando a faixa atual não é da área nova e não repete a mesma faixa em menos de 4 horas. A pílula da trilha, na tela, é tingida pela área e o nome acende a cada faixa.' },
      { titulo: 'Vozes de bordo', texto: 'Ao chegar numa área há um som de chegada e uma voz de comandante; a música abaixa enquanto ele fala. No Universo, uma voz anuncia a travessia do portal.' },
      { titulo: 'Animações em tudo', texto: 'Um bloco de animações da biblioteca de interface dá movimento aos componentes; tudo respeita o movimento reduzido.' },
    ],
    fonte: 'docs/memorias/2026-10-31--claude-code--trilha-e-animacoes.md, TRN-transicoes-jogo--MD_EXECUCAO.md',
};
