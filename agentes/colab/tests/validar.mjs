// Valida (1) os casos de job contra jobs/job.schema.json (devem concordar com o validador Python),
// (2) os jobs de exemplo, (3) os eventos gerados pelo runner contra painel/contratos/02_evento.schema.json
// e (4) o log.json. Uso: node tests/validar.mjs [pasta_com_evidencias]
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raizRepo = path.resolve(aqui, "../../..");
const ajv = new Ajv2020({ strict: true, allErrors: true });
addFormats(ajv);
const lerJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const validaJob = ajv.compile(lerJson(path.join(aqui, "../jobs/job.schema.json")));
const validaEvento = ajv.compile(lerJson(path.join(raizRepo, "painel/contratos/02_evento.schema.json")));
let falhas = 0, oks = 0;
const marca = (ok, msg) => { if (ok) { oks++; console.log("  OK    " + msg); } else { falhas++; console.log("  FALHA " + msg); } };

for (const f of fs.readdirSync(path.join(aqui, "casos")).sort()) {
  const esperado = f.startsWith("valido-");
  const ok = validaJob(lerJson(path.join(aqui, "casos", f)));
  marca(ok === esperado, `schema do job concorda com o validador: ${f} (${esperado ? "válido" : "inválido"})`);
}
for (const f of fs.readdirSync(path.join(aqui, "../jobs/exemplos")).filter((x) => x.endsWith(".job.json"))) {
  marca(validaJob(lerJson(path.join(aqui, "../jobs/exemplos", f))), `job de exemplo válido no schema: ${f}`);
}
const pasta = process.argv[2] ? path.resolve(process.argv[2]) : path.join(aqui, "_tmp/saida");
if (fs.existsSync(pasta)) {
  let total = 0;
  for (const f of fs.readdirSync(pasta).sort()) {
    const p = path.join(pasta, f);
    if (f.startsWith("eventos-") && f.endsWith(".jsonl")) {
      const linhas = fs.readFileSync(p, "utf8").split(/\r?\n/).filter(Boolean);
      const tipos = new Set();
      let invalidos = 0;
      linhas.forEach((l, i) => { const ev = JSON.parse(l); tipos.add(ev.type); if (!validaEvento(ev)) { invalidos++; console.log("     ", f, "linha", i + 1, JSON.stringify(validaEvento.errors?.slice(0, 2))); } });
      total += linhas.length;
      marca(invalidos === 0 && linhas.length >= 4, `${f}: ${linhas.length} eventos válidos no schema 02 (tipos: ${[...tipos].join(", ")})`);
      marca((f.includes("falha") ? ["run_started", "colab_job", "run_ended"] : ["run_started", "progress", "colab_job", "run_ended"]).every((t) => tipos.has(t)), `${f}: contém os tipos esperados do ciclo de vida`);
    }
    if (f.startsWith("log-") && f.endsWith(".json")) {
      const l = lerJson(p);
      marca(l.schema === "a2a.colab-log.v1" && ["name", "run_id", "state", "items_done", "artifacts"].every((k) => k in l), `${f}: log.json no formato esperado (estado ${l.state})`);
    }
  }
  console.log(`  eventos validados: ${total}`);
} else {
  console.log("  (sem pasta de evidências; rode primeiro tests/test_integracao.sh)");
}
console.log(`\nresultado: ${oks} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
