# CONTINUIDADE — retomada na próxima conta (limite de 5 h)

> **Escrito em:** 2026-10-31 (madrugada) pelo chat "Continuidade" (Claude Code, `C:\dev\Sintetica`), a pedido do Gabriel, antes de bater o limite da conta. **Lê-se primeiro** quando a próxima conta abrir. Só nomes de variáveis, nunca valores (R5).
> Relatório de Git no fim. Chat novo = nome novo (R12): a conta nova **não reaproveita** os nomes antigos; abre chats com os nomes da coluna "Nome do chat novo" abaixo.

## 0. Como retomar em uma frase
Abrir o Claude Code na pasta `C:\dev\Sintetica`, colar o prompt de retomada (entregue no chat do Gabriel; resumo na seção 6), e o agente de controle lê este MD, confere o Git, e abre um chat por linha da tabela da seção 2 que estiver "retomar".

## 1. Base que já está no ar (não refazer)
- Painel A2A no ar (Vercel `https://sintetica-painel-olive.vercel.app`, Fly API `painel-api` por `infra/deploy.sh`, Supabase por `supabase db push` / `psql`). Conferir sempre a tela no ar em 1440 e 375, e lembrar do service worker do PWA (adicionar `?v=N`).
- Concluído e conferido no ar: Clientes e CRM (C2, C2h campos, C2i CRM agêntico, C2g pesquisa das 12 empresas), WhatsApp comercial (C3) e carta de navegação, Propostas e contratos (C4, proposta pela frota no Fly v53), Central de Comando (Fly v57), Método de eficiência + backend do Spider (Fly v60), Vega com voz, cache e modelos, Distilla, Edwin, Receita/BrasilAPI, cofre de acessos, ouvinte da fila do Grok.
- Memórias de tudo isso: `docs/memorias/README.md` (índice) e as de 2026-10-28 a 2026-10-31.

## 2. Chats que estavam em execução e o que cada um deixa para a próxima conta
Id de sessão = Claude Code desta conta (só serve nesta conta; na próxima conta abrir chat novo com o brief).

