// Chave única do modo de demonstração. Dado de exemplo só aparece quando isto devolve true.
// Ligado por NEXT_PUBLIC_PAINEL_DEMO=1 (build) ou, fora de produção, por ?demo=1 na URL.
export function emDemonstracao(): boolean {
  if (process.env.NEXT_PUBLIC_PAINEL_DEMO === '1') return true;
  if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'production') {
    try {
      return new URLSearchParams(window.location.search).get('demo') === '1';
    } catch {
      return false;
    }
  }
  return false;
}
