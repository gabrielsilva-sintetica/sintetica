export interface NavItem {
  id: string;
  label: string;
  href: string;
  iconName: string;
  badge?: string;
  ready: boolean;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'comando',
    label: 'Centro de comando',
    href: '/',
    iconName: 'layout-dashboard',
    ready: true,
    description: 'Visão geral do sistema e agentes',
  },
  {
    id: 'chat',
    label: 'Chat',
    href: '/chat',
    iconName: 'message-square',
    ready: false,
    description: 'Conversa com agente e orquestração',
  },
  {
    id: 'projetos',
    label: 'Projetos e Tarefas',
    href: '/projetos',
    iconName: 'kanban',
    ready: false,
    description: 'Kanban, demandas e pacotes de tarefas',
  },
  {
    id: 'agentes',
    label: 'Agentes e Contas',
    href: '/agentes',
    iconName: 'bot',
    ready: false,
    description: 'Status, rodízio e batimento dos agentes',
  },
  {
    id: 'execucoes',
    label: 'Execuções e Eventos',
    href: '/execucoes',
    iconName: 'activity',
    ready: false,
    description: 'Fluxo em tempo real e auditoria',
  },
  {
    id: 'colab',
    label: 'Google Colab',
    href: '/colab',
    iconName: 'cpu',
    ready: false,
    description: 'Sessões GPU, jobs e consumo de CUs',
  },
  {
    id: 'continuidade',
    label: 'Continuidade',
    href: '/continuidade',
    iconName: 'book-open',
    ready: false,
    description: 'Documentos vivos de memória e retomada',
  },
  {
    id: 'conexoes',
    label: 'Conexões e MCPs',
    href: '/conexoes',
    iconName: 'plug',
    ready: false,
    description: 'Saúde de APIs, CLIs e ferramentas',
  },
  {
    id: 'custos',
    label: 'Custos e Uso',
    href: '/custos',
    iconName: 'bar-chart-3',
    ready: false,
    description: 'Métricas por modelo, teto e economia',
  },
];