| Chat (id nesta conta) | Estado em 31/10 | Onde está o trabalho | MD de retomada | O que falta (retomar?) |
|---|---|---|---|---|
| **Spider: peças e animações** (`local_c564e8c4`, branch `claude/spider-arte-855a66`, pai dos 4 chats UNI) | Mapa do Spider rodada 2 no ar (zoom 0,025×–14×, sem texto fixo, arte com alfa, estação do Spider como primeiro portal). Árvore limpa. Escreveu `UNI-universo-visao-e-chats.md` e abriu os 4 chats UNI | `main` (origin) | `SPA-spider-arte--MD_EXECUCAO.md`, `SPV-spider-vps--MD_EXECUCAO.md`, `UNI-universo-visao-e-chats.md` | Conferir o rádio falando ao aproximar ao vivo; VPS sem SSH nesta sessão (ver FILA-VPS). **Retomar: sim, como dono do mapa e do contrato dos portais** |
| **Universo: página única dos ambientes** (`local_3032bba0`, `claude/universo-motor-2e8d36`) | Recém-aberto: ainda sem commit próprio nem MD (árvore igual à origin) | worktree `.claude/worktrees/universo-motor-2e8d36` | criar `UNI-universo-motor--MD_EXECUCAO.md` (brief em `UNI-universo-visao-e-chats.md` §2–3) | Tudo: `/universo`, motor de câmera, contrato de ambiente e portal (`docs/integracoes/universo.md`). **Retomar: sim** |
| **Transições: software e videogame** (`local_9375c9a1`, `claude/transicoes-jogo-1f1f5a`) | Recém-aberto, sem MD | worktree `transicoes-jogo-1f1f5a` | criar `UNI-transicoes--MD_EXECUCAO.md` | Camada de transição do shell, hiperespaço, HUD, som. Conversa com o Universo. **Retomar: sim** |
| **App Windows** (`local_2d57ee53`, `claude/app-windows-92b274`) | Recém-aberto, sem MD | worktree `app-windows-92b274` | criar `UNI-app-windows--MD_EXECUCAO.md` | Instalador desktop do Painel, atualização, botão de download; escreve primeiro o contrato "como o app carrega o painel". Sem compra de certificado. **Retomar: sim** |
| **App Android** (`local_19703ab0`, `claude/app-android-e200d3`) | Recém-aberto, sem MD | worktree `app-android-e200d3` | criar `UNI-app-android--MD_EXECUCAO.md` | APK que substitui o PWA, mesmo botão; reaproveita o contrato do App Windows. Sem loja paga. **Retomar: sim, depois do contrato do Windows** |
| **Galáxia: polimento máximo** (`local_985a7e4e`, `claude/galaxia-polimento-9049e4`) | Faltam peças novas de arte (item 7), publicar e conferir (8), memória (9). Cinturão de asteroides e tela cheia prontos em commit `5849111` (**agora no GitHub**) | worktree `galaxia-polimento-9049e4`; **6 arquivos sem commit** (ver §3) | `GAL-galaxia-polimento--MD_EXECUCAO.md` (copiado para a main) | Itens 7 a 9. **Retomar: sim** |
| **Galáxia: lógica de posições e mobile** (`local_6714a232`, `claude/galaxia-posicoes-56cfa1`) | Posições com porquê no ar; agora trabalha "visualizações no celular" (`mobile-visualizacoes--MD_EXECUCAO.md`). **10 arquivos staged sem commit** | worktree `galaxia-posicoes-56cfa1` | `galaxia-posicoes--MD_EXECUCAO.md`, `mobile-visualizacoes--MD_EXECUCAO.md` | Terminar medição de estouro em 375/768, testes e publicar. **Retomar: sim** |
| **Fila de pedidos painel → VPS** (`local_5865cf4c`, `claude/fila-vps-executor-ae6205`) | Código pronto e **no GitHub** (`origin/claude/fila-vps-executor-ae6205`, último `d621d16`): fila, roteador claude/agy, estudo diário do Spider. **Não instalado na VPS** | branch na origin | `FILA-VPS--MD_EXECUCAO.md`, memória `fila-vps-e-executor.md` | Instalar na VPS (passos no MD: migration `20261030350000_painel_fila_vps.sql`, build, `instalar-vps.sh`), `infra/deploy-web.sh`, 2 pedidos de teste, juntar na main. **Retomar: sim; precisa de SSH/IP da VPS (variáveis de `~/.sintetica/`)** |
| Método de eficiência e Spider (`local_e41e077b`, parado) | Concluído: B, C, D, E, Spider no ar (Fly v60), higiene de pastas | `main` | `MET-metodo-eficiencia--MD_EXECUCAO.md` | Nada urgente; ruído a afinar em `ritual_sem_md_de_execucao` |
| Spider auditor 24h (`local_2909b024`, parado) | Checagem de cache-do-agente commitada (`b478a72`) | branch `claude/spider-auditor-vps-9b9845` | `SPV-spider-vps--MD_EXECUCAO.md` | Auditor depende da fila na VPS |
| Painel \| Clientes: campos / Edwin (`local_c1a69997`, parado) | C2h no ar; `feat/edwin` | `main` | `C2h-clientes-campos--MD_EXECUCAO.md`, `EDWIN--MD_EXECUCAO.md` | Oportunidade de expansão: formato ainda não escolhido pelo Gabriel |
| Vega: cache da API (`local_e4731344`, parado) | 2ª rodada de eficiência feita (cache 5 min na VPS, catálogo de softwares) | branch `claude/nervous-feynman-dec2df` | memória `cache-e-modelos-do-vega` | Rodar `cache:atualizar` e `memoria:indexar` a cada versão; indexação do Gemini recusou o lote de embeddings |
| Propostas (`local_0ce32320`, parado) | Proposta pela frota no ar; DOIZ pedida (`SIN-P-2026-004 v1`, versão `94c92c28`) e ainda sem entrega conferida | `main` | `C4-propostas-e-contratos--MD_EXECUCAO.md` | Ver a DOIZ entregue; razão social e CNPJ da DOIZ; itens [novo] do método para o Gabriel decidir |
| Central de Comando (`local_1b06395f`, parado) | No ar (Fly v57); constelação do Vega retirada do herói | `main` | `CC-central-de-comando--MD_EXECUCAO.md` | Nada urgente |
| VPS setup (`local_b250c146`, controle da VPS, parado) | Spider auditor e fila nasceram dele | — | `SPV-*` e `FILA-VPS` | Instalação na VPS (ver acima) |
| Painel A2A Controle (`local_3965e441`, parado) | Chat de controle original | — | `CONTROLE-PAINEL--MD_EXECUCAO.md` | Ordem de junção e histórico até 30/10 |
| APIs de mídia e upscaling (`local_700b8e55`, parado) | Compilado de APIs e Recraft escritos | `docs/integracoes/` | `apis-de-midia-compilado.md`, `recraft.md` | Nenhuma compra de API; decisões de ferramenta ficam com o Gabriel |

