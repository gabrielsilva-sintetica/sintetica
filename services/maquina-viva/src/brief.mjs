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

/** O farol da Sintetica em toda obra (método da fábrica, 31/10): marca que a construção é nossa, sem letras. */
export const FAROL = 'Somewhere in the structure stands one small beacon of the builder, Sintetica: a slim violet triangular light pylon (#c084fc), no letters.';
export const comFarol = (s) => (/Sintetica/.test(s) ? s : `${String(s).replace(/\s+$/, '')} ${FAROL}`);

const ESCALA = {
  regiao: 'region: the largest, central part of the planet world',
  cidade: 'city: a dense district with many buildings',
  complexo: 'complex: a compact group of buildings',
  obra: 'construction site: levelled ground, foundations, switched-off cranes, a few lights, no finished building yet',
};

/**
 * Sujeito por código, do dado real (nunca de um modelo por tipo): quem é, o que faz de verdade (leitura do repositório pelo
 * Cloud Cursor, depois a descrição, o porquê e o resumo do projeto) e o farol da Sintetica. A metáfora por tipo só entra
 * quando não há dado nenhum.
 */
export function sujeitoPorCodigo(d) {
  const quem = d.tipo === 'secao'
    ? `the "${limpar(d.nome, 60)}" section of the ${limpar(d.projetoNome, 60)} project, built on the planet ground (seen from above, edges fading into the surrounding terrain)`
    : d.tipo === 'planeta' ? `the planet of the ${limpar(d.projetoNome, 60)} project` : `the station of the ${limpar(d.projetoNome, 60)} project`;
  const dado = limpar([d.leitura, d.descricao, d.porque, d.projetoResumo].filter(Boolean).join(' '), d.leitura ? 520 : 360);
  const forma = d.tipo === 'planeta' ? 'a whole planet whose continents and lights draw the shape of what the company does' : dado ? 'every building shows one real thing it does' : metaforaDe(d);
  const escala = d.tipo === 'secao' ? `${ESCALA[d.escala] || ESCALA.complexo}: ` : '';
  return comFarol(`${escala}${quem}${dado ? ` (real data: ${dado})` : ''}, ${forma}.`);
}

/** Prompt do pedido à fila (Distilla, tipo plano): devolve só a linha SUBJECT, no método PromptLens. */
export function promptDoBrief(d, sujeitoBase) {
  return [
    'Você é a Distilla escrevendo o bloco SUJEITO de um brief PromptLens (8 blocos, do geral ao particular; os outros 7 blocos já são fixos na fábrica de peças, família `' + d.familia + '`).',
    'Corpo da galáxia do painel: ' + d.corpo + ' (' + d.tipo + ').',
    'Dado real do projeto, tirado do banco e do repositório:',
    JSON.stringify({ projeto: d.projetoNome, resumo: d.projetoResumo, secao: d.secao, nome: d.nome, descricao: d.descricao, caminhos: d.caminhos, leitura_do_repositorio: d.leitura || null, porque: d.porque || null, escala: d.escala || null, contexto_da_empresa: d.contexto || null }, null, 1),
    'Sujeito de partida (por código): ' + sujeitoBase,
    'A cidade tem sempre dois lugares livres, que a galáxia usa para desenhar as naves (a família já pede isso à imagem): uma clareira circular de pouso em baixo à direita e um portão aceso do lado esquerdo. Não ponha prédio nem nave nesses dois lugares; todo o resto da cidade é seu.',
    'Reescreva o sujeito em inglês, uma linha só, até 600 caracteres, a partir do DADO REAL (nunca de um modelo por tipo): construções concretas que mostram o que o produto faz para o cliente, o setor da empresa e os números reais do contexto (visitantes, associados, tipos de parceiro, meios de pagamento, pulseira NFC...), reconhecíveis de longe e com detalhe que recompensa aproximar. Escala pedida: ' + (d.escala || 'complexo') + '. Termine com o farol da Sintetica: "' + FAROL + '" Sem texto escrito, sem logo, sem nome próprio na imagem, sem cores (a família já fixa a paleta).',
    'Responda só com a linha, começando por `SUBJECT:`.',
  ].join('\n');
}

/** Extrai a linha do sujeito da resposta da fila; nada aproveitável → null. */
export function sujeitoDaResposta(texto) {
  const t = String(texto || '');
  const m = t.match(/SUBJECT:\s*(.+)/i);
  const linha = (m ? m[1] : t.split('\n').map((s) => s.trim()).filter(Boolean).at(-1) || '').replace(/^[`"']+|[`"']+$/g, '').trim();
  return linha.length >= 40 ? linha.slice(0, 900) : null;
}
