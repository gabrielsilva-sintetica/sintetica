// Biblioteca dos modelos SINTETICA (proposta facilitada e contrato de serviços).
// Identidade: Doc "SINTETICA Solutions — Identidade Visual da Marca" (Drive) e contexto/historico/06_identidade_visual.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as d from "docx";
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Header, Footer, Table, TableRow, TableCell, WidthType,
  BorderStyle, ShadingType, AlignmentType, TabStopType, PageNumber, HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom, HorizontalPositionAlign, VerticalPositionAlign, TextWrappingType, LevelFormat,
  PageBreak, VerticalAlign, LevelSuffix, TableLayoutType,
} = d;

const A = path.join(path.dirname(fileURLToPath(import.meta.url)), "assets");
const img = (f) => fs.readFileSync(path.join(A, f));

// ---------------------------------------------------------------- paleta (80% neutros, 15% lavanda, 5% champagne)
const C = {
  preto: "0D0F12", grafite: "1A1D21", texto: "2A2E35", cinza: "6B7079", linha: "D9D6CF", off: "F3F1EC",
  lavanda: "B8B1E8", lavandaEsc: "60549C", lavandaClara: "F1EFFA", champagne: "A7833C", branco: "FFFFFF",
  campo: "E9E6F8", campoTxt: "4B4190",
};
const F = { titulo: "Montserrat Light", sec: "Montserrat SemiBold", rotulo: "Montserrat SemiBold", med: "Montserrat Medium", corpo: "Inter" };

// A4, margens em DXA (1 cm = 567)
const PAGE = { w: 11906, h: 16838, top: 1814, bottom: 1474, left: 1304, right: 1304, header: 624, footer: 567 };
const CW = PAGE.w - PAGE.left - PAGE.right; // 9298

// ---------------------------------------------------------------- texto com marcação mínima
// [[campo]] = campo a preencher (realce lavanda); **negrito**; ~~estimativa~~ = valor estimado (itálico champagne)
function runs(text, o = {}) {
  const out = [];
  const re = /(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|~~[^~]+~~)/g;
  let last = 0, m;
  const base = { font: o.font || F.corpo, size: o.size || 19, color: o.color || C.texto, bold: o.bold, italics: o.italics, characterSpacing: o.spacing, allCaps: o.caps };
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ ...base, text: text.slice(last, m.index) }));
    const t = m[0];
    if (t.startsWith("[[")) out.push(new TextRun({ ...base, text: "[" + t.slice(2, -2) + "]", color: C.campoTxt, shading: { type: ShadingType.CLEAR, color: "auto", fill: C.campo } }));
    else if (t.startsWith("**")) out.push(new TextRun({ ...base, text: t.slice(2, -2), bold: true, color: o.color || C.grafite }));
    else out.push(new TextRun({ ...base, text: t.slice(2, -2), italics: true, color: C.champagne }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ ...base, text: text.slice(last) }));
  return out;
}

const P = (text, o = {}) => new Paragraph({
  children: typeof text === "string" ? runs(text, o) : text,
  alignment: o.align, spacing: { before: o.before ?? 0, after: o.after ?? 90, line: o.line ?? 274 },
  indent: o.indent, keepNext: o.keepNext, keepLines: o.keepLines, numbering: o.numbering, style: o.style,
  border: o.border, tabStops: o.tabStops, pageBreakBefore: o.pageBreakBefore,
});

// rótulo pequeno em caixa alta e espaçado (eyebrow)
const rotulo = (text, o = {}) => P([new TextRun({ text, font: F.rotulo, size: o.size || 15, color: o.color || C.lavandaEsc, characterSpacing: 60, allCaps: true })],
  { after: o.after ?? 80, before: o.before ?? 0, keepNext: true, align: o.align });

const titulo = (text, o = {}) => P(runs(text, { font: F.titulo, size: o.size || 52, color: C.preto }), { after: o.after ?? 160, line: 264, keepNext: true });

// seções numeradas 01, 02… (proposta e anexos)
const secao = (text, ref = "secoes", instance = 0) => new Paragraph({
  children: [new TextRun({ text, font: F.sec, size: 22, color: C.preto, characterSpacing: 30, allCaps: true })],
  numbering: { reference: ref, level: 0, instance }, spacing: { before: 220, after: 110 }, keepNext: true, keepLines: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.linha, space: 6 } },
});
const sub = (text) => P(runs(text, { font: F.sec, size: 20, color: C.grafite }), { before: 160, after: 80, keepNext: true });
const bullet = (text, lvl = 0) => P(text, { numbering: { reference: "marcadores", level: lvl }, after: 60 });

