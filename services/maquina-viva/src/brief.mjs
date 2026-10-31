// O brief de cada corpo, no método PromptLens: a fábrica (scripts/pecas/fabrica.py) já fixa composição, luz,
// tratamento, registro e o que evitar por família; daqui sai o que muda de corpo para corpo: o SUJEITO, tirado do dado
// real do projeto (nome, resumo, seção, caminhos do repositório). Duas vias: por código (sempre, sem modelo) e pela fila
// da VPS (Distilla, tipo plano, assinatura), que reescreve o sujeito com o mesmo dado; sem resposta, vale o de código.

/** Metáfora visual por palavra do dado real (seção ou projeto): a estação "parece" com o que a seção faz. */
const METAFORAS = [
  [/admin|gest[aã]o|painel|dashboard|backoffice/, 'a command deck: a tall control tower ring with many lit consoles and radar arrays watching over the planet'],
  [/parceir|parceria|afiliad|indica/, 'a docking hub with many radial arms, each arm holding a small partner ship, light bridges linking them to the core'],
  [/webapp|\bapp\b|aplicativo|mobile|android|ios/, 'a hangar ring with dozens of small docking ports and shuttles coming and going, like an app serving many visitors'],
  [/site|landing|\blps?\b|vitrine|institucional/, 'a glass showcase beacon: a slim spire with a large luminous panel facing the planet like a billboard'],
  [/\bportal\b/, 'a portal station: a great ring gate with a bright event horizon and docking arms around it, where outside ships enter the world of the planet'],
  [/backend|\bapi\b|servidor|banco|dados|supabase/, 'a reactor core station: a dense power core with thick data conduits and cooling fins running into the planet'],
  [/nfc|pulseira|check-?in|catraca|acesso/, 'a ring of scanning gates: arches of light that ships pass through one at a time, each gate with a sensor eye'],
  [/marketing|social|selling|criativ|tr[aá]fego|an[uú]ncio/, 'a broadcast array: a field of dish antennas and signal masts sending beams of light to the planet'],
  [/whatsapp|zombee|chat|mensag|atendimento/, 'a relay station: twin dishes and a ring of message pods flowing in and out like a switchboard'],
  [/ingresso|ticket|evento|festa|parque/, 'a festive orbital pavilion: a carousel-like ring with colored light canopies and arriving guest shuttles'],
  [/cust[oó]dia|cofre|moeda|ouro|financ/, 'a vault station: an armored cylinder with heavy blast doors and gold-lit inner chambers'],
  [/propost|contrato|crm|venda|comercial/, 'a trade post: cargo docks with stacked containers and a bright negotiation hall on top'],
];
const METAFORA_PADRAO = 'a modular research station: stacked modules, solar wings and a central lit core';

const limpar = (t, max) => String(t || '').replace(/\s+/g, ' ').replace(/\[CONFIRMAR\][^.]*\.?/gi, '').trim().slice(0, max);

export function metaforaDe(d) {
  const texto = `${d.tipoSecao || ''} ${d.secao || ''} ${d.nome || ''} ${d.descricao || ''} ${(d.caminhos || []).join(' ')}`.toLowerCase();
  return (METAFORAS.find(([re]) => re.test(texto)) || [null, METAFORA_PADRAO])[1];
}

/** Sujeito por código: o que é, de quem é e a metáfora pelo que a seção faz. Inglês, linha única (o GPT gera melhor). */
export function sujeitoPorCodigo(d) {
  const quem = d.tipo === 'secao'
    ? `the orbital station of the "${limpar(d.nome, 60)}" section of the ${limpar(d.projetoNome, 60)} project`
    : d.tipo === 'planeta' ? `the planet of the ${limpar(d.projetoNome, 60)} project` : `the station of the ${limpar(d.projetoNome, 60)} project`;
  const oQue = limpar(d.descricao || d.projetoResumo, 220);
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
    JSON.stringify({ projeto: d.projetoNome, resumo: d.projetoResumo, secao: d.secao, nome: d.nome, descricao: d.descricao, caminhos: d.caminhos }, null, 1),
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
