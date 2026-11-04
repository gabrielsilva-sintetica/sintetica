// Gera o pacote dos 5 bots principais (método novo de 03/11/2026) FORA do Git, em ~/.sintetica/grok-bots-principais:
//   envs/.env.<slug>      ambiente de cada bot (copiado do pacote -b mais recente, só trocando o slug; tem chaves: não vai ao Git)
//   prompts/<slug>.txt    mensagem de instalação do método novo + prompt de ativação do bot
//   contexto/             MDs de apoio
//   LEIA_PRIMEIRO.md
// Uso: node agentes/grokbot/scripts/gerar-pacote-principais.mjs [--conta grok-3] [--saida <pasta>]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(aqui, '..');
const repo = path.join(raiz, '..', '..');
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const conta = arg('--conta', 'grok-3');
const saida = arg('--saida', path.join(os.homedir(), '.sintetica', 'grok-bots-principais'));
const origemEnvs = path.join(os.homedir(), '.sintetica', 'grok-bots-b', 'envs');

const BOTS = [
  { slug: 'grok-machine', papel: 'machine', nome: 'Grok Machine', fonte: 'frota/01_PROMPT_GROK_MACHINE.md' },
  { slug: 'grok-task-giver', papel: 'task_giver', nome: 'Task Giver', fonte: 'frota/02_PROMPT_TASK_GIVER.md' },
  { slug: 'grok-vega-chat', papel: 'vega_chat', nome: 'VEGA Chat', fonte: 'frota/03_PROMPT_VEGA_CHAT.md' },
  { slug: 'grok-vega-retro', papel: 'vega_retro', nome: 'VEGA Retro', fonte: 'frota/04_PROMPT_VEGA_RETRO.md' },
  { slug: 'grok-bot-1', papel: 'legacy', nome: 'Cobaia', fonte: 'PROMPT_DE_ATIVACAO_DO_GROK.md' },
];

const bloco = (md, rotulo) => {
  const m = md.match(/```\n([\s\S]*?)\n```\n/);
  if (!m) throw new Error(`sem bloco de código em ${rotulo}`);
  return m[1];
};
const msgMd = fs.readFileSync(path.join(raiz, 'frota', 'principal', 'MENSAGEM_DE_INSTALACAO.md'), 'utf8');
const mensagem = bloco(msgMd.slice(msgMd.indexOf('```\nMÉTODO NOVO')), 'MENSAGEM_DE_INSTALACAO.md');

for (const d of ['envs', 'prompts', 'contexto']) fs.mkdirSync(path.join(saida, d), { recursive: true });

for (const b of BOTS) {
  const sub = (t) => t.replaceAll('<slug>', b.slug).replaceAll('<papel>', b.papel).replaceAll('<nome>', b.nome).replaceAll('<conta>', conta);
  const prompt = bloco(fs.readFileSync(path.join(raiz, b.fonte), 'utf8'), b.fonte);
  fs.writeFileSync(path.join(saida, 'prompts', `${b.slug}.txt`),
    `${sub(mensagem)}\n\n=== SEU PROMPT DE ATIVAÇÃO (o método novo acima vale sobre qualquer trecho contrário) ===\n${prompt}\n`);

  const origem = path.join(origemEnvs, `.env.${b.slug}-b`);
  if (fs.existsSync(origem)) {
    let env = fs.readFileSync(origem, 'utf8');
    env = env.split('\n').filter((l) => l.startsWith('A2A_') || !l.startsWith('#')).join('\n');
    env = env.replace(/^A2A_AGENT_SLUG=.*$/m, `A2A_AGENT_SLUG=${b.slug}`);
    const cab = `# ${b.nome}: ambiente do Grok Bot principal (slug ${b.slug}, conta ${conta}). Fora do Git. Gerado em ${new Date().toISOString().slice(0, 10)} a partir do pacote -b (valores atuais).\n# Cada bot usa o próprio A2A_AGENT_SLUG. Anexe este arquivo SÓ a este bot no Grok.\n`;
    fs.writeFileSync(path.join(saida, 'envs', `.env.${b.slug}`), cab + env.replace(/^\n+/, ''));
  } else {
    console.warn(`sem ${origem}: .env de ${b.slug} NÃO gerado`);
  }
  console.log('ok', b.slug);
}

for (const f of ['frota/00_METODO_DA_FROTA.md', 'frota/05_MODELO_DO_BOT_DE_TAREFA.md', 'frota/06_LOGINS_DA_MAQUINA.md', 'frota/08_ACORDAR_SO_POR_WEBHOOK.md',
  'rotinas/README.md', 'GUIA_BANCO_DE_DADOS.md', 'LEIA_PRIMEIRO_GROK.md', 'aviso-do-metodo.txt']) {
  const o = path.join(raiz, f);
  if (fs.existsSync(o)) fs.copyFileSync(o, path.join(saida, 'contexto', path.basename(f)));
}
for (const f of ['processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md', 'processo/07_ORIENTACOES_DO_GABRIEL.md', 'processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md',
  'processo/09_METODO_COMPLETO_DE_EFICIENCIA.md', 'processo/10_HIERARQUIA_E_TERCEIRIZACAO.md', 'docs/integracoes/grok-webhook-como-funciona.md',
  'docs/integracoes/registro-de-tarefas-e-troca-de-contas.md']) {
  const o = path.join(repo, f);
  if (fs.existsSync(o)) fs.copyFileSync(o, path.join(saida, 'contexto', path.basename(f)));
}

fs.writeFileSync(path.join(saida, 'LEIA_PRIMEIRO.md'), `# Pacote dos 5 Grok Bots principais, método novo (${new Date().toISOString().slice(0, 10)})

**Este pacote tem chaves de verdade em \`envs/\`: fica só na sua máquina (fora do Git).**

## Método novo (ordem do Gabriel, 03/11/2026)
- **Proibida qualquer cronicidade**: nenhuma rotina por tempo, de nenhum tipo (sem cron, sem 5 min, sem diária).
- Cada bot tem **uma** rotina, "Observação <slug>", **só com gatilho de webhook**; é acordada pelo Atlas e pelo programa ouvinte (\`a2a ouvinte\`), e quando acordada observa todas as camadas abaixo e o programa instalado.
- Depois de criada a rotina, o Gabriel entrega URL e chave de cada uma; vão ao cofre (\`webhook-ciclo-<slug>\`) e se testa o disparo.

## O que tem aqui
- \`envs/.env.<slug>\`: ambiente de cada bot, com o \`A2A_AGENT_SLUG\` certo.
- \`prompts/<slug>.txt\`: mensagem de instalação do método novo + prompt de ativação, prontos para colar no chat do bot.
- \`contexto/\`: MDs de apoio.

## Para cada bot (repita 5 vezes; conta ${conta})
| Bot | Cole | Anexe |
|---|---|---|
${BOTS.map((b) => `| ${b.nome} | \`prompts/${b.slug}.txt\` | \`envs/.env.${b.slug}\` |`).join('\n')}

1. No Grok, na conta ${conta}, crie ou abra o bot com o nome da tabela.
2. **Anexe o \`.env\` do bot antes** (um por bot) e cole o conteúdo do \`.txt\` no chat dele.
3. O bot instala o programa de verdade, se registra, liga o ouvinte (Grok Machine) e cria a rotina só com webhook; ele cola a saída real de cada passo.
4. Você copia URL e chave da rotina de cada bot e as entrega para gravar no cofre. Aí se testa o disparo.
`);
console.log('pacote em', saida);
