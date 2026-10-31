'use client';

// Manual de Bordo (2026-10-30): as camadas da frota e a ficha de cada ferramenta (para que serve, quando não usar,
// como chamar, conta, custo e limites), homologadas e candidatas, de GET manual-de-bordo. É a referência do Gabriel e
// do Vega para escolher quem faz o quê. Nomes e narrativa vêm da API (o Gabriel ainda pode trocá-los).
// `SeloDaCamada` é o rótulo de camada usado na galáxia, nas páginas de agentes, VMs e workers e no rádio.
import React, { useState } from 'react';
import { BookOpen, Factory, Plane, RadioTower, Rocket, Sparkles, Sun } from 'lucide-react';
import { Sheet } from '@painel/ui';
import { LogoDoAgente } from '../vega/LogoDoAgente';
import { HeroDoSpider } from '../spider/HeroDoSpider';
import { SpiderIcone } from '../spider/SpiderIcone';
import { CAMADAS, COR_DA_CAMADA, ICONE_DA_CAMADA, nomeDaCamada, useManualDeBordo, type Camada, type FichaDoManual } from '../../lib/camadas';
import estilos from './manual-de-bordo.module.css';

const ICONES = { Sun, RadioTower, Rocket, Sparkles, Factory, Plane };

export function IconeDaCamada({ camada, tamanho = 13 }: { camada: Camada; tamanho?: number }) {
  const I = ICONES[ICONE_DA_CAMADA[camada]];
  return <I size={tamanho} aria-hidden="true" color={COR_DA_CAMADA[camada]} />;
}

/** Rótulo da camada: ícone na cor dela e o nome (o da API). `compacto` = só o ícone, com o nome no title. */
export function SeloDaCamada({ camada, compacto = false, className }: { camada: Camada; compacto?: boolean; className?: string }) {
  const { manual } = useManualDeBordo();
  const nome = nomeDaCamada(camada, manual);
  return (
    <span
      className={`${estilos.selo} ${className ?? ''}`}
      style={{ '--cor-da-camada': COR_DA_CAMADA[camada] } as React.CSSProperties}
      title={manual?.camadas.find((c) => c.camada === camada)?.narrativa ?? nome}
      data-camada={camada}
    >
      <IconeDaCamada camada={camada} />
      {compacto ? <span className={estilos.soLeitor}>{nome}</span> : <span>{nome}</span>}
    </span>
  );
}

