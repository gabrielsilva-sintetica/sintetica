#!/usr/bin/env node
// Aplica o aviso do método do leitor (docs/integracoes/aviso-do-metodo.txt) em cada agente do painel.
// Idempotente: marcador [[METODO-DO-LEITOR]] ... [[/METODO-DO-LEITOR]] é substituído, nunca duplicado.
// Uso: node scripts/avisos/aplicar-aviso-nos-agentes.mjs [--aplicar | --verificar]   (sem flag: só mostra o plano)
// Fala com o banco por ssh na VPS (psql + PAINEL_DATABASE_URL do ~/.sintetica/vps-db-direta.env, valor nunca impresso).
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const aviso = readFileSync(join(raiz, "docs/integracoes/aviso-do-metodo.txt"), "utf8").trim();
const modo = process.argv.includes("--aplicar") ? "aplicar" : process.argv.includes("--verificar") ? "verificar" : "plano";

const PAPEL = {
  sol: "Seu papel (Vega): você pede a leitura pesada ao leitor, recebe o exato e repassa a cada Diretor e Gerente só o que ele precisa, com o mapa de ferramentas, máquinas, VMs, workers e regras.",
  diretor: "Seu papel (Diretor): você recebe do agente o exato (arquivos, links, caminhos, ferramentas, regras) e repassa aos seus Gerentes e Workers só o que cada um precisa; o processamento pesado é de vocês.",
  gerente: "Seu papel (Gerente): você recebe o exato e faz o processamento pesado da tarefa; devolve o resultado com os caminhos e links exatos.",
  agente: "Seu papel (Especialista): você recebe o exato do leitor e do Vega e faz o processamento pesado da sua especialidade; devolve com ponteiros exatos.",
  fabrica: "Seu papel (Indústria/VM): você executa o processamento pesado do que recebeu, com os arquivos, scripts e regras exatos que vieram no pedido.",
  worker: "Seu papel (Worker): você executa o processamento pesado do que recebeu, com os arquivos, links e regras exatos que vieram no pedido.",
};
const bloco = (camada) => `[[METODO-DO-LEITOR]]\n${aviso}\n${PAPEL[camada] ?? PAPEL.agente}\n[[/METODO-DO-LEITOR]]`;
const tag = "$mdl$";
const q = (s) => `${tag}${s}${tag}`;

const blocos = Object.keys(PAPEL).map((c) => `(${q(c)}, ${q(bloco(c))})`).join(",");
const blocosCte = `with b(camada, texto) as (values ${blocos})`;
const RE = String.raw`\[\[METODO-DO-LEITOR\]\].*?\[\[/METODO-DO-LEITOR\]\]\s*`;

const sqlAplicar = `
begin;
-- 1) agentes ativos: metadata.metodo_do_leitor
${blocosCte}
update painel.agents a set metadata = jsonb_set(a.metadata, '{metodo_do_leitor}', jsonb_build_object('versao', 1, 'texto', b.texto), true)
  from b where a.retired_at is null and b.camada = coalesce(a.camada, 'agente');
-- 2) manual de bordo: NÃO se grava aviso aqui. A coluna narrativa é o texto da ficha na tela (Arsenal e Manual de Bordo);
-- o aviso nela quebrou a página dos Workers em 01/11. Só remove restos do marcador, se houver.
update painel.manual_de_bordo set narrativa = btrim(regexp_replace(narrativa, ${q(RE)}, '', 'g')) where narrativa like '%[[METODO-DO-LEITOR]]%';
-- 3) memória: entrada fixa por projeto e agente (vega, distilla)
${blocosCte}
insert into painel.memoria (projeto, agente, fonte, chave, titulo, resumo, texto, caminho, meta)
select p.projeto, ag.agente, 'metodo', 'metodo-do-gabriel:' || p.projeto || ':' || ag.agente, 'Método do Gabriel (leitor e avisos)',
       'Leitura pesada vai ao leitor; ele entrega o exato; o agente repassa só o necessário aos Diretores e Gerentes.',
       (select texto from b where camada = case ag.agente when 'vega' then 'sol' else 'agente' end),
       'processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md', jsonb_build_object('fixa', true, 'versao', 1)
  from (select distinct projeto from painel.memoria) p, (values ('vega'),('distilla')) ag(agente)
on conflict (fonte, chave) do update set texto = excluded.texto, resumo = excluded.resumo, meta = excluded.meta, atualizado_em = now();
commit;
`;

const sqlVerificar = `
select 'agentes ativos' o, count(*) total, count(*) filter (where metadata->'metodo_do_leitor'->>'texto' like '%MÉTODO DO GABRIEL%') com_aviso from painel.agents where retired_at is null
union all select 'manual_de_bordo (deve ser 0)', count(*), count(*) filter (where narrativa like '%[[METODO-DO-LEITOR]]%') from painel.manual_de_bordo
union all select 'manual duplicado', count(*), count(*) filter (where narrativa ~ '\\[\\[METODO-DO-LEITOR\\]\\].*\\[\\[METODO-DO-LEITOR\\]\\]') from painel.manual_de_bordo
union all select 'memoria (projeto x agente)', (select count(distinct projeto) from painel.memoria where fonte <> 'metodo') * 2, count(*) from painel.memoria where fonte = 'metodo';
select slug, camada, left(metadata->'metodo_do_leitor'->>'texto', 22) aviso from painel.agents where retired_at is null order by camada, slug;
`;

function psql(sql, flags = "") {
  const remoto = `set -a; . ~/.sintetica/vps-db-direta.env; set +a; psql "$PAINEL_DATABASE_URL" -X -v ON_ERROR_STOP=1 ${flags}`;
  const r = spawnSync("ssh", ["-i", join(process.env.HOME ?? process.env.USERPROFILE, ".ssh/sintetica_vps"), "sintetica@187.41.108.43", remoto], { input: sql, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || "psql falhou");
  return r.stdout;
}

if (modo === "plano") {
  console.log(Object.keys(PAPEL).map((c) => `--- ${c}\n${bloco(c)}`).join("\n\n"));
  console.log("\n(plano: nada gravado; use --aplicar)");
} else if (modo === "aplicar") {
  console.log(psql(sqlAplicar));
  console.log(psql(sqlVerificar));
} else {
  console.log(psql(sqlVerificar));
}
// JSON dos agentes (cópia versionada, só nomes e texto do aviso, sem valores de chave)
if (modo !== "plano") {
  const j = psql(`select coalesce(jsonb_pretty(jsonb_agg(jsonb_build_object('slug', slug, 'camada', camada, 'kind', kind, 'display_name', display_name, 'metodo_do_leitor', metadata->'metodo_do_leitor') order by camada, slug)), '[]') from painel.agents where retired_at is null;`, "-At");
  writeFileSync(join(raiz, "agentes/painel/agentes.json"), j.trim() + "\n");
}
