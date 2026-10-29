// Ícones desenhados do A6 (public/painel/icons) pintados com a cor do texto (máscara CSS), por ferramenta e por estado.
import React from 'react';
import estilos from './vega-no-painel.module.css';

/** Arquivo do ícone a partir do slug ou do nome do agente (Claude Code A, cursor_cloud, Grok Bot…). */
export function arquivoDoAgente(agente: string): string {
  const s = agente.toLowerCase();
  if (s.includes('claude')) return 'claude-code';
  if (s.includes('antigravity')) return 'antigravity';
  if (s.includes('colab')) return 'colab';
  if (s.includes('cursor')) return 'cursor';
  if (s.includes('grok')) return 'grok-bot';
  if (s.includes('gpt') || s.includes('openai') || s.includes('codex')) return 'gpt';
  if (s.includes('sim')) return 'sim-studio';
  return 'painel-agent';
}

export type EstadoDoIcone = 'running' | 'idle' | 'offline' | 'error' | 'rate_limited';

const ARQUIVO_DO_ESTADO: Record<EstadoDoIcone, string> = {
  running: 'status-busy',
  idle: 'status-online',
  offline: 'status-offline',
  error: 'status-error',
  rate_limited: 'status-rate-limit',
};

export function Icone({ arquivo, tamanho = 18, className }: { arquivo: string; tamanho?: number; className?: string }) {
  const url = `url(/painel/icons/${arquivo}.svg)`;
  return (
    <span
      aria-hidden="true"
      data-icone={arquivo}
      className={className ? `${estilos.icone} ${className}` : estilos.icone}
      style={{ width: tamanho, height: tamanho, WebkitMaskImage: url, maskImage: url }}
    />
  );
}

/** Ícone da ferramenta numa caixinha com brilho (apagada quando offline, vermelha com erro). `conteudo` troca o
 *  desenho por outra peça, por exemplo a logo da ferramenta (`LogoDoAgente`, frota do Grok). */
export function IconeDoAgente({
  agente,
  estado = 'idle',
  tamanho = 34,
  conteudo,
}: {
  agente: string;
  estado?: EstadoDoIcone;
  tamanho?: number;
  conteudo?: React.ReactNode;
}) {
  return (
    <span className={estilos.iconeCaixa} data-estado={estado} style={{ width: tamanho, height: tamanho }}>
      {conteudo ?? <Icone arquivo={arquivoDoAgente(agente)} tamanho={Math.round(tamanho * 0.55)} />}
    </span>
  );
}

export function IconeDoEstado({ estado, tamanho = 14 }: { estado: EstadoDoIcone; tamanho?: number }) {
  return <Icone arquivo={ARQUIVO_DO_ESTADO[estado]} tamanho={tamanho} />;
}
