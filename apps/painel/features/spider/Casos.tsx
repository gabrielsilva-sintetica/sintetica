// Os casos do Spider (`spider_casos`): cada achado de aviso ou alerta que o ciclo e a aplicação da VPS abriram, com quantas
// vezes voltou, desde quando, o conserto indicado e a conversa de IA quando ela foi aberta.
import React, { useState } from 'react';
import Link from 'next/link';
import { haQuanto } from '../../components/spider/spider-api';
import type { CasoDoSpider, EstadoDoCaso } from './api';
import { alvoLegivel, nomeDoAchado } from './formatos';
import estilos from './spider-pagina.module.css';

const ABAS: { id: EstadoDoCaso | 'todos'; rotulo: string }[] = [
  { id: 'aberto', rotulo: 'Abertos' },
  { id: 'em_ia', rotulo: 'Com a IA' },
  { id: 'resolvido', rotulo: 'Resolvidos' },
];

const CONSERTO: Record<string, string> = { ia: 'pede a IA', pedir_log: 'pede o log', nenhum: 'só informa' };
const rotuloDoConserto = (c: string | null) => (c ? CONSERTO[c] ?? c.replace('codigo:', 'código: ').replace(/_/g, ' ') : 'só informa');

export function Casos({ casos, erro }: { casos: CasoDoSpider[] | null; erro: string | null }) {
  const [aba, setAba] = useState<EstadoDoCaso>('aberto');
  if (erro && !casos) return <p className={estilos.vazio}>Não deu para ler os casos: {erro}</p>;
  if (!casos) return <p className={estilos.vazio}>Lendo os casos…</p>;
  const contagem = (e: EstadoDoCaso) => casos.filter((c) => c.estado === e).length;
  const lista = casos.filter((c) => c.estado === aba).slice(0, 24);
  return (
    <div>
      <div className={estilos.abas} role="tablist" aria-label="Estado dos casos">
        {ABAS.map((a) => (
          <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} className={estilos.aba} data-ativa={aba === a.id} onClick={() => setAba(a.id as EstadoDoCaso)}>
            {a.rotulo}
            <span className={estilos.abaConta}>{contagem(a.id as EstadoDoCaso)}</span>
          </button>
        ))}
      </div>
      {lista.length === 0 ? (
        <p className={estilos.vazio}>{aba === 'aberto' ? 'Nenhum caso aberto: a teia está firme.' : aba === 'em_ia' ? 'Nenhum caso com a IA agora.' : 'Nenhum caso resolvido por aqui ainda.'}</p>
      ) : (
        <ul className={estilos.casos}>
          {lista.map((c) => (
            <li key={c.chave} className={estilos.caso} data-gravidade={c.gravidade}>
              <span className={estilos.casoPonto} aria-hidden="true" />
              <div className={estilos.casoCorpo}>
                <div className={estilos.casoTopo}>
                  <strong>{nomeDoAchado(c.check)}</strong>
                  {alvoLegivel(c.alvo) ? <span className={estilos.casoAlvo}>{alvoLegivel(c.alvo)}</span> : null}
                </div>
                <p>{c.detalhe}</p>
                <div className={estilos.casoRodape}>
                  <span>{c.repeticoes}× · desde {haQuanto(c.primeiraVez)}</span>
                  <span>{c.estado === 'resolvido' ? `resolvido ${haQuanto(c.resolvidoEm)}` : `conserto: ${rotuloDoConserto(c.conserto)}`}</span>
                  {c.threadId ? (
                    <Link href={`/chat?thread=${encodeURIComponent(c.threadId)}`} className={estilos.link}>
                      conversa do Spider →
                    </Link>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
