// Navegação do painel em seções (C2, 2026-10-28): cada seção agrupa as subpáginas de um assunto. Nenhuma URL antiga
// mudou. Fonte única para a barra lateral, a gaveta do celular, as abas da seção e a paleta de comandos.

export type NavSectionId = 'inicio' | 'vega' | 'clientes' | 'trabalho' | 'operacao';

export interface NavSection {
  id: NavSectionId;
  label: string;
  description: string;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  iconName: string;
  section: NavSectionId;
  badge?: string;
  ready: boolean;
  description: string;
}

export const NAV_SECTIONS: NavSection[] = [
  { id: 'inicio', label: 'Início', description: 'Visão geral do sistema' },
  { id: 'vega', label: 'Vega', description: 'O agente: conversa, rosto e estados' },
  { id: 'clientes', label: 'Clientes', description: 'Carteira de clientes e esteira do CRM' },
  { id: 'trabalho', label: 'Trabalho', description: 'Projetos, tarefas, execuções e continuidade' },
  { id: 'operacao', label: 'Operação', description: 'Agentes, Colab, conexões e custos' },
];

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'comando',
    label: 'Centro de comando',
    href: '/',
    iconName: 'layout-dashboard',
    section: 'inicio',
    ready: true,
    description: 'Visão geral do sistema e agentes',
  },
  {
    id: 'chat',
    label: 'Conversa',
    href: '/chat',
    iconName: 'message-square',
    section: 'vega',
    ready: true,
    description: 'Conversa com o Vega e orquestração',
  },
  {
    id: 'vega',
    label: 'Rosto e estados',
    href: '/vega',
    iconName: 'sparkles',
    section: 'vega',
    ready: true,
    description: 'O agente: estados, mapa A2A, garra e voz',
  },
  {
    id: 'clientes',
    label: 'Carteira',
    href: '/clientes',
    iconName: 'building',
    section: 'clientes',
    ready: true,
    description: 'Clientes atuais e o trabalho do Vega para cada um',
  },
  {
    id: 'crm',
    label: 'CRM',
    href: '/clientes/crm',
    iconName: 'funnel',
    section: 'clientes',
    ready: true,
    description: 'Esteira comercial: entrada, contato, follow-up, proposta e fechado',
  },
  {
    id: 'projetos',
    label: 'Projetos',
    href: '/projetos',
    iconName: 'folder-kanban',
    section: 'trabalho',
    ready: true,
    description: 'Projetos, demandas e progresso agregado',
  },
  {
    id: 'tarefas',
    label: 'Tarefas',
    href: '/tarefas',
    iconName: 'kanban',
    section: 'trabalho',
    ready: true,
    description: 'Kanban, lista e linha do tempo das tarefas',
  },
  {
    id: 'execucoes',
    label: 'Execuções',
    href: '/execucoes',
    iconName: 'activity',
    section: 'trabalho',
    ready: true,
    description: 'Fluxo em tempo real e auditoria',
  },
  {
    id: 'continuidade',
    label: 'Continuidade',
    href: '/continuidade',
    iconName: 'book-open',
    section: 'trabalho',
    ready: true,
    description: 'Documentos vivos de memória e retomada',
  },
  {
    id: 'agentes',
    label: 'Agentes e contas',
    href: '/agentes',
    iconName: 'bot',
    section: 'operacao',
    ready: true,
    description: 'Status, rodízio e batimento dos agentes',
  },
  {
    id: 'colab',
    label: 'Colab',
    href: '/colab',
    iconName: 'cpu',
    section: 'operacao',
    ready: true,
    description: 'Sessões GPU, jobs e consumo de CUs',
  },
  {
    id: 'conexoes',
    label: 'Conexões',
    href: '/conexoes',
    iconName: 'plug',
    section: 'operacao',
    ready: true,
    description: 'Saúde de APIs, CLIs e ferramentas',
  },
  {
    id: 'custos',
    label: 'Custos',
    href: '/custos',
    iconName: 'bar-chart-3',
    section: 'operacao',
    ready: true,
    description: 'Métricas por modelo, teto e economia',
  },
];

/** Item da rota atual: o de href mais específico que casa com o caminho (ex.: /clientes/iocus → Carteira). */
export function itemDaRota(path: string): NavItem | undefined {
  return NAV_ITEMS.filter((i) => path === i.href || (i.href !== '/' && path.startsWith(`${i.href}/`))).sort(
    (a, b) => b.href.length - a.href.length,
  )[0];
}

export function secaoDaRota(path: string): NavSection | undefined {
  const item = itemDaRota(path);
  return item ? NAV_SECTIONS.find((s) => s.id === item.section) : undefined;
}

export function itensDaSecao(id: NavSectionId): NavItem[] {
  return NAV_ITEMS.filter((i) => i.section === id);
}
