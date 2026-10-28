/**
 * dispatcher.js — Orquestrador do ciclo completo de despacho e retorno do Cursor.
 * 
 * Fluxo:
 * 1. Recebe comando 'delegate_cursor' com { packet_code, repo?, base_branch? }
 * 2. Carrega e valida o Task Packet via packet2cursor
 * 3. Dispara evento 'cursor_run' (início)
 * 4. Aciona o adaptador escolhido (Cloud API ou Grok App)
 * 5. Emite eventos periódicos de progresso
 * 6. Ao término da execução, submete os arquivos ao verificador de aceite (verifier.js)
 * 7. Emite 'packet_completed' (com PR/commit e evidências) ou 'packet_failed'
 */

import crypto from 'node:crypto';
import { packetToPrompt, packetToCursorApiPayload, validatePacketForCursor } from './packet2cursor.js';
import { verifyAcceptance } from './verifier.js';
import { CursorCloudApiAdapter } from './adapter-cloud-api.js';
import { CursorGrokAppAdapter } from './adapter-grok-app.js';

export class CursorDispatcher {
  constructor(config = {}) {
    this.reporterAgent = config.reporterAgent || 'grok-bot-1';
    this.cloudAdapter = config.cloudAdapter || new CursorCloudApiAdapter(config.cloudConfig || {});
    this.grokAdapter = config.grokAdapter || new CursorGrokAppAdapter(config.grokConfig || {});
    this.eventSink = config.eventSink || (async (evt) => {
      // Por padrão em memória/log se não injetado sink do Supabase
      if (config.onEvent) config.onEvent(evt);
    });
    this.packetLoader = config.packetLoader || (async (code) => {
      throw new Error(`Packet loader não configurado para carregar: ${code}`);
    });
    this.mode = config.mode || 'cloud_api'; // 'cloud_api' | 'grok_assisted'
  }

  createEvent(type, summary, data = {}, extra = {}) {
    const occurredAt = new Date().toISOString();
    const runId = extra.runId || crypto.randomUUID();
    const idempotencyKey = `${this.reporterAgent}:${runId}:${type}:${occurredAt.slice(0, 16)}`;

    return {
      schema: 'a2a.event.v1',
      idempotency_key: idempotencyKey,
      occurred_at: occurredAt,
      reporter: {
        agent: this.reporterAgent
      },
      agent: this.mode === 'cloud_api' ? 'cursor-cloud' : 'cursor-local',
      project: extra.project || 'painel-a2a',
      run_id: runId,
      type,
      severity: extra.severity || (type === 'packet_failed' ? 'error' : 'info'),
      summary: summary.slice(0, 280),
      data
    };
  }

