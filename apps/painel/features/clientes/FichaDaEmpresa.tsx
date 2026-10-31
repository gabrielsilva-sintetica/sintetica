'use client';

// Ficha da empresa na página do cliente (C2h): razão social, CNPJ (com a dúvida anotada quando as fontes divergem),
// cidade e região, porte com fonte, ferramentas, concorrentes e as fontes que o Vega relê. Tudo editável na própria
// ficha; salva direto, sem confirmação e sem validação que bloqueie (o CNPJ é texto livre).

import React, { useEffect, useState } from 'react';
import { Button, useToast } from '@painel/ui';
import {
  AlertTriangle,
  Boxes,
  Building2,
  Landmark,
  ChevronDown,
  ExternalLink,
  Link2,
  MapPin,
  Pencil,
  Plus,
  Save,
  Swords,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { salvarCliente, tempoRelativo } from './api';
import { SeloDaFonte } from './Selos';
import type { Cadastro, DadoDoPorte, Porte, Receita } from './types';
import { mensagemDeErro } from '../../lib/http';
import { pedirSom } from '../../lib/sons';
import styles from './clientes.module.css';

type ChaveDoPorte = keyof Porte;

const PORTE: { k: ChaveDoPorte; nome: string; icone: React.ReactNode; exemplo: string }[] = [
  { k: 'employees', nome: 'Funcionários', icone: <Users size={13} aria-hidden="true" />, exemplo: 'cerca de 40' },
  { k: 'units', nome: 'Unidades', icone: <Boxes size={13} aria-hidden="true" />, exemplo: '75 quartos, 3 lojas…' },
  { k: 'revenue', nome: 'Faturamento', icone: <Wallet size={13} aria-hidden="true" />, exemplo: 'R$ 2 bi em 2025' },
];

export interface RascunhoDaFicha {
  legal_name: string;
  cnpj: string;
  cnpj_duvida: string;
  city: string;
  region: string;
  size: Record<ChaveDoPorte, { value: string; source: string }>;
  tools: string;
  competitors: { name: string; url: string }[];
  sources: { label: string; url: string }[];
}

export function rascunhoDaFicha(c: Cadastro): RascunhoDaFicha {
  const dado = (d: DadoDoPorte | null) => ({ value: d?.value ?? '', source: d?.source ?? '' });
  return {
    legal_name: c.legal_name ?? '',
    cnpj: c.cnpj ?? '',
    cnpj_duvida: c.cnpj_duvida ?? '',
    city: c.city ?? '',
    region: c.region ?? '',
    size: { employees: dado(c.size.employees), units: dado(c.size.units), revenue: dado(c.size.revenue) },
    tools: c.tools.join(', '),
    competitors: c.competitors.map((x) => ({ name: x.name, url: x.url ?? '' })),
    sources: c.sources.map((x) => ({ label: x.label ?? '', url: x.url })),
  };
}

/** Só o que mudou, no formato de upsert_client (listas vão inteiras; vazio limpa; a dúvida vai em metadata). */
export function camposDaFicha(c: Cadastro, r: RascunhoDaFicha): Record<string, unknown> {
  const base = rascunhoDaFicha(c);
  const out: Record<string, unknown> = {};
  for (const k of ['legal_name', 'cnpj', 'city', 'region'] as const) {
    if (r[k].trim() !== base[k].trim()) out[k] = r[k].trim() || null;
  }
  if (r.cnpj_duvida.trim() !== base.cnpj_duvida.trim()) out.metadata = { cnpj_duvida: r.cnpj_duvida.trim() || null };
  const porte = (x: RascunhoDaFicha['size']) =>
    Object.fromEntries(
      PORTE.filter(({ k }) => x[k].value.trim()).map(({ k }) => [
        k,
        { value: x[k].value.trim(), ...(x[k].source.trim() ? { source: x[k].source.trim() } : {}) },
      ]),
    );
  if (JSON.stringify(porte(r.size)) !== JSON.stringify(porte(base.size))) out.size = porte(r.size);
  const ferramentas = (t: string) => t.split(',').map((x) => x.trim()).filter(Boolean);
  if (JSON.stringify(ferramentas(r.tools)) !== JSON.stringify(ferramentas(base.tools))) out.tools = ferramentas(r.tools);
  const concorrentes = (l: RascunhoDaFicha['competitors']) =>
    l.filter((x) => x.name.trim() || x.url.trim()).map((x) => ({ name: x.name.trim() || x.url.trim(), ...(x.url.trim() ? { url: x.url.trim() } : {}) }));
  if (JSON.stringify(concorrentes(r.competitors)) !== JSON.stringify(concorrentes(base.competitors))) out.competitors = concorrentes(r.competitors);
  const fontes = (l: RascunhoDaFicha['sources']) =>
    l.filter((x) => x.url.trim()).map((x) => ({ ...(x.label.trim() ? { label: x.label.trim() } : {}), url: x.url.trim() }));
  if (JSON.stringify(fontes(r.sources)) !== JSON.stringify(fontes(base.sources))) out.sources = fontes(r.sources);
  return out;
}

/** "site.com.br" para mostrar uma fonte sem rótulo. */
export function nomeDaFonte(f: { label: string | null; url: string }): string {
  if (f.label) return f.label;
  try {
    return new URL(f.url).hostname.replace(/^www\./, '');
  } catch {
    return f.url;
  }
}

function ehLink(v: string | null): v is string {
  return !!v && /^https?:\/\//i.test(v);
}

function Fonte({ fonte }: { fonte: string | null }) {
  if (!fonte) return null;
  return ehLink(fonte) ? (
    <a className={styles.fichaFonte} href={fonte} target="_blank" rel="noreferrer noopener">
      fonte: {nomeDaFonte({ label: null, url: fonte })}
    </a>
  ) : (
    <span className={styles.fichaFonte}>fonte: {fonte}</span>
  );
}

function Vazio({ texto = 'a pesquisar' }: { texto?: string }) {
  return <span className={styles.fichaVazio}>{texto}</span>;
}

const dataBR = (iso: string | null) => {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};
const dinheiro = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

/** Receita Federal por código: situação e o que o CNPJ diz, logo abaixo do número. */
export function ReceitaDaEmpresa({ r }: { r: Receita }) {
  const ativa = r.situacao.toUpperCase() === 'ATIVA';
  return (
    <div className={styles.fichaReceita}>
      <span className={styles.fichaReceitaTopo}>
        <Landmark size={13} aria-hidden="true" /> Receita Federal
        <span className={`${styles.fichaSituacao} ${ativa ? styles.fichaSituacaoOk : styles.fichaSituacaoAlerta}`}>
          {r.situacao}
          {r.situacao_desde ? ` desde ${dataBR(r.situacao_desde)}` : ''}
        </span>
      </span>
      <span className={styles.fichaDetalhe}>
        {[r.natureza_juridica, r.abertura ? `aberta em ${dataBR(r.abertura)}` : '', r.capital_social ? `capital ${dinheiro(r.capital_social)}` : '']
          .filter(Boolean)
          .join(' · ')}
      </span>
      {r.atividade ? <span className={styles.fichaDetalhe}>{r.atividade}</span> : null}
      {r.endereco ? <span className={styles.fichaDetalhe}>{r.endereco}</span> : null}
      {r.socios.length ? (
        <span className={styles.chips}>
          {r.socios.map((s) => (
            <span key={s.nome} className={styles.chip} title={s.qualificacao}>
              {s.nome}
            </span>
          ))}
        </span>
      ) : null}
    </div>
  );
}

/** Bloco que abre e fecha para listas longas (fontes, concorrentes, ferramentas); fecha sozinho quando a lista passa de 4. */
function Bloco({ icone, titulo, total, children }: { icone: React.ReactNode; titulo: string; total: number; children: React.ReactNode }) {
  return (
    <details className={`${styles.fichaCelula} ${styles.fichaBloco}`} open={total > 0 && total <= 4}>
      <summary className={styles.fichaBlocoTopo}>
        <span className={styles.fichaRotulo}>
          {icone} {titulo}
        </span>
        <span className={styles.fichaBlocoTotal}>{total}</span>
        <ChevronDown size={14} className={styles.fichaBlocoSeta} aria-hidden="true" />
      </summary>
      <div className={styles.fichaBlocoCorpo}>{children}</div>
    </details>
  );
}

function Leitura({ c }: { c: Cadastro }) {
  return (
    <div className={styles.fichaGrade}>
      <div className={styles.fichaCelula}>
        <span className={styles.fichaRotulo}>
          <Building2 size={13} aria-hidden="true" /> Razão social e CNPJ
        </span>
        <span className={styles.fichaValor}>{c.legal_name ?? <Vazio />}</span>
        {c.cnpj ? <span className={styles.fichaCnpj}>{c.cnpj}</span> : null}
        {c.receita ? <ReceitaDaEmpresa r={c.receita} /> : null}
        {c.cnpj_duvida ? (
          <span className={styles.fichaDuvida} role="note">
            <AlertTriangle size={13} aria-hidden="true" /> {c.cnpj_duvida}
          </span>
        ) : null}
      </div>

      <div className={styles.fichaCelula}>
        <span className={styles.fichaRotulo}>
          <MapPin size={13} aria-hidden="true" /> Onde fica
        </span>
        <span className={styles.fichaValor}>{c.city ?? <Vazio />}</span>
        {c.region ? <span className={styles.fichaDetalhe}>{c.region}</span> : null}
      </div>

      <div className={styles.fichaCelula}>
        <span className={styles.fichaRotulo}>Porte</span>
        {PORTE.map(({ k, nome, icone }) => (
          <div key={k} className={styles.fichaPorteLinha}>
            <span className={styles.fichaPorteNome}>
              {icone} {nome}
            </span>
            <span className={styles.fichaPorteValor}>
              {c.size[k]?.value ?? <Vazio texto="—" />}
              <Fonte fonte={c.size[k]?.source ?? null} />
            </span>
          </div>
        ))}
      </div>

      <Bloco icone={<Boxes size={13} aria-hidden="true" />} titulo="Ferramentas que usa" total={c.tools.length}>
        {c.tools.length ? (
          <span className={styles.chips}>
            {c.tools.map((t) => (
              <span key={t} className={`${styles.chip} ${styles.chipAccent}`}>
                {t}
              </span>
            ))}
          </span>
        ) : (
          <Vazio />
        )}
      </Bloco>

      <Bloco icone={<Swords size={13} aria-hidden="true" />} titulo="Concorrentes" total={c.competitors.length}>
        {c.competitors.length ? (
          <span className={styles.chips}>
            {c.competitors.map((x) =>
              ehLink(x.url) ? (
                <a key={x.name} className={`${styles.chip} ${styles.fichaChipLink}`} href={x.url} target="_blank" rel="noreferrer noopener">
                  {x.name} <ExternalLink size={10} aria-hidden="true" />
                </a>
              ) : (
                <span key={x.name} className={styles.chip}>
                  {x.name}
                </span>
              ),
            )}
          </span>
        ) : (
          <Vazio />
        )}
      </Bloco>

      <Bloco icone={<Link2 size={13} aria-hidden="true" />} titulo="Fontes que o Vega relê" total={c.sources.length}>
        {c.sources.length ? (
          <ul className={styles.fichaLista}>
            {c.sources.map((f) => (
              <li key={f.url}>
                <a href={f.url} target="_blank" rel="noreferrer noopener" className={styles.fichaLink}>
                  <ExternalLink size={11} aria-hidden="true" /> {nomeDaFonte(f)}
                </a>
                <SeloDaFonte url={f.url} />
              </li>
            ))}
          </ul>
        ) : (
          <Vazio texto="nenhuma fonte ainda" />
        )}
      </Bloco>
    </div>
  );
}

function Edicao({ r, setR }: { r: RascunhoDaFicha; setR: React.Dispatch<React.SetStateAction<RascunhoDaFicha>> }) {
  const texto = (k: 'legal_name' | 'cnpj' | 'cnpj_duvida' | 'city' | 'region' | 'tools') => (e: React.ChangeEvent<HTMLInputElement>) =>
    setR((x) => ({ ...x, [k]: e.target.value }));
  return (
    <div className={styles.campos}>
      <label className={`${styles.campo} ${styles.campoInteiro}`}>
        <span className={styles.rotulo}>Razão social</span>
        <input className={styles.entrada} value={r.legal_name} onChange={texto('legal_name')} maxLength={200} />
      </label>
      <label className={styles.campo}>
        <span className={styles.rotulo}>CNPJ (texto livre; dois com &quot;ou&quot;)</span>
        <input className={`${styles.entrada} ${styles.entradaMono}`} value={r.cnpj} onChange={texto('cnpj')} placeholder="00.000.000/0001-00" />
      </label>
      <label className={styles.campo}>
        <span className={styles.rotulo}>Dúvida do cadastro</span>
        <input className={styles.entrada} value={r.cnpj_duvida} onChange={texto('cnpj_duvida')} placeholder="Ex.: o Doc e o cadastro público divergem" />
      </label>
      <label className={styles.campo}>
        <span className={styles.rotulo}>Cidade</span>
        <input className={styles.entrada} value={r.city} onChange={texto('city')} placeholder="Nova Lima" />
      </label>
      <label className={styles.campo}>
        <span className={styles.rotulo}>Região ou bairro</span>
        <input className={styles.entrada} value={r.region} onChange={texto('region')} placeholder="Vila da Serra" />
      </label>

      {PORTE.map(({ k, nome, exemplo }) => (
        <div key={k} className={`${styles.campo} ${styles.campoInteiro}`}>
          <span className={styles.rotulo}>{nome}</span>
          <div className={styles.linhaDeLista}>
            <input
              className={styles.entrada}
              aria-label={`${nome}: valor`}
              value={r.size[k].value}
              onChange={(e) => setR((x) => ({ ...x, size: { ...x.size, [k]: { ...x.size[k], value: e.target.value } } }))}
              placeholder={exemplo}
            />
            <input
              className={styles.entrada}
              aria-label={`${nome}: fonte`}
              value={r.size[k].source}
              onChange={(e) => setR((x) => ({ ...x, size: { ...x.size, [k]: { ...x.size[k], source: e.target.value } } }))}
              placeholder="fonte (link ou nome)"
            />
          </div>
        </div>
      ))}

      <label className={`${styles.campo} ${styles.campoInteiro}`}>
        <span className={styles.rotulo}>Ferramentas que usa (separadas por vírgula)</span>
        <input className={styles.entrada} value={r.tools} onChange={texto('tools')} placeholder="Dito, Omnibees, RD Station" />
      </label>

      <ListaEditavel
        titulo="Concorrentes"
        itens={r.competitors.map((x) => [x.name, x.url])}
        rotulos={['Nome', 'Link']}
        aoMudar={(l) => setR((x) => ({ ...x, competitors: l.map(([name, url]) => ({ name, url })) }))}
      />
      <ListaEditavel
        titulo="Fontes que o Vega relê"
        itens={r.sources.map((x) => [x.label, x.url])}
        rotulos={['Rótulo', 'Link']}
        aoMudar={(l) => setR((x) => ({ ...x, sources: l.map(([label, url]) => ({ label, url })) }))}
      />
    </div>
  );
}

function ListaEditavel({
  titulo,
  itens,
  rotulos,
  aoMudar,
}: {
  titulo: string;
  itens: [string, string][];
  rotulos: [string, string];
  aoMudar: (l: [string, string][]) => void;
}) {
  return (
    <div className={`${styles.campo} ${styles.campoInteiro}`}>
      <span className={styles.rotulo}>{titulo}</span>
      {itens.map(([a, b], i) => (
        <div key={i} className={styles.linhaDeLista}>
          <input
            className={styles.entrada}
            aria-label={`${titulo} ${i + 1}: ${rotulos[0]}`}
            value={a}
            placeholder={rotulos[0]}
            onChange={(e) => aoMudar(itens.map((x, j) => (j === i ? [e.target.value, x[1]] : x)))}
          />
          <input
            className={styles.entrada}
            aria-label={`${titulo} ${i + 1}: ${rotulos[1]}`}
            value={b}
            placeholder="https://"
            onChange={(e) => aoMudar(itens.map((x, j) => (j === i ? [x[0], e.target.value] : x)))}
          />
          <button
            type="button"
            className={styles.linkIcone}
            aria-label={`Tirar ${titulo.toLowerCase()} ${i + 1}`}
            onClick={() => aoMudar(itens.filter((_, j) => j !== i))}
          >
            <X size={14} />
          </button>
        </div>
      ))}
      <button type="button" className={styles.filtro} style={{ alignSelf: 'flex-start' }} onClick={() => aoMudar([...itens, ['', '']])}>
        <Plus size={13} aria-hidden="true" /> Adicionar
      </button>
    </div>
  );
}

export function FichaDaEmpresa({ slug, c, aoMudar }: { slug: string; c: Cadastro; aoMudar: () => void }) {
  const toast = useToast();
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [r, setR] = useState<RascunhoDaFicha>(() => rascunhoDaFicha(c));
  const campos = camposDaFicha(c, r);
  const mudou = Object.keys(campos).length > 0;

  // O Vega pode regravar o cadastro enquanto a ficha está aberta: sem edição em curso, o rascunho acompanha.
  useEffect(() => {
    if (!editando) setR(rascunhoDaFicha(c));
  }, [c, editando]);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!mudou) {
      setEditando(false);
      return;
    }
    setSalvando(true);
    try {
      await salvarCliente(slug, campos);
      toast.toast({ variant: 'ok', title: 'Ficha salva', description: 'O cadastro da empresa foi atualizado.' });
      pedirSom('carimbo');
      setEditando(false);
      aoMudar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não salvei a ficha', description: mensagemDeErro(err) });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section className={`${styles.painel} ${styles.ficha}`} aria-labelledby="ficha-da-empresa">
      <div className={styles.painelTopo}>
        <h2 id="ficha-da-empresa" className={styles.painelTitulo}>
          Ficha da empresa
        </h2>
        <span className={styles.painelNota} style={{ marginLeft: 'auto' }}>
          {c.researched_at ? `pesquisada ${tempoRelativo(c.researched_at)}` : 'ainda sem pesquisa'}
        </span>
        {editando ? null : (
          <Button size="sm" variant="secondary" icon={<Pencil size={13} />} onClick={() => setEditando(true)}>
            Editar
          </Button>
        )}
      </div>
      {editando ? (
        <form className={styles.formulario} onSubmit={salvar} aria-label="Editar a ficha da empresa">
          <Edicao r={r} setR={setR} />
          <div className={styles.linhaDeAcoes}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setR(rascunhoDaFicha(c));
                setEditando(false);
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" size="sm" icon={<Save size={14} />} loading={salvando}>
              Salvar a ficha
            </Button>
          </div>
        </form>
      ) : (
        <Leitura c={c} />
      )}
    </section>
  );
}
