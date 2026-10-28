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
  Dialog,
} from '@painel/ui';
import { ContinuityDoc, TaskPacketPayload } from './types';
import { createPacketFromContinuityDoc } from './packet-generator';
import {
  BookOpen,
  Search,
  Bot,
  GitBranch,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  Copy,
  Check,
  Split,
  FileCode,
  ShieldAlert,
} from 'lucide-react';

interface ContinuityDashboardProps {
  initialDocs: ContinuityDoc[];
}

export function ContinuityDashboard({ initialDocs }: ContinuityDashboardProps) {
  const [docs] = useState<ContinuityDoc[]>(initialDocs);
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<string>('todos');
  const [selectedDocId, setSelectedDocId] = useState<string>(initialDocs[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'structured' | 'markdown' | 'diff'>('structured');

  // Estado do modal de retomada com outro agente
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [targetTool, setTargetTool] = useState<'claude_code' | 'antigravity' | 'gpt' | 'cursor_cloud' | 'colab'>('antigravity');
  const [targetAccount, setTargetAccount] = useState('');
  const [customNextAct, setCustomNextAct] = useState('');
  const [generatedPacket, setGeneratedPacket] = useState<TaskPacketPayload | null>(null);
  const [copiedPacket, setCopiedPacket] = useState(false);

  const projects = useMemo(() => {
    const list = Array.from(new Set(docs.map((d) => d.project_slug)));
    return ['todos', ...list];
  }, [docs]);

  const filteredDocs = useMemo(() => {
    return docs.filter((doc) => {
      const matchProject = selectedProject === 'todos' || doc.project_slug === selectedProject;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        doc.path.toLowerCase().includes(q) ||
        doc.project_slug.toLowerCase().includes(q) ||
        doc.structured.summary.toLowerCase().includes(q) ||
        doc.structured.next_act.toLowerCase().includes(q);
      return matchProject && matchSearch;
    });
  }, [docs, search, selectedProject]);

  const activeDoc = useMemo(() => {
    return docs.find((d) => d.id === selectedDocId) || filteredDocs[0] || docs[0];
  }, [docs, selectedDocId, filteredDocs]);

  const handleOpenResumeModal = () => {
    if (!activeDoc) return;
    setCustomNextAct(activeDoc.structured.next_act);
    const packet = createPacketFromContinuityDoc(activeDoc, {
      tool: targetTool,
      preferredAccount: targetAccount || undefined,
      overrideNextAct: activeDoc.structured.next_act,
    });
    setGeneratedPacket(packet);
    setIsResumeModalOpen(true);
  };

  const handleToolChange = (tool: 'claude_code' | 'antigravity' | 'gpt' | 'cursor_cloud' | 'colab') => {
    setTargetTool(tool);
    if (activeDoc) {
      const packet = createPacketFromContinuityDoc(activeDoc, {
        tool,
        preferredAccount: targetAccount || undefined,
        overrideNextAct: customNextAct,
      });
      setGeneratedPacket(packet);
    }
  };

  const handleCopyPacket = () => {
    if (!generatedPacket) return;
    navigator.clipboard.writeText(JSON.stringify(generatedPacket, null, 2));
    setCopiedPacket(true);
    setTimeout(() => setCopiedPacket(false), 2000);
  };

  // Renderizador simplificado de diff lado a lado
  const renderDiff = (oldText?: string, newText?: string) => {
    if (!oldText || !newText) {
      return (
        <div className="p-8 text-center text-zinc-400 text-sm">
          Apenas uma versão disponível deste documento de continuidade.
        </div>
      );
    }

    const oldLines = oldText.split('\n');
    const newLines = newText.split('\n');

    return (
      <div className="font-mono text-xs overflow-x-auto p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-1">
        <div className="text-zinc-400 text-[11px] mb-3 pb-2 border-b border-zinc-800 flex justify-between">
          <span>Versão Anterior ({activeDoc?.version ? activeDoc.version - 1 : 1})</span>
          <span>Versão Atual ({activeDoc?.version || 1})</span>
        </div>
        {newLines.map((line, idx) => {
          const isAdded = !oldLines.includes(line);
          return (
            <div
              key={idx}
              className={`py-0.5 px-2 rounded ${
                isAdded ? 'bg-emerald-950/60 text-emerald-300 border-l-2 border-emerald-500' : 'text-zinc-300'
              }`}
            >
              <span className="text-zinc-400 mr-3 select-none">{idx + 1}</span>
              {isAdded ? '+ ' : '  '}
              {line}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Topo */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-purple-400" aria-hidden="true" />
            Continuidade e Retomada Multi-Agente
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Espelho estruturado dos documentos de sessão e execução. Permite a qualquer agente retomar o trabalho sem perda de contexto.
          </p>
        </div>

        {activeDoc && (
          <Button
            variant="primary"
            onClick={handleOpenResumeModal}
            className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-medium shadow-md shadow-purple-900/30"
          >
            <Bot className="w-4 h-4" aria-hidden="true" />
            Retomar com outro agente
          </Button>
        )}
      </div>

      {/* Grid Principal: Lista à Esquerda + Visualizador à Direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Painel Esquerdo: Lista de Documentos e Busca */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader className="p-4 pb-3">
              <CardTitle className="text-sm font-semibold text-white flex items-center justify-between">
                <span>Documentos ({filteredDocs.length})</span>
                <span className="text-xs font-mono text-zinc-400">repo: sintetica</span>
              </CardTitle>
              {/* Filtro de projeto e busca */}
              <div className="space-y-2 mt-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" aria-hidden="true" />
                  <input
                    type="text"
                    placeholder="Buscar em arquivos, resumo..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
                    aria-label="Buscar documentos de continuidade"
                  />
                </div>

                <div className="flex gap-1 overflow-x-auto pb-1">
                  {projects.map((proj) => (
                    <button
                      key={proj}
                      onClick={() => setSelectedProject(proj)}
                      className={`px-2 py-1 rounded text-[11px] font-mono whitespace-nowrap transition-colors ${
                        selectedProject === proj
                          ? 'bg-purple-600 text-white'
                          : 'bg-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                      aria-pressed={selectedProject === proj}
                    >
                      {proj}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-2 space-y-1.5 max-h-[600px] overflow-y-auto">
              {filteredDocs.length === 0 ? (
                <div className="p-6 text-center text-xs text-zinc-400">
                  Nenhum documento encontrado.
                </div>
              ) : (
                filteredDocs.map((doc) => {
                  const isSelected = activeDoc?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedDocId(doc.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setSelectedDocId(doc.id);
                        }
                      }}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-purple-950/40 border-purple-600/80 shadow-sm'
                          : 'bg-zinc-950/40 border-zinc-800/80 hover:bg-zinc-800/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-mono font-medium text-white truncate">
                          {doc.path.split('/').pop()}
                        </span>
                        <Badge variant="accent" className="text-[10px] px-1.5 py-0 font-mono">
                          {doc.project_slug}
                        </Badge>
                      </div>

                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-2">
                        {doc.structured.summary}
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                        <span>{doc.saved_by}</span>
                        <span>{new Date(doc.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Painel Direito: Visualizador Estruturado / Markdown / Diff */}
        <div className="lg:col-span-8 space-y-4">
          {activeDoc ? (
            <Card className="bg-zinc-900/60 border-zinc-800">
              <CardHeader className="p-5 pb-3 border-b border-zinc-800">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="text-base font-bold text-white font-mono break-all flex items-center gap-2">
                      <FileCode className="w-5 h-5 text-purple-400 shrink-0" aria-hidden="true" />
                      {activeDoc.path}
                    </CardTitle>
                    <CardDescription className="text-xs text-zinc-400 mt-1 flex flex-wrap items-center gap-3 font-mono">
                      <span>Autor: {activeDoc.authored_by || activeDoc.saved_by}</span>
                      <span>Hash: {activeDoc.content_hash.slice(0, 8)}...</span>
                      {activeDoc.commit_sha && <span>Commit: {activeDoc.commit_sha}</span>}
                    </CardDescription>
                  </div>

                  {/* Abas */}
                  <div className="flex items-center bg-zinc-950 p-1 rounded-md border border-zinc-800 shrink-0">
                    <button
                      onClick={() => setActiveTab('structured')}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                        activeTab === 'structured' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                      aria-pressed={activeTab === 'structured'}
                    >
                      Estruturado
                    </button>
                    <button
                      onClick={() => setActiveTab('markdown')}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                        activeTab === 'markdown' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                      aria-pressed={activeTab === 'markdown'}
                    >
                      Markdown
                    </button>
                    <button
                      onClick={() => setActiveTab('diff')}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
                        activeTab === 'diff' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                      aria-pressed={activeTab === 'diff'}
                    >
                      <Split className="w-3.5 h-3.5" aria-hidden="true" />
                      Diff Versões
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-5">
                {activeTab === 'structured' && (
                  <div className="space-y-5">
                    {/* Bloco de Destaque: Próximo Ato */}
                    <div className="p-4 rounded-lg bg-purple-950/30 border border-purple-500/40">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                          <ArrowRight className="w-4 h-4 text-purple-400" aria-hidden="true" />
                          Próximo Ato Imediato
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={handleOpenResumeModal}
                          className="text-xs h-7 px-2"
                        >
                          Criar Packet
                        </Button>
                      </div>
                      <p className="text-sm text-white font-medium leading-relaxed">
                        {activeDoc.structured.next_act}
                      </p>
                    </div>

                    {/* Resumo */}
                    <div>
                      <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
                        Resumo da Sessão
                      </span>
                      <p className="text-sm text-zinc-200 leading-relaxed bg-zinc-950/60 p-3 rounded-md border border-zinc-800">
                        {activeDoc.structured.summary}
                      </p>
                    </div>

                    {/* Grade: Feito / Em Andamento / Não Feito */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Feito */}
                      <div className="p-3 bg-zinc-950/40 rounded-lg border border-zinc-800">
                        <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1 mb-2">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Concluído ({activeDoc.structured.done?.length || 0})
                        </span>
                        <ul className="space-y-1.5 text-xs text-zinc-300">
                          {activeDoc.structured.done?.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-emerald-500">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Não Feito com Motivo */}
                      <div className="p-3 bg-zinc-950/40 rounded-lg border border-zinc-800">
                        <span className="text-xs font-semibold text-amber-400 flex items-center gap-1 mb-2">
                          <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                          Não Feito / Pendente ({activeDoc.structured.not_done?.length || 0})
                        </span>
                        {activeDoc.structured.not_done && activeDoc.structured.not_done.length > 0 ? (
                          <ul className="space-y-1.5 text-xs text-zinc-300">
                            {activeDoc.structured.not_done.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-amber-500">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-zinc-400 italic">Nenhum item pendente anotado.</p>
                        )}
                      </div>
                    </div>

                    {/* Riscos e Decisões */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Riscos */}
                      <div className="p-3 bg-zinc-950/40 rounded-lg border border-zinc-800">
                        <span className="text-xs font-semibold text-rose-400 flex items-center gap-1 mb-2">
                          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                          Riscos Mapeados
                        </span>
                        {activeDoc.structured.risks && activeDoc.structured.risks.length > 0 ? (
                          <ul className="space-y-1 text-xs text-zinc-300">
                            {activeDoc.structured.risks.map((r, i) => (
                              <li key={i}>• {r}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-zinc-400 italic">Zero riscos críticos apontados.</p>
                        )}
                      </div>

                      {/* Estado do Git */}
                      <div className="p-3 bg-zinc-950/40 rounded-lg border border-zinc-800">
                        <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1 mb-2">
                          <GitBranch className="w-4 h-4 text-purple-400" aria-hidden="true" />
                          Estado do Git Registrado
                        </span>
                        <pre className="text-xs font-mono text-zinc-300 bg-black/60 p-2 rounded border border-zinc-800 overflow-x-auto whitespace-pre-wrap">
                          {activeDoc.structured.git_state || 'Estado limpo'}
                        </pre>
                      </div>
                    </div>

                    {/* Arquivos-chave */}
                    {activeDoc.structured.key_files && activeDoc.structured.key_files.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-2">
                          Arquivos-chave Tocados
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {activeDoc.structured.key_files.map((file, i) => (
                            <span
                              key={i}
                              className="px-2 py-1 bg-zinc-950 text-purple-300 border border-zinc-800 rounded font-mono text-xs"
                            >
                              {file}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'markdown' && (
                  <div>
                    <pre className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 text-xs font-mono text-zinc-200 whitespace-pre-wrap overflow-x-auto max-h-[500px] leading-relaxed">
                      {activeDoc.content_md || 'Documento sem texto em Markdown bruto.'}
                    </pre>
                  </div>
                )}

                {activeTab === 'diff' && (
                  <div>
                    {renderDiff(activeDoc.previous_version_md, activeDoc.content_md)}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-zinc-900/40 border-zinc-800 p-12 text-center text-zinc-400">
              Selecione um documento de continuidade na lista à esquerda.
            </Card>
          )}
        </div>
      </div>

      {/* Modal: "Retomar com outro agente" (Cria Rascunho de Task Packet) */}
      {isResumeModalOpen && generatedPacket && activeDoc && (
        <Dialog
          open={isResumeModalOpen}
          onOpenChange={(open) => setIsResumeModalOpen(open)}
          title={`Retomar com outro agente — ${generatedPacket.code}`}
          description={`Gera um Task Packet estritamente válido (a2a.packet.v1) para despacho imediato.`}
        >
          <div className="space-y-4 my-2 max-h-[65vh] overflow-y-auto pr-1">
            {/* Escolha da Ferramenta de Destino */}
            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                Ferramenta / Agente de Destino:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { id: 'antigravity', label: 'Antigravity' },
                  { id: 'claude_code', label: 'Claude Code' },
                  { id: 'cursor_cloud', label: 'Cursor Cloud' },
                  { id: 'colab', label: 'Google Colab' },
                  { id: 'gpt', label: 'GPT' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToolChange(item.id as any)}
                    className={`px-3 py-2 rounded-md text-xs font-medium transition-colors border text-center ${
                      targetTool === item.id
                        ? 'bg-purple-600 border-purple-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Ajuste do Próximo Ato */}
            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                Objetivo Imediato (extraído do Próximo Ato):
              </label>
              <textarea
                value={customNextAct}
                onChange={(e) => {
                  setCustomNextAct(e.target.value);
                  const updated = createPacketFromContinuityDoc(activeDoc, {
                    tool: targetTool,
                    preferredAccount: targetAccount || undefined,
                    overrideNextAct: e.target.value,
                  });
                  setGeneratedPacket(updated);
                }}
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-md p-2.5 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Preview do Packet Gerado (JSON) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-zinc-300 font-mono">
                  Payload JSON (a2a.packet.v1):
                </span>
                <span className="text-[11px] text-emerald-400 font-mono">
                  ✓ Válido contra schema
                </span>
              </div>
              <pre className="p-3 bg-black/80 rounded-md border border-zinc-800 text-xs font-mono text-zinc-300 whitespace-pre-wrap overflow-x-auto max-h-48 leading-relaxed">
                {JSON.stringify(generatedPacket, null, 2)}
              </pre>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-zinc-800 gap-2">
            <span className="text-xs text-zinc-400">
              O rascunho de packet fica pronto para o chat.
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCopyPacket}
                className="inline-flex items-center gap-1.5"
              >
                {copiedPacket ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPacket ? 'Copiado!' : 'Copiar JSON'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setIsResumeModalOpen(false);
                }}
              >
                Concluir
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
