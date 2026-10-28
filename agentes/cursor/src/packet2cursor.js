/**
 * packet2cursor.js — Converte Task Packets (a2a.packet.v1) em prompts e payloads para o Cursor.
 * 
 * Regras:
 * - Valida integridade do packet e campos obrigatórios.
 * - Só recusa packet com formato quebrado (campo obrigatório ausente). Aceite não verificável, branch main e touch
 *   amplo viram AVISO no log e a delegação segue (decisão do Gabriel, 2026-10-28).
 */

/**
 * Confere o packet antes de delegar ao Cursor.
 * - `errors`: formato quebrado (packet ausente ou campo obrigatório faltando). Só isso impede a delegação.
 * - `warnings`: pontos de atenção que NÃO recusam (decisão do Gabriel, 2026-10-28): acceptance ausente ou sem item
 *   verificável por máquina, branch main, touch na raiz ou em arquivos centrais. Vão para o log e a delegação segue.
 * @param {object} packet - Objeto no formato a2a.packet.v1
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validatePacketForCursor(packet) {
  const errors = [];
  const warnings = [];

  if (!packet || typeof packet !== 'object') {
    return { valid: false, errors: ['Packet inválido ou não fornecido.'], warnings };
  }

  // Campos obrigatórios do schema a2a.packet.v1 (o aceite não entra: sem ele vira aviso)
  const requiredFields = [
    'code', 'project', 'title', 'branch', 'ref_commit',
    'objective_md', 'read', 'touch', 'invariants'
  ];

  for (const field of requiredFields) {
    if (!packet[field]) {
      errors.push(`Campo obrigatório ausente: '${field}'.`);
    }
  }

  // Branch main/master: aviso
  if (typeof packet.branch === 'string') {
    const branchLower = packet.branch.toLowerCase().trim();
    if (branchLower === 'main' || branchLower === 'master' || branchLower === 'origin/main') {
      warnings.push(`O Cursor vai trabalhar direto na branch '${packet.branch}' (o padrão é uma branch de trabalho).`);
    }
  }

  // Touch: aviso
  if (Array.isArray(packet.touch)) {
    if (packet.touch.length === 0) {
      warnings.push("O campo 'touch' está vazio: o Cursor fica sem escopo de arquivos definido.");
    }
    for (const t of packet.touch) {
      const normalized = String(t).replace(/\\/g, '/');
      if (normalized === '.' || normalized === '/' || normalized === './') {
        warnings.push("'touch' inclui a raiz do repositório.");
      }
      if (normalized.startsWith('painel/contratos/') || normalized.startsWith('processo/')) {
        warnings.push(`'touch' inclui arquivo central ('${t}').`);
      }
    }
  }

  // Acceptance: sem item verificável por máquina é AVISO (a verificação roda no que houver)
  if (!Array.isArray(packet.acceptance) || packet.acceptance.length === 0) {
    warnings.push('Packet sem acceptance: nada será verificado mecanicamente ao final.');
  } else {
    // Item verificável de forma mecânica: command, file_exists, grep
    const verifiableItems = packet.acceptance.filter(item => {
      if (!item || typeof item !== 'object') return false;
      const verifyType = (item.verify || '').toLowerCase();
      if (verifyType === 'command') {
        return typeof item.command === 'string' && item.command.trim().length > 0;
      }
      if (verifyType === 'file_exists') {
        return (typeof item.command === 'string' && item.command.trim().length > 0) ||
               (typeof item.expected === 'string' && item.expected.trim().length > 0);
      }
      if (verifyType === 'grep') {
        return typeof item.command === 'string' && item.command.trim().length > 0;
      }
      return false;
    });

    if (verifiableItems.length === 0) {
      warnings.push('Packet sem acceptance verificável por máquina (só critérios manuais ou incompletos).');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Converte um Task Packet no texto do prompt estruturado para o Cursor.
 * @param {object} packet - Objeto a2a.packet.v1
 * @returns {string} - Texto formatado em Markdown pronto para o Cursor
 */
