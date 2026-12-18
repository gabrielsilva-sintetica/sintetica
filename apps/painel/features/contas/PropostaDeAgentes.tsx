"use client";

// Área "Agentes por conta de API": a tabela de hoje (fato) e a PROPOSTA de agentes novos para a conta da HermesAI.
// A decisão é do Gabriel; nada aqui cria agente. Texto em `proposta.ts` e `docs/integracoes/agentes-por-conta-de-api.md`.
import React from "react";
import { Badge } from "@painel/ui";
import { AGENTES_DE_HOJE, AGENTES_PROPOSTOS, NOTA_DA_PROPOSTA } from "./proposta";
import s from "./contas.module.css";

export function PropostaDeAgentes() {
  return (
    <section className={s.secao} aria-labelledby="agentes-por-conta">
      <h2 id="agentes-por-conta" className={s.titulo}>Agentes por conta de API</h2>
      <p className={s.descricao}>O que roda em cada conta hoje e a proposta para a conta da HermesAI, que tem muitos créditos.</p>

      <h3 className={s.subtitulo}>Hoje</h3>
      <ul className={s.agentes}>
        {AGENTES_DE_HOJE.map((a) => (
          <li key={a.agente} className={s.agente}>
            <div className={s.agenteTopo}>
              <strong>{a.agente}</strong>
              <Badge variant="neutral">{a.conta}</Badge>
            </div>
            <p>{a.onde} · {a.modelo}</p>
            <p className={s.fraco}>{a.custo}</p>
          </li>
        ))}
      </ul>

      <h3 className={s.subtitulo}>
        Proposta para a HermesAI <Badge variant="warm">proposta, falta o Gabriel decidir</Badge>
      </h3>
      <div className={s.faixa} role="note">{NOTA_DA_PROPOSTA}</div>
      <ul className={s.agentes}>
        {AGENTES_PROPOSTOS.map((a) => (
          <li key={a.nome} className={`${s.agente} ${s.agenteProposto}`}>
            <div className={s.agenteTopo}>
              <strong>{a.nome}</strong>
              <Badge variant="accent">novo</Badge>
            </div>
            <p>{a.serve}</p>
            <p className={s.fraco}>{a.modelo}</p>
            <p className={s.fraco}>Por causa do crédito: {a.porCausaDoCredito}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
