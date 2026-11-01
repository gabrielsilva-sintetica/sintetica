# remodelagem-pela-vps — remodelar o front-end de um produto inteiro com a frota do Claude Code da VPS

> Sobe para: [toolkits](../README.md). Primeiro uso: Admin da IOCUS Park, 31/10/2026 (memória
> `docs/memorias/2026-10-31--claude-code--iocus-admin-remodelagem.md`). MD de execução:
> `docs/diario/execucoes/IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md`.

## O que é
Um orquestrador bash (`orquestrador.sh`) e seis briefs (`briefs/`) que rodam numa sessão tmux da VPS e
remodelam o visual de um app web inteiro, sem perder função, em três ondas de chats `claude -p`:

| Onda | Chat | Branch | Faz |
|---|---|---|---|
| 1 | Fundação visual | `<base>-fundacao` | contrato de design a partir do brandbook (`admin/docs/DESIGN_REMODELAGEM.md`), tokens, `ui/*`, casca, login, início |
| 1 | Ateliê de elementos | `<base>-elementos` | ilustrações, fundos, padrões e animações SVG; raster pela Oficina GPT, Real-ESRGAN da VPS; manifesto `public/brand/ELEMENTOS.md` |
| 1 | Bancada de teste | `<base>-bancada` | backend e Supabase **locais** com semente + roteiro Playwright de todas as rotas (1440/768/375, claro/escuro, console, HTTP ≥ 400, fluxos), rótulo `antes` |
| 2 | Telas (N chats, grupos disjuntos de rotas) | `<base>-<grupo>` | cada grupo no contrato; não tocam `ui/`, `layout/`, `globals.css` |
| 3 | Integração e conferência | `<base>` | merge da main, promoção à base do repetido, polimento 375/768/1440, bancada `depois` × `antes`, registro de reversão consolidado |

## Por que funciona (o que o primeiro uso provou)
- **Base antes das telas:** a Fundação remapeou as cores do Tailwind para a marca, então ~300 usos nas telas herdaram a
  marca e o contraste sem edição; os chats de tela partiram de um contrato escrito.
- **Grupos disjuntos:** zero conflito de merge entre três chats em paralelo.
- **Bancada com dado de semente** em vez de produção: prova "nenhuma função parou" sem senha real (50/50 rotas, 64/64
  passos, 0 achados novos; tirou 5 rolagens laterais pré-existentes).
- **Registro por chat** (`REGISTRO_<slug>.md`, um arquivo por chat para não conflitar) consolidado no fim em
  `REGISTRO_DE_MUDANCAS.md` (voltar tudo, por área, por commit).
- **Retomada sem parar:** estado lido da última linha `result` do stream-json; sem `success`, espera 10 min e
  `--resume` (limite da assinatura); verificação vermelha volta ao mesmo chat (`repara`).
- Tempo real no primeiro uso: ~2 h do início ao fim (Fundação 25 min; telas ~50 min em paralelo; integração 43 min).

## Como reaproveitar
1. Clone o repositório do produto na VPS (`~/build/<frente>/repo`); credencial do Git por arquivo 600 lido pelo
   `credential.helper` (nunca na URL do remote).
2. Ajuste nos briefs: produto, caminhos (`admin/`), fontes de marca, grupos de rotas (`ESCOPO` no orquestrador), o comando
   de build com variáveis públicas, onde publica e como voltar.
3. Linha de base verde antes (`tsc`, testes, build) e anote no MD de execução.
4. `tmux new-session -d -s <frente> "bash ~/build/<frente>/orquestrador.sh"`; acompanhe `logs/orquestrador.log`.
5. No fim, publique direto, sem esperar OK e **sem PR**. Ordem do Gabriel em 31/10: "Faz merge, push e deploy, não pedi para esperar confirmação minha!" e "se eu quiser PR eu peço!".
   - O último chat da frota faz `git merge --no-ff` da branch na `main` e `git push origin main` com o usuário do cliente.
   - Ele acompanha o deploy até `success` e confere a produção.
   - Depois avisa o dono do que foi publicado e de como voltar.
   - Modelo: `funcionalidade-nova/eventos-6-paginas/publicacao.md` e `onda3.sh`, que encadeiam check-up, polimento e publicação.

