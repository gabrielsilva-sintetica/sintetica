'use client';

// A página do Spider (/spider): o retrato dele por estado, a teia ao vivo (o criativo), os casos, o que ele lê dos logs dos
// Diretores, o fluxo em paralelo e as sondas da máquina. Linguagem do site: rótulo [NN / Tela], título display, chips.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Skeleton, numeroDaTela } from '@painel/ui';
import { HeroDoSpider } from '../../components/spider/HeroDoSpider';
import { PECAS_DA_TEIA, carregarImagem } from '../../components/spider/pecas-da-teia';
import { haQuanto, TEXTO_DO_ESTADO } from '../../components/spider/spider-api';
import { COR_DA_CAMADA, type Camada } from '../../lib/camadas';
import { useEmDemonstracao } from '../../lib/use-demo';
import { mensagemDeErro } from '../../lib/http';
import { tocarSom } from '../../lib/sons';
import { useFrota } from '../agentes/frota/useFrota';
import { abrirConversaCom } from '../agentes/frota/FrotaPorProjeto';
import h from '../../app/(painel)/home.module.css';
import { rodarCiclo } from './api';
import { Casos } from './Casos';
import { Filas, FluxoEmParalelo, QuemMandaLog, RegrasSemOrigem, RepetidosEErros } from './LogsEFluxo';
import { SondasEMaquina } from './SondasEMaquina';
import { TeiaViva } from './TeiaViva';
import { useSpider } from './useSpider';
import estilos from './spider-pagina.module.css';

const NOME_DA_CAMADA: Record<Camada, string> = { sol: 'Sol', diretor: 'Diretores', gerente: 'Gerentes', fabrica: 'Indústrias', worker: 'Workers', agente: 'Especialistas' };

function Rotulo({ n, secao, dim, sub }: { n: string; secao: string; dim?: string; sub?: boolean }) {
  return (
    <p className={h.eyebrow}>
      [{n} {sub ? '·' : '/'} {secao}]{dim ? <span className={h.eyebrowDim}>{dim}</span> : null}
    </p>
  );
}

/** O banner da página (peça do ChatGPT feita pelos Workers): só aparece quando o arquivo existe. */
function usarBanner(): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    void carregarImagem(PECAS_DA_TEIA.banner).then((img) => {
      if (vivo && img) setUrl(PECAS_DA_TEIA.banner);
    });
    return () => {
      vivo = false;
    };
  }, []);
  return url;
}

