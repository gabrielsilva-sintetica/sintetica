'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { VegaCarregando } from '@painel/vega';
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
  Skeleton,
  PageHeader,
  Tooltip,
  useToast, rotuloDaTela } from '@painel/ui';
import { ConnectionRecord, ConnectionKind } from './types';
import { useConnections } from './useConnections';
import { ValidadeDaChave } from './ValidadeDaChave';
import { nosDasConexoes } from './mapa';
import { useAgora } from '../../lib/use-agora';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { IconeDoAgente, arquivoDoAgente } from '../../components/vega/IconeDoAgente';

// O mapa vivo é uma cena pesada do pacote do Vega: carrega sob demanda, com a máscara no lugar.
const VegaMapaA2A = dynamic(() => import('@painel/vega/mapa').then((m) => m.VegaMapaA2A), {
  ssr: false,
  loading: () => (
    <div style={{ minHeight: 420, display: 'grid', placeItems: 'center' }}>
      <VegaCarregando tamanho={36} mensagem="Vega desenhando o mapa…" />
    </div>
  ),
});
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

export function ConnectionsDashboard() {
  const {
    connections,
    loading,
    error,
    reload,
    verificar,
    verificando,
    resultados,
    salvarExpiracao,
    salvandoValidade,
    erroDeValidade,
    validadeSalva,
  } = useConnections();
  // link de fora (aranha, selo vivo, cartão): `/conexoes?busca=<slug>` já abre filtrado na conexão
  const [search, setSearch] = useState('');
  useEffect(() => {
    const busca = new URLSearchParams(window.location.search).get('busca');
    if (busca) setSearch(busca);
  }, []);
  const [selectedKind, setSelectedKind] = useState<string>('todos');

  // Cada verificação que termina vira um aviso no canto, com o que o servidor respondeu.
  const { toast } = useToast();
  const resultadosVistos = useRef(resultados);
  useEffect(() => {
    for (const [slug, resultado] of Object.entries(resultados)) {
      if (!resultado || resultadosVistos.current[slug] === resultado) continue;
      const nome = connections.find((c) => c.slug === slug)?.name ?? slug;
      toast({ title: nome, description: resultado.mensagem, variant: resultado.ok ? 'ok' : 'danger' });
    }
    resultadosVistos.current = resultados;
  }, [resultados, connections, toast]);

  // Modal com o último resultado de verificação, exatamente como a API devolveu
  const [resultSlug, setResultSlug] = useState<string | null>(null);
  const resultConnection = connections.find((c) => c.slug === resultSlug) ?? null;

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
      <PageHeader
        eyebrow={rotuloDaTela('conexoes')}
        title="Conexões e MCPs"
        description="Saúde, latência, documentação técnica e integridade dos segredos de cada API, MCP, CLI e webhook."
      />

      <p className="text-xs text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1" data-testid="mapa-das-conexoes">
        <FileText className="w-3 h-3" aria-hidden="true" />
        <a
          href="https://github.com/gabrielsilva-sintetica/sintetica/blob/main/docs/ambiente/MAPA_DAS_CONEXOES.md"
          target="_blank"
          rel="noreferrer"
          className="text-purple-300 underline-offset-2 hover:underline"
        >
          Mapa das conexões
        </a>
        <span>como falar com cada serviço, variáveis, cofre e o que fazer se cair. No terminal:</span>
        <code className="font-mono text-[11px]">a2a conexoes mapa</code>
      </p>

      {loading ? (
        <Skeleton style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
      ) : error ? (
        <VazioDesenhado
          arte="state-offline"
          titulo="Erro ao carregar as conexões"
          texto={error}
          acao={
            <Button variant="outline" size="sm" onClick={reload}>
              Tentar de novo
            </Button>
          }
        />
      ) : connections.length === 0 ? (
        <VazioDesenhado
          arte="empty-connections"
          titulo="Nenhuma conexão cadastrada"
          texto="A API respondeu e não há conexões registradas."
        />
      ) : (
      <>
      {/* Mapa vivo do A2A com o estado real de cada conexão */}
      <MapaDasConexoes conexoes={connections} />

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
            <p className="text-xs text-zinc-400">Conexões do tipo API cadastradas</p>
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
            <p className="text-xs text-zinc-400">Conexões do tipo MCP cadastradas</p>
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
            <p className="text-xs text-zinc-400">Conexões do tipo CLI cadastradas</p>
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
            <p className="text-xs text-zinc-400">Conexões do tipo webhook cadastradas</p>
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
                    {arquivoDoAgente(`${conn.slug} ${conn.name}`) !== 'painel-agent' ? (
                      <IconeDoAgente
                        agente={`${conn.slug} ${conn.name}`}
                        estado={conn.status === 'ok' ? 'idle' : conn.status === 'down' ? 'error' : conn.status === 'degraded' ? 'rate_limited' : 'offline'}
                        tamanho={38}
                      />
                    ) : (
                      <div className="p-2 rounded-md bg-zinc-950 border border-zinc-800 shrink-0">
                        {getKindIcon(conn.kind)}
                      </div>
                    )}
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
                      {conn.last_check_result?.latency_ms !== undefined ? `${conn.last_check_result.latency_ms} ms` : '—'}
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

                {/* Segredo: a API devolve o nome da variável (e, quando informa, se existe no cofre) */}
                <div className="p-2.5 bg-zinc-950/40 rounded-md border border-zinc-800/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    {conn.has_vault_secret === false ? (
                      <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-mono text-zinc-300">
                      {conn.secret_name ? conn.secret_name : 'Sem segredo associado'}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-zinc-800 text-zinc-300">
                    {conn.has_vault_secret === undefined ? 'cofre: não informado' : conn.has_vault_secret ? 'cofre: existe' : 'cofre: ausente'}
                  </span>
                </div>

                {/* Validade da chave: selo, data e "sem expiração" */}
                <ValidadeDaChave
                  conn={conn}
                  salvando={!!salvandoValidade[conn.slug]}
                  erro={erroDeValidade[conn.slug]}
                  salvo={validadeSalva[conn.slug]}
                  onSalvar={(valor) => void salvarExpiracao(conn.slug, valor)}
                />

                {/* Resultado da verificação feita agora */}
                {resultados[conn.slug] ? (
                  <p
                    role="status"
                    className={`text-xs font-mono ${resultados[conn.slug].ok ? 'text-emerald-400' : 'text-rose-400'}`}
                  >
                    {resultados[conn.slug].mensagem}
                  </p>
                ) : null}

                {/* Notas e Documentação */}
                <div className="text-xs text-zinc-400 flex items-center justify-between gap-2">
                  <span className="truncate pr-2">{conn.base_url ?? conn.notes ?? ''}</span>
                  {conn.doc_path ? (
                    <span className="inline-flex items-center gap-1 text-purple-300 font-mono text-[11px] shrink-0">
                      <FileText className="w-3 h-3" aria-hidden="true" />
                      {conn.doc_path}
                    </span>
                  ) : null}
                </div>

                {/* Rodapé do Cartão com Ações */}
                <div className="flex flex-wrap items-center justify-between pt-2 border-t border-zinc-800/80 gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setResultSlug(conn.slug)}
                    className="text-xs h-8 text-zinc-400 hover:text-white"
                  >
                    Último resultado
                  </Button>

                  <Tooltip content="Pede à API uma checagem agora e mostra a resposta">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => verificar(conn.slug)}
                      disabled={!!verificando[conn.slug]}
                      className="text-xs h-8 inline-flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3 h-3 text-purple-400" aria-hidden="true" />
                      {verificando[conn.slug] ? 'Verificando…' : 'Verificar agora'}
                    </Button>
                  </Tooltip>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      </>
      )}

      {/* Último resultado de verificação (conteúdo bruto devolvido pela API) */}
      {resultConnection && (
        <Dialog
          open={!!resultConnection}
          onOpenChange={(open) => !open && setResultSlug(null)}
          title={`Última verificação: ${resultConnection.name}`}
          description={
            resultConnection.last_check_at
              ? `Feita em ${new Date(resultConnection.last_check_at).toLocaleString('pt-BR')} — estado: ${resultConnection.status}`
              : `Ainda não verificada — estado: ${resultConnection.status}`
          }
        >
          <div className="space-y-3 my-2 max-h-[60vh] overflow-y-auto pr-1">
            {resultConnection.last_check_result ? (
              <pre className="p-3 bg-black/80 rounded-md border border-zinc-800 text-xs font-mono text-zinc-300 whitespace-pre-wrap overflow-x-auto leading-relaxed">
                {JSON.stringify(resultConnection.last_check_result.raw, null, 2)}
              </pre>
            ) : (
              <p className="text-xs text-zinc-400 p-4 text-center">A API não devolveu resultado detalhado desta conexão.</p>
            )}
          </div>

          <div className="flex justify-end pt-3 border-t border-zinc-800">
            <Button variant="secondary" onClick={() => setResultSlug(null)}>
              Fechar
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

/** O mapa vivo do A2A (o mesmo da /vega) com o estado da última checagem de cada conexão. */
function MapaDasConexoes({ conexoes }: { conexoes: ConnectionRecord[] }) {
  const agora = useAgora(30_000);
  if (agora === null) return null;
  return (
    <VegaMapaA2A
      nos={nosDasConexoes(conexoes, agora)}
      fundoDecorativo={
        <div
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, background: "#000 url('/painel/vega/grok-textura-constelacao-704.webp') 0 0 / 704px 704px repeat", opacity: 0.9 }}
        />
      }
    />
  );
}
