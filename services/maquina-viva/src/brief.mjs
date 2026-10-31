// O brief de cada corpo, no método PromptLens: a fábrica (scripts/pecas/fabrica.py) já fixa composição, luz,
// tratamento, registro e o que evitar por família; daqui sai o que muda de corpo para corpo: o SUJEITO, tirado do dado
// real do projeto (nome, resumo, seção, caminhos do repositório). Duas vias: por código (sempre, sem modelo) e pela fila
// da VPS (Distilla, tipo plano, assinatura), que reescreve o sujeito com o mesmo dado; sem resposta, vale o de código.

/** Metáfora visual por palavra do dado real (seção ou projeto): a estação "parece" com o que a seção faz. */
const METAFORAS = [
  [/admin|gest[aã]o|painel|dashboard|backoffice/, 'a control district: a tight cluster of tall glass towers around a central plaza, with lit control rooms and radar masts'],
  [/parceir|parceria|afiliad|indica/, 'a trade hub city: many roads and bridges radiating from a central market plaza, with small partner buildings lined along each road'],
  [/webapp|\bapp\b|aplicativo|mobile|android|ios/, 'a bustling transit quarter: ring roads, many small stations and plazas where visitors come and go'],
  [/site|landing|\blps?\b|vitrine|institucional/, 'a showcase boulevard: a long avenue of bright pavilions and a large luminous gateway facing the planet'],
  [/\bportal\b/, 'a gate complex: a great ring gate with a bright threshold and pavilions around it, where outside ships enter the planet'],
  [/backend|\bapi\b|servidor|banco|dados|supabase/, 'an industrial power complex: dense reactor halls, thick conduits and cooling towers running into the ground'],
  [/nfc|pulseira|check-?in|catraca|acesso/, 'a gatehouse district: rows of arched scanning gates with sensor eyes along a single entrance road'],
  [/marketing|social|selling|criativ|tr[aá]fego|an[uú]ncio/, 'a broadcast campus: a field of dish antennas and signal masts around low studio buildings'],
  [/whatsapp|zombee|chat|mensag|atendimento/, 'a relay quarter: twin dishes and a ring of message pods flowing between low switchboard buildings'],
  [/ingresso|ticket|evento|festa|parque/, 'a festive pavilion park: a carousel ring with colored light canopies and arriving guest paths'],
  [/cust[oó]dia|cofre|moeda|ouro|financ/, 'a vault compound: armored blocks with heavy blast doors and gold-lit inner courtyards'],
  [/propost|contrato|crm|venda|comercial/, 'a trade port: cargo docks with stacked containers and a bright negotiation hall'],
];
const METAFORA_PADRAO = 'a compact living compound: clustered buildings, roads and a central lit core, still under construction';

const limpar = (t, max) => String(t || '').replace(/\s+/g, ' ').replace(/\[CONFIRMAR\][^.]*\.?/gi, '').trim().slice(0, max);

export function metaforaDe(d) {
  const texto = `${d.tipoSecao || ''} ${d.secao || ''} ${d.nome || ''} ${d.descricao || ''} ${(d.caminhos || []).join(' ')}`.toLowerCase();
  return (METAFORAS.find(([re]) => re.test(texto)) || [null, METAFORA_PADRAO])[1];
}

/** Sujeito por código: o que é, de quem é e a metáfora pelo que a seção faz. Inglês, linha única (o GPT gera melhor). */
export function sujeitoPorCodigo(d) {
  const quem = d.tipo === 'secao'
    ? `the living structure of the "${limpar(d.nome, 60)}" section of the ${limpar(d.projetoNome, 60)} project, built on the planet ground (seen from above, edges fading into the surrounding terrain)`
    : d.tipo === 'planeta' ? `the planet of the ${limpar(d.projetoNome, 60)} project` : `the station of the ${limpar(d.projetoNome, 60)} project`;
  const oQue = limpar(d.leitura || d.descricao || d.projetoResumo, d.leitura ? 420 : 220);
  const forma = d.tipo === 'planeta'
    ? 'a whole planet whose continents and lights draw the shape of what the company does'
    : metaforaDe(d);
  return `${quem}${oQue ? ` (${oQue})` : ''}, shaped as ${forma}.`;
}

/** Prompt do pedido à fila (Distilla, tipo plano): devolve só a linha SUBJECT, no método PromptLens. */
export function promptDoBrief(d, sujeitoBase) {
  return [
    'Você é a Distilla escrevendo o bloco SUJEITO de um brief PromptLens (8 blocos, do geral ao particular; os outros 7 blocos já são fixos na fábrica de peças, família `' + d.familia + '`).',
    'Corpo da galáxia do painel: ' + d.corpo + ' (' + d.tipo + ').',
    'Dado real do projeto, tirado do banco e do repositório:',
    JSON.stringify({ projeto: d.projetoNome, resumo: d.projetoResumo, secao: d.secao, nome: d.nome, descricao: d.descricao, caminhos: d.caminhos, leitura_do_repositorio: d.leitura || null }, null, 1),
    'Sujeito de partida (por código): ' + sujeitoBase,
    'Reescreva o sujeito em inglês, uma linha só, até 450 caracteres: o que é a estação/planeta e uma metáfora visual concreta do que esse projeto/seção faz de verdade (pelo dado acima), reconhecível de longe e com detalhe que recompensa aproximar. Sem texto escrito, sem logo, sem nome próprio na imagem, sem cores (a família já fixa a paleta).',
    'Responda só com a linha, começando por `SUBJECT:`.',
  ].join('\n');
}

/** Extrai a linha do sujeito da resposta da fila; nada aproveitável → null. */
export function sujeitoDaResposta(texto) {
  const t = String(texto || '');
  const m = t.match(/SUBJECT:\s*(.+)/i);
  const linha = (m ? m[1] : t.split('\n').map((s) => s.trim()).filter(Boolean).at(-1) || '').replace(/^[`"']+|[`"']+$/g, '').trim();
  return linha.length >= 40 ? linha.slice(0, 600) : null;
}
