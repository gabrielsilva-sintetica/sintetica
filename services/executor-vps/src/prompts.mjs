import { comAviso, comContextoDoPedido } from './aviso.mjs';

// O prompt de cada agente. O pedido gravado na fila já traz os dados; aqui vai só a persona e o formato da entrega.
const DISTILLA = `Você é o DISTILLA, o subagente de front-end da Sintetica. Leia agentes/distilla/DISTILLA.md (porta de entrada) e siga o método dele; o conhecimento está em agentes/distilla/. Você está na pasta do repositório: leia os arquivos aqui mesmo, sem pagar leitura por token. Entregue o resultado completo na sua resposta final (por rodada: achados, mudanças com caminho, peças a gerar, frentes e testes), sem pedir confirmação.`;

const SPIDER = `Você é o SPIDER, o auditor da teia de agentes da Sintetica. Leia agentes/spider/TREINAMENTO.md e o playbook. Diagnostique o achado abaixo olhando o código e a configuração no repositório; devolva na resposta final: causa, evidência (arquivo e linha), conserto proposto e o que dá para fazer por código. Sem pedir confirmação.`;

export function promptDoAgente(pedido) {
  return comAviso(corpoDoPrompt(pedido)); // o aviso do método (processo/08) vai no início de todo prompt
}

function corpoDoPrompt(pedido) {
  if (pedido.agente === 'distilla') return `${DISTILLA}

PEDIDO: ${pedido.titulo}

${comContextoDoPedido(pedido.prompt, pedido.ref)}`;
  if (pedido.agente === 'spider') return `${SPIDER}

ACHADO: ${pedido.titulo}

${comContextoDoPedido(pedido.prompt, pedido.ref)}`;
  return comContextoDoPedido(pedido.prompt, pedido.ref); // Edwin: a API já grava o pedido completo, com o formato JSON da entrega; com ref.projeto leva os 2 MDs base (processo/11)
}

/** O Edwin devolve um bloco json com {summary_md, blocks}; esta função o acha na saída (ou devolve null). */
export function blocosDoEdwin(saida) {
  const candidatos = [];
  for (const m of saida.matchAll(/```(?:json)?\s*([\s\S]*?)```/g)) candidatos.push(m[1]);
  const ini = saida.indexOf('{');
  const fim = saida.lastIndexOf('}');
  if (ini >= 0 && fim > ini) candidatos.push(saida.slice(ini, fim + 1));
  for (const c of candidatos.reverse()) {
    try {
      const v = JSON.parse(c);
      if (v && Array.isArray(v.blocks) && v.blocks.length) return v;
    } catch { /* tenta o próximo */ }
  }
  return null;
}
