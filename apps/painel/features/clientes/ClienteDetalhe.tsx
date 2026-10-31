'use client';

// Tela de um cliente: herói (estado, resumo, cidade, Drive, repositórios, site, "Atualizar com o Vega", "Conversar com o
// Vega" por voz e "Importar WhatsApp"), a ficha da empresa (cadastro editável), números, abas Andamento (tarefas do Vega por estado e execuções) / Contexto / Escopo /
// Pesquisa, e a coluna do negócio com as conversas do WhatsApp e a linha do tempo de atividades.

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Button,
  ErrorState,
  Skeleton,
  StatTile,
  TabContent,
  TabTrigger,
  Tabs,
  TabsList,
  useToast,
  rotuloDaTela,
} from '@painel/ui';
import { ArrowLeft, AudioLines, ExternalLink, FolderOpen, GitBranch, Globe, MapPin, Sparkles, UserRound } from 'lucide-react';
import { IconeDoAgente } from '../../components/vega/IconeDoAgente';
import { Atividades } from './Atividades';
import { FichaDaEmpresa } from './FichaDaEmpresa';
import { Markdown } from './Markdown';
import { SeloEtapa, SeloPrioridade, SeloTemperatura } from './Selos';
import { MarcaDoCliente } from './pecas/MarcaDoCliente';
import { VazioDaSecao } from './pecas/VazioDaSecao';
import { HeroiTextura, RitmoVega, TarefasPorDia, VegaLendoDrive } from './graficos';
import {
  dataCurta,
  diasDeAtraso,
  formatarFaixa,
  formatarTicket,
  linkDoDrive,
  linkDoRepo,
  tempoRelativo,
  vegaAtualizarCliente,
} from './api';
import { useCliente } from './hooks';
import { conversarPorVoz, useFocoDoVega } from '../../lib/foco-do-vega';
import { BotaoImportarWhatsApp, ConversasDoWhatsApp } from './ImportarWhatsApp';
import { BotaoDoEdwin } from '../edwin/EdwinFlutuante';
import { type ClienteDetalhe as Detalhe, NOME_DO_STATUS, type TarefaDoCliente } from './types';
import { mensagemDeErro } from '../../lib/http';
import styles from './clientes.module.css';

const GRUPOS: { nome: string; status: string[]; classe?: string }[] = [
  { nome: 'Em execução', status: ['running'], classe: styles.chipAccent },
  { nome: 'Em revisão', status: ['review'], classe: styles.chipWarm },
  { nome: 'Bloqueadas', status: ['blocked', 'failed'], classe: styles.chipDanger },
  { nome: 'Na fila', status: ['ready', 'backlog'] },
  { nome: 'Concluídas', status: ['done'], classe: styles.chipOk },
];

/** Tarefas do cliente agrupadas na ordem de leitura (o que anda primeiro, o que terminou por último). */
export function agruparTarefas(tarefas: TarefaDoCliente[]) {
  return GRUPOS.map((g) => ({
    ...g,
    itens: tarefas
      .filter((t) => g.status.includes(t.status))
      .sort((a, b) => a.priority - b.priority || b.updated_at.localeCompare(a.updated_at)),
  })).filter((g) => g.itens.length > 0);
}

