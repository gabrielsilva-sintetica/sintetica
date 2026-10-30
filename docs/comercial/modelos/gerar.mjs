// Gera os dois modelos em branco e os rascunhos de rascunhos.mjs com o gerador do Vega (services/agente/propostas).
// Uso, da raiz do repositório depois de `npm install`:  node docs/comercial/modelos/gerar.mjs saida [modelos|rascunhos|tudo]
import fs from "node:fs";
import path from "node:path";
import { gerarDocx } from "../../../services/agente/propostas/gerar.mjs";
import * as R from "./rascunhos.mjs";

const [saida, qual = "tudo"] = process.argv.slice(2);
if (!saida) {
  console.error("uso: node docs/comercial/modelos/gerar.mjs <pasta> [modelos|rascunhos|tudo]");
  process.exit(1);
}
fs.mkdirSync(saida, { recursive: true });
const lista = [];
if (qual !== "rascunhos") lista.push(["modelo-proposta-facilitada", "proposta", {}], ["modelo-contrato-servicos", "contrato", {}]);
if (qual !== "modelos") for (const [k, x] of Object.entries(R)) lista.push([`rascunho-${k}`, x.tipo, { ...x, docTitle: x.arquivo }]);
for (const [nome, tipo, dados] of lista) {
  const arq = path.join(saida, `${nome}.docx`);
  fs.writeFileSync(arq, await gerarDocx(tipo, dados));
  console.log(arq);
}
