'use client';

// Área "Proposta" na gaveta do negócio do CRM (C4, pedido do Gabriel em 2026-10-30). Muda com a etapa da esteira:
// briefing em Entrada e Em contato, proposta completa em Follow-up e Em proposta, contrato quando o negócio é ganho.
// Campos do método (com as execuções principais do escopo), entradas extras (texto, ditado, arquivo de áudio
// transcrito, documento) e a geração pela frota (Task Giver e Workers gratuitos, sem API paga), com o histórico de versões e os links do Drive. Nada vai ao cliente.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Button, Seletor, useToast } from '@painel/ui';
import {
  AudioLines,
  ExternalLink,
  FileText,
  FileUp,
  Loader2,
  MessageSquareText,
  Mic,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useResource } from '../../../lib/use-resource';
import { mensagemDeErro } from '../../../lib/http';
import { transcreverGravacao, useDitado } from '../../../lib/use-ditado';
import { subirAnexo, tamanhoLegivel } from '../../chat/lib/anexos';
import { formatarFaixa, tempoRelativo } from '../api';
import { useAtualizarAoVivo } from '../hooks';
import type { NegocioDoCrm, TipoDeTicket } from '../types';
import {
  DESCRICAO_DA_FASE,
  EXECUCAO_VAZIA,
  NOME_DO_ESTADO,
  emAndamento,
  buscarProposta,
  camposDaFase,
  camposParaGravar,
  execucaoCompleta,
  faseDoNegocio,
  gerarProposta,
  lerExecucoes,
  salvarProposta,
  textosDosCampos,
  type Entrada,
  type Execucao,
  type PacoteDaProposta,
  type TipoDeProposta,
} from './campos';
import styles from '../clientes.module.css';
import p from './proposta.module.css';

/** Áudio vai inteiro para a transcrição pela Vercel (corpo de até ~4,5 MB). */
const MAX_AUDIO = 4 * 1024 * 1024;

const ICONE_DA_ENTRADA = { text: MessageSquareText, audio: AudioLines, document: FileText } as const;
const NOME_DA_ENTRADA = { text: 'texto', audio: 'áudio transcrito', document: 'documento' } as const;

