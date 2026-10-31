'use client';

// Eficiência e velocidade da operação, de números reais: custo e cache do Vega, latência por Diretor, velocidade de
// entrega (GET metrics/speed), fila de comandos, rotinas do Vega, cotas das contas e os sinais de atenção. Tudo vem do
// resumo da Central (`central.ts`), da frota e da velocidade; sem amostra, a tela diz isso.
import React from 'react';
import type { Frota } from '../agentes/frota/frota-api';
import { duracao, type Velocidade } from '../inicio/velocidade';
import { em, ha, idadeEmMin, minutos, situacaoDoPulso, usd, type CentralResumo } from './central';
import c from './central.module.css';

function Painel({ titulo, nota, largo = false, children }: { titulo: string; nota?: string; largo?: boolean; children: React.ReactNode }) {
  return (
    <section className={c.painel} data-largo={largo} aria-label={titulo}>
      <header className={c.painelTopo}>
        <h3>{titulo}</h3>
        {nota ? <span>{nota}</span> : null}
      </header>
      {children}
    </section>
  );
}

function Numero({ rotulo, valor, nota, alerta = false }: { rotulo: string; valor: string; nota?: string; alerta?: boolean }) {
  return (
    <div className={c.numero} data-alerta={alerta}>
      <span className={c.numeroRotulo}>{rotulo}</span>
      <strong className={c.numeroValor}>{valor}</strong>
      {nota ? <span className={c.numeroNota}>{nota}</span> : null}
    </div>
  );
}

