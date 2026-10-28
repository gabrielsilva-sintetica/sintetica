// Validadores Ajv (JSON Schema 2020-12 + formats) dos contratos a2a. Os schemas vêm de ../schemas (cópia
// conferida de painel/contratos). Conteúdo que chega de agentes é dado não confiável: valide na borda.
import { Ajv2020, type AnySchema, type ValidateFunction } from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";

import type { Ack, CommandV1 } from "./generated/command.ts";
import type { ContinuityV1 } from "./generated/continuity.ts";
import type { EventV1 } from "./generated/event.ts";
import type { PacketV1 } from "./generated/packet.ts";

import commandSchema from "../schemas/03_comando.schema.json" with { type: "json" };
import continuitySchema from "../schemas/05_continuidade.schema.json" with { type: "json" };
import eventSchema from "../schemas/02_evento.schema.json" with { type: "json" };
import packetSchema from "../schemas/04_task_packet.schema.json" with { type: "json" };

// ajv-formats é CommonJS: em ESM o plugin vem em `.default` (nos tipos e em tempo de execução).
const addFormats = addFormatsModule.default;

/** `$id` de cada schema; é o valor do campo `schema` dentro de cada documento. */
export const SCHEMA_IDS = {
  event: "a2a.event.v1",
  command: "a2a.command.v1",
  packet: "a2a.packet.v1",
  continuity: "a2a.continuity.v1",
} as const;

/** O corpo de `POST /v1/agent/commands/{id}/ack` é o `$defs/ack` do schema de comando. */
export const COMMAND_ACK_REF = `${SCHEMA_IDS.command}#/$defs/ack`;

export interface Validators {
  event: ValidateFunction<EventV1>;
  command: ValidateFunction<CommandV1>;
  commandAck: ValidateFunction<Ack>;
  packet: ValidateFunction<PacketV1>;
  continuity: ValidateFunction<ContinuityV1>;
}

/**
 * Cria um conjunto novo de validadores. `allErrors` devolve todos os erros de uma vez (útil em teste e em
 * mensagem de diagnóstico); o padrão para entrada não confiável é parar no primeiro.
 */
export function createValidators(options: { allErrors?: boolean } = {}): Validators {
  const ajv = new Ajv2020({ strict: true, allowUnionTypes: true, allErrors: options.allErrors ?? false });
  addFormats(ajv);
  for (const schema of [eventSchema, commandSchema, packetSchema, continuitySchema]) {
    ajv.addSchema(schema as AnySchema);
  }
  const obter = <T>(ref: string): ValidateFunction<T> => {
    const validate = ajv.getSchema<T>(ref);
    if (!validate) throw new Error(`schema não encontrado: ${ref}`);
    return validate;
  };
  return {
    event: obter<EventV1>(SCHEMA_IDS.event),
    command: obter<CommandV1>(SCHEMA_IDS.command),
    commandAck: obter<Ack>(COMMAND_ACK_REF),
    packet: obter<PacketV1>(SCHEMA_IDS.packet),
    continuity: obter<ContinuityV1>(SCHEMA_IDS.continuity),
  };
}

const padrao = createValidators();

/** Cada função é um type guard; os erros da última chamada ficam em `validateX.errors`. */
export const validateEvent = padrao.event;
export const validateCommand = padrao.command;
export const validateCommandAck = padrao.commandAck;
export const validatePacket = padrao.packet;
export const validateContinuity = padrao.continuity;