export function packetToPrompt(packet) {
  const validation = validatePacketForCursor(packet);
  if (!validation.valid) {
    throw new Error(`Falha na validação do Task Packet:\n- ${validation.errors.join('\n- ')}`);
  }
  for (const w of validation.warnings) console.warn(`[AVISO] Packet ${packet.code}: ${w}`);

  const readLines = (packet.read || []).map(r => `- \`${r}\``).join('\n');
  const touchLines = (packet.touch || []).map(t => `- \`${t}\``).join('\n');
  const doNotTouchLines = (packet.do_not_touch || ['Raiz do repositório', 'main branch', 'painel/contratos/'])
    .map(d => `- \`${d}\``).join('\n');
  const invariantLines = (packet.invariants || []).map(inv => `- ${inv}`).join('\n');

  const acceptanceLines = (Array.isArray(packet.acceptance) ? packet.acceptance : []).map(acc => {
    let detail = `**[${acc.id}]** ${acc.check} (Tipo: \`${acc.verify}\`)`;
    if (acc.command) {
      detail += `\n  - Comando de validação: \`${acc.command}\``;
    }
    if (acc.expected) {
      detail += `\n  - Saída esperada: \`${acc.expected}\``;
    }
    return detail;
  }).join('\n\n');

  return `# TAREFA DELEGADA — SINTETICA A2A
**Código do Packet:** \`${packet.code}\`
**Projeto:** \`${packet.project}\`
**Título:** ${packet.title}
**Branch Alvo:** \`${packet.branch}\`
**Commit Base (ref_commit):** \`${packet.ref_commit}\`
**Repositório:** \`${packet.repo || 'gabrielsilva-sintetica/sintetica'}\`

---

## 1. INSTRUÇÕES DE LEITURA OBRIGATÓRIA (LEIA ANTES DE AGIR)
Leia **EXATAMENTE** e apenas os seguintes caminhos para obter o contexto estrito desta tarefa:
${readLines}

*Regra:* Não leia outros arquivos do repositório que não estejam nesta lista.

---

## 2. ESCOPO DE TRABALHO
### Arquivos Permitidos (Touch)
Edite **APENAS** arquivos dentro dos seguintes caminhos:
${touchLines}

### Arquivos Proibidos (Do Not Touch)
**NÃO MODIFIQUE** de forma alguma os seguintes arquivos ou pastas:
${doNotTouchLines}

---

## 3. OBJETIVO DA TAREFA
${packet.objective_md.trim()}

---

## 4. INVARIANTES INEGOCIÁVEIS
${invariantLines}

---

## 5. CRITÉRIOS DE ACEITE (DEVE PASSAR 100%)
O código entregue DEVE cumprir e passar por todas as verificações abaixo:

${acceptanceLines || '(nenhum critério de aceite informado: rode os testes do projeto e relate o resultado)'}

---

## 6. INSTRUÇÕES E RITUAL DE ENTREGA
1. **Branch Dedicada:** Trabalhe exclusivamente na branch \`${packet.branch}\`. **NUNCA realize commits diretamente na \`main\`**.
2. **Execução de Testes:** Antes de finalizar, execute os comandos de validação listados em Aceite e certifique-se de que todos retornam sucesso (código 0).
3. **Relatório de Fechamento:** Ao concluir sua execução, forneça um resumo contendo:
   - Lista exata dos arquivos criados/editados.
   - Saída dos comandos de teste executados.
   - Confirmação de que nenhuma chave ou segredo foi commitado.
   - Pull Request aberto ou hash do commit gerado na branch.
`;
}

/**
 * Gera o payload oficial para a API de Cloud Agents do Cursor (POST /v1/agents).
 * Documentação oficial: https://api.cursor.com/v1/agents
 * 
 * @param {object} packet - Objeto a2a.packet.v1
 * @param {object} [options] - Opções adicionais de despacho
 * @returns {object} - Payload pronto para JSON.stringify no corpo da requisição
 */
export function packetToCursorApiPayload(packet, options = {}) {
  const promptText = packetToPrompt(packet);

  // Formata a URL do repositório compatível com o provedor do Cursor
  let repoUrl = packet.repo || 'https://github.com/gabrielsilva-sintetica/sintetica';
  if (!repoUrl.startsWith('http://') && !repoUrl.startsWith('https://')) {
    repoUrl = `https://github.com/${repoUrl}`;
  }

  return {
    prompt: {
      text: promptText
    },
    repos: [
      {
        url: repoUrl,
        startingRef: packet.ref_commit || packet.branch || 'main'
      }
    ],
    autoCreatePR: options.autoCreatePR !== undefined ? options.autoCreatePR : true,
    workOnCurrentBranch: false // Sempre cria branch isolada (ex: cursor/...) para merge posterior
  };
}
