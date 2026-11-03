'use client';

import React, { useState } from 'react';
import { Badge, Button, Card, CardContent, PageHeader, Skeleton, rotuloDaTela } from '@painel/ui';
import { BellRing, CheckCircle2, Eye, RotateCcw } from 'lucide-react';
import { contarAbertas, type FiltroDeNotificacoes, type Notificacao, type Urgencia } from './api';
import { useNotificacoes } from './useNotificacoes';
import { useAgora } from '../../lib/use-agora';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';

const ROTULO: Record<Urgencia, string> = { urgente: 'Urgente', alta: 'Alta', normal: 'Normal', info: 'Informação' };
const VARIANTE: Record<Urgencia, 'danger' | 'warm' | 'neutral' | 'accent'> = { urgente: 'danger', alta: 'warm', normal: 'neutral', info: 'accent' };

/** "há 5 min", "há 3 h", "há 2 d" (só no navegador: depende do relógio). */
export function haQuanto(iso: string | undefined, agora: number | null): string {
  if (!iso || agora === null) return '';
  const s = Math.max(0, Math.round((agora - Date.parse(iso)) / 1000));
  if (Number.isNaN(s)) return '';
  if (s < 60) return 'agora há pouco';
  if (s < 3600) return `há ${Math.round(s / 60)} min`;
  if (s < 86400) return `há ${Math.round(s / 3600)} h`;
  return `há ${Math.round(s / 86400)} d`;
}

function Cartao({ n, agora, marcando, onMarcar }: { n: Notificacao; agora: number | null; marcando: boolean; onMarcar: (estado: 'aberta' | 'vista' | 'resolvida') => void }) {
  const urgente = n.urgencia === 'urgente' && n.estado !== 'resolvida';
  return (
    <Card
      data-testid="notificacao"
      data-urgencia={n.urgencia}
      data-estado={n.estado}
      style={urgente ? { borderColor: 'var(--danger)', borderLeftWidth: '4px' } : n.estado === 'resolvida' ? { opacity: 0.75 } : undefined}
    >
      <CardContent className="flex flex-col gap-3 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={VARIANTE[n.urgencia]} dot>
            {urgente ? 'Urgente · precisa de você' : ROTULO[n.urgencia]}
          </Badge>
          {n.estado === 'aberta' && n.urgencia !== 'urgente' ? <Badge variant="neutral">nova</Badge> : null}
          {n.estado === 'vista' ? <Badge variant="neutral">vista</Badge> : null}
          {n.estado === 'resolvida' ? <Badge variant="ok">resolvida{n.resolvida_por ? ` por ${n.resolvida_por}` : ''}</Badge> : null}
        </div>
        <h2 className="text-base font-semibold text-zinc-100" style={{ margin: 0 }}>
          {n.titulo}
        </h2>
        {n.corpo ? <p className="text-sm text-zinc-300" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{n.corpo}</p> : null}
        {n.passos.length > 0 ? (
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-400" style={{ margin: '0 0 6px' }}>
              O que falta fazer
            </p>
            <ol className="text-sm text-zinc-200" style={{ margin: 0, paddingLeft: '22px', listStyle: 'decimal', display: 'flex', flexDirection: 'column', gap: '8px' }} data-testid="passos">
              {n.passos.map((p, i) => (
                <li key={i} style={{ overflowWrap: 'anywhere' }}>
                  {p}
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 pt-2">
          <span className="text-xs text-zinc-400">
            {n.origem}
            {n.atualizada_em ? ` · ${haQuanto(n.atualizada_em, agora)}` : ''}
            {n.ocorrencias > 1 ? ` · repetida ${n.ocorrencias}×` : ''}
          </span>
          <div className="flex flex-wrap gap-2">
            {n.estado === 'resolvida' ? (
              <Button variant="outline" size="sm" icon={<RotateCcw className="w-3 h-3" aria-hidden="true" />} disabled={marcando} onClick={() => onMarcar('aberta')}>
                Reabrir
              </Button>
            ) : (
              <>
                {n.estado === 'aberta' ? (
                  <Button variant="ghost" size="sm" icon={<Eye className="w-3 h-3" aria-hidden="true" />} disabled={marcando} onClick={() => onMarcar('vista')}>
                    Marcar como vista
                  </Button>
                ) : null}
                <Button variant="secondary" size="sm" icon={<CheckCircle2 className="w-3 h-3" aria-hidden="true" />} disabled={marcando} onClick={() => onMarcar('resolvida')}>
                  Resolvida
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function NotificacoesTela() {
  const [filtro, setFiltro] = useState<FiltroDeNotificacoes>('abertas');
  const { notificacoes, loading, error, reload, marcar, marcando, erroAoMarcar } = useNotificacoes(filtro);
  const agora = useAgora(30_000);
  const { abertas, urgentes } = contarAbertas(notificacoes);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow={rotuloDaTela('notificacoes')}
        title="Notificações"
        description="O que pede uma ação sua e o que os agentes querem que você saiba. Urgente é o que só você resolve; o Atlas fecha sozinho quando a pendência some."
      />

      <div role="tablist" aria-label="Filtro das notificações" className="flex flex-wrap gap-2">
        <Button role="tab" aria-selected={filtro === 'abertas'} variant={filtro === 'abertas' ? 'secondary' : 'ghost'} size="sm" onClick={() => setFiltro('abertas')} icon={<BellRing className="w-3 h-3" aria-hidden="true" />}>
          Abertas{filtro === 'abertas' && !loading ? ` (${abertas}${urgentes ? `, ${urgentes} urgente${urgentes === 1 ? '' : 's'}` : ''})` : ''}
        </Button>
        <Button role="tab" aria-selected={filtro === 'resolvidas'} variant={filtro === 'resolvidas' ? 'secondary' : 'ghost'} size="sm" onClick={() => setFiltro('resolvidas')}>
          Resolvidas
        </Button>
      </div>

      {erroAoMarcar ? (
        <p role="alert" className="text-sm" style={{ color: 'var(--danger)', margin: 0 }}>
          Não consegui atualizar a notificação: {erroAoMarcar}
        </p>
      ) : null}

      {loading ? (
        <Skeleton style={{ height: '220px', borderRadius: 'var(--radius-lg)' }} />
      ) : error ? (
        <VazioDesenhado
          arte="state-offline"
          titulo="Erro ao carregar as notificações"
          texto={error}
          acao={
            <Button variant="outline" size="sm" onClick={reload}>
              Tentar de novo
            </Button>
          }
        />
      ) : notificacoes.length === 0 ? (
        <VazioDesenhado
          arte="empty-events"
          titulo={filtro === 'abertas' ? 'Nada pendente com você' : 'Nenhuma notificação resolvida ainda'}
          texto={filtro === 'abertas' ? 'Quando o Atlas ou outro agente precisar de uma ação sua, ela aparece aqui e na faixa do topo.' : undefined}
        />
      ) : (
        <div className="flex flex-col gap-3" data-testid="lista-de-notificacoes">
          {notificacoes.map((n) => (
            <Cartao key={n.id} n={n} agora={agora} marcando={!!marcando[n.id]} onMarcar={(estado) => void marcar(n.id, estado)} />
          ))}
        </div>
      )}
    </div>
  );
}