function Ficha({ f }: { f: FichaDoManual }) {
  return (
    <article className={estilos.ficha} data-status={f.status} style={{ '--cor-da-camada': COR_DA_CAMADA[f.camada] } as React.CSSProperties}>
      {f.slug === 'spider' ? <HeroDoSpider altura={150} /> : null}
      <header className={estilos.fichaTopo}>
        <span className={estilos.fichaLogo}>
          {f.slug === 'spider' ? <SpiderIcone tamanho={22} titulo="Spider" /> : <LogoDoAgente tipo={f.tipo ?? 'other'} provedor={f.slug === 'kaggle' ? 'kaggle' : f.provedor} tamanho={20} />}
        </span>
        <span className={estilos.fichaNomes}>
          <strong>{f.nome}</strong>
          {f.narrativa ? <span className={estilos.fichaNarrativa}>{f.narrativa}</span> : null}
        </span>
        <span className={estilos.fichaStatus} data-status={f.status}>
          {f.status === 'homologado' ? 'Homologado' : f.status === 'candidato' ? 'Candidato' : 'Fora'}
        </span>
      </header>
      {f.paraQue.length ? (
        <div className={estilos.bloco}>
          <span className={estilos.rotulo}>Para que</span>
          <ul>
            {f.paraQue.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {f.naoUsar.length ? (
        <div className={estilos.bloco} data-tom="aviso">
          <span className={estilos.rotulo}>Não usar para</span>
          <ul>
            {f.naoUsar.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {f.comoChamar ? (
        <div className={estilos.bloco}>
          <span className={estilos.rotulo}>Como chamar</span>
          <code className={estilos.codigo}>{f.comoChamar}</code>
        </div>
      ) : null}
      <dl className={estilos.dados}>
        {f.conta ? (
          <>
            <dt>Conta</dt>
            <dd>{f.conta}</dd>
          </>
        ) : null}
        {f.custo ? (
          <>
            <dt>Custo</dt>
            <dd>{f.custo}</dd>
          </>
        ) : null}
        {f.limites ? (
          <>
            <dt>Limites</dt>
            <dd>{f.limites}</dd>
          </>
        ) : null}
        {f.onde ? (
          <>
            <dt>Onde</dt>
            <dd>{f.onde}</dd>
          </>
        ) : null}
      </dl>
    </article>
  );
}

/** Gaveta com as camadas e as fichas. `camadaInicial` abre já filtrada (ex.: a página de workers abre em Workers). */
export function GavetaDoManual({ aberto, aoFechar, camadaInicial = null }: { aberto: boolean; aoFechar: () => void; camadaInicial?: Camada | null }) {
  const { manual, carregando, erro } = useManualDeBordo(aberto);
  const [filtro, setFiltro] = useState<Camada | null>(camadaInicial);
  const [soHomologados, setSoHomologados] = useState(false);
  const camadas = (manual?.camadas.length ? manual.camadas.map((c) => c.camada) : [...CAMADAS]).filter((c) => !filtro || c === filtro);
  const itens = (manual?.itens ?? []).filter((i) => !soHomologados || i.status === 'homologado');

  return (
    <Sheet open={aberto} onOpenChange={(v) => (v ? undefined : aoFechar())} title="Manual de Bordo" description="Quem faz o quê na frota: as camadas e a ficha de cada ferramenta.">
      <div className={estilos.filtros} role="toolbar" aria-label="Filtrar por camada">
        <button type="button" className={estilos.filtro} aria-pressed={filtro === null} onClick={() => setFiltro(null)}>
          Todas
        </button>
        {CAMADAS.map((c) => (
          <button
            key={c}
            type="button"
            className={estilos.filtro}
            aria-pressed={filtro === c}
            onClick={() => setFiltro(filtro === c ? null : c)}
            style={{ '--cor-da-camada': COR_DA_CAMADA[c] } as React.CSSProperties}
          >
            <IconeDaCamada camada={c} />
            {nomeDaCamada(c, manual)}
          </button>
        ))}
        <button type="button" className={estilos.filtro} aria-pressed={soHomologados} onClick={() => setSoHomologados(!soHomologados)}>
          Só homologados
        </button>
      </div>

      {erro ? <p className={estilos.erro}>Não consegui ler o Manual de Bordo: {erro}</p> : null}
      {carregando && !manual ? <p className={estilos.vazio}>Abrindo o manual…</p> : null}

      {camadas.map((c) => {
        const info = manual?.camadas.find((x) => x.camada === c);
        const fichas = itens.filter((i) => i.camada === c);
        if (!info && !fichas.length) return null;
        return (
          <section key={c} className={estilos.camada} style={{ '--cor-da-camada': COR_DA_CAMADA[c] } as React.CSSProperties} aria-label={nomeDaCamada(c, manual)}>
            <header className={estilos.camadaTopo}>
              <IconeDaCamada camada={c} tamanho={18} />
              <div>
                <h3>{nomeDaCamada(c, manual)}</h3>
                {info?.narrativa ? <p>{info.narrativa}</p> : null}
              </div>
              <span className={estilos.contagem}>{fichas.length}</span>
            </header>
            <div className={estilos.fichas}>
              {fichas.map((f) => (
                <Ficha key={f.slug} f={f} />
              ))}
            </div>
          </section>
        );
      })}
    </Sheet>
  );
}

/**
 * O arsenal de uma camada direto na página (Workers e VMs): as fichas homologadas e as em homologação, com para que
 * serve, custo, conta e status. Pedido da sessão de testes da frota (2026-10-30): o Gabriel ver o arsenal inteiro.
 */
export function ArsenalDaCamada({ camada }: { camada: Camada }) {
  const { manual, carregando, erro } = useManualDeBordo();
  const fichas = (manual?.itens ?? []).filter((i) => i.camada === camada && i.status !== 'fora');
  const homologados = fichas.filter((f) => f.status === 'homologado').length;
  const info = manual?.camadas.find((c) => c.camada === camada);
  if (erro || (!carregando && !fichas.length)) return null;
  return (
    <section className={estilos.arsenal} style={{ '--cor-da-camada': COR_DA_CAMADA[camada] } as React.CSSProperties} aria-label={`Arsenal: ${nomeDaCamada(camada, manual)}`}>
      <header className={estilos.camadaTopo}>
        <IconeDaCamada camada={camada} tamanho={18} />
        <div>
          <h3>Arsenal · {nomeDaCamada(camada, manual)}</h3>
          <p>
            {info?.narrativa ? `${info.narrativa} ` : ''}
            {fichas.length ? `${homologados} homologados e ${fichas.length - homologados} em homologação.` : 'Abrindo o manual…'}
          </p>
        </div>
      </header>
      <div className={estilos.gradeDoArsenal}>
        {fichas.map((f) => (
          <Ficha key={f.slug} f={f} />
        ))}
      </div>
    </section>
  );
}

/** Botão que abre o Manual de Bordo (galáxia, Agentes, VMs, Workers). */
export function BotaoDoManual({ camadaInicial = null, className }: { camadaInicial?: Camada | null; className?: string }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button type="button" className={`${estilos.botao} ${className ?? ''}`} onClick={() => setAberto(true)} data-testid="botao-manual-de-bordo">
        <BookOpen size={14} aria-hidden="true" />
        <span>Manual de Bordo</span>
      </button>
      {aberto ? <GavetaDoManual aberto={aberto} aoFechar={() => setAberto(false)} camadaInicial={camadaInicial} /> : null}
    </>
  );
}
