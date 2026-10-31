'use client';

// A cadeia de comando: Sol → Diretores → (Gerentes, Indústrias, Workers), com os Especialistas à parte, ligados direto
// ao Sol. Cada faixa mostra quantos estão online e trabalhando, a latência (Diretores) ou o último sinal, e os cartões
// dos agentes da frota real (GET fleet). O nome e a narrativa da camada vêm do Manual de Bordo.
import React, { useState } from 'react';
import Link from 'next/link';
import { LogoDoAgente } from '../../components/vega/LogoDoAgente';
import { CAMADA_PADRAO, COR_DA_CAMADA, nomeDaCamada, type Camada, type ManualDeBordo } from '../../lib/camadas';
import { ehCentral, nomeDeExibicao, type AgenteDaFrota, type Frota } from '../agentes/frota/frota-api';
import { ha, minutos, type CentralCamada, type CentralDiretor, type CentralResumo } from './central';
import c from './central.module.css';

const ESTADO: Record<AgenteDaFrota['status'], { rotulo: string; chave: 'trabalhando' | 'aguardando' | 'offline' | 'erro' }> = {
  busy: { rotulo: 'trabalhando', chave: 'trabalhando' },
  online: { rotulo: 'aguardando', chave: 'aguardando' },
  idle: { rotulo: 'aguardando', chave: 'aguardando' },
  offline: { rotulo: 'offline', chave: 'offline' },
  error: { rotulo: 'com erro', chave: 'erro' },
};

const PESO: Record<AgenteDaFrota['status'], number> = { busy: 0, error: 1, online: 2, idle: 2, offline: 3 };
const LIMITE_VISIVEL = 8;

function ordenar(agentes: AgenteDaFrota[]): AgenteDaFrota[] {
  return [...agentes].sort((a, b) => {
    const d = PESO[a.status] - PESO[b.status];
    if (d !== 0) return d;
    const central = Number(ehCentral(b)) - Number(ehCentral(a));
    if (central !== 0) return central;
    return (b.vistoEm ?? '').localeCompare(a.vistoEm ?? '');
  });
}

function mediana(v: number[]): number | null {
  if (v.length === 0) return null;
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

function Cartao({ a, agora }: { a: AgenteDaFrota; agora: number | null }) {
  const e = ESTADO[a.status];
  const nome = nomeDeExibicao(a.nome, a.projeto?.nome, a.papel);
  const linha = a.execucao?.resumo ?? (a.status === 'busy' ? 'executando' : `visto ${ha(a.vistoEm, agora)}`);
  return (
    <li className={c.agente} data-estado={e.chave} title={a.descricao ?? undefined}>
      <span className={c.agenteLogo} aria-hidden="true">
        <LogoDoAgente tipo={a.tipo} provedor={a.provedor} tamanho={18} />
      </span>
      <span className={c.agenteTexto}>
        <span className={c.agenteNome}>{nome}</span>
        <span className={c.agenteLinha}>{linha}</span>
      </span>
      <span className={c.agenteEstado}>
        <span className={c.ponto} aria-hidden="true" />
        {e.rotulo}
      </span>
    </li>
  );
}

function Faixa({
  camada,
  manual,
  agentes,
  resumo,
  diretores,
  agora,
  fora = false,
}: {
  camada: Camada;
  manual: ManualDeBordo | null;
  agentes: AgenteDaFrota[];
  resumo: CentralCamada | null;
  diretores: CentralDiretor[];
  agora: number | null;
  fora?: boolean;
}) {
  const [aberta, setAberta] = useState(false);
  const nome = nomeDaCamada(camada, manual);
  const narrativa = manual?.camadas.find((x) => x.camada === camada)?.narrativa ?? CAMADA_PADRAO[camada].narrativa;
  const lista = ordenar(agentes);
  const visiveis = aberta ? lista : lista.slice(0, LIMITE_VISIVEL);
  const online = resumo?.online ?? agentes.filter((a) => a.status !== 'offline').length;
  const trabalhando = resumo?.trabalhando ?? agentes.filter((a) => a.status === 'busy').length;
  const total = resumo?.total ?? agentes.length;
  const comErro = resumo?.erro ?? agentes.filter((a) => a.status === 'error').length;
  const p50 = camada === 'diretor' ? mediana(diretores.map((d) => d.p50Min).filter((v): v is number => v !== null)) : null;
  const ultimo = resumo?.ultimoSinal ?? lista.map((a) => a.vistoEm).filter(Boolean).sort().at(-1) ?? null;
  return (
    <section id={`faixa-${camada}`} className={c.faixa} data-fora={fora} style={{ ['--cor-da-camada' as string]: COR_DA_CAMADA[camada] }} aria-label={nome}>
      <header className={c.faixaTopo}>
        <div className={c.faixaTitulo}>
          <h3>{nome}</h3>
          <p>{narrativa}</p>
        </div>
        <ul className={c.faixaNumeros} aria-label={`Números de ${nome}`}>
          <li>
            <strong>{online}</strong>/{total} online
          </li>
          <li>
            <strong>{trabalhando}</strong> trabalhando
          </li>
          {comErro > 0 ? (
            <li data-alerta="true">
              <strong>{comErro}</strong> com erro
            </li>
          ) : null}
          <li>{camada === 'diretor' ? (p50 === null ? 'pedido concluído: sem amostra' : `pedido concluído em ${minutos(p50)}`) : `último sinal ${ha(ultimo, agora)}`}</li>
        </ul>
      </header>
      {lista.length === 0 ? (
        <p className={c.vazio}>Nenhum agente nesta camada agora.</p>
      ) : (
        <ul className={c.agentes}>
          {visiveis.map((a) => (
            <Cartao key={a.slug} a={a} agora={agora} />
          ))}
        </ul>
      )}
      {lista.length > LIMITE_VISIVEL ? (
        <button type="button" className={c.mais} onClick={() => setAberta((v) => !v)} aria-expanded={aberta}>
          {aberta ? 'Mostrar menos' : `Ver todos (${lista.length})`}
        </button>
      ) : null}
    </section>
  );
}

export function Hierarquia({ frota, central, manual, agora }: { frota: Frota | null; central: CentralResumo | null; manual: ManualDeBordo | null; agora: number | null }) {
  if (!frota) return <p className={c.vazio}>A frota não respondeu agora. A hierarquia aparece assim que ela voltar.</p>;
  const por = (camada: Camada) => frota.agentes.filter((a) => a.camada === camada);
  const resumo = (camada: Camada) => central?.camadas.find((x) => x.camada === camada) ?? null;
  const diretores = central?.diretores ?? [];
  const faixa = (camada: Camada, fora = false) => (
    <Faixa key={camada} camada={camada} manual={manual} agentes={por(camada)} resumo={resumo(camada)} diretores={diretores} agora={agora} fora={fora} />
  );
  return (
    <div className={c.hierarquia}>
      <div className={c.cadeia}>
        {faixa('sol')}
        <span className={c.liga} aria-hidden="true" />
        {faixa('diretor')}
        <span className={c.liga} aria-hidden="true" />
        <div className={c.tres}>
          {faixa('gerente')}
          {faixa('fabrica')}
          {faixa('worker')}
        </div>
      </div>
      <div className={c.aparte}>
        <p className={c.aparteRotulo}>Fora da hierarquia · ligados direto ao Sol</p>
        {faixa('agente', true)}
        <Link href="/" className={c.aparteLink}>
          Ver a frota na galáxia →
        </Link>
      </div>
    </div>
  );
}
