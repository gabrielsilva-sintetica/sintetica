// Estado vazio desenhado da seção Clientes (contrato 09 §4: vazio desenhado, não texto cru). As quatro artes da seção
// foram geradas no Grok Imagine no traço das empty-* do A6 (public/painel/clientes/vazios, fundo preto somado ao da
// tela com mix-blend-mode: screen); a das tarefas é o SVG do próprio A6 (public/painel/illustrations).

import React from 'react';
import estilos from './pecas.module.css';

export type ArteDaSecao = 'empty-clients' | 'empty-pipeline' | 'empty-activities' | 'empty-research' | 'empty-tasks';

export function VazioDaSecao({
  arte,
  titulo,
  texto,
  acao,
  compacto = false,
}: {
  arte: ArteDaSecao;
  titulo: string;
  texto?: string;
  acao?: React.ReactNode;
  /** Coluna da esteira e listas estreitas: arte menor, texto de uma linha. */
  compacto?: boolean;
}) {
  const lado = compacto ? 80 : 168;
  const base = `/painel/clientes/vazios/${arte}`;
  return (
    <div className={`${estilos.vazio} ${compacto ? estilos.vazioCompacto : ''}`} role="status">
      {arte === 'empty-tasks' ? (
        <img src="/painel/illustrations/empty-tasks.svg" alt="" width={lado} height={lado} className={estilos.vazioArte} />
      ) : (
        <picture>
          <source type="image/avif" srcSet={`${base}-240.avif 240w, ${base}-480.avif 480w`} sizes={`${lado}px`} />
          <img
            src={`${base}-240.webp`}
            srcSet={`${base}-240.webp 240w, ${base}-480.webp 480w`}
            sizes={`${lado}px`}
            alt=""
            width={lado}
            height={lado}
            className={`${estilos.vazioArte} ${estilos.vazioArteGerada}`}
            decoding="async"
          />
        </picture>
      )}
      <p className={estilos.vazioTitulo}>{titulo}</p>
      {texto ? <p className={estilos.vazioTexto}>{texto}</p> : null}
      {acao ? <div className={estilos.vazioAcao}>{acao}</div> : null}
    </div>
  );
}
