#!/usr/bin/env node

/**
 * cursor-delegate.js — CLI para operações de delegação do Cursor.
 * 
 * Uso:
 *   cursor-delegate prompt <arquivo-ou-codigo-do-packet>
 *   cursor-delegate payload <arquivo-do-packet>
 *   cursor-delegate verificar <arquivo-do-packet> [--cwd <pasta>]
 *   cursor-delegate despachar <arquivo-do-packet> [--mode cloud_api|grok_assisted]
 */

import fs from 'node:fs';
import path from 'node:path';
import { packetToPrompt, packetToCursorApiPayload, validatePacketForCursor } from '../src/packet2cursor.js';
import { verifyAcceptance } from '../src/verifier.js';
import { CursorDispatcher } from '../src/dispatcher.js';

function printHelp() {
  console.log(`
CLI de Delegação do Cursor — Sintetica A2A

Subcomandos:
  prompt <packet.json>      Valida e exibe o prompt formatado em Markdown para o Cursor
  payload <packet.json>     Gera o JSON para a API de Cloud Agents (POST /v1/agents)
  verificar <packet.json>   Executa os critérios de aceite do packet localmente e REGISTRA o resultado (nunca reprova: sai com 0)
  despachar <packet.json>   Executa o fluxo completo de delegação e verificação
  ajuda                     Exibe esta mensagem de ajuda
`);
}

function loadPacketFromFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`Erro: Arquivo do Task Packet não encontrado: ${filePath}`);
    process.exit(1);
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Erro ao fazer parse do JSON do packet: ${err.message}`);
    process.exit(1);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const subcmd = args[0];

  if (!subcmd || subcmd === 'ajuda' || subcmd === '--help' || subcmd === '-h') {
    printHelp();
    process.exit(0);
  }

  const packetFile = args[1];
  if (!packetFile) {
    console.error(`Erro: Caminho do packet obrigatório para o comando '${subcmd}'.`);
    printHelp();
    process.exit(1);
  }

  const packet = loadPacketFromFile(packetFile);
  for (const w of validatePacketForCursor(packet).warnings) console.warn(`[AVISO] ${w}`);

  if (subcmd === 'prompt') {
    try {
      const prompt = packetToPrompt(packet);
      console.log(prompt);
    } catch (err) {
      console.error(`\n[ERRO DE FORMATO] ${err.message}`);
      process.exit(1);
    }
  } else if (subcmd === 'payload') {
    try {
      const payload = packetToCursorApiPayload(packet);
      console.log(JSON.stringify(payload, null, 2));
    } catch (err) {
      console.error(`\n[ERRO DE FORMATO] ${err.message}`);
      process.exit(1);
    }
  } else if (subcmd === 'verificar') {
    console.log(`Registrando o resultado dos critérios de aceite do packet: ${packet.code}...\n`);
    const result = await verifyAcceptance(packet, { cwd: process.cwd() });
    
    for (const item of result.items) {
      const icon = item.passed ? '✔' : '✖';
      console.log(`${icon} [${item.id}] ${item.check} (${item.verify})`);
      if (item.passed) {
        console.log(`   Evidência: ${item.evidence}`);
      } else {
        console.log(`   Falha: ${item.error}`);
      }
    }

    // Só registra: aceite ausente, vazio ou que não passou não vira erro (saída 0).
    if (result.items.length === 0) {
      console.log('\nSem critérios de aceite informados: nada a verificar.');
    } else if (result.passed) {
      console.log('\nTodos os critérios de aceite registrados passaram.');
    } else {
      console.log('\nAlguns critérios de aceite não passaram (resultado registrado, sem reprovar o packet).');
    }
    process.exit(0);
  } else if (subcmd === 'despachar') {
    const mode = args.includes('--mode') ? args[args.indexOf('--mode') + 1] : 'cloud_api';
    console.log(`Iniciando despacho do packet ${packet.code} (Modo: ${mode})...\n`);

    const dispatcher = new CursorDispatcher({
      mode,
      eventSink: async (evt) => {
        console.log(`[EVENTO a2a.event.v1] ${evt.type} (${evt.severity}): ${evt.summary}`);
      }
    });

    const command = {
      schema: 'a2a.command.v1',
      id: crypto.randomUUID(),
      seq: 1,
      created_at: new Date().toISOString(),
      target: { agent: 'grok-bot-1', tool: 'cursor_cloud' },
      kind: 'delegate_cursor',
      payload: { packet_code: packet.code }
    };

    const res = await dispatcher.handleDelegateCommand(command, { packet });
    if (res.success) {
      console.log(`\nDespacho concluído com sucesso!`);
      process.exit(0);
    } else {
      console.error(`\nFalha no despacho: ${res.error}`);
      process.exit(1);
    }
  } else {
    console.error(`Comando desconhecido: ${subcmd}`);
    printHelp();
    process.exit(1);
  }
}

main().catch(err => {
  console.error(`Erro inesperado: ${err.message}`);
  process.exit(1);
});
