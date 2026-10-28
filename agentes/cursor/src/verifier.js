/**
 * verifier.js — Validação mecânica e automatizada dos critérios de aceite (acceptance)
 * 
 * Só REGISTRA o resultado (decisão do Gabriel, 2026-10-28): o aceite é dado opcional; nada aqui reprova, recusa ou
 * impede um packet de andar. `passed` é informação (todos os itens que existem passaram); sem itens, `passed` é true.
 */

import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';

const execAsync = promisify(exec);

/**
 * Executa a bateria de verificação de critérios de aceite de um packet.
 * @param {object} packet - Objeto a2a.packet.v1
 * @param {object} [options] - Opções de execução
 * @param {string} [options.cwd] - Diretório de trabalho onde testar o código
 * @param {Function} [options.executor] - Executor customizado para testes/mocks
 * @returns {Promise<{ passed: boolean, items: Array<{ id: string, passed: boolean, check: string, verify: string, evidence: string, error?: string }> }>}
 */
export async function verifyAcceptance(packet, options = {}) {
  const cwd = options.cwd || process.cwd();
  const executor = options.executor || (async (cmd, opts) => execAsync(cmd, opts));
  const fileExistsCheck = options.fileExistsCheck || ((targetPath) => fs.existsSync(targetPath));
  const fileReader = options.fileReader || ((targetPath) => fs.readFileSync(targetPath, 'utf8'));
  
  const results = [];
  let allPassed = true;

  for (const item of (packet.acceptance || [])) {
    const verifyType = (item.verify || '').toLowerCase();
    const resultItem = {
      id: item.id,
      check: item.check,
      verify: item.verify,
      passed: false,
      evidence: ''
    };

    try {
      if (verifyType === 'command') {
        const { stdout, stderr } = await executor(item.command, { cwd, timeout: 60000 });
        const output = `${stdout || ''}\n${stderr || ''}`.trim();
        
        let matchExpected = true;
        if (item.expected) {
          matchExpected = output.includes(item.expected);
        }

        if (matchExpected) {
          resultItem.passed = true;
          resultItem.evidence = `Comando '${item.command}' executou com sucesso (saída compatível com esperado: '${item.expected || 'exit 0'}').`;
        } else {
          resultItem.passed = false;
          resultItem.error = `Saída não contém o valor esperado '${item.expected}'. Saída obtida:\n${output.slice(0, 500)}`;
          allPassed = false;
        }
      } else if (verifyType === 'file_exists') {
        const filePath = item.command || item.expected;
        const targetPath = path.isAbsolute(filePath) ? filePath : path.join(cwd, filePath);
        const exists = fileExistsCheck(targetPath, filePath);
        
        if (exists) {
          resultItem.passed = true;
          resultItem.evidence = `Arquivo verificado existente em: ${filePath}`;
        } else {
          resultItem.passed = false;
          resultItem.error = `Arquivo obrigatório não encontrado no caminho: ${filePath}`;
          allPassed = false;
        }
      } else if (verifyType === 'grep') {
        const filePath = item.command;
        const expectedPattern = item.expected;
        const targetPath = path.isAbsolute(filePath) ? filePath : path.join(cwd, filePath);

        if (!fileExistsCheck(targetPath, filePath)) {
          resultItem.passed = false;
          resultItem.error = `Arquivo para busca grep não existe: ${filePath}`;
          allPassed = false;
        } else {
          const content = fileReader(targetPath, filePath);
          const regex = new RegExp(expectedPattern);
          if (regex.test(content)) {
            resultItem.passed = true;
            resultItem.evidence = `Padrão '${expectedPattern}' encontrado com sucesso em '${filePath}'.`;
          } else {
            resultItem.passed = false;
            resultItem.error = `Padrão '${expectedPattern}' não encontrado no conteúdo de '${filePath}'.`;
            allPassed = false;
          }
        }
      } else if (verifyType === 'manual') {
        // Aceite manual é registrado como pendente de conferência humana; não reprova a execução (aviso, não recusa)
        resultItem.passed = true;
        resultItem.manual = true;
        resultItem.evidence = 'Critério manual: não verificado automaticamente (fica para conferência humana).';
      } else {
        resultItem.passed = false;
        resultItem.error = `Tipo de verificação desconhecido: ${item.verify}`;
        allPassed = false;
      }
    } catch (err) {
      resultItem.passed = false;
      resultItem.error = `Erro ao executar verificação: ${err.message || String(err)}`;
      allPassed = false;
    }

    results.push(resultItem);
  }

  return {
    passed: allPassed, // sem item nenhum não há o que reprovar (o aviso já foi para o log)
    items: results
  };
}
