'use client';

// Página de VMs (D1e): as máquinas que executam código para a frota — as do Grok, os Cloud Agents do Cursor (inclusive
// o chat do Origin), as VMs do Colab e as CLIs locais —, como o banco calcula em GET compute?kind=vms. Cada uma com
// como foi acionada, máquina e GPU, host, repositório e branch, a última execução, quem a opera e o projeto. A aba
// "Sessões do Colab" mantém o painel do Colab (sessões, jobs e CUs). Nada aqui é inventado: campo sem dado não aparece.
import React, { useMemo, useState } from 'react';
import { PageHeader, StatTile, StatusDot, Skeleton, ErrorState, rotuloDaTela } from '@painel/ui';
import { Cpu, ExternalLink, Layers, GitBranch, Clock, Sparkles, Bot, RefreshCw, Server, Archive } from 'lucide-react';
import { useFrota } from '../agentes/frota/useFrota';
import { haQuanto, NOME_DO_STATUS } from '../agentes/frota/frota-api';
import { abrirConversaCom } from '../agentes/frota/FrotaPorProjeto';
import { LogoDoAgente } from '../../components/vega/LogoDoAgente';
import { ArsenalDaCamada, BotaoDoManual, IconeDaCamada, SeloDaCamada } from '../../components/frota/ManualDeBordo';
import { narrativaDoTipo, nomeDaCamada, useManualDeBordo, type Camada } from '../../lib/camadas';
import { VazioDesenhado } from '../../components/vega/VazioDesenhado';
import { ColabDashboard } from '../colab/ColabDashboard';
import { duracao } from '../inicio/velocidade';
import { familiaDaMaquina, NOME_DA_FAMILIA, NOME_DA_VIA, useComputacao, type Familia, type Maquina } from '../computacao/compute-api';
import estilos from './vms.module.css';

type Aba = 'todas' | Familia | 'sessoes';
const FAMILIAS: Familia[] = ['vps', 'grok', 'cursor', 'origin', 'colab', 'cli'];

const VARIANTE: Record<Maquina['status'], 'accent' | 'ok' | 'danger' | 'idle'> = {
  busy: 'accent',
  online: 'ok',
  error: 'danger',
  idle: 'idle',
  offline: 'idle',
};