// cláusulas do contrato
const clausula = (text) => new Paragraph({
  children: [new TextRun({ text, font: F.sec, size: 20, color: C.preto, characterSpacing: 20, allCaps: true })],
  numbering: { reference: "clausulas", level: 0 }, spacing: { before: 240, after: 100 }, keepNext: true, keepLines: true,
});
const item = (text) => P(text, { numbering: { reference: "clausulas", level: 1 }, after: 90, align: AlignmentType.JUSTIFIED });
const alinea = (text) => P(text, { numbering: { reference: "clausulas", level: 2 }, after: 60, align: AlignmentType.JUSTIFIED });

// ---------------------------------------------------------------- tabelas
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };
const cell = (children, w, o = {}) => new TableCell({
  children: Array.isArray(children) ? children : [children], width: { size: w, type: WidthType.DXA },
  shading: o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined,
  margins: { top: o.mt ?? 90, bottom: o.mb ?? 90, left: o.ml ?? 140, right: o.mr ?? 140 },
  borders: o.borders || { top: NB, left: NB, right: NB, bottom: { style: BorderStyle.SINGLE, size: 4, color: C.linha } },
  verticalAlign: o.valign || VerticalAlign.CENTER, columnSpan: o.span,
});
const table = (rows, widths, o = {}) => new Table({
  rows, width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
  borders: o.borders || noBorders, layout: TableLayoutType.FIXED,
});

// caixa de destaque (resumo): faixa lavanda à esquerda
function destaque(texts) {
  const ps = (Array.isArray(texts) ? texts : [texts]).map((t, i, arr) => P(t, { after: i === arr.length - 1 ? 0 : 80, size: 21 }));
  return table([new TableRow({ children: [cell(ps, CW, { fill: C.lavandaClara, ml: 280, mr: 240, mt: 170, mb: 170,
    borders: { left: { style: BorderStyle.SINGLE, size: 24, color: C.lavandaEsc }, top: NB, right: NB, bottom: NB } })] })], [CW]);
}

// faixa de metadados: rótulo pequeno + valor
function meta(pares) {
  const w = Math.floor(CW / pares.length); const ws = pares.map((_, i) => (i === pares.length - 1 ? CW - w * (pares.length - 1) : w));
  return table([new TableRow({ children: pares.map(([k, v], i) => cell([rotulo(k, { color: C.cinza, after: 40, size: 13 }), P(v, { after: 0, size: 19 })], ws[i],
    { ml: i === 0 ? 0 : 140, mt: 100, mb: 100, valign: VerticalAlign.TOP, borders: { top: { style: BorderStyle.SINGLE, size: 4, color: C.linha }, bottom: { style: BorderStyle.SINGLE, size: 4, color: C.linha }, left: NB, right: NB } })) })], ws);
}

// tabela de preço: [descrição, detalhe, valor]; total opcional
function precos(linhas, total, o = {}) {
  const ws = [2650, 4048, 2600];
  const head = new TableRow({ tableHeader: true, children: ["Item", "O que cobre", "Valor"].map((h, i) => cell(
    P([new TextRun({ text: h, font: F.rotulo, size: 14, color: C.branco, characterSpacing: 50, allCaps: true })], { after: 0, align: i === 2 ? AlignmentType.RIGHT : undefined }),
    ws[i], { fill: C.preto, borders: { top: NB, bottom: NB, left: NB, right: NB }, mt: 110, mb: 110 })) });
  const rows = linhas.map(([a, b, v]) => new TableRow({ cantSplit: true, children: [
    cell(P(a, { after: 0, font: F.med, size: 19, color: C.grafite }), ws[0]),
    cell(P(b, { after: 0, size: 18, color: C.cinza, line: 270 }), ws[1]),
    cell(P(v, { after: 0, align: AlignmentType.RIGHT, font: F.med, size: 19, color: C.grafite }), ws[2]),
  ] }));
  if (total) {
    const top = { style: BorderStyle.SINGLE, size: 12, color: C.champagne };
    rows.push(new TableRow({ cantSplit: true, children: [
      cell(P(total[0], { after: 0, font: F.sec, size: 19, color: C.preto }), ws[0] + ws[1], { span: 2, borders: { top, bottom: NB, left: NB, right: NB }, mt: 140 }),
      cell(P(total[1], { after: 0, align: AlignmentType.RIGHT, font: F.sec, size: 22, color: C.champagne }), ws[2], { borders: { top, bottom: NB, left: NB, right: NB }, mt: 140 }),
    ] }));
  }
  return table([head, ...rows], ws);
}

