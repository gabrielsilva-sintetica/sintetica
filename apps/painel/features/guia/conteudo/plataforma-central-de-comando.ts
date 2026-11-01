import type { TopicoDoGuia } from '../types';

export const PLAT_CENTRAL: TopicoDoGuia = {
  id: 'plat-central',
  grupo: 'plataforma',
  titulo: 'A Central de Comando',
  resumo: 'O resumo calculado no banco da operação: hierarquia, eficiência e o que roda sozinho.',
  href: '/comando',
  itens: [
    { titulo: 'De onde vêm os números', texto: 'De uma função do banco (central_resumo), lida a cada minuto e ao voltar o foco da janela. Quando não há dado, a tela mostra vazio; nunca inventa.' },
    { titulo: 'Rodando sozinho', texto: 'Tarefas recorrentes por código e pelo Grok Machine (amostras e a nota do dia), com quem executa, o intervalo, a última vez e o resultado. "Em dia" é ter rodado dentro de duas vezes o intervalo.' },
    { titulo: 'Eficiência', texto: 'O método é código antes de IA: o que um programa resolve não vai a um modelo. Cada rotina tem pré-checagem; a varredura de saúde roda sem IA.' },
  ],
  fonte: 'apps/painel/features/comando/README.md, docs/memorias/2026-10-30--claude-code--central-de-comando.md',
};
