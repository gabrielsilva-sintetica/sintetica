// As sondas dos serviços e a máquina onde a aplicação do Spider roda (a última ronda da VPS, `spider_teia.ronda`).
import React from 'react';
import { haQuanto, type RondaDaVps } from '../../components/spider/spider-api';
import { Medidor } from './Medidor';
import estilos from './spider-pagina.module.css';

const NOME_DA_SONDA: Record<string, string> = { 'painel-web': 'Painel (Vercel)', 'painel-api': 'API do painel (Fly)', supabase: 'Banco (Supabase)' };

export function SondasEMaquina({ ronda }: { ronda: RondaDaVps | null }) {
  if (!ronda) {
    return (
      <p className={estilos.vazio}>
        A aplicação do Spider ainda não fez nenhuma ronda. Ela roda na VPS (`services/spider`, `bash deploy/instalar-vps.sh`) ou à mão (`node services/spider/bin/spider.mjs ronda`).
      </p>
    );
  }
  const m = ronda.maquina;
  return (
    <div className={estilos.sondas}>
      <ul className={estilos.servicos}>
        {ronda.sondas.map((s) => (
          <li key={s.nome} className={estilos.servico} data-ok={s.ok}>
            <span className={estilos.servicoPonto} aria-hidden="true" />
            <div>
              <strong>{NOME_DA_SONDA[s.nome] ?? s.nome}</strong>
              <span className={estilos.mono}>
                {s.ok ? 'no ar' : 'FORA'} · {s.ms ?? '—'} ms
              </span>
            </div>
          </li>
        ))}
        {ronda.sondas.length === 0 ? <li className={estilos.vazio}>A última ronda não sondou serviços.</li> : null}
      </ul>
      {m ? (
        <div className={estilos.medidores}>
          <Medidor rotulo="Memória" valor={m.memoriaPct} limite={92} />
          <Medidor rotulo="Disco" valor={m.discoPct} limite={90} />
          <Medidor rotulo="Carga" valor={m.cargaPorNucleo == null ? null : Math.min(100, Math.round(m.cargaPorNucleo * 50))} limite={100} detalhe={m.cargaPorNucleo == null ? undefined : `${m.cargaPorNucleo} por núcleo`} />
          <div className={estilos.maquinaNome}>
            <strong>{m.host}</strong>
            <span className={estilos.mono}>
              {m.nucleos ?? '?'} núcleos · ligada há {m.ativoHoras ?? '?'} h
            </span>
            <span className={estilos.mono}>
              última ronda {haQuanto(ronda.em)}
              {ronda.duracaoMs != null ? ` (${(ronda.duracaoMs / 1000).toFixed(1).replace('.', ',')} s)` : ''} · {ronda.pedidos} log{ronda.pedidos === 1 ? '' : 's'} pedido{ronda.pedidos === 1 ? '' : 's'}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
