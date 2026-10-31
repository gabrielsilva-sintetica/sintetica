// Voz do Vega (pedido do Gabriel, 2026-10-29): falar com ele pelo microfone e ouvir as respostas.
// A API do Claude não recebe nem gera áudio; então o ouvido é o reconhecimento de fala do navegador (Chrome/Edge)
// ou, onde ele não existe (Safari, iPhone, Firefox), a gravação transcrita pela rota /api/voz/transcrever (Gemini,
// camada gratuita). A boca é o speechSynthesis do navegador, numa voz pt-BR escolhida na página do Vega.
// Tudo de graça e guardado neste aparelho (localStorage, com try/catch).

const CHAVE_LER_TUDO = 'sintetica:voz:ler-tudo';
const CHAVE_DA_VOZ = 'sintetica:voz:voz';
const CHAVE_ENVIAR_AO_PARAR = 'sintetica:voz:enviar-ao-parar';
const CHAVE_DA_VELOCIDADE = 'sintetica:voz:velocidade';
export const EVENTO_VOZ_MUDOU = 'sintetica:voz-mudou';

// ---------------------------------------------------------------- preferências

function ler(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: string): void {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // armazenamento bloqueado: vale só nesta tela
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVENTO_VOZ_MUDOU));
}

export interface PreferenciasDeVoz {
  /** Lê cada resposta do Vega em voz alta assim que ela termina de chegar. */
  lerTudo: boolean;
  /** Ao parar de falar no microfone, a mensagem já vai para o Vega. */
  enviarAoParar: boolean;
  /** voiceURI da voz escolhida; vazio = a melhor pt-BR que o aparelho tiver. */
  voz: string;
  /** 0,7 a 1,4 (padrão 1). */
  velocidade: number;
}

export function lerPreferenciasDeVoz(): PreferenciasDeVoz {
  const v = Number(ler(CHAVE_DA_VELOCIDADE));
  return {
    lerTudo: ler(CHAVE_LER_TUDO) === 'on',
    enviarAoParar: ler(CHAVE_ENVIAR_AO_PARAR) !== 'off',
    voz: ler(CHAVE_DA_VOZ) ?? '',
    velocidade: Number.isFinite(v) && v >= 0.7 && v <= 1.4 ? v : 1,
  };
}

export function definirLerTudo(ligado: boolean): void {
  gravar(CHAVE_LER_TUDO, ligado ? 'on' : 'off');
  if (!ligado) pararDeFalar();
}

export function definirEnviarAoParar(ligado: boolean): void {
  gravar(CHAVE_ENVIAR_AO_PARAR, ligado ? 'on' : 'off');
}

export function definirVoz(voiceURI: string): void {
  gravar(CHAVE_DA_VOZ, voiceURI);
}

export function definirVelocidade(v: number): void {
  gravar(CHAVE_DA_VELOCIDADE, String(Math.max(0.7, Math.min(1.4, v))));
}

// ---------------------------------------------------------------- vozes

export function falaDisponivel(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

/** Ordem de preferência para o Vega (calmo, masculino, natural): as vozes neurais do Edge, depois as do Google. */
const PREFERIDAS = [/antonio.*natural/i, /(donato|fabio|humberto|julio|nicolau|valerio).*natural/i, /natural/i, /google/i, /daniel/i];

/** Vozes em português, pt-BR primeiro e as melhores no topo (exportado para teste). */
export function ordenarVozes<V extends { name: string; lang: string; voiceURI: string }>(vozes: readonly V[]): V[] {
  const pt = vozes.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('pt'));
  const nota = (v: V) => {
    const br = v.lang.toLowerCase().replace('_', '-') === 'pt-br' ? 0 : 100;
    const i = PREFERIDAS.findIndex((r) => r.test(v.name));
    return br + (i === -1 ? PREFERIDAS.length : i);
  };
  return [...pt].sort((a, b) => nota(a) - nota(b) || a.name.localeCompare(b.name));
}

export function vozesEmPortugues(): SpeechSynthesisVoice[] {
  if (!falaDisponivel()) return [];
  return ordenarVozes(window.speechSynthesis.getVoices());
}

function vozEscolhida(): SpeechSynthesisVoice | null {
  const vozes = vozesEmPortugues();
  const uri = lerPreferenciasDeVoz().voz;
  return vozes.find((v) => v.voiceURI === uri) ?? vozes[0] ?? null;
}

// ---------------------------------------------------------------- texto para fala

/** Tira a marcação do markdown e o que não se lê em voz alta (exportado para teste). */
export function textoParaFala(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' Trecho de código na tela. ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, 'link na tela')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\|?\s*:?-{3,}.*$/gm, '')
    .replace(/\|/g, ', ')
    .replace(/(\*\*|__|\*|_|~~)(\S[\s\S]*?\S|\S)\1/g, '$2')
    .replace(/[*_#>~]/g, '')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .replace(/\s+([,.;:?])/g, '$1')
    .replace(/([.?!])\s*\.(\s|$)/g, '$1$2')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Corta em frases de até ~220 caracteres: o Chrome interrompe falas longas no meio (exportado para teste). */
export function trechosDaFala(texto: string, limite = 220): string[] {
  const frases = texto.match(/[^.!?;]+[.!?;]*\s*/g) ?? [texto];
  const trechos: string[] = [];
  let atual = '';
  for (const f of frases) {
    if ((atual + f).length > limite && atual) {
      trechos.push(atual.trim());
      atual = '';
    }
    if (f.length > limite) {
      for (const parte of f.match(new RegExp(`.{1,${limite}}(\\s|$)`, 'g')) ?? [f]) trechos.push(parte.trim());
    } else {
      atual += f;
    }
  }
  if (atual.trim()) trechos.push(atual.trim());
  return trechos.filter(Boolean);
}

// ---------------------------------------------------------------- a boca (uma fala por vez no painel inteiro)

type Ouvinte = (falandoId: string | null) => void;
let falandoId: string | null = null;
let geracao = 0;
const ouvintes = new Set<Ouvinte>();

function avisar(id: string | null): void {
  falandoId = id;
  ouvintes.forEach((o) => o(id));
}

export function idFalando(): string | null {
  return falandoId;
}

export function aoMudarFala(ouvinte: Ouvinte): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export function pararDeFalar(): void {
  geracao += 1;
  try {
    if (falaDisponivel()) window.speechSynthesis.cancel();
  } catch {
    // nada falando
  }
  if (falandoId !== null) avisar(null);
}

/** Lê o texto (markdown) com a voz do Vega. `id` marca quem está falando (o botão daquela resposta vira "parar"). */
export function falar(id: string, markdown: string): boolean {
  if (!falaDisponivel()) return false;
  const texto = textoParaFala(markdown);
  pararDeFalar();
  if (!texto) return false;
  const minha = ++geracao;
  const voz = vozEscolhida();
  const { velocidade } = lerPreferenciasDeVoz();
  const trechos = trechosDaFala(texto);
  avisar(id);
  trechos.forEach((t, i) => {
    const fala = new SpeechSynthesisUtterance(t);
    if (voz) fala.voice = voz;
    fala.lang = voz?.lang ?? 'pt-BR';
    fala.rate = velocidade;
    fala.pitch = 0.95; // contrato 10: calmo e direto
    if (i === trechos.length - 1) {
      fala.onend = () => {
        if (minha === geracao) avisar(null);
      };
    }
    fala.onerror = () => {
      if (minha === geracao) avisar(null);
    };
    window.speechSynthesis.speak(fala);
  });
  return true;
}
