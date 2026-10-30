// Primeira aparição de cada página (pedido do Gabriel, 2026-10-30): o Vega vem da logo da Sintetica, mas não é ela.
// Na primeira aparição de cada página, toda marca do Vega abre como o monograma da Sintetica e se transforma no rosto
// do Vega (máscara e corte); depois fica no rosto. Aqui só se sabe se a marca que monta agora faz parte dessa abertura
// e se avisa quem já está na tela (cabeçalho, botão flutuante) quando a página troca, para a transformação tocar de novo.

/** Marcas que montam até este tempo depois da primeira da página entram na mesma abertura. */
export const JANELA_DA_ABERTURA_MS = 1500;

let pagina: { caminho: string; desde: number } | null = null;
const ouvintes = new Set<() => void>();
let relogio: ReturnType<typeof setInterval> | null = null;

const caminhoAgora = (): string => (typeof location === 'undefined' ? '' : location.pathname);
const agora = (): number => (typeof performance === 'undefined' ? 0 : performance.now());

/** A marca que monta agora abre como Sintetica e vira o Vega? (sem janela: no servidor, sempre abre) */
export function primeiraAparicao(): boolean {
  if (typeof window === 'undefined') return true;
  const caminho = caminhoAgora();
  if (!pagina || pagina.caminho !== caminho) pagina = { caminho, desde: agora() };
  return agora() - pagina.desde < JANELA_DA_ABERTURA_MS;
}

/** Avisa quando a página troca (navegação do Next sem remontar o cabeçalho). */
export function aoTrocarDePagina(ouvinte: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  ouvintes.add(ouvinte);
  relogio ??= setInterval(() => {
    const caminho = caminhoAgora();
    if (pagina && caminho === pagina.caminho) return;
    pagina = { caminho, desde: agora() };
    ouvintes.forEach((o) => o());
  }, 300);
  return () => {
    ouvintes.delete(ouvinte);
    if (!ouvintes.size && relogio) {
      clearInterval(relogio);
      relogio = null;
    }
  };
}
