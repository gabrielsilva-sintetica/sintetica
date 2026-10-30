// Embute as fontes da marca no .docx (ECMA-376 17.8.1): cada TTF (subconjunto latino, em ./fontes) vai ofuscado com a
// chave do GUID para word/fonts/fontN.odttf, ligado no fontTable, e o settings liga `embedTrueTypeFonts`. Assim o
// Word e o LibreOffice mostram Montserrat e Inter mesmo sem as fontes instaladas. Licença: SIL OFL 1.1 (./fontes).
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "fontes");
/** nome no Word -> {slot: arquivo} */
export const FONTES = {
  Inter: { Regular: "Inter-Regular.ttf", Bold: "Inter-Bold.ttf", Italic: "Inter-Italic.ttf" },
  "Montserrat Light": { Regular: "Montserrat-Light.ttf" },
  "Montserrat Medium": { Regular: "Montserrat-Medium.ttf" },
  "Montserrat SemiBold": { Regular: "Montserrat-SemiBold.ttf" },
};

/** XOR dos 32 primeiros bytes com a chave: os 16 bytes do GUID em ordem inversa. */
export function ofuscar(fonte, guid) {
  const h = guid.replace(/[{}-]/g, "");
  const chave = [];
  for (let i = 30; i >= 0; i -= 2) chave.push(parseInt(h.slice(i, i + 2), 16));
  const b = Uint8Array.from(fonte);
  for (let i = 0; i < 32; i++) b[i] ^= chave[i % 16];
  return b;
}

export function embutirFontes(docx) {
  const arquivos = unzipSync(new Uint8Array(docx));
  let ft = strFromU8(arquivos["word/fontTable.xml"]).trim();
  if (!ft.slice(0, 600).includes("xmlns:r=")) {
    ft = ft.replace("<w:fonts ", '<w:fonts xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ');
  }
  if (ft.endsWith("/>") && !ft.includes("</w:fonts>")) ft = ft.slice(0, -2) + "></w:fonts>";
  const rels = [];
  let n = 0;
  for (const [nome, slots] of Object.entries(FONTES)) {
    let emb = "";
    for (const slot of ["Regular", "Bold", "Italic", "BoldItalic"]) {
      if (!slots[slot]) continue;
      n += 1;
      const guid = `{${randomUUID().toUpperCase()}}`;
      arquivos[`word/fonts/font${n}.odttf`] = ofuscar(fs.readFileSync(path.join(DIR, slots[slot])), guid);
      rels.push(`<Relationship Id="rIdF${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font${n}.odttf"/>`);
      emb += `<w:embed${slot} r:id="rIdF${n}" w:fontKey="${guid}"/>`;
    }
    const bloco = `<w:font w:name="${nome}"><w:charset w:val="00"/><w:family w:val="swiss"/><w:pitch w:val="variable"/>${emb}</w:font>`;
    // os nomes das fontes não têm caractere especial de expressão regular
    const re = new RegExp(`<w:font w:name="${nome}"\\s*(/>|>[\\s\\S]*?</w:font>)`);
    ft = re.test(ft) ? ft.replace(re, bloco) : ft.replace("</w:fonts>", `${bloco}</w:fonts>`);
  }
  arquivos["word/fontTable.xml"] = strToU8(ft);
  arquivos["word/_rels/fontTable.xml.rels"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join("")}</Relationships>`,
  );
  let ct = strFromU8(arquivos["[Content_Types].xml"]);
  if (!ct.includes('Extension="odttf"')) {
    ct = ct.replace(/(<Types[^>]*>)/, '$1<Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/>');
  }
  let st = strFromU8(arquivos["word/settings.xml"]);
  if (!st.includes("embedTrueTypeFonts")) {
    st = st.includes("<w:displayBackgroundShape/>")
      ? st.replace("<w:displayBackgroundShape/>", "<w:displayBackgroundShape/><w:embedTrueTypeFonts/><w:saveSubsetFonts/>")
      : st.replace(/(<w:settings[^>]*>)/, "$1<w:embedTrueTypeFonts/><w:saveSubsetFonts/>");
  }
  const saida = { "[Content_Types].xml": strToU8(ct) };
  for (const [k, v] of Object.entries(arquivos)) if (k !== "[Content_Types].xml") saida[k] = k === "word/settings.xml" ? strToU8(st) : v;
  return Buffer.from(zipSync(saida, { level: 6 }));
}
