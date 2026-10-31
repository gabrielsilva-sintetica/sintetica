'use client';

// Anexos no campo de mensagem, compartilhados pelo Chat e pelo Vega flutuante: o arquivo sobe direto no Storage assim
// que entra (clipe, arrastar ou colar), com progresso; o envio espera a subida e leva só os endereços.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, FileText, X } from 'lucide-react';
import { MAX_ANEXOS, ehImagem, subirAnexo, tamanhoLegivel, type AnexoEnviado } from '../lib/anexos';
import c from '../chat.module.css';

export interface AnexoNoCampo {
  id: string;
  nome: string;
  tipo: string;
  tamanho: number;
  /** prévia local da imagem (object URL), solta quando o anexo sai do campo */
  previa?: string;
  progresso: number;
  estado: 'subindo' | 'pronto' | 'erro';
  erro?: string;
  enviado?: AnexoEnviado;
  controle: AbortController;
}

let proximoId = 0;

const nomeDoColado = (tipo: string) =>
  `colado-${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.${tipo.split('/')[1] || 'png'}`;

export function useAnexosDoCampo() {
  const [anexos, setAnexos] = useState<AnexoNoCampo[]>([]);
  const ref = useRef(anexos);
  ref.current = anexos;

  // Ao desmontar: cancela subidas e solta as prévias.
  useEffect(
    () => () => {
      for (const a of ref.current) {
        a.controle.abort();
        if (a.previa) URL.revokeObjectURL(a.previa);
      }
    },
    [],
  );

  const alterar = (id: string, f: (a: AnexoNoCampo) => AnexoNoCampo) => setAnexos((l) => l.map((a) => (a.id === id ? f(a) : a)));

  const adicionar = useCallback((lista: FileList | File[]) => {
    const arquivos = Array.from(lista).slice(0, Math.max(0, MAX_ANEXOS - ref.current.length));
    if (!arquivos.length) return;
    const novos = arquivos.map((original): [AnexoNoCampo, File] => {
      // imagem colada vem sem nome: ganha um com a hora
      const arquivo = original.name ? original : new File([original], nomeDoColado(original.type), { type: original.type });
      return [
        {
          id: `anexo-${++proximoId}`,
          nome: arquivo.name,
          tipo: arquivo.type,
          tamanho: arquivo.size,
          ...(ehImagem(arquivo.type) ? { previa: URL.createObjectURL(arquivo) } : {}),
          progresso: 0,
          estado: 'subindo',
          controle: new AbortController(),
        },
        arquivo,
      ];
    });
    setAnexos((l) => [...l, ...novos.map(([n]) => n)]);
    for (const [n, arquivo] of novos) {
      subirAnexo(arquivo, (p) => alterar(n.id, (a) => ({ ...a, progresso: p })), n.controle.signal).then(
        (enviado) => alterar(n.id, (a) => ({ ...a, estado: 'pronto', progresso: 1, enviado })),
        (err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          alterar(n.id, (a) => ({ ...a, estado: 'erro', erro: err instanceof Error ? err.message : 'Falhou ao subir.' }));
        },
      );
    }
  }, []);

  const remover = useCallback((id: string) => {
    const a = ref.current.find((x) => x.id === id);
    if (a) {
      a.controle.abort();
      if (a.previa) URL.revokeObjectURL(a.previa);
    }
    setAnexos((l) => l.filter((x) => x.id !== id));
  }, []);

  /** Depois do envio: o campo esvazia (as prévias locais saem; a mensagem mostra o arquivo do Storage). */
  const limpar = useCallback(() => {
    for (const a of ref.current) if (a.previa) URL.revokeObjectURL(a.previa);
    setAnexos([]);
  }, []);

  /** Os anexos que já subiram (lidos na hora, para o envio pelo ditado também pegar). */
  const enviados = useCallback(() => ref.current.flatMap((a) => (a.estado === 'pronto' && a.enviado ? [a.enviado] : [])), []);

  return {
    anexos,
    adicionar,
    remover,
    limpar,
    enviados,
    subindo: anexos.some((a) => a.estado === 'subindo'),
    subindoAgora: () => ref.current.some((a) => a.estado === 'subindo'),
    prontos: anexos.filter((a) => a.estado === 'pronto').length,
    cheio: anexos.length >= MAX_ANEXOS,
  };
}

/** Arquivos colados (Ctrl+V de print) viram anexo; texto colado junto segue para o campo. */
export function colarArquivos(e: React.ClipboardEvent, adicionar: (l: File[]) => void) {
  const arquivos = Array.from(e.clipboardData?.files ?? []);
  if (!arquivos.length) return;
  if (!e.clipboardData.getData('text/plain')) e.preventDefault();
  adicionar(arquivos);
}

/** Props de arrastar e soltar arquivos numa caixa (`arrastando` liga o realce). */
export function useSoltarArquivos(adicionar: (l: FileList) => void, desligado = false) {
  const [arrastando, setArrastando] = useState(false);
  const temArquivos = (e: React.DragEvent) => !desligado && Array.from(e.dataTransfer.types).includes('Files');
  return {
    arrastando,
    props: {
      onDragEnter: (e: React.DragEvent) => {
        if (!temArquivos(e)) return;
        e.preventDefault();
        setArrastando(true);
      },
      onDragOver: (e: React.DragEvent) => {
        if (!temArquivos(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      },
      onDragLeave: (e: React.DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setArrastando(false);
      },
      onDrop: (e: React.DragEvent) => {
        if (!temArquivos(e)) return;
        e.preventDefault();
        setArrastando(false);
        adicionar(e.dataTransfer.files);
      },
    },
  };
}

export function ChipsDeAnexos({ anexos, aoRemover }: { anexos: AnexoNoCampo[]; aoRemover: (id: string) => void }) {
  if (!anexos.length) return null;
  return (
    <ul className={c.anexosDoCampo} data-testid="chat-composer-anexos" aria-label="Anexos desta mensagem">
      {anexos.map((a) => (
        <li key={a.id} className={c.anexoChip} data-estado={a.estado} title={a.erro ?? `${a.nome} (${tamanhoLegivel(a.tamanho)})`}>
          {a.previa ? (
            <img className={c.anexoMiniatura} src={a.previa} alt="" />
          ) : a.estado === 'erro' ? (
            <AlertCircle size={15} className={c.anexoIcone} />
          ) : (
            <FileText size={15} className={c.anexoIcone} />
          )}
          <span className={c.anexoTexto}>
            <span className={c.anexoNome}>{a.nome}</span>
            <span className={c.anexoDetalhe}>
              {a.estado === 'subindo' ? `subindo ${Math.round(a.progresso * 100)}%` : a.estado === 'erro' ? (a.erro ?? 'falhou') : tamanhoLegivel(a.tamanho)}
            </span>
          </span>
          {a.estado === 'subindo' ? (
            <span className={c.anexoBarra} style={{ transform: `scaleX(${Math.max(0.04, a.progresso)})` }} aria-hidden="true" />
          ) : null}
          <button type="button" className={c.anexoRemover} onClick={() => aoRemover(a.id)} aria-label={`Tirar ${a.nome}`}>
            <X size={13} />
          </button>
        </li>
      ))}
    </ul>
  );
}
