/**
 * packet2cursor.js — Converte Task Packets (a2a.packet.v1) em prompts e payloads para o Cursor.
 * 
 * Regras:
 * - Valida integridade do packet e campos obrigatórios.
 * - Só recusa packet com formato quebrado (campo obrigatório ausente). Aceite (qualquer forma, ou nenhum), read, touch e
 *   do_not_touch são opcionais; branch main e touch amplo viram AVISO no log e a delegação segue.
 */

/**
 * Confere o packet antes de delegar ao Cursor.
 * - `errors`: formato quebrado (packet ausente ou campo obrigatório faltando). Só isso impede a delegação.
 * - `warnings`: pontos de atenção que NÃO recusam (decisão do Gabriel, 2026-10-28): branch main, touch na raiz ou em
 *   arquivos centrais. Vão para o log e a delegação segue. Aceite, read, touch e do_not_touch nunca geram aviso.
 * @param {object} packet - Objeto no formato a2a.packet.v1
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validatePacketForCursor(packet) {
  const errors = [];
  const warnings = [];

  if (!packet || typeof packet !== 'object') {
    return { valid: false, errors: ['Packet inválido ou não fornecido.'], warnings };
  }

  // Campos sem os quais não dá para montar o prompt (formato). `read`, `touch`, `do_not_touch`, `invariants` e `acceptance`
  // são opcionais: ausentes ou vazios valem.
  const requiredFields = ['code', 'project', 'title', 'branch', 'ref_commit', 'objective_md'];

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

  // Touch: aviso só quando o escopo inclui a raiz ou arquivos centrais (vazio ou ausente vale)
  if (Array.isArray(packet.touch)) {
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

  // Acceptance, read, touch e do_not_touch são opcionais: nenhum aviso, nenhuma recusa.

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

  // Aceite é só dado: texto livre ou lista de qualquer forma (itens {id, check, verify, command?, expected?} são a convenção).
  const acceptanceLines = (typeof packet.acceptance === 'string'
    ? [packet.acceptance]
    : Array.isArray(packet.acceptance) ? packet.acceptance : []
  ).map(acc => {
    if (acc === null || typeof acc !== 'object') return `- ${String(acc)}`;
    let detail = `**[${acc.id ?? '-'}]** ${acc.check ?? JSON.stringify(acc)}${acc.verify ? ` (Tipo: \`${acc.verify}\`)` : ''}`;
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

## 5. CRITÉRIOS DE ACEITE (opcional, só informação)
Se houver critérios abaixo, use-os como guia e relate o resultado; nada trava a entrega por causa deles:

${acceptanceLines || '(nenhum critério de aceite informado: rode os testes do projeto e relate o resultado)'}

---

## 6. INSTRUÇÕES E RITUAL DE ENTREGA
1. **Branch Dedicada:** Trabalhe exclusivamente na branch \`${packet.branch}\`. **NUNCA realize commits diretamente na \`main\`**.
2. **Execução de Testes:** Antes de finalizar, execute os comandos de validação listados em Aceite (se houver) e relate o resultado de cada um.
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
