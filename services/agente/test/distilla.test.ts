// D3: o Distilla, subagente de front-end do Vega. BASE e índice reais (agentes/distilla), laço com o Claude falso.
import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { montarBaseDoDistilla, montarConhecimento, pedacosDe } from "../src/distilla/base.ts";
import { buscar, ler } from "../src/distilla/conhecimento.ts";
import { ferramentasDoDistilla, LENTES } from "../src/distilla/laco.ts";
import { achar, criarCenario } from "./support/cenario.ts";
import { texto, usarFerramenta } from "./support/claude-falso.ts";

const RAIZ = path.resolve(import.meta.dirname, "..", "..", "..");
const conhecimento = montarConhecimento(RAIZ);
const baseReal = montarBaseDoDistilla(RAIZ);

const entrega = (foco: string) => ({
  foco,
  achados: [{ problema: "dois primários na tela", evidencia: "captura 375 px", fonte: "topicos/35-ux-acoes-formularios-celular-desktop.md" }],
  mudancas: [{ onde: "apps/painel/features/chat/ChatLayout.tsx", o_que: "um primário só", por_que: "hierarquia" }],
  componentes_novos: [],
  despachos: [{ para: "antigravity", ordem: "paralelo", pedido: "Você é o chat do Antigravity..." }],
  frentes: [
    { nome: "Hierarquia do chat", branch: "feat/chat-hierarquia", gerente: "claude-code", workers: [], pastas: ["apps/painel/features/chat"], buscar_no_indice: ["topicos/35-ux-acoes-formularios-celular-desktop.md"], pedido: "Deixe um primário só no ChatLayout." },
    { nome: "Peças do chat", branch: "feat/chat-pecas", gerente: "antigravity", workers: ["gpt: ícone do envio"], pastas: ["apps/painel/public"], buscar_no_indice: ["toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md"], pedido: "Gere o ícone do envio." },
  ],
  testes: ["captura em 375, 768 e 1440"],
});

describe("Distilla: BASE e conhecimento", () => {
  it("a BASE abre pelo DISTILLA.md e traz o método, as memórias e o contrato 11", () => {
    assert.ok(baseReal.texto.startsWith("Você é o Distilla"));
    for (const c of ["agentes/distilla/DISTILLA.md", "agentes/distilla/memorias/APLICACOES.md", "painel/contratos/11_geracao_de_midia_e_frontend.md"]) {
      assert.ok(baseReal.texto.includes(`<arquivo caminho="${c}">`), c);
    }
    assert.ok(baseReal.texto.includes("## 4. O polimento 5x"));
    // Enxuta: o resto do repositório fica no índice.
    assert.ok(baseReal.caracteres < 300_000, `BASE do Distilla com ${baseReal.caracteres} caracteres`);
  });

  it("o índice cobre o repositório sem os clones e corta por seção", () => {
    assert.ok(Object.keys(conhecimento.arquivos).length > 200);
    assert.ok(!Object.keys(conhecimento.arquivos).some((a) => a.startsWith("repos_ref/") && a.split("/").length > 2));
    const p = pedacosDe("x.md", "# Título\nabc\n## Seção A\ntexto a\n## Seção B\ntexto b");
    assert.deepEqual(p.map((x) => x.secao), ["Título", "Seção A", "Seção B"]);
  });

  it("busca acha o guia certo e lê só a seção pedida", () => {
    const r = buscar(conhecimento, "prefers-reduced-motion movimento reduzido", 8);
    assert.ok(r.some((a) => a.arquivo.includes("15-reduced-motion")), JSON.stringify(r.map((a) => a.arquivo)));
    assert.equal(buscar(conhecimento, "reduced motion", 3)[0]?.arquivo, "topicos/15-reduced-motion.md");
    const so = buscar(conhecimento, "tokens de design", 5, "toolkits/");
    assert.ok(so.every((a) => a.arquivo.startsWith("toolkits/")));
    const sec = ler(conhecimento, "agentes/distilla/DISTILLA.md", "polimento 5x");
    assert.ok(sec && sec.texto.startsWith("## 4. O polimento 5x") && !sec.texto.includes("## 5."));
    assert.equal(ler(conhecimento, "nao-existe.md"), null);
  });

  it("as ferramentas dele: as próprias primeiro, depois as emprestadas do Vega, só leitura", () => {
    const nomes = ferramentasDoDistilla().map((t) => t.name);
    assert.deepEqual(nomes.slice(0, 3), ["buscar_conhecimento", "ler_conhecimento", "entregar_rodada"]);
    // o Distilla não lê o repositório (o briefing chega pelo Diretor): memória e frota só
    assert.ok(nomes.includes("lembrar") && nomes.includes("ver_maquinas_e_workers"));
    assert.ok(!nomes.includes("ler_arquivo_repo") && !nomes.includes("ler_por_delegacao"));
    assert.ok(!nomes.includes("gravar_registros") && !nomes.includes("invocar_distilla"));
    assert.equal(LENTES.length, 5);
  });
});