// quadro de condições / quadro-resumo: rótulo à esquerda em off-white
function quadro(pares, wl = 2600) {
  const ws = [wl, CW - wl];
  return table(pares.map(([k, v]) => new TableRow({ cantSplit: true, children: [
    cell(P([new TextRun({ text: k, font: F.rotulo, size: 14, color: C.grafite, characterSpacing: 40, allCaps: true })], { after: 0 }), ws[0], { fill: C.off, valign: VerticalAlign.TOP, mt: 110, mb: 110,
      borders: { top: NB, left: NB, right: NB, bottom: { style: BorderStyle.SINGLE, size: 4, color: C.branco } } }),
    cell((Array.isArray(v) ? v : [v]).map((t, i, arr) => P(t, { after: i === arr.length - 1 ? 0 : 60, size: 19, line: 276 })), ws[1], { valign: VerticalAlign.TOP, mt: 110, mb: 110 }),
  ] })), ws);
}

// quadro de condições em duas colunas de pares (mais compacto, para a proposta)
function quadro2(pares) {
  const wl = 1560, wv = Math.floor((CW - 2 * wl) / 2); const ws = [wl, wv, wl, CW - 2 * wl - wv];
  const rot = (k) => cell(P([new TextRun({ text: k, font: F.rotulo, size: 13, color: C.grafite, characterSpacing: 25, allCaps: true })], { after: 0 }), wl,
    { fill: C.off, valign: VerticalAlign.TOP, mt: 100, mb: 100, ml: 120, mr: 80, borders: { top: NB, left: NB, right: NB, bottom: { style: BorderStyle.SINGLE, size: 4, color: C.branco } } });
  const val = (v, w) => cell(P(v, { after: 0, size: 18, line: 264 }), w, { valign: VerticalAlign.TOP, mt: 100, mb: 100, ml: 120, mr: 160 });
  const rows = [];
  for (let i = 0; i < pares.length; i += 2) {
    const b = pares[i + 1] || ["", ""];
    rows.push(new TableRow({ cantSplit: true, children: [rot(pares[i][0]), val(pares[i][1], ws[1]), rot(b[0]), val(b[1], ws[3])] }));
  }
  return table(rows, ws);
}

// tabela simples de cronograma
function cronograma(linhas, cab = ["Etapa", "Quando", "O que entregamos"]) {
  const ws = [2600, 1900, CW - 4500];
  const head = new TableRow({ tableHeader: true, children: cab.map((h, i) => cell(P([new TextRun({ text: h, font: F.rotulo, size: 14, color: C.lavandaEsc, characterSpacing: 50, allCaps: true })], { after: 0 }), ws[i],
    { borders: { bottom: { style: BorderStyle.SINGLE, size: 8, color: C.lavanda }, top: NB, left: NB, right: NB } })) });
  return table([head, ...linhas.map((l) => new TableRow({ cantSplit: true, children: l.map((t, i) => cell(P(t, { after: 0, size: 19, line: 276, font: i === 0 ? F.med : undefined, color: i === 0 ? C.grafite : undefined }), ws[i], { valign: VerticalAlign.TOP })) }))], ws);
}

// duas listas lado a lado (ex.: fora do escopo × o que precisamos)
function duasListas(a, b) {
  const ws = [Math.floor((CW - 400) / 2), 400, CW - 400 - Math.floor((CW - 400) / 2)];
  const col = ([t, itens]) => [P(runs(t, { font: F.sec, size: 19, color: C.grafite }), { after: 60, keepNext: true }), ...itens.map((x) => P(x, { numbering: { reference: "marcadores", level: 0 }, after: 50, size: 18, line: 264, keepNext: true }))];
  return table([new TableRow({ children: [cell(col(a), ws[0], { borders: noBorders, ml: 0, valign: VerticalAlign.TOP, mt: 0 }), cell(P(""), ws[1], { borders: noBorders }),
    cell(col(b), ws[2], { borders: noBorders, mr: 0, valign: VerticalAlign.TOP, mt: 0 })] })], ws);
}

