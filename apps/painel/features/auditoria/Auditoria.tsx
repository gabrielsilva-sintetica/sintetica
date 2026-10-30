"use client";

// Auditoria (só o Gabriel): quem está no painel agora, em que tela e de que aparelho; quanto cada um gastou do Vega
// e o teto (editável); e a linha do tempo do que cada usuário fez, com filtro por pessoa e por tipo.
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  ErrorState,
  PageHeader,
  Seletor,
  Skeleton,
  StatTile,
  useToast,
} from "@painel/ui";
import { Monitor, RefreshCw, ShieldCheck } from "lucide-react";
import { mensagemDeErro } from "../../lib/http";
import { useResource } from "../../lib/use-resource";
import { useUsuario } from "../../lib/usuario";
import {
  TIPOS,
  ajustarLimite,
  dolares,
  haQuanto,
  listarAtividade,
  listarUsuarios,
  type Acao,
  type UsuarioDoPainel,
} from "./api";
import s from "./auditoria.module.css";
import { rotuloDaTela } from '@painel/ui';

const NOME_DO_TIPO = Object.fromEntries(
  TIPOS.map((t) => [t.id, t.nome]),
) as Record<string, string>;

function Barra({
  gasto,
  limite,
  rotulo,
}: {
  gasto: number;
  limite: number | null;
  rotulo: string;
}) {
  const parte = limite ? Math.min(1, gasto / Math.max(limite, 0.01)) : 0;
  const nivel = !limite
    ? "livre"
    : parte >= 1
      ? "estourou"
      : parte >= 0.8
        ? "perto"
        : "ok";
  return (
    <div className={s.barra} data-nivel={nivel}>
      <div className={s.barraTopo}>
        <span>{rotulo}</span>
        <span>
          {dolares(gasto)}{" "}
          {limite !== null ? <em>de {dolares(limite)}</em> : <em>sem teto</em>}
        </span>
      </div>
      <div className={s.trilho}>
        <span
          className={s.enchimento}
          style={{ width: `${limite ? parte * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}

function CartaoDoUsuario({
  u,
  aoSalvar,
}: {
  u: UsuarioDoPainel;
  aoSalvar: () => void;
}) {
  const toast = useToast();
  const [editando, setEditando] = useState(false);
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState("");
  const [salvando, setSalvando] = useState(false);

  function abrir() {
    setDia(u.vega.limiteDia === null ? "" : String(u.vega.limiteDia));
    setMes(u.vega.limiteMes === null ? "" : String(u.vega.limiteMes));
    setEditando(true);
  }

  async function salvar() {
    const ler = (t: string) =>
      t.trim() === "" ? null : Number(t.replace(",", "."));
    const d = ler(dia);
    const m = ler(mes);
    if ([d, m].some((x) => x !== null && (!Number.isFinite(x) || x < 0))) {
      toast.toast({
        variant: "danger",
        title: "Limite inválido",
        description:
          "Use um valor em dólares (ex.: 5 ou 2,50), ou deixe vazio para sem teto.",
      });
      return;
    }
    setSalvando(true);
    try {
      await ajustarLimite(u.id, { dia: d, mes: m });
      toast.toast({
        variant: "ok",
        title: `Limite do Vega de ${u.username} salvo`,
      });
      setEditando(false);
      aoSalvar();
    } catch (e) {
      toast.toast({
        variant: "danger",
        title: "Não salvei o limite",
        description: mensagemDeErro(e),
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <article
      className={`${s.cartao} ${u.online ? s.cartaoOnline : ""}`}
      data-testid={`usuario-${u.username}`}
    >
      <header className={s.cartaoTopo}>
        <span className={s.avatar} aria-hidden="true">
          {u.username.slice(0, 1).toUpperCase()}
          <span className={s.pontoOnline} />
        </span>
        <div className={s.quem}>
          <h3>{u.username}</h3>
          <p>
            <span className={s.chip}>
              {u.admin
                ? "admin"
                : u.foco === "crm"
                  ? "comercial · CRM"
                  : "operador"}
            </span>
            <span className={u.online ? s.agora : s.visto}>
              {u.online ? "online agora" : `visto ${haQuanto(u.vistoEm)}`}
            </span>
          </p>
        </div>
      </header>
      <dl className={s.detalhes}>
        <div>
          <dt>Tela</dt>
          <dd>{u.telaAtual ?? "—"}</dd>
        </div>
        <div>
          <dt>Aparelho</dt>
          <dd>
            <Monitor size={12} aria-hidden="true" /> {u.aparelho ?? "—"}
          </dd>
        </div>
        <div>
          <dt>IP</dt>
          <dd>{u.ip ?? "—"}</dd>
        </div>
        <div>
          <dt>Último login</dt>
          <dd>{haQuanto(u.ultimoLogin)}</dd>
        </div>
        <div>
          <dt>Ações hoje</dt>
          <dd>{u.acoesHoje}</dd>
        </div>
        <div>
          <dt>Sessões (7 d)</dt>
          <dd>{u.sessoes}</dd>
        </div>
      </dl>
      <div className={s.vega}>
        <Barra
          gasto={u.vega.gastoDia}
          limite={u.vega.limiteDia}
          rotulo="Vega hoje"
        />
        <Barra
          gasto={u.vega.gastoMes}
          limite={u.vega.limiteMes}
          rotulo="Vega no mês"
        />
      </div>
      {editando ? (
        <div className={s.edicao}>
          <label>
            <span>Teto por dia (US$)</span>
            <input
              inputMode="decimal"
              value={dia}
              onChange={(e) => setDia(e.target.value)}
              placeholder="sem teto"
            />
          </label>
          <label>
            <span>Teto por mês (US$)</span>
            <input
              inputMode="decimal"
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              placeholder="sem teto"
            />
          </label>
          <div className={s.edicaoAcoes}>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setEditando(false)}
              disabled={salvando}
            >
              Cancelar
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => void salvar()}
              disabled={salvando}
            >
              {salvando ? "Salvando…" : "Salvar limite"}
            </Button>
          </div>
        </div>
      ) : (
        <button type="button" className={s.editar} onClick={abrir}>
          Ajustar limite do Vega
        </button>
      )}
    </article>
  );
}

function diaDe(iso: string): string {
  const d = new Date(iso);
  const hoje = new Date();
  const ontem = new Date(Date.now() - 86_400_000);
  if (d.toDateString() === hoje.toDateString()) return "Hoje";
  if (d.toDateString() === ontem.toDateString()) return "Ontem";
  return d.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });
}

export function Auditoria() {
  const eu = useUsuario();
  const admin = eu?.admin === true;
  const usuarios = useResource({
    load: (signal) => (admin ? listarUsuarios(signal) : Promise.resolve([])),
    key: admin ? "admin" : "nao",
  });
  const [quem, setQuem] = useState("");
  const [tipo, setTipo] = useState<string>("all");
  const [acoes, setAcoes] = useState<Acao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fim, setFim] = useState(false);

  const carregar = useCallback(
    async (mais: boolean) => {
      if (!admin) return;
      setCarregando(true);
      try {
        const antes = mais ? acoes[acoes.length - 1]?.id : undefined;
        const novas = await listarAtividade({
          usuario: quem || undefined,
          tipo,
          antes,
        });
        setAcoes((a) => (mais ? [...a, ...novas] : novas));
        setFim(novas.length < 80);
        setErro(null);
      } catch (e) {
        setErro(mensagemDeErro(e));
      } finally {
        setCarregando(false);
      }
    },
    [admin, quem, tipo, acoes],
  );

  // Filtro mudou: recomeça. A cada 20 s, a primeira página e a lista de usuários se atualizam sozinhas.
  useEffect(() => {
    void carregar(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin, quem, tipo]);
  useEffect(() => {
    if (!admin) return;
    const t = setInterval(() => {
      usuarios.refresh();
      if (acoes.length <= 80) void carregar(false);
    }, 20_000);
    return () => clearInterval(t);
  }, [admin, usuarios, acoes.length, carregar]);

  const lista = usuarios.data ?? [];
  const online = lista.filter((u) => u.online).length;
  const gastoHoje = lista.reduce((t, u) => t + u.vega.gastoDia, 0);
  const acoesHoje = lista.reduce((t, u) => t + u.acoesHoje, 0);
  const porDia = useMemo(() => {
    const g: { dia: string; itens: Acao[] }[] = [];
    for (const a of acoes) {
      const d = diaDe(a.em);
      if (g[g.length - 1]?.dia === d) g[g.length - 1].itens.push(a);
      else g.push({ dia: d, itens: [a] });
    }
    return g;
  }, [acoes]);

  if (eu === undefined) {
    return <Skeleton style={{ height: 320 }} />;
  }
  if (!admin) {
    return (
      <ErrorState
        title="Área só do Gabriel"
        message="A auditoria e os usuários ativos aparecem só para o admin do painel."
      />
    );
  }

  return (
    <div className={s.raiz}>
      <PageHeader
        eyebrow={rotuloDaTela('auditoria')}
        title="Auditoria"
        description="Quem está no painel agora, o que cada usuário fez e quanto usou do Vega. Só você vê esta tela."
        primaryAction={
          <Button
            variant="ghost"
            icon={<RefreshCw size={14} />}
            onClick={() => {
              usuarios.reload();
              void carregar(false);
            }}
          >
            Atualizar
          </Button>
        }
      />

      {/* Os números só entram com os dados: o contador anima uma vez e não pode nascer no zero de antes da carga. */}
      {lista.length > 0 ? (
        <div className={s.numeros}>
          <StatTile
            title="Online agora"
            value={String(online)}
            subtitle={`de ${lista.length} usuários`}
          />
          <StatTile
            title="Ações hoje"
            value={String(acoesHoje)}
            subtitle="escritas no painel"
          />
          <StatTile
            title="Vega hoje"
            value={dolares(gastoHoje)}
            subtitle="pedidos dos usuários"
          />
          <StatTile
            title="Com teto no Vega"
            value={String(
              lista.filter(
                (u) => u.vega.limiteDia !== null || u.vega.limiteMes !== null,
              ).length,
            )}
            subtitle="usuários com limite"
          />
        </div>
      ) : (
        <Skeleton style={{ height: 96 }} />
      )}

      <section className={s.secao} aria-labelledby="titulo-usuarios">
        <h2 id="titulo-usuarios" className={s.titulo}>
          <ShieldCheck size={16} aria-hidden="true" /> Usuários
        </h2>
        {usuarios.loading && !usuarios.data ? (
          <Skeleton style={{ height: 220 }} />
        ) : usuarios.error ? (
          <ErrorState
            title="Não consegui ler os usuários"
            message={usuarios.error}
            onRetry={usuarios.reload}
          />
        ) : (
          <div className={s.cartoes}>
            {lista.map((u) => (
              <CartaoDoUsuario key={u.id} u={u} aoSalvar={usuarios.refresh} />
            ))}
          </div>
        )}
      </section>

      <section className={s.secao} aria-labelledby="titulo-atividade">
        <div className={s.atividadeTopo}>
          <h2 id="titulo-atividade" className={s.titulo}>
            Atividade
          </h2>
          <div className={s.filtros}>
            <Seletor
              variante="filtro"
              rotulo="Filtrar por usuário"
              valor={quem}
              opcoes={[
                { valor: "", rotulo: "Todos os usuários" },
                ...lista.map((u) => ({ valor: u.id, rotulo: u.username })),
              ]}
              aoMudar={setQuem}
            />
            <div
              className="s-segmento"
              role="toolbar"
              aria-label="Tipo de ação"
            >
              {TIPOS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={tipo === t.id}
                  onClick={() => setTipo(t.id)}
                >
                  {t.nome}
                </button>
              ))}
            </div>
          </div>
        </div>

        {erro ? (
          <ErrorState
            title="Não consegui ler a atividade"
            message={erro}
            onRetry={() => void carregar(false)}
          />
        ) : acoes.length === 0 && !carregando ? (
          <p className={s.vazio}>Nada registrado com esse filtro ainda.</p>
        ) : (
          <ol className={s.linhaDoTempo}>
            {porDia.map((g) => (
              <li key={g.dia} className={s.dia}>
                <p className={s.diaNome}>{g.dia}</p>
                <ul>
                  {g.itens.map((a, i) => (
                    <li
                      key={a.id}
                      className={s.acao}
                      data-tipo={a.tipo}
                      style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}
                    >
                      <time dateTime={a.em}>
                        {new Date(a.em).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                      <span className={s.acaoAvatar} aria-hidden="true">
                        {a.username.slice(0, 1).toUpperCase()}
                      </span>
                      <span className={s.acaoTexto}>
                        <strong>{a.username}</strong> {a.resumo}
                      </span>
                      <span className={s.acaoTipo}>
                        {NOME_DO_TIPO[a.tipo] ?? a.tipo}
                      </span>
                      {a.status !== null && a.status >= 400 ? (
                        <span className={s.acaoErro}>{a.status}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
        {!fim && acoes.length > 0 ? (
          <div className={s.mais}>
            <Button
              variant="ghost"
              onClick={() => void carregar(true)}
              disabled={carregando}
            >
              {carregando ? "Carregando…" : "Carregar mais"}
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