function CartaoDaMaquina({ vm, aoFalar }: { vm: Maquina; aoFalar: (() => void) | null }) {
  const familia = familiaDaMaquina(vm);
  const exec = vm.ultimaExecucao;
  const ferramenta = familia === 'colab' ? 'colab' : familia === 'origin' ? 'origin_web' : familia === 'cursor' ? 'cursor_cloud' : vm.tipo;
  const { manual } = useManualDeBordo();
  const narrativa = narrativaDoTipo(manual, vm.tipo, vm.provedor);
  return (
    <div className={estilos.cartaoVm} data-aposentada={!!vm.aposentadaEm}>
      <div>
        <div className={estilos.topoVm}>
          <div className={estilos.identidadeVm}>
            <div className={estilos.iconeProvedor} aria-hidden="true">
              <LogoDoAgente tipo={ferramenta} provedor={vm.provedor} tamanho={20} />
            </div>
            <div className={estilos.titulosVm}>
              <h3 className={estilos.nomeVm} title={vm.nome}>
                {vm.nome}
              </h3>
              <span className={estilos.subtituloVm}>
                {NOME_DA_FAMILIA[familia]}
                {vm.via ? ` · ${NOME_DA_VIA[vm.via]}` : ''}
              </span>
              <span className={estilos.subtituloVm}>
                <SeloDaCamada camada={vm.camada} />
                {narrativa ? ` ${narrativa}` : null}
              </span>
            </div>
          </div>
          <div className={estilos.estado}>
            <StatusDot status={VARIANTE[vm.status]} pulse={vm.status === 'busy'} />
            <span>{vm.aposentadaEm ? 'aposentada' : (NOME_DO_STATUS[vm.status] ?? vm.status)}</span>
          </div>
        </div>

        <div className={estilos.corpoVm}>
          {vm.maquina || vm.gpu || vm.host ? (
            <p className={estilos.ficha}>
              <Server size={11} aria-hidden="true" />
              {[vm.maquina, vm.gpu ? `GPU ${vm.gpu}` : null, vm.host].filter(Boolean).join(' · ')}
            </p>
          ) : null}
          {vm.repo || vm.branch ? (
            <p className={estilos.ficha}>
              <GitBranch size={11} aria-hidden="true" />
              {[vm.repo, vm.branch].filter(Boolean).join(' @ ')}
            </p>
          ) : null}

          {exec?.resumo || exec?.estado ? (
            <div className={estilos.blocoExecucao}>
              <div className={estilos.execucaoTopo}>
                <Cpu size={12} aria-hidden="true" />
                <span>Última execução{exec.estado ? ` · ${exec.estado}` : ''}</span>
                {exec.duracaoMin !== null ? <em>{duracao(exec.duracaoMin)}</em> : null}
              </div>
              {exec.resumo ? <p className={estilos.resumoExecucao}>{exec.resumo}</p> : null}
            </div>
          ) : null}

          <div className={estilos.metaLinha}>
            {vm.projeto ? (
              <span className={estilos.tagProjeto}>
                <Layers size={10} aria-hidden="true" />
                {vm.projeto.nome}
              </span>
            ) : null}
            {vm.pai ? (
              <span className={estilos.metaItem}>
                <Bot size={11} aria-hidden="true" />
                <span>
                  operada por <strong>{vm.pai.nome}</strong>
                </span>
              </span>
            ) : null}
            <span className={estilos.metaItem}>
              <Clock size={11} aria-hidden="true" />
              <span>{haQuanto(vm.vistoEm)}</span>
            </span>
          </div>
        </div>
      </div>

      <div className={estilos.rodapeVm}>
        <div>
          {vm.link ? (
            <a href={vm.link} target="_blank" rel="noopener noreferrer" className={estilos.linkRef}>
              <span>Abrir a máquina</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          ) : vm.ref ? (
            <span className={estilos.refTexto} title={vm.ref}>
              {vm.ref}
            </span>
          ) : null}
        </div>
        {aoFalar ? (
          <button type="button" className={estilos.botaoFalar} onClick={aoFalar} aria-label={`Falar com o Vega sobre ${vm.nome}`}>
            <Sparkles size={11} aria-hidden="true" />
            <span>Falar com o Vega</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function VmsDashboard() {
  const [aposentadas, setAposentadas] = useState(false);
  const { dados, carregando, erro, recarregar } = useComputacao('vms', { aposentados: aposentadas });
  const { frota } = useFrota();
  const [aba, setAba] = useState<Aba>('todas');
  const { manual } = useManualDeBordo();

  const maquinas = useMemo(() => dados?.maquinas ?? [], [dados]);
  const contagem = useMemo(() => {
    const porFamilia = Object.fromEntries(FAMILIAS.map((f) => [f, 0])) as Record<Familia, number>;
    for (const m of maquinas) porFamilia[familiaDaMaquina(m)]++;
    const ativas = maquinas.filter((m) => !m.aposentadaEm);
    return {
      porFamilia,
      total: ativas.length,
      noAr: ativas.filter((m) => m.status === 'online' || m.status === 'busy').length,
      trabalhando: ativas.filter((m) => m.status === 'busy').length,
      comGpu: ativas.filter((m) => m.gpu).length,
    };
  }, [maquinas]);
  const visiveis = aba === 'todas' ? maquinas : aba === 'sessoes' ? [] : maquinas.filter((m) => familiaDaMaquina(m) === aba);
  const sessoes = dados?.sessoesDoColab ?? [];

  return (
    <div className={estilos.tela}>
      <PageHeader
        eyebrow={rotuloDaTela('vms')}
        title="Máquinas virtuais"
        description="As máquinas que executam código para a frota: a VPS, as do Grok, o Cursor Cloud e o Origin, o Colab e as CLIs locais."
      />

      <section className={estilos.heroi} aria-label="Resumo das máquinas">
        <StatTile title="Máquinas" value={contagem.total} subtitle={`${contagem.noAr} no ar`} />
        <StatTile title="Trabalhando agora" value={contagem.trabalhando} subtitle={contagem.trabalhando ? 'executando' : 'nenhuma executando'} />
        <StatTile title="Cursor e Origin" value={contagem.porFamilia.cursor + contagem.porFamilia.origin} subtitle={`${contagem.porFamilia.cursor} Cloud · ${contagem.porFamilia.origin} Origin`} />
        <StatTile title="Sessões do Colab" value={sessoes.length} subtitle={contagem.comGpu ? `${contagem.comGpu} máquina(s) com GPU` : 'última de cada sessão'} />
      </section>

      <div className={estilos.barraControles}>
        <div className={estilos.segmentoContainer}>
          <div className="s-segmento" role="group" aria-label="Família das máquinas">
            <button type="button" aria-pressed={aba === 'todas'} onClick={() => setAba('todas')}>
              Todas ({maquinas.length})
            </button>
            {FAMILIAS.filter((f) => contagem.porFamilia[f] > 0).map((f) => (
              <button key={f} type="button" aria-pressed={aba === f} onClick={() => setAba(f)}>
                {NOME_DA_FAMILIA[f]} ({contagem.porFamilia[f]})
              </button>
            ))}
            <button type="button" aria-pressed={aba === 'sessoes'} onClick={() => setAba('sessoes')}>
              Sessões do Colab e CUs
            </button>
          </div>
        </div>
        <div className={estilos.acoes}>
          <BotaoDoManual camadaInicial="fabrica" />
          <button type="button" className={estilos.botaoFalar} aria-pressed={aposentadas} onClick={() => setAposentadas((v) => !v)}>
            <Archive size={13} aria-hidden="true" />
            <span>{aposentadas ? 'Esconder aposentadas' : 'Ver aposentadas'}</span>
          </button>
          <button type="button" onClick={recarregar} className={estilos.botaoFalar} aria-label="Atualizar as máquinas">
            <RefreshCw size={13} aria-hidden="true" />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {aba === 'sessoes' ? (
        <ColabDashboard />
      ) : carregando && !dados ? (
        <Skeleton style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
      ) : erro && !dados ? (
        <ErrorState title="As máquinas não responderam" message={erro} onRetry={recarregar} />
      ) : visiveis.length === 0 ? (
        <VazioDesenhado
          arte="empty-vms"
          titulo={maquinas.length ? 'Nenhuma máquina nesta família' : 'Nenhuma máquina registrada'}
          texto="As máquinas aparecem aqui quando um bot do Grok as registra (a2a bot agente upsert) ou quando executam algo."
        />
      ) : (
        // por camada (2026-10-30): primeiro as Fábricas (Cursor Cloud, Colab, VMs), depois os Gerentes (CLIs locais)
        (['fabrica', 'gerente', 'agente', 'worker', 'diretor', 'sol'] as Camada[])
          .map((c) => [c, visiveis.filter((m) => m.camada === c)] as const)
          .filter(([, l]) => l.length)
          .map(([c, lista]) => (
            <section key={c} aria-label={nomeDaCamada(c, manual)} className={estilos.secaoDaCamada}>
              <h2 className={estilos.tituloDaCamada}>
                <IconeDaCamada camada={c} tamanho={15} /> {nomeDaCamada(c, manual)}
                <span>{manual?.camadas.find((x) => x.camada === c)?.narrativa}</span>
              </h2>
              <div className={estilos.gradeVms} role="region" aria-label={`Máquinas: ${nomeDaCamada(c, manual)}`}>
                {lista.map((vm) => {
                  const agente = frota?.agentes.find((a) => a.slug === vm.slug);
                  return <CartaoDaMaquina key={vm.slug} vm={vm} aoFalar={agente && frota ? () => abrirConversaCom(agente, frota) : null} />;
                })}
              </div>
            </section>
          ))
      )}
      <ArsenalDaCamada camada="fabrica" />
    </div>
  );
}
