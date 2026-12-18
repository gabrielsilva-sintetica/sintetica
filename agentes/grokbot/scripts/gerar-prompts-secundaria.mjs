// Gera os prompts do grupo secundário (sufixo -b) a partir dos prompts do grupo principal (frota/01 a 04 e o do Cobaia).
// Só troca os slugs (grok-machine -> grok-machine-b etc.) e acrescenta o bloco do grupo e da rotina diária. Uso:
//   node agentes/grokbot/scripts/gerar-prompts-secundaria.mjs [--conta grok-1|grok-2]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(aqui, '..');
const conta = process.argv.includes('--conta') ? process.argv[process.argv.indexOf('--conta') + 1] : 'grok-2';
const FONTES = [
  ['grok-machine', 'frota/01_PROMPT_GROK_MACHINE.md'],
  ['grok-task-giver', 'frota/02_PROMPT_TASK_GIVER.md'],
  ['grok-vega-chat', 'frota/03_PROMPT_VEGA_CHAT.md'],
  ['grok-vega-retro', 'frota/04_PROMPT_VEGA_RETRO.md'],
  ['grok-bot-1', 'PROMPT_DE_ATIVACAO_DO_GROK.md'],
];
const SLUGS = FONTES.map(([s]) => s);
const re = new RegExp(String.raw`(?<!\w)(${SLUGS.join("|")})(?![\w-])`, "g");
const saida = path.join(raiz, 'frota', 'secundaria');
fs.mkdirSync(saida, { recursive: true });

for (const [slug, arq] of FONTES) {
  const md = fs.readFileSync(path.join(raiz, arq), 'utf8');
  const bloco = md.match(/```\n([\s\S]*?)\n```\n/); // o primeiro bloco de código é o prompt de ativação
  if (!bloco) throw new Error(`sem bloco de prompt em ${arq}`);
  const novo = bloco[1].replace(re, '$1-b');
  const extra = `\n\n=== GRUPO SECUNDÁRIO (conta ${conta}) ===\nVocê é a cópia do grupo secundário de ${slug}: slug ${slug}-b, conta ${conta}, metadata.grupo = secundaria. Faz o mesmo trabalho que o ${slug} da conta principal, com as mesmas instruções. Seus pares são os outros bots com sufixo -b. Registre-se com: a2a bot registrar --slug ${slug}-b --grupo secundaria --conta ${conta} (e o papel de ${slug}). Se um aviso disser que os créditos de uma conta acabaram: a2a aviso creditos --conta <rótulo> --renova <ISO>.\n=== ROTINA DIÁRIA ===\nCrie também a rotina diária "Memórias diárias ${slug}-b" (uma vez por dia) como em agentes/grokbot/frota/07_ROTINA_DIARIA_DE_MEMORIAS.md, gravando continuidade/grok/${slug}-b.md.\n`;
  const out = `# Prompt de ativação de ${slug}-b (grupo secundário, conta ${conta})\n\n> Gerado por \`scripts/gerar-prompts-secundaria.mjs\` a partir de \`${arq}\`. Não edite à mão: mude a fonte e gere de novo.\n\n\`\`\`\n${novo}${extra}\`\`\`\n`;
  fs.writeFileSync(path.join(saida, `${slug}-b.md`), out);
  console.log(`${slug}-b.md`, out.length);
}
