import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateEvent, validateCommand } from '../cli/src/validator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const eventosDir = path.join(__dirname, 'eventos');
const comandosDir = path.join(__dirname, 'comandos');

const eventFiles = fs.readdirSync(eventosDir).filter(f => f.endsWith('.json'));
const commandFiles = fs.readdirSync(comandosDir).filter(f => f.endsWith('.json'));

let total = 0;
let passed = 0;
let failed = 0;
const errors = [];

console.log('=== Validação de Exemplos contra JSON Schemas Oficiais ===\n');

console.log(`-- Validando ${eventFiles.length} exemplos de eventos (02_evento.schema.json) --`);
for (const file of eventFiles) {
  total++;
  const fullPath = path.join(eventosDir, file);
  try {
    const raw = fs.readFileSync(fullPath, 'utf-8');
    const json = JSON.parse(raw);
    const res = validateEvent(json);
    if (res.valid) {
      console.log(`  [OK] eventos/${file}`);
      passed++;
    } else {
      console.error(`  [FALHA] eventos/${file}: ${res.error}`);
      failed++;
      errors.push({ file: `eventos/${file}`, error: res.error });
    }
  } catch (err) {
    console.error(`  [ERRO] eventos/${file}: ${err.message}`);
    failed++;
    errors.push({ file: `eventos/${file}`, error: err.message });
  }
}

console.log(`\n-- Validando ${commandFiles.length} exemplos de comandos (03_comando.schema.json) --`);
for (const file of commandFiles) {
  total++;
  const fullPath = path.join(comandosDir, file);
  try {
    const raw = fs.readFileSync(fullPath, 'utf-8');
    const json = JSON.parse(raw);
    const res = validateCommand(json);
    if (res.valid) {
      console.log(`  [OK] comandos/${file}`);
      passed++;
    } else {
      console.error(`  [FALHA] comandos/${file}: ${res.error}`);
      failed++;
      errors.push({ file: `comandos/${file}`, error: res.error });
    }
  } catch (err) {
    console.error(`  [ERRO] comandos/${file}: ${err.message}`);
    failed++;
    errors.push({ file: `comandos/${file}`, error: err.message });
  }
}

console.log('\n======================================================');
console.log(`Total testado: ${total} | Aprovados: ${passed} | Falhas: ${failed}`);

if (failed > 0) {
  console.error('\nErros encontrados:', JSON.stringify(errors, null, 2));
  process.exit(1);
} else {
  console.log('\nTodos os exemplos validaram com sucesso!');
  process.exit(0);
}
