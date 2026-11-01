#!/usr/bin/env node
// Prova: turnos reais do Vega (POST /v1/chat/turn no agente local da VPS). Rodar NA VPS:
//   node scripts/avisos/provar-com-turno-do-vega.mjs "pergunta 1" "pergunta 2" ...
// Lê PAINEL_INTERNAL_KEY do ~/.sintetica/painel-prod.env e uma sessão válida do banco; nada disso é impresso.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";

const env = Object.fromEntries(readFileSync(`${process.env.HOME}/.sintetica/painel-prod.env`, "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]));
const dbEnv = readFileSync(`${process.env.HOME}/.sintetica/vps-db-direta.env`, "utf8").match(/PAINEL_DATABASE_URL=(.*)/)[1].trim().replace(/^["']|["']$/g, "");
const sessao = execFileSync("psql", [dbEnv, "-X", "-At", "-c", "select id from painel.panel_sessions where expires_at > now() order by last_seen_at desc nulls last limit 1"], { encoding: "utf8" }).trim();
if (!sessao) throw new Error("sem sessão válida no painel");

for (const pergunta of process.argv.slice(2)) {
  const r = await fetch("http://127.0.0.1:8081/v1/chat/turn", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.PAINEL_INTERNAL_KEY}`, "X-Painel-Session": sessao, "content-type": "application/json" },
    body: JSON.stringify({ thread_id: randomUUID(), message: { kind: "user_text", text: pergunta }, mode: "chat", history: [], thread_spent_usd: 0 }),
  });
  const bruto = await r.text();
  let texto = "", custo = null, modelo = null; const ferramentas = [];
  for (const bloco of bruto.split("\n\n")) {
    const ev = /^event: (.+)$/m.exec(bloco)?.[1]; const d = /^data: (.+)$/m.exec(bloco)?.[1];
    if (!ev || !d) continue; const j = JSON.parse(d);
    if (ev === "text_delta") texto += j.text; else if (ev === "tool_call") ferramentas.push(j.name);
    else if (ev === "usage") { custo = (custo ?? 0) + j.cost_usd; modelo = j.model; } else if (ev === "error") texto += `[erro ${j.code}] `;
  }
  console.log(`\n### PERGUNTA: ${pergunta}\nstatus ${r.status} | modelo ${modelo} | ferramentas: ${ferramentas.join(", ") || "nenhuma"} | custo US$ ${custo?.toFixed(4)}\n${texto.trim()}`);
}
