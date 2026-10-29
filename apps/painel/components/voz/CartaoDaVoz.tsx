'use client';

// Preferências da voz do Vega (página do Vega, aba Preferências): a voz pt-BR que lê as respostas (Seletor da
// identidade, nunca o select nativo), a velocidade, ouvir uma amostra, ler toda resposta e enviar ao parar de falar.
// Recebe as classes do cartão da página para ficar igual aos outros cartões dela.

import React, { useEffect, useState } from 'react';
import { Button, Seletor } from '@painel/ui';
import { AudioLines, Mic, Play, Square } from 'lucide-react';
import {
  definirEnviarAoParar,
  definirLerTudo,
  definirVelocidade,
  definirVoz,
  falaDisponivel,
  falar,
  pararDeFalar,
  vozesEmPortugues,
} from '../../lib/voz';
import { modoDoDitado, type ModoDoDitado } from '../../lib/use-ditado';
import { tocarSom } from '../../lib/sons';
import { useFalando, usePreferenciasDeVoz } from './Voz';

// Contrato 10: calma, direta, curta.
const AMOSTRA = 'Bom dia. Duas execuções rodaram à noite; uma falhou no Colab. Começo por ela?';

/** As classes do módulo de estilo da página: cartao, titulo, nota, opcao, opcaoNome, linha, volume, barraValor. */
export type ClassesDoCartao = { readonly [classe: string]: string };

const NOME_DO_MODO: Record<ModoDoDitado, string> = {
  navegador: 'reconhecimento de fala do próprio navegador, com o texto aparecendo enquanto você fala',
  gravacao: 'gravação transcrita pelo painel (Gemini, camada gratuita) quando você para de falar',
};

export function CartaoDaVoz({ classes: k }: { classes: ClassesDoCartao }) {
  const voz = usePreferenciasDeVoz();
  const falandoId = useFalando();
  const [vozes, setVozes] = useState<SpeechSynthesisVoice[]>([]);
  const [podeFalar, setPodeFalar] = useState(false);
  const [modo, setModo] = useState<ModoDoDitado | null>(null);

  useEffect(() => {
    setModo(modoDoDitado());
    if (!falaDisponivel()) return;
    setPodeFalar(true);
    // as vozes chegam depois do carregamento no Chrome e no Edge
    const ler = () => setVozes(vozesEmPortugues());
    ler();
    window.speechSynthesis.addEventListener('voiceschanged', ler);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', ler);
  }, []);

  const escolhida = vozes.find((v) => v.voiceURI === voz.voz) ?? vozes[0];
  const tocandoAmostra = falandoId === 'amostra';

  return (
    <div className={k.cartao}>
      <h2 className={k.titulo}>A voz do Vega</h2>
      <p className={k.nota}>
        Fale com o Vega pelo microfone do Chat e do Vega flutuante, e ouça as respostas. A API do Claude não fala nem ouve: o
        ouvido e a voz são do navegador, sem custo. Fica guardado neste aparelho.
      </p>

      <div className={k.opcao}>
        <div>
          <p className={k.opcaoNome}>
            <Mic size={14} aria-hidden="true" /> Microfone
          </p>
          <p className={k.nota}>
            {modo ? `Neste navegador: ${NOME_DO_MODO[modo]}.` : 'Este navegador não deixa o painel usar o microfone. Use o Chrome, o Edge ou o Safari.'} Toque no
            microfone para falar e no quadrado para terminar, ou segure enquanto fala.
          </p>
        </div>
      </div>

      <div className={k.opcao}>
        <div>
          <p className={k.opcaoNome}>Enviar ao parar de falar</p>
          <p className={k.nota}>Ligado: o que você disse vai direto ao Vega. Desligado: fica no campo para você revisar.</p>
        </div>
        <Button size="sm" variant={voz.enviarAoParar ? 'primary' : 'secondary'} onClick={() => definirEnviarAoParar(!voz.enviarAoParar)} aria-pressed={voz.enviarAoParar}>
          {voz.enviarAoParar ? 'Envia sozinho' : 'Fica no campo'}
        </Button>
      </div>

      {podeFalar ? (
        <>
          <div className={k.opcao}>
            <div>
              <p className={k.opcaoNome}>
                <AudioLines size={14} aria-hidden="true" /> Ler as respostas em voz alta
              </p>
              <p className={k.nota}>Cada resposta que chega é lida. Também liga e desliga no botão Voz do Chat e do Vega flutuante.</p>
            </div>
            <Button size="sm" variant={voz.lerTudo ? 'primary' : 'secondary'} onClick={() => definirLerTudo(!voz.lerTudo)} aria-pressed={voz.lerTudo}>
              {voz.lerTudo ? 'Lendo' : 'Desligado'}
            </Button>
          </div>

          <div className={k.opcao}>
            <div style={{ flex: '1 1 260px', minWidth: 0 }}>
              <p className={k.opcaoNome}>Voz</p>
              {vozes.length > 0 ? (
                <Seletor
                  valor={escolhida?.voiceURI ?? ''}
                  opcoes={vozes.map((v) => ({
                    valor: v.voiceURI,
                    rotulo: v.name.replace(/^Microsoft /, '').replace(/ Online \(Natural\)/, ' (natural)'),
                    texto: v.name,
                    detalhe: `${v.lang}${v.localService ? '' : ' · na nuvem do navegador'}`,
                  }))}
                  aoMudar={(uri) => {
                    definirVoz(uri);
                    window.setTimeout(() => falar('amostra', AMOSTRA), 50);
                  }}
                  rotulo="Voz do Vega"
                  data-testid="seletor-da-voz"
                />
              ) : (
                <p className={k.nota}>Este aparelho não tem voz em português instalada; o navegador lê com a voz padrão.</p>
              )}
            </div>
            <Button
              size="sm"
              variant="secondary"
              icon={tocandoAmostra ? <Square size={12} fill="currentColor" /> : <Play size={14} />}
              onClick={() => (tocandoAmostra ? pararDeFalar() : falar('amostra', AMOSTRA))}
            >
              {tocandoAmostra ? 'Parar' : 'Ouvir amostra'}
            </Button>
          </div>

          <div className={k.linha}>
            <label className={k.volume}>
              <span>Velocidade</span>
              <input
                type="range"
                min={0.7}
                max={1.4}
                step={0.05}
                value={voz.velocidade}
                onChange={(e) => definirVelocidade(Number(e.target.value))}
                onPointerUp={() => tocarSom('selecao')}
                aria-label="Velocidade da voz do Vega"
              />
              <span className={k.barraValor}>{voz.velocidade.toFixed(2).replace('.', ',')}×</span>
            </label>
          </div>
        </>
      ) : (
        <p className={k.nota}>Este navegador não lê texto em voz alta.</p>
      )}
    </div>
  );
}
