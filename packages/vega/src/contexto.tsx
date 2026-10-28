'use client';

// VegaProvider: o Vega vivo da tela. Junta a máquina de estados, as reações aos eventos, a camada garra,
// a máscara, o orçamento de piada, o som (sob demanda) e os comandos secretos (sob demanda).

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  ROLLING_DEPOIS_DE_MS,
  criarMaquina,
  limpar as limparSinal,
  proximaRevisaoEmMs,
  resolver,
  sinalizar as sinalizarSinal,
  type Maquina,
} from './maquina';
import { criarOrcamentoDePiada, falaDeSegredo, type ContextoDaFala } from './piadas';
import {
  PREFERENCIAS_PADRAO,
  VEGA_BRINCADEIRA_PADRAO,
  lerPreferencias,
  salvarPreferencias,
  type PreferenciasDoVega,
} from './preferencias';
import { reacaoDoEvento, type Reacao } from './reacoes';
import { useMovimentoReduzido } from './movimento';
import { rotuloDoVega } from './VegaGlyph';
import { VegaCenaOnda, VegaGolpe } from './sobreposicoes';
import { VegaEstilos } from './estilos';
import type { SomDoVega } from './som';
import type { EventoVivo, Ferramenta, Momento, Segredo, VegaEstado, VegaModo } from './tipos';

export interface FalaDoVega {
  texto: string;
  id: number;
}

export interface ValorDoVega {
  estado: VegaEstado;
  modo: VegaModo;
  ferramenta: Ferramenta | null;
  fala: FalaDoVega | null;
  mascarado: boolean;
  brincadeira: boolean;
  som: boolean;
  sequencia: number;
  garraCaida: boolean;
  pendencias: number;
  reduzido: boolean;
  reagir(evento: EventoVivo): Reacao;
  sinalizar(estado: VegaEstado, duracaoMs?: number | null): void;
  limpar(estado: VegaEstado): void;
  definirPendencias(quantas: number): void;
  golpe(): void;
  pegarGarra(): void;
  definirMascara(ligada: boolean): void;
  definirSom(ligado: boolean): void;
  comemorarOnda(id: string, titulo: string): boolean;
  dispararSegredo(segredo: Segredo): void;
  falar(momento: Momento, contexto?: ContextoDaFala): string | null;
}

const NADA = () => {};
const VALOR_SEM_PROVEDOR: ValorDoVega = {
  estado: 'repouso',
  modo: 'monograma',
  ferramenta: null,
  fala: null,
  mascarado: false,
  brincadeira: VEGA_BRINCADEIRA_PADRAO,
  som: false,
  sequencia: 0,
  garraCaida: false,
  pendencias: 0,
  reduzido: false,
  reagir: (evento) => reacaoDoEvento(evento),
  sinalizar: NADA,
  limpar: NADA,
  definirPendencias: NADA,
  golpe: NADA,
  pegarGarra: NADA,
  definirMascara: NADA,
  definirSom: NADA,
  comemorarOnda: () => false,
  dispararSegredo: NADA,
  falar: () => null,
};

const ContextoDoVega = createContext<ValorDoVega>(VALOR_SEM_PROVEDOR);

export function useVega(): ValorDoVega {
  return useContext(ContextoDoVega);
}

const CHAVE_DO_NASCIMENTO = 'painel.vega.nasceu';
const DURACAO_DA_FALA_MS = 6000;

