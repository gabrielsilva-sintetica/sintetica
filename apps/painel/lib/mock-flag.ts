// Marca de "o BFF respondeu com dado de demonstração" (cabeçalho X-Painel-Mock: 1).
// A faixa de demonstração do layout também acende por causa disto, para o operador nunca ler dado falso como real.

let marcado = false;
const ouvintes = new Set<() => void>();

export function markMock(): void {
  if (marcado) return;
  marcado = true;
  ouvintes.forEach((l) => l());
}

export function mockMarcado(): boolean {
  return marcado;
}

export function subscribeMock(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function resetMockFlag(): void {
  marcado = false;
  ouvintes.forEach((l) => l());
}
