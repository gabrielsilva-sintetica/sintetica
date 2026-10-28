// Aviso entre telas: quando a validade de uma chave muda na tela de Conexões, a faixa global e o cartão da home
// buscam de novo. Fica no navegador (um módulo só por aba).

const ouvintes = new Set<() => void>();

export function avisarMudancaDeChaves(): void {
  ouvintes.forEach((o) => o());
}

export function aoMudarChaves(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}
