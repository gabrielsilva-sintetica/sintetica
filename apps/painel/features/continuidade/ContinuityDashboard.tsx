'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Card,
  Button,
  Dialog,
  Emblem,
  Skeleton,
  EmptyState,
  ErrorState,
  PageHeader,
  Tabs,
  TabsList,
  TabTrigger,
  TabContent,
} from '@painel/ui';
import { createPacketFromContinuityDoc, validarPacket } from './packet-generator';
import { useContinuity } from './useContinuity';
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
import estilos from './continuidade.module.css';

export function ContinuityDashboard() {
  const {
    docs,
    projetos,
    loading,
    error,
    reload,
    pedirDetalhe,
    detalheErro,
    enriquecer,
    criando,
    rascunhoCriado,
    rascunhoErro,
    criarRascunho,
    limparRascunho,
  } = useContinuity();
  const [search, setSearch] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<string>('todos');
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'structured' | 'markdown' | 'diff'>('structured');

  // Estado do modal de retomada com outro agente
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [targetTool, setTargetTool] = useState<'claude_code' | 'antigravity' | 'gpt' | 'cursor_cloud' | 'colab'>('antigravity');
  const [packetProject, setPacketProject] = useState('');
  const [packetCommit, setPacketCommit] = useState('');
  const [customNextAct, setCustomNextAct] = useState('');
  const [copiedPacket, setCopiedPacket] = useState(false);

  const repos = useMemo(() => ['todos', ...Array.from(new Set(docs.map((d) => d.repo)))], [docs]);

  const filteredDocs = useMemo(() => {
    return docs.filter((doc) => {
      const matchRepo = selectedRepo === 'todos' || doc.repo === selectedRepo;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        doc.path.toLowerCase().includes(q) ||
        doc.repo.toLowerCase().includes(q) ||
        doc.structured.summary.toLowerCase().includes(q) ||
        doc.structured.next_act.toLowerCase().includes(q);
      return matchRepo && matchSearch;
    });
  }, [docs, search, selectedRepo]);

  const baseDoc = useMemo(
    () => docs.find((d) => d.id === selectedDocId) || filteredDocs[0] || docs[0],
    [docs, selectedDocId, filteredDocs],
  );

  // Texto completo do documento e da versão anterior (para o diff) vêm sob demanda
  useEffect(() => {
    pedirDetalhe(baseDoc?.id);
    pedirDetalhe(baseDoc?.previous_id);
  }, [baseDoc?.id, baseDoc?.previous_id, pedirDetalhe]);

  const activeDoc = useMemo(() => enriquecer(baseDoc), [baseDoc, enriquecer]);

  const generatedPacket = useMemo(
    () =>
      activeDoc
        ? createPacketFromContinuityDoc(activeDoc, {
            tool: targetTool,
            project: packetProject,
            refCommit: packetCommit,
            overrideNextAct: customNextAct,
            packetSeq: 1,
          })
        : null,
    [activeDoc, targetTool, packetProject, packetCommit, customNextAct],
  );
  const problemasDoPacket = useMemo(() => (generatedPacket ? validarPacket(generatedPacket) : []), [generatedPacket]);

  const handleOpenResumeModal = () => {
    if (!activeDoc) return;
    setCustomNextAct(activeDoc.structured.next_act);
    setPacketProject(activeDoc.project_slug ?? (projetos.length === 1 ? projetos[0].slug : ''));
    setPacketCommit(activeDoc.commit_sha ?? '');
    limparRascunho();
    setIsResumeModalOpen(true);
  };

  const handleCreateDraft = () => {
    if (!activeDoc || problemasDoPacket.length > 0) return;
    void criarRascunho((seq) =>
      createPacketFromContinuityDoc(activeDoc, {
        tool: targetTool,
        project: packetProject,
        refCommit: packetCommit,
        overrideNextAct: customNextAct,
        packetSeq: seq,
      }),
    );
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
    <div className={estilos.tela}>
      <PageHeader
        eyebrow="09 / Continuidade"
        title="Continuidade e retomada"
        description="Espelho estruturado dos documentos de sessão e execução: qualquer agente retoma o trabalho sem perder contexto."
        primaryAction={
          activeDoc ? (
            <Button variant="primary" onClick={handleOpenResumeModal}>
              Retomar com outro agente
            </Button>
          ) : undefined
        }
      />

      {loading ? (
        <Skeleton style={{ height: '420px', borderRadius: 'var(--radius-lg)' }} />
      ) : error ? (
        <ErrorState title="Erro ao carregar a continuidade" message={error} onRetry={reload} />
      ) : docs.length === 0 ? (
        <EmptyState
          type="primeiro-uso"
          title="Nenhum documento de continuidade"
          description="A API respondeu e ainda não há MDs de sessão ou execução salvos pelos agentes."
        />
      ) : (
      <>
      {/* Topo: o próximo ato do documento aberto, em destaque, com o emblema da Sintetica */}
      {activeDoc ? (
        <Card glass glow className={`s-quadro ${estilos.proximo}`}>
          <div className={estilos.emblema} aria-hidden="true">
            <Emblem />
          </div>
          <div className={estilos.proximoTexto}>
            <span className="s-rotulo">
              <ArrowRight size={14} aria-hidden="true" /> [ Próximo ato imediato ]
            </span>
            <p className={estilos.proximoAto}>{activeDoc.structured.next_act}</p>
            <span className="s-legenda">
              {activeDoc.path.split('/').pop()} · v{activeDoc.version ?? 1} · {activeDoc.repo}
            </span>
          </div>
          <Button variant="secondary" size="sm" onClick={handleOpenResumeModal}>
            Criar Packet
          </Button>
        </Card>
      ) : null}

      {/* Linha do tempo dos documentos à esquerda, documento aberto à direita */}
      <div className={estilos.grade}>
        <Card glass className={`s-quadro ${estilos.lista}`}>
          <div className={estilos.listaTopo}>
            <span className="s-rotulo">
              <BookOpen size={14} aria-hidden="true" /> [ Documentos · {filteredDocs.length} ]
            </span>
            <span className="s-legenda">{repos.length - 1} repositório(s)</span>
          </div>
          <label className="s-busca">
            <Search size={14} aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar em arquivos, resumo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar documentos de continuidade"
            />
          </label>
          <div className={`s-segmento ${estilos.repos}`} role="group" aria-label="Repositório">
            {repos.map((repo) => (
              <button key={repo} type="button" onClick={() => setSelectedRepo(repo)} aria-pressed={selectedRepo === repo}>
                {repo}
              </button>
            ))}
          </div>

          {filteredDocs.length === 0 ? (
            <p className="s-legenda">Nenhum documento encontrado.</p>
          ) : (
            <ol className={estilos.trilha}>
              {filteredDocs.map((doc) => {
                const isSelected = activeDoc?.id === doc.id;
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      className={estilos.marco}
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => setSelectedDocId(doc.id)}
                    >
                      <span className={estilos.marcoTopo}>
                        <span className={estilos.marcoNome}>{doc.path.split('/').pop()}</span>
                        <span className={estilos.tipo}>{doc.kind}</span>
                      </span>
                      <span className={estilos.marcoResumo}>{doc.structured.summary}</span>
                      <span className={estilos.marcoPe}>
                        <span>v{doc.version ?? 1}</span>
                        <span>{new Date(doc.created_at).toLocaleDateString('pt-BR')}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>

        {activeDoc ? (
          <Card glass className={`s-quadro ${estilos.leitor}`}>
            <Tabs value={activeTab} defaultValue="structured" onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
              <div className={estilos.leitorTopo}>
                <div className={estilos.leitorTitulo}>
                  <span className={estilos.caminho}>
                    <FileCode size={16} aria-hidden="true" />
                    {activeDoc.path}
                  </span>
                  <span className={estilos.meta}>
                    <span>Autor: {activeDoc.authored_by || activeDoc.saved_by || 'não informado'}</span>
                    <span>Hash: {activeDoc.content_hash.slice(0, 8)}...</span>
                    {activeDoc.commit_sha && <span>Commit: {activeDoc.commit_sha}</span>}
                  </span>
                </div>
                <TabsList aria-label="Ver o documento como">
                  <TabTrigger value="structured">Estruturado</TabTrigger>
                  <TabTrigger value="markdown">Markdown</TabTrigger>
                  <TabTrigger value="diff">
                    <Split size={14} aria-hidden="true" />
                    Diff Versões
                  </TabTrigger>
                </TabsList>
              </div>

              <TabContent value="structured">
                <div className={estilos.estruturado}>
                  <section>
                    <span className="s-rotulo">[ Resumo da sessão ]</span>
                    <p className={estilos.resumo}>{activeDoc.structured.summary}</p>
                  </section>

                  <div className={estilos.colunas}>
                    <section className={estilos.bloco} data-tom="ok">
                      <span className={estilos.blocoTitulo}>
                        <CheckCircle2 size={15} aria-hidden="true" />
                        Concluído ({activeDoc.structured.done?.length || 0})
                      </span>
                      <ul>
                        {activeDoc.structured.done?.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </section>

                    <section className={estilos.bloco} data-tom="warm">
                      <span className={estilos.blocoTitulo}>
                        <AlertTriangle size={15} aria-hidden="true" />
                        Não Feito / Pendente ({activeDoc.structured.not_done?.length || 0})
                      </span>
                      {activeDoc.structured.not_done && activeDoc.structured.not_done.length > 0 ? (
                        <ul>
                          {activeDoc.structured.not_done.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="s-legenda">Nenhum item pendente anotado.</p>
                      )}
                    </section>

                    <section className={estilos.bloco} data-tom="danger">
                      <span className={estilos.blocoTitulo}>
                        <ShieldAlert size={15} aria-hidden="true" />
                        Riscos Mapeados
                      </span>
                      {activeDoc.structured.risks && activeDoc.structured.risks.length > 0 ? (
                        <ul>
                          {activeDoc.structured.risks.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="s-legenda">Zero riscos críticos apontados.</p>
                      )}
                    </section>

                    <section className={estilos.bloco}>
                      <span className={estilos.blocoTitulo}>
                        <GitBranch size={15} aria-hidden="true" />
                        Estado do Git Registrado
                      </span>
                      <pre className={estilos.git}>{activeDoc.structured.git_state || 'Estado limpo'}</pre>
                    </section>
                  </div>

                  {activeDoc.structured.key_files && activeDoc.structured.key_files.length > 0 && (
                    <section>
                      <span className="s-rotulo">
                        <FileText size={14} aria-hidden="true" /> [ Arquivos-chave tocados ]
                      </span>
                      <div className={estilos.arquivos}>
                        {activeDoc.structured.key_files.map((file, i) => (
                          <span key={i} className={estilos.arquivo}>
                            {file}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </TabContent>

              <TabContent value="markdown">
                <pre className={estilos.markdown}>
                  {activeDoc.content_md === undefined
                    ? detalheErro
                      ? `Não foi possível carregar o texto: ${detalheErro}`
                      : 'Carregando o texto completo…'
                    : activeDoc.content_md || 'Documento sem texto em Markdown bruto.'}
                </pre>
              </TabContent>

              <TabContent value="diff">{renderDiff(activeDoc.previous_version_md, activeDoc.content_md)}</TabContent>
            </Tabs>
          </Card>
        ) : (
          <Card glass className="s-quadro">
            <p className="s-legenda">Selecione um documento de continuidade na lista à esquerda.</p>
          </Card>
        )}
      </div>

      </>
      )}

      {/* Modal: "Retomar com outro agente" (cria rascunho de Task Packet em POST /packets) */}
      {isResumeModalOpen && generatedPacket && activeDoc && (
        <Dialog
          open={isResumeModalOpen}
          onOpenChange={(open) => setIsResumeModalOpen(open)}
          title="Retomar com outro agente"
          description="Monta um Task Packet (a2a.packet.v1) e cria o rascunho na API; o despacho continua sendo um passo separado."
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
                    onClick={() => setTargetTool(item.id as typeof targetTool)}
                    aria-pressed={targetTool === item.id}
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

            {/* Projeto e commit de referência */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="packet-projeto" className="text-xs font-medium text-zinc-300 block mb-1.5">
                  Projeto do packet:
                </label>
                <select
                  id="packet-projeto"
                  value={packetProject}
                  onChange={(e) => setPacketProject(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-md p-2 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="">Escolha o projeto…</option>
                  {projetos.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.name} ({p.slug})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="packet-commit" className="text-xs font-medium text-zinc-300 block mb-1.5">
                  Commit de referência:
                </label>
                <input
                  id="packet-commit"
                  type="text"
                  value={packetCommit}
                  onChange={(e) => setPacketCommit(e.target.value)}
                  placeholder="7 a 40 caracteres hexadecimais"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-md p-2 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Ajuste do Próximo Ato */}
            <div>
              <label htmlFor="packet-objetivo" className="text-xs font-medium text-zinc-300 block mb-1.5">
                Objetivo Imediato (extraído do Próximo Ato):
              </label>
              <textarea
                id="packet-objetivo"
                value={customNextAct}
                onChange={(e) => setCustomNextAct(e.target.value)}
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-md p-2.5 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Preview do Packet (JSON) e conferência */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-zinc-300 font-mono">
                  Payload JSON (a2a.packet.v1) — {generatedPacket.code}
                </span>
                <span
                  className={`text-[11px] font-mono ${problemasDoPacket.length === 0 ? 'text-emerald-400' : 'text-amber-400'}`}
                >
                  {problemasDoPacket.length === 0 ? 'Conferido: pronto para criar' : `${problemasDoPacket.length} pendência(s)`}
                </span>
              </div>
              {problemasDoPacket.length > 0 ? (
                <ul className="mb-2 text-xs text-amber-300 list-disc pl-5 space-y-0.5">
                  {problemasDoPacket.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              ) : null}
              <pre className="p-3 bg-black/80 rounded-md border border-zinc-800 text-xs font-mono text-zinc-300 whitespace-pre-wrap overflow-x-auto max-h-48 leading-relaxed">
                {JSON.stringify(generatedPacket, null, 2)}
              </pre>
            </div>

            {rascunhoErro ? (
              <p role="alert" className="text-xs text-rose-400">
                Não foi possível criar o rascunho: {rascunhoErro}
              </p>
            ) : null}
            {rascunhoCriado ? (
              <p role="status" className="text-xs text-emerald-400">
                Rascunho criado: {rascunhoCriado.code} ({rascunhoCriado.status}).
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-zinc-800 gap-2">
            <span className="text-xs text-zinc-400">O rascunho fica disponível em Tarefas e no chat.</span>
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
                onClick={handleCreateDraft}
                disabled={criando || problemasDoPacket.length > 0 || !!rascunhoCriado}
              >
                {criando ? 'Criando…' : 'Criar rascunho'}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setIsResumeModalOpen(false)}>
                Fechar
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