export function SpiderPagina() {
  const demo = useEmDemonstracao();
  const { teia, estado, consertos, casos, logs } = useSpider(!demo);
  const { frota } = useFrota(!demo);
  const banner = usarBanner();
  const [camadas, setCamadas] = useState<ReadonlySet<Camada> | null>(null);
  const [soPresos, setSoPresos] = useState(false);
  const [ciclo, setCiclo] = useState<{ rodando: boolean; texto: string | null }>({ rodando: false, texto: null });

  const contagem = useMemo(() => {
    const c = new Map<Camada, number>();
    for (const n of teia?.nos ?? []) c.set(n.camada, (c.get(n.camada) ?? 0) + 1);
    return c;
  }, [teia]);
  const camadasPresentes = (Object.keys(NOME_DA_CAMADA) as Camada[]).filter((c) => contagem.has(c));
  const casosAbertos = casos.dados?.filter((c) => c.estado !== 'resolvido').length ?? null;

  const alternar = (c: Camada) => {
    tocarSom('selecao');
    setCamadas((atual) => {
      const todas = new Set(camadasPresentes);
      const base = atual ? new Set(atual) : new Set(todas);
      if (base.has(c)) base.delete(c);
      else base.add(c);
      return base.size === 0 || base.size === todas.size ? null : base;
    });
  };

  const escolher = useCallback(
    (slug: string) => {
      const a = frota?.agentes.find((x) => x.slug === slug);
      if (a && frota) abrirConversaCom(a, frota);
    },
    [frota],
  );

  const rodar = async () => {
    setCiclo({ rodando: true, texto: null });
    tocarSom('powerup');
    try {
      const r = await rodarCiclo();
      setCiclo({ rodando: false, texto: `Ciclo rodado: ${r.consertos} conserto${r.consertos === 1 ? '' : 's'} por código, ${r.casosAbertos} caso${r.casosAbertos === 1 ? '' : 's'} aberto${r.casosAbertos === 1 ? '' : 's'}.` });
    } catch (e) {
      setCiclo({ rodando: false, texto: `Não rodou: ${mensagemDeErro(e)}` });
    }
  };

  const n = numeroDaTela('spider');
  const nn = (k: number) => String(k).padStart(2, '0');

  return (
    <div className={h.pagina}>
      <section className={estilos.hero} data-estado={estado} aria-labelledby="titulo-spider">
        {banner ? <span className={estilos.heroFundo} style={{ backgroundImage: `url(${banner})` }} aria-hidden="true" /> : <span className={estilos.heroTeia} aria-hidden="true" />}
        <div className={estilos.heroTexto}>
          <Rotulo n={n} secao="Spider" dim="Especialista · teia, debugging e eficiência" />
          <h1 id="titulo-spider" className={h.display}>
            Spider <span className={h.displayAcento}>a teia</span>
          </h1>
          <p className={h.lead}>
            Interconecta os agentes, lê os logs que cada Diretor manda, pede os que faltam, vigia erro e eficiência e conserta o que o código conserta. O que o código não resolve vira conversa com o agente de API Claude.
          </p>
          <div className={h.chips}>
            <span className={`${h.chip} ${estado === 'alerta' ? h.chipAlerta : estado === 'consertando' ? h.chipAcento : h.chipOk}`}>
              <span className={h.chipPonto} aria-hidden="true" />
              {TEXTO_DO_ESTADO[estado].split(':')[0]}
            </span>
            <span className={h.chip}>{teia?.ronda ? `Ronda da VPS ${haQuanto(teia.ronda.em)}` : 'VPS: ainda não rodou'}</span>
            <span className={h.chip}>Ciclo da API {teia ? haQuanto(teia.cicloEm) : '…'}</span>
          </div>
          <div className={estilos.acoes}>
            <button type="button" className={estilos.botao} onClick={rodar} disabled={ciclo.rodando}>
              {ciclo.rodando ? 'Rodando…' : 'Rodar o ciclo agora'}
            </button>
            {ciclo.texto ? (
              <span className={estilos.acaoTexto} role="status">
                {ciclo.texto}
              </span>
            ) : null}
          </div>
          <ul className={estilos.placar}>
            <li>
              <span>Agentes na teia</span>
              <strong>{teia ? teia.nos.length : '—'}</strong>
            </li>
            <li data-alerta={!!teia && teia.presos > 0}>
              <span>Presos</span>
              <strong>{teia ? teia.presos : '—'}</strong>
            </li>
            <li>
              <span>Casos abertos</span>
              <strong>{casosAbertos ?? '—'}</strong>
            </li>
            <li>
              <span>Consertos vistos</span>
              <strong>{consertos}</strong>
            </li>
          </ul>
        </div>
        <div className={estilos.heroRetrato}>
          <HeroDoSpider altura={420} estado={estado} className={estilos.retrato} />
        </div>
      </section>

      <section aria-labelledby="titulo-teia">
        <Rotulo n={nn(1)} secao="A teia ao vivo" sub dim="nós são agentes; fios, quem criou, conversou e comandou" />
        <div className={h.secaoTopo}>
          <h2 id="titulo-teia" className={h.secaoTitulo}>
            A teia
          </h2>
          <div className={estilos.filtros} role="group" aria-label="Camadas da teia">
            {camadasPresentes.map((c) => {
              const ligada = !camadas || camadas.has(c);
              return (
                <button key={c} type="button" className={estilos.filtro} data-ligada={ligada} aria-pressed={ligada} onClick={() => alternar(c)} style={{ ['--cor' as string]: COR_DA_CAMADA[c] }}>
                  <i aria-hidden="true" />
                  {NOME_DA_CAMADA[c]} <span>{contagem.get(c)}</span>
                </button>
              );
            })}
            <button type="button" className={estilos.filtro} data-ligada={soPresos} aria-pressed={soPresos} onClick={() => setSoPresos((v) => !v)} style={{ ['--cor' as string]: '#f87171' }}>
              <i aria-hidden="true" />
              Só os presos
            </button>
          </div>
        </div>
        <TeiaViva teia={teia} estado={estado} camadasAtivas={camadas} soPresos={soPresos} aoEscolher={escolher} />
      </section>

      <section aria-labelledby="titulo-casos">
        <Rotulo n={nn(2)} secao="Casos" sub dim="o que a varredura e a aplicação abriram" />
        <div className={h.secaoTopo}>
          <h2 id="titulo-casos" className={h.secaoTitulo}>
            Casos do Spider
          </h2>
        </div>
        <Casos casos={casos.dados} erro={casos.erro} />
      </section>

      <section aria-labelledby="titulo-logs">
        <Rotulo n={nn(3)} secao="Logs dos agentes" sub dim={logs.dados ? `últimas ${logs.dados.horas} horas` : undefined} />
        <div className={h.secaoTopo}>
          <h2 id="titulo-logs" className={h.secaoTitulo}>
            Quem manda log
          </h2>
        </div>
        {logs.indisponivel ? (
          <p className={h.vazio}>O dossiê de logs ainda não está no ar (falta a rota `spider/dossie` no servidor).</p>
        ) : logs.dados ? (
          <QuemMandaLog logs={logs.dados} />
        ) : logs.erro ? (
          <p className={h.vazio}>Não deu para ler os logs: {logs.erro}</p>
        ) : (
          <Skeleton style={{ height: '260px', borderRadius: 'var(--radius-lg)' }} />
        )}
      </section>

      {logs.dados ? (
        <section aria-labelledby="titulo-fluxo">
          <Rotulo n={nn(4)} secao="Filas e fluxo" sub dim="filas, latências e o que dá para fazer em paralelo" />
          <div className={h.secaoTopo}>
            <h2 id="titulo-fluxo" className={h.secaoTitulo}>
              Fluxo em paralelo
            </h2>
          </div>
          <div className={estilos.duas}>
            <div>
              <h3 className={estilos.subtitulo}>Filas e latências</h3>
              <Filas logs={logs.dados} />
            </div>
            <div>
              <h3 className={estilos.subtitulo}>Bots com fila e agentes parados</h3>
              <FluxoEmParalelo logs={logs.dados} />
            </div>
          </div>
          <RepetidosEErros logs={logs.dados} />
          <h3 className={estilos.subtitulo}>Regras sem origem (R13)</h3>
          <RegrasSemOrigem logs={logs.dados} />
        </section>
      ) : null}

      <section aria-labelledby="titulo-sondas">
        <Rotulo n={nn(logs.dados ? 5 : 4)} secao="Sondas e máquina" sub dim="serviços no ar e a máquina onde ele roda" />
        <div className={h.secaoTopo}>
          <h2 id="titulo-sondas" className={h.secaoTitulo}>
            Máquina interna
          </h2>
        </div>
        <SondasEMaquina ronda={teia?.ronda ?? null} />
      </section>
    </div>
  );
}
