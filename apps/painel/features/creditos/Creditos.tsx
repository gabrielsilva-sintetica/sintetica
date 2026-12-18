"use client";

// Créditos da API do Claude (só admin e quem tem acesso: Gabriel e Fernando). A Anthropic não tem API de saldo nem de
// compra, então a tela mostra o gasto real do painel, estima o saldo pelas recargas registradas, avisa quando o crédito
// está acabando e leva ao Console para carregar (ou ligar a recarga automática, que cobra o cartão sozinha).
import React, { useState } from "react";
import { Button, ErrorState, Input, PageHeader, Skeleton, StatTile, rotuloDaTela, useToast } from "@painel/ui";
import { ExternalLink, Trash2, Wallet } from "lucide-react";
import { mensagemDeErro } from "../../lib/http";
import { useResource } from "../../lib/use-resource";
import { useUsuario } from "../../lib/usuario";
import {
  LINK_DA_COBRANCA,
  ajustarAvisos,
  apagarRecarga,
  avisoDoSaldo,
  dolares,
  lerResumo,
  registrarRecarga,
  type Parcela,
  type Resumo,
} from "./api";
import s from "./creditos.module.css";

function lerNumero(v: string): number | null {
  const t = v.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

function dataCurta(iso: string): string {
  const [a, m, d] = iso.split("-");
  return d && m && a ? `${d}/${m}/${a}` : iso;
}

function Barras({ dias }: { dias: Resumo["porDia"] }) {
  const maior = Math.max(0.01, ...dias.map((d) => d.usd));
  return (
    <div className={s.barras} role="img" aria-label="Gasto da API por dia, últimos 30 dias">
      {dias.map((d) => (
        <div key={d.dia} className={s.coluna} title={`${dataCurta(d.dia)}: ${dolares(d.usd)}`}>
          <div className={s.barra} style={{ height: `${Math.max(2, (d.usd / maior) * 100)}%` }} />
        </div>
      ))}
    </div>
  );
}

const NOMES_DAS_CONTAS: Record<string, string> = {
  vega: "Conta nova · Vega",
  spider: "Conta nova · Spider",
  distilla: "Conta atual · Distilla",
  hermes: "Conta HermesAI",
  assinatura: "Assinatura da VPS",
  sem_conta: "Sem conta (antes de 01/11)",
};

function Lista({ titulo, itens }: { titulo: string; itens: Parcela[] }) {
  const maior = Math.max(0.01, ...itens.map((i) => i.usd));
  return (
    <section className={s.secao}>
      <h2 className={s.titulo}>{titulo}</h2>
      {itens.length === 0 ? (
        <p className={s.vazio}>Nada gasto na API nos últimos 30 dias.</p>
      ) : (
        <ul className={s.parcelas}>
          {itens.map((i) => (
            <li key={i.nome} className={s.parcela}>
              <span className={s.parcelaNome}>{i.nome}</span>
              <span className={s.parcelaTrilho}>
                <span className={s.parcelaPreenche} style={{ width: `${(i.usd / maior) * 100}%` }} />
              </span>
              <span className={s.parcelaValor}>{dolares(i.usd)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function Creditos() {
  const eu = useUsuario();
  const pode = eu?.creditos === true || eu?.admin === true;
  const toast = useToast();
  const recurso = useResource({
    load: (signal) => lerResumo(signal),
    key: pode ? "sim" : "nao",
  });
  const [valor, setValor] = useState("");
  const [data, setData] = useState("");
  const [nota, setNota] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [avisoSaldo, setAvisoSaldo] = useState<string | null>(null);
  const [avisoDias, setAvisoDias] = useState<string | null>(null);

  if (eu && !pode) {
    return (
      <div className={s.raiz}>
        <PageHeader eyebrow={rotuloDaTela("creditos")} title="Créditos da API" description="Esta tela é só dos sócios com acesso." />
      </div>
    );
  }

  const r = recurso.data;
  const aviso = r ? avisoDoSaldo(r) : null;

  const registrar = async () => {
    const v = lerNumero(valor);
    if (v === null || Number.isNaN(v) || v <= 0) {
      toast.toast({ variant: "danger", title: "Valor inválido", description: "Informe o valor em dólares, maior que zero (ex.: 50 ou 25,50)." });
      return;
    }
    setSalvando(true);
    try {
      const novo = await registrarRecarga({ valorUsd: v, data: data || undefined, nota: nota.trim() || undefined });
      recurso.setData(novo);
      setValor("");
      setNota("");
      toast.toast({ variant: "ok", title: `Recarga de ${dolares(v)} registrada` });
    } catch (e) {
      toast.toast({ variant: "danger", title: "Não consegui registrar", description: mensagemDeErro(e) });
    } finally {
      setSalvando(false);
    }
  };

  const apagar = async (id: string) => {
    try {
      recurso.setData(await apagarRecarga(id));
      toast.toast({ variant: "ok", title: "Registro apagado" });
    } catch (e) {
      toast.toast({ variant: "danger", title: "Não consegui apagar", description: mensagemDeErro(e) });
    }
  };

  const salvarAvisos = async () => {
    const sd = avisoSaldo === null ? undefined : lerNumero(avisoSaldo);
    const dd = avisoDias === null ? undefined : lerNumero(avisoDias);
    if ([sd, dd].some((x) => x !== undefined && (x === null || Number.isNaN(x) || x < 0))) {
      toast.toast({ variant: "danger", title: "Aviso inválido", description: "Use números de zero em diante." });
      return;
    }
    try {
      recurso.setData(await ajustarAvisos({ saldoUsd: sd ?? undefined, dias: dd ?? undefined }));
      setAvisoSaldo(null);
      setAvisoDias(null);
      toast.toast({ variant: "ok", title: "Avisos salvos" });
    } catch (e) {
      toast.toast({ variant: "danger", title: "Não consegui salvar", description: mensagemDeErro(e) });
    }
  };

  return (
    <div className={s.raiz}>
      <PageHeader
        eyebrow={rotuloDaTela("creditos")}
        title="Créditos da API"
        description="Quanto a API do Claude gastou, quanto deve restar e quando carregar mais. O saldo é uma estimativa; o saldo real é o do Console da Anthropic."
        primaryAction={
          <a className={s.botaoLink} href={LINK_DA_COBRANCA} target="_blank" rel="noopener noreferrer">
            <Wallet size={16} aria-hidden="true" /> Carregar no Console <ExternalLink size={14} aria-hidden="true" />
          </a>
        }
      />

      {recurso.error && !r ? <ErrorState message={recurso.error} onRetry={recurso.reload} /> : null}
      {recurso.loading && !r ? <Skeleton style={{ height: 120 }} /> : null}

      {r && aviso ? (
        <>
          <div className={`${s.aviso} ${s[aviso.nivel === "sem-recarga" ? "avisoNeutro" : aviso.nivel === "ok" ? "avisoOk" : aviso.nivel === "atencao" ? "avisoAtencao" : "avisoPerigo"]}`} role="status">
            {aviso.texto}
          </div>

          <div className={s.numeros}>
            <StatTile title="Saldo estimado" value={r.saldoUsd === null ? "—" : dolares(r.saldoUsd)} subtitle={r.saldoUsd === null ? "sem recarga registrada" : `${dolares(r.totalCarregadoUsd)} carregados`} />
            <StatTile title="Gasto hoje" value={dolares(r.gastoHojeUsd)} subtitle="fuso de São Paulo" />
            <StatTile title="Gasto no mês" value={dolares(r.gastoMesUsd)} subtitle={`média de ${dolares(r.mediaDiariaUsd)} por dia (7 dias)`} />
            <StatTile title="Dura cerca de" value={r.diasRestantes === null ? "—" : `${r.diasRestantes.toFixed(1).replace(".", ",")} dias`} subtitle="no ritmo dos últimos 7 dias" />
          </div>

          <section className={s.secao}>
            <h2 className={s.titulo}>Gasto por dia (30 dias)</h2>
            <Barras dias={r.porDia} />
          </section>

          <div className={s.duas}>
            <section className={s.secao}>
              <h2 className={s.titulo}>Carregar crédito</h2>
              <div className={s.cartao}>
                <p className={s.texto}>
                  A Anthropic não deixa um programa comprar crédito: a compra é feita por você no Console. O jeito que
                  não depende de ninguém lembrar é ligar a <strong>recarga automática</strong>, que cobra o cartão sozinha
                  quando o saldo cai abaixo de um valor que você define.
                </p>
                <details className={s.passos}>
                  <summary>Como ligar a recarga automática</summary>
                  <ol>
                    <li>Abra o Console (botão acima) e entre com a conta da Sintetica.</li>
                    <li>Em <em>Billing</em>, procure <em>Auto-reload</em> e ative.</li>
                    <li>Escolha o saldo mínimo que dispara a recarga e o valor a carregar.</li>
                    <li>Volte aqui e registre cada recarga abaixo, para a estimativa de saldo acompanhar.</li>
                  </ol>
                </details>
                <div className={s.formulario}>
                  <Input label="Valor carregado (US$)" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="50" />
                  <Input label="Data" type="date" value={data} onChange={(e) => setData(e.target.value)} helperText="Vazio = hoje" />
                  <Input label="Anotação" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="ex.: recarga automática" maxLength={300} />
                  <Button onClick={() => void registrar()} loading={salvando}>Registrar recarga</Button>
                </div>
              </div>
            </section>

            <section className={s.secao}>
              <h2 className={s.titulo}>Quando avisar</h2>
              <div className={s.cartao}>
                <p className={s.texto}>A tela fica vermelha quando o saldo estimado cai abaixo deste valor ou quando o crédito dura menos do que estes dias.</p>
                <div className={s.formulario}>
                  <Input label="Saldo mínimo (US$)" inputMode="decimal" value={avisoSaldo ?? String(r.alertaSaldoUsd)} onChange={(e) => setAvisoSaldo(e.target.value)} />
                  <Input label="Dias mínimos de crédito" inputMode="decimal" value={avisoDias ?? String(r.alertaDias)} onChange={(e) => setAvisoDias(e.target.value)} />
                  <Button variant="secondary" onClick={() => void salvarAvisos()} disabled={avisoSaldo === null && avisoDias === null}>Salvar avisos</Button>
                </div>
              </div>
            </section>
          </div>

          <section className={s.secao}>
            <h2 className={s.titulo}>Recargas registradas</h2>
            {r.recargas.length === 0 ? (
              <p className={s.vazio}>Nenhuma recarga registrada ainda.</p>
            ) : (
              <ul className={s.recargas}>
                {r.recargas.map((c) => (
                  <li key={c.id} className={s.recarga}>
                    <span className={s.recargaValor}>{dolares(c.valorUsd)}</span>
                    <span className={s.recargaData}>{dataCurta(c.data)}</span>
                    <span className={s.recargaNota}>{[c.nota, c.por ? `por ${c.por}` : null].filter(Boolean).join(" · ")}</span>
                    <Button variant="ghost" size="sm" aria-label={`Apagar a recarga de ${dolares(c.valorUsd)}`} icon={<Trash2 size={14} />} onClick={() => void apagar(c.id)} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className={s.duas}>
            <Lista titulo="Quem gastou (30 dias)" itens={r.porFinalidade} />
            <Lista titulo="Em qual modelo (30 dias)" itens={r.porModelo} />
          </div>
          <div className={s.duas}>
            <Lista titulo="Em qual conta da API (30 dias)" itens={r.porConta.map((c) => ({ ...c, nome: NOMES_DAS_CONTAS[c.nome] ?? c.nome }))} />
          </div>

          <p className={s.rodape}>
            O gasto vem do registro de uso do próprio painel (a estimativa de custo de cada chamada à API). Chamadas feitas
            pelo Claude Code, pelo Antigravity e pelo ChatGPT da VPS entram como zero, porque rodam na assinatura.
          </p>
        </>
      ) : null}
    </div>
  );
}
