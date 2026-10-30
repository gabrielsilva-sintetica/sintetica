'use client';

// Importar conversa do WhatsApp (pedido do Gabriel, 2026-10-30) em cada cliente e em cada projeto: escolher o destino,
// mandar o `.txt` ou o `.zip` exportado pelo WhatsApp ("Exportar conversa"), ver o progresso e o resultado (mensagens,
// participantes, período, resumo que foi para a memória do Vega). O .zip abre no navegador e só o texto sobe
// (whatsapp.ts). Se o backend não reconhecer quem somos nós na conversa, os participantes viram botões para marcar.
// `ConversasDoWhatsApp` lista as conversas de um destino na página dele. Sem a rota no ar, diz isso e não inventa nada.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Dialog, Seletor, useToast } from '@painel/ui';
import { FileArchive, MessageCircle, Upload } from 'lucide-react';
import { ApiError, isAbort, mensagemDeErro } from '../../lib/http';
import { tocarSom } from '../../lib/sons';
import { buscarCarteira, tempoRelativo } from './api';
import { buscarProjetos } from '../projetos/api';
import {
  definirNossosAutores,
  importarConversa,
  lerConversaExportada,
  listarConversas,
  periodoDaConversa,
  type ConversaDoWhatsApp,
  type DestinoDoWhatsApp,
  type ResultadoDaImportacao,
} from './whatsapp';
import w from './whatsapp.module.css';

export interface Destino {
  kind: DestinoDoWhatsApp;
  slug: string;
  nome: string;
}

const NOME_DO_DESTINO: Record<DestinoDoWhatsApp, string> = { client: 'Cliente', project: 'Projeto' };

type Etapa =
  | { tipo: 'escolher' }
  | { tipo: 'lendo' }
  | { tipo: 'pronto'; texto: string; nome: string; anexos: string[]; linhas: number }
  | { tipo: 'enviando'; enviadas: number; total: number }
  | { tipo: 'feito'; r: ResultadoDaImportacao }
  | { tipo: 'erro'; mensagem: string };

