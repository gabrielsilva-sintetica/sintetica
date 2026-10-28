/**
 * adapter-grok-app.js — Adaptador para operação do Cursor pelo Grok Bot (Via B).
 * 
 * Aplicável quando:
 * - A conta não possui acesso à API de Cloud Agents ou o Gabriel opta por execução local.
 * - O Grok Bot opera a interface do Cursor instalada na sua máquina cloud persistente
 *   ou executa o Cursor CLI ('agent -p' / 'cursor-agent') diretamente.
 */

import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

export class CursorGrokAppAdapter {
  constructor(config = {}) {
    this.workspaceDir = config.workspaceDir || process.cwd();
    this.cliAvailable = null; // Será checado sob demanda
  }

  /**
   * Checa se o binário oficial do Cursor CLI ('agent') está acessível no PATH.
   */
  async checkCliAvailable() {
    if (this.cliAvailable !== null) return this.cliAvailable;
    try {
      await execAsync('agent --version', { timeout: 3000 });
      this.cliAvailable = true;
    } catch {
      this.cliAvailable = false;
    }
    return this.cliAvailable;
  }

  /**
   * Prepara o pacote de instruções para o Grok Bot colar no Cursor ou rodar via CLI.
   * Cria o arquivo de prompt em formato pronto para carregamento rápido.
   * 
   * @param {object} packet - Objeto a2a.packet.v1
   * @param {string} promptText - Texto gerado por packetToPrompt
   * @returns {{ promptFilePath: string, branch: string, commandHint: string }}
   */
  prepareLocalDelegation(packet, promptText) {
    const outDir = path.join(this.workspaceDir, 'agentes', 'cursor', 'tmp');
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    const promptFilePath = path.join(outDir, `${packet.code}-cursor-prompt.md`);
    fs.writeFileSync(promptFilePath, promptText, 'utf8');

    const commandHint = `agent -p "${promptFilePath}"`;

    return {
      promptFilePath,
      branch: packet.branch,
      commandHint
    };
  }

  /**
   * Executa a delegação local via Cursor CLI quando disponível, ou instrui o Grok.
   */
  async runLocal(packet, promptText, options = {}) {
    const prep = this.prepareLocalDelegation(packet, promptText);
    const hasCli = await this.checkCliAvailable();

    if (hasCli && options.preferCli !== false) {
      // Execução automática via CLI oficial
      const cmd = `agent -p "${promptText.replace(/"/g, '\\"')}"`;
      const { stdout, stderr } = await execAsync(cmd, { cwd: this.workspaceDir, timeout: 300000 });
      return {
        mode: 'cli',
        output: `${stdout}\n${stderr}`,
        branch: packet.branch
      };
    }

    // Modo assistido pelo Grok Bot (Via B padrão até confirmação de CLI/API)
    return {
      mode: 'grok_assisted',
      promptFilePath: prep.promptFilePath,
      branch: prep.branch,
      instructions: `Grok Bot: abra o Cursor na pasta da branch '${packet.branch}', cole o prompt de '${prep.promptFilePath}' e monitore a cada 5 min.`
    };
  }
}
