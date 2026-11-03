'use client';

// Compositor de vidro com o botão do site (branco, roxo sobe no hover); Enter envia, Shift+Enter quebra a linha.
// Voz (2026-10-29): o microfone dita em pt-BR (toque liga e desliga, segurar fala enquanto segura); ao parar, o texto
// vai direto ao Vega ou fica no campo, conforme a preferência "Enviar ao parar de falar" da página do Vega.
// "Voz" liga a leitura em voz alta de toda resposta que chegar.
// Anexos e opções (2026-10-30): o clipe, arrastar para a caixa ou colar (Ctrl+V) sobe o arquivo direto no Storage,
// com progresso (imagem, PDF, texto, código, planilha, Word, zip... até 50 MB, 20 por mensagem). Web liga a pesquisa
// e a leitura de páginas; Código liga a execução de código do Claude; o esforço escolhe quanto o Vega pensa. As opções
// ficam lembradas neste navegador (o Vega flutuante usa as mesmas).
import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, Square, Paperclip, Globe, Terminal } from 'lucide-react';
import { Seletor } from '@painel/ui';
import { useDitado, juntarTexto } from '../../../lib/use-ditado';
import { BotaoDoMicrofone, BotaoLerTudo, ErroDoDitado, FaixaDoDitado, usePreferenciasDeVoz } from '../../../components/voz/Voz';
import {
  DETALHE_DO_AGENTE,
  NOME_DO_AGENTE,
  NOME_DO_ESFORCO,
  OPCOES_PADRAO,
  gravarOpcoes,
  lerOpcoes,
  opcoesSaoPadrao,
  type AgenteDoChat,
  type Esforco,
  type ExtrasDaMensagem,
  type OpcoesDoVega,
} from '../lib/anexos';
import { ChipsDeAnexos, colarArquivos, useAnexosDoCampo, useSoltarArquivos } from './AnexosDoCampo';
import c from '../chat.module.css';

interface ChatComposerProps {
  onSendMessage: (text: string, extras?: ExtrasDaMensagem) => void;
  onStopStreaming?: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  placeholder?: string;
}

const DETALHE_DO_ESFORCO: Partial<Record<Esforco, string>> = {
  auto: 'conversa normal, plano profundo',
  low: 'responde mais rápido',
  max: 'pensa o quanto precisar',
};
const OPCOES_DE_ESFORCO = (Object.keys(NOME_DO_ESFORCO) as Esforco[]).map((valor) => ({
  valor,
  rotulo: NOME_DO_ESFORCO[valor],
  ...(DETALHE_DO_ESFORCO[valor] ? { detalhe: DETALHE_DO_ESFORCO[valor] } : {}),
}));

// Os gerenciados (VEGA, Edwin, Spider e Distilla) rodam na Claude Platform; o agente do painel avisa se um deles não estiver pronto.
export const OPCOES_DE_AGENTE = (['vega', 'vega-gerenciado', 'edwin-gerenciado', 'spider-gerenciado', 'distilla-gerenciada'] as AgenteDoChat[]).map((valor) => ({
  valor,
  rotulo: NOME_DO_AGENTE[valor],
  detalhe: DETALHE_DO_AGENTE[valor],
}));

