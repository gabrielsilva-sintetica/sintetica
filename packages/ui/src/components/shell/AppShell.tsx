'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../../lib/cn';
import { NAV_SECTIONS, inicioDoPerfil, itemDaRota, itensDaSecao, secaoDaRota, type PerfilDoMenu } from '../../lib/nav';
import { SectionTabs } from './SectionTabs';
import { Badge } from '../primitives/Badge';
import { StatusDot, Pulse } from '../primitives/StatusDot';
import { CommandPalette } from './CommandPalette';
import { Sheet } from '../primitives/Sheet';
import { UserMenu } from './UserMenu';
import {
  AudioLines,
  GraduationCap,
  LayoutDashboard,
  Orbit,
  Compass,
  MessageSquare,
  Kanban,
  Bot,
  Activity,
  Cpu,
  BookOpen,
  Plug,
  BarChart3,
  Wallet,
  Menu,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Radio,
  Search,
  Sparkles,
  HelpCircle,
  Building2,
  Filter,
  ShieldCheck,
  FolderKanban,
  AppWindow,
} from 'lucide-react';

export interface AppShellProps {
  children: React.ReactNode;
  userEmail?: string;
  /** Foto do usuário (URL ou data URL); sem ela, o rodapé fica como antes. */
  userAvatar?: string;
  currentPath?: string;
  onLogout?: () => void;
  systemStatus?: 'ok' | 'danger' | 'accent';
  sseStatus?: 'connected' | 'reconnecting' | 'disconnected' | 'idle';
  breadcrumbs?: Array<{ label: string; href?: string }>;
  sidebarCollapsed?: boolean;
  onSidebarCollapse?: (collapsed: boolean) => void;
  /** Conteúdo extra no lado direito do cabeçalho, antes da busca (ex.: o avatar e a fala do Vega). */
  cabecalhoExtra?: React.ReactNode;
  /** Rosto do painel na barra lateral (o monograma vivo do Vega). Sem ele, fica o ponto de luz. */
  marca?: React.ReactNode;
  /** Ícone do Vega na barra inferior do celular (o destino do meio). Sem ele, o ícone de brilho. */
  iconeDoVega?: React.ReactNode;
  /** Quem está usando: o menu mostra só o que o perfil vê (Auditoria só ao admin; o comercial vê o CRM). */
  perfil?: PerfilDoMenu | null;
}

/** O ícone do Spider (aranha de seis pernas grossas, legível em 16 a 24 px), no mesmo traço dos ícones do lucide. */
const IconeSpider: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }> = ({ size = 18, className, style }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 9.5 6.2 6.2 3 9.4M12 11.2l-6.8 1.2L2.8 16M12 12.8l-5.6 4.8L5 21M12 9.5l5.8-3.3L21 9.4M12 11.2l6.8 1.2 2.4 3.6M12 12.8l5.6 4.8L19 21" />
    <path d="M12 7.2l2.4 1.4v2.6L12 12.6l-2.4-1.4V8.6zM12 12.4l2.6 1.6-.5 3.6-2.1 1.8-2.1-1.8-.5-3.6z" fill="currentColor" fillOpacity="0.35" />
  </svg>
);

const ICONS_MAP: Record<string, React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>> = {
  'layout-dashboard': LayoutDashboard,
  orbit: Orbit,
  compass: Compass,
  'message-square': MessageSquare,
  kanban: Kanban,
  bot: Bot,
  activity: Activity,
  cpu: Cpu,
  'book-open': BookOpen,
  plug: Plug,
  'bar-chart-3': BarChart3,
  wallet: Wallet,
  sparkles: Sparkles,
  building: Building2,
  funnel: Filter,
  shield: ShieldCheck,
  'folder-kanban': FolderKanban,
  'app-window': AppWindow,
  'audio-lines': AudioLines,
  'graduation-cap': GraduationCap,
  spider: IconeSpider,
};

