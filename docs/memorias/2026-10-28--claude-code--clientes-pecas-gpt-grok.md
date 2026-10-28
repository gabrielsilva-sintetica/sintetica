# Seção Clientes: peças com GPT e Grok — memória do agente

- **Data:** 2026-10-28 · **Agente:** claude-code (chat "Painel | Clientes: peças com GPT e Grok") · **Projeto/branch:** painel-a2a, `feat/clientes-front-geradores` (MD `docs/diario/execucoes/C2d-clientes-front-geradores--MD_EXECUCAO.md`)

## 1. Estado em uma tela
- Feito e aplicado nas três telas (`/clientes`, `/clientes/<slug>`, `/clientes/crm`): 12 selos de marca (ChatGPT Images), 4 vazios (Grok Imagine), 8 ícones da esteira e das temperaturas (SVG em código, referência do Grok), componentes `features/clientes/pecas/` (`Icones`, `VazioDaSecao`, `MarcaDoCliente`).
- A branch do Antigravity (`feat/clientes-front-antigravity`, C2c, commit `9cb24cd`) já está juntada nesta (merge `755d81f`). Typecheck limpo; vitest 274/274.
- Não publicado: quem publica é o chat "Painel | Clientes e CRM" (merge desta branch e deploy).

## 2. Decisões e o porquê
- **Prompts no método Prompt-Lens** (Gabriel, 2026-10-28, com ênfase): parágrafo de direção + JSON Lock + `Avoid:` específico + até 5 tags; sem adjetivo de qualidade solto. O primeiro pedido ao ChatGPT saiu fora do método e foi descartado.
- Ícone de interface não se gera (contrato 11 §4): os 8 ícones são SVG escritos à mão; a folha do Grok serviu de referência (o "morno" foi ajustado por ela).
- Vazios: as artes do Grok substituíram os SVG que eu tinha desenhado (nada fica sem uso). Servidas em AVIF/WebP com fundo preto puro (curva com ponto de preto no nível do fundo) e `mix-blend-mode: screen`.
- Selos: dois pedidos de folha 3×2 com alfa no ChatGPT (1536×1024 rgba), recortados pelo alfa (~480 px) e servidos em 160/320 px; iniciais em HTML por cima; o selo sai de um hash do slug (`seloDoCliente`). Não são logos dos clientes.
- Frio: o azul solto `#9fb4d9` saiu; agora usa `--text-soft`, `--border-strong`, `--bg-raised`.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- O navegador do app não vinha logado no ChatGPT nem no Grok, e o Claude in Chrome estava desconectado: pedir o login ao Gabriel logo no começo.
- Download sem clique: ChatGPT → visualizador → Compartilhar → Copiar link; o `permalink` sai da resposta de `POST /backend-api/share/post/link` (`read_network_requests`); `bash baixar_gerado.sh gpt <permalink> <saida>`. Grok: ids pelos links `a[href*="/imagine/post/"]` da página; `baixar_gerado.sh grok <id>`.
- No Grok, o menu de proporção aberto engole o Enter: fechar com Escape antes de enviar. Em navegador compartilhado aparecem gerações de outras sessões na barra lateral: confira o pedido no título da aba.
- No ChatGPT, Enter envia: o pedido vai numa linha só (`tr '\n' ' '`).
- Digitar no terminal com acento via `curl -d` no Git Bash quebra a codificação: para dados de teste, usar `fetch` no Node.
- Coluna com rolagem: o cartão precisa de `flex-shrink: 0`, senão encolhe e corta conteúdo.
- Registro em `componentes`: `node agentes/grokbot/cli/bin/a2a.js registro gravar componentes --chave painel-clientes-<peça> --dados @<json> --tags <gerador>,painel-a2a,clientes`, com as variáveis `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` de `~/.sintetica/painel-supabase-a2.env.local`. `a2a progresso` aceita `--state` só em working, waiting, blocked, idle, limit_reached ou error.
- Capturas por Playwright: scripts no scratchpad da sessão (`capturar.mjs`, `capturar_vazios.mjs`), cookie `sintetica_session` em base64url.

## 4. Como continuar (próximos passos exatos)
1. Chat "Painel | Clientes e CRM": `git merge origin/feat/clientes-front-geradores` (já traz a C2c) e publicar.
2. Se o Antigravity fizer a C2e (`docs/diario/execucoes/C2e-prompt-antigravity-junto-com-geradores.md`), juntar a branch dele depois desta.

## 5. Pendências e riscos
- Dados de teste no Postgres local `crm-api-pg` (5 clientes com nomes reais e 7 prospects com negócio) foram criados por esta sessão; só local.
- Os gráficos do Antigravity ainda usam ícones do lucide (Filter, Flame): item 1 da C2e.

## 6. Ligações
`[[2026-10-28--antigravity--clientes-front-graficos-e-pecas]]`, `[[2026-10-28--claude-code--clientes-crm]]`, MD C2d, MD C2c, contrato 11, kit `aprendizado_frontend/toolkits/geracao-de-imagens/`.