export function AreaDaProposta({ negocio }: { negocio: NegocioDoCrm }) {
  const toast = useToast();
  const load = useCallback((signal: AbortSignal) => buscarProposta(negocio.id, signal), [negocio.id]);
  const recurso = useResource<PacoteDaProposta>({ load, key: negocio.id });
  useAtualizarAoVivo(recurso.refresh, ['client']);
  const pacote = recurso.data;
  const fase = faseDoNegocio(negocio.stage, negocio.outcome);

  const [kind, setKind] = useState<TipoDeProposta>('facilitada');
  const [textos, setTextos] = useState<Record<string, string>>(() => textosDosCampos({}));
  const [execucoes, setExecucoes] = useState<Execucao[]>(() => [{ ...EXECUCAO_VAZIA }]);
  const [base, setBase] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [novoTexto, setNovoTexto] = useState('');
  const [ocupado, setOcupado] = useState<string | null>(null);
  const arquivoDeAudio = useRef<HTMLInputElement>(null);
  const arquivoDeDocumento = useRef<HTMLInputElement>(null);

  const assinatura = (k: TipoDeProposta, t: Record<string, string>, e: Execucao[]) => JSON.stringify([k, camposParaGravar(t, e)]);
  const mudou = !!pacote && assinatura(kind, textos, execucoes) !== base;

  // Carrega o que está no banco; enquanto não há edição, acompanha as mudanças (outra aba).
  useEffect(() => {
    if (!pacote || (base !== '' && mudou)) return;
    const k = pacote.proposal.kind;
    const t = textosDosCampos(pacote.proposal.fields);
    const e = lerExecucoes(pacote.proposal.fields);
    setKind(k);
    setTextos(t);
    setExecucoes(e.length ? e : [{ ...EXECUCAO_VAZIA }]);
    setBase(assinatura(k, t, e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pacote?.proposal.updated_at, pacote?.proposal.kind]);

  async function gravar(silencioso = false): Promise<boolean> {
    setSalvando(true);
    try {
      await salvarProposta(negocio.id, { kind, fields: camposParaGravar(textos, execucoes) });
      setBase(assinatura(kind, textos, execucoes));
      if (!silencioso) toast.toast({ variant: 'ok', title: 'Campos da proposta salvos', description: negocio.client.name });
      recurso.refresh();
      return true;
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não salvei os campos', description: mensagemDeErro(err) });
      return false;
    } finally {
      setSalvando(false);
    }
  }

  async function acrescentar(entrada: Omit<Entrada, 'id' | 'created_at'>, titulo: string) {
    try {
      await salvarProposta(negocio.id, { add_input: entrada });
      toast.toast({ variant: 'ok', title: titulo, description: 'Vai junto na próxima geração.' });
      recurso.refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não guardei a entrada', description: mensagemDeErro(err) });
    }
  }

  async function tirar(id: string) {
    try {
      await salvarProposta(negocio.id, { remove_input: id });
      recurso.refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não tirei a entrada', description: mensagemDeErro(err) });
    }
  }

  const ditado = useDitado({
    aoTerminar: (texto) => {
      if (texto.trim()) void acrescentar({ kind: 'audio', text: texto.trim(), nome: 'ditado no painel' }, 'Áudio transcrito');
    },
  });

  async function enviarAudio(arquivo: File) {
    if (arquivo.size > MAX_AUDIO) {
      toast.toast({ variant: 'danger', title: 'Áudio grande demais', description: `${arquivo.name} tem ${tamanhoLegivel(arquivo.size)}; o limite é 4 MB.` });
      return;
    }
    setOcupado(`Transcrevendo ${arquivo.name}…`);
    try {
      const texto = await transcreverGravacao(arquivo);
      if (!texto.trim()) throw new Error('A transcrição voltou vazia.');
      await acrescentar({ kind: 'audio', text: texto.trim(), nome: arquivo.name, tipo: arquivo.type, tamanho: arquivo.size }, 'Áudio transcrito');
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não transcrevi o áudio', description: mensagemDeErro(err) });
    } finally {
      setOcupado(null);
    }
  }

  async function enviarDocumento(arquivo: File) {
    setOcupado(`Enviando ${arquivo.name}… 0%`);
    try {
      const a = await subirAnexo(arquivo, (x) => setOcupado(`Enviando ${arquivo.name}… ${Math.round(x * 100)}%`));
      await acrescentar({ kind: 'document', url: a.url, nome: a.nome, tipo: a.tipo, tamanho: a.tamanho }, 'Documento anexado');
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não anexei o documento', description: mensagemDeErro(err) });
    } finally {
      setOcupado(null);
    }
  }

  async function gerar() {
    if (mudou && !(await gravar(true))) return;
    setGerando(true);
    try {
      const r = await gerarProposta(negocio.id);
      toast.toast({
        variant: 'ok',
        title: `Frota: ${r.kind === 'contrato' ? 'contrato' : 'proposta'} ${r.number} v${r.version}`,
        description: `O pedido foi para ${r.director_name ?? 'o Task Giver'}, que usa Workers gratuitos. Quando o conteúdo chegar, o painel gera o .docx e o Google Doc na pasta 02 do cliente; nada vai ao cliente.`,
      });
      recurso.refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'A frota não recebeu o pedido', description: mensagemDeErro(err) });
    } finally {
      setGerando(false);
    }
  }

  const campos = camposDaFase(fase);
  const completa = execucaoCompleta(fase);
  const podeGerar = fase === 'completa' || fase === 'contrato';
  const montando = pacote?.versions.some((v) => emAndamento(v.status)) ?? false;
  const editavel = fase !== 'encerrada';
  const referencia = pacote
    ? formatarFaixa(pacote.deal.ticket_ref_min_cents, pacote.deal.ticket_ref_max_cents, pacote.deal.ticket_kind as TipoDeTicket)
    : null;

  return (
    <section className={`${styles.painel} ${p.area}`} aria-label="Proposta do negócio">
      <div className={p.cabecalho}>
        <h3 className={styles.painelTitulo}>Proposta</h3>
        <span className={p.fase}>{fase === 'briefing' ? 'briefing' : fase === 'contrato' ? 'contrato' : fase === 'encerrada' ? 'encerrada' : 'proposta'}</span>
        <span className={styles.painelNota}>{DESCRICAO_DA_FASE[fase]}</span>
      </div>

      {!pacote ? (
        <div className={styles.vazio}>{recurso.error ? `Não consegui ler a proposta: ${recurso.error}` : 'Carregando a proposta…'}</div>
      ) : (
        <>
          <dl className={p.cadastro} aria-label="Do cadastro (edite na ficha da empresa)">
            <div>
              <dt>Razão social</dt>
              <dd>{pacote.client.legal_name || <span className={p.falta}>falta</span>}</dd>
            </div>
            <div>
              <dt>CNPJ</dt>
              <dd>{pacote.client.cnpj || <span className={p.falta}>falta</span>}</dd>
            </div>
            <div>
              <dt>Quem decide</dt>
              <dd>{pacote.deal.decision_maker || <span className={p.falta}>falta</span>}</dd>
            </div>
            <div>
              <dt>Referência</dt>
              <dd>{referencia ?? <span className={p.falta}>sem estimativa</span>}</dd>
            </div>
            <Link href={`/clientes/${encodeURIComponent(pacote.client.slug)}`} className={`${styles.filtro} ${p.ficha}`}>
              Editar na ficha <ExternalLink size={12} aria-hidden="true" />
            </Link>
          </dl>

          {editavel ? (
            <form
              className={styles.formulario}
              aria-label="Campos da proposta"
              onSubmit={(e) => {
                e.preventDefault();
                void gravar();
              }}
            >
              <div className={styles.campos}>
                {podeGerar ? (
                  <label className={styles.campo}>
                    <span className={styles.rotulo}>Tipo</span>
                    <Seletor
                      className={styles.selecao}
                      valor={kind}
                      opcoes={[
                        { valor: 'facilitada', rotulo: 'Proposta facilitada' },
                        { valor: 'contrato', rotulo: 'Contrato de serviços' },
                      ]}
                      aoMudar={(v) => setKind(v as TipoDeProposta)}
                    />
                  </label>
                ) : null}

                <fieldset className={`${styles.campoInteiro} ${p.execucoes}`}>
                  <legend className={styles.rotulo}>Execuções principais do escopo</legend>
                  <p className={styles.painelNota}>
                    Cada frente de trabalho que a Sintetica vai executar{completa ? ', com a fase ou o prazo e o valor separado quando houver' : ''}. O Vega monta o escopo a partir delas.
                  </p>
                  {execucoes.map((ex, i) => (
                    <div key={i} className={`${p.execucao} ${completa ? p.execucaoCompleta : ''}`}>
                      <input
                        className={`${styles.entrada} ${p.exNome}`}
                        aria-label={`Execução ${i + 1}: nome`}
                        placeholder="Ex.: Agente de atendimento no WhatsApp"
                        value={ex.nome}
                        onChange={(e) => setExecucoes((l) => l.map((x, j) => (j === i ? { ...x, nome: e.target.value } : x)))}
                      />
                      <input
                        className={`${styles.entrada} ${p.exDesc}`}
                        aria-label={`Execução ${i + 1}: o que entrega`}
                        placeholder="O que entrega (ex.: responde 24 h e qualifica)"
                        value={ex.descricao}
                        onChange={(e) => setExecucoes((l) => l.map((x, j) => (j === i ? { ...x, descricao: e.target.value } : x)))}
                      />
                      {completa ? (
                        <>
                          <input
                            className={`${styles.entrada} ${p.exFase}`}
                            aria-label={`Execução ${i + 1}: fase ou prazo`}
                            placeholder="Fase/prazo"
                            value={ex.fase}
                            onChange={(e) => setExecucoes((l) => l.map((x, j) => (j === i ? { ...x, fase: e.target.value } : x)))}
                          />
                          <input
                            className={`${styles.entrada} ${p.exValor}`}
                            aria-label={`Execução ${i + 1}: valor separado`}
                            placeholder="Valor (opcional)"
                            value={ex.valor}
                            onChange={(e) => setExecucoes((l) => l.map((x, j) => (j === i ? { ...x, valor: e.target.value } : x)))}
                          />
                        </>
                      ) : null}
                      <button
                        type="button"
                        className={p.tirar}
                        aria-label={`Tirar a execução ${i + 1}`}
                        onClick={() => setExecucoes((l) => (l.length > 1 ? l.filter((_, j) => j !== i) : [{ ...EXECUCAO_VAZIA }]))}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  <div>
                    <Button type="button" size="sm" variant="ghost" icon={<Plus size={14} />} onClick={() => setExecucoes((l) => [...l, { ...EXECUCAO_VAZIA }])}>
                      Mais uma execução
                    </Button>
                  </div>
                </fieldset>

                {campos.map((c) => (
                  <label key={c.chave} className={`${styles.campo} ${c.longo ? styles.campoInteiro : ''}`}>
                    <span className={styles.rotulo}>{c.rotulo}</span>
                    {c.longo ? (
                      <textarea
                        className={`${styles.areaTexto} ${p.areaCurta}`}
                        placeholder={c.dica}
                        value={textos[c.chave] ?? ''}
                        onChange={(e) => setTextos((t) => ({ ...t, [c.chave]: e.target.value }))}
                      />
                    ) : (
                      <input
                        className={styles.entrada}
                        placeholder={c.dica}
                        value={textos[c.chave] ?? ''}
                        onChange={(e) => setTextos((t) => ({ ...t, [c.chave]: e.target.value }))}
                      />
                    )}
                  </label>
                ))}
              </div>
              <div className={styles.linhaDeAcoes}>
                <span className={styles.painelNota} style={{ marginRight: 'auto' }}>
                  {mudou ? 'Há mudanças não salvas.' : pacote.proposal.updated_at ? `Salvo ${tempoRelativo(pacote.proposal.updated_at)}` : 'Nada salvo ainda.'}
                </span>
                <Button type="submit" size="sm" variant="ghost" icon={<Save size={14} />} loading={salvando} disabled={!mudou}>
                  Salvar campos
                </Button>
              </div>
            </form>
          ) : null}

          <div className={p.bloco} aria-label="Entradas extras">
            <span className={styles.rotulo}>Entradas extras para a frota</span>
            {pacote.proposal.inputs.length ? (
              <ul className={p.entradas}>
                {pacote.proposal.inputs.map((e) => {
                  const Icone = ICONE_DA_ENTRADA[e.kind];
                  return (
                    <li key={e.id} className={p.entradaItem}>
                      <Icone size={15} aria-hidden="true" />
                      <div className={p.entradaTexto}>
                        <span className={p.entradaTipo}>
                          {NOME_DA_ENTRADA[e.kind]}
                          {e.nome ? ` · ${e.nome}` : ''} · {tempoRelativo(e.created_at)}
                        </span>
                        {e.kind === 'document' && e.url ? (
                          <a href={e.url} target="_blank" rel="noreferrer noopener" className={p.link}>
                            Abrir {e.tamanho ? `(${tamanhoLegivel(e.tamanho)})` : ''}
                          </a>
                        ) : (
                          <span className={p.citacao}>{e.text}</span>
                        )}
                      </div>
                      {editavel ? (
                        <button type="button" className={p.tirar} aria-label="Tirar esta entrada" onClick={() => void tirar(e.id)}>
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className={styles.vazio}>Nenhuma entrada. Texto, áudio e documentos daqui vão junto com o contexto do cliente.</div>
            )}
            {editavel ? (
              <>
                <textarea
                  className={`${styles.areaTexto} ${p.areaCurta}`}
                  aria-label="Texto para a frota"
                  placeholder="Um recado para quem monta a proposta: o que o cliente disse, o que destacar, o combinado na reunião…"
                  value={novoTexto}
                  onChange={(e) => setNovoTexto(e.target.value)}
                />
                <div className={p.acoesDaEntrada}>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    icon={<MessageSquareText size={14} />}
                    disabled={!novoTexto.trim()}
                    onClick={() => {
                      const t = novoTexto.trim();
                      setNovoTexto('');
                      void acrescentar({ kind: 'text', text: t }, 'Texto guardado');
                    }}
                  >
                    Guardar texto
                  </Button>
                  {ditado.disponivel ? (
                    <Button
                      type="button"
                      size="sm"
                      variant={ditado.estado === 'parado' ? 'ghost' : 'primary'}
                      icon={ditado.estado === 'transcrevendo' ? <Loader2 size={14} className={p.girando} /> : <Mic size={14} />}
                      onClick={() => ditado.alternar()}
                    >
                      {ditado.estado === 'ouvindo' ? 'Parar e transcrever' : ditado.estado === 'transcrevendo' ? 'Transcrevendo…' : 'Ditar'}
                    </Button>
                  ) : null}
                  <Button type="button" size="sm" variant="ghost" icon={<AudioLines size={14} />} disabled={!!ocupado} onClick={() => arquivoDeAudio.current?.click()}>
                    Enviar áudio
                  </Button>
                  <Button type="button" size="sm" variant="ghost" icon={<FileUp size={14} />} disabled={!!ocupado} onClick={() => arquivoDeDocumento.current?.click()}>
                    Enviar documento
                  </Button>
                  <input
                    ref={arquivoDeAudio}
                    type="file"
                    accept="audio/*,.ogg,.opus,.m4a,.mp3,.wav,.webm"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) void enviarAudio(f);
                    }}
                  />
                  <input
                    ref={arquivoDeDocumento}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.md,.csv,.xlsx,.pptx,image/*"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) void enviarDocumento(f);
                    }}
                  />
                </div>
                {ocupado || ditado.erro ? <span className={styles.painelNota}>{ocupado ?? ditado.erro}</span> : null}
              </>
            ) : null}
          </div>

          {podeGerar ? (
            <div className={p.gerar}>
              <span className={styles.painelNota}>
                A frota (Task Giver e Workers gratuitos) lê os campos, as entradas, o contexto e a pesquisa do cliente e as propostas antigas, e entrega o conteúdo. O painel gera o .docx e o Google Doc na pasta 02 como RASCUNHO, sem gastar a API. Nada vai ao cliente.
              </span>
              <Button size="sm" icon={<Sparkles size={14} />} loading={gerando} disabled={montando || salvando} onClick={() => void gerar()}>
                {montando ? 'A frota está montando…' : kind === 'contrato' ? 'Gerar contrato' : 'Gerar proposta'}
              </Button>
            </div>
          ) : null}

          <div className={p.bloco} aria-label="Versões geradas">
            <span className={styles.rotulo}>Versões</span>
            {pacote.versions.length ? (
              <ol className={p.versoes}>
                {pacote.versions.map((v) => (
                  <li key={v.id} className={p.versao}>
                    <div className={p.versaoTopo}>
                      <strong className={p.numero}>
                        {v.number} · v{v.version}
                      </strong>
                      <span className={`${p.estado} ${p[`estado_${v.status}`] ?? ''}`}>
                        {emAndamento(v.status) ? <Loader2 size={11} className={p.girando} aria-hidden="true" /> : null}
                        {NOME_DO_ESTADO[v.status]}
                      </span>
                      <span className={styles.painelNota}>
                        {v.kind === 'contrato' ? 'contrato' : 'facilitada'} · {tempoRelativo(v.finished_at ?? v.created_at)}
                      </span>
                    </div>
                    {emAndamento(v.status) && (v.stage || v.director) ? (
                      <span className={styles.painelNota}>
                        {v.director ? `com ${v.director}` : ''}
                        {v.director && v.stage ? ' · ' : ''}
                        {v.stage ?? ''}
                      </span>
                    ) : null}
                    {v.title ? <span className={p.versaoTitulo}>{v.title}</span> : null}
                    {v.summary ? <span className={styles.painelNota}>{v.summary}</span> : null}
                    {v.error ? <span className={p.erro}>{v.error}</span> : null}
                    <div className={p.links}>
                      {v.gdoc_url ? (
                        <a href={v.gdoc_url} target="_blank" rel="noreferrer noopener" className={styles.filtro}>
                          <FileText size={12} aria-hidden="true" /> Google Doc
                        </a>
                      ) : null}
                      {v.docx_url ? (
                        <a href={v.docx_url} target="_blank" rel="noreferrer noopener" className={styles.filtro}>
                          <FileText size={12} aria-hidden="true" /> .docx
                        </a>
                      ) : null}
                      {v.thread_id ? (
                        <Link href="/chat" className={styles.filtro}>
                          <Sparkles size={12} aria-hidden="true" /> Conversa no Chat
                        </Link>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className={styles.vazio}>{podeGerar ? 'Nenhuma versão ainda.' : 'As versões aparecem aqui quando o negócio chegar ao Follow-up.'}</div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
