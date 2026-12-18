#!/usr/bin/env node
// revisar-copy.mjs — revisão automática de copy em PT-BR (sem dependências; Node 18+).
// Lê .md, .txt, .html ou .json (mensagens) e acusa o que os conceitos 49–61 pedem para cortar ou conferir.
// Uso: node 03_conhecimento/copy/ferramentas/revisar-copy.mjs <arquivo> [--json] [--estrito]
//   --json     saída em JSON (para agentes)
//   --estrito  sai com código 1 se houver qualquer alerta (para CI)
// Limiares e origem: ver 03_conhecimento/copy/ferramentas/README.md. Heurística: confira cada alerta, não corrija às cegas.
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';

const args = process.argv.slice(2);
const arquivo = args.find((a) => !a.startsWith('--'));
if (!arquivo) {
  console.error('uso: node 03_conhecimento/copy/ferramentas/revisar-copy.mjs <arquivo> [--json] [--estrito]');
  process.exit(2);
}
const JSON_OUT = args.includes('--json');
const ESTRITO = args.includes('--estrito');

const LIMITE = {
  mediaPalavrasFrase: 20, // conceito 54
  fraseLonga: 35, // conceito 54
  primeiraFrase: 14, // conceito 49 (lead de e-mail/bloco)
  assunto: 40, // conceito 49/60 (assunto de e-mail)
  paragrafo: 60, // ~4 linhas no celular (conceito 54)
  fleschMin: 50, // [INFERÊNCIA] público geral
};

// Listas (minúsculas; casam palavra inteira). Origem entre parênteses.
const LISTAS = {
  enchimento: ['muito', 'muita', 'muitos', 'muitas', 'realmente', 'simplesmente', 'facilmente', 'rapidamente',
    'basicamente', 'literalmente', 'extremamente', 'super', 'de forma a', 'é importante ressaltar', 'vale ressaltar',
    'espero que esteja bem', 'espero que este e-mail'], // doc 24 Y01; T4D passos 4 e 6
  adjetivoVazio: ['rápido', 'rápida', 'fácil', 'fáceis', 'melhor', 'melhores', 'completo', 'completa', 'incrível',
    'revolucionário', 'revolucionária', 'inovador', 'inovadora', 'exclusivo', 'exclusiva', 'único', 'única',
    'poderoso', 'poderosa', 'perfeito', 'perfeita'], // conceito 50 (troque por número, comparação ou cena)
  culpa: ['inválido', 'inválida', 'incorreto', 'incorreta', 'ilegal', 'erro do usuário', 'você errou',
    'você digitou errado'], // doc 24 Y08
  interjeicao: ['ops', 'opa', 'oops', 'eba', 'uau', 'putz'], // doc 24 Y01
  pressao: ['só hoje', 'últimas vagas', 'últimas unidades', 'corra', 'imperdível', 'não perca', 'custaria',
    'vagas limitadas', 'por tempo limitado', 'oferta relâmpago'], // 01/gatilhos-com-honestidade; LC p8, p53
  rotuloGenerico: ['ok', 'enviar', 'continuar', 'clique aqui', 'saiba mais', 'clique', 'aqui', 'submit', 'próximo',
    'sim', 'não'], // conceito 51 (só em rótulos de botão/link)
};

const bruto = readFileSync(arquivo, 'utf8');
const tipo = extname(arquivo).toLowerCase();

// ---------- extrair texto e rótulos ----------
let texto = bruto;
const rotulos = [];
if (tipo === '.html' || tipo === '.htm' || tipo === '.tsx' || tipo === '.jsx') {
  for (const m of bruto.matchAll(/<(button|a)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    rotulos.push(m[2].replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '').trim());
  }
  texto = bruto.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(p|h[1-6]|li|div|section|br|tr)>/gi, '\n\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
} else if (tipo === '.json') {
  const valores = [];
  const visitar = (v) => {
    if (typeof v === 'string') valores.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(visitar);
  };
  visitar(JSON.parse(bruto));
  texto = valores.join('\n\n');
} else {
  // Markdown/texto: rótulos entre colchetes "[Rótulo]" viram botões; tira código e marcação.
  for (const m of bruto.matchAll(/\[([^\]\n]{1,40})\](?!\()/g)) rotulos.push(m[1].trim());
  texto = bruto.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#+\s*/gm, '').replace(/[*_>|]/g, ' ');
}

// Assunto de e-mail: linha "Assunto:" / "Subject:".
const assuntoM = texto.match(/^\s*(assunto|subject)\s*:\s*(.+)$/im);
const assunto = assuntoM ? assuntoM[2].trim() : null;
if (assuntoM) texto = texto.replace(assuntoM[0], '');

