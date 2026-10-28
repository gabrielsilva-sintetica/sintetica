import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { CursorDispatcher } from '../src/dispatcher.js';
import { verifyAcceptance } from '../src/verifier.js';

test('T5 / Dry-run local: simula repositório Git local, isolamento de branch e validação mecânica', async () => {
  // 1. Cria repositório Git efêmero de teste
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sintetica-cursor-dryrun-'));
  
  try {
    // Inicializa git com branch main
    execSync('git init -b main', { cwd: tempDir });
    execSync('git config user.email "dryrun@sintetica.internal"', { cwd: tempDir });
    execSync('git config user.name "DryRun Tester"', { cwd: tempDir });

    // Commit inicial na main
    fs.writeFileSync(path.join(tempDir, 'README.md'), '# Repositório Mock de Teste\n', 'utf8');
    execSync('git add .', { cwd: tempDir });
    execSync('git commit -m "commit inicial na main"', { cwd: tempDir });

    const mainCommitSha = execSync('git rev-parse HEAD', { cwd: tempDir }).toString().trim();

    // Cria e troca para branch de trabalho isolada (nunca main)
    const taskBranch = 'feat/cursor-dryrun-tarefa';
    execSync(`git checkout -b ${taskBranch}`, { cwd: tempDir });

    // Define o Task Packet para o teste
    const testPacket = {
      schema: 'a2a.packet.v1',
      code: 'PKT-20261028-777',
      project: 'painel-a2a',
      title: 'Implementar utilitário matemático básico e testes',
      assignee: {
        tool: 'cursor_cloud',
        reason: 'Escrita básica de função utilitária e teste'
      },
      repo: 'gabrielsilva-sintetica/mock-test',
      branch: taskBranch,
      ref_commit: mainCommitSha,
      objective_md: 'Criar math.js e executar teste unitário',
      read: ['README.md'],
      touch: ['src/math.js', 'test/math.test.js'],
      do_not_touch: ['README.md', 'main'],
      invariants: ['Nunca commitar na main', '100% dos testes devem passar'],
      acceptance: [
        {
          id: 'ACC-01',
          check: 'Arquivo src/math.js deve existir',
          verify: 'file_exists',
          command: 'src/math.js'
        },
        {
          id: 'ACC-02',
          check: 'Execução de teste deve passar com saída esperada',
          verify: 'command',
          command: 'node test/math.test.js',
          expected: 'MATH_OK'
        }
      ],
      budget_hint: { layer: 'scout', max_minutes: 5, max_usd: 0.1 }
    };

    // Simula a escrita do código realizada pelo Cursor na branch isolada
    const srcDir = path.join(tempDir, 'src');
    const testDir = path.join(tempDir, 'test');
    fs.mkdirSync(srcDir, { recursive: true });
    fs.mkdirSync(testDir, { recursive: true });

    fs.writeFileSync(path.join(srcDir, 'math.js'), 'export function soma(a, b) { return a + b; }\n', 'utf8');
    fs.writeFileSync(path.join(testDir, 'math.test.js'), `
      import assert from 'node:assert';
      import { soma } from '../src/math.js';
      assert.equal(soma(2, 3), 5);
      console.log('MATH_OK');
    `, 'utf8');

    // Commit do trabalho na branch da tarefa
    execSync('git add .', { cwd: tempDir });
    execSync('git commit -m "feat: utilitário math implementado pelo cursor"', { cwd: tempDir });
    const taskCommitSha = execSync('git rev-parse HEAD', { cwd: tempDir }).toString().trim();

    // 2. Executa a verificação mecânica de aceite contra o repositório local
    const acceptance = await verifyAcceptance(testPacket, { cwd: tempDir });
    assert.equal(acceptance.passed, true, 'Critérios de aceite mecânicos devem passar');
    assert.equal(acceptance.items.length, 2);
    assert.equal(acceptance.items[0].passed, true);
    assert.equal(acceptance.items[1].passed, true);

    // 3. Garante que a branch main permaneceu intocada
    execSync('git checkout main', { cwd: tempDir });
    const currentMainSha = execSync('git rev-parse HEAD', { cwd: tempDir }).toString().trim();
    assert.equal(currentMainSha, mainCommitSha, 'A branch main não pode ter sido alterada pelo Cursor!');
    assert.equal(fs.existsSync(path.join(tempDir, 'src', 'math.js')), false, 'Arquivos da tarefa não devem estar na main antes do merge!');

    console.log('--- Dry-run local executado com sucesso ---');
    console.log(`Commit na main preservado: ${mainCommitSha}`);
    console.log(`Commit da tarefa na branch ${taskBranch}: ${taskCommitSha}`);
  } finally {
    // Limpeza
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
