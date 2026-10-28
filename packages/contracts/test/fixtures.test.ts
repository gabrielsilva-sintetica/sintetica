import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import type { ErrorObject } from "ajv/dist/2020.js";

import {
  createValidators,
  validateCommand,
  validateCommandAck,
  validateContinuity,
  validateEvent,
  validatePacket,
} from "../src/index.ts";

const aqui = dirname(fileURLToPath(import.meta.url));
const PACOTE = resolve(aqui, "..");
const CONTRATOS = resolve(PACOTE, "..", "..", "painel", "contratos");
const VALIDAS = join(PACOTE, "fixtures", "valid");
const INVALIDAS = join(PACOTE, "fixtures", "invalid");

type Alvo = "event" | "command" | "command_ack" | "packet" | "continuity";
interface Esperado {
  schema: Alvo;
  keyword: string;
  instance_path: string;
  detail?: string;
}

const lerJson = (caminho: string): unknown => JSON.parse(readFileSync(caminho, "utf8"));
const jsons = (pasta: string) => readdirSync(pasta).filter((nome) => nome.endsWith(".json")).sort();

// O alvo sai do prefixo do nome: event.* · command_ack* · command.* · packet* · continuity*
function alvoDe(arquivo: string): Alvo {
  if (arquivo.startsWith("event.")) return "event";
  if (arquivo.startsWith("command_ack")) return "command_ack";
  if (arquivo.startsWith("command.")) return "command";
  if (arquivo.startsWith("packet")) return "packet";
  if (arquivo.startsWith("continuity")) return "continuity";
  throw new Error(`fixture com prefixo desconhecido: ${arquivo}`);
}

// Os conjuntos esperados (tipos de evento, kinds de comando) vêm do schema canônico, não de uma lista copiada aqui.
const eventoCanonico = lerJson(join(CONTRATOS, "02_evento.schema.json")) as {
  properties: { type: { enum: string[] } };
};
const comandoCanonico = lerJson(join(CONTRATOS, "03_comando.schema.json")) as {
  properties: { kind: { enum: string[] } };
};
const TIPOS_DE_EVENTO = eventoCanonico.properties.type.enum;
const KINDS_DE_COMANDO = comandoCanonico.properties.kind.enum;

const todos = createValidators({ allErrors: true });
function validar(alvo: Alvo, dado: unknown): { ok: boolean; errors: ErrorObject[] } {
  const validate = todos[alvo === "command_ack" ? "commandAck" : alvo];
  const ok = validate(dado);
  return { ok, errors: [...(validate.errors ?? [])] };
}

const resumo = (errors: ErrorObject[]) =>
  errors.map((e) => `${e.instancePath || "/"} ${e.keyword}: ${e.message ?? ""}`).join(" | ");

describe("fixtures válidas: cobertura do contrato", () => {
  it("o contrato tem 17 tipos de evento e 10 kinds de comando", () => {
    assert.equal(TIPOS_DE_EVENTO.length, 17);
    assert.equal(KINDS_DE_COMANDO.length, 10);
  });

  for (const tipo of TIPOS_DE_EVENTO) {
    it(`evento "${tipo}" tem fixture válida`, () => {
      const dado = lerJson(join(VALIDAS, `event.${tipo}.json`)) as { type: string };
      assert.equal(dado.type, tipo);
      const { ok, errors } = validar("event", dado);
      assert.ok(ok, resumo(errors));
    });
  }

  for (const kind of KINDS_DE_COMANDO) {
    it(`comando "${kind}" tem fixture válida`, () => {
      const dado = lerJson(join(VALIDAS, `command.${kind}.json`)) as { kind: string };
      assert.equal(dado.kind, kind);
      const { ok, errors } = validar("command", dado);
      assert.ok(ok, resumo(errors));
    });
  }

  it("existem fixtures válidas de ack, packet e continuidade", () => {
    for (const arquivo of ["command_ack.json", "packet.json", "packet.sem_acceptance_vazio.json", "packet.sem_listas.json", "packet.acceptance_livre.json", "continuity.json"]) {
      const { ok, errors } = validar(alvoDe(arquivo), lerJson(join(VALIDAS, arquivo)));
      assert.ok(ok, `${arquivo}: ${resumo(errors)}`);
    }
  });

  it("nenhum arquivo de fixture válida fica de fora da cobertura", () => {
    const esperados = [
      ...TIPOS_DE_EVENTO.map((t) => `event.${t}.json`),
      ...KINDS_DE_COMANDO.map((k) => `command.${k}.json`),
      "command_ack.json",
      "packet.json",
      "packet.sem_acceptance_vazio.json",
      "packet.sem_listas.json",
      "packet.acceptance_livre.json",
      "continuity.json",
    ].sort();
    assert.deepEqual(jsons(VALIDAS), esperados);
  });
});

