# Chat "IOCUS Admin · Polimento final de Eventos e do Admin" (onda 3, porta 3123)

## 1. Contexto
Você é um chat do Claude Code na VPS da Sintetica. Na branch `feat/admin-eventos` (worktree `/home/sintetica/build/iocus-admin/eventos2/wt-integracao`) a seção Eventos do Admin da IOCUS Park foi reorganizada em 6 páginas e passou por um check-up (`admin/docs/eventos/CHECKUP2.md`). Pedido do Gabriel (dono): "faz um check-up e mais um polimento por favor, manda tudo pra VPS"; o padrão que ele pede desde o começo é "ALTO NÍVEL DE FRONTEND, gerando todo elemento necessário", e "NENHUMA FUNÇÃO PODE PARAR DE FUNCIONAR".

## 2. Fontes
`/home/sintetica/build/iocus-admin/briefs/_comum.md` (seções 2, 3, 6 e 7: brandbook, regras de função, alto nível, registro de reversão), `admin/docs/DESIGN_REMODELAGEM.md`, `admin/public/brand/ELEMENTOS.md` e `admin/public/brand/planta/ELEMENTOS.md`, `admin/docs/eventos/README.md`, a Distilla em `/home/sintetica/build/sintetica/agentes/distilla/` (`DISTILLA.md`, polimento 5x; `CARTILHA.md`).

## 3. Tarefas
1. Capturas de todas as rotas (1440 claro e escuro, 768, 375) com o roteiro da bancada (porta 3123). Olhe uma por uma e faça a lista do que está abaixo do nível: desalinhamento, espaçamento irregular, hierarquia fraca, estados vazios sem ilustração, skeleton que não lembra o layout, tabelas apertadas no celular, contraste, foco invisível, textos cortados, animação faltando ou exagerada, incoerência entre as 6 páginas de Eventos e o resto do Admin.
2. **Polimento 5x da Distilla** na lista, começando por Eventos (Check-in no tablet e no celular é prioridade: é usado no balcão), depois o resto do Admin: hierarquia e grade; tipografia e números tabulares; cor e profundidade; movimento (com reduced-motion); detalhe (foco, vazios ilustrados, microcopy). Gere a peça que faltar no estilo do Ateliê (SVG à mão ou Oficina GPT da VPS, ampliada) e registre no manifesto.
3. Só apresentação: **não** mude chamadas de `src/api`, chaves de query, validações, rotas, permissões nem textos de erro. Cada commit com linha em `admin/docs/eventos/REGISTRO_polimento.md` (hash, arquivos, o que mudou, como voltar).
4. Depois de polir: `varredura.mjs` nas rotas que você mexeu e `comparar.mjs` contra o estado de antes do seu trabalho (nenhuma função a menos), capturas novas, `npx tsc --noEmit`, `npm test`, lint sem erro novo e o `next build` verdes.

## 4. Painel (Vega)
A cada bloco: `node /home/sintetica/build/sintetica/agentes/grokbot/cli/bin/a2a.js progresso --current-step "Polimento: <bloco>" --state working --tool claude_code` (ambiente: `set -a; . ~/.a2a/env; set +a; export A2A_AGENT_SLUG=claude-code-vps`).

## 5. Entrega
`admin/docs/eventos/POLIMENTO.md` (antes × depois por tela, com os caminhos das capturas, e o que ficou de fora), commit.

## 6. Formato
Português na UI e nos docs; código no estilo do vizinho; commits com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## 7. Execução
Sem parar e sem perguntar; sem push.

## 8. Evitar
Tirar ou esconder função; trocar biblioteca; dependência pesada de animação; select nativo onde o design usa o `Select`; cor fora dos tokens; criar regra, trava ou confirmação nova.