/** Linha de tendência de uma série (a leitura em texto está ao lado: o desenho é só o contorno). */
function Linha({ valores, rotulo }: { valores: number[]; rotulo: string }) {
  if (valores.length < 2) return <p className={c.vazio}>Série em formação: {rotulo} começa a aparecer com as próximas amostras.</p>;
  const min = Math.min(...valores);
  const faixa = Math.max(...valores) - min || 1;
  const pontos = valores.map((v, i) => `${((i / (valores.length - 1)) * 200).toFixed(1)},${(38 - ((v - min) / faixa) * 34).toFixed(1)}`).join(' ');
  return (
    <svg className={c.linha} viewBox="0 0 200 42" preserveAspectRatio="none" role="img" aria-label={`${rotulo}, últimas 24 horas: de ${min} a ${Math.max(...valores)}`}>
      <polyline points={pontos} fill="none" stroke="var(--accent-hi)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const DIA_CURTO = (dia: string) => dia.slice(8, 10) + '/' + dia.slice(5, 7);

function PainelDoVega({ central }: { central: CentralResumo }) {
  const { hoje, dias, modelos } = central.vega;
  const maxDia = Math.max(0.01, ...dias.map((d) => d.custoUsd));
  const totalModelos = modelos.reduce((s, m) => s + m.custoUsd, 0) || 1;
  const frias7 = dias.reduce((s, d) => s + d.custoFriasUsd, 0);
  const total7 = dias.reduce((s, d) => s + d.custoUsd, 0);
  return (
    <Painel titulo="Custo e cache do Vega" nota={`hoje e últimos ${central.janelaDias} dias`} largo>
      <div className={c.numeros}>
        <Numero rotulo="Custo hoje" valor={usd(hoje.custoUsd)} nota={`${hoje.chamadas} chamada${hoje.chamadas === 1 ? '' : 's'}`} />
        <Numero rotulo="Cache hoje" valor={hoje.chamadas === 0 ? 'sem chamada' : `${hoje.cachePct.toFixed(0)}%`} nota="do que entrou veio do cache" />
        <Numero rotulo="Chamadas frias hoje" valor={String(hoje.frias)} nota="regravaram a BASE inteira" alerta={hoje.frias > 3} />
        <Numero rotulo={`Custo em ${dias.length} dias`} valor={usd(total7)} nota={total7 > 0 ? `${((frias7 / total7) * 100).toFixed(0)}% veio de chamadas frias` : undefined} />
      </div>
      {dias.length === 0 ? (
        <p className={c.vazio}>Sem uso do Vega nesta janela.</p>
      ) : (
        <div className={c.barrasDias} role="img" aria-label={`Custo por dia: ${dias.map((d) => `${DIA_CURTO(d.dia)} ${usd(d.custoUsd)}`).join(', ')}`}>
          {dias.map((d) => (
            <div key={d.dia} className={c.barraDia} title={`${DIA_CURTO(d.dia)}: ${usd(d.custoUsd)} · cache ${d.cachePct.toFixed(0)}% · ${d.frias} fria${d.frias === 1 ? '' : 's'}`}>
              <span className={c.barraDiaValor}>{usd(d.custoUsd).replace('US$ ', '')}</span>
              <span className={c.barraDiaCaixa}>
                <span className={c.barraDiaBarra} style={{ height: `${Math.max(4, (d.custoUsd / maxDia) * 100)}%` }} />
              </span>
              <span className={c.barraDiaRotulo}>{DIA_CURTO(d.dia)}</span>
              <span className={c.barraDiaCache}>{d.cachePct.toFixed(0)}%</span>
            </div>
          ))}
        </div>
      )}
      {modelos.length > 0 ? (
        <ul className={c.lista} aria-label="Custo por modelo">
          {modelos.map((m) => (
            <li key={m.modelo}>
              <span>{m.modelo}</span>
              <span className={c.trilhoFino} aria-hidden="true">
                <span style={{ width: `${(m.custoUsd / totalModelos) * 100}%` }} />
              </span>
              <strong>{usd(m.custoUsd)}</strong>
              <em>{m.chamadas} chamadas</em>
            </li>
          ))}
        </ul>
      ) : null}
    </Painel>
  );
}

function PainelDosDiretores({ central }: { central: CentralResumo }) {
  const ativos = central.diretores.filter((d) => d.pedidos > 0);
  const maximo = Math.max(1, ...ativos.map((d) => d.p90Min ?? d.p50Min ?? 0));
  return (
    <Painel titulo="Latência por Diretor" nota={`do pedido ao concluído · ${central.janelaDias} dias`}>
      {ativos.length === 0 ? (
        <p className={c.vazio}>Nenhum pedido aos Diretores nesta janela.</p>
      ) : (
        <ul className={c.lista}>
          {ativos.map((d) => (
            <li key={d.slug}>
              <span title={d.slug}>{d.nome}</span>
              <span className={c.trilhoFino} aria-hidden="true">
                <span style={{ width: `${d.p50Min === null ? 0 : (d.p50Min / maximo) * 100}%` }} />
              </span>
              <strong>{minutos(d.p50Min)}</strong>
              <em>
                {d.concluidos} ok{d.falhos > 0 ? ` · ${d.falhos} falho${d.falhos === 1 ? '' : 's'}` : ''}
                {d.pendentes > 0 ? ` · ${d.pendentes} na fila` : ''}
              </em>
            </li>
          ))}
        </ul>
      )}
    </Painel>
  );
}

function PainelDeVelocidade({ v }: { v: Velocidade | null }) {
  if (!v) {
    return (
      <Painel titulo="Velocidade de entrega" nota="GET metrics/speed">
        <p className={c.vazio}>A medição de velocidade não respondeu agora.</p>
      </Painel>
    );
  }
  const ferramentas = [...v.execucoes.porFerramenta].sort((a, b) => b.terminadas - a.terminadas).slice(0, 4);
  const max = Math.max(1, ...v.tarefas.porDia.map((d) => d.entregues));
  return (
    <Painel titulo="Velocidade de entrega" nota={`últimos ${v.janelaDias} dias`}>
      <div className={c.numeros}>
        <Numero rotulo="Tarefa entregue" valor={duracao(v.tarefas.leadP50)} nota={`mediana · 9 em 10 até ${duracao(v.tarefas.leadP90)}`} />
        <Numero rotulo="Execução de agente" valor={duracao(v.execucoes.duracaoP50)} nota={`${v.execucoes.ativasAgora} rodando agora`} />
      </div>
      {v.tarefas.porDia.length > 0 ? (
        <div className={c.ritmo} role="img" aria-label={`Tarefas entregues por dia: ${v.tarefas.porDia.map((d) => `${d.dia} ${d.entregues}`).join(', ')}`}>
          {v.tarefas.porDia.map((d) => (
            <span key={d.dia} style={{ height: `${Math.max(8, (d.entregues / max) * 100)}%` }} title={`${d.dia}: ${d.entregues} entregue${d.entregues === 1 ? '' : 's'}`} />
          ))}
        </div>
      ) : null}
      {ferramentas.length > 0 ? (
        <ul className={c.lista} aria-label="Duração por ferramenta">
          {ferramentas.map((f) => (
            <li key={f.ferramenta}>
              <span>{f.ferramenta}</span>
              <span />
              <strong>{duracao(f.duracaoP50)}</strong>
              <em>{f.terminadas} execuç{f.terminadas === 1 ? 'ão' : 'ões'}</em>
            </li>
          ))}
        </ul>
      ) : null}
    </Painel>
  );
}

const ESTADO_DO_COMANDO: Record<string, string> = {
  awaiting_confirmation: 'aguardando aval',
  pending: 'pendente',
  delivered: 'entregue',
  acked: 'em andamento',
  done: 'concluído',
  failed: 'falhou',
  expired: 'expirou',
};

function PainelDaFila({ central }: { central: CentralResumo }) {
  const f = central.fila;
  return (
    <Painel titulo="Fila de comandos" nota={`pedidos aos agentes · ${central.janelaDias} dias`}>
      <div className={c.numeros}>
        <Numero rotulo="Na fila agora" valor={String(f.naFila)} nota={f.naFila === 0 ? 'fila limpa' : 'pendentes, entregues ou em andamento'} />
        <Numero rotulo="Mais antigo parado" valor={f.maisAntigoMin === null ? 'nenhum' : minutos(f.maisAntigoMin)} alerta={(f.maisAntigoMin ?? 0) > 30} />
      </div>
      {f.porEstado.length > 0 ? (
        <ul className={c.chipsLista} aria-label="Comandos por estado">
          {f.porEstado.map((e) => (
            <li key={e.estado} data-estado={e.estado}>
              <strong>{e.quantidade}</strong> {ESTADO_DO_COMANDO[e.estado] ?? e.estado}
            </li>
          ))}
        </ul>
      ) : null}
      <Linha valores={central.series.fila_pendente ?? []} rotulo="a fila" />
    </Painel>
  );
}

const CADENCIA: Record<string, string> = { hourly: 'a cada hora', daily: 'todo dia', weekly: 'toda semana' };

function PainelDasRotinas({ central, agora }: { central: CentralResumo; agora: number | null }) {
  return (
    <Painel titulo="Rotinas do Vega" nota="abrem conversa sozinhas">
      {central.rotinas.length === 0 ? (
        <p className={c.vazio}>Nenhuma rotina cadastrada.</p>
      ) : (
        <ul className={c.lista}>
          {central.rotinas.map((r) => (
            <li key={r.slug} data-desligada={!r.ativa}>
              <span title={r.slug}>{r.titulo}</span>
              <span className={c.rotinaEstado} data-estado={r.estado ?? 'nunca'}>
                {!r.ativa ? 'desligada' : r.estado === 'error' ? 'erro' : r.estado === 'running' ? 'rodando' : r.estado === 'ok' ? 'ok' : 'não rodou'}
              </span>
              <strong>{r.ativa && r.proxima ? `próxima ${em(r.proxima, agora)}` : (CADENCIA[r.cadencia] ?? r.cadencia)}</strong>
              <em>
                {r.ultima ? `última ${ha(r.ultima, agora)}` : 'nunca rodou'}
                {r.custoUltimaUsd !== null ? ` · ${usd(r.custoUltimaUsd)}` : ''}
              </em>
            </li>
          ))}
        </ul>
      )}
    </Painel>
  );
}

const PROVEDOR: Record<string, string> = { claude: 'Claude', antigravity: 'Antigravity', gpt: 'ChatGPT', cursor: 'Cursor', grok: 'Grok', colab: 'Colab' };
const ESTADO_DA_CONTA = { active: 'ativa', limit_reached: 'em limite', disabled: 'desligada' } as const;

function PainelDasCotas({ central, agora }: { central: CentralResumo; agora: number | null }) {
  return (
    <Painel titulo="Cotas das contas" nota="uso por plano; a troca só vem com o limite">
      {central.contas.length === 0 ? (
        <p className={c.vazio}>Nenhuma conta cadastrada.</p>
      ) : (
        <ul className={c.lista}>
          {central.contas.map((a) => (
            <li key={a.rotulo}>
              <span>{PROVEDOR[a.provedor] ?? a.provedor}</span>
              <span className={c.rotinaEstado} data-estado={a.estado === 'active' ? 'ok' : 'error'}>
                {ESTADO_DA_CONTA[a.estado]}
              </span>
              <strong>{a.rotulo}</strong>
              <em>{a.estado === 'limit_reached' && a.voltaEm ? `volta ${em(a.voltaEm, agora)}` : (a.plano ?? '')}</em>
            </li>
          ))}
        </ul>
      )}
    </Painel>
  );
}

export interface Sinal {
  id: string;
  texto: string;
}

/** Os sinais de atenção, lidos dos mesmos dados da tela (nada novo é medido aqui): quem está "trabalhando" sem sinal, fila velha etc. */
export function sinaisDeAtencao(central: CentralResumo | null, frota: Frota | null, agora: number | null): Sinal[] {
  const sinais: Sinal[] = [];
  // Com a varredura de saúde no banco (Spider), ela é a fonte dos achados de agente, fila, rotina e cache; sem ela, lê dos dados da tela.
  const temVarredura = central?.saude != null;
  if (central?.saude) for (const [i, a] of central.saude.achados.slice(0, 8).entries()) sinais.push({ id: `saude-${i}`, texto: a });
  if (!temVarredura) {
    if (frota && agora !== null) {
      const semSinal = frota.agentes.filter((a) => a.status === 'busy' && (idadeEmMin(a.vistoEm, agora) ?? 0) > 120);
      if (semSinal.length > 0) sinais.push({ id: 'busy-sem-sinal', texto: `${semSinal.length} agente${semSinal.length === 1 ? '' : 's'} como "trabalhando" sem sinal há mais de 2 h (${semSinal.slice(0, 3).map((a) => a.nome).join(', ')}${semSinal.length > 3 ? '…' : ''})` });
    }
    if (central) {
      if ((central.fila.maisAntigoMin ?? 0) > 30) sinais.push({ id: 'fila-velha', texto: `Comando parado na fila há ${minutos(central.fila.maisAntigoMin)}` });
      for (const r of central.rotinas.filter((x) => x.ativa && x.estado === 'error')) sinais.push({ id: `rotina-${r.slug}`, texto: `Rotina "${r.titulo}" terminou com erro${r.erro ? `: ${r.erro.slice(0, 100)}` : ''}` });
    }
  }
  if (frota) {
    const comErro = frota.agentes.filter((a) => a.status === 'error');
    if (comErro.length > 0) sinais.push({ id: 'agentes-erro', texto: `${comErro.length} agente${comErro.length === 1 ? '' : 's'} com erro: ${comErro.slice(0, 3).map((a) => a.nome).join(', ')}` });
  }
  if (central) {
    for (const a of central.contas.filter((x) => x.estado === 'limit_reached')) sinais.push({ id: `conta-${a.rotulo}`, texto: `Conta ${a.rotulo} em limite${a.voltaEm ? `, volta ${em(a.voltaEm, agora)}` : ''}` });
    for (const p of central.pulsos) {
      const s = situacaoDoPulso(p, agora);
      if (s === 'atrasada' || s === 'erro') sinais.push({ id: `pulso-${p.slug}`, texto: `"${p.titulo}" ${s === 'erro' ? 'falhou na última vez' : `está atrasada (última ${ha(p.ultimaEm, agora)})`}` });
    }
  }
  return sinais;
}

function PainelDeSinais({ sinais, carregado }: { sinais: Sinal[]; carregado: boolean }) {
  return (
    <Painel titulo="Sinais de atenção" nota="lidos dos números desta página">
      {!carregado ? (
        <p className={c.vazio}>Lendo os números…</p>
      ) : sinais.length === 0 ? (
        <p className={c.tudoBem}>Nenhum sinal de atenção agora: fila, rotinas, contas e agentes dentro do esperado.</p>
      ) : (
        <ul className={c.sinais}>
          {sinais.map((s) => (
            <li key={s.id}>{s.texto}</li>
          ))}
        </ul>
      )}
    </Painel>
  );
}

export function PainelDeEficiencia({
  central,
  velocidade,
  agora,
  sinais,
}: {
  central: CentralResumo | null;
  velocidade: Velocidade | null;
  agora: number | null;
  sinais: Sinal[];
}) {
  return (
    <div className={c.paineis}>
      {central ? <PainelDoVega central={central} /> : null}
      {central ? <PainelDosDiretores central={central} /> : null}
      <PainelDeVelocidade v={velocidade} />
      {central ? <PainelDaFila central={central} /> : null}
      {central ? <PainelDasRotinas central={central} agora={agora} /> : null}
      {central ? <PainelDasCotas central={central} agora={agora} /> : null}
      <PainelDeSinais sinais={sinais} carregado={central !== null} />
    </div>
  );
}
