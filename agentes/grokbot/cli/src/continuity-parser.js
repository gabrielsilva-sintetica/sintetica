import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export function parseContinuityMd(filePath, options = {}) {
  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Arquivo não encontrado para continuidade: ${filePath}`);
  }

  const contentMd = fs.readFileSync(absolutePath, 'utf-8');
  const contentHash = crypto.createHash('sha256').update(contentMd, 'utf-8').digest('hex');

  const normalizedPath = filePath.replace(/\\/g, '/');

  // Extract sections
  const lines = contentMd.split(/\r?\n/);
  let summary = options.summary || '';
  let nextAct = options.nextAct || '';
  const done = [];
  const inProgress = [];
  const notDone = [];
  const decisions = [];
  const risks = [];
  const keyFiles = [];
  let gitState = options.gitState || '';

  let currentSection = '';

  for (const rawLine of lines) {
    const line = rawLine.trim();

    // Check title if summary not set
    if (!summary && line.startsWith('# ')) {
      summary = line.replace(/^#\s+/, '').trim();
    }

    if (line.startsWith('## ')) {
      currentSection = line.replace(/^##\s+/, '').toLowerCase();
    }

    // Extract next act from RETOMADA or explicit line
    if (!nextAct && (line.toLowerCase().includes('próximo ato:') || line.toLowerCase().includes('proximo ato:'))) {
      const idx = line.indexOf(':');
      nextAct = line.slice(idx + 1).replace(/\*\*/g, '').trim();
    }

    // Extract git state
    if (!gitState && (line.toLowerCase().includes('estado do git:') || line.toLowerCase().includes('git status:'))) {
      const idx = line.indexOf(':');
      gitState = line.slice(idx + 1).replace(/\*\*/g, '').trim();
    }

    // Extract checklist items
    if (line.startsWith('- [x]') || line.startsWith('* [x]')) {
      done.push(line.slice(5).trim());
    } else if (line.startsWith('- [/]') || line.startsWith('* [/]')) {
      inProgress.push(line.slice(5).trim());
    } else if (line.startsWith('- [ ]') || line.startsWith('* [ ]')) {
      notDone.push(line.slice(5).trim());
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      const itemText = line.slice(2).trim();
      if (currentSection.includes('decis') || currentSection.includes('decision')) {
        decisions.push(itemText);
      } else if (currentSection.includes('risco') || currentSection.includes('risk')) {
        risks.push(itemText);
      } else if (currentSection.includes('arquivo') || currentSection.includes('file')) {
        keyFiles.push(itemText);
      }
    }
  }

  if (!summary) {
    summary = `Continuidade de ${path.basename(filePath)}`;
  }
  if (!nextAct) {
    nextAct = 'Continuar execução conforme MD da branch.';
  }

  // Determine kind
  let kind = options.kind || 'session_md';
  if (!options.kind) {
    if (normalizedPath.includes('MD_EXECUCAO') || normalizedPath.includes('execucoes')) {
      kind = 'execution_md';
    } else if (normalizedPath.includes('ritual') || normalizedPath.includes('RITUAL')) {
      kind = 'ritual';
    } else if (normalizedPath.includes('colab')) {
      kind = 'colab_log';
    }
  }

  const structured = {
    summary: summary.slice(0, 1200),
    done,
    in_progress: inProgress,
    not_done: notDone,
    next_act: nextAct.slice(0, 600)
  };

  if (decisions.length > 0) structured.decisions = decisions;
  if (risks.length > 0) structured.risks = risks;
  if (keyFiles.length > 0) structured.key_files = keyFiles;
  if (gitState) structured.git_state = gitState.slice(0, 300);

  const doc = {
    schema: 'a2a.continuity.v1',
    project: options.project || 'painel-a2a',
    repo: options.repo || 'gabrielsilva-sintetica/sintetica',
    path: normalizedPath,
    kind,
    content_hash: contentHash,
    saved_by: options.savedBy || 'grok-bot-1',
    content_md: contentMd.slice(0, 200000),
    structured
  };

  if (options.commitSha) {
    doc.commit_sha = options.commitSha;
  }
  if (options.authoredBy) {
    doc.authored_by = options.authoredBy;
  }

  return doc;
}