## 2b. Atualização (31/10, ~00h20, segunda rodada, "tem coisa nova executando")
Chats rodando agora: app-windows, spider-arte, fila-vps-executor, galaxia-polimento, transicoes-jogo, metodo-eficiencia (voltou a rodar), universo-motor, app-android.
- **Transições (`claude/transicoes-jogo-1f1f5a`):** TRN no ar na main (`f3134b5`, `663c12c`): View Transition, dobra, viajar, sons, HUD de ambientes na borda direita. MD: `TRN-transicoes-jogo--MD_EXECUCAO.md`. Contrato: `AMBIENTES` em `lib/viagem/ambientes.ts`.
- **Fila da VPS:** a branch passou a `1755197` ("memória e MD da fila da VPS no ar"); conferir no `FILA-VPS--MD_EXECUCAO.md` o que já foi instalado antes de repetir os passos.
- **Build da Vercel:** estava falhando desde 00:00 por `loading`/`decoding` no `<image>` do cinturão; corrigido em `6b965f5` (main). Se a publicação travar de novo, olhar o build primeiro.
- **Universo (`claude/universo-motor-2e8d36`):** WIP commitado e empurrado (`40ff092`): `lib/universo`, mapa como ambiente, rota `/universo`, `docs/integracoes/universo.md`, `scripts/pecas/universo.py`. Ainda **sem MD de execução próprio**: criar `UNI-universo-motor--MD_EXECUCAO.md`.
- **App Windows (`claude/app-windows-92b274`):** WIP commitado e empurrado (`59be871`): `apps/desktop/` e `package.json`. Sem MD próprio ainda.
- **App Android (`claude/app-android-e200d3`):** WIP commitado e empurrado (`7f0684b`): `apps/android/` (Gradle, `MainActivity.kt`, `versao.properties`). Entrou também `apps/android/.gradle` e `local.properties` (só `sdk.dir`); tirar do Git e pôr no `.gitignore` ao retomar. Sem MD próprio ainda.
- **Galáxia polimento:** WIP empurrado (`c15b7bf`, inclui `assets-src/galaxia/asteroides.json`). Galáxia posições já commitou tudo (`6b965f5`).
- Todos os WIP foram commitados por este chat, a pedido do Gabriel ("Sim, commitar"), só nas branches de cada chat, sem tocar na main.
- **Higiene:** removidos `target` (Rust) e `apps/painel/.next` de 8 worktrees parados; 46 → 73 GB livres. Worktrees ainda existentes sem chat (podem ser removidos quando a main os contiver): `clientes-pesquisa-26c849` (6 arquivos soltos, ver `git status`), `clientes-front-geradores`, `painel-vega-em-tudo`, `vps-central`.

