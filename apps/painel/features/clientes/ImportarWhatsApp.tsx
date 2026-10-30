'use client';

// Importar conversa do WhatsApp (pedido do Gabriel, 2026-10-30) em cada cliente e em cada projeto: escolher o destino,
// mandar o `.txt` ou o `.zip` exportado pelo WhatsApp ("Exportar conversa"), ver o progresso e o resultado (mensagens,
// participantes, período). O .zip abre no navegador e só o texto da conversa sobe (whatsapp.ts). `ConversasDoWhatsApp`
// lista as importações de um destino na página dele. Sem a rota do backend no ar, diz isso e não inventa nada.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Dialog, Seletor, useToast } from '@painel/ui';
import { FileArchive, MessageCircle, Upload } from 'lucide-react';
import { ApiError, isAbort, mensagemDeErro } from '../../lib/http';
import { tocarSom } from '../../lib/sons';
import { buscarCarteira, tempoRelativo } from './api';
import { buscarProjetos } from '../projetos/api';
import {
  buscarImportacao,
  enviarConversa,
  lerConversaExportada,
  listarImportacoes,
  periodoDaConversa,
  type DestinoDoWhatsApp,
  type Importacao,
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
  | { tipo: 'pronto'; texto: string; nome: string; linhas: number }
  | { tipo: 'enviando'; enviadas: number; total: number }
  | { tipo: 'processando'; importacao: Importacao }
  | { tipo: 'feito'; importacao: Importacao }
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
  aoImportar?: (i: Importacao) => void;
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
      const { texto, nome } = await lerConversaExportada(f);
      const linhas = texto.split('\n').filter((l) => l.trim()).length;
      if (!linhas) throw new Error('O arquivo está vazio.');
      setEtapa({ tipo: 'pronto', texto, nome, linhas });
      tocarSom('encaixe');
    } catch (e) {
      setEtapa({ tipo: 'erro', mensagem: e instanceof Error ? e.message : 'Não consegui ler o arquivo.' });
    }
  }

  async function importar() {
    if (etapa.tipo !== 'pronto' || !escolhido) return;
    const c = new AbortController();
    controle.current = c;
    const { texto, nome } = etapa;
    setEtapa({ tipo: 'enviando', enviadas: 0, total: 1 });
    tocarSom('enviar');
    try {
      let imp = await enviarConversa(escolhido, { nome, texto }, (enviadas, total) => setEtapa({ tipo: 'enviando', enviadas, total }), c.signal);
      // o backend pode ler na hora (done) ou depois (processing): acompanha até acabar, por até 2 minutos
      const limite = Date.now() + 120_000;
      while ((imp.status === 'receiving' || imp.status === 'processing') && Date.now() < limite && !c.signal.aborted) {
        setEtapa({ tipo: 'processando', importacao: imp });
        await new Promise((r) => window.setTimeout(r, 1500));
        imp = await buscarImportacao(imp.id, c.signal);
      }
      if (imp.status === 'failed') throw new Error(imp.error ?? 'O painel não conseguiu ler a conversa.');
      setEtapa({ tipo: 'feito', importacao: imp });
      tocarSom('powerup');
      aoImportar?.(imp);
    } catch (e) {
      if (isAbort(e)) return;
      const naoLigado = e instanceof ApiError && e.status === 404;
      setEtapa({
        tipo: 'erro',
        mensagem: naoLigado
          ? 'A ligação do WhatsApp com o painel ainda não está no ar (rota de importação). Nada foi enviado; tente de novo quando ela entrar.'
          : mensagemDeErro(e),
      });
      tocarSom('erro');
      if (!naoLigado) toast.toast({ variant: 'danger', title: 'A importação falhou', description: mensagemDeErro(e) });
    }
  }

  const ocupado = etapa.tipo === 'lendo' || etapa.tipo === 'enviando' || etapa.tipo === 'processando';
  const pct =
    etapa.tipo === 'enviando' ? Math.round((etapa.enviadas / Math.max(1, etapa.total)) * 80) : etapa.tipo === 'processando' ? 90 : etapa.tipo === 'feito' ? 100 : 0;

  return (
    <Dialog
      open={aberto}
      onOpenChange={(a) => (a || ocupado ? undefined : aoFechar())}
      title="Importar conversa do WhatsApp"
      description="No WhatsApp: abra a conversa → Mais → Exportar conversa (sem mídia). Envie aqui o .zip ou o .txt."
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
                {etapa.tipo === 'pronto' ? ` · ${etapa.linhas.toLocaleString('pt-BR')} linhas lidas${etapa.nome !== arquivo.name ? ` de ${etapa.nome}` : ''}` : ''}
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
              <i style={{ width: `${etapa.tipo === 'lendo' ? 8 : pct}%` }} />
            </span>
            <span className={w.passo}>
              {etapa.tipo === 'lendo'
                ? 'Abrindo o arquivo…'
                : etapa.tipo === 'enviando'
                  ? etapa.total > 1
                    ? `Enviando parte ${Math.min(etapa.enviadas + 1, etapa.total)} de ${etapa.total}…`
                    : 'Enviando a conversa…'
                  : etapa.tipo === 'processando'
                    ? `O painel está lendo as mensagens${etapa.importacao.messages ? ` (${etapa.importacao.messages.toLocaleString('pt-BR')} até agora)` : ''}…`
                    : 'Pronto.'}
            </span>
          </div>
        ) : null}

        {etapa.tipo === 'feito' ? <ResultadoDaImportacao i={etapa.importacao} destino={escolhido} /> : null}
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
              <Button icon={<MessageCircle size={14} />} onClick={() => void importar()} disabled={etapa.tipo !== 'pronto' || !escolhido} loading={etapa.tipo === 'enviando' || etapa.tipo === 'processando'}>
                Importar{escolhido ? ` para ${escolhido.nome}` : ''}
              </Button>
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}