function Andamento({ c }: { c: Detalhe }) {
  const grupos = useMemo(() => agruparTarefas(c.task_list), [c.task_list]);
  if (grupos.length === 0) {
    return (
      <VazioDaSecao
        arte="empty-tasks"
        titulo={`Nenhuma tarefa ligada a ${c.name} ainda`}
        texto="As tarefas dos projetos do cliente aparecem aqui; peça ao Vega para quebrar o escopo em tarefas."
      />
    );
  }
  return (
    <div className={styles.grupoTarefas}>
      {grupos.map((g) => (
        <section key={g.nome} aria-label={g.nome} className={styles.grupoTarefas}>
          <h3 className={styles.grupoTitulo}>
            {g.nome} <span className={`${styles.chip} ${g.classe ?? ''}`}>{g.itens.length}</span>
          </h3>
          {g.itens.slice(0, g.status.includes('done') ? 12 : 50).map((t) => (
            <article key={t.id} className={styles.tarefa}>
              <span className={styles.tarefaTitulo}>{t.title}</span>
              <SeloPrioridade p={t.priority} />
              <div className={styles.tarefaMeta}>
                <span>{t.project}</span>
                {t.assignee ? (
                  <span className={styles.agente}>
                    · <IconeDoAgente agente={t.assignee} estado={t.status === 'running' ? 'running' : t.status === 'blocked' || t.status === 'failed' ? 'error' : 'idle'} tamanho={18} /> {t.assignee}
                  </span>
                ) : null}
                {t.branch ? (
                  <span>
                    · <GitBranch size={10} aria-hidden="true" /> {t.branch}
                  </span>
                ) : null}
                <span>· {t.completed_at ? `concluída ${dataCurta(t.completed_at)}` : `mexida ${tempoRelativo(t.updated_at)}`}</span>
              </div>
              {t.status === 'running' || t.status === 'review' ? (
                <div className={`s-trilho ${styles.tarefaBarra}`} aria-hidden="true">
                  <div className="s-trilho__luz" style={{ width: `${Math.max(0, Math.min(100, t.progress))}%` }} />
                </div>
              ) : null}
            </article>
          ))}
        </section>
      ))}
      {c.runs.length > 0 ? (
        <section aria-label="Execuções recentes" className={styles.grupoTarefas}>
          <h3 className={styles.grupoTitulo}>Execuções recentes</h3>
          {c.runs.slice(0, 6).map((r) => (
            <Link key={r.id} href="/execucoes" className={styles.tarefa}>
              <span className={styles.tarefaTitulo}>
                <IconeDoAgente agente={r.tool} estado={r.state === 'running' ? 'running' : r.state === 'failed' ? 'error' : 'idle'} tamanho={22} />{' '}
                {r.summary ?? r.tool}
              </span>
              <span className={styles.chip}>{r.state}</span>
              <div className={styles.tarefaMeta}>
                <span>{r.tool}</span>
                <span>· {tempoRelativo(r.last_event_at ?? r.started_at)}</span>
              </div>
            </Link>
          ))}
        </section>
      ) : null}
    </div>
  );
}

function TextoDoVega({ texto, titulo, vazio }: { texto: string | null; titulo: string; vazio: string }) {
  return texto ? <Markdown texto={texto} /> : <VazioDaSecao arte="empty-research" titulo={titulo} texto={vazio} />;
}