## Reuso: funcionalidade nova no mesmo produto (`funcionalidade-nova/`)
O Gabriel aprovou esse jeito em 31/10, na frase dele: "Esse reuso do orquestrador é bem o tipo de coisa que quero".
- **O que é:** o mesmo orquestrador, enxugado para uma frente criativa nova sobre o produto já remodelado. O primeiro uso foi a **Planta dos salões** do Admin IOCUS, a visualização interativa de Salões e Mesas a partir da planta baixa real e dos prints da equipe.
- **O que se reaproveita sem mudar nada:** as funções do orquestrador original (`worktree`, `estado`, `roda`, `chat`, `verifica`, `repara`, `mescla`), a bancada e o `_comum.md` da remodelagem, que o `_comum.md` da frente cita por seção em vez de copiar.
- **O que muda por frente:**
  - pasta própria (`~/build/<produto>/<frente>/`, com `insumos/`, `briefs/`, `logs/` e as worktrees `wt-*`), para não colidir com os logs nem com as sessões da frente anterior;
  - a branch de integração (`feat/<produto>-<frente>`);
  - a lista de chats.
- **As ondas:**
  - Onda 1, em paralelo: **Motor** (componente visual por props tipadas, sem dado), **Dados** (regras lidas do backend com arquivo e linha, mais hooks por adição) e **Ateliê** (peças e animações).
  - Onda 2: **Tela**, que monta tudo, encaixa nas seções existentes e confere na bancada.
- **Insumos do dono:** imagens, plantas e prints vão por `scp` para `insumos/`. O `_comum.md` descreve o que tem em cada um e diz que a regra do código vale mais que a frase do print.
- **Ajuste do pedido antes de lançar:** mensagens novas do dono entram nos briefs (seção "Onde vive", "toda informação das telas X e Y vai para a visualização"). Ajustar antes custa menos que matar e retomar.
- **Convívio com outra frota na mesma VPS:** use outra porta para o `next start` (3102) e compartilhe o Supabase e o backend da bancada sem parar nem resetar.
- **Lançar:** `tmux new-session -d -s <produto>-<frente> "bash ~/build/<produto>/<frente>/orquestrador.sh"`.
- **Segundo uso, a reorganização de Eventos do Admin IOCUS** (`eventos-6-paginas/`): 11 páginas viraram 6, com 5 chats em paralelo, um por página nova, e a Integração no fim. Cada chat é dono das rotas antigas que junta e as transforma em redirecionamento. A barra lateral e a conferência antes × depois ficam com a Integração.
- **O orquestrador se monta por código, a partir do anterior.** Ao recortar o texto, procure o marcador numa linha sozinha (`\n# Onda 1\n`), nunca a primeira ocorrência. No primeiro uso, o comentário do cabeçalho também tinha "# Onda 1", e as funções sumiram: deu `worktree: command not found` e a sessão morreu em silêncio. Depois de lançar, confira `tmux ls` e o `orquestrador.log`.

## Painel e Vega: o relator (`funcionalidade-nova/relator-vega.mjs`)
O Gabriel pediu, em 31/10: "Garanta também o envio para o VEGA dessa execução e todos os detalhes, devidamente no Supabase, para que eu possa ver por lá a execução e ir testando".
- **Como roda:** em tmux ao lado do orquestrador: `node relator-vega.mjs <pasta-da-frente> <config.json>` (exemplo em `relator.exemplo.json`).
- **O que faz a cada 2 minutos, pelo CLI `a2a`:**
  - grava a demanda do projeto do cliente, com status, link do preview e quantos chats concluíram;
  - grava uma tarefa por chat, com status, progresso, branch, sessão, commits, o brief como descrição e "fazendo agora", que é a última fala do chat tirada do stream-json;
  - grava um `progresso` por linha nova do orquestrador;
  - envia a branch de integração ao GitHub quando ela anda e pega o link do preview na API de deployments do GitHub;
  - no `FIM`, envia os MDs de entrega como continuidade.
- **Na VPS, antes do primeiro uso:**
  - `npm ci` em `agentes/grokbot/cli`; sem isso falta o `ajv`.
  - `a2a registrar --slug claude-code-vps --kind claude_code`.
- **Formato do progresso:** o campo `state` aceita `working|waiting|blocked|idle|limit_reached|error` e o campo `tool` aceita `claude_code`. Um `evento` solto sem esses campos é recusado.

