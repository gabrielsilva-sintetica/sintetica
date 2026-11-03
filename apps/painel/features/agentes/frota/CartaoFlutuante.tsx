'use client';

// G6: Cartão flutuante ao passar o mouse ou focar numa lua, estação ou estação de batalha. No toque ele fica fixo
// (escolhido) e ganha o botão de conversar e o de fechar.
// Exibe logo, nome real (limpo), projeto, onde roda, conta, estado, há quanto tempo e última mensagem.
// Tipografia: fonte de título (var(--font-display)), conciso, design dark glass com tokens do contrato 09.
import React, { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Radio, Waypoints } from 'lucide-react';
import type { Transmissao } from '../../../lib/radio';
import { LogoDoAgente } from '../../../components/vega/LogoDoAgente';
import { SeloDaCamada } from '../../../components/frota/ManualDeBordo';
import { narrativaDoTipo, useManualDeBordo } from '../../../lib/camadas';
import { IconeDaPeca } from '../../../components/pecas/IconeDaPeca';
import {
  FUNCAO_DO_PAPEL,
  NOME_DO_LUGAR,
  NOME_DO_PAPEL,
  NOME_DO_STATUS,
  NOME_DO_TIPO,
  haQuanto,
  type AgenteDaFrota,
} from './frota-api';
import { NOME_DA_FONTE } from '../../spider/aranhas/ligacoes';
import type { SeloVivo } from '../../spider/aranhas/reorganizado';
import estilos from './galaxia.module.css';

export interface PosicaoCartao {
  x: number;
  y: number;
}

/** O lugar do cartão perto do ponteiro, sem vazar do palco (celular e desktop); vale para o cartão do agente e o do corpo. */
export function usePosicaoDoCartao(posicao: PosicaoCartao, containerRef: React.RefObject<HTMLDivElement | null>) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ left: number; top: number }>({ left: posicao.x, top: posicao.y });
  useLayoutEffect(() => {
    if (!cardRef.current || !containerRef.current) return;
    const cardRect = cardRef.current.getBoundingClientRect();
    const contRect = containerRef.current.getBoundingClientRect();
    // à direita e um pouco abaixo do ponteiro; perto da borda, vira para a esquerda ou sobe
    let left = posicao.x + 16;
    let top = posicao.y + 12;
    if (left + cardRect.width > contRect.width - 12) left = posicao.x - cardRect.width - 16;
    if (top + cardRect.height > contRect.height - 12) top = posicao.y - cardRect.height - 12;
    left = Math.max(8, Math.min(left, Math.max(8, contRect.width - cardRect.width - 8)));
    top = Math.max(8, Math.min(top, Math.max(8, contRect.height - cardRect.height - 8)));
    setCoords({ left, top });
  }, [posicao, containerRef]);
  return { cardRef, coords };
}