const tamanho = (bytes: number) => (bytes > 1_048_576 ? `${(bytes / 1_048_576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export function ImportarWhatsApp({
  destino,
  aberto,
  aoFechar,
  aoImportar,
}: {
  destino?: Destino;
  aberto: boolean;
  aoFechar: () => void;
  aoImportar?: (r: ResultadoDaImportacao) => void;
}) {
  const toast = useToast();
  const [tipo, setTipo] = useState<DestinoDoWhatsApp>(destino?.kind ?? 'client');
  const [slug, setSlug] = useState(destino?.slug ?? '');
  const [opcoes, setOpcoes] = useState<{ client: Destino[]; project: Destino[] } | null>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [etapa, setEtapa] = useState<Etapa>({ tipo: 'escolher' });
  const [arrastando, setArrastando] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  const controle = useRef<AbortController | null>(null);

  // ao abrir: volta ao começo e carrega as opções de destino (clientes e projetos)
  useEffect(() => {
    if (!aberto) return;
    setTipo(destino?.kind ?? 'client');
    setSlug(destino?.slug ?? '');
    setArquivo(null);
    setEtapa({ tipo: 'escolher' });
    const c = new AbortController();
    void Promise.allSettled([buscarCarteira(c.signal), buscarProjetos(c.signal)]).then(([cl, pr]) => {
      if (c.signal.aborted) return;
      setOpcoes({
        client: cl.status === 'fulfilled' ? cl.value.map((x) => ({ kind: 'client' as const, slug: x.slug, nome: x.name })) : [],
        project: pr.status === 'fulfilled' ? pr.value.projects.map((x) => ({ kind: 'project' as const, slug: x.slug, nome: x.name })) : [],
      });
    });
    return () => {
      c.abort();
      controle.current?.abort();
    };
  }, [aberto, destino?.kind, destino?.slug]);

  const lista = useMemo(() => {
    const l = opcoes?.[tipo] ?? [];
    // o destino de onde se abriu entra mesmo antes das opções chegarem
    return destino && destino.kind === tipo && !l.some((x) => x.slug === destino.slug) ? [destino, ...l] : l;
  }, [opcoes, tipo, destino]);
  const escolhido = lista.find((x) => x.slug === slug) ?? null;

  async function escolherArquivo(f: File | null | undefined) {
    if (!f) return;
    setArquivo(f);
    setEtapa({ tipo: 'lendo' });
    try {
      const { texto, nome, anexos } = await lerConversaExportada(f);
      const linhas = texto.split('\n').filter((l) => l.trim()).length;
      if (!linhas) throw new Error('O arquivo está vazio.');
      setEtapa({ tipo: 'pronto', texto, nome, anexos, linhas });
      tocarSom('encaixe');
    } catch (e) {
      setEtapa({ tipo: 'erro', mensagem: e instanceof Error ? e.message : 'Não consegui ler o arquivo.' });
    }
  }

  async function importar() {
    if (etapa.tipo !== 'pronto' || !escolhido) return;
    const c = new AbortController();
    controle.current = c;
    const { texto, nome, anexos } = etapa;
    setEtapa({ tipo: 'enviando', enviadas: 0, total: 1 });
    tocarSom('enviar');
    try {
      const r = await importarConversa(escolhido, { nome, texto, anexos }, (enviadas, total) => setEtapa({ tipo: 'enviando', enviadas, total }), c.signal);
      setEtapa({ tipo: 'feito', r });
      tocarSom('powerup');
      aoImportar?.(r);
    } catch (e) {
      if (isAbort(e)) return;
      const naoLigado = e instanceof ApiError && e.status === 404;
      setEtapa({
        tipo: 'erro',
        mensagem: naoLigado ? 'A importação de WhatsApp não respondeu no painel agora (rota não encontrada). Nada foi gravado.' : mensagemDeErro(e),
      });
      tocarSom('erro');
      if (!naoLigado) toast.toast({ variant: 'danger', title: 'A importação falhou', description: mensagemDeErro(e) });
    }
  }

  const ocupado = etapa.tipo === 'lendo' || etapa.tipo === 'enviando';
  const pct = etapa.tipo === 'enviando' ? Math.max(12, Math.round((etapa.enviadas / Math.max(1, etapa.total)) * 100)) : etapa.tipo === 'feito' ? 100 : 8;

  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => (a || ocupado ? undefined : aoFechar())}
      title="Importar conversa do WhatsApp"
      description="No WhatsApp: abra a conversa → Mais → Exportar conversa. Envie aqui o .zip ou o .txt; só o texto sobe."
    >
      <div className={w.corpo}>
        <div className={w.destino}>
          <label className={w.campo}>
            <span className={w.rotulo}>Destino</span>
            <Seletor
              valor={tipo}
              opcoes={(['client', 'project'] as const).map((k) => ({ valor: k, rotulo: NOME_DO_DESTINO[k] }))}
              aoMudar={(v) => {
                setTipo(v as DestinoDoWhatsApp);
                setSlug('');
              }}
              disabled={ocupado || etapa.tipo === 'feito'}
            />
          </label>
          <label className={`${w.campo} ${w.campoLargo}`}>
            <span className={w.rotulo}>{tipo === 'client' ? 'Qual cliente' : 'Qual projeto'}</span>
            <Seletor
              valor={slug}
              opcoes={lista.map((x) => ({ valor: x.slug, rotulo: x.nome }))}
              aoMudar={setSlug}
              placeholder={opcoes ? (lista.length ? 'Escolha…' : 'Nenhum encontrado') : 'Carregando…'}
              disabled={ocupado || etapa.tipo === 'feito'}
            />
          </label>
        </div>

        {etapa.tipo !== 'feito' ? (
          <div
            className={`${w.soltar} ${arrastando ? w.soltarAtivo : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setArrastando(true);
            }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e) => {
              e.preventDefault();
              setArrastando(false);
              if (!ocupado) void escolherArquivo(e.dataTransfer.files?.[0]);
            }}
          >
            <FileArchive size={22} aria-hidden="true" />
            {arquivo ? (
              <p className={w.arquivo}>
                <b>{arquivo.name}</b> · {tamanho(arquivo.size)}
                {etapa.tipo === 'pronto'
                  ? ` · ${etapa.linhas.toLocaleString('pt-BR')} linhas${etapa.nome !== arquivo.name ? ` em ${etapa.nome}` : ''}${etapa.anexos.length ? ` · ${etapa.anexos.length} anexos (só o nome)` : ''}`
                  : ''}
              </p>
            ) : (
              <p className={w.arquivo}>Arraste o arquivo aqui ou escolha no aparelho.</p>
            )}
            <input
              ref={entrada}
              type="file"
              accept=".txt,.zip,text/plain,application/zip,application/x-zip-compressed"
              className={w.escondido}
              onChange={(e) => {
                void escolherArquivo(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <Button variant="secondary" icon={<Upload size={14} />} onClick={() => entrada.current?.click()} disabled={ocupado}>
              {arquivo ? 'Trocar arquivo' : 'Escolher arquivo'}
            </Button>
          </div>
        ) : null}

        {ocupado || etapa.tipo === 'feito' ? (
          <div className={w.progresso} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Andamento da importação">
            <span className={w.barra}>
              <i style={{ width: `${pct}%` }} />
            </span>
            <span className={w.passo}>
              {etapa.tipo === 'lendo'
                ? 'Abrindo o arquivo…'
                : etapa.tipo === 'enviando'
                  ? etapa.total > 1
                    ? `Enviando parte ${Math.min(etapa.enviadas + 1, etapa.total)} de ${etapa.total}; o painel lê as mensagens e escreve o resumo…`
                    : 'O painel está lendo as mensagens e escrevendo o resumo…'
                  : 'Pronto: a conversa está no painel e o resumo foi para a memória do Vega.'}
            </span>
          </div>
        ) : null}

        {etapa.tipo === 'feito' ? <ResultadoDaImportacaoView r={etapa.r} destino={escolhido} /> : null}
        {etapa.tipo === 'erro' ? (
          <p className={w.erro} role="alert">
            {etapa.mensagem}
          </p>
        ) : null}

        <div className={w.acoes}>
          {etapa.tipo === 'feito' ? (
            <Button onClick={aoFechar}>Fechar</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={aoFechar} disabled={ocupado}>
                Cancelar
              </Button>
              <Button icon={<MessageCircle size={14} />} onClick={() => void importar()} disabled={etapa.tipo !== 'pronto' || !escolhido} loading={etapa.tipo === 'enviando'}>
                Importar{escolhido ? ` para ${escolhido.nome}` : ''}
              </Button>
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}

function ResultadoDaImportacaoView({ r, destino }: { r: ResultadoDaImportacao; destino: Destino | null }) {
  const toast = useToast();
  // quem é "nós" na conversa: o backend acerta pelo nome dos sócios; o Gabriel corrige tocando nos participantes
  const [nos, setNos] = useState<Set<string>>(() => new Set(r.participants.filter((p) => p.from_us).map((p) => p.name)));
  const [salvando, setSalvando] = useState(false);
  const mudou = r.participants.some((p) => p.from_us !== nos.has(p.name));
  async function salvarNos() {
    setSalvando(true);
    try {
      await definirNossosAutores(r.chat_id, [...nos]);
      tocarSom('sucesso');
      toast.toast({ variant: 'ok', title: 'Quem somos nós: salvo', description: 'As métricas da conversa já contam certo.' });
    } catch (e) {
      toast.toast({ variant: 'danger', title: 'Não salvei', description: mensagemDeErro(e) });
    } finally {
      setSalvando(false);
    }
  }
  return (
    <div className={w.resultado}>
      <p className={w.resultadoTitulo}>
        {r.messages.inserted.toLocaleString('pt-BR')} mensagens novas{destino ? ` em ${destino.nome}` : ''}
      </p>
      <dl className={w.numeros}>
        <div>
          <dt>Período</dt>
          <dd>{periodoDaConversa(r.period)}</dd>
        </div>
        <div>
          <dt>Lidas</dt>
          <dd>
            {r.messages.parsed.toLocaleString('pt-BR')}
            {r.messages.duplicates ? ` (${r.messages.duplicates} repetidas)` : ''}
          </dd>
        </div>
        <div>
          <dt>Conversa</dt>
          <dd title={r.title}>
            {r.title}
            {r.is_group ? ' · grupo' : ''}
          </dd>
        </div>
      </dl>
      {r.summary ? <p className={w.resumo}>{r.summary}</p> : null}
      {r.participants.length ? (
        <>
          <p className={w.rotulo}>Participantes: toque para marcar quem somos nós (sócios da Sintetica)</p>
          <ul className={w.participantes}>
            {[...r.participants]
              .sort((a, b) => b.messages - a.messages)
              .slice(0, 12)
              .map((p) => (
                <li key={p.name}>
                  <button
                    type="button"
                    className={w.participante}
                    aria-pressed={nos.has(p.name)}
                    onClick={() =>
                      setNos((s) => {
                        const n = new Set(s);
                        if (n.has(p.name)) n.delete(p.name);
                        else n.add(p.name);
                        return n;
                      })
                    }
                  >
                    <span>{p.name}</span>
                    <b>{p.messages.toLocaleString('pt-BR')}</b>
                    {nos.has(p.name) ? <em>nós</em> : null}
                  </button>
                </li>
              ))}
          </ul>
          {mudou ? (
            <Button variant="secondary" onClick={() => void salvarNos()} loading={salvando}>
              Salvar quem somos nós
            </Button>
          ) : null}
        </>
      ) : null}
      {r.warnings.length ? (
        <ul className={w.avisos}>
          {r.warnings.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Botão "Importar WhatsApp" com o diálogo, já apontado para um destino. */
export function BotaoImportarWhatsApp({
  destino,
  aoImportar,
  variante = 'secondary',
}: {
  destino?: Destino;
  aoImportar?: (r: ResultadoDaImportacao) => void;
  variante?: 'primary' | 'secondary' | 'ghost';
}) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Button
        variant={variante}
        icon={<MessageCircle size={14} />}
        onClick={() => {
          tocarSom('abrir');
          setAberto(true);
        }}
      >
        Importar WhatsApp
      </Button>
      <ImportarWhatsApp destino={destino} aberto={aberto} aoFechar={() => setAberto(false)} aoImportar={aoImportar} />
    </>
  );
}

/** As conversas de WhatsApp de um destino (cliente ou projeto), com o botão de importar. */
export function ConversasDoWhatsApp({ destino, aoImportar }: { destino: Destino; aoImportar?: () => void }) {
  const [estado, setEstado] = useState<{ ligado: boolean | null; lista: ConversaDoWhatsApp[]; erro: string | null }>({ ligado: null, lista: [], erro: null });
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    listarConversas({ kind: destino.kind, slug: destino.slug }, c.signal)
      .then((r) => setEstado({ ligado: r.ligado, lista: r.ligado ? r.dado : [], erro: null }))
      .catch((e) => !isAbort(e) && setEstado({ ligado: null, lista: [], erro: mensagemDeErro(e) }));
    return () => c.abort();
  }, [destino.kind, destino.slug, versao]);

  return (
    <section className={w.conversas} aria-label="Conversas do WhatsApp">
      <header className={w.conversasTopo}>
        <h3>
          <MessageCircle size={14} aria-hidden="true" /> WhatsApp
        </h3>
        <BotaoImportarWhatsApp
          destino={destino}
          variante="ghost"
          aoImportar={() => {
            setVersao((v) => v + 1);
            aoImportar?.();
          }}
        />
      </header>
      {estado.erro ? (
        <p className={w.nota}>Não consegui listar as conversas: {estado.erro}</p>
      ) : estado.ligado === null ? (
        <p className={w.nota}>Carregando…</p>
      ) : !estado.ligado ? (
        <p className={w.nota}>O WhatsApp não respondeu no painel agora; as conversas aparecem aqui quando ele voltar.</p>
      ) : estado.lista.length === 0 ? (
        <p className={w.nota}>Nenhuma conversa importada. Exporte a conversa no WhatsApp e importe aqui: o Vega passa a usar o que foi dito.</p>
      ) : (
        <ul className={w.listaDeImportacoes}>
          {estado.lista.map((c) => (
            <li key={c.id}>
              <span className={w.importacaoNome}>
                {c.title}
                {c.is_group ? ' · grupo' : ''}
              </span>
              <span className={w.importacaoMeta}>
                {c.message_count.toLocaleString('pt-BR')} mensagens · {periodoDaConversa({ from: c.first_message_at, to: c.last_message_at })}
                {c.last_from === 'them' ? ' · esperando a nossa resposta' : ''}
              </span>
              {c.last_message?.body ? (
                <span className={w.importacaoUltima}>
                  <b>{c.last_message.author}:</b> {c.last_message.body}
                </span>
              ) : null}
              <span className={w.importacaoQuando}>
                última {tempoRelativo(c.last_message_at)} · {c.source === 'import' ? `importada ${c.imports}×` : `ao vivo (${c.source})`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
