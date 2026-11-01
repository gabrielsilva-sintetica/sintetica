import type { TopicoDoGuia } from '../types';

export const PLAT_VEGA: TopicoDoGuia = {
  id: 'plat-vega',
  grupo: 'plataforma',
  titulo: 'O Vega',
  resumo: 'O agente do painel: conversa, opera a estrutura e o próprio painel em nome do Gabriel.',
  href: '/chat',
  itens: [
    { titulo: 'Quem abre o Vega', texto: 'Só uma pessoa, na tela. Nenhum agente, rotina, Spider, Edwin ou bot abre conversa do Vega nem chama o agente de API: isso queima crédito e cria referência circular. O que é de agente vai pela fila da VPS ou por Workers do navegador.' },
    { titulo: 'O que ele faz', texto: 'Lê o repositório e o front-end, consulta e grava no banco, mexe no Drive, cria demandas, tarefas e packets, despacha trabalho a outros agentes, acompanha execuções, guarda a continuidade, controla custo e conexões e altera o código do painel.' },
    { titulo: 'Modelos', texto: 'Desde 01/11 o mínimo no Vega, no Edwin e nas leituras é o Haiku; o Distilla usa Sonnet alto; o Opus só entra por consulta explícita. O prompt fica abaixo de 100 mil tokens, com cache.' },
    { titulo: 'Como o trabalho anda', texto: 'Demanda → tarefa → packet (pedido de trabalho) → despacho vira comando → o executor (Grok, Cursor ou Colab) recebe, executa, confirma e grava evidência → aparece em Execuções, e a continuidade fica salva.' },
    { titulo: 'Para o Vega só decidir', texto: 'Redigir, montar, pesquisar, resumir, transcrever e gerar peça vão para a frota (Task Giver → Diretor → Workers gratuitos). A conversa do Vega custa caro e fica para decidir e delegar.' },
    { titulo: 'Voz e foco', texto: 'O microfone fica no Chat e no Vega flutuante; o Vega pode ser aberto já focado num agente, num cliente ou num negócio.' },
  ],
  fonte: 'services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md, CLAUDE.md (L6)',
};