## 2c. Atualização (31/10, ~00h30, terceira rodada)
- **Novo chat: "Trilha e animações: mais música e movimento"** (`local_798524b0`, `claude/trilha-animacoes-0c3ba8`, aberto pelo Universo). Sem MD próprio no momento do registro; criar `TRA-trilha-animacoes--MD_EXECUCAO.md`. Retomar: sim, junto com o Universo e as Transições.
- **Fila da VPS:** `8f71c22 docs: fila da VPS mesclada e rodando da main`: já está na main e rodando; conferir `FILA-VPS--MD_EXECUCAO.md` antes de repetir qualquer passo.
- **Backup:** todas as branches dos worktrees estão no GitHub (as que não tinham remoto foram empurradas: `metodo-eficiencia-spider`, `nervous-feynman`, `spider-arte`, `transicoes-jogo`, `trilha-animacoes`, `universo-motor`, `feat/edwin`). **Edições em andamento neste instante** (arquivos que os chats mexem agora) só entram no backup na próxima rodada: `galaxia-polimento` (peças `asteroide-*.webp` e `scripts/pecas/asteroides.py`), `spider-arte` (`aranhas.ts`, `mudancas.ts`, `narrativa.ts` em `features/spider/mapa/`).
- **App Android:** `.gradle` e `local.properties` saíram do Git e `apps/android/.gitignore` passou a ignorar `.gradle/`, `local.properties`, `build/`, `*.apk`, chaves de assinatura (`a2e28e5`).
- **Vercel:** token do projeto fica em `painel-prod.env` (só o nome da variável aqui); build com erro trava todos os chats e o site fica no deploy antigo. Memória do Gabriel: "Deploys da Vercel pela API".

## 2d. Atualização (31/10, ~00h55, quarta rodada)
- **Backup completo:** todas as 23 branches/worktrees (`.claude/worktrees/*` e `C:\dev\Sintetica-wt\*`) estão no GitHub e com árvore limpa; o solto de `app-windows` (16), `trilha-animacoes` (10), `clientes-front-geradores` e `painel-vega-em-tudo` entrou como commit "WIP salvo para continuidade".
- **App Android no ar na main:** APK build 3 publicado pela VPS (`bef01da`, de `7cab6c4`; casco nativo, atualização automática, botão de download). Falta conferir o botão na tela no ar e o contrato com o App Windows.
- **Universo:** MD de execução e memória prontos (`6c9d962`; memória do Gabriel "Universo: motor e rota /universo": galáxia e mapa do Spider por portais reais, contrato em `docs/integracoes/universo.md`, no ar 31/10). Chats Universo, Transições, Spider-arte, Trilha e Fila da VPS terminaram seus turnos.
- **Galáxia:** `20d49a2` na main (`?foco=` ao abrir, nomes desligados por padrão com proximidade, HUD em linha no celular). `galaxia-polimento`, `galaxia-posicoes`, `metodo-eficiencia`, `app-android` e `app-windows` ainda estavam em execução.
- Pedido de fechar abas de navegador desnecessárias enviado aos 7 chats que estavam rodando; cada chat cuida do próprio painel de navegador.

## 2e. Atualização (31/10, ~01h25, quinta rodada, créditos acabando)
- **Dois chats novos** (abertos pela Galáxia posições): **"Comercial: galáxia viva de negociações em níveis de zoom"** (`local_693c85d1`, `claude/comercial-galaxia-viva-d4d8c6`, MD `CGV-comercial-galaxia-viva--MD_EXECUCAO.md`) e **"Vídeos grátis: estudo de geradores e Wan 2.2 no Colab"** (`local_cb2dcf35`, `claude/videos-gratis-wan-1cdfbf`, sem MD próprio ainda: criar `VID-videos-gratis-wan--MD_EXECUCAO.md`). Retomar os dois.
- **Método de eficiência:** `INFRA-MET-003` (migrations 350000, 360000, 370000; Fly v69; `PAINEL_SPIDER` removido a pedido do Gabriel, agendador do Spider decidido por ele). Conferir o registro antes de mexer no agendador.
- **App Android:** APK build 4 publicado pela VPS (`701eb37`), logs do atualizador e MD. **App Windows:** versão 0.1.3, atualização instala sozinha com a janela escondida (verificação a cada 30 s), cartão "Baixar para Windows" na tela (`7e22cff`, `190b1b2`).
- **Galáxia polimento:** superfície do planeta (Gemini Pro, PromptLens), métodos replicáveis para o Spider e MDs de continuidade (`0fe209c`).
- **Chats em execução neste momento:** comercial-galaxia-viva, trilha-animacoes, galaxia-polimento, videos-gratis-wan, app-android, galaxia-posicoes, app-windows, clientes-campos (voltou a rodar).
- **Backup:** todas as branches e os dois novos worktrees foram empurrados ao GitHub com WIP commit.

