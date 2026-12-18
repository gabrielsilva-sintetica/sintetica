'use client';

// Quem está usando o painel (GET /api/me → /v1/painel/me): nome, papel (admin = o Gabriel), foco (crm = o comercial)
// e o teto e o gasto do Vega. Uma busca por carga da página, compartilhada entre quem pede; `recarregarUsuario` refaz.
import { useEffect, useState } from 'react';
import { apiRequest } from './http';
import { campo, ehLinha, numero, texto } from './valores';

export interface UsoDoVega {
  limiteDia: number | null;
  limiteMes: number | null;
  gastoDia: number;
  gastoMes: number;
}

export interface UsuarioAtual {
  id: string;
  username: string;
  admin: boolean;
  foco: string | null;
  /** Miniatura do usuário (data URL) ou null. */
  avatar: string | null;
  /** Título do sócio (Imperador, Rei, Diplomata…) ou null = Operador. */
  titulo: string | null;
  /** Pode ver a tela Créditos da API (admin ou sócio com acesso). */
  creditos: boolean;
  vega: UsoDoVega;
}

/** Converte o `vega` da API (exportada para teste e para a tela Auditoria). */
export function mapearUsoDoVega(v: unknown): UsoDoVega {
  const o = ehLinha(v) ? v : {};
  return {
    limiteDia: numero(o.limit_day_usd),
    limiteMes: numero(o.limit_month_usd),
    gastoDia: numero(o.spent_day_usd) ?? 0,
    gastoMes: numero(o.spent_month_usd) ?? 0,
  };
}

export function mapearUsuario(v: unknown): UsuarioAtual | null {
  if (!ehLinha(v) || !texto(v.id)) return null;
  return {
    id: texto(v.id)!,
    username: texto(v.username) ?? '',
    admin: v.role === 'admin',
    foco: texto(v.focus),
    avatar: texto(v.avatar),
    titulo: texto(v.titulo),
    creditos: v.creditos === true,
    vega: mapearUsoDoVega(campo(v, 'vega')),
  };
}

let promessa: Promise<UsuarioAtual | null> | null = null;
const ouvintes = new Set<(u: UsuarioAtual | null) => void>();

function buscar(): Promise<UsuarioAtual | null> {
  promessa ??= apiRequest<unknown>('me')
    .then(mapearUsuario)
    .catch(() => null);
  return promessa;
}

export function recarregarUsuario() {
  promessa = null;
  void buscar().then((u) => ouvintes.forEach((f) => f(u)));
}

/** `undefined` enquanto carrega; `null` sem sessão na API. */
export function useUsuario(): UsuarioAtual | null | undefined {
  const [u, setU] = useState<UsuarioAtual | null | undefined>(undefined);
  useEffect(() => {
    let vivo = true;
    void buscar().then((x) => vivo && setU(x));
    const f = (x: UsuarioAtual | null) => setU(x);
    ouvintes.add(f);
    return () => {
      vivo = false;
      ouvintes.delete(f);
    };
  }, []);
  return u;
}

/** Avisa a API da tela aberta (usuários ativos e auditoria das telas). Sem resposta esperada. */
export function avisarVisita(path: string, tela: string) {
  void apiRequest('me/visit', { method: 'POST', json: { path, tela }, aceitarCorpoQueNaoEJson: true }).catch(() => undefined);
}
