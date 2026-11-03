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
  /** Só aparece para o admin (o Gabriel). */
  somenteAdmin?: boolean;
  /** Só aparece para o admin e para quem tem acesso aos créditos da API (os sócios). */
  somenteCreditos?: boolean;
}

/** Quem está usando: decide o que o menu mostra. `foco: 'crm'` = o painel do comercial (Comercial, CRM, Carteira e Conversa). */
export interface PerfilDoMenu {
  admin: boolean;
  /** Tem acesso à tela Créditos da API (o admin sempre tem). */
  creditos?: boolean;
  foco?: string | null;
}

const ITENS_DO_FOCO: Record<string, string[]> = {
  crm: ['comercial', 'crm', 'clientes', 'chat', 'guia'],
};

/** Itens que o perfil vê. Sem perfil (carregando), o menu de quem não é admin, sem foco. */
export function itemVisivel(item: NavItem, perfil?: PerfilDoMenu | null): boolean {
  if (item.somenteAdmin && !perfil?.admin) return false;
  if (item.somenteCreditos && !(perfil?.admin || perfil?.creditos)) return false;
  const foco = perfil?.foco ? ITENS_DO_FOCO[perfil.foco] : undefined;
  return foco ? foco.includes(item.id) : true;
}

/** Tela inicial do perfil: a carta comercial para o comercial; a Galáxia da frota para os outros (o Centro de comando vem logo depois). */
export function inicioDoPerfil(perfil?: PerfilDoMenu | null): string {
  return perfil?.foco === 'crm' ? '/clientes/comercial' : '/';
}

export const NAV_SECTIONS: NavSection[] = [
  { id: 'inicio', label: 'Painel', description: 'A galáxia da frota, o centro de comando, o Edwin e o Spider' },
  { id: 'vega', label: 'Vega', description: 'O agente: conversa, rosto e estados' },
  { id: 'clientes', label: 'Clientes', description: 'Carta comercial, carteira de clientes e esteira do CRM' },
  { id: 'trabalho', label: 'Trabalho', description: 'Projetos, tarefas, execuções e continuidade' },
  { id: 'operacao', label: 'Operação', description: 'Agentes, Colab, conexões e custos' },
];

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'galaxia',
    label: 'Galáxia',
    href: '/',
    iconName: 'orbit',
    section: 'inicio',
    ready: true,
    description: 'A frota ao vivo como galáxia, com a velocidade de execução e de entrega',
  },
  {
    id: 'comando',
    label: 'Centro de comando',
    href: '/comando',
    iconName: 'layout-dashboard',
    section: 'inicio',
    ready: true,
    description: 'Visão geral do sistema e agentes',
  },
  {
    id: 'edwin',
    label: 'Edwin',
    href: '/edwin',
    iconName: 'audio-lines',
    section: 'inicio',
    ready: true,
    description: 'Gravador de bordo: gravações longas, texto e anexos viram tarefas, CRM, propostas e conversas do Vega',
  },
  {
    id: 'spider',
    label: 'Spider',
    href: '/spider',
    iconName: 'spider',
    section: 'inicio',
    ready: true,
    description: 'A teia dos agentes ao vivo: logs dos Diretores, casos, filas, fluxo em paralelo e as sondas da máquina',
  },
  {
    id: 'universo',
    label: 'Universo',
    href: '/universo',
    iconName: 'orbit',
    section: 'inicio',
    ready: true,
    description: 'Os ambientes criativos num só mundo: a galáxia da frota e o mapa do Spider ligados por portais reais',
  },
  {
    id: 'guia',
    label: 'Guia',
    href: '/guia',
    iconName: 'graduation-cap',
    section: 'inicio',
    ready: true,
    description: 'O painel explicado do começo ao fim: tour das telas, visualizações, plataforma e o que está em construção',
  },
  {
    id: 'vega',
    label: 'Vega',
    href: '/vega',
    iconName: 'sparkles',
    section: 'vega',
    ready: true,
    description: 'O agente: estados, mapa A2A, garra e voz',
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
    id: 'comercial',
    label: 'Comercial',
    href: '/clientes/comercial',
    iconName: 'compass',
    section: 'clientes',
    ready: true,
    description: 'Carta de navegação comercial: as naves dos negócios na rota do funil, o rádio das conversas e as métricas',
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
    description: 'Agentes por projeto e cartões: status, rodízio e batimento',
  },
  {
    id: 'vms',
    label: 'VMs',
    href: '/vms',
    iconName: 'cpu',
    section: 'operacao',
    ready: true,
    description: 'Máquinas do Colab, do Cursor Cloud e do Origin',
  },
  {
    id: 'workers',
    label: 'Workers',
    href: '/workers',
    iconName: 'app-window',
    section: 'operacao',
    ready: true,
    description: 'Chats abertos em guias de navegador pelos agentes',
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
  {
    id: 'creditos',
    label: 'Créditos da API',
    href: '/creditos',
    iconName: 'wallet',
    section: 'operacao',
    ready: true,
    description: 'Gasto da API do Claude, saldo estimado e recarga',
    somenteCreditos: true,
  },
  {
    id: 'contas',
    label: 'Contas',
    href: '/contas',
    iconName: 'key-round',
    section: 'operacao',
    ready: true,
    description: 'Todas as contas por tipo (APIs, Workers, VMs, assinaturas) e o assistente que adiciona uma conta pelo Atlas',
    somenteCreditos: true,
  },
  {
    id: 'vps',
    label: 'VPS',
    href: '/vps',
    iconName: 'cpu',
    section: 'operacao',
    ready: true,
    description: 'A fila de pedidos para o Claude Code da VPS: Edwin, Distilla e o Spider, com o uso da assinatura',
  },
  {
    id: 'auditoria',
    label: 'Auditoria',
    href: '/auditoria',
    iconName: 'shield',
    section: 'operacao',
    ready: true,
    description: 'Usuários ativos, o que cada um fez e o limite do Vega por usuário',
    somenteAdmin: true,
  },
  {
    id: 'notificacoes',
    label: 'Notificações',
    href: '/notificacoes',
    iconName: 'bell',
    section: 'operacao',
    ready: true,
    description: 'O que pede uma ação sua (urgente) e os avisos dos agentes',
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

export function itensDaSecao(id: NavSectionId, perfil?: PerfilDoMenu | null): NavItem[] {
  return NAV_ITEMS.filter((i) => i.section === id && itemVisivel(i, perfil));
}

/**
 * Número da tela no menu ("01", "02"…), na ordem de NAV_ITEMS. O rótulo "[NN / Tela]" de cada página sai daqui, então
 * entrar uma tela nova no menu renumera todas sem ninguém editar página por página.
 */
export function numeroDaTela(id: string): string {
  const i = NAV_ITEMS.findIndex((x) => x.id === id);
  return String(i < 0 ? 0 : i + 1).padStart(2, '0');
}

/** "06 / Projetos": o rótulo da tela no cabeçalho (nome opcional, quando a tela fala de si de outro jeito). */
export function rotuloDaTela(id: string, nome?: string): string {
  return `${numeroDaTela(id)} / ${nome ?? NAV_ITEMS.find((x) => x.id === id)?.label ?? id}`;
}