const paragrafos = texto.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim()).filter((p) => /\p{L}/u.test(p));
const frases = paragrafos.flatMap((p) => p.split(/(?<=[.!?…])\s+(?=[\p{Lu}"“(\d])/u)).map((f) => f.trim()).filter(Boolean);
const palavrasDe = (s) => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || [];
const todasPalavras = palavrasDe(texto);

// ---------- medidas ----------
const nPal = frases.map((f) => palavrasDe(f).length);
const media = nPal.length ? nPal.reduce((a, b) => a + b, 0) / nPal.length : 0;
const silabas = (p) => {
  const g = p.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/(qu|gu)(?=[ei])/g, 'q').match(/[aeiouy]+/g);
  if (!g) return 1;
  // ditongos/tritongos contam 1 sílaba; hiatos comuns (ia, ea, oa, ua no fim) contam 2 — aproximação.
  let n = g.length;
  for (const v of g) if (v.length >= 2 && /(ea|oa|ia$|ua$|ee|oo)/.test(v)) n += 1;
  return Math.max(1, n);
};
const totalSil = todasPalavras.reduce((s, p) => s + silabas(p), 0);
// Flesch adaptado ao português (Martins et al., 1996): 248,835 − 1,015·(palavras/frase) − 84,6·(sílabas/palavra).
const flesch = todasPalavras.length && frases.length
  ? 248.835 - 1.015 * (todasPalavras.length / frases.length) - 84.6 * (totalSil / todasPalavras.length)
  : null;

const achar = (lista) => {
  const baixo = ` ${texto.toLowerCase().replace(/\s+/g, ' ')} `;
  const res = [];
  for (const termo of lista) {
    const re = new RegExp(`(?<![\\p{L}])${termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'gu');
    const n = (baixo.match(re) || []).length;
    if (n) res.push(`${termo} (${n}×)`);
  }
  return res;
};

const alertas = [];
const alerta = (conceito, msg) => alertas.push({ conceito, msg });

if (assunto && assunto.length > LIMITE.assunto) alerta('49/60', `assunto com ${assunto.length} caracteres (limite ${LIMITE.assunto}): "${assunto}"`);
if (frases[0] && nPal[0] > LIMITE.primeiraFrase) alerta('49', `primeira frase com ${nPal[0]} palavras (limite ${LIMITE.primeiraFrase}): "${frases[0].slice(0, 90)}…"`);
if (media > LIMITE.mediaPalavrasFrase) alerta('54', `média de ${media.toFixed(1)} palavras por frase (limite ${LIMITE.mediaPalavrasFrase})`);
frases.forEach((f, i) => { if (nPal[i] > LIMITE.fraseLonga) alerta('54', `frase com ${nPal[i]} palavras: "${f.slice(0, 90)}…"`); });
paragrafos.forEach((p) => { const n = palavrasDe(p).length; if (n > LIMITE.paragrafo) alerta('54', `parágrafo com ${n} palavras (limite ${LIMITE.paragrafo}): "${p.slice(0, 70)}…"`); });
if (flesch !== null && flesch < LIMITE.fleschMin && todasPalavras.length >= 30) alerta('54', `legibilidade estimada ${flesch.toFixed(0)} (Flesch PT; mínimo sugerido ${LIMITE.fleschMin} para público geral)`);

const enc = achar(LISTAS.enchimento); if (enc.length) alerta('54', `enchimento/intensificador: ${enc.join(', ')}`);
const adj = achar(LISTAS.adjetivoVazio); if (adj.length) alerta('50', `adjetivo de valor sem número? confira: ${adj.join(', ')}`);
const cul = achar(LISTAS.culpa); if (cul.length) alerta('52', `palavra de culpa: ${cul.join(', ')}`);
const inter = achar(LISTAS.interjeicao); if (inter.length) alerta('52', `interjeição: ${inter.join(', ')}`);
const pre = achar(LISTAS.pressao); if (pre.length) alerta('57/58', `pressão ou condicional — só com fato verificável: ${pre.join(', ')}`);
const excl = (texto.match(/!/g) || []).length; if (excl > 1) alerta('51/52', `${excl} pontos de exclamação`);
const genericos = rotulos.filter((r) => LISTAS.rotuloGenerico.includes(r.toLowerCase().replace(/[.!…→›»]+$/, '').trim()));
if (genericos.length) alerta('51/56', `rótulo genérico de botão/link: ${[...new Set(genericos)].join(', ')}`);

const resumo = {
  arquivo, palavras: todasPalavras.length, frases: frases.length, mediaPalavrasFrase: +media.toFixed(1),
  primeiraFrasePalavras: nPal[0] ?? 0, assunto, assuntoCaracteres: assunto ? assunto.length : null,
  fleschPT: flesch === null ? null : +flesch.toFixed(1), rotulos: rotulos.length, alertas,
};

if (JSON_OUT) console.log(JSON.stringify(resumo, null, 2));
else {
  console.log(`# revisar-copy: ${arquivo}`);
  console.log(`palavras ${resumo.palavras} · frases ${resumo.frases} · média ${resumo.mediaPalavrasFrase} palavras/frase · 1ª frase ${resumo.primeiraFrasePalavras} · Flesch PT ${resumo.fleschPT ?? '—'}${assunto ? ` · assunto ${assunto.length} car.` : ''} · rótulos ${rotulos.length}`);
  if (!alertas.length) console.log('sem alertas');
  for (const a of alertas) console.log(`- [conceito ${a.conceito}] ${a.msg}`);
}
process.exit(ESTRITO && alertas.length ? 1 : 0);
