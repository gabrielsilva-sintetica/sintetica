import { ContinuityDoc, TaskPacketPayload } from './types';

export interface CreatePacketOptions {
  tool: 'claude_code' | 'antigravity' | 'gpt' | 'cursor_cloud' | 'colab';
  preferredAccount?: string;
  reason?: string;
  branchName?: string;
  overrideNextAct?: string;
  packetSeq?: number;
}

/**
 * Cria um rascunho de Task Packet válido estritamente contra o schema a2a.packet.v1
 * a partir de um documento estruturado de continuidade.
 */
export function createPacketFromContinuityDoc(
  doc: ContinuityDoc,
  options: CreatePacketOptions
): TaskPacketPayload {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const seqStr = String(options.packetSeq ?? 1).padStart(3, '0');
  const code = `PKT-${yyyy}${mm}${dd}-${seqStr}`;

  const nextAct = options.overrideNextAct || doc.structured.next_act || 'Continuar execução do projeto';
  const cleanSlug = doc.project_slug.replace(/[^a-z0-9-]/gi, '-').toLowerCase() || 'tarefa';
  const branch = options.branchName || `feat/retomada-${cleanSlug}`;

  // Se ref_commit não for um hash válido de 7-40 hex, fornece fallback seguro
  const refCommit = (doc.commit_sha && /^[0-9a-f]{7,40}$/i.test(doc.commit_sha))
    ? doc.commit_sha
    : '08a0e4d';

  // Read: lista exata do que ler antes de agir
  const readList = [
    'CLAUDE.md',
    doc.path || 'docs/diario/execucoes/README.md',
  ];

  // Touch: arquivos onde o agente pode mexer
  const touchList = doc.structured.key_files && doc.structured.key_files.length > 0
    ? doc.structured.key_files
    : [`docs/diario/execucoes/retomada-${cleanSlug}--MD_EXECUCAO.md`];

  // Acceptance criteria
  const acceptance = [
    {
      id: 'RET-01',
      check: `Executar o próximo ato: ${nextAct.slice(0, 180)}`,
      verify: 'manual' as const,
      expected: 'Próximo ato executado com evidência registrada no MD de execução',
    },
    {
      id: 'RET-02',
      check: 'MD de execução atualizado com bloco RETOMADA e estado do Git',
      verify: 'grep' as const,
      command: 'git status -sb',
      expected: 'Estado do Git registrado',
    },
  ];

  const packet: TaskPacketPayload = {
    schema: 'a2a.packet.v1',
    code,
    project: doc.project_slug,
    title: `Retomada ${doc.project_slug}: ${nextAct.slice(0, 80)}`,
    assignee: {
      tool: options.tool,
      preferred_account: options.preferredAccount,
      reason: options.reason || `Retomada automática via painel após sessão do agente ${doc.saved_by}`,
    },
    repo: doc.repo || 'gabrielsilva-sintetica/sintetica',
    branch,
    ref_commit: refCommit,
    objective_md: `## Objetivo da Retomada\n\n${nextAct}\n\n### Resumo da Sessão Anterior\n${doc.structured.summary}`,
    read: readList,
    touch: touchList,
    do_not_touch: ['painel/contratos/**', 'packages/ui/**'],
    invariants: [
      'Nunca mostrar nem versionar valores de segredos.',
      'Toda sessão atualiza o MD de execução no ato 1 e encerra com o estado do Git.',
      'Identificadores em inglês snake_case; documentação e mensagens em PT-BR.',
    ],
    acceptance,
    budget_hint: {
      layer: 'worker',
      max_minutes: 60,
      max_usd: 5.0,
    },
    delegation: {
      may_delegate_to: ['cursor_cloud', 'colab'],
      report_every_minutes: 10,
    },
    rituals: {
      execution_md_path: `docs/diario/execucoes/retomada-${cleanSlug}--MD_EXECUCAO.md`,
      close_with_git_state: true,
    },
    body_human_md:
      `# Task Packet ${code}\n\n` +
      `**Projeto:** ${doc.project_slug}\n` +
      `**Ferramenta:** ${options.tool}\n` +
      `**Objetivo:** ${nextAct}\n\n` +
      `## O que foi feito na sessão anterior\n` +
      (doc.structured.done && doc.structured.done.length > 0
        ? doc.structured.done.map((d) => `- ${d}`).join('\n')
        : 'Nenhum item concluído registrado.') +
      `\n\n## Próximo Ato Imediato\n${nextAct}\n`,
  };

  return packet;
}