  /**
   * Executa o ciclo completo de um comando delegate_cursor.
   * @param {object} command - Objeto no formato a2a.command.v1 (kind: delegate_cursor)
   * @param {object} [options]
   * @returns {Promise<{ success: boolean, events: object[], result: object }>}
   */
  async handleDelegateCommand(command, options = {}) {
    const emittedEvents = [];
    const pushEvent = async (evt) => {
      emittedEvents.push(evt);
      await this.eventSink(evt);
    };

    const payload = command.payload || {};
    const packetCode = payload.packet_code;
    const runId = command.target?.run_id || crypto.randomUUID();

    if (!packetCode) {
      const errEvt = this.createEvent(
        'packet_failed',
        'Comando delegate_cursor recebido sem packet_code.',
        { error: 'packet_code ausente no payload do comando' },
        { runId, severity: 'error' }
      );
      await pushEvent(errEvt);
      return { success: false, events: emittedEvents, error: 'packet_code ausente' };
    }

    // 1. Carrega o packet
    let packet;
    try {
      packet = options.packet || await this.packetLoader(packetCode);
    } catch (err) {
      const failEvt = this.createEvent(
        'packet_failed',
        `Falha ao carregar o Task Packet ${packetCode}: ${err.message}`,
        { packet_code: packetCode, error: err.message },
        { runId, severity: 'error' }
      );
      await pushEvent(failEvt);
      return { success: false, events: emittedEvents, error: err.message };
    }

    // 2. Validação pré-delegação (Critério B5-2)
    const validation = validatePacketForCursor(packet);
    if (!validation.valid) {
      const failEvt = this.createEvent(
        'packet_failed',
        `Task Packet ${packetCode} recusado: critérios de delegação não atendidos.`,
        { packet_code: packetCode, errors: validation.errors },
        { runId, project: packet.project, severity: 'error' }
      );
      await pushEvent(failEvt);
      return { success: false, events: emittedEvents, error: validation.errors.join('; ') };
    }
    if (validation.warnings.length > 0) {
      // Aviso, não recusa: o packet segue para a delegação.
      const warnEvt = this.createEvent(
        'note',
        `AVISO no packet ${packet.code}: ${validation.warnings.join(' ')}`,
        { packet_code: packetCode, warnings: validation.warnings },
        { runId, project: packet.project, severity: 'warning' }
      );
      await pushEvent(warnEvt);
    }

    // 3. Emite evento de início (cursor_run)
    const startEvt = this.createEvent(
      'cursor_run',
      `Delegação do packet ${packet.code} ao Cursor iniciada na branch ${packet.branch}.`,
      {
        phase: 'started',
        packet_code: packet.code,
        branch: packet.branch,
        ref_commit: packet.ref_commit,
        mode: this.mode
      },
      { runId, project: packet.project }
    );
    await pushEvent(startEvt);

    // 4. Execução conforme a via escolhida
    let executionResult;
    try {
      if (this.mode === 'cloud_api') {
        const apiPayload = packetToCursorApiPayload(packet, { autoCreatePR: true });
        const launch = await this.cloudAdapter.launchAgent(apiPayload);

        // Emite progresso
        const progressEvt = this.createEvent(
          'cursor_run',
          `Cloud Agent iniciado com id ${launch.agentId}, acompanhando execução...`,
          {
            phase: 'running',
            agent_id: launch.agentId,
            cursor_run_id: launch.runId,
            status: launch.status
          },
          { runId, project: packet.project }
        );
        await pushEvent(progressEvt);

        // Aguarda execução terminar
        executionResult = await this.cloudAdapter.pollUntilDone(launch.agentId, launch.runId, {
          intervalMs: options.pollIntervalMs || 200,
          timeoutMs: options.pollTimeoutMs || 30000,
          onProgress: async (info, elapsedSec) => {
            if (options.onProgressReport) {
              const pEvt = this.createEvent(
                'cursor_run',
                `Cursor Cloud Agent em andamento (${elapsedSec}s decorridos, status: ${info.status}).`,
                { phase: 'progress', elapsed_seconds: elapsedSec, status: info.status },
                { runId, project: packet.project }
              );
              await pushEvent(pEvt);
            }
          }
        });
      } else {
        // Via B (Grok App)
        const promptText = packetToPrompt(packet);
        executionResult = await this.grokAdapter.runLocal(packet, promptText, options);
      }
    } catch (execErr) {
      const failEvt = this.createEvent(
        'packet_failed',
        `Erro durante a execução do Cursor: ${execErr.message}`,
        { packet_code: packet.code, error: execErr.message },
        { runId, project: packet.project, severity: 'error' }
      );
      await pushEvent(failEvt);
      return { success: false, events: emittedEvents, error: execErr.message };
    }

    // 5. Verificação mecânica de aceite (Contrato 07 / Invariantes)
    let acceptanceResult;
    try {
      acceptanceResult = await verifyAcceptance(packet, {
        cwd: options.cwd,
        executor: options.testExecutor,
        fileExistsCheck: options.fileExistsCheck,
        fileReader: options.fileReader
      });
    } catch (verifErr) {
      acceptanceResult = { passed: false, items: [{ check: 'Erro no verificador', error: verifErr.message }] };
    }

    // 6. Conclusão ou Falha
    if (acceptanceResult.passed) {
      // Evento cursor_run de término com sucesso
      const endRunEvt = this.createEvent(
        'cursor_run',
        `Execução do Cursor concluída com sucesso para o packet ${packet.code}.`,
        {
          phase: 'ended',
          status: 'success',
          branch: executionResult.branch || packet.branch,
          pr_url: executionResult.prUrl || null,
          commit_sha: executionResult.commitSha || null
        },
        { runId, project: packet.project }
      );
      await pushEvent(endRunEvt);

      // Evento packet_completed
      const completedEvt = this.createEvent(
        'packet_completed',
        `Task Packet ${packet.code} concluído e aprovado em todos os critérios de aceite.`,
        {
          packet_code: packet.code,
          branch: executionResult.branch || packet.branch,
          pr_url: executionResult.prUrl || null,
          commit_sha: executionResult.commitSha || null,
          acceptance_evidence: acceptanceResult.items.map(i => ({ id: i.id, evidence: i.evidence }))
        },
        { runId, project: packet.project }
      );
      await pushEvent(completedEvt);

      return {
        success: true,
        events: emittedEvents,
        result: {
          packet_code: packet.code,
          branch: executionResult.branch || packet.branch,
          pr_url: executionResult.prUrl,
          commit_sha: executionResult.commitSha,
          acceptance: acceptanceResult
        }
      };
    } else {
      // Falha nos critérios de aceite
      const failedChecks = acceptanceResult.items.filter(i => !i.passed);
      const failSummary = failedChecks.map(i => `${i.id || 'ACC'}: ${i.error || 'falha'}`).join(' | ');

      const endRunEvt = this.createEvent(
        'cursor_run',
        `Execução do Cursor reprovada no aceite para o packet ${packet.code}.`,
        {
          phase: 'ended',
          status: 'acceptance_failed',
          failures: failedChecks
        },
        { runId, project: packet.project, severity: 'error' }
      );
      await pushEvent(endRunEvt);

      const packetFailedEvt = this.createEvent(
        'packet_failed',
        `Task Packet ${packet.code} rejeitado: falha no aceite (${failSummary.slice(0, 150)}).`,
        {
          packet_code: packet.code,
          failures: failedChecks,
          all_checks: acceptanceResult.items
        },
        { runId, project: packet.project, severity: 'error' }
      );
      await pushEvent(packetFailedEvt);

      return {
        success: false,
        events: emittedEvents,
        error: `Falha nos critérios de aceite: ${failSummary}`
      };
    }
  }
}
