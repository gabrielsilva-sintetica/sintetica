import { ContinuityDoc, TaskPacketPayload } from './types';

export interface CreatePacketOptions {
  tool: 'claude_code' | 'antigravity' | 'gpt' | 'cursor_cloud' | 'colab';
  /** slug do projeto que receberá o packet (obrigatório na API) */
  project: string;
  /** commit de referência (7 a 40 hex): vem do documento ou é digitado; sem ele o packet não é válido */
  refCommit?: string;
  preferredAccount?: string;
  reason?: string;
  branchName?: string;
  overrideNextAct?: string;
  /** número do packet no dia (PKT-AAAAMMDD-NNN) */
  packetSeq: number;
  now?: Date;
}

const PADRAO_CODIGO = /^PKT-[0-9]{8}-[0-9]{3}$/;
const PADRAO_BRANCH = /^(feat|fix|chore|assets|polish)\/[a-z0-9._-]+$/;
const PADRAO_COMMIT = /^[0-9a-f]{7,40}$/;

export function codigoDePacket(now: Date, seq: number): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  return `PKT-${yyyy}${mm}${dd}-${String(seq).padStart(3, '0')}`;
}

/** Próximo número livre do dia, olhando os códigos que a API já tem (GET packets). */
export function proximoNumeroDoDia(codigosExistentes: string[], now: Date = new Date()): number {
  const prefixo = codigoDePacket(now, 0).slice(0, -3);
  let maior = 0;
  for (const c of codigosExistentes) {
    if (c.startsWith(prefixo) && PADRAO_CODIGO.test(c)) maior = Math.max(maior, Number(c.slice(-3)));
  }
  return maior + 1;
}

/**
 * Cria um rascunho de Task Packet a partir de um documento de continuidade, no formato a2a.packet.v1.
 * Não inventa dados: sem commit de referência o campo sai vazio e a validação aponta o que falta.
 */
export function createPacketFromContinuityDoc(doc: ContinuityDoc, options: CreatePacketOptions): TaskPacketPayload {
  const code = codigoDePacket(options.now ?? new Date(), options.packetSeq);

  const nextAct = options.overrideNextAct || doc.structured.next_act || 'Continuar execução do projeto';
  const cleanSlug = options.project.replace(/[^a-z0-9-]/gi, '-').toLowerCase() || 'tarefa';
  const branch = options.branchName || `feat/retomada-${cleanSlug}`;
  const refCommit = (options.refCommit ?? doc.commit_sha ?? '').trim().toLowerCase();

  const readList = ['CLAUDE.md', doc.path || 'docs/diario/execucoes/README.md'];
  const touchList =
    doc.structured.key_files && doc.structured.key_files.length > 0
      ? doc.structured.key_files
      : [`docs/diario/execucoes/retomada-${cleanSlug}--MD_EXECUCAO.md`];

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

  return {
    schema: 'a2a.packet.v1',
    code,
    project: options.project,
    title: `Retomada ${options.project}: ${nextAct.slice(0, 80)}`.slice(0, 140),
    assignee: {
      tool: options.tool,
      preferred_account: options.preferredAccount,
      reason: (options.reason || `Retomada via painel a partir de ${doc.path}`).slice(0, 300),
    },
    repo: doc.repo,
    branch,
    ref_commit: refCommit,
    objective_md: `## Objetivo da Retomada\n\n${nextAct}\n\n### Resumo da Sessão Anterior\n${doc.structured.summary}`.slice(0, 4000),
    read: readList,
    touch: touchList,
    do_not_touch: ['painel/contratos/**', 'packages/ui/**'],
    invariants: [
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
    body_human_md: (
      `# Task Packet ${code}\n\n` +
      `**Projeto:** ${options.project}\n` +
      `**Ferramenta:** ${options.tool}\n` +
      `**Objetivo:** ${nextAct}\n\n` +
      `## O que foi feito na sessão anterior\n` +
      (doc.structured.done && doc.structured.done.length > 0
        ? doc.structured.done.map((d) => `- ${d}`).join('\n')
        : 'Nenhum item concluído registrado.') +
      `\n\n## Próximo Ato Imediato\n${nextAct}\n`
    ).slice(0, 12000),
  };
}

/** Confere o packet contra as regras do schema a2a.packet.v1 que podem falhar na tela. Lista vazia = pode enviar. */
export function validarPacket(p: TaskPacketPayload): string[] {
  const erros: string[] = [];
  if (!PADRAO_CODIGO.test(p.code)) erros.push('Código fora do padrão PKT-AAAAMMDD-NNN.');
  if (!p.project) erros.push('Escolha o projeto do packet.');
  if (!PADRAO_BRANCH.test(p.branch)) erros.push('Branch deve seguir feat|fix|chore|assets|polish/nome-em-minusculas.');
  if (!PADRAO_COMMIT.test(p.ref_commit)) erros.push('Informe o commit de referência (7 a 40 caracteres hexadecimais).');
  if (!p.repo) erros.push('O documento não informa o repositório.');
  if (p.title.length > 140) erros.push('Título passa de 140 caracteres.');
  if (p.objective_md.length > 4000) erros.push('Objetivo passa de 4000 caracteres.');
  if (p.read.length === 0) erros.push('A lista "read" não pode ser vazia.');
  if (p.touch.length === 0) erros.push('A lista "touch" não pode ser vazia.');
  if (p.acceptance.length === 0) erros.push('Falta ao menos um critério de aceite.');
  return erros;
}