describe("Distilla: invocado pelo Vega", () => {
  it("polimento em 2 rodadas: busca, entrega, eventos de subagente, custo na conversa e registro da execução", async () => {
    const c = await criarCenario((params, i) => {
      const sistema = JSON.stringify(params.system);
      const eDistilla = sistema.includes("PAPEL: Distilla");
      if (!eDistilla) {
        if (i === 0)
          return {
            content: [
              texto("Vou chamar o Distilla."),
              usarFerramenta("tu_d", "invocar_distilla", { modo: "polimento", missao: "polir o chat", contexto: "chat do Vega", projeto: "painel-a2a", rodadas: 2 }),
            ],
          };
        return { content: [texto("O Distilla terminou as 2 rodadas.")] };
      }
      // Distilla: rodada 1 busca e entrega; rodada 2 entrega direto.
      const msgs = JSON.stringify((params as { messages: unknown[] }).messages);
      if (msgs.includes("Rodada 1 de 2") && !msgs.includes("tool_result"))
        return { content: [texto("Buscando."), usarFerramenta("d1", "buscar_conhecimento", { pergunta: "hierarquia de ações" })] };
      if (msgs.includes("Rodada 1 de 2")) return { content: [usarFerramenta("d2", "entregar_rodada", entrega("Estrutura e hierarquia"))] };
      return { content: [usarFerramenta("d3", "entregar_rodada", entrega("Responsividade e toque"))] };
    });
    c.dep.distilla = { base: baseReal.texto, conhecimento };
    try {
      const ev = await c.turno("polir o chat");
      const sub = achar(ev, "subagent").map((e) => e.data);
      assert.ok(sub.every((s) => s.tool_use_id === "tu_d" && s.agent === "distilla" && s.name === "Distilla"));
      assert.deepEqual(
        sub.filter((s) => s.phase !== "text").map((s) => s.phase),
        ["start", "round_start", "tool", "round_done", "round_start", "round_done", "done"],
      );
      assert.equal(sub.find((s) => s.phase === "round_start")?.summary, "Estrutura e hierarquia");
      assert.ok(sub.some((s) => s.phase === "text" && s.text?.includes("Busc")));
      // O Distilla usa a BASE dele, não a do Vega.
      const chamadasD = c.claude.streams.filter((x) => JSON.stringify(x.params.system).includes("PAPEL: Distilla"));
      assert.equal(chamadasD.length, 3);
      assert.ok(JSON.stringify(chamadasD[0]!.params.system).includes("Você é o Distilla"));
      // Custo conta na conversa, com o propósito próprio.
      const usos = c.painel.estado.usos as { purpose: string }[];
      assert.equal(usos.filter((u) => u.purpose === "distilla").length, 3);
      // Execução gravada na coleção.
      const reg = c.painel.escritas().find((r) => r.caminho.endsWith("/collections/records"));
      const corpo = reg?.corpo as { collection: string; records: { key: string; data: { rodadas_feitas: number } }[] };
      assert.equal(corpo.collection, "distilla-execucoes");
      assert.equal(corpo.records[0]!.key, "thread-1:tu_d");
      assert.equal(corpo.records[0]!.data.rodadas_feitas, 2);
      // O Vega recebeu as rodadas no resultado da ferramenta.
      const res = achar(ev, "tool_result").find((r) => r.data.name === "invocar_distilla");
      assert.equal(res?.data.ok, true);
      assert.ok(res?.data.summary.includes("2 de 2"));
    } finally {
      await c.fechar();
    }
  });

  it("sem a BASE do Distilla, a ferramenta avisa e o turno segue", async () => {
    const c = await criarCenario((_p, i) =>
      i === 0 ? { content: [usarFerramenta("tu_x", "invocar_distilla", { modo: "consulta", missao: "qual grid?", contexto: "" })] } : { content: [texto("ok")] },
    );
    try {
      const ev = await c.turno("oi");
      const res = achar(ev, "tool_result").find((r) => r.data.name === "invocar_distilla");
      assert.equal(res?.data.ok, false);
      assert.ok(res?.data.summary.includes("não está carregado"));
    } finally {
      await c.fechar();
    }
  });
});

