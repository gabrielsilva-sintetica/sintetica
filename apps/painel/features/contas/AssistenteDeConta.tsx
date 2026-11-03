"use client";

// Assistente "Adicionar conta" em passos: serviço do catálogo → dados e segredo → revisão → resultado do Atlas.
// O segredo (chave ou senha) é colado AQUI, vai só ao cofre do painel (Vault) e nunca ao Git nem à conversa; o Atlas o lê do
// cofre, prova a conta com uma chamada real e barata, registra e devolve os passos. O campo é limpo assim que o pedido sai.
import React, { useEffect, useMemo, useState } from "react";
import { Badge, Button, Input, Seletor, Sheet, useToast, type OpcaoDoSeletor } from "@painel/ui";
import { CheckCircle2, ExternalLink, KeyRound, ShieldCheck, XCircle } from "lucide-react";
import { mensagemDeErro } from "../../lib/http";
import {
  NOMES_DOS_TIPOS,
  ORDEM_DOS_TIPOS,
  ROTULOS_DO_ESTADO,
  ROTULOS_DOS_PASSOS,
  adicionarConta,
  nomeValido,
  previaDosNomes,
  type ResultadoDoAssistente,
  type ServicoDoCatalogo,
} from "./api";
import s from "./contas.module.css";

export interface PresetDoAssistente {
  servico: string;
  nome: string;
  campos?: Record<string, string>;
  /** A conta já tem credencial no cofre: colar outra é opcional. */
  temSegredo?: boolean;
}

interface Props {
  aberto: boolean;
  catalogo: ServicoDoCatalogo[];
  /** Abre já no passo dos dados, com o serviço e o nome da conta que já existe (botão "Colar chave"). */
  preset?: PresetDoAssistente | null;
  aoFechar: () => void;
  aoConcluir: () => void;
}

const TITULOS = ["Escolha o serviço", "Dados e credencial", "Revisão", "Resultado"];

