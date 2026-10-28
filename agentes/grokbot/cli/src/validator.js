import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemasDir = path.join(__dirname, 'schemas');

function loadJson(relPath) {
  const fullPath = path.isAbsolute(relPath) ? relPath : path.join(schemasDir, relPath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
}

const ajv = new Ajv2020({
  allErrors: true,
  strict: false,
  validateFormats: true
});

addFormats(ajv);

const eventSchema = loadJson('evento.schema.json');
const commandSchema = loadJson('comando.schema.json');
const continuitySchema = loadJson('continuidade.schema.json');

const validateEventFn = ajv.compile(eventSchema);
const validateCommandFn = ajv.compile(commandSchema);
const validateContinuityFn = ajv.compile(continuitySchema);

function formatAjvErrors(errors) {
  if (!errors || errors.length === 0) return 'Erro de validação desconhecido';
  return errors.map(err => {
    const loc = err.instancePath ? `no campo '${err.instancePath.replace(/^\//, '').replace(/\//g, '.')}'` : 'no corpo principal';
    if (err.keyword === 'required') {
      return `Campo obrigatório ausente: '${err.params.missingProperty}'`;
    }
    if (err.keyword === 'additionalProperties') {
      return `Campo não permitido ${loc}: '${err.params.additionalProperty}'`;
    }
    if (err.keyword === 'enum') {
      return `Valor inválido ${loc}: esperado um de [${err.params.allowedValues.join(', ')}]`;
    }
    if (err.keyword === 'maxLength') {
      return `Texto longo demais ${loc}: tamanho máximo ${err.params.limit}`;
    }
    if (err.keyword === 'minLength') {
      return `Texto curto demais ${loc}: tamanho mínimo ${err.params.limit}`;
    }
    if (err.keyword === 'maximum') {
      return `Valor excede o limite ${loc}: máximo permitido ${err.params.limit}`;
    }
    if (err.keyword === 'minimum') {
      return `Valor abaixo do limite ${loc}: mínimo permitido ${err.params.limit}`;
    }
    if (err.keyword === 'format') {
      return `Formato inválido ${loc}: esperado formato '${err.params.format}'`;
    }
    return `Falha ${loc}: ${err.message}`;
  }).join('; ');
}

export function validateEvent(event) {
  const valid = validateEventFn(event);
  if (!valid) {
    return {
      valid: false,
      error: formatAjvErrors(validateEventFn.errors),
      details: validateEventFn.errors
    };
  }
  return { valid: true };
}

export function validateCommand(command) {
  const valid = validateCommandFn(command);
  if (!valid) {
    return {
      valid: false,
      error: formatAjvErrors(validateCommandFn.errors),
      details: validateCommandFn.errors
    };
  }
  return { valid: true };
}

export function validateContinuity(doc) {
  const valid = validateContinuityFn(doc);
  if (!valid) {
    return {
      valid: false,
      error: formatAjvErrors(validateContinuityFn.errors),
      details: validateContinuityFn.errors
    };
  }
  return { valid: true };
}
