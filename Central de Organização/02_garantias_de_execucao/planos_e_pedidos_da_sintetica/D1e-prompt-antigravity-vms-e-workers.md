# D1e — Prompt para o Antigravity: páginas de VMs e de Workers (em paralelo com o Claude Code e o backend)

> Escrito pelo chat da galáxia (Claude Code) em 2026-10-30, a pedido do Gabriel: "na página onde você foca 100% em Colab, seja nossa página de VMs, para ver sobre máquinas do Colab, do Cloud Cursor, do Origin do Cloud Cursor; e como temos usado muito também as contas de navegador, visualizar numa outra página de 'Workers', que serão os múltiplos chats que vamos abrir em múltiplas guias de navegador de vários e vários agentes (tanto o próprio Grok no seu navegador quanto o navegador dos agentes que ele usa, por exemplo o navegador embutido do Claude) ... Quero que seja tudo real o que aparece". O Gabriel cola o bloco abaixo no chat do Antigravity.

**Quem faz o quê agora (para ninguém se atropelar):**
- **Claude Code (galáxia):** a galáxia vira a página inicial (`/`), o Centro de comando vai para `/comando`, a página de Agentes fica só com "Por projeto" e "Cartões", métricas de velocidade na página inicial, e os workers ganham a peça visual deles na galáxia (robôs/naves insectoides do GPT, loop no Grok).
- **Sessão do backend (Claude Code, branch `claude/testes-frota-cursor-vms-509970`):** rota `metrics/speed`, o Grok absorvendo os tempos, e os dados reais de VMs e Workers, com o contrato em `docs/integracoes/painel-vms-e-workers.md`.
- **Antigravity (você):** as páginas de VMs e de Workers abaixo.

---

Você é o chat do Antigravity do painel A2A da Sintetica. Nova rodada, **D1e: páginas de VMs e de Workers**, em paralelo com o Claude Code (front da galáxia) e com uma sessão de backend. Tudo o que aparecer nessas páginas é **dado real** da frota; nada de exemplo inventado (na juntada anterior a sua frota de reserva tinha projetos fictícios como "Valida AI" e "Pulsar Pay"; isso não pode acontecer).

**Base:** `git fetch origin && git merge origin/main` numa branch nova `feat/vms-e-workers` (a `main` está em `a2d39a5` ou mais nova). Leia antes: `apps/painel/features/agentes/frota/frota-api.ts` (tipos `AgenteDaFrota`, `tipo`, `onde`, `pai`, `projeto`, `execucao`, `ultimaMensagem`, `buscarFrota`, `useFrota`), `apps/painel/app/(painel)/colab/page.tsx` (a página atual do Colab), `docs/integracoes/colab.md`, `docs/integracoes/cursor.md` e, quando existir, `docs/integracoes/painel-vms-e-workers.md` (contrato que a sessão de backend está escrevendo; se ainda não existir, use só o que `GET fleet` já traz e deixe o ponto de encaixe marcado no seu MD).

**Dados de hoje (reais, de `GET fleet`):** VMs são os agentes com `surface` em `cloud_vm` ou `colab_vm` (tipos `cursor_cloud`, `colab`, `cloud_vm`); Workers são os agentes com `surface: 'browser'` (tipos como `gpt`, `gemini_web`, `grok` no navegador, navegador embutido do Claude). Cada um tem pai (o bot do Grok que o opera), projeto, estado, última execução e última mensagem.

**Tarefas (todas aplicadas na tela e conferidas; nenhuma regra de segurança):**
1. **Página `/vms` ("VMs")**, no lugar da página do Colab: uma seção por provedor (Colab, Cursor Cloud, Origin do Cursor), cada máquina com estado ao vivo, o que está rodando agora (`execucao.resumo`), projeto, bot do Grok que a opera, há quanto tempo, e o link para abrir onde ela roda quando houver. O conteúdo atual do Colab (sessões GPU, jobs, CUs) continua, como a seção do Colab. `/colab` redireciona para `/vms`. No menu (`packages/ui/src/lib/nav.ts`), troque só o item `colab` por `vms` ("VMs", descrição "Máquinas do Colab, do Cursor Cloud e do Origin") e o atalho `o` do `AppShell.tsx` para `/vms`.
2. **Página `/workers` ("Workers")**: os chats abertos em guias de navegador pelos agentes, agrupados por navegador (o do próprio Grok, os navegadores dos agentes, como o embutido do Claude), cada worker com o nome real do chat, a ferramenta (logo pelo `LogoDoAgente`), a conta, o agente pai, o estado, a última mensagem e o link da guia quando houver. Item novo `workers` no menu, logo depois de `vms`, na seção Operação, com ícone próprio.
3. **Identidade:** as duas páginas no visual do painel (contrato 09, `packages/ui`, `Seletor`/`s-segmento`, nunca `select` nativo), com os ícones vetoriais das peças onde fizer sentido (`components/pecas/IconeDaPeca`), estados vazios honestos ("nenhuma VM do Cursor agora") e celular e tablet conferidos (375 × 812 e 768 × 1024).
4. **Peças (Nano Banana, nível médio):** se precisar de ilustração de estado vazio ou de cabeçalho para VMs e Workers, gere no mini prompt-lens (8 blocos, bloco da marca fixo, negativo base), fundo transparente pelo `scripts/pecas/fonte_quadrada.py`, descritor em `assets-src/`. As peças de worker para a galáxia são do Claude Code (GPT + Grok): não precisa fazer.
5. Testes unitários das duas páginas com dados de `mapearFrota` (sem rede).

**Onde não mexer:** `apps/painel/features/agentes/frota/**`, `apps/painel/app/(painel)/page.tsx`, `apps/painel/app/(painel)/comando/**`, `apps/painel/app/(painel)/agentes/**`, `apps/painel/components/pecas/**` (só usar), `services/**` e `supabase/**` (backend é da outra sessão), e no `nav.ts` só os itens `colab`/`vms` e `workers`.

**Feito quando:** as duas páginas no ar no seu preview e conferidas em 1440, 768 e 375; `npm run typecheck` e `npx vitest run` limpos em `apps/painel`; commit e push na `feat/vms-e-workers`; MD de execução `docs/diario/execucoes/D1e-vms-e-workers--MD_EXECUCAO.md`; memória em `docs/memorias/`. Avise que terminou: o Claude Code junta na `main`.

---

## Atualização (mandar junto, ou logo depois do bloco acima)

A sessão de backend terminou a parte dela e está na `main` (`aad636b` ou mais nova): use **`GET compute?kind=vms|workers&project=&include_retired=true`** (rota nova da painel-api, `painel.list_compute`) como fonte das duas páginas, no lugar de filtrar `GET fleet` na mão. O contrato, com exemplos reais (provedor, estado, máquina, branch e repositório do Origin, navegador, host, guia, conta, agente comandante), está em `docs/integracoes/painel-vms-e-workers.md`. Workers podem ser comandados por qualquer agente (inclusive a sessão do Claude Code com o navegador embutido), registrados por `painel.upsert_worker`. Faça `git merge origin/main` antes de seguir.