function Corpo({ c, aoMudar }: { c: Detalhe; aoMudar: () => void }) {
  useFocoDoVega({
    tipo: c.status === 'prospect' ? 'Prospect' : 'Cliente',
    titulo: c.name,
    dados: { cliente: c.slug, status: c.status, segmento: c.segment, drive_folder_id: c.drive_folder_id },
  });
  const toast = useToast();
  const [chamando, setChamando] = useState(false);
  const [aba, setAba] = useState('andamento');
  const drive = linkDoDrive(c.drive_folder_id);
  const negocio = c.deals.find((d) => d.outcome === 'open') ?? c.deals[0] ?? null;
  const pct = c.tasks.total > 0 ? Math.round((c.tasks.done / c.tasks.total) * 100) : 0;
  const referencia = negocio ? formatarFaixa(negocio.ticket_ref_min_cents, negocio.ticket_ref_max_cents, negocio.ticket_kind) : null;
  const atraso = negocio ? diasDeAtraso(negocio) : null;

  async function chamarVega() {
    setChamando(true);
    try {
      await vegaAtualizarCliente(c.slug);
      toast.toast({
        variant: 'ok',
        title: `Vega: atualizar ${c.name}`,
        description: 'A conversa abriu no Chat (é a mais recente). Ele lê o Drive e os repositórios e grava aqui.',
      });
      aoMudar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'O Vega não começou', description: mensagemDeErro(err) });
    } finally {
      setChamando(false);
    }
  }

  return (
    <div className={styles.pagina}>
      <Link href={c.status === 'prospect' ? '/clientes/crm' : '/clientes'} className={styles.voltar}>
        <ArrowLeft size={14} aria-hidden="true" /> {c.status === 'prospect' ? 'CRM' : 'Carteira'}
      </Link>

      <header className={styles.heroi}>
        <HeroiTextura />
        <div style={{ minWidth: 0, position: 'relative', zIndex: 1 }}>
          <p className="s-rotulo">
            {rotuloDaTela(c.status === 'prospect' ? 'crm' : 'clientes')} · {NOME_DO_STATUS[c.status]}
          </p>
          <div className={styles.heroiIdentidade}>
            <MarcaDoCliente slug={c.slug} nome={c.name} tamanho={76} />
            <div style={{ minWidth: 0 }}>
              <h1 className={styles.heroiNome}>{c.name}</h1>
              {c.segment ? <p className={styles.setor}>{c.segment}</p> : null}
            </div>
          </div>
          <p className={styles.heroiResumo}>{c.summary ?? 'O Vega ainda não escreveu o resumo deste cliente.'}</p>
          <div className={styles.heroiLinks}>
            {c.city ? (
              <span className={styles.linkIcone}>
                <MapPin size={14} aria-hidden="true" /> {c.region ? `${c.city} · ${c.region}` : c.city}
              </span>
            ) : null}
            {drive ? (
              <a className={styles.linkIcone} href={drive} target="_blank" rel="noreferrer noopener">
                <FolderOpen size={14} aria-hidden="true" /> Pasta no Drive
              </a>
            ) : null}
            {c.repos.map((r) => (
              <a key={r} className={styles.linkIcone} href={linkDoRepo(r)} target="_blank" rel="noreferrer noopener">
                <GitBranch size={14} aria-hidden="true" /> {r.replace(/^https?:\/\/github\.com\//, '')}
              </a>
            ))}
            {c.website ? (
              <a className={styles.linkIcone} href={c.website} target="_blank" rel="noreferrer noopener">
                <Globe size={14} aria-hidden="true" /> Site
              </a>
            ) : null}
            {c.tags.map((t) => (
              <span key={t} className={styles.chip}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.heroiLado} style={{ position: 'relative', zIndex: 1 }}>
          <Button
            icon={chamando ? <VegaLendoDrive tamanho={16} /> : <Sparkles size={15} />}
            loading={chamando}
            onClick={() => void chamarVega()}
          >
            Atualizar com o Vega
          </Button>
          <Button
            variant="secondary"
            icon={<AudioLines size={15} />}
            onClick={() =>
              conversarPorVoz({
                foco: {
                  tipo: c.status === 'prospect' ? 'Prospect' : 'Cliente',
                  titulo: c.name,
                  dados: { cliente: c.slug, status: c.status, segmento: c.segment, negocio_id: negocio?.id, etapa: negocio?.stage },
                },
                abertura: `Vamos conversar por voz sobre ${c.name}. Leia as atividades, o negócio e as conversas de WhatsApp deste cliente e me conte, curto e falado, como está a relação, o que foi dito por último e qual é o próximo passo.`,
              })
            }
          >
            Conversar com o Vega
          </Button>
          <BotaoImportarWhatsApp destino={{ kind: 'client', slug: c.slug, nome: c.name }} aoImportar={aoMudar} />
          <BotaoDoEdwin origem={c.status === 'prospect' ? 'crm' : 'cliente'} cliente={c.slug} negocio={negocio?.id ?? null} />
          <p className={styles.sincronia}>
            Vega leu {tempoRelativo(c.vega_synced_at)}
            <br />
            Drive {c.drive_synced_at ? tempoRelativo(c.drive_synced_at) : 'ainda não lido'}
          </p>
        </div>
      </header>

      <FichaDaEmpresa slug={c.slug} c={c} aoMudar={aoMudar} />

      <div className={styles.painel} style={{ padding: '14px 20px', marginBottom: 16 }}>
        <TarefasPorDia tarefas={c.task_list} totalDias={14} titulo="Cadência de tarefas concluídas (últimos 14 dias)" />
      </div>

      <div className={styles.estatisticas}>
        <StatTile title="Tarefas concluídas" value={`${pct}%`} subtitle={`${c.tasks.done} de ${c.tasks.total}`} />
        <StatTile title="Em execução" value={String(c.tasks.running)} subtitle={`${c.tasks.review} em revisão · ${c.tasks.blocked} bloqueadas`} />
        <StatTile title="Tarefas comerciais" value={String(c.open_tasks)} subtitle="abertas na linha do tempo" />
        <StatTile
          title={!negocio ? 'Projetos' : negocio.ticket_cents === null && referencia ? 'Ticket de referência' : 'Ticket do negócio'}
          value={
            !negocio
              ? String(c.projects.length)
              : negocio.ticket_cents === null && referencia
                ? referencia
                : formatarTicket(negocio.ticket_cents, negocio.ticket_kind)
          }
          subtitle={
            !negocio
              ? c.projects.map((p) => p.name).join(' · ') || 'nenhum ligado'
              : negocio.ticket_cents === null && referencia
                ? `estimativa · ${negocio.title}`
                : referencia
                  ? `referência: ${referencia}`
                  : negocio.title
          }
        />
      </div>

      <div className={styles.detalheGrade}>
        <section className={styles.painel} aria-label="Trabalho do cliente">
          <Tabs defaultValue="andamento" value={aba} onValueChange={setAba}>
            <TabsList aria-label="Seções do cliente">
              <TabTrigger value="andamento">Andamento</TabTrigger>
              <TabTrigger value="contexto">Contexto</TabTrigger>
              <TabTrigger value="escopo">Escopo</TabTrigger>
              <TabTrigger value="pesquisa">Pesquisa</TabTrigger>
            </TabsList>
            <TabContent value="andamento">
              <Andamento c={c} />
            </TabContent>
            <TabContent value="contexto">
              <TextoDoVega texto={c.context_md} titulo="Sem contexto ainda" vazio="O Vega escreve aqui o que leu do Drive e dos repositórios." />
            </TabContent>
            <TabContent value="escopo">
              <TextoDoVega texto={c.scope_md} titulo="Escopo não registrado" vazio="Peça ao Vega para resumir o contrato ou a proposta." />
            </TabContent>
            <TabContent value="pesquisa">
              <TextoDoVega texto={c.research_md} titulo="Sem pesquisa ainda" vazio="O Vega pesquisa a empresa, o mercado e as dores, com fonte." />
            </TabContent>
          </Tabs>
        </section>

        <aside className={styles.coluna2}>
          <RitmoVega atividades={c.activities} totalDias={14} />

          {negocio ? (
            <section className={styles.painel} aria-labelledby="negocio-do-cliente">
              <div className={styles.painelTopo}>
                <h2 id="negocio-do-cliente" className={styles.painelTitulo}>
                  Negócio
                </h2>
                <Link href={`/clientes/crm?negocio=${encodeURIComponent(negocio.id)}`} className={styles.filtro}>
                  <ExternalLink size={12} aria-hidden="true" /> no CRM
                </Link>
              </div>
              <p className={styles.negocioTitulo}>{negocio.title}</p>
              <div className={styles.negocioLinha} style={{ marginTop: 8 }}>
                <SeloEtapa e={negocio.stage} resultado={negocio.outcome} />
                <SeloTemperatura t={negocio.temperature} />
                <SeloPrioridade p={negocio.priority} />
                <span className={styles.negocioTicket}>{formatarTicket(negocio.ticket_cents, negocio.ticket_kind)}</span>
              </div>
              {referencia ? (
                <p className={styles.negocioRef} style={{ marginTop: 8 }}>
                  <span className={styles.negocioRefMarca}>estimativa</span> {referencia}
                </p>
              ) : null}
              <p className={styles.negocioDecisor} style={{ marginTop: 8 }}>
                <UserRound size={13} aria-hidden="true" /> Quem decide: {negocio.decision_maker ?? 'a confirmar'}
              </p>
              {negocio.next_step ? (
                <p className={`${styles.proximoPasso} ${atraso ? styles.proximoPassoAtrasado : ''}`}>
                  <span>
                    Próximo passo: {negocio.next_step}
                    {negocio.next_step_at ? ` · ${dataCurta(negocio.next_step_at)}` : ''}
                  </span>
                  {atraso ? <span className={styles.atraso}>{atraso} {atraso === 1 ? 'dia' : 'dias'} de atraso</span> : null}
                </p>
              ) : null}
            </section>
          ) : null}

          <section className={styles.painel}>
            <ConversasDoWhatsApp destino={{ kind: 'client', slug: c.slug, nome: c.name }} aoImportar={aoMudar} />
          </section>

          <section className={styles.painel} aria-labelledby="atividades-do-cliente">
            <div className={styles.painelTopo}>
              <h2 id="atividades-do-cliente" className={styles.painelTitulo}>
                Atividades
              </h2>
              <span className={styles.painelNota}>tarefas, notas e o que o Vega registra</span>
            </div>
            <Atividades slug={c.slug} atividades={c.activities} negocioId={negocio?.outcome === 'open' ? negocio.id : undefined} aoMudar={aoMudar} />
          </section>
        </aside>
      </div>
    </div>
  );
}

export function ClienteDetalhe({ slug }: { slug: string }) {
  const { data, loading, error, reload, refresh } = useCliente(slug);

  if (loading && !data) {
    return (
      <div className={styles.pagina} aria-busy="true">
        <Skeleton height={220} borderRadius="var(--radius-xl)" />
        <div className={styles.estatisticas}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={110} borderRadius="var(--radius-lg)" />
          ))}
        </div>
        <Skeleton height={420} borderRadius="var(--radius-lg)" />
      </div>
    );
  }
  if (error && !data) {
    return (
      <div className={styles.pagina}>
        <Link href="/clientes" className={styles.voltar}>
          <ArrowLeft size={14} aria-hidden="true" /> Carteira
        </Link>
        <ErrorState title="Não consegui abrir este cliente" message={error} onRetry={reload} />
      </div>
    );
  }
  if (!data) return null;
  return <Corpo c={data} aoMudar={refresh} />;
}