## 3. Trabalho sem commit (risco de perda) — o que fiz e o que fica
- Antes de qualquer limpeza: `galaxia-polimento-9049e4` (sem commit): `CinturaoDeAsteroides.tsx`, `asteroide-6.webp`, `scripts/pecas/asteroides.py`, e 5 minis em `public/painel/galaxia/mini/`.
- `galaxia-posicoes-56cfa1` (staged, sem commit): `galaxia.module.css`, `galaxia.ts`, `mapa.module.css` (comando e spider), `frota.test.tsx`, `galaxia-posicoes.test.ts`, `AppShell.tsx`, `VegaMapaA2A.tsx`, `VegaNucleo.tsx`, e o MD mobile.
- Não commitei esses arquivos de propósito: os chats estão rodando e commitar no meio do trabalho deles mistura estado. **A próxima conta, ao retomar, abre o worktree, roda `git status` e dá `git add` + commit do que estiver ali antes de mexer.** As branches desses chats foram empurradas (commits já feitos) para o GitHub como cópia.
- `main` local do `C:\dev\Sintetica` está **desatualizada** (4820c4d) e com arquivos soltos: usar `git fetch` e trabalhar a partir de `origin/main`. Esta continuidade foi escrita num worktree próprio cortado de `origin/main` (`C:\dev\Sintetica-wt\continuidade`).

## 4. Pendências que dependem do Gabriel (ditas uma vez, sem lista de bloqueio)
- Higgsfield MCP pede autenticação (`/mcp`); só ele faz.
- Privacy Mode do Cursor e T11 (frota do Grok) seguem como no `memory` da frota.
- Formato da "Oportunidade de expansão" e itens [novo] do método de propostas.
- Nada de compra: API, plano, certificado, loja paga. Dizer o custo e seguir com a alternativa gratuita.

## 5. Regras que valem sem negociar (do Gabriel; texto na íntegra em `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`)
- **Nunca inventar regra, trava ou proibição que o Gabriel não falou (R13).** Achado técnico é fato.
- Subagentes só com ordem expressa. Chats e agentes com nome e descrição que batem (R12); trabalho novo = chat novo.
- Só dizer "pronto" com a tela publicada e conferida no ar (1440 e 375). Publicar = push na `main`. Antes de empurrar, `git fetch` e `git merge origin/main`. Outros chats também fazem deploy do Fly e o último vence: depois de deploy refazer o `/healthz` e a rota nova.
- Sem texto fixo nas visualizações; arte com alfa; geradas pelos Workers do navegador (Gemini Pro com upscaling, Grok Imagine, ChatGPT). Login caiu: `node agentes/grokbot/cli/bin/a2a.js acesso ler <nome>`.
- Windows: heredoc com acento falha no Bash, usar a ferramenta Write.

## 6. Prompt de retomada (resumo; o texto completo foi entregue no chat)
Pede ao agente: ler `CLAUDE.md`, `processo/00_INDICE.md`, este MD, `docs/memorias/README.md`; rodar `git fetch`; para cada worktree em `.claude/worktrees` e `C:\dev\Sintetica-wt` ver `git status` e commitar o que estiver solto; abrir um chat novo por linha "retomar: sim" (nomes novos, R12); usar o Vega/Supabase do painel como memória viva (tabelas `painel.*`, ficha de agentes, `memoria:indexar`) para ler o que a conta anterior registrou, sem pedir reconfirmação do que o Gabriel já decidiu.

## 7. Estado do Git (ao salvar)
- Branch de trabalho: `claude/continuidade-conta-0`, cortada de `origin/main` (`a3039f0`). Este MD, o índice de memórias e os docs de mídia vão por push na `main`.