describe("erro do provedor: limite de uso do workspace", () => {
  it("vira aviso claro com a data em que volta, não 'recusou a requisição'", async () => {
    const { classificarErro, Anthropic } = await import("../src/claude.ts");
    const corpo = { type: "error", error: { type: "invalid_request_error", message: "You have reached your specified workspace API usage limits. You will regain access on 2026-11-01 at 00:00 UTC." } };
    const e = Anthropic.APIError.generate(400, corpo, undefined, new Headers());
    const c = classificarErro(e);
    assert.equal(c.code, "rate_limited");
    assert.ok(c.message.includes("2026-11-01 at 00:00 UTC") && c.message.includes("Console"), c.message);
    const outro = Anthropic.APIError.generate(400, { type: "error", error: { type: "invalid_request_error", message: "messages: bad" } }, undefined, new Headers());
    assert.equal(classificarErro(outro).code, "validation_failed");
  });
});

describe("Distilla: tentativa que falha antes da primeira rodada", () => {
  it("fica gravada em distilla-execucoes com o motivo, e o Vega recebe o erro", async () => {
    const { Anthropic } = await import("../src/claude.ts");
    const c = await criarCenario((params, i) => {
      if (JSON.stringify(params.system).includes("PAPEL: Distilla")) {
        throw Anthropic.APIError.generate(400, { type: "error", error: { type: "invalid_request_error", message: "You have reached your specified workspace API usage limits. You will regain access on 2026-11-01 at 00:00 UTC." } }, undefined, new Headers());
      }
      return i === 0 ? { content: [usarFerramenta("tu_f", "invocar_distilla", { modo: "plano", missao: "plano do site", contexto: "" })] } : { content: [texto("ok")] };
    });
    c.dep.distilla = { base: baseReal.texto, conhecimento };
    try {
      const ev = await c.turno("plano");
      const res = achar(ev, "tool_result").find((r) => r.data.name === "invocar_distilla");
      assert.equal(res?.data.ok, false);
      assert.ok(res?.data.summary.includes("limite de uso"), res?.data.summary);
      const reg = c.painel.escritas().find((r) => r.caminho.endsWith("/collections/records"));
      const rec = (reg?.corpo as { records: { data: { falha: string; rodadas_feitas: number }; tags: string[] }[] }).records[0]!;
      assert.equal(rec.data.rodadas_feitas, 0);
      assert.ok(rec.data.falha.includes("limite de uso"));
      assert.ok(rec.tags.includes("falhou"));
    } finally {
      await c.fechar();
    }
  });
});