## Onda 3 e frentes paralelas (Eventos IOCUS, 31/10)
- **Cadeia da onda 3** (`eventos-6-paginas/onda3.sh`): Check-up completo → Polimento imersivo (animações com sentido e conexões entre páginas) → **Regressão de integrações** (contrato Admin × backend, pagamentos por webhook simulado, totem de Avatar, NFC com agente fictício) → Publicação direta. A regressão é um chat próprio que prova que nada quebrou, em vez de confiar só no polimento.
- **Agente fictício de NFC** (`eventos-6-paginas/nfc/`): servidor WebSocket que fala o contrato do NFC, para testar leitura, gravação e erro sem leitor físico na VPS. O que exige leitor real vai para a lista "conferir no balcão".
- **Frente NFC paralela** (`nfc/nfc.sh`, `nfc.md`): worktree própria a partir da `main`, uma só sessão, termina na verificação verde e deixa a publicação (e a migration aditiva aplicada antes, se houver) para o controle. Pede pesquisa antes de codar, aceleração sem mudar contrato, trilha, aparelho de origem na auditoria e catálogo de estações.
- **Pesquisa funda no brief de NFC** (adendo do Gabriel, 31/10: "pesquisar bem online, ler Reddit, ler repositórios completos, melhorar o máximo possível"): o brief lista subs e fóruns, repositórios para clonar e ler por inteiro, fontes oficiais, e pede licença de cada repositório e o ranking ganho × risco × esforço. Para o Reddit, que bloqueia o `WebFetch`, vale `old.reddit.com/<caminho>.json`, `curl` com User-Agent de navegador ou o Playwright.
- **Mudar o pedido de um chat que já está rodando:** acrescente uma seção de adendo ao brief e mude no script o prompt de retomada (`--resume`) para mandá-lo reler o adendo. **Nunca use `pkill -f` com um padrão que aparece na própria linha do `ssh`:** o shell remoto se mata (exit 255) e o resto do comando não roda.
- **Publicador contínuo e o limite de builds da Vercel:** merge na `main` a cada 2 minutos gerou dezenas de deploys e a conta bateu o limite (`Deployment rate limited — retry in 24 hours`); o site ficou no último deploy bom. Prefira publicar em lote (a cada etapa concluída ou a cada 20 minutos) e só se houver mudança de código do app. Commit só de docs também gasta build.
- **Ordem do orquestrador:** `wait` e mescla seguem a lista; um chat pronto fica parado atrás de um lento. O publicador deve mesclar qualquer branch cujo chat terminou, não esperar a ordem.
- **Sessões com `Exit code 137`:** muitas compilações ao mesmo tempo matam as sessões. Limite a 3 chats com build em paralelo; o monitor de vida e memória avisa.
- **Usuário do Git por projeto:** `gh auth switch --user <conta>` antes de qualquer `git`/`gh` (IOCUS = `iocusapp`; Sintetica = `gabrielsilva-sintetica`).
- **Carga da VPS:** várias compilações em paralelo mataram sessões com "Exit code 137". O monitor de vida avisa quando a memória livre cai abaixo de 3 GB.

## Falhas conhecidas
| Sintoma | Causa | Saída |
|---|---|---|
| `git fetch` do repo do cliente dá "Repository not found" | conta ativa do `gh` é outra | `gh auth token --user <conta>` no cabeçalho da chamada |
| Mudar o pedido no meio | `claude -p` não recebe mensagem nova | matar o tmux, reescrever briefs e retomar cada chat com `--resume` e um prompt de adendo (o v2 deste kit já faz) |
| `seed.sql` do repo quebra nas migrations atuais | semente desatualizada | a bancada usa cópia corrigida fora do Git |
| Ilustração com 0 px | `[&_img]:w-auto` sobre SVG só com `viewBox` | componente de estado respeita `width` |
| Preview da Vercel responde 302 | proteção de deploy do time | o dono entra com a conta da Vercel do time |
| `bash: unexpected EOF` ao mandar briefs por heredoc dentro de `ssh ... 'bash -s' <<'EOS'` | aspas e crases do markdown quebram o heredoc aninhado | escrever os briefs localmente e mandar por `scp`; `sed -i 's/\r$//'` na VPS |
