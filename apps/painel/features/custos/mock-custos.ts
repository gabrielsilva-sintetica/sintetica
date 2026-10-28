// Dados de exemplo no formato bruto de GET /usage?group=... Só entram na tela com a chave de demonstração ligada.

function dia(deslocamento: number): string {
  const d = new Date(Date.now() - deslocamento * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}

const diarios = [
  { custo: 4.1, entrada: 380000, saida: 41000, cache: 612000 },
  { custo: 6.8, entrada: 520000, saida: 66000, cache: 980000 },
  { custo: 3.2, entrada: 290000, saida: 30000, cache: 400000 },
  { custo: 8.9, entrada: 710000, saida: 90000, cache: 1250000 },
  { custo: 5.4, entrada: 450000, saida: 52000, cache: 790000 },
  { custo: 7.3, entrada: 600000, saida: 74000, cache: 1100000 },
  { custo: 4.8, entrada: 410000, saida: 47000, cache: 700000 },
];

const porDia = diarios.map((d, i) => ({
  key: dia(diarios.length - 1 - i),
  cost_usd: d.custo,
  input_tokens: d.entrada,
  output_tokens: d.saida,
  cache_write_tokens: Math.round(d.entrada * 0.1),
  cache_read_tokens: d.cache,
  calls: 20 + i * 3,
}));

function somar(itens: typeof porDia) {
  return itens.reduce(
    (a, g) => ({
      cost_usd: a.cost_usd + g.cost_usd,
      input_tokens: a.input_tokens + g.input_tokens,
      output_tokens: a.output_tokens + g.output_tokens,
      cache_write_tokens: a.cache_write_tokens + g.cache_write_tokens,
      cache_read_tokens: a.cache_read_tokens + g.cache_read_tokens,
      calls: a.calls + g.calls,
    }),
    { cost_usd: 0, input_tokens: 0, output_tokens: 0, cache_write_tokens: 0, cache_read_tokens: 0, calls: 0 },
  );
}

const total = somar(porDia);

export const MOCK_USO_POR_DIA = { group: 'day', total, groups: porDia };
export const MOCK_USO_POR_CAMADA = {
  group: 'layer',
  total,
  groups: [
    { key: 'scout', cost_usd: total.cost_usd * 0.12, input_tokens: 900000, output_tokens: 90000, cache_write_tokens: 50000, cache_read_tokens: 1500000, calls: 148 },
    { key: 'worker', cost_usd: total.cost_usd * 0.69, input_tokens: 2400000, output_tokens: 300000, cache_write_tokens: 250000, cache_read_tokens: 4200000, calls: 92 },
    { key: 'manager', cost_usd: total.cost_usd * 0.19, input_tokens: 500000, output_tokens: 60000, cache_write_tokens: 60000, cache_read_tokens: 600000, calls: 14 },
  ],
};
export const MOCK_USO_POR_MODELO = {
  group: 'model',
  total,
  groups: [
    { key: 'modelo-exemplo-pequeno', cost_usd: total.cost_usd * 0.12, input_tokens: 900000, output_tokens: 90000, cache_write_tokens: 50000, cache_read_tokens: 1500000, calls: 148 },
    { key: 'modelo-exemplo-medio', cost_usd: total.cost_usd * 0.69, input_tokens: 2400000, output_tokens: 300000, cache_write_tokens: 250000, cache_read_tokens: 4200000, calls: 92 },
    { key: 'modelo-exemplo-grande', cost_usd: total.cost_usd * 0.19, input_tokens: 500000, output_tokens: 60000, cache_write_tokens: 60000, cache_read_tokens: 600000, calls: 14 },
  ],
};
