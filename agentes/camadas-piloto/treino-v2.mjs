// Treino v2 do VEGA gerenciado: skill do método ganha os processos 08 (leitor) e 10 (hierarquia e terceirização);
// esforço do modelo vai para médio, como o processo/09 §D define para o Vega.
import Anthropic, { toFile } from '@anthropic-ai/sdk';
import fs from 'node:fs';
const c = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY_VEGA });
const est = JSON.parse(fs.readFileSync('estado.json', 'utf8'));
const R = '/srv/sintetica/sintetica/processo';
const nome = 'metodo-do-gabriel';
const extras = ['06_REGRAS_DO_GABRIEL_NA_INTEGRA.md', '07_ORIENTACOES_DO_GABRIEL.md', '08_METODO_DO_LEITOR_E_DOS_AVISOS.md', '09_METODO_COMPLETO_DE_EFICIENCIA.md', '10_HIERARQUIA_E_TERCEIRIZACAO.md'];
const files = [await toFile(fs.createReadStream(`skills/${nome}/SKILL.md`), `${nome}/SKILL.md`, { type: 'text/markdown' })];
for (const f of extras) files.push(await toFile(fs.createReadStream(`${R}/${f}`), `${nome}/${f}`, { type: 'text/markdown' }));
const v = await c.skills.versions.create(est[`skill_${nome}`], { files });
console.log('skill nova versão', v.version ?? v.id);
const atual = await c.beta.agents.retrieve(est.agente);
const a = await c.beta.agents.update(est.agente, { version: atual.version, model: { id: 'claude-haiku-5-5', effort: 'medium' } });
est.versao = a.version; fs.writeFileSync('estado.json', JSON.stringify(est, null, 2));
console.log('agente versão', a.version, JSON.stringify(a.model), 'skills', JSON.stringify(a.skills));
