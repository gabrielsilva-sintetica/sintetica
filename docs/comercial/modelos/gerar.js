// Gera os modelos e os rascunhos em .docx com as fontes da marca embutidas.
// Uso: node gerar.js <pasta-de-saida> [modelos|rascunhos|tudo]   (antes: npm install e python ferramentas/baixar_fontes.py)
const fs = require("fs"); const path = require("path"); const { execFileSync } = require("child_process");
const L = require("./lib"); const M = require("./modelos"); const R = require("./rascunhos");
const [out, qual = "tudo"] = process.argv.slice(2);
if (!out) { console.error("uso: node gerar.js <pasta-de-saida> [modelos|rascunhos|tudo]"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const embed = (raw, final) => { execFileSync("python", [path.join(__dirname, "ferramentas", "embed_fonts.py"), raw, final]); fs.unlinkSync(raw); };
(async () => {
  const lista = [];
  if (qual !== "rascunhos") lista.push(["modelo-proposta-facilitada", M.proposta()], ["modelo-contrato-servicos", M.contrato()]);
  if (qual !== "modelos") for (const [k, x] of Object.entries(R)) lista.push([`rascunho-${k}`, (x.tipo === "contrato" ? M.contrato : M.proposta)({ ...x, docTitle: x.arquivo })]);
  for (const [nome, doc] of lista) {
    const raw = path.join(out, `_${nome}.docx`); const final = path.join(out, `${nome}.docx`);
    await L.salvar(doc, raw); embed(raw, final); console.log(final);
  }
})().catch((e) => { console.error(e); process.exit(1); });