export function VegaProvider({ children, nascer = true }: { children: ReactNode; nascer?: boolean }) {
  const reduzido = useMovimentoReduzido();
  const maquinaRef = useRef<Maquina>(criarMaquina(0, false));
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const orcamentoRef = useRef(criarOrcamentoDePiada());
  const [visivel, setVisivel] = useState<VegaEstado>('repouso');
  const [rolling, setRolling] = useState(false);
  const [preferencias, setPreferencias] = useState<PreferenciasDoVega>(PREFERENCIAS_PADRAO);
  const preferenciasRef = useRef(preferencias);
  const [ferramenta, setFerramenta] = useState<Ferramenta | null>(null);
  const [fala, setFala] = useState<FalaDoVega | null>(null);
  const [sequencia, setSequencia] = useState(0);
  const [garraCaida, setGarraCaida] = useState(false);
  const [momentoGarra, setMomentoGarra] = useState(false);
  const [pendencias, setPendencias] = useState(0);
  const pendenciasRef = useRef(0);
  const [golpes, setGolpes] = useState(0);
  const [golpeVisivel, setGolpeVisivel] = useState(false);
  const [cena, setCena] = useState<{ titulo: string; fala: string | null } | null>(null);
  const [anuncio, setAnuncio] = useState('');
  const [montado, setMontado] = useState(false);
  const relogios = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const depois = (nome: string, ms: number, acao: () => void) => {
    clearTimeout(relogios.current[nome]);
    relogios.current[nome] = setTimeout(acao, ms);
  };

  const revisar = () => {
    const agora = Date.now();
    const m = resolver(maquinaRef.current, agora);
    maquinaRef.current = m;
    setVisivel(m.visivel);
    let proxima = proximaRevisaoEmMs(m, agora);
    if (m.visivel === 'roteando') {
      const falta = m.visivelDesde + ROLLING_DEPOIS_DE_MS - agora;
      setRolling(falta <= 0);
      if (falta > 0) proxima = proxima === null ? falta : Math.min(proxima, falta);
    } else {
      setRolling(false);
    }
    clearTimeout(timerRef.current);
    if (proxima !== null) timerRef.current = setTimeout(() => revisarRef.current(), proxima + 5);
  };
  const revisarRef = useRef(revisar);
  revisarRef.current = revisar;

  const salvar = (novas: PreferenciasDoVega) => {
    preferenciasRef.current = novas;
    setPreferencias(novas);
    salvarPreferencias(novas);
  };

  const brincando = () => VEGA_BRINCADEIRA_PADRAO && !preferenciasRef.current.mascara;

  const mostrarFala = (texto: string | null) => {
    if (!texto) return;
    setFala((anterior) => ({ texto, id: (anterior?.id ?? 0) + 1 }));
    depois('fala', DURACAO_DA_FALA_MS, () => setFala(null));
  };

  const tocarSom = (som: SomDoVega) => {
    if (!preferenciasRef.current.som || preferenciasRef.current.mascara) return;
    void import('./som').then((modulo) => {
      modulo.tocar(som);
      if (som === 'garra') modulo.vibrarGolpe();
    });
  };

  const abrirMomentoGarra = (ms: number) => {
    setMomentoGarra(true);
    depois('garra', ms, () => setMomentoGarra(false));
  };

  const dispararGolpe = () => {
    setGolpes((n) => n + 1);
    setGolpeVisivel(true);
    depois('golpe', 900, () => setGolpeVisivel(false));
    abrirMomentoGarra(1200);
  };

  const mudar = (transformar: (m: Maquina, agora: number) => Maquina) => {
    maquinaRef.current = transformar(maquinaRef.current, Date.now());
    revisar();
  };

  const reagir = (evento: EventoVivo): Reacao => {
    const r = reacaoDoEvento(evento);
    if (r.efeito === 'mascara') salvar({ ...preferenciasRef.current, mascara: true });
    const brinca = brincando();
    mudar((m, agora) => {
      let novo = m;
      if (r.estado === 'repouso') novo = limparSinal(limparSinal(novo, 'pensando'), 'roteando');
      else if (r.estado === 'erro') novo = sinalizarSinal(novo, 'erro', agora, r.recuperavel ? null : 30000);
      else if (r.estado) novo = sinalizarSinal(novo, r.estado, agora);
      if (r.estado === 'concluido') novo = limparSinal(limparSinal(limparSinal(novo, 'pensando'), 'roteando'), 'erro');
      if (r.estado && r.estado !== 'erro' && r.estado !== 'esperando_voce' && pendenciasRef.current === 0) {
        novo = limparSinal(novo, 'esperando_voce');
      }
      if (r.efeito === 'garra_volta') novo = limparSinal(novo, 'erro');
      return novo;
    });
    if (r.ferramenta) setFerramenta(r.ferramenta);
    if (r.estado === 'concluido' || r.efeito === 'garra_volta') setGarraCaida(false);
    if (r.efeito === 'golpe') {
      if (brinca) dispararGolpe();
      tocarSom(brinca ? 'garra' : 'estrela');
    }
    if (r.efeito === 'garra_caiu') {
      if (brinca) setGarraCaida(true);
      tocarSom('queda');
    }
    if (r.momento) mostrarFala(orcamentoRef.current.falar(r.momento, { severidade: evento.severity, mascarado: !brinca }));
    else orcamentoRef.current.registrarMensagemSemPiada();
    if (r.conta === 'conclusao') setSequencia((n) => n + 1);
    if (r.conta === 'erro') setSequencia(0);
    if (r.estado === 'erro' || r.estado === 'esperando_voce' || r.efeito === 'golpe') {
      const modo: VegaModo = brinca && r.efeito === 'garra_caiu' ? 'garra' : 'monograma';
      setAnuncio(`${rotuloDoVega(modo, r.estado ?? 'concluido')}. ${evento.summary ?? ''}`.trim());
    }
    return r;
  };

  const pegarGarra = () => {
    setGarraCaida(false);
    mudar((m, agora) => sinalizarSinal(limparSinal(m, 'erro'), 'pensando', agora, 4000));
    mostrarFala(orcamentoRef.current.falar('garra_volta', { mascarado: !brincando() }));
  };

  const dispararSegredo = (segredo: Segredo) => {
    if (preferenciasRef.current.mascara) return;
    abrirMomentoGarra(1400);
    tocarSom('garra');
    if (segredo === 'rolling') {
      mudar((m, agora) => sinalizarSinal(m, 'roteando', agora, 1400));
      mostrarFala(falaDeSegredo('rolling', false));
      return;
    }
    void import('./segredos').then((modulo) => {
      const alvo = modulo.itemMaisUrgente();
      if (alvo) modulo.voarAte(alvo, reduzido);
      mostrarFala(alvo ? falaDeSegredo('barcelona', false) : 'Nada urgente na tela.');
    });
  };
  const dispararSegredoRef = useRef(dispararSegredo);
  dispararSegredoRef.current = dispararSegredo;

  useEffect(() => {
    setMontado(true);
    const lidas = lerPreferencias();
    preferenciasRef.current = lidas;
    setPreferencias(lidas);
    let jaNasceu = false;
    try {
      jaNasceu = window.sessionStorage.getItem(CHAVE_DO_NASCIMENTO) === '1';
      window.sessionStorage.setItem(CHAVE_DO_NASCIMENTO, '1');
    } catch {
      // sem sessionStorage: nasce a cada carga
    }
    maquinaRef.current = criarMaquina(Date.now(), nascer && !jaNasceu);
    revisarRef.current();
    let vivo = true;
    let desligar: (() => void) | undefined;
    const espera = setTimeout(() => {
      void import('./segredos').then((modulo) => {
        if (vivo) desligar = modulo.ligarComandosSecretos((s) => dispararSegredoRef.current(s));
      });
    }, 1200);
    const relogiosAtuais = relogios.current;
    return () => {
      vivo = false;
      clearTimeout(espera);
      clearTimeout(timerRef.current);
      Object.values(relogiosAtuais).forEach(clearTimeout);
      desligar?.();
    };
  }, [nascer]);

  const mascarado = preferencias.mascara;
  const brincadeira = VEGA_BRINCADEIRA_PADRAO && !mascarado;
  const modo: VegaModo = brincadeira && (garraCaida || momentoGarra || rolling) ? 'garra' : 'monograma';
  const estado: VegaEstado = mascarado && visivel === 'repouso' ? 'mascarado' : visivel;

  const valor = useMemo<ValorDoVega>(
    () => ({
      estado,
      modo,
      ferramenta,
      fala,
      mascarado,
      brincadeira,
      som: preferencias.som,
      sequencia,
      garraCaida,
      pendencias,
      reduzido,
      reagir,
      sinalizar: (alvo, duracaoMs) => mudar((m, agora) => sinalizarSinal(m, alvo, agora, duracaoMs)),
      limpar: (alvo) => mudar((m) => limparSinal(m, alvo)),
      definirPendencias: (quantas) => {
        pendenciasRef.current = quantas;
        setPendencias(quantas);
        mudar((m, agora) => (quantas > 0 ? sinalizarSinal(m, 'esperando_voce', agora, null) : limparSinal(m, 'esperando_voce')));
      },
      golpe: () => {
        mudar((m, agora) => sinalizarSinal(m, 'concluido', agora));
        if (brincando()) dispararGolpe();
        tocarSom(brincando() ? 'garra' : 'estrela');
      },
      pegarGarra,
      definirMascara: (ligada) => salvar({ ...preferenciasRef.current, mascara: ligada }),
      definirSom: (ligado) => salvar({ ...preferenciasRef.current, som: ligado }),
      comemorarOnda: (id, titulo) => {
        const atuais = preferenciasRef.current;
        if (!brincando() || atuais.ondas.includes(id)) return false;
        salvar({ ...atuais, ondas: [...atuais.ondas, id] });
        setCena({ titulo, fala: orcamentoRef.current.falar('onda') });
        dispararGolpe();
        tocarSom('garra');
        depois('cena', 3200, () => setCena(null));
        return true;
      },
      dispararSegredo,
      falar: (momento, contexto) => orcamentoRef.current.falar(momento, { mascarado: !brincando(), ...contexto }),
    }),
    // as ações leem refs; o valor muda quando o que a tela mostra muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [estado, modo, ferramenta, fala, mascarado, brincadeira, preferencias.som, sequencia, garraCaida, pendencias, reduzido],
  );

  return (
    <ContextoDoVega.Provider value={valor}>
      <VegaEstilos />
      {children}
      <div className="vega-ao-vivo" role="status" aria-live="polite">
        {anuncio}
      </div>
      {montado
        ? createPortal(
            <>
              {golpeVisivel ? <VegaGolpe key={golpes} reduzido={reduzido} /> : null}
              {cena ? <VegaCenaOnda titulo={cena.titulo} fala={cena.fala} /> : null}
            </>,
            document.body,
          )
        : null}
    </ContextoDoVega.Provider>
  );
}
