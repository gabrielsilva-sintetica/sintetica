'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Badge, Button } from '@painel/ui';
import { type StatusDaChave, diaDoVencimento, statusDaChave, textoDoSelo } from './chaves';
import type { ErroDeValidade } from './useConnections';
import type { ConnectionRecord } from './types';

const AMARELO = '#facc15';

function estiloDoSelo(s: StatusDaChave): React.CSSProperties | undefined {
  if (s.nivel === 'atencao') return { color: AMARELO, borderColor: AMARELO, background: 'rgba(250, 204, 21, 0.12)' };
  if (s.nivel === 'vencida' || s.nivel === 'critico') return { color: 'var(--danger)', borderColor: 'var(--danger)', background: 'var(--danger-a15)' };
  return undefined;
}

/** Selo "vence em N dias" / "vencida" / "sem expiração". Amarelo até 14 dias, vermelho se vencida ou até 3 dias. */
export function SeloDeValidade({ expiresAt, agora }: { expiresAt: string | null | undefined; agora?: Date }) {
  const status = statusDaChave(expiresAt, agora);
  return (
    <Badge
      variant={status.nivel === 'ok' ? 'ok' : 'neutral'}
      data-testid="selo-de-validade"
      data-nivel={status.nivel}
      style={estiloDoSelo(status)}
      title={status.dataCurta ? `Vencimento: ${status.dataCurta}` : undefined}
    >
      {textoDoSelo(status)}
    </Badge>
  );
}

interface ValidadeDaChaveProps {
  conn: ConnectionRecord;
  salvando: boolean;
  erro?: ErroDeValidade;
  salvo?: string;
  onSalvar: (valor: string | null) => void;
}

/** Selo de validade + campo de data + "Salvar" + "Sem expiração" (PATCH expires_at). */
export function ValidadeDaChave({ conn, salvando, erro, salvo, onSalvar }: ValidadeDaChaveProps) {
  const dia = diaDoVencimento(conn.expires_at) ?? '';
  const [data, setData] = useState(dia);
  // A data do servidor só substitui o campo enquanto ninguém está editando: uma atualização da lista
  // (ao vivo ou depois de salvar outra chave) não pode apagar o que foi digitado.
  const editando = useRef(false);
  useEffect(() => {
    if (!editando.current) setData(dia);
  }, [dia]);
  function salvar(valor: string | null) {
    editando.current = false;
    onSalvar(valor);
  }

  const idDoCampo = `validade-${conn.slug}`;
  return (
    <div className="p-2.5 bg-zinc-950/40 rounded-md border border-zinc-800/60 space-y-2 text-xs" data-testid={`validade-${conn.slug}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={idDoCampo} className="text-zinc-300 font-medium">
          Validade da chave
        </label>
        <SeloDeValidade expiresAt={conn.expires_at} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          id={idDoCampo}
          type="date"
          value={data}
          onChange={(e) => {
            editando.current = true;
            setData(e.target.value);
          }}
          aria-label={`Data de vencimento da chave de ${conn.name}`}
          className="bg-zinc-950 border border-zinc-800 rounded-md px-2 py-1 text-xs font-mono text-white focus:outline-none focus:border-purple-500"
        />
        <Button variant="secondary" size="sm" className="text-xs h-8" disabled={salvando || data === ''} onClick={() => salvar(data)}>
          {salvando ? 'Salvando…' : 'Salvar'}
        </Button>
        <Button variant="ghost" size="sm" className="text-xs h-8 text-zinc-400 hover:text-white" disabled={salvando} onClick={() => salvar(null)}>
          Sem expiração
        </Button>
      </div>

      {erro ? (
        <p role="alert" className="text-rose-400 flex flex-wrap items-center gap-2">
          <span>Não foi possível salvar a validade: {erro.mensagem}</span>
          <Button variant="outline" size="sm" className="text-xs h-7" disabled={salvando} onClick={() => salvar(erro.valor)}>
            Tentar de novo
          </Button>
        </p>
      ) : null}
      {salvo ? (
        <p role="status" className="text-emerald-400">
          {salvo}
        </p>
      ) : null}
    </div>
  );
}