// bloco de assinaturas em duas colunas
function assinaturas(pares, o = {}) {
  const w = Math.floor((CW - 600) / 2); const ws = [w, 600, CW - 600 - w];
  const bloco = ([nome, linha2, linha3]) => [
    P("", { after: o.espaco ?? 560 }),
    new Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 6, color: C.grafite, space: 6 } }, spacing: { after: 40 },
      children: runs(nome, { font: F.sec, size: 17, color: C.preto, spacing: 30, caps: true }) }),
    ...(linha2 ? [P(linha2, { after: 20, size: 17, color: C.cinza })] : []),
    ...(linha3 ? [P(linha3, { after: 0, size: 17, color: C.cinza })] : []),
  ];
  const rows = [];
  for (let i = 0; i < pares.length; i += 2) {
    rows.push(new TableRow({ cantSplit: true, children: [cell(bloco(pares[i]), ws[0], { borders: noBorders, ml: 0, valign: VerticalAlign.BOTTOM }), cell(P(""), ws[1], { borders: noBorders }),
      cell(pares[i + 1] ? bloco(pares[i + 1]) : [P("")], ws[2], { borders: noBorders, mr: 0, valign: VerticalAlign.BOTTOM })] }));
  }
  return table(rows, ws);
}

// ---------------------------------------------------------------- cabeçalho, rodapé e marca d'água
function cabecalho(rotuloDireita) {
  const wm = new ImageRun({ type: "png", data: img("watermark_monograma.png"), transformation: { width: 470, height: 470 },
    altText: { title: "marca d'água", description: "Símbolo de quatro traços da SINTETICA", name: "marca-dagua" },
    floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, align: HorizontalPositionAlign.CENTER },
      verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, align: VerticalPositionAlign.CENTER },
      behindDocument: true, allowOverlap: true, lockAnchor: true, wrap: { type: TextWrappingType.NONE } } });
  const logo = new ImageRun({ type: "png", data: img("wordmark_preto.png"), transformation: { width: 128, height: 9 },
    altText: { title: "SINTETICA", description: "Logo SINTETICA", name: "logo" } });
  const linha = { style: BorderStyle.SINGLE, size: 4, color: C.linha };
  const ws = [2400, CW - 2400];
  return new Header({ children: [
    new Paragraph({ children: [wm], spacing: { after: 0, line: 240 } }),
    table([new TableRow({ children: [
      cell(new Paragraph({ children: [logo], spacing: { after: 0 } }), ws[0], { ml: 0, mt: 0, mb: 110, valign: VerticalAlign.BOTTOM, borders: { top: NB, left: NB, right: NB, bottom: linha } }),
      cell(new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 0 }, children: [new TextRun({ text: rotuloDireita, font: F.rotulo, size: 13, color: C.cinza, characterSpacing: 50, allCaps: true })] }), ws[1],
        { mr: 0, mt: 0, mb: 110, valign: VerticalAlign.BOTTOM, borders: { top: NB, left: NB, right: NB, bottom: linha } }),
    ] })], ws),
  ] });
}
function rodape(o = {}) {
  const t = (s, x = {}) => new TextRun({ text: s, font: F.med, size: 13, color: C.cinza, characterSpacing: 30, ...x });
  const linha = { style: BorderStyle.SINGLE, size: 4, color: C.linha };
  const ws = [CW - 1200, 1200];
  return new Footer({ children: [table([new TableRow({ children: [
    cell(new Paragraph({ spacing: { after: 0 }, children: [t("SINTETICA SOLUTIONS", { font: F.rotulo, color: C.grafite }), t("   ·   CNPJ 25.551.205/0001-72"),
      ...(o.rubrica ? [t("   ·   Rubricas  ______  ______")] : [t("   ·   sinteticasolutions.com.br")])] }), ws[0], { ml: 0, mt: 110, mb: 0, borders: { top: linha, left: NB, right: NB, bottom: NB } }),
    cell(new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 0 }, children: [new TextRun({ children: [PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES], font: F.rotulo, size: 13, color: C.lavandaEsc, characterSpacing: 30 })] }), ws[1],
      { mr: 0, mt: 110, mb: 0, borders: { top: linha, left: NB, right: NB, bottom: NB } }),
  ] })], ws)] });
}