export const AppShell: React.FC<AppShellProps> = ({
  children,
  userEmail = 'gabriel@sintetica.ai',
  userAvatar,
  currentPath = '/',
  onLogout,
  systemStatus = 'ok',
  sseStatus = 'connected',
  breadcrumbs,
  sidebarCollapsed: propSidebarCollapsed,
  onSidebarCollapse,
  cabecalhoExtra,
  marca,
  iconeDoVega,
  perfil,
}) => {
  // Sem `breadcrumbs`, o nome da tela vem do item de navegação da rota atual (a mais específica).
  const itemAtual = itemDaRota(currentPath);
  const secaoAtual = secaoDaRota(currentPath);
  const segmento = currentPath.split('/').filter(Boolean)[0];
  const nomeDaTela =
    breadcrumbs?.[0]?.label ||
    itemAtual?.label ||
    (segmento ? segmento.charAt(0).toUpperCase() + segmento.slice(1) : 'Galáxia');
  // Desktop sidebar collapsed state com persistência
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof propSidebarCollapsed === 'boolean') return propSidebarCollapsed;
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('sintetica_sidebar_collapsed');
        return saved === 'true';
      }
    } catch {}
    return false;
  });

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const commandButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mainContentRef = useRef<HTMLElement>(null);
  const chordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [pendingChord, setPendingChord] = useState<string | null>(null);

  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    onSidebarCollapse?.(next);
    try {
      localStorage.setItem('sintetica_sidebar_collapsed', String(next));
    } catch {}
  };

  // Suporte a atalhos: ⌘K, ? para paleta e acordes g + letra para navegação
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignora se estiver digitando em campo de texto
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || (e.target as HTMLElement)?.isContentEditable;

      // ⌘K ou Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
        return;
      }

      if (isInput) return;

      // ? abre paleta / guia de atalhos
      if (e.key === '?') {
        e.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }

      // Acordes 'g' + letra
      if (e.key === 'g' && !pendingChord) {
        setPendingChord('g');
        if (chordTimerRef.current) clearTimeout(chordTimerRef.current);
        chordTimerRef.current = setTimeout(() => {
          setPendingChord(null);
        }, 1000);
        return;
      }

      if (pendingChord === 'g') {
        const destMap: Record<string, string> = {
          i: '/',
          c: '/comando',
          t: '/chat',
          p: '/projetos',
          a: '/agentes',
          e: '/execucoes',
          o: '/vms',
          w: '/workers',
          m: '/continuidade',
          x: '/conexoes',
          u: '/custos',
          v: '/vega',
          l: '/clientes',
          r: '/clientes/crm',
          f: '/tarefas',
          h: '/guia',
          k: '/_kit',
        };
        const dest = destMap[e.key.toLowerCase()];
        setPendingChord(null);
        if (chordTimerRef.current) clearTimeout(chordTimerRef.current);
        if (dest) {
          e.preventDefault();
          window.location.href = dest;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (chordTimerRef.current) clearTimeout(chordTimerRef.current);
    };
  }, [pendingChord]);

  // Inert e trap para o fundo quando o mobile drawer / Sheet está aberto
  useEffect(() => {
    const mainEl = mainContentRef.current;
    if (!mainEl) return;
    if (mobileDrawerOpen) {
      mainEl.setAttribute('inert', '');
    } else {
      mainEl.removeAttribute('inert');
    }
  }, [mobileDrawerOpen]);

  // 4 destinos principais da barra inferior mobile + "Mais"
  // O comercial (foco CRM) tem o CRM, a Carteira e a Conversa na barra.
  const mobileBottomItems =
    perfil?.foco === 'crm'
      ? [
          { id: 'crm', label: 'CRM', href: '/clientes/crm', icon: Filter },
          { id: 'clientes', label: 'Carteira', href: '/clientes', icon: Building2 },
          { id: 'chat', label: 'Chat', href: '/chat', icon: MessageSquare },
        ]
      : [
          { id: 'galaxia', label: 'Galáxia', href: '/', icon: Orbit },
          { id: 'chat', label: 'Chat', href: '/chat', icon: MessageSquare },
          { id: 'vega', label: 'Vega', href: '/vega', icon: Sparkles },
          { id: 'tarefas', label: 'Tarefas', href: '/tarefas', icon: Kanban },
        ];

  return (
    <div
      style={{
        display: 'flex',
        // Moldura de altura fixa: só o conteúdo rola, o topo e a barra lateral nunca saem da tela.
        height: '100dvh',
        background: 'var(--bg-main)',
        position: 'relative',
        overflowX: 'clip',
      }}
    >
      {/* 1. Link para pular para o conteúdo principal (Acessibilidade Teclado) */}
      <a href="#conteudo-principal" className="s-skip-link">
        Pular para o conteúdo principal
      </a>

      {/* 2. Feedback de acorde de teclado ativo */}
      {pendingChord ? (
        <div
          style={{
            position: 'fixed',
            bottom: 'var(--pad-xl)',
            right: 'var(--pad-xl)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-accent)',
            boxShadow: '0 0 20px var(--accent-a40)',
            padding: '6px 14px',
            borderRadius: 'var(--radius-md)',
            zIndex: 999999,
            fontSize: 'var(--step--1)',
            fontFamily: 'var(--font-mono)',
            color: 'var(--accent-hi)',
          }}
          aria-live="polite"
        >
          Pressione destino: [c]omando, [t] conversa, c[l]ientes, c[r]m, tare[f]as, [p]rojetos, [e]xecuções...
        </div>
      ) : null}

      {/* 3. Sidebar Desktop & Tablet (Recolhível com Persistência) */}
      <aside
        className={cn(
          's-sidebar-shell',
          sidebarCollapsed ? 's-sidebar-shell--collapsed' : 's-sidebar-shell--expanded'
        )}
        style={{
          width: sidebarCollapsed ? '72px' : '260px',
          background:
            'radial-gradient(120% 40% at 0% 0%, rgba(168, 85, 247, 0.14) 0%, transparent 60%), linear-gradient(180deg, #0b0a10 0%, var(--bg-surface) 40%, #060608 100%)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 40,
          transition: 'width var(--dur-fast) var(--easing-fluid)',
          flexShrink: 0,
        }}
        aria-label="Barra lateral de navegação"
      >
        {/* Cabeçalho da Sidebar */}
        <div
          style={{
            height: '64px',
            padding: sidebarCollapsed ? '0 var(--pad-xs)' : '0 var(--pad-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <a
            href={inicioDoPerfil(perfil)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              minHeight: '44px',
            }}
            aria-label="Sintetica A2A: início (Galáxia)"
          >
            {marca ? (
              <span className="s-sidebar-marca" aria-hidden="true">
                {marca}
              </span>
            ) : (
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  background: 'var(--accent-glow)',
                  boxShadow: '0 0 14px var(--accent-glow)',
                  flexShrink: 0,
                }}
                aria-hidden="true"
              />
            )}
            {!sidebarCollapsed && (
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 'var(--step-0)',
                  letterSpacing: '0.08em',
                  color: '#fff',
                }}
              >
                SINTETICA
              </span>
            )}
          </a>

          {!sidebarCollapsed && (
            <span
              style={{
                fontSize: '10px',
                fontFamily: 'var(--font-mono)',
                padding: '2px 6px',
                borderRadius: '4px',
                background: 'var(--accent-a20)',
                color: 'var(--accent-hi)',
                border: '1px solid var(--border-accent)',
              }}
            >
              A2A
            </span>
          )}
        </div>

        {/* Lista de Rotas Principais */}
        <nav
          style={{
            flex: 1,
            padding: 'var(--pad-sm) var(--pad-xs)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
          aria-label="Menu principal"
        >
          {NAV_SECTIONS.filter((x) => itensDaSecao(x.id, perfil).length > 0).map((secao, indiceDaSecao) => (
            <div
              key={secao.id}
              role="group"
              aria-labelledby={`secao-${secao.id}`}
              style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
            >
              {sidebarCollapsed ? (
                <>
                  <span id={`secao-${secao.id}`} className="sr-only">
                    {secao.label}
                  </span>
                  {indiceDaSecao > 0 ? (
                    <div aria-hidden="true" style={{ height: '1px', background: 'var(--border-color)', margin: '6px 14px' }} />
                  ) : null}
                </>
              ) : (
                <span
                  id={`secao-${secao.id}`}
                  title={secao.description}
                  style={{
                    padding: indiceDaSecao > 0 ? '14px 12px 4px' : '2px 12px 4px',
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: secaoAtual?.id === secao.id ? 'var(--accent-hi)' : 'var(--text-faint)',
                  }}
                >
                  {secao.label}
                </span>
              )}
          {itensDaSecao(secao.id, perfil).map((item) => {
            const isActive = itemAtual?.id === item.id;
            const IconComp = ICONS_MAP[item.iconName] || LayoutDashboard;

            return (
              <div key={item.id} style={{ position: 'relative' }}>
                {item.ready ? (
                  <a
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className="s-nav-item"
                    data-vega={item.id === 'vega' ? '' : undefined}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: sidebarCollapsed ? 'center' : 'space-between',
                      padding: sidebarCollapsed ? '10px 0' : '10px 12px',
                      minHeight: '44px',
                      borderRadius: 'var(--radius-md)',
                      color: isActive ? '#ffffff' : 'var(--text-soft)',
                    }}
                    title={sidebarCollapsed ? `${item.label} (${item.description})` : undefined}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <IconComp size={18} style={{ color: isActive ? 'var(--accent-hi)' : 'var(--text-soft)' }} />
                      {!sidebarCollapsed && <span data-viagem-compartilha="titulo" style={{ fontWeight: isActive ? 600 : 400 }}>{item.label}</span>}
                    </div>
                    {!sidebarCollapsed && item.id === 'vega' ? <span className="s-nav-selo">agente</span> : null}
                  </a>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: sidebarCollapsed ? 'center' : 'space-between',
                      padding: sidebarCollapsed ? '10px 0' : '10px 12px',
                      minHeight: '44px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: 'var(--step--1)',
                      color: 'var(--text-muted)',
                      cursor: 'not-allowed',
                      userSelect: 'none',
                    }}
                    title={`${item.label} — Módulo em construção pela Onda B`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <IconComp size={18} style={{ color: 'var(--text-faint)' }} />
                      {!sidebarCollapsed && <span>{item.label}</span>}
                    </div>
                    {!sidebarCollapsed && (
                      <Badge variant="neutral" style={{ fontSize: '9px', padding: '1px 5px' }}>
                        Onda B
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            );
          })}
            </div>
          ))}
        </nav>

        {/* Botão de Recolher/Expandir Sidebar no Desktop */}
        <div
          style={{
            padding: 'var(--pad-xs)',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-end',
          }}
          className="s-sidebar-collapse-bar"
        >
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-soft)',
            }}
          >
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Rodapé da Sidebar (Operador e Sair) */}
        <div
          style={{
            padding: sidebarCollapsed ? 'var(--pad-sm) 0' : 'var(--pad-sm) var(--pad-md)',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'space-between',
          }}
        >
          {userAvatar ? (
            <img
              src={userAvatar}
              alt=""
              width={sidebarCollapsed ? 28 : 34}
              height={sidebarCollapsed ? 28 : 34}
              style={{
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
                border: '1px solid var(--border-color)',
                marginRight: sidebarCollapsed ? 0 : 'var(--pad-sm)',
              }}
            />
          ) : null}
          {!sidebarCollapsed ? (
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
              <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-soft)', fontWeight: 500 }}>
                Operador
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-muted)',
                  maxWidth: '130px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {userEmail}
              </span>
            </div>
          ) : null}

          {onLogout ? (
            <button
              onClick={onLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '44px',
                minHeight: '44px',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--danger)',
                border: '1px solid rgba(248, 113, 113, 0.2)',
                background: 'rgba(248, 113, 113, 0.05)',
              }}
              title="Encerrar sessão"
              aria-label="Encerrar sessão"
            >
              <LogOut size={16} />
            </button>
          ) : null}
        </div>
      </aside>

      {/* 4. Coluna Principal do App */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          paddingBottom: 'calc(56px + var(--safe-bottom))',
        }}
        className="s-main-content-column"
      >
        {/* Topbar Compacta com Migalhas, Busca e Status SSE */}
        <header
          className="s-topbar"
          style={{
            height: '64px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 clamp(var(--pad-sm), 3vw, var(--pad-md))',
            position: 'sticky',
            top: 0,
            zIndex: 30,
            width: '100%',
          }}
          role="banner"
        >
          {/* Lado Esquerdo: Migalhas e Botão Mobile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)' }}>
            <button
              ref={mobileMenuButtonRef}
              type="button"
              className="s-mobile-menu-trigger"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Abrir menu de navegação e opções"
              style={{
                display: 'none',
                minWidth: '44px',
                minHeight: '44px',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-primary)',
              }}
            >
              <Menu size={22} />
            </button>

            <nav aria-label="Migalhas de pão" style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
              <a
                href={inicioDoPerfil(perfil)}
                style={{
                  fontSize: 'var(--step--1)',
                  color: 'var(--text-soft)',
                  minHeight: '44px',
                  minWidth: '44px',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                Painel
              </a>
              <span style={{ color: 'var(--border-strong)' }}>/</span>
              {secaoAtual && secaoAtual.id !== 'inicio' && secaoAtual.label !== nomeDaTela ? (
                <>
                  <a
                    href={itensDaSecao(secaoAtual.id, perfil)[0]?.href ?? '/'}
                    className="s-search-label"
                    style={{
                      fontSize: 'var(--step--1)',
                      color: 'var(--text-soft)',
                      minHeight: '44px',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {secaoAtual.label}
                  </a>
                  <span className="s-search-label" style={{ color: 'var(--border-strong)' }}>
                    /
                  </span>
                </>
              ) : null}
              <span data-viagem-destino="titulo" style={{ fontSize: 'var(--step--1)', color: 'var(--text-primary)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
                {nomeDaTela}
              </span>
            </nav>
          </div>

          {/* Lado Direito: extra (Vega), Paleta de Comandos e Indicador SSE */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)' }}>
            {cabecalhoExtra}
            {onLogout ? <UserMenu nome={userEmail} avatar={userAvatar} onLogout={onLogout} /> : null}
            <button
              ref={commandButtonRef}
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                minHeight: '44px',
                padding: '0 12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-soft)',
                fontSize: 'var(--step--1)',
              }}
              aria-label="Abrir paleta de comandos (Ctrl/⌘+K)"
            >
              <Search size={15} style={{ color: 'var(--accent-hi)' }} />
              <span className="s-search-label">Buscar...</span>
              <kbd
                style={{
                  padding: '2px 6px',
                  background: 'var(--bg-raised)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-muted)',
                }}
              >
                ⌘K
              </kbd>
            </button>

            {/* Indicador de Status SSE em Tempo Real */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                minHeight: '44px',
                borderRadius: '9999px',
                background: sseStatus === 'connected' ? 'var(--ok-a15)' :
                  sseStatus === 'reconnecting' ? 'var(--warm-a15)' : 'var(--danger-a15)',
                border: `1px solid ${
                  sseStatus === 'connected' ? 'rgba(52, 211, 153, 0.3)' :
                  sseStatus === 'reconnecting' ? 'rgba(201, 163, 138, 0.3)' : 'rgba(248, 113, 113, 0.3)'
                }`,
                fontSize: 'var(--step--2)',
                fontFamily: 'var(--font-mono)',
                color: sseStatus === 'connected' ? 'var(--ok)' :
                  sseStatus === 'reconnecting' ? 'var(--warm)' : 'var(--danger)',
              }}
              title={
                sseStatus === 'connected' ? 'Conexão SSE ao vivo ativa com agentes' :
                sseStatus === 'reconnecting' ? 'Tentando restabelecer fluxo SSE...' : 'Conexão SSE offline'
              }
              role="status"
              aria-live="polite"
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: sseStatus === 'connected' ? 'var(--ok)' :
                    sseStatus === 'reconnecting' ? 'var(--warm)' : 'var(--danger)',
                  boxShadow: sseStatus === 'connected' ? '0 0 8px var(--ok)' : undefined,
                }}
              />
              <span className="s-sse-status-label">
                {sseStatus === 'connected' ? 'Ao vivo' :
                 sseStatus === 'reconnecting' ? 'Reconectando' : 'Sem conexão'}
              </span>
            </div>
          </div>
        </header>

        {/* Corpo da Página */}
        <main
          ref={mainContentRef}
          id="conteudo-principal"
          tabIndex={-1}
          className="s-conteudo"
          style={{
            flex: 1,
            padding: 'clamp(var(--pad-sm), 3vw, var(--pad-lg))',
            overflowY: 'auto',
            minWidth: 0,
            minHeight: 0,
            outline: 'none',
          }}
        >
          {secaoAtual && itensDaSecao(secaoAtual.id, perfil).length > 1 ? (
            <SectionTabs secao={secaoAtual} itens={itensDaSecao(secaoAtual.id, perfil)} ativo={itemAtual?.id} />
          ) : null}
          {children}
        </main>
      </div>

      {/* 5. Barra Inferior Mobile (4 Destinos + "Mais") */}
      <nav
        className="s-mobile-bottom-nav"
        style={{
          display: 'none',
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: 'calc(56px + var(--safe-bottom))',
          paddingBottom: 'var(--safe-bottom)',
          background: 'var(--bg-surface)',
          borderTop: '1px solid var(--border-color)',
          zIndex: 40,
          alignItems: 'center',
          justifyContent: 'space-around',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
        aria-label="Navegação móvel inferior"
      >
        {mobileBottomItems.map((item) => {
          const isActive = item.href === '/' ? currentPath === '/' : currentPath === item.href || currentPath.startsWith(`${item.href}/`);
          const IconComp = item.icon;
          const ehVega = item.id === 'vega';
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={ehVega ? 's-barra-vega' : undefined}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                minWidth: '56px',
                minHeight: '44px',
                color: isActive ? 'var(--accent-hi)' : 'var(--text-muted)',
                fontSize: '10px',
                fontWeight: isActive ? 600 : 400,
                textDecoration: 'none',
              }}
            >
              {ehVega && iconeDoVega ? (
                <span className="s-barra-vega__icone" aria-hidden="true">
                  {iconeDoVega}
                </span>
              ) : (
                <IconComp size={20} />
              )}
              <span>{item.label}</span>
            </a>
          );
        })}

        {/* 5º Botão: "Mais" abre a gaveta completa */}
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '3px',
            minWidth: '56px',
            minHeight: '44px',
            color: 'var(--text-muted)',
            fontSize: '10px',
          }}
          aria-label="Abrir menu com todas as opções e configurações"
        >
          <Menu size={20} />
          <span>Mais</span>
        </button>
      </nav>

      {/* 6. Gaveta Mobile "Mais" (Sheet com Foco Preso e Inert) */}
      <Sheet
        open={mobileDrawerOpen}
        onOpenChange={setMobileDrawerOpen}
        title="Navegação e Opções"
        side="left"
      >
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 'var(--pad-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {NAV_SECTIONS.filter((x) => itensDaSecao(x.id, perfil).length > 0).map((secao) => (
              <div
                key={secao.id}
                role="group"
                aria-labelledby={`secao-movel-${secao.id}`}
                style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
              >
                <span
                  id={`secao-movel-${secao.id}`}
                  style={{
                    padding: '12px 12px 2px',
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: secaoAtual?.id === secao.id ? 'var(--accent-hi)' : 'var(--text-faint)',
                  }}
                >
                  {secao.label}
                </span>
            {itensDaSecao(secao.id, perfil).map((item) => {
              const isActive = itemAtual?.id === item.id;
              const IconComp = ICONS_MAP[item.iconName] || LayoutDashboard;

              return (
                <a
                  key={item.id}
                  href={item.ready ? item.href : '#'}
                  onClick={() => {
                    if (item.ready) setMobileDrawerOpen(false);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    minHeight: '44px',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    color: item.ready ? (isActive ? 'var(--accent-hi)' : '#ffffff') : 'var(--text-muted)',
                    background: isActive ? 'var(--accent-a10)' : 'transparent',
                    border: `1px solid ${isActive ? 'var(--border-accent)' : 'transparent'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <IconComp size={18} />
                    <span>{item.label}</span>
                  </div>
                  {item.ready ? (
                    <StatusDot status="ok" pulse={false} />
                  ) : (
                    <Badge variant="neutral" style={{ fontSize: '9px', padding: '1px 5px' }}>
                      Onda B
                    </Badge>
                  )}
                </a>
              );
            })}
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 'auto',
              borderTop: '1px solid var(--border-color)',
              paddingTop: 'var(--pad-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--pad-sm)',
            }}
          >
            <div style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)' }}>
              Conectado como <strong style={{ color: '#fff' }}>{userEmail}</strong>
            </div>
            {onLogout ? (
              <button
                type="button"
                onClick={onLogout}
                style={{
                  minHeight: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  background: 'rgba(248, 113, 113, 0.1)',
                  color: 'var(--danger)',
                  border: '1px solid rgba(248, 113, 113, 0.3)',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: 'var(--step--1)',
                }}
              >
                <LogOut size={16} />
                <span>Encerrar Sessão</span>
              </button>
            ) : null}
          </div>
        </div>
      </Sheet>

      {/* 7. Paleta de Comandos Sob Demanda */}
      {commandPaletteOpen && (
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          triggerRef={commandButtonRef}
          perfil={perfil}
        />
      )}
    </div>
  );
};
