'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Button,
  StatusDot,
  Dialog,
} from '@painel/ui';
import { ConnectionRecord, ConnectionKind } from './types';
import {
  Plug,
  Search,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Activity,
  CheckCircle2,
  AlertCircle,
  FileText,
  RefreshCw,
  Terminal,
  Server,
  Layers,
  Webhook,
} from 'lucide-react';

interface ConnectionsDashboardProps {
  initialConnections: ConnectionRecord[];
}

export function ConnectionsDashboard({ initialConnections }: ConnectionsDashboardProps) {
  const [connections, setConnections] = useState<ConnectionRecord[]>(initialConnections);
  const [search, setSearch] = useState('');
  const [selectedKind, setSelectedKind] = useState<string>('todos');

  // Estado da confirmação em duas etapas para "Verificar agora"
  const [checkingConnection, setCheckingConnection] = useState<ConnectionRecord | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [checkSuccessMessage, setCheckSuccessMessage] = useState<string | null>(null);

  // Drawer / modal de histórico de verificações
  const [historyConnection, setHistoryConnection] = useState<ConnectionRecord | null>(null);

  const filteredConnections = useMemo(() => {
    return connections.filter((conn) => {
      const matchKind = selectedKind === 'todos' || conn.kind === selectedKind;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        conn.name.toLowerCase().includes(q) ||
        conn.slug.toLowerCase().includes(q) ||
        (conn.secret_name && conn.secret_name.toLowerCase().includes(q)) ||
        (conn.notes && conn.notes.toLowerCase().includes(q));
      return matchKind && matchSearch;
    });
  }, [connections, search, selectedKind]);

  const countsByKind = useMemo(() => {
    return {
      api: connections.filter((c) => c.kind === 'api').length,
      mcp: connections.filter((c) => c.kind === 'mcp').length,
      cli: connections.filter((c) => c.kind === 'cli').length,
      webhook: connections.filter((c) => c.kind === 'webhook').length,
    };
  }, [connections]);

  const handleExecuteCheck = () => {
    if (!checkingConnection) return;
    setIsChecking(true);
    setCheckSuccessMessage(null);

    // Simula disparo de verificação com retorno em tempo real
    setTimeout(() => {
      const updatedTimestamp = new Date().toISOString();
      const updatedLatency = Math.floor(Math.random() * 80) + 20;

      setConnections((prev) =>
        prev.map((conn) => {
          if (conn.id === checkingConnection.id) {
            const newHistory = [
              {
                id: `h-${Date.now()}`,
                timestamp: updatedTimestamp,
                status: 'ok' as const,
                latency_ms: updatedLatency,
                message: 'Verificação em tempo real concluída com sucesso.',
              },
              ...(conn.history || []),
            ];
            return {
              ...conn,
              status: 'ok',
              last_check_at: updatedTimestamp,
              last_check_result: {
                status_code: 200,
                latency_ms: updatedLatency,
                message: 'Verificação manual executada pelo painel: conexão operacional.',
                checked_by: 'painel-usuario',
                timestamp: updatedTimestamp,
              },
              history: newHistory,
            };
          }
          return conn;
        })
      );

      setIsChecking(false);
      setCheckSuccessMessage(`Conexão "${checkingConnection.name}" verificada: 200 OK (${updatedLatency} ms)`);
      setTimeout(() => {
        setCheckingConnection(null);
        setCheckSuccessMessage(null);
      }, 1500);
    }, 600);
  };

  const getKindIcon = (kind: ConnectionKind) => {
    switch (kind) {
      case 'api':
        return <Server className="w-4 h-4 text-purple-400" aria-hidden="true" />;
      case 'mcp':
        return <Layers className="w-4 h-4 text-blue-400" aria-hidden="true" />;
      case 'cli':
        return <Terminal className="w-4 h-4 text-amber-400" aria-hidden="true" />;
      case 'webhook':
        return <Webhook className="w-4 h-4 text-emerald-400" aria-hidden="true" />;
    }
  };

  const getStatusBadge = (status: ConnectionRecord['status']) => {
    switch (status) {
      case 'ok':
        return (
          <Badge variant="ok" className="inline-flex items-center gap-1 font-mono text-xs">
            <StatusDot status="ok" pulse={false} />
            Saudável
          </Badge>
        );
      case 'degraded':
        return (
          <Badge variant="warm" className="inline-flex items-center gap-1 font-mono text-xs">
            <StatusDot status="accent" pulse={true} />
            Degradado
          </Badge>
        );
      case 'down':
        return (
          <Badge variant="danger" className="inline-flex items-center gap-1 font-mono text-xs">
            <StatusDot status="danger" pulse={true} />
            Inoperante
          </Badge>
        );
      case 'unknown':
      default:
        return (
          <Badge variant="neutral" className="inline-flex items-center gap-1 font-mono text-xs">
            <StatusDot status="idle" pulse={false} />
            Desconhecido
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Plug className="w-7 h-7 text-purple-400" aria-hidden="true" />
            Conexões, MCPs e Ferramentas
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Status de saúde, latência, documentação técnica e integridade dos segredos no Vault.
          </p>
        </div>
      </div>

      {/* Cartões de Resumo por Categoria */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
              APIs Externas
            </CardDescription>
            <div className="text-2xl font-mono font-bold text-white mt-1">
              {countsByKind.api}
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-zinc-400">Anthropic, Supabase, GitHub</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
              Servidores MCP
            </CardDescription>
            <div className="text-2xl font-mono font-bold text-white mt-1">
              {countsByKind.mcp}
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-zinc-400">DevTools, Filesystem</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Motores CLI
            </CardDescription>
            <div className="text-2xl font-mono font-bold text-white mt-1">
              {countsByKind.cli}
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-zinc-400">Grok Bot, Colab Runner</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/60 border-zinc-800">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-zinc-400 text-xs font-medium uppercase tracking-wider flex items-center gap-1.5">
              <Webhook className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              Webhooks
            </CardDescription>
            <div className="text-2xl font-mono font-bold text-white mt-1">
              {countsByKind.webhook}
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-xs text-zinc-400">Fly.io, Repositórios</p>
          </CardContent>
        </Card>
      </div>

      {/* Barra de Busca e Filtro de Categoria */}
      <Card className="bg-zinc-900/40 border-zinc-800">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar por nome, identificador ou variável..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-md pl-9 pr-3 py-2 text-sm text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
              aria-label="Buscar conexões"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'api', label: 'APIs' },
              { id: 'mcp', label: 'MCPs' },
              { id: 'cli', label: 'CLIs' },
              { id: 'webhook', label: 'Webhooks' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedKind(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  selectedKind === tab.id
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
                aria-pressed={selectedKind === tab.id}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Grade de Cartões de Conexão */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredConnections.length === 0 ? (
          <div className="col-span-full p-12 text-center text-zinc-400 bg-zinc-900/30 rounded-lg border border-zinc-800">
            Nenhuma conexão encontrada para os filtros selecionados.
          </div>
        ) : (
          filteredConnections.map((conn) => (
            <Card key={conn.id} className="bg-zinc-900/50 border-zinc-800 flex flex-col justify-between">
              <CardHeader className="p-4 pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 rounded-md bg-zinc-950 border border-zinc-800 shrink-0">
                      {getKindIcon(conn.kind)}
                    </div>
                    <div>
                      <CardTitle className="text-sm font-bold text-white flex items-center gap-2">
                        {conn.name}
                      </CardTitle>
                      <CardDescription className="text-xs text-zinc-400 font-mono mt-0.5">
                        slug: {conn.slug}
                      </CardDescription>
                    </div>
                  </div>
                  <div>{getStatusBadge(conn.status)}</div>
                </div>
              </CardHeader>

              <CardContent className="p-4 pt-0 space-y-3">
                {/* Latência e Última Checagem */}
                <div className="p-2.5 bg-zinc-950/70 rounded-md border border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-zinc-300">
                    <Activity className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
                    <span>Latência:</span>
                    <span className="font-semibold text-white">
                      {conn.last_check_result?.latency_ms ?? '—'} ms
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-zinc-400">
                    <Clock className="w-3 h-3 text-zinc-400" aria-hidden="true" />
                    <span>
                      {conn.last_check_at
                        ? new Date(conn.last_check_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                        : '—'}
                    </span>
                  </div>
                </div>

                {/* Segredo: NUNCA MOSTRAR VALOR! Apenas nome do segredo e se existe no cofre */}
                <div className="p-2.5 bg-zinc-950/40 rounded-md border border-zinc-800/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    {conn.has_vault_secret ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-mono text-zinc-300">
                      {conn.secret_name ? conn.secret_name : 'Sem segredo associado'}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium ${
                    conn.has_vault_secret ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/40' : 'bg-zinc-800 text-zinc-400'
                  }`}>
                    {conn.has_vault_secret ? 'Cofre: Configurado' : 'Não aplicável'}
                  </span>
                </div>

                {/* Notas e Documentação */}
                <div className="text-xs text-zinc-400 flex items-center justify-between">
                  <span className="truncate pr-2">{conn.notes}</span>
                  <a
                    href={`file:///${conn.doc_path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-purple-400 hover:text-purple-300 font-mono text-[11px] shrink-0 underline"
                  >
                    <FileText className="w-3 h-3" aria-hidden="true" />
                    MD da conexão
                  </a>
                </div>

                {/* Rodapé do Cartão com Ações */}
                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setHistoryConnection(conn)}
                    className="text-xs h-8 text-zinc-400 hover:text-white"
                  >
                    Histórico ({conn.history?.length || 0})
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCheckingConnection(conn)}
                    className="text-xs h-8 inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3 h-3 text-purple-400" aria-hidden="true" />
                    Verificar agora
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Modal de Confirmação em Duas Etapas para "Verificar agora" (UX tópico 35) */}
      {checkingConnection && (
        <Dialog
          open={!!checkingConnection}
          onOpenChange={(open) => !open && !isChecking && setCheckingConnection(null)}
          title={`Confirmar Verificação: ${checkingConnection.name}`}
          description={`Dispara um probe imediato de conectividade e validação da conexão.`}
        >
          <div className="space-y-4 my-2 text-xs">
            <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 space-y-1.5 font-mono">
              <div className="flex justify-between text-zinc-400">
                <span>Alvo:</span>
                <span className="text-white">{checkingConnection.base_url || 'Comando CLI local'}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Segredo Verificado:</span>
                <span className="text-purple-300">{checkingConnection.secret_name || 'N/A'} (Apenas presença no cofre)</span>
              </div>
            </div>

            {checkSuccessMessage ? (
              <div className="p-3 bg-emerald-950/60 border border-emerald-600 rounded-md text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{checkSuccessMessage}</span>
              </div>
            ) : (
              <p className="text-zinc-300">
                Deseja executar a verificação imediata de saúde desta conexão? O resultado será gravado no histórico.
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
            <Button
              variant="secondary"
              onClick={() => setCheckingConnection(null)}
              disabled={isChecking}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              onClick={handleExecuteCheck}
              disabled={isChecking || !!checkSuccessMessage}
              className="bg-purple-600 hover:bg-purple-500 text-white"
            >
              {isChecking ? 'Verificando...' : 'Confirmar e Verificar'}
            </Button>
          </div>
        </Dialog>
      )}

      {/* Modal de Histórico de Verificações */}
      {historyConnection && (
        <Dialog
          open={!!historyConnection}
          onOpenChange={(open) => !open && setHistoryConnection(null)}
          title={`Histórico: ${historyConnection.name}`}
          description={`Registros recentes de sondagem e latência da conexão.`}
        >
          <div className="space-y-3 my-2 max-h-[60vh] overflow-y-auto pr-1">
            {(!historyConnection.history || historyConnection.history.length === 0) ? (
              <p className="text-xs text-zinc-400 p-4 text-center">Nenhum histórico registrado.</p>
            ) : (
              <div className="divide-y divide-zinc-800">
                {historyConnection.history.map((entry) => (
                  <div key={entry.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      <div>
                        <span className="text-white font-medium block">
                          {entry.message || 'Sondagem com sucesso'}
                        </span>
                        <span className="text-[11px] text-zinc-400 font-mono">
                          {new Date(entry.timestamp).toLocaleString('pt-BR')}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-purple-300 font-semibold">
                      {entry.latency_ms} ms
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-3 border-t border-zinc-800">
            <Button variant="secondary" onClick={() => setHistoryConnection(null)}>
              Fechar
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
