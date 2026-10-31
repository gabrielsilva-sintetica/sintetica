'use client';

// Aviso de atualização do painel (VEGA Retro, D1): quando o Vega ou o painel estão sendo atualizados, uma faixa no topo
// de todas as telas diz "Atualização em andamento"; quando o deploy vira, a faixa vira "Atualização publicada" e o
// painel recarrega sozinho em 10 s (com botão para recarregar já), para ninguém mandar nada para a versão velha.
// Lê GET notices ao abrir e fica no canal ao vivo (`notice`), com uma busca a cada 60 s de reserva.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, Sparkles, TriangleAlert } from 'lucide-react';
import { apiRequest } from '../../lib/http';
import { useLiveStream } from '../../lib/use-live-stream';
import { tocarSom } from '../../lib/sons';
import { ehLinha, texto, textoOu } from '../../lib/valores';
import estilos from './aviso-de-atualizacao.module.css';

export interface AvisoDoPainel {
  id: string;
  tipo: 'update_started' | 'update_done' | 'update_failed' | 'info';
  titulo: string;
  corpo: string | null;
  recarregar: boolean;
  em: string;
  ativo: boolean;
}

const RECARGA_S = 10;
const RESERVA_MS = 60_000;
const CHAVE_VISTO = 'sintetica:aviso-recarregado';

export function mapearAvisos(d: unknown): AvisoDoPainel[] {
  const o = ehLinha(d) ? d : {};
  const itens = Array.isArray(o.items) ? o.items.filter(ehLinha) : [];
  return itens.map((n) => ({
    id: textoOu(n.id, ''),
    tipo: (['update_started', 'update_done', 'update_failed', 'info'].includes(texto(n.kind) ?? '') ? n.kind : 'info') as AvisoDoPainel['tipo'],
    titulo: textoOu(n.title, 'Aviso do painel'),
    corpo: texto(n.body),
    recarregar: n.requires_reload === true,
    em: textoOu(n.created_at, ''),
    ativo: n.active !== false,
  }));
}

/** O aviso que manda agora: o mais novo ainda ativo (avisos de "info" não viram faixa). */
export function avisoDaVez(lista: AvisoDoPainel[], jaRecarregado: string | null): AvisoDoPainel | null {
  const ativo = [...lista].sort((a, b) => Date.parse(b.em) - Date.parse(a.em)).find((n) => n.ativo && n.tipo !== 'info');
  if (!ativo) return null;
  // depois de recarregar por causa deste aviso, ele não volta a mandar recarregar
  if (ativo.tipo === 'update_done' && jaRecarregado === ativo.id) return null;
  return ativo;
}

export function AvisoDeAtualizacao() {
  const [aviso, setAviso] = useState<AvisoDoPainel | null>(null);
  const [falta, setFalta] = useState(RECARGA_S);
  const ultimo = useRef<string | null>(null);

  const ler = useCallback(() => {
    apiRequest<unknown>('notices?hours=6')
      .then((d) => {
        let visto: string | null = null;
        try {
          visto = sessionStorage.getItem(CHAVE_VISTO);
        } catch {
          // sem armazenamento
        }
        setAviso(avisoDaVez(mapearAvisos(d), visto));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    ler();
    const t = window.setInterval(ler, RESERVA_MS);
    return () => window.clearInterval(t);
  }, [ler]);

  useLiveStream({
    maxEvents: 1,
    onEvent: (e) => {
      if (e.type === 'notice') ler();
    },
  });

  // som e contagem quando o aviso muda
  useEffect(() => {
    if (!aviso || ultimo.current === `${aviso.id}:${aviso.tipo}`) return;
    ultimo.current = `${aviso.id}:${aviso.tipo}`;
    tocarSom(aviso.tipo === 'update_failed' ? 'erro' : aviso.tipo === 'update_done' ? 'powerup' : 'sonar');
    setFalta(RECARGA_S);
  }, [aviso]);

  const recarregarAgora = useCallback(() => {
    if (!aviso) return;
    try {
      sessionStorage.setItem(CHAVE_VISTO, aviso.id);
    } catch {
      // recarrega mesmo assim
    }
    window.location.reload();
  }, [aviso]);

  useEffect(() => {
    if (!aviso || aviso.tipo !== 'update_done' || !aviso.recarregar) return;
    if (falta <= 0) {
      recarregarAgora();
      return;
    }
    const t = window.setTimeout(() => setFalta((f) => f - 1), 1000);
    return () => window.clearTimeout(t);
  }, [aviso, falta, recarregarAgora]);

  if (!aviso) return null;
  const emAndamento = aviso.tipo === 'update_started';
  const falhou = aviso.tipo === 'update_failed';
  return (
    <div className={estilos.faixa} data-tipo={aviso.tipo} role="status" aria-live="polite" data-testid="aviso-de-atualizacao">
      <span className={estilos.icone} aria-hidden="true">
        {emAndamento ? <RefreshCw size={16} className={estilos.gira} /> : falhou ? <TriangleAlert size={16} /> : <Sparkles size={16} />}
      </span>
      <span className={estilos.texto}>
        <strong>{aviso.titulo}</strong>
        {aviso.corpo ? <span className={estilos.corpo}>{aviso.corpo}</span> : null}
        {emAndamento ? <span className={estilos.corpo}>Pode seguir usando; o que for enviado agora pode precisar ser repetido depois.</span> : null}
      </span>
      {aviso.tipo === 'update_done' && aviso.recarregar ? (
        <button type="button" className={estilos.botao} onClick={recarregarAgora}>
          Atualizar agora <span className={estilos.contagem}>{falta}s</span>
        </button>
      ) : null}
      {emAndamento ? <span className={estilos.trilho} aria-hidden="true" /> : null}
    </div>
  );
}