function ResultadoDaImportacao({ i, destino }: { i: Importacao; destino: Destino | null }) {
  return (
    <div className={w.resultado}>
      <p className={w.resultadoTitulo}>
        {i.messages.toLocaleString('pt-BR')} mensagens importadas{destino ? ` para ${destino.nome}` : ''}
      </p>
      <dl className={w.numeros}>
        <div>
          <dt>Período</dt>
          <dd>{periodoDaConversa(i)}</dd>
        </div>
        <div>
          <dt>Participantes</dt>
          <dd>{i.participants.length}</dd>
        </div>
        <div>
          <dt>Arquivo</dt>
          <dd title={i.file_name}>{i.file_name}</dd>
        </div>
      </dl>
      {i.participants.length ? (
        <ul className={w.participantes}>
          {[...i.participants]
            .sort((a, b) => b.messages - a.messages)
            .slice(0, 8)
            .map((p) => (
              <li key={p.name}>
                <span>{p.name}</span>
                <b>{p.messages.toLocaleString('pt-BR')}</b>
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Botão "Importar conversa do WhatsApp" com o diálogo, já apontado para um destino. */
export function BotaoImportarWhatsApp({
  destino,
  aoImportar,
  variante = 'secondary',
}: {
  destino?: Destino;
  aoImportar?: (i: Importacao) => void;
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

/** As conversas de WhatsApp importadas para um destino (cliente ou projeto), com o botão de importar. */
export function ConversasDoWhatsApp({ destino }: { destino: Destino }) {
  const [estado, setEstado] = useState<{ ligado: boolean | null; lista: Importacao[]; erro: string | null }>({ ligado: null, lista: [], erro: null });
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    listarImportacoes(destino.kind, destino.slug, c.signal)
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
        <BotaoImportarWhatsApp destino={destino} variante="ghost" aoImportar={() => setVersao((v) => v + 1)} />
      </header>
      {estado.erro ? (
        <p className={w.nota}>Não consegui listar as conversas: {estado.erro}</p>
      ) : estado.ligado === null ? (
        <p className={w.nota}>Carregando…</p>
      ) : !estado.ligado ? (
        <p className={w.nota}>A ligação do WhatsApp com o painel ainda não está no ar; as conversas importadas aparecem aqui quando ela entrar.</p>
      ) : estado.lista.length === 0 ? (
        <p className={w.nota}>Nenhuma conversa importada. Exporte a conversa no WhatsApp e importe aqui: o Vega passa a usar o que foi dito.</p>
      ) : (
        <ul className={w.listaDeImportacoes}>
          {estado.lista.map((i) => (
            <li key={i.id}>
              <span className={w.importacaoNome}>{i.file_name}</span>
              <span className={w.importacaoMeta}>
                {i.status === 'done'
                  ? `${i.messages.toLocaleString('pt-BR')} mensagens · ${i.participants.length} participantes · ${periodoDaConversa(i)}`
                  : i.status === 'failed'
                    ? `falhou${i.error ? `: ${i.error}` : ''}`
                    : 'lendo…'}
              </span>
              <span className={w.importacaoQuando}>importada {tempoRelativo(i.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
