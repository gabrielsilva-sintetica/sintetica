'use client';

// O Guia do painel: índice lateral, busca, o que há de novo, o tour de cada tela, as visualizações, a plataforma e o
// que está em construção. Todo o texto vem dos arquivos de dados de `conteudo/` (ver README).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { NAV_ITEMS, PageHeader, itemVisivel, rotuloDaTela, type NavItem } from '@painel/ui';
import { ExternalLink, ListTree, Search } from 'lucide-react';
import { useUsuario } from '../../lib/usuario';
import {
  ATALHOS,
  EM_CONSTRUCAO,
  NOVIDADES,
  PLATAFORMA,
  VISUALIZACOES,
  casa,
  secoesDoTour,
  textoDaTela,
  textoDoTopico,
} from './dados';
import type { EstadoDaPendencia, TelaDoGuia, TopicoDoGuia } from './types';
import s from './guia.module.css';

const ESTADOS: Record<EstadoDaPendencia, string> = {
  'em-andamento': 'Em andamento',
  'nao-conferido': 'Não conferido',
  'depende-do-gabriel': 'Depende do Gabriel',
  'a-fazer': 'A fazer',
};

function dataBr(iso: string): string {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

function Tela({ tela, item, visivel }: { tela: TelaDoGuia; item: NavItem; visivel: boolean }) {
  const quem = item.somenteAdmin ? 'Só o admin' : item.somenteCreditos ? 'Só os sócios' : null;
  return (
    <article className={s.cartao} id={`tela-${item.id}`}>
      <header className={s.cartaoTopo}>
        <h4 className={s.h4}>{item.label}</h4>
        <code className={s.rota}>{item.href}</code>
        {quem && <span className={s.selo}>{quem}</span>}
      </header>
      <p className={s.resumo}>{tela.resumo}</p>
      <div className={s.colunas}>
        <section>
          <h5 className={s.h5}>Para que serve</h5>
          <p className={s.texto}>{tela.serve}</p>
          <h5 className={s.h5}>O que se vê</h5>
          <ul className={s.lista}>{tela.mostra.map((t) => <li key={t}>{t}</li>)}</ul>
          <h5 className={s.h5}>O que se pode fazer</h5>
          <ul className={s.lista}>{tela.faz.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
        <section>
          <h5 className={s.h5}>Tour</h5>
          <ol className={s.passos}>
            {tela.passos.map((p) => (
              <li key={p.titulo}>
                <strong>{p.titulo}.</strong> {p.texto}
              </li>
            ))}
          </ol>
          {tela.atalhos && (
            <>
              <h5 className={s.h5}>Atalhos</h5>
              <ul className={s.chips}>{tela.atalhos.map((a) => <li key={a}><kbd>{a}</kbd></li>)}</ul>
            </>
          )}
        </section>
      </div>
      <footer className={s.rodape}>
        {visivel ? (
          <Link className={s.verNaTela} href={`${item.href}?guia=${tela.id}`}>
            <ExternalLink size={14} aria-hidden="true" /> Ver na tela, com o tour
          </Link>
        ) : (
          <span className={s.fonte}>Esta tela não aparece no seu menu.</span>
        )}
        <span className={s.fonte}>Fonte: {tela.fonte}</span>
      </footer>
    </article>
  );
}

function Topico({ t }: { t: TopicoDoGuia }) {
  return (
    <article className={s.cartao} id={t.id}>
      <header className={s.cartaoTopo}>
        <h4 className={s.h4}>{t.titulo}</h4>
        {t.href && <Link className={s.verNaTela} href={t.href}><ExternalLink size={14} aria-hidden="true" /> Abrir</Link>}
      </header>
      <p className={s.resumo}>{t.resumo}</p>
      <dl className={s.itens}>
        {t.itens.map((i) => (
          <div key={i.titulo} className={s.item}>
            <dt>{i.titulo}</dt>
            <dd>{i.texto}</dd>
          </div>
        ))}
      </dl>
      {t.passos && (
        <>
          <h5 className={s.h5}>Experimente</h5>
          <ol className={s.passos}>{t.passos.map((p) => <li key={p.titulo}><strong>{p.titulo}.</strong> {p.texto}</li>)}</ol>
        </>
      )}
      <footer className={s.rodape}><span className={s.fonte}>Fonte: {t.fonte}</span></footer>
    </article>
  );
}

interface EntradaDoIndice {
  id: string;
  rotulo: string;
  nivel: 1 | 2;
}

export function GuiaPagina() {
  const usuario = useUsuario();
  const perfil = usuario ? { admin: usuario.admin, foco: usuario.foco, creditos: usuario.creditos } : null;
  const [busca, setBusca] = useState('');
  const [indiceAberto, setIndiceAberto] = useState(false);
  const [ativo, setAtivo] = useState('novidades');
  const campo = useRef<HTMLInputElement>(null);

  // "/" foca a busca (fora de campo de texto).
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      const emCampo = alvo?.tagName === 'INPUT' || alvo?.tagName === 'TEXTAREA' || alvo?.isContentEditable;
      if (e.key === '/' && !emCampo && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        campo.current?.focus();
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, []);

  const tour = useMemo(
    () =>
      secoesDoTour(NAV_ITEMS)
        .map(({ sec, telas }) => ({ sec, telas: telas.filter(({ item, tela }) => casa(textoDaTela(tela, item.label), busca)) }))
        .filter((x) => x.telas.length > 0),
    [busca],
  );
  const viz = useMemo(() => VISUALIZACOES.filter((t) => casa(textoDoTopico(t), busca)), [busca]);
  const plat = useMemo(() => PLATAFORMA.filter((t) => casa(textoDoTopico(t), busca)), [busca]);
  const atalhos = useMemo(() => ATALHOS.filter((a) => casa(`${a.teclas} ${a.faz} ${a.onde}`.toLowerCase(), busca)), [busca]);
  const novidades = useMemo(() => NOVIDADES.filter((n) => casa(`${n.titulo} ${n.texto}`, busca)), [busca]);
  const construcao = useMemo(() => EM_CONSTRUCAO.filter((n) => casa(`${n.titulo} ${n.texto} ${ESTADOS[n.estado]}`, busca)), [busca]);

  const total = tour.reduce((n, x) => n + x.telas.length, 0) + viz.length + plat.length + atalhos.length + novidades.length + construcao.length;

  const indice: EntradaDoIndice[] = [
    ...(novidades.length ? [{ id: 'novidades', rotulo: 'O que há de novo', nivel: 1 as const }] : []),
    ...tour.flatMap(({ sec, telas }) => [
      { id: `tour-${sec.id}`, rotulo: `Tour: ${sec.label}`, nivel: 1 as const },
      ...telas.map(({ item }) => ({ id: `tela-${item.id}`, rotulo: item.label, nivel: 2 as const })),
    ]),
    ...(viz.length ? [{ id: 'visualizacoes', rotulo: 'Visualizações criativas', nivel: 1 as const }, ...viz.map((t) => ({ id: t.id, rotulo: t.titulo, nivel: 2 as const }))] : []),
    ...(plat.length ? [{ id: 'plataforma', rotulo: 'A plataforma por inteiro', nivel: 1 as const }, ...plat.map((t) => ({ id: t.id, rotulo: t.titulo, nivel: 2 as const }))] : []),
    ...(atalhos.length ? [{ id: 'atalhos', rotulo: 'Atalhos', nivel: 1 as const }] : []),
    ...(construcao.length ? [{ id: 'em-construcao', rotulo: 'Em construção', nivel: 1 as const }] : []),
  ];

  // Item do índice que está na tela (rolagem).
  useEffect(() => {
    const els = indice.map((e) => document.getElementById(e.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entradas) => {
        const visivel = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visivel) setAtivo(visivel.target.id);
      },
      { rootMargin: '-10% 0px -75% 0px' },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice.map((e) => e.id).join('|')]);

  const nav = (
    <ul className={s.indiceLista}>
      {indice.map((e) => (
        <li key={e.id}>
          <a
            href={`#${e.id}`}
            className={`${s.indiceLink} ${e.nivel === 2 ? s.indiceFilho : ''} ${ativo === e.id ? s.indiceAtivo : ''}`}
            aria-current={ativo === e.id ? 'location' : undefined}
            onClick={() => setIndiceAberto(false)}
          >
            {e.rotulo}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={s.raiz}>
      <PageHeader
        eyebrow={rotuloDaTela('guia')}
        title="Guia do painel"
        description="O painel explicado a quem nunca o viu: o que cada tela faz, como ler as visualizações, como a plataforma funciona e o que ainda está em construção."
      />

      <div className={s.barra}>
        <label className={s.busca}>
          <Search size={16} aria-hidden="true" />
          <input
            ref={campo}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar no guia: fila, zoom, proposta…"
            aria-label="Buscar no guia"
          />
        </label>
        <button type="button" className={s.botaoIndice} onClick={() => setIndiceAberto((v) => !v)} aria-expanded={indiceAberto}>
          <ListTree size={16} aria-hidden="true" /> Índice
        </button>
        <span className={s.contagem} aria-live="polite">{busca ? `${total} resultado(s)` : ''}</span>
      </div>

      {indiceAberto && <nav className={s.indiceMovel} aria-label="Índice do guia">{nav}</nav>}

      <div className={s.grade}>
        <nav className={s.indice} aria-label="Índice do guia">{nav}</nav>

        <div className={s.conteudo}>
          {total === 0 && <p className={s.vazio}>Nada no guia contém “{busca}”. Tente outra palavra.</p>}

          {novidades.length > 0 && (
            <section id="novidades" className={s.secao}>
              <h2 className={s.h2}>O que há de novo</h2>
              <ul className={s.novidades}>
                {novidades.map((n) => (
                  <li key={`${n.data}-${n.titulo}`} className={s.novidade}>
                    <time dateTime={n.data}>{dataBr(n.data)}</time>
                    <div>
                      <strong>{n.titulo}</strong>
                      <p className={s.texto}>{n.texto} {n.href && <Link href={n.href} className={s.link}>Abrir</Link>}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {tour.map(({ sec, telas }) => (
            <section key={sec.id} id={`tour-${sec.id}`} className={s.secao}>
              <h2 className={s.h2}>Tour: {sec.label}</h2>
              <p className={s.texto}>{sec.description}.</p>
              {telas.map(({ item, tela }) => (
                <Tela key={item.id} tela={tela} item={item} visivel={itemVisivel(item, perfil)} />
              ))}
            </section>
          ))}

          {viz.length > 0 && (
            <section id="visualizacoes" className={s.secao}>
              <h2 className={s.h2}>Visualizações criativas: como se lê cada uma</h2>
              <p className={s.texto}>As visualizações não têm texto fixo na tela: o nome aparece só em foco. Aqui está a legenda.</p>
              {viz.map((t) => <Topico key={t.id} t={t} />)}
            </section>
          )}

          {plat.length > 0 && (
            <section id="plataforma" className={s.secao}>
              <h2 className={s.h2}>A plataforma por inteiro</h2>
              {plat.map((t) => <Topico key={t.id} t={t} />)}
            </section>
          )}

          {atalhos.length > 0 && (
            <section id="atalhos" className={s.secao}>
              <h2 className={s.h2}>Atalhos</h2>
              <ul className={s.atalhos}>
                {atalhos.map((a) => (
                  <li key={a.teclas}><kbd>{a.teclas}</kbd><span>{a.faz}</span><em>{a.onde}</em></li>
                ))}
              </ul>
            </section>
          )}

          {construcao.length > 0 && (
            <section id="em-construcao" className={s.secao}>
              <h2 className={s.h2}>Em construção</h2>
              <p className={s.texto}>O que ainda não está pronto ou não foi conferido, lido dos MDs de execução em 01/11/2026. Cada item diz de onde veio.</p>
              <ul className={s.construcao}>
                {construcao.map((c) => (
                  <li key={c.titulo} className={s.cartao}>
                    <header className={s.cartaoTopo}>
                      <h4 className={s.h4}>{c.titulo}</h4>
                      <span className={s.selo} data-estado={c.estado}>{ESTADOS[c.estado]}</span>
                    </header>
                    <p className={s.texto}>{c.texto}</p>
                    <span className={s.fonte}>Fonte: {c.fonte}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
