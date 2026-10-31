// Estado vazio desenhado (contrato 09 §4: "estados vazios, carregando e erro desenhados, não texto cru"),
// com as ilustrações do A6 em public/painel/illustrations.
import React from 'react';
import estilos from './vega-no-painel.module.css';

export type ArteDoVazio =
  | 'empty-agents'
  | 'empty-connections'
  | 'empty-events'
  | 'empty-tasks'
  | 'empty-vms'
  | 'empty-workers'
  | 'state-error'
  | 'state-offline';

export function VazioDesenhado({
  arte,
  titulo,
  texto,
  acao,
}: {
  arte: ArteDoVazio;
  titulo: string;
  texto?: string;
  acao?: React.ReactNode;
}) {
  return (
    <div className={estilos.vazio} role="status">
      <img src={`/painel/illustrations/${arte}.svg`} alt="" className={estilos.vazioArte} width={104} height={104} />
      <p className={estilos.vazioTitulo}>{titulo}</p>
      {texto ? <p className={estilos.vazioTexto}>{texto}</p> : null}
      {acao}
    </div>
  );
}