describe("packet: acceptance, read, touch e do_not_touch são opcionais (decisão do Gabriel, 2026-10-28)", () => {
  it("acceptance vazio vale e packet sem acceptance, read, touch e do_not_touch também", () => {
    for (const arquivo of ["packet.sem_acceptance_vazio.json", "packet.sem_listas.json"]) {
      const dado = lerJson(join(VALIDAS, arquivo)) as Record<string, unknown>;
      const { ok, errors } = validar("packet", dado);
      assert.ok(ok, `${arquivo}: ${resumo(errors)}`);
    }
    const semListas = lerJson(join(VALIDAS, "packet.sem_listas.json")) as Record<string, unknown>;
    for (const campo of ["acceptance", "read", "touch", "do_not_touch"]) assert.equal(campo in semListas, false, campo);
    const vazio = lerJson(join(VALIDAS, "packet.sem_acceptance_vazio.json")) as { acceptance: unknown[] };
    assert.deepEqual(vazio.acceptance, []);
  });

  it("acceptance é só dado: texto livre ou lista de qualquer forma valem; só o tipo errado é erro", () => {
    const base = lerJson(join(VALIDAS, "packet.json")) as Record<string, unknown>;
    for (const aceite of ["texto livre", [], [{ id: "A-1", check: "x", verify: "adivinhar" }], ["só uma frase"], [{ qualquer: "coisa" }]]) {
      const { ok, errors } = validar("packet", { ...base, acceptance: aceite });
      assert.ok(ok, `${JSON.stringify(aceite)}: ${resumo(errors)}`);
    }
    for (const ruim of [42, { id: "A-1" }, null, true]) {
      assert.equal(validar("packet", { ...base, acceptance: ruim }).ok, false, JSON.stringify(ruim));
    }
  });
});

describe("fixtures válidas: passam também pelas funções exportadas do pacote", () => {
  const exportadas = {
    event: validateEvent,
    command: validateCommand,
    command_ack: validateCommandAck,
    packet: validatePacket,
    continuity: validateContinuity,
  };
  for (const arquivo of jsons(VALIDAS)) {
    it(arquivo, () => {
      const validate = exportadas[alvoDe(arquivo)];
      assert.ok(validate(lerJson(join(VALIDAS, arquivo))), JSON.stringify(validate.errors));
    });
  }
});

describe("fixtures inválidas: falham pelo motivo certo", () => {
  const esperados = lerJson(join(PACOTE, "fixtures", "erros_esperados.json")) as Record<string, Esperado>;
  const arquivos = jsons(INVALIDAS);

  it("todo arquivo inválido tem erro esperado registrado, e vice-versa", () => {
    assert.deepEqual(arquivos, Object.keys(esperados).sort());
  });

  it("há ao menos uma fixture inválida para cada schema", () => {
    const cobertos = new Set(Object.values(esperados).map((e) => e.schema));
    assert.deepEqual([...cobertos].sort(), ["command", "command_ack", "continuity", "event", "packet"]);
  });

  for (const arquivo of arquivos) {
    it(arquivo, () => {
      const esperado = esperados[arquivo];
      assert.ok(esperado, `sem erro esperado para ${arquivo}`);
      assert.equal(alvoDe(arquivo), esperado.schema, "prefixo do nome e schema esperado divergem");
      const { ok, errors } = validar(esperado.schema, lerJson(join(INVALIDAS, arquivo)));
      assert.equal(ok, false, "a fixture inválida passou na validação");
      const acertou = errors.some(
        (e) =>
          e.keyword === esperado.keyword &&
          e.instancePath === esperado.instance_path &&
          (esperado.detail === undefined ||
            [e.params.missingProperty, e.params.additionalProperty, e.params.format].includes(esperado.detail)),
      );
      assert.ok(
        acertou,
        `esperava ${esperado.keyword} em "${esperado.instance_path}" (${esperado.detail ?? "-"}), veio: ${resumo(errors)}`,
      );
    });
  }
});
