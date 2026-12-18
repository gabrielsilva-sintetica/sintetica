// Teste vivo curto das contas da API: uma chamada mínima (Haiku, 8 tokens) por chave e a comparação da organização
// que a Anthropic devolve no cabeçalho `anthropic-organization-id`. Esperado: Vega = Spider (conta nova) e ≠ Distilla.
// Uso: node services/agente/scripts/conta-viva.mjs [arquivo.env ...]   (ex.: ~/.sintetica/painel-prod.env /etc/spider/spider.env)
// Só imprime nomes, o fim da id da organização e o status; nunca o valor de uma chave.
import { existsSync, readFileSync } from 'node:fs';

const NOMES = { ANTHROPIC_API_KEY_VEGA: 'vega', ANTHROPIC_API_KEY_SPIDER: 'spider', ANTHROPIC_API_KEY: 'distilla' };
const chaves = {};
for (const arq of process.argv.slice(2)) {
  if (!existsSync(arq)) continue;
  for (const linha of readFileSync(arq, 'utf8').split(/\r?\n/)) {
    const i = linha.indexOf('=');
    const nome = i > 0 ? linha.slice(0, i) : '';
    if (NOMES[nome] && !chaves[NOMES[nome]]) chaves[NOMES[nome]] = linha.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
}
const orgs = {};
for (const [conta, chave] of Object.entries(chaves)) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': chave, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 8, messages: [{ role: 'user', content: 'Responda só: ok' }] }),
  });
  const corpo = await r.json().catch(() => ({}));
  orgs[conta] = r.headers.get('anthropic-organization-id');
  console.log(`${conta}: status ${r.status}, org …${String(orgs[conta]).slice(-6)}, uso ${JSON.stringify(corpo.usage ?? {})}`);
}
const nova = orgs.vega ?? orgs.spider;
const falhas = [];
if (!orgs.vega) falhas.push('sem a chave do Vega');
if (orgs.vega && orgs.spider && orgs.vega !== orgs.spider) falhas.push('Vega e Spider estão em organizações diferentes');
if (nova && orgs.distilla && nova === orgs.distilla) falhas.push('a conta nova é a mesma da Distilla');
console.log(falhas.length ? `FALHA: ${falhas.join('; ')}` : 'OK: Vega e Spider na conta nova, separada da Distilla');
process.exit(falhas.length ? 1 : 0);
