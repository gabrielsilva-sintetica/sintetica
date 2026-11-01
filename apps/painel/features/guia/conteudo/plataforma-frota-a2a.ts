import type { TopicoDoGuia } from '../types';

export const PLAT_FROTA: TopicoDoGuia = {
  id: 'plat-frota',
  grupo: 'plataforma',
  titulo: 'A frota A2A',
  resumo: 'Os agentes que trabalham juntos: um chama o outro de forma estruturada, com contexto mínimo.',
  href: '/agentes',
  itens: [
    { titulo: 'A ideia', texto: 'Gastar token uma vez para absorver e raciocinar, e só gastar token de IDE na execução recortada. Orquestrar é barato; processar é caro (vai para o Colab ou a VPS).' },
    { titulo: 'Hierarquia', texto: 'Sol → Diretores → Gerentes, Indústrias e Workers; os Especialistas (como o Spider) ficam à parte, ligados ao sol. Cada camada tem nome e narrativa no Manual de Bordo.' },
    { titulo: 'Frota do Grok', texto: 'Quatro bots centrais (Grok Machine, Task Giver, VEGA Chat, VEGA Retro), os bots de tarefa que o Task Giver cria, e agentes por projeto. Cada um lê só os comandos dele e escreve no banco pela CLI a2a. A conta do Grok da Sintetica (grok-2/cursor-2) é a prioritária; a primeira é reserva.' },
    { titulo: 'Quem faz o quê', texto: 'Claude Code: arquitetura, API, merge. Antigravity: componentes de interface e integrações. Cursor Cloud: código básico repetível, e o repositório pelo Cloud Cursor. Grok Bot: opera terminais e executa comandos do painel. GPT: texto e análise. Colab: trabalho pesado, sempre pelas mãos do Grok.' },
    { titulo: 'Packet', texto: 'A unidade de troca: um pedido de trabalho com projeto, quem executa, branch, o que ler e tocar. read, touch, do_not_touch e acceptance são dados opcionais, nunca condição.' },
    { titulo: 'Nomes', texto: 'Todo chat, agente e tarefa tem nome e descrição que dizem o que fazem; trabalho novo é agente novo com nome novo.' },
  ],
  fonte: 'a2a/00_LEIA_PRIMEIRO.md, services/agente/instrucoes/FROTA_DO_GROK.md',
};