export function CartaoFlutuante({
  agente,
  posicao,
  containerRef,
  aoConversar,
  aoFechar,
  radio,
  dicaDoRadio,
  porque,
  hrefDoSpider,
  vivo,
  aoEntrar,
  aoSair,
}: {
  agente: AgenteDaFrota;
  posicao: PosicaoCartao;
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** cartão fixo (escolhido no toque): botão que abre a conversa do Vega com o agente */
  aoConversar?: () => void;
  aoFechar?: () => void;
  /** o boletim do rádio do corpo (de bem perto) e se está no ar agora */
  radio?: { t: Transmissao; noAr: boolean } | null;
  /** ainda longe: o cartão lembra que de perto o rádio abre */
  dicaDoRadio?: string | null;
  /** por que ele está neste lugar da galáxia (dado real que justifica a posição) */
  porque?: string | null;
  /** "Ver no mapa do Spider": a rota `/spider?foco=<slug>` (o mapa do Spider faz o link de volta para a galáxia) */
  hrefDoSpider?: string | null;
  /** estado vivo do que foi reorganizado (agente gerenciado, Atlas, conta do Grok): rótulo, porquê, último log e conexão */
  vivo?: SeloVivo | null;
  /** o mouse entrou ou saiu do cartão (ele espera um instante para dar tempo de chegar ao link) */
  aoEntrar?: () => void;
  aoSair?: () => void;
}) {
  const fixo = !!aoConversar;
  const { cardRef, coords } = usePosicaoDoCartao(posicao, containerRef);

  const papel = agente.papel && agente.papel !== 'hosted' ? NOME_DO_PAPEL[agente.papel] : null;
  const { manual } = useManualDeBordo();
  const ferramenta = NOME_DO_TIPO[agente.tipo] ?? agente.tipo;
  const lugar = agente.onde ? (NOME_DO_LUGAR[agente.onde] ?? agente.onde) : null;
  const funcao = agente.papel ? FUNCAO_DO_PAPEL[agente.papel] : null;
  // a tarefa em poucas palavras: o que executa agora; senão, o que ele faz (descrição do registro ou função do bot)
  const tarefa = agente.execucao?.resumo
    ? { rotulo: 'Executando agora', texto: agente.execucao.resumo }
    : agente.descricao
      ? { rotulo: 'O que faz', texto: agente.descricao }
      : funcao
        ? { rotulo: 'Função', texto: funcao }
        : null;

  // Identifica o tipo visual da peça no espaço (estação de batalha, estação ou lua)
  const pecaTipo =
    agente.papel === 'machine' ||
    agente.papel === 'task_giver' ||
    agente.papel === 'vega_chat' ||
    agente.papel === 'vega_retro' ||
    agente.papel === 'legacy' ||
    (!agente.projeto && agente.tipo === 'grok')
      ? 'estacao-de-batalha'
      : agente.papel === 'task_bot' || agente.papel === 'task'
        ? 'estacao'
        : agente.camada === 'worker'
          ? 'worker'
          : agente.camada === 'fabrica'
            ? 'estaleiro'
            : 'satelite';

  return (
    <div
      ref={cardRef}
      className={`${estilos.cartaoFlutuante} ${fixo ? estilos.cartaoFixo : ''}`}
      data-interativo={hrefDoSpider || vivo?.conexao ? true : undefined}
      onMouseEnter={aoEntrar}
      onMouseLeave={aoSair}
      style={{ left: `${coords.left}px`, top: `${coords.top}px` }}
      role={fixo ? 'dialog' : 'tooltip'}
      aria-label={fixo ? agente.nome : undefined}
      aria-live="polite"
    >
      <header className={estilos.cartaoCabecalho}>
        <div className={estilos.cartaoLogo}>
          <LogoDoAgente tipo={agente.tipo} provedor={agente.provedor} tamanho={18} />
        </div>
        <div className={estilos.cartaoTitulos}>
          <h4 className={estilos.cartaoNome}>
            <IconeDaPeca id={pecaTipo} tamanho={14} style={{ marginRight: '6px', opacity: 0.9 }} aria-label={pecaTipo} />
            {agente.nome}
          </h4>
          <span className={estilos.cartaoSubtitulo}>
            <SeloDaCamada camada={agente.camada} /> {[narrativaDoTipo(manual, agente.tipo, agente.provedor) ?? ferramenta, papel].filter(Boolean).join(' · ')}
          </span>
        </div>
        <span className={estilos.cartaoBadge} data-status={agente.status}>
          <span className={estilos.cartaoPonto} data-status={agente.status} aria-hidden="true" />
          {NOME_DO_STATUS[agente.status]}
        </span>
      </header>

      <div className={estilos.cartaoCorpo}>
        {tarefa ? (
          <p className={estilos.cartaoTarefa}>
            <strong>{tarefa.rotulo}</strong>
            {tarefa.texto}
          </p>
        ) : null}
        {radio ? (
          <p className={estilos.cartaoRadio} data-no-ar={radio.noAr || undefined}>
            <strong>
              <Radio size={11} aria-hidden="true" />
              {radio.noAr ? 'Rádio no ar' : 'Último boletim'}
              {radio.t.geradoEm ? ` · ${haQuanto(radio.t.geradoEm)}` : ''}
            </strong>
            {radio.t.resumo}
          </p>
        ) : dicaDoRadio ? (
          <p className={estilos.cartaoDicaRadio}>
            <Radio size={11} aria-hidden="true" />
            {dicaDoRadio}
          </p>
        ) : null}
        {vivo ? (
          <div className={estilos.cartaoVivo} data-estado={vivo.estado} data-testid="cartao-vivo">
            <p className={estilos.cartaoPorque}>
              <strong>{vivo.rotulo}</strong>
              {vivo.porque}
            </p>
            {vivo.linhas.map(([r, v]) => (
              <div key={r} className={estilos.cartaoLinha}>
                <span className={estilos.cartaoRotulo}>{r}</span>
                <span className={estilos.cartaoValor}>{v}</span>
              </div>
            ))}
            {vivo.ultimo ? (
              <div className={estilos.cartaoLinha}>
                <span className={estilos.cartaoRotulo}>Último log</span>
                <span className={estilos.cartaoValor}>
                  {vivo.ultimo.em ? `${haQuanto(vivo.ultimo.em)} · ` : ''}
                  {NOME_DA_FONTE[vivo.ultimo.fonte]}: {vivo.ultimo.texto}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}
        {porque ? (
          <p className={estilos.cartaoPorque}>
            <strong>Por que aqui</strong>
            {porque}
          </p>
        ) : null}
        {agente.projeto ? (
          <div className={estilos.cartaoLinha}>
            <span className={estilos.cartaoRotulo}>Projeto</span>
            <span className={estilos.cartaoValor}>{agente.projeto.nome}</span>
          </div>
        ) : null}

        {lugar || agente.conta ? (
          <div className={estilos.cartaoLinha}>
            <span className={estilos.cartaoRotulo}>Onde roda</span>
            <span className={estilos.cartaoValor}>
              {[lugar, agente.conta ? `conta ${agente.conta}` : null].filter(Boolean).join(' · ')}
            </span>
          </div>
        ) : null}

        <div className={estilos.cartaoLinha}>
          <span className={estilos.cartaoRotulo}>Atividade</span>
          <span className={estilos.cartaoValor}>{haQuanto(agente.vistoEm)}</span>
        </div>


        {agente.ultimaMensagem ? (
          <div className={estilos.cartaoUltimaMensagem}>
            <span className={estilos.cartaoSeta}>
              {agente.ultimaMensagem.volta ? '↙' : '↗'}
            </span>
            <span className={estilos.cartaoTextoMensagem}>{agente.ultimaMensagem.texto}</span>
          </div>
        ) : null}
      </div>

      {fixo ? (
        <footer className={estilos.cartaoAcoes}>
          <button type="button" className={estilos.cartaoConversar} onClick={aoConversar}>
            Conversar pelo Vega
          </button>
          {hrefDoSpider ? (
            <Link href={hrefDoSpider} className={estilos.verNoSpider}>
              <Waypoints size={12} aria-hidden="true" /> Ver no mapa do Spider
            </Link>
          ) : null}
          {vivo?.conexao ? (
            <Link href={vivo.conexao.href} className={estilos.verNoSpider}>
              {vivo.conexao.rotulo}
            </Link>
          ) : null}
          <button type="button" className={estilos.cartaoFechar} onClick={aoFechar} aria-label="Fechar">
            ×
          </button>
        </footer>
      ) : (
        <footer className={estilos.cartaoRodape}>
          <span>Clique para falar com o Vega</span>
          {hrefDoSpider ? (
            <Link href={hrefDoSpider} className={estilos.verNoSpider}>
              <Waypoints size={12} aria-hidden="true" /> Ver no mapa do Spider
            </Link>
          ) : null}
          {vivo?.conexao ? (
            <Link href={vivo.conexao.href} className={estilos.verNoSpider}>
              {vivo.conexao.rotulo}
            </Link>
          ) : null}
        </footer>
      )}
    </div>
  );
}
