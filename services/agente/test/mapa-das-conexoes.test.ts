// O Mapa das conexões (docs/ambiente/MAPA_DAS_CONEXOES.md) tem de cobrir toda conexão do painel: cada linha de
// painel.connections (migrations) precisa de uma seção `### <slug>`, e o mapa precisa estar na BASE do Vega e nos
// materiais do Spider e do Distilla. Ordem do Gabriel (01/11/2026): nunca esquecer como falar com cada conexão.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { ARQUIVOS_DA_BASE } from "../src/base-build.ts";

const raiz = path.resolve(import.meta.dirname, "..", "..", "..");
const ler = (rel: string) => readFileSync(path.join(raiz, rel), "utf8");
const MAPA = "docs/ambiente/MAPA_DAS_CONEXOES.md";

/** Slugs inseridos em painel.connections pelas migrations (e não removidos depois). */
function slugsDasConexoes(): string[] {
  const dir = path.join(raiz, "supabase", "migrations");
  const slugs = new Set<string>();
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".sql")).sort()) {
    const sql = readFileSync(path.join(dir, f), "utf8");
    if (!/insert\s+into\s+painel\.connections/i.test(sql)) continue;
    // só o trecho de cada `insert into painel.connections` (até o `;` que fecha a linha): outras tabelas da mesma migration
    // (ex.: o catálogo de contas) também têm tuplas ('slug', 'tipo', ...) e não são conexões.
    // uma tupla por linha: ('slug', 'tipo', ...); o texto das notas pode ter ';', por isso o fim é o `;` no fim da linha
    for (const ins of sql.matchAll(/insert\s+into\s+painel\.connections[\s\S]*?;[ 	]*$/gim))
      for (const m of ins[0].matchAll(/^\s*(?:values\s*)?\(\s*'([a-z0-9-]+)'\s*,\s*'[a-z_]+'\s*,/gim)) slugs.add(m[1]!);
  }
  return [...slugs];
}

describe("Mapa das conexões", () => {
  const mapa = ler(MAPA);
  const secoes = new Set([...mapa.matchAll(/^### (\S+)\s*$/gm)].map((m) => m[1]!));

  it("lê as conexões do painel das migrations (sanidade do teste)", () => {
    const slugs = slugsDasConexoes();
    assert.ok(slugs.length >= 11, `esperava ao menos 11 conexões, achei ${slugs.length}: ${slugs.join(", ")}`);
    for (const s of ["painel-api", "anthropic", "anthropic-vega", "supabase", "grok-bot"]) assert.ok(slugs.includes(s), s);
  });

  it("toda conexão do painel tem seção ### <slug> no mapa", () => {
    const faltam = slugsDasConexoes().filter((s) => !secoes.has(s));
    assert.deepEqual(faltam, [], `conexões sem entrada em ${MAPA}: ${faltam.join(", ")}. Adicione a seção "### <slug>" com o que é, como falar, env, cofre, checagem, quem usa e se cair.`);
  });

  it("cada seção de conexão diz como falar, env, cofre, checar e o que fazer se cair", () => {
    for (const slug of slugsDasConexoes()) {
      const i = mapa.indexOf(`### ${slug}\n`);
      const corpo = mapa.slice(i, mapa.indexOf("\n### ", i + 4) === -1 ? undefined : mapa.indexOf("\n### ", i + 4));
      for (const campo of ["**Falar:**", "**Env:**", "**Cofre:**", "**Checar:**", "**Se cair:**"]) assert.ok(corpo.includes(campo), `${slug} sem ${campo}`);
    }
  });

  it("não carrega valor de segredo", () => {
    assert.doesNotMatch(mapa, /(sk-ant-|github_pat_|eyJ[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,})/);
  });

  it("entra na BASE do Vega", () => {
    assert.ok((ARQUIVOS_DA_BASE as readonly string[]).includes(MAPA), "MAPA_DAS_CONEXOES.md fora de ARQUIVOS_DA_BASE");
  });

  it("o Spider, o Distilla e o CLAUDE.md apontam para o mapa", () => {
    for (const rel of ["agentes/spider/TREINAMENTO.md", "agentes/distilla/CLAUDE.md", "CLAUDE.md", "processo/00_INDICE.md"]) {
      assert.match(ler(rel), /MAPA_DAS_CONEXOES/, `${rel} sem ponteiro para o mapa`);
    }
  });
});
