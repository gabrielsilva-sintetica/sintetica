# `checagens/` — o Spider aprende por arquivo

Cada incidente resolvido vira uma checagem aqui, sem mexer no núcleo. O Spider carrega todo `*.mjs` desta pasta (ou de `$SPIDER_CHECAGENS_DIR`) na partida e roda a cada ronda. Uma que quebra vira um achado de info e não derruba as outras.

```js
// checagens/exemplo-conta-do-cursor.mjs
export const nome = 'conta-do-cursor';
// ctx: { cfg, rpc, dossie, sondas, maquina }. Devolve [] ou achados: { gravidade: 'aviso'|'alerta'|'info', alvo, detalhe, conserto? }
export async function checar({ dossie }) {
  const a = (dossie?.agentes ?? []).find((x) => x.slug === 'cursor-cloud');
  return a && a.execucoes.limite >= 2 ? [{ gravidade: 'aviso', alvo: a.slug, detalhe: 'Cursor Cloud bateu o limite duas vezes: usar a máquina do Grok' }] : [];
}
```
Depois de acrescentar a checagem, acrescente a linha em `agentes/spider/TREINAMENTO.md` e em `src/playbook.mjs` (R11).

## O que já existe (cada uma nasceu de um incidente)
| Arquivo | Incidente |
|---|---|
| `servicos-da-vps.mjs` | serviço da VPS (painel-api, agente, Diretor, timers) parado sem ninguém ver |
| `repos-atualizados.mjs` | `atualizar-repos.timer` parado: VPS rodando árvore velha (playbook `deploy-arvore-velha`) |
| `claude-code-logado.mjs` | login do Claude Code da VPS cair (o modo conserto e os Diretores dependem dele) |
| `fly-token-no-ambiente.mjs` | `FLY_API_TOKEN` exportado quebrando o flyctl (playbook `fly-unauthorized`) |
| `migrations-numeracao.mjs` | duas migrations com a mesma versão (aconteceu com a 320000, 30/10) |
| `worktrees-de-conserto.mjs` | conserto do Spider interrompido deixando worktree parada |
Cada arquivo exporta também uma função pura (`interpretar`, `avaliar`, `repetidas`, `exportaToken`) testada em `test/auditor.test.mjs`.
| `cache-do-agente.mjs` | agente da VPS com `cache_ttl` "5m" (BASE expirava e a conversa seguinte pagava ~US$ 0,57); mudança de `base_sha`/`ferramentas_sha` entre boots; deploys em rajada com conversa fria, com a causa atribuída (31/10) |
| `modelos-por-tarefa.mjs` | orientação do Gabriel (31/10): Haiku lê, Sonnet executa, Opus só no difícil; aponta Opus no chat, Opus lendo e Opus acima de 50% do gasto do dia (`painel.uso_por_modelo`; função pura `avaliar`) |
| `pool-do-banco.mjs` | 31/10: pooler do Supabase (15 vagas em modo sessão) lotou e o painel cancelou consultas; avisa a partir de 12 conexões e com transações paradas (`painel.saude_conexoes`; função pura `avaliar`) |
| `repo-pelo-cursor.mjs` | regra do Gabriel (31/10): repositório pelo Cloud Cursor e pelo Origin; conta em 24 h as leituras diretas do Vega contra as do Cloud Cursor (`painel.repo_pelo_cursor_uso`; função pura `avaliar`) |
| `receitas-das-frentes.mjs` | pedido do Gabriel (31/10): o que funciona em cada frente vai para o Spider ou a Distilla; aponta memória recente que nenhum dos dois cita (função pura `semReceita`) |
| `maquina-viva.mjs` | máquina viva da galáxia (31/10): ciclo parado há mais de 10 h, corpo que não saiu (fábrica, Oficina GPT, pirâmide) e corpo sem família na fábrica; lê `~/.sintetica/maquina-viva/estado.json` (função pura `avaliar`) |
| `aviso-do-metodo.mjs` | 01/11: o método do leitor (processo/08 e 09) tem de estar em prompts, BASE e programas; uma vez por dia confere o marcador em cada lugar e a função `comAviso` nos programas (função pura `avaliar`) |