export function AssistenteDeConta({ aberto, catalogo, preset, aoFechar, aoConcluir }: Props) {
  const toast = useToast();
  const [passo, setPasso] = useState(0);
  const [servico, setServico] = useState("");
  const [nome, setNome] = useState("");
  const [campos, setCampos] = useState<Record<string, string>>({});
  const [segredo, setSegredo] = useState("");
  const [simulado, setSimulado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoDoAssistente | null>(null);

  // cada abertura recomeça (ou parte do preset: conta que já existe, só falta a chave)
  useEffect(() => {
    if (!aberto) return;
    setSegredo("");
    setSimulado(false);
    setResultado(null);
    setEnviando(false);
    if (preset) {
      setServico(preset.servico);
      setNome(preset.nome);
      setCampos(preset.campos ?? {});
      setPasso(1);
    } else {
      setServico("");
      setNome("");
      setCampos({});
      setPasso(0);
    }
  }, [aberto, preset]);

  const escolhido = useMemo(() => catalogo.find((c) => c.slug === servico) ?? null, [catalogo, servico]);
  const opcoes: OpcaoDoSeletor[] = useMemo(
    () =>
      ORDEM_DOS_TIPOS.flatMap((t) =>
        catalogo
          .filter((c) => c.tipo === t)
          .map((c) => ({ valor: c.slug, rotulo: c.nome, detalhe: NOMES_DOS_TIPOS[c.tipo].titulo, texto: `${c.nome} ${NOMES_DOS_TIPOS[c.tipo].titulo}` })),
      ),
    [catalogo],
  );
  const previa = escolhido && nomeValido(nome) ? previaDosNomes(escolhido, nome) : null;

  const faltaCampo = escolhido?.campos.find((c) => c.obrigatorio && !(campos[c.id] ?? "").trim());
  const pedeSegredo = !!escolhido?.segredoRotulo;
  const segredoObrigatorioAgora = !!escolhido?.segredoObrigatorio && !preset?.temSegredo;
  const dadosOk = !!escolhido && nomeValido(nome) && !faltaCampo && (!segredoObrigatorioAgora || segredo.trim() !== "" || simulado);

  const enviar = async () => {
    if (!escolhido) return;
    setEnviando(true);
    const colado = segredo.trim();
    setSegredo(""); // o segredo sai da tela assim que o pedido parte
    try {
      const r = await adicionarConta({ servico: escolhido.slug, nome: nome.trim().toLowerCase(), campos, ...(colado ? { segredo: colado } : {}), ...(simulado ? { simulado: true } : {}) });
      setResultado(r);
      setPasso(3);
      if (r.ok && !r.simulado) aoConcluir();
    } catch (e) {
      toast.toast({ variant: "danger", title: "Não consegui falar com o painel", description: mensagemDeErro(e) });
      setPasso(1);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Sheet
      open={aberto}
      onOpenChange={(v) => {
        if (!v) aoFechar();
      }}
      title="Adicionar conta"
      description={`Passo ${passo + 1} de 4 · ${TITULOS[passo]}`}
    >
      <div className={s.assistente}>
        <ol className={s.trilha} aria-label="Passos do assistente">
          {TITULOS.map((t, i) => (
            <li key={t} className={`${s.trilhaPasso} ${i === passo ? s.trilhaAtual : ""} ${i < passo ? s.trilhaFeito : ""}`} aria-current={i === passo ? "step" : undefined}>
              <span className={s.trilhaNumero}>{i + 1}</span>
              <span className={s.trilhaTexto}>{t}</span>
            </li>
          ))}
        </ol>

        {passo === 0 ? (
          <div className={s.bloco}>
            <p className={s.texto}>Escolha o serviço da lista. Cada um pede só o que precisa; o resto o Atlas faz.</p>
            <Seletor rotulo="Serviço" valor={servico} opcoes={opcoes} aoMudar={(v) => { setServico(v); setCampos({}); }} placeholder="Escolha o serviço…" />
            {escolhido ? (
              <div className={s.nota}>
                <strong>{escolhido.nome}</strong> · {NOMES_DOS_TIPOS[escolhido.tipo].titulo}
                {escolhido.instrucoes ? <p>{escolhido.instrucoes}</p> : null}
                <p className={s.pequeno}>{escolhido.temTeste ? "O Atlas prova a conta com uma chamada real e barata." : "Sem prova automática: a vaga fica aguardando o login no navegador até você confirmar."}</p>
                {escolhido.urlLogin ? (
                  <a className={s.link} href={escolhido.urlLogin} target="_blank" rel="noopener noreferrer">
                    Abrir a página do serviço <ExternalLink size={14} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            ) : null}
            <div className={s.acoes}>
              <Button variant="secondary" onClick={aoFechar}>Cancelar</Button>
              <Button disabled={!escolhido} onClick={() => setPasso(1)}>Continuar</Button>
            </div>
          </div>
        ) : null}

        {passo === 1 && escolhido ? (
          <div className={s.bloco}>
            <p className={s.texto}><strong>{escolhido.nome}</strong></p>
            <Input
              label="Nome da conta"
              value={nome}
              disabled={!!preset}
              onChange={(e) => setNome(e.target.value.toLowerCase())}
              placeholder="ex.: hermes"
              helperText={previa ? `Vira a conta ${previa.label}${previa.envVar ? ` · variável ${previa.envVar}` : ""}` : "Minúsculas, números e hífen"}
              error={nome && !nomeValido(nome) ? "Use minúsculas, números e hífen (até 31 caracteres)" : undefined}
              autoComplete="off"
              spellCheck={false}
            />
            {escolhido.campos.map((c) => (
              <Input
                key={c.id}
                label={c.obrigatorio || /opcional/i.test(c.rotulo) ? c.rotulo : `${c.rotulo} (opcional)`}
                type={c.tipo === "email" ? "email" : "text"}
                inputMode={c.tipo === "numero" ? "decimal" : undefined}
                value={campos[c.id] ?? ""}
                onChange={(e) => setCampos((a) => ({ ...a, [c.id]: e.target.value }))}
                helperText={c.ajuda ?? undefined}
                autoComplete="off"
              />
            ))}
            {pedeSegredo ? (
              <div className={s.cofre}>
                <Input
                  label={`${escolhido.segredoRotulo}${segredoObrigatorioAgora ? "" : " (opcional)"}`}
                  type="password"
                  value={segredo}
                  onChange={(e) => setSegredo(e.target.value)}
                  placeholder={preset?.temSegredo ? "Vazio mantém a do cofre" : "Cole aqui"}
                  autoComplete="new-password"
                  spellCheck={false}
                  icon={<KeyRound size={16} />}
                  data-1p-ignore="true"
                />
                <p className={s.pequeno}>
                  <ShieldCheck size={14} aria-hidden="true" /> Vai direto ao cofre do painel (Vault). Não passa pelo Atlas, não vai ao Git nem à conversa. O campo se limpa quando você envia.
                </p>
              </div>
            ) : null}
            <div className={s.acoes}>
              <Button variant="secondary" onClick={() => (preset ? aoFechar() : setPasso(0))}>{preset ? "Cancelar" : "Voltar"}</Button>
              <Button disabled={!dadosOk} onClick={() => setPasso(2)}>Revisar</Button>
            </div>
          </div>
        ) : null}

        {passo === 2 && escolhido && previa ? (
          <div className={s.bloco}>
            <p className={s.texto}>O Atlas vai fazer isto, nesta ordem:</p>
            <ol className={s.lista}>
              <li>Guardar a credencial no cofre <code>{preset ? "(rótulo da conta)" : previa.label}</code>{segredo.trim() ? "" : " (nada novo foi colado)"}.</li>
              <li>Ler a credencial do cofre {escolhido.temTeste ? "e provar a conta com uma chamada real e barata" : "(sem prova automática: a vaga fica aguardando login)"}.</li>
              <li>{simulado ? "Simulado: não grava nada." : <>Registrar <code>{previa.label}</code> em <em>ai_accounts</em>, ligar a conexão da tela Conexões e a conta ativa da camada, se ela estiver vazia.</>}</li>
              <li>{simulado ? "Mostrar o que gravaria." : "Registrar tudo na auditoria do Atlas e devolver o resultado aqui."}</li>
            </ol>
            <button type="button" role="switch" aria-checked={simulado} className={s.interruptor} data-ligado={simulado} onClick={() => setSimulado((v) => !v)}>
              <span className={s.interruptorBola} aria-hidden="true" />
              <span>Só testar, sem gravar (simulado)</span>
            </button>
            <div className={s.acoes}>
              <Button variant="secondary" onClick={() => setPasso(1)} disabled={enviando}>Voltar</Button>
              <Button loading={enviando} onClick={() => void enviar()}>{simulado ? "Testar" : "Adicionar conta"}</Button>
            </div>
          </div>
        ) : null}

        {passo === 3 && resultado ? (
          <div className={s.bloco} aria-live="polite">
            <div className={`${s.resultado} ${resultado.ok ? s.resultadoOk : s.resultadoErro}`}>
              {resultado.ok ? <CheckCircle2 size={20} aria-hidden="true" /> : <XCircle size={20} aria-hidden="true" />}
              <div>
                <strong>{resultado.ok ? (resultado.simulado ? "Teste simulado concluído" : "Conta registrada") : "Não terminou"}</strong>
                {resultado.label ? <div className={s.mono}>{resultado.label}</div> : null}
              </div>
              {resultado.estado ? <Badge variant={ROTULOS_DO_ESTADO[resultado.estado].variante}>{ROTULOS_DO_ESTADO[resultado.estado].texto}</Badge> : null}
            </div>
            <ul className={s.passosDoAtlas}>
              {resultado.passos.map((p, i) => (
                <li key={`${p.passo}-${i}`} className={p.ok ? s.passoOk : s.passoErro}>
                  {p.ok ? <CheckCircle2 size={16} aria-hidden="true" /> : <XCircle size={16} aria-hidden="true" />}
                  <div>
                    <strong>{ROTULOS_DOS_PASSOS[p.passo] ?? p.passo}</strong>
                    <p>{p.detalhe}</p>
                  </div>
                </li>
              ))}
            </ul>
            {resultado.estado === "pending_login" ? (
              <p className={s.pequeno}>Ficou aguardando: sem chave válida no cofre ou sem login confirmado. Quando estiver pronta, use o botão do cartão da conta.</p>
            ) : null}
            <div className={s.acoes}>
              <Button variant="secondary" onClick={() => { setPasso(0); setServico(""); setNome(""); setCampos({}); setResultado(null); setSimulado(false); }}>Adicionar outra</Button>
              <Button onClick={aoFechar}>Fechar</Button>
            </div>
          </div>
        ) : null}
      </div>
    </Sheet>
  );
}
