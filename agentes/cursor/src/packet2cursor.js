/**
 * packet2cursor.js — Converte Task Packets (a2a.packet.v1) em prompts e payloads para o Cursor.
 * 
 * Regras:
 * - Valida integridade do packet e campos obrigatórios.
 * - Recusa estritamente packets sem critérios de aceite verificáveis (B5-2).
 * - Garante restrições de isolamento de branch (nunca main) e touch seguro.
 */

/**
 * Valida se um packet atende aos critérios obrigatórios de delegação para o Cursor.
 * @param {object} packet - Objeto no formato a2a.packet.v1
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validatePacketForCursor(packet) {
  const errors = [];

  if (!packet || typeof packet !== 'object') {
    return { valid: false, errors: ['Packet inválido ou não fornecido.'] };
  }

  // Campos obrigatórios do schema a2a.packet.v1
  const requiredFields = [
    'code', 'project', 'title', 'branch', 'ref_commit',
    'objective_md', 'read', 'touch', 'invariants', 'acceptance'
  ];

  for (const field of requiredFields) {
    if (!packet[field]) {
      errors.push(`Campo obrigatório ausente: '${field}'.`);
    }
  }

  // Validação de branch: NUNCA permitir main/master
  if (packet.branch) {
    const branchLower = packet.branch.toLowerCase().trim();
    if (branchLower === 'main' || branchLower === 'master' || branchLower === 'origin/main') {
      errors.push(`Violação de segurança: O Cursor nunca pode trabalhar diretamente na branch '${packet.branch}'.`);
    }
  }

  // Validação de Touch
  if (Array.isArray(packet.touch)) {
    if (packet.touch.length === 0) {
      errors.push("O campo 'touch' não pode ser vazio.");
    }
    for (const t of packet.touch) {
      const normalized = t.replace(/\\/g, '/');
      if (normalized === '.' || normalized === '/' || normalized === './') {
        errors.push("Violação de escopo: 'touch' não pode incluir a raiz do repositório.");
      }
      if (normalized.startsWith('painel/contratos/') || normalized.startsWith('processo/')) {
        errors.push(`Violação de escopo: O Cursor não tem permissão para tocar em arquivos centrais ('${t}').`);
      }
    }
  }

  // Validação de Acceptance Verificável (Critério B5-2)
  if (!Array.isArray(packet.acceptance) || packet.acceptance.length === 0) {
    errors.push('Packet sem acceptance verificável é recusado antes de qualquer delegação.');
  } else {
    // Deve haver pelo menos um item verificável de forma mecânica (command, file_exists, grep)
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
      errors.push('Packet sem acceptance verificável é recusado antes de qualquer delegação.');
    }
  }

  return {
    valid: errors.length === 0,
    errors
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

  const readLines = (packet.read || []).map(r => `- \`${r}\``).join('\n');
  const touchLines = (packet.touch || []).map(t => `- \`${t}\``).join('\n');
  const doNotTouchLines = (packet.do_not_touch || ['Raiz do repositório', 'main branch', 'painel/contratos/'])
    .map(d => `- \`${d}\``).join('\n');
  const invariantLines = (packet.invariants || []).map(inv => `- ${inv}`).join('\n');

  const acceptanceLines = (packet.acceptance || []).map(acc => {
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

${acceptanceLines}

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