export const ChatComposer: React.FC<ChatComposerProps> = ({
  onSendMessage,
  onStopStreaming,
  isStreaming,
  disabled = false,
  placeholder = 'Escreva para o Vega…',
}) => {
  const [text, setText] = useState('');
  const [opcoes, setOpcoes] = useState<OpcoesDoVega>(OPCOES_PADRAO);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const arquivoRef = useRef<HTMLInputElement>(null);
  const voz = usePreferenciasDeVoz();
  const anexos = useAnexosDoCampo();
  const soltar = useSoltarArquivos(anexos.adicionar, disabled);
  // O que já estava escrito quando o microfone abriu; o ditado entra depois dele.
  const antesDoDitado = useRef('');
  const ocupado = useRef({ disabled, isStreaming });
  ocupado.current = { disabled, isStreaming };
  const opcoesRef = useRef(opcoes);
  opcoesRef.current = opcoes;

  useEffect(() => setOpcoes(lerOpcoes()), []);

  const mudarOpcoes = (o: OpcoesDoVega) => {
    setOpcoes(o);
    gravarOpcoes(o);
  };

  /** Envia com os extras só quando há anexo ou opção fora do padrão (a mensagem simples segue como sempre). */
  const mandar = (texto: string) => {
    const enviados = anexos.enviados();
    const o = opcoesRef.current;
    if (enviados.length || !opcoesSaoPadrao(o)) {
      onSendMessage(texto, { ...(enviados.length ? { anexos: enviados } : {}), ...(opcoesSaoPadrao(o) ? {} : { opcoes: o }) });
    } else {
      onSendMessage(texto);
    }
    anexos.limpar();
  };

  const ditado = useDitado({
    aoParcial: (dito) => setText(juntarTexto(antesDoDitado.current, dito)),
    aoTerminar: (dito) => {
      const tudo = juntarTexto(antesDoDitado.current, dito);
      if (dito && voz.enviarAoParar && !anexos.subindoAgora() && !ocupado.current.disabled && !ocupado.current.isStreaming) {
        mandar(tudo);
        setText('');
      } else {
        setText(tudo);
        textareaRef.current?.focus();
      }
    },
  });

  // Auto-ajuste de altura da textarea até 200px
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(Math.max(scrollHeight, 52), 200)}px`;
    }
  }, [text]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sem shift envia
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const podeEnviar = !disabled && !anexos.subindo && (!!text.trim() || anexos.prontos > 0);

  const handleSubmit = () => {
    if (disabled || isStreaming || anexos.subindo) return;
    if (ditado.estado === 'ouvindo') ditado.parar();
    const trimmed = text.trim();
    if (!trimmed && !anexos.prontos) return;
    mandar(trimmed);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = '52px';
    }
  };

  const microfone = {
    ...ditado,
    iniciar: async () => {
      antesDoDitado.current = text;
      await ditado.iniciar();
    },
  };

  return (
    <div data-testid="chat-composer-container" className={c.compositor}>
      <div className={c.compositorCaixa} data-arrastando={soltar.arrastando || undefined} {...soltar.props}>
        {soltar.arrastando ? (
          <div className={c.soltarAqui} aria-hidden="true">
            <Paperclip size={16} />
            <span>Solte para anexar</span>
          </div>
        ) : null}

        <ChipsDeAnexos anexos={anexos.anexos} aoRemover={anexos.remover} />

        <textarea
          ref={textareaRef}
          data-testid="chat-composer-textarea"
          className={c.compositorTexto}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={(e) => colarArquivos(e, anexos.adicionar)}
          disabled={disabled}
          placeholder={ditado.estado === 'ouvindo' ? 'Pode falar…' : placeholder}
          aria-label="Mensagem para o Vega"
          rows={1}
        />

        <div className={c.compositorRodape}>
          {ditado.estado !== 'parado' ? (
            <FaixaDoDitado estado={ditado.estado} niveis={ditado.niveis} enviarAoParar={voz.enviarAoParar} />
          ) : ditado.erro ? (
            <ErroDoDitado erro={ditado.erro} />
          ) : (
            <div className={c.compositorOpcoes}>
              <input
                ref={arquivoRef}
                type="file"
                multiple
                hidden
                data-testid="chat-composer-arquivo"
                onChange={(e) => {
                  if (e.target.files) anexos.adicionar(e.target.files);
                  e.target.value = '';
                  textareaRef.current?.focus();
                }}
              />
              <button
                type="button"
                className={c.botaoOpcao}
                data-testid="chat-composer-anexar"
                onClick={() => arquivoRef.current?.click()}
                disabled={disabled || anexos.cheio}
                aria-label="Anexar arquivos (imagem, PDF, texto, código, planilha, documento; até 50 MB cada)"
                title="Anexar: imagem, PDF, texto, código, planilha, documento (até 50 MB cada; também dá para arrastar ou colar)"
              >
                <Paperclip size={14} />
                <span>Anexar</span>
              </button>
              <button
                type="button"
                className={c.botaoOpcao}
                data-testid="chat-composer-web"
                aria-pressed={opcoes.web}
                onClick={() => mudarOpcoes({ ...opcoes, web: !opcoes.web })}
                title="Web: o Vega pesquisa e lê páginas para responder"
              >
                <Globe size={14} />
                <span>Web</span>
              </button>
              <button
                type="button"
                className={c.botaoOpcao}
                data-testid="chat-composer-codigo"
                aria-pressed={opcoes.codigo}
                onClick={() => mudarOpcoes({ ...opcoes, codigo: !opcoes.codigo })}
                title="Código: o Vega roda Python para analisar planilhas, fazer contas, gráficos e conversões"
              >
                <Terminal size={14} />
                <span>Código</span>
              </button>
              <Seletor
                variante="filtro"
                className={c.seletorDeEsforco}
                valor={opcoes.esforco}
                opcoes={OPCOES_DE_ESFORCO}
                aoMudar={(v) => mudarOpcoes({ ...opcoes, esforco: v as Esforco })}
                rotulo="Quanto o Vega pensa"
                data-testid="chat-composer-esforco"
              />
              <Seletor
                variante="filtro"
                className={c.seletorDeAgente}
                valor={opcoes.agente}
                opcoes={OPCOES_DE_AGENTE}
                aoMudar={(v) => mudarOpcoes({ ...opcoes, agente: v as AgenteDoChat })}
                rotulo="Quem responde"
                data-testid="chat-composer-agente"
              />
            </div>
          )}
          <div className={c.compositorAcoes}>
            <BotaoLerTudo ligado={voz.lerTudo} />
            <BotaoDoMicrofone ditado={microfone} disabled={disabled} />
            {isStreaming ? (
              <button
                type="button"
                data-testid="chat-composer-stop-btn"
                className={c.botaoParar}
                onClick={onStopStreaming}
                aria-label="Parar resposta em andamento"
              >
                <Square size={11} fill="currentColor" />
                <span>Interromper</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="chat-composer-send-btn"
                className={c.botaoSite}
                onClick={handleSubmit}
                disabled={!podeEnviar}
                aria-label={anexos.subindo ? 'Esperando os anexos subirem' : 'Enviar mensagem'}
              >
                <span>{anexos.subindo ? 'Subindo…' : 'Enviar'}</span>
                <span className={c.botaoSeta} aria-hidden="true">
                  <ArrowUpRight size={14} />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
