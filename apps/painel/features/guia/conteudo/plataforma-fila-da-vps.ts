import type { TopicoDoGuia } from '../types';

export const PLAT_FILA_VPS: TopicoDoGuia = {
  id: 'plat-fila-vps',
  grupo: 'plataforma',
  titulo: 'A fila da VPS e as máquinas',
  resumo: 'Como o trabalho pesado sai do computador de quem usa e vai para as máquinas certas.',
  href: '/vps',
  itens: [
    { titulo: 'Regra geral', texto: 'Build, teste pesado, corte de imagem e geração de mídia não rodam no computador de quem trabalha: vão para a VPS ou para as VMs do Colab. Localmente só se edita, se usa o Git e se confere a tela.' },
    { titulo: 'A fila', texto: 'O pedido nasce no painel (tabela de pedidos da VPS, criado pela rota interna), com um tipo: codigo, plano, front ou leitura. O executor na VPS pega o pedido, roda no agente certo, em branch própria, e devolve o resultado.' },
    { titulo: 'Claude Code', texto: 'Roda os pedidos de código e de plano. É o agente que mais edita o repositório, sempre em branch própria.' },
    { titulo: 'Antigravity', texto: 'Recebe os pedidos de front-end (interfaces e componentes).' },
    { titulo: 'Oficina GPT', texto: 'Agente "gpt" da fila: produz imagens originais pelo ChatGPT, com até três abas em paralelo, e entrega as peças.' },
    { titulo: 'Colab', texto: 'GPU para o que é pesado, como os vídeos grátis com Wan 2.2. O painel nunca fala direto com o Colab: o Grok o opera e reporta os jobs.' },
    { titulo: 'Cursor Cloud', texto: 'Agentes de código em nuvem, com worktrees isoladas; devolvem commits ou pull requests. O repositório é lido pelo Cloud Cursor e pelo Origin.' },
    { titulo: 'Onde acompanhar', texto: 'A tela VPS mostra a fila e o uso da assinatura; VMs mostra as máquinas; Workers, as abas de IA abertas.' },
  ],
  fonte: 'docs/diario/execucoes/FILA-VPS--MD_EXECUCAO.md, GPT-oficina-vps--MD_EXECUCAO.md, docs/memorias/fila-vps-e-executor.md',
};
