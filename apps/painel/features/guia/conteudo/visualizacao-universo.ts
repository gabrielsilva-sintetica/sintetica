import type { TopicoDoGuia } from '../types';

// Visualização criativa: como se lê.
export const VIZ_UNIVERSO: TopicoDoGuia = {
  id: 'viz-universo',
    grupo: 'visualizacoes',
    titulo: 'O Universo e os portais',
    resumo: 'Os ambientes criativos num mundo contínuo: dar zoom num planeta leva ao projeto dele no mapa; afastar volta.',
    href: '/universo',
    itens: [
      { titulo: 'Ambiente', texto: 'Galáxia e mapa do Spider são ambientes, cada um com câmera própria. O Universo só fala com eles por um contrato comum.' },
      { titulo: 'Portal', texto: 'Liga dois corpos que representam o mesmo dado (um projeto, um agente). Só existe onde o dado existe nos dois lados; não há portal fantasma.' },
      { titulo: 'Entrar', texto: 'Quando o portal passa de 36% do menor lado da tela e está perto do centro, a câmera atravessa em cerca de 1,1 s: o que sai cresce e esmaece, o destino nasce do centro.' },
      { titulo: 'Sair', texto: 'Afastando além do quadro que mostra tudo, a câmera volta ao ambiente de origem, com o corpo de origem no centro.' },
      { titulo: 'Bússola', texto: 'Um disco na borda esquerda com um botão por ambiente. Alt+1, Alt+2 e Alt+3 viajam direto; Alt+H abre e recolhe.' },
      { titulo: 'Endereço', texto: '?ambiente= e ?foco= na URL abrem já no lugar; a URL se atualiza ao fim de cada viagem.' },
    ],
    passos: [
      { titulo: 'Experimente', texto: 'Em /universo, aproxime um planeta que tenha projeto no mapa e veja a travessia.' },
    ],
    fonte: 'docs/integracoes/universo.md',
};
