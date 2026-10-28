#!/usr/bin/env node
import { MockSupabaseServer } from '../cli/test/mock-supabase.js';
import { A2AClient } from '../cli/src/client.js';

// ingest_events não falha o lote inteiro: itens recusados voltam em `rejected`. O simulador trata recusa como erro.
async function enviarEvento(client, evento) {
  const res = await client.ingestEvent(evento);
  if (Array.isArray(res?.rejected) && res.rejected.length > 0) {
    throw new Error(`evento ${evento.type} recusado pelo banco: ${JSON.stringify(res.rejected)}`);
  }
  if ((res?.accepted || 0) + (res?.duplicated || 0) !== 1) {
    throw new Error(`resposta inesperada de ingest_events para ${evento.type}: ${JSON.stringify(res)}`);
  }
  return res;
}

async function runSimulation() {
  const isReal = process.argv.includes('--real');
  let mockServer = null;
  let client;

  console.log('========================================================');
  console.log('  SIMULADOR DE SESSÃO A2A — GROK BOT KIT (T5)');
  console.log('========================================================\n');

  if (isReal) {
    const supabaseUrl = process.env.A2A_SUPABASE_URL;
    const supabaseKey = process.env.A2A_SUPABASE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      console.error('Erro: Para rodar em modo --real, configure A2A_SUPABASE_URL e A2A_SUPABASE_KEY.');
      process.exit(1);
    }
    console.log(`[Modo] Conectando ao Supabase Real: ${supabaseUrl}`);
    client = new A2AClient({ supabaseUrl, supabaseKey, agentSlug: 'grok-bot-1' });
  } else {
    mockServer = new MockSupabaseServer(9879);
    const mockUrl = await mockServer.start();
    console.log(`[Modo] Servidor mock PostgREST iniciado em: ${mockUrl}`);
    client = new A2AClient({
      supabaseUrl: mockUrl,
      supabaseKey: 'test-mock-service-key',
      agentSlug: 'grok-bot-1'
    });
  }

  const runId = 'b0000000-0000-0000-0000-000000000001';
  const idxPacket = process.argv.indexOf('--packet');
  const packetCode = idxPacket >= 0 && process.argv[idxPacket + 1] ? process.argv[idxPacket + 1] : 'A7';
  const observedAgent = 'claude-code-a';

  try {
    // 1. Registro de Agentes
    console.log('\n[Passo 1/9] Registrando agentes no sistema...');
    const regGrok = await client.registerAgent({
      slug: 'grok-bot-1',
      kind: 'grok_bot',
      display_name: 'Grok Bot Primário',
      host: 'vm-grok-01',
      capabilities: { terminal: true, browser: true }
    });
    console.log(`  ✔ Grok Bot registrado: ${JSON.stringify(regGrok)}`);

    const regClaude = await client.registerAgent({
      slug: observedAgent,
      kind: 'claude_code',
      display_name: 'Claude Code A (Worktree A7)',
      host: 'vm-grok-01',
      capabilities: { coding: true, git: true }
    });
    console.log(`  ✔ Claude Code registrado: ${JSON.stringify(regClaude)}`);

    // 2. Reivindicação do Task Packet
    console.log(`\n[Passo 2/9] Reivindicando Task Packet ${packetCode}...`);
    if (mockServer) {
      mockServer.packets.set(packetCode, { status: 'dispatched', body: { title: 'Grok Bot Kit' } });
    }
    const claimRes = await client.claimPacket(packetCode, 'grok-bot-1');
    console.log(`  ✔ Task Packet reivindicado: status=${claimRes.status}`);

    // 3. Início da Execução (run_started)
    console.log('\n[Passo 3/9] Emitindo evento run_started...');
    const startEvt = {
      schema: 'a2a.event.v1',
      idempotency_key: `grok-bot-1:${runId}:run_started:0`,
      occurred_at: new Date().toISOString(),
      reporter: { agent: 'grok-bot-1' },
      agent: observedAgent,
      project: 'painel-a2a',
      run_id: runId,
      type: 'run_started',
      severity: 'info',
      summary: 'Execução da branch A7 iniciada por claude-code-a',
      data: {
        tool: 'claude_code',
        account: 'claude-max-1',
        branch: 'feat/grokbot-kit',
        worktree: 'C:\\dev\\Sintetica-wt\\grokbot-kit'
      }
    };
    await enviarEvento(client, startEvt);
    console.log('  ✔ run_started aceito no Supabase');

    // 4. Seis Batimentos de Progresso (Rotina Observar a cada 5 min)
    console.log('\n[Passo 4/9] Simulando 6 batimentos cardíacos de observação (progress)...');
    const batimentos = [
      { pct: 15, step: 'Setup inicial e leitura de contratos', done: ['Leitura CLAUDE.md'] },
      { pct: 30, step: 'Construção da CLI a2a e cliente RPC', done: ['config.js', 'client.js'] },
      { pct: 45, step: 'Compilação e validação de schemas Ajv', done: ['validator.js', '12 testes unitários'] },
      { pct: 60, step: 'Implementação de outbox resiliente offline', done: ['outbox.js', 'teste A7-3'] },
      { pct: 75, step: 'Redação das 5 rotinas operacionais', done: ['observar.md', 'comandos.md', 'auditar.md'] },
      { pct: 85, step: 'Criação de exemplos JSON validados e curls', done: ['27 exemplos JSON validados'] }
    ];

    for (let i = 0; i < batimentos.length; i++) {
      const b = batimentos[i];
      const progEvt = {
        schema: 'a2a.event.v1',
        idempotency_key: `grok-bot-1:${runId}:progress:${i + 1}`,
        occurred_at: new Date().toISOString(),
        reporter: { agent: 'grok-bot-1' },
        agent: observedAgent,
        project: 'painel-a2a',
        run_id: runId,
        type: 'progress',
        severity: 'info',
        summary: `Progresso ${b.pct}%: ${b.step}`,
        data: {
          state: 'working',
          tool: 'claude_code',
          account: 'claude-max-1',
          percent: b.pct,
          current_step: b.step,
          done: b.done,
          next: ['Próximo tópico da fila'],
          audit: { verdict: 'ok', notes: ['Processo em conformidade'] }
        }
      };
      await enviarEvento(client, progEvt);
      console.log(`  ✔ Batimento ${i + 1}/6: ${b.pct}% — ${b.step}`);
    }

    // 5. Simulação de Estouro de Limite de Cota
    console.log('\n[Passo 5/9] Detectando esgotamento de quota na conta ativa (account_limit_reached)...');
    const limitEvt = {
      schema: 'a2a.event.v1',
      idempotency_key: `grok-bot-1:${runId}:account_limit_reached:${Date.now()}`,
      occurred_at: new Date().toISOString(),
      reporter: { agent: 'grok-bot-1' },
      agent: observedAgent,
      project: 'painel-a2a',
      run_id: runId,
      type: 'account_limit_reached',
      severity: 'warning',
      summary: 'Limite de uso de 5h atingido na conta claude-max-1',
      data: {
        tool: 'claude_code',
        account: 'claude-max-1',
        resets_at: new Date(Date.now() + 5 * 3600 * 1000).toISOString()
      }
    };
    await enviarEvento(client, limitEvt);
    await client.setAccountState('claude-max-1', 'limit_reached', limitEvt.data.resets_at);
    console.log('  ✔ Evento account_limit_reached registrado e status da conta atualizado');

    // 6. Salvamento de Continuidade Pré-Alternância
    console.log('\n[Passo 6/9] Salvando snapshot de continuidade antes da troca...');
    const contDoc = {
      schema: 'a2a.continuity.v1',
      project: 'painel-a2a',
      repo: 'gabrielsilva-sintetica/sintetica',
      path: 'docs/diario/execucoes/A7-grokbot-kit--MD_EXECUCAO.md',
      kind: 'execution_md',
      commit_sha: 'a105a12',
      content_hash: 'f000000000000000000000000000000000000000000000000000000000000001',
      saved_by: 'grok-bot-1',
      content_md: '# MD Execucao - Snapshot pre-troca',
      structured: {
        summary: 'Ponto de congelamento da branch A7 antes da rotação',
        done: ['T1', 'T2', 'T3', 'T4'],
        in_progress: ['T5'],
        not_done: ['T6'],
        next_act: 'Concluir script de simulação e documentação'
      }
    };
    const contRes = await client.ingestContinuity(contDoc);
    console.log(`  ✔ Continuidade salva: status=${contRes.status}`);

    // 7. Rodízio de Conta para claude-max-2
    console.log('\n[Passo 7/9] Efetuando rotação de conta para claude-max-2 (account_switched)...');
    const accounts = await client.listAccounts();
    console.log(`  ✔ Contas disponíveis consultadas: ${accounts.map(a => `${a.label} (${a.state})`).join(', ')}`);

    const switchEvt = {
      schema: 'a2a.event.v1',
      idempotency_key: `grok-bot-1:${runId}:account_switched:${Date.now()}`,
      occurred_at: new Date().toISOString(),
      reporter: { agent: 'grok-bot-1' },
      agent: observedAgent,
      project: 'painel-a2a',
      run_id: runId,
      type: 'account_switched',
      severity: 'info',
      summary: 'Conta alternada com sucesso de claude-max-1 para claude-max-2',
      data: {
        tool: 'claude_code',
        from_account: 'claude-max-1',
        to_account: 'claude-max-2',
        resumed_from: contDoc.path
      }
    };
    await enviarEvento(client, switchEvt);
    await client.setAccountState('claude-max-2', 'active');
    console.log('  ✔ Evento account_switched aceito e claude-max-2 marcada como ativa');

    // 8. Retomada e Batimento Final Pós-Troca
    console.log('\n[Passo 8/9] Retomando execução com conta secundária...');
    const resumeEvt = {
      schema: 'a2a.event.v1',
      idempotency_key: `grok-bot-1:${runId}:progress:7`,
      occurred_at: new Date().toISOString(),
      reporter: { agent: 'grok-bot-1' },
      agent: observedAgent,
      project: 'painel-a2a',
      run_id: runId,
      type: 'progress',
      severity: 'info',
      summary: 'Progresso 100%: Simulação de sessão e testes finalizados',
      data: {
        state: 'working',
        tool: 'claude_code',
        account: 'claude-max-2',
        percent: 100,
        current_step: 'Fechamento da branch e validação de aceite',
        done: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],
        next: ['Merge da onda'],
        tests: { passed: 27, failed: 0, not_run: false },
        audit: { verdict: 'ok', notes: ['Todos os aceites cumpridos'] }
      }
    };
    await enviarEvento(client, resumeEvt);
    console.log('  ✔ Batimento pós-troca (100%) aceito');

    // 9. Conclusão do Packet e da Execução
    console.log('\n[Passo 9/9] Concluindo Task Packet e finalizando execução (run_ended)...');
    const compRes = await client.completePacket(packetCode, 'grok-bot-1', {
      simulation: 'succeeded',
      tests: 'all_passed',
      audit: 'clean'
    });
    console.log(`  ✔ Task Packet concluído: status=${compRes.status}`);

    const endEvt = {
      schema: 'a2a.event.v1',
      idempotency_key: `grok-bot-1:${runId}:run_ended:1`,
      occurred_at: new Date().toISOString(),
      reporter: { agent: 'grok-bot-1' },
      agent: observedAgent,
      project: 'painel-a2a',
      run_id: runId,
      type: 'run_ended',
      severity: 'info',
      summary: 'Execução da branch A7 finalizada com 100% de sucesso',
      data: {
        status: 'completed',
        exit_code: 0
      }
    };
    await enviarEvento(client, endEvt);
    console.log('  ✔ run_ended registrado');

    console.log('\n========================================================');
    console.log('  SIMULAÇÃO CONCLUÍDA COM 100% DE SUCESSO!');
    console.log('========================================================\n');
  } finally {
    if (mockServer) {
      await mockServer.stop();
      console.log('[Mock] Servidor encerrado.');
    }
  }
}

runSimulation().catch(err => {
  console.error('\n[ERRO CRÍTICO NA SIMULAÇÃO]:', err);
  process.exit(1);
});