// ---------------------------------------------------------------- numeração e estilos
const numbering = {
  config: [
    { reference: "secoes", levels: [{ level: 0, format: LevelFormat.DECIMAL_ZERO, text: "%1", alignment: AlignmentType.LEFT, suffix: LevelSuffix.TAB,
      style: { run: { font: F.sec, size: 22, color: C.lavandaEsc }, paragraph: { indent: { left: 680, hanging: 680 }, tabStops: [{ type: TabStopType.LEFT, position: 680 }] } } }] },
    { reference: "marcadores", levels: [
      { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { run: { color: C.lavandaEsc, font: F.corpo }, paragraph: { indent: { left: 397, hanging: 227 } } } },
      { level: 1, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { run: { color: C.cinza, font: F.corpo }, paragraph: { indent: { left: 794, hanging: 227 } } } }] },
    { reference: "clausulas", levels: [
      { level: 0, format: LevelFormat.DECIMAL, text: "CLÁUSULA %1 —", alignment: AlignmentType.LEFT, suffix: LevelSuffix.SPACE,
        style: { run: { font: F.sec, size: 20, color: C.lavandaEsc, allCaps: true, characterSpacing: 20 }, paragraph: { indent: { left: 0, hanging: 0 } } } },
      { level: 1, format: LevelFormat.DECIMAL, text: "%1.%2.", alignment: AlignmentType.LEFT, suffix: LevelSuffix.TAB,
        style: { run: { font: F.med, size: 19, color: C.lavandaEsc }, paragraph: { indent: { left: 680, hanging: 680 }, tabStops: [{ type: TabStopType.LEFT, position: 680 }] } } },
      { level: 2, format: LevelFormat.LOWER_LETTER, text: "%3)", alignment: AlignmentType.LEFT, suffix: LevelSuffix.TAB,
        style: { run: { font: F.med, size: 19, color: C.cinza }, paragraph: { indent: { left: 1077, hanging: 397 }, tabStops: [{ type: TabStopType.LEFT, position: 1077 }] } } }] },
  ],
};
const styles = {
  default: { document: { run: { font: F.corpo, size: 19, color: C.texto }, paragraph: { spacing: { line: 274, after: 90 } } } },
};

function documento(sections, titleMeta) {
  return new Document({
    creator: "SINTETICA SOLUTIONS", title: titleMeta.title, subject: titleMeta.subject, description: titleMeta.description,
    styles, numbering, features: { updateFields: false }, sections,
  });
}
const pageProps = (o = {}) => ({ page: { size: { width: PAGE.w, height: PAGE.h }, margin: { top: o.top ?? PAGE.top, bottom: PAGE.bottom, left: PAGE.left, right: PAGE.right, header: PAGE.header, footer: PAGE.footer } } });

// capa (contrato): fundo off-white de página inteira com logo e monograma; textos editáveis por cima
function capa(c) {
  const fundo = new ImageRun({ type: "png", data: img("capa_fundo.png"), transformation: { width: 794, height: 1123 },
    altText: { title: "Capa SINTETICA", description: "Fundo da capa com logo e símbolo", name: "capa" },
    floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 }, verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
      behindDocument: true, allowOverlap: true, wrap: { type: TextWrappingType.NONE } } });
  return [
    new Paragraph({ children: [fundo], spacing: { after: 0 } }),
    P("", { after: 0, before: 6200 }),
    rotulo(c.rotulo, { size: 17, after: 200 }),
    P(runs(c.titulo, { font: F.titulo, size: 60, color: C.preto }), { after: 220, line: 250 }),
    P(c.subtitulo, { size: 22, color: C.cinza, after: 900, line: 320 }),
    table([new TableRow({ children: c.campos.map(([k, v], i, arr) => cell([rotulo(k, { color: C.cinza, size: 13, after: 50 }), P(v, { after: 0, size: 20, font: F.med, color: C.grafite })],
      Math.floor(CW / arr.length), { ml: i === 0 ? 0 : 140, borders: { top: { style: BorderStyle.SINGLE, size: 4, color: C.lavanda }, bottom: NB, left: NB, right: NB }, mt: 120 })) })],
      c.campos.map(() => Math.floor(CW / c.campos.length))),
  ];
}

async function salvar(doc, out) { fs.writeFileSync(out, await Packer.toBuffer(doc)); return out; }
const paraBuffer = (doc) => Packer.toBuffer(doc);

export { d, C, F, CW, PAGE, runs, P, rotulo, duasListas, quadro2, titulo, secao, sub, bullet, clausula, item, alinea, cell, table, destaque, meta, precos, quadro,
  cronograma, assinaturas, cabecalho, rodape, documento, pageProps, capa, salvar, PageBreak, Paragraph, TextRun, AlignmentType , paraBuffer };
