"use client";

// Contas (só admin e quem tem acesso: Gabriel e Fernando): todas as contas por tipo, com estado, vagas aguardando login,
// quem usa cada uma (agente e máquina), crédito e gasto quando existem, e o assistente "Adicionar conta" que usa o Atlas.
// A conta de API da HermesAI aparece aqui como vaga aguardando a chave; os agentes novos dela são uma PROPOSTA (área abaixo).
import React, { useMemo, useState } from "react";
import { Badge, Button, EmptyState, ErrorState, PageHeader, Skeleton, StatTile, rotuloDaTela, useToast } from "@painel/ui";
import { KeyRound, Plus, RefreshCw } from "lucide-react";
import { mensagemDeErro } from "../../lib/http";
import { useResource } from "../../lib/use-resource";
import { useUsuario } from "../../lib/usuario";
import { AssistenteDeConta, type PresetDoAssistente } from "./AssistenteDeConta";
import { PropostaDeAgentes } from "./PropostaDeAgentes";
import {
  NOMES_DOS_TIPOS,
  ROTULOS_DO_ESTADO,
  agruparPorTipo,
  dolares,
  lerCatalogo,
  lerContas,
  mudarEstado,
  nomeDaConta,
  testarConta,
  type Conta,
  type ServicoDoCatalogo,
} from "./api";
import s from "./contas.module.css";

