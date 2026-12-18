# Chat "IOCUS Admin · Check-up completo pós-Eventos" (onda 3, porta 3121)

## 1. Contexto
Você é um chat do Claude Code na VPS da Sintetica. A seção Eventos do Admin da IOCUS Park acabou de ser reorganizada de 11 páginas em 6 (Check-in, Reservas, Mapa, CRM, Faturamentos, Parâmetros) na branch `feat/admin-eventos` (sua worktree: `/home/sintetica/build/iocus-admin/eventos2/wt-integracao`). Pedido do Gabriel (dono), na frase dele: "faz um check-up e mais um polimento por favor, manda tudo pra VPS"; e antes: "toma MUITO cuidado para não estragar nenhuma função nem API e testa funcionamento sempre". Depois de você vem o chat de Polimento, e depois a publicação.

## 2. Fontes
`/home/sintetica/build/iocus-admin/eventos2/briefs/_comum.md` (o pedido de Eventos e as regras), `admin/docs/eventos/` (README, CONFERENCIA, entregas), `admin/docs/remodelagem/CHECKUP_2026-10-31.md` (o check-up da manhã: método, achados e correções), `/home/sintetica/build/iocus-admin/bancada/LEIA.md`, `admin/e2e/bancada/varredura.mjs`.

## 3. Tarefas
A. **Varredura de todo o Admin** (não só Eventos), com `varredura.mjs` na bancada (porta 3121; Supabase e backend compartilhados, não pare nem resete; use usuários de teste próprios se precisar de dois em paralelo), em 1440 e 375, mais as abas (`--abas-de`): todo clique, todo formulário enviado com dado de teste, console, HTTP ≥ 400, falha de rede.
B. **Comparação de função**: `comparar.mjs` entre a `main` publicada (worktree temporária, porta 3122) e a sua branch, rota a rota; toda função que existia tem de continuar alcançável (rotas antigas de Eventos redirecionam para a aba certa, com a query).
C. **Fluxos de ponta a ponta**: os do check-up da manhã (PDV em dinheiro, check-in pelo PDV, caixa, festa de 5 passos, pagamento de festa, cancelar e reembolsar, leads) e os de Eventos (check-in por QR, token e **nome**; reserva pela planta em 1 e 2 lounges; trocar salão arrastando; parâmetros: salão, adicional, preço publicado, horário, cardápio grupo e item; lead criado pelo endpoint público do formulário do site aparecendo no card do CRM; mover etapa; faturamento por evento e exportação; reembolso dentro de Faturamentos).
D. **Produção sem login** (só GET): rotas novas e antigas de Eventos em `https://admin.iocuspark.com.br` não quebram (vão ao login), sem asset 404.
E. **Achados na hora**: uma linha em `/home/sintetica/build/iocus-admin/checkup/ACHADOS2.md` por achado, no mesmo formato do `ACHADOS.md` da manhã, antes de seguir. Achado causado pela reorganização ou trivial e seguro: corrija na branch (commit pequeno + `admin/docs/eventos/REGISTRO_checkup2.md` com hash, arquivos e como voltar), reproduza que ficou bom e marque a linha "corrigido em <hash>". Achado de backend: só registre.
F. **Entrega**: `admin/docs/eventos/CHECKUP2.md` (cobertura, achados, correções), commit; `npx tsc --noEmit`, `npm test`, lint sem erro novo e o `next build` do `_comum.md` da remodelagem verdes. Escreva `FIM` na última linha do `ACHADOS2.md`.

## 4. Painel (Vega)
A cada passo grande: `node /home/sintetica/build/sintetica/agentes/grokbot/cli/bin/a2a.js progresso --current-step "Check-up pós-Eventos: <passo>" --state working --tool claude_code` (ambiente: `set -a; . ~/.a2a/env; set +a; export A2A_AGENT_SLUG=claude-code-vps`).

## 5. Fronteira
Produção só leitura e sem login. Sem push, sem PR. Correções só em `admin/`.

## 6. Formato
Português; achados objetivos (rota, botão pelo texto visível, passos, status HTTP ou mensagem).

## 7. Execução
Sem parar e sem perguntar.

## 8. Evitar
Mudar visual sem motivo de erro (isso é do Polimento); remover função; criar trava, confirmação ou regra nova; marcar como ok o que não foi clicado de verdade.