function dataHora(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function Linha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className={s.linha}>
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function CartaoDaConta({ c, servico, aoColar, aoMudou }: { c: Conta; servico: ServicoDoCatalogo | undefined; aoColar: (c: Conta) => void; aoMudou: () => void }) {
  const toast = useToast();
  const [ocupada, setOcupada] = useState<string | null>(null);
  const estado = ROTULOS_DO_ESTADO[c.estado];
  const quem = c.usadoPor.length ? c.usadoPor.map((u) => `${u.nome}${u.maquina ? ` (${u.maquina})` : ""}`) : c.usadoEm;
  const t = c.ultimoTeste;

  const testar = async () => {
    setOcupada("testar");
    try {
      const r = await testarConta(c.label);
      toast.toast({ variant: r.ok ? "ok" : "danger", title: r.ok ? `${c.label}: ${r.passos.find((p) => p.passo === "teste")?.detalhe ?? "ok"}` : `${c.label}: não terminou`, description: r.ok ? undefined : r.passos.filter((p) => !p.ok).map((p) => p.detalhe).join(" · ") });
      aoMudou();
    } catch (e) {
      toast.toast({ variant: "danger", title: "Não consegui testar", description: mensagemDeErro(e) });
    } finally {
      setOcupada(null);
    }
  };

  const loginFeito = async () => {
    setOcupada("login");
    try {
      await mudarEstado(c.label, "active");
      toast.toast({ variant: "ok", title: `${c.label} marcada como ativa` });
      aoMudou();
    } catch (e) {
      toast.toast({ variant: "danger", title: "Não consegui mudar o estado", description: mensagemDeErro(e) });
    } finally {
      setOcupada(null);
    }
  };

  return (
    <article className={`${s.conta} ${c.estado === "pending_login" ? s.contaPendente : ""}`} aria-label={`Conta ${c.label}`}>
      <header className={s.contaTopo}>
        <div className={s.contaNome}>
          <span className={s.mono}>{c.label}</span>
          {c.servicoNome ? <span className={s.servico}>{c.servicoNome}</span> : <span className={s.servico}>{c.provider}</span>}
        </div>
        <Badge variant={estado.variante} dot>{estado.texto}</Badge>
      </header>
      <dl className={s.dados}>
        <Linha rotulo="Quem usa">{quem.length ? quem.join(" · ") : <span className={s.fraco}>ninguém ainda</span>}</Linha>
        {c.ativaEm.length ? <Linha rotulo="Ativa em">{c.ativaEm.map((a) => `${a.camada}/${a.provider}`).join(", ")}</Linha> : null}
        {c.envVar ? <Linha rotulo="Variável"><span className={s.mono}>{c.envVar}</span></Linha> : null}
        {c.acessoRotulo ? <Linha rotulo="Cofre"><span className={s.mono}>{c.acessoRotulo}</span> · {c.segredoNoCofre ? "credencial guardada" : <span className={s.aviso}>sem credencial</span>}</Linha> : null}
        {c.gasto30dUsd !== null ? <Linha rotulo="Gasto">{dolares(c.gasto30dUsd)} em 30 dias{c.gastoMesUsd !== null ? ` · ${dolares(c.gastoMesUsd)} no mês` : ""}</Linha> : null}
        {c.saldoEstimadoUsd !== null && c.creditoUsd !== null ? <Linha rotulo="Saldo estimado">{dolares(c.saldoEstimadoUsd)} <span className={s.fraco}>(de {dolares(c.creditoUsd)} informados)</span></Linha> : null}
        {c.limitResetsAt ? <Linha rotulo="Renova">{dataHora(c.limitResetsAt)}</Linha> : null}
        {t ? (
          <Linha rotulo="Último teste">
            {t.ok === true ? "passou" : t.ok === false ? <span className={s.aviso}>falhou</span> : t.motivo ?? "sem prova automática"}
            {t.http !== null ? ` · HTTP ${t.http}` : ""}
            {t.ms !== null ? ` · ${t.ms} ms` : ""}
            {t.em ? ` · ${dataHora(t.em)}` : ""}
          </Linha>
        ) : null}
      </dl>
      {c.notas ? <p className={s.notas}>{c.notas}</p> : null}
      <footer className={s.contaAcoes}>
        {servico ? (
          <Button size="sm" variant="secondary" icon={<RefreshCw size={14} />} loading={ocupada === "testar"} onClick={() => void testar()}>Testar de novo</Button>
        ) : null}
        {servico && c.tipo === "api_modelo" ? (
          <Button size="sm" variant={c.estado === "pending_login" ? "primary" : "ghost"} icon={<KeyRound size={14} />} onClick={() => aoColar(c)}>
            {c.segredoNoCofre ? "Trocar chave" : "Colar chave"}
          </Button>
        ) : null}
        {c.estado === "pending_login" && (c.tipo !== "api_modelo" || (servico && !servico.temTeste && c.segredoNoCofre)) ? (
          <Button size="sm" variant="primary" loading={ocupada === "login"} onClick={() => void loginFeito()}>{c.tipo === "api_modelo" ? "Marcar como ativa" : "Login feito"}</Button>
        ) : null}
      </footer>
    </article>
  );
}

export function Contas() {
  const eu = useUsuario();
  const pode = eu?.creditos === true || eu?.admin === true;
  const recurso = useResource({ load: (signal) => lerContas(signal), key: pode ? "sim" : "nao" });
  const catalogo = useResource({ load: (signal) => lerCatalogo(signal), key: pode ? "sim" : "nao" });
  const [aberto, setAberto] = useState(false);
  const [preset, setPreset] = useState<PresetDoAssistente | null>(null);

  const grupos = useMemo(() => (recurso.data ? agruparPorTipo(recurso.data.contas) : []), [recurso.data]);

  if (eu && !pode) {
    return (
      <div className={s.raiz}>
        <PageHeader eyebrow={rotuloDaTela("contas")} title="Contas" description="Esta tela é só dos sócios com acesso." />
      </div>
    );
  }

  const abrirNovo = () => {
    setPreset(null);
    setAberto(true);
  };
  const colarChave = (c: Conta) => {
    const prefixo = catalogo.data?.find((x) => x.slug === c.servico)?.prefixoLabel;
    if (!c.servico || !prefixo) return;
    setPreset({ servico: c.servico, nome: nomeDaConta(c.label, prefixo), campos: {}, temSegredo: c.segredoNoCofre });
    setAberto(true);
  };

  const r = recurso.data;
  const ativas = r ? r.contas.filter((c) => c.estado === "active").length : 0;
  const pendentes = r ? r.contas.filter((c) => c.estado === "pending_login") : [];

  return (
    <div className={s.raiz}>
      <PageHeader
        eyebrow={rotuloDaTela("contas")}
        title="Contas"
        description="Todas as contas que os agentes usam, por tipo: estado, quem usa, crédito e as vagas aguardando login. Adicionar uma conta é com o assistente: você escolhe o serviço e cola a credencial; o Atlas faz o resto e testa de verdade."
        primaryAction={<Button icon={<Plus size={16} />} onClick={abrirNovo} disabled={!catalogo.data}>Adicionar conta</Button>}
      />

      {recurso.error && !r ? <ErrorState message={recurso.error} onRetry={recurso.reload} /> : null}
      {recurso.loading && !r ? <Skeleton style={{ height: 120 }} /> : null}

      {r ? (
        <>
          <div className={s.numeros}>
            <StatTile title="Contas" value={String(r.contas.length)} subtitle={`${grupos.length} tipos`} />
            <StatTile title="Ativas" value={String(ativas)} subtitle="com teste ou login confirmado" />
            <StatTile title="Aguardando login ou chave" value={String(pendentes.length)} subtitle={pendentes.length ? "vagas listadas abaixo" : "nenhuma vaga pendente"} />
          </div>

          {pendentes.length ? (
            <div className={s.faixa} role="status">
              <strong>{pendentes.length === 1 ? "1 vaga aguardando" : `${pendentes.length} vagas aguardando`}:</strong> {pendentes.slice(0, 6).map((p) => p.label).join(", ")}{pendentes.length > 6 ? ` e mais ${pendentes.length - 6}` : ""}. Cole a chave ou confirme o login no cartão da conta.
            </div>
          ) : null}

          {grupos.length === 0 ? <EmptyState title="Nenhuma conta registrada" description="Use Adicionar conta para registrar a primeira." /> : null}

          {grupos.map((g) => (
            <section key={g.tipo} className={s.secao} aria-labelledby={`tipo-${g.tipo}`}>
              <h2 id={`tipo-${g.tipo}`} className={s.titulo}>{NOMES_DOS_TIPOS[g.tipo].titulo} <span className={s.contagem}>{g.contas.length}</span></h2>
              <p className={s.descricao}>{NOMES_DOS_TIPOS[g.tipo].descricao}</p>
              <div className={s.grade}>
                {g.contas.map((c) => (
                  <CartaoDaConta key={c.label} c={c} servico={catalogo.data?.find((x) => x.slug === c.servico)} aoColar={colarChave} aoMudou={recurso.refresh} />
                ))}
              </div>
            </section>
          ))}

          <PropostaDeAgentes />

          <p className={s.rodape}>
            A credencial de cada conta fica no cofre do painel (<code>painel.acessos</code>), nunca no Git. O Atlas só a lê para testar. Esta tela não cria conta em serviço, não compra nem paga nada.
          </p>
        </>
      ) : null}

      <AssistenteDeConta
        aberto={aberto}
        catalogo={catalogo.data ?? []}
        preset={preset}
        aoFechar={() => setAberto(false)}
        aoConcluir={() => recurso.refresh()}
      />
    </div>
  );
}
