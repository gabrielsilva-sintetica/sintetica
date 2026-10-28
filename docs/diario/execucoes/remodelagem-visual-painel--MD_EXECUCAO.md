# Remodelagem visual do painel inteiro — MD de execução (para retomar)

```
Criado em:  2026-10-28 (fim do dia), pelo chat "Agente A2A: nome e identidade visual"
Pedido:     o Gabriel quer o SISTEMA INTEIRO remodelado na identidade do site da Sintetica e do Vega.
            Não vale trocar cor aqui e ali: muda layout, posição e elementos de todas as telas.
Regra:      só conta como feito o que está PUBLICADO na Vercel e conferido no navegador, com captura.
            Nunca criar regra de segurança. Nunca dizer que fez sem ter feito.
```

## 1. O que já está no ar (conferido no navegador em https://sintetica-painel-olive.vercel.app)
| O quê | Commit | Publicação |
|---|---|---|
| Abertura do Vega ao abrir o site (Corte, máscara, VEGA, constelação; 1x por sessão) | `980270e` | `dpl_F461TqPQgafoscwNmxHxUv4fHXaV` |
| Centro de comando: núcleo do Vega com as pontas reais do A2A ao lado das métricas | `980270e` | idem |
| Chat: tela vazia com o monograma vivo e o nome Vega, nome Vega nas respostas, máscara no carregando, título "Vega · Chat A2A" | `980270e` | idem |
| Fontes do site (Archivo com eixo de largura e JetBrains Mono) carregadas de verdade (conferido: `h1` em Archivo, `document.fonts.check` verdadeiro) | `84cbe64` | `dpl_2K94dCThPnisASVLx6q8PeCve4YB` |
| **Home nova:** herói `[01 / Comando]` com título display, placar de números grandes no lugar dos 4 cartões, Vega ao lado, seções numeradas (Rede, Decisões, Execuções, Ao vivo) em linhas de sistema com filete e trilho de luz (`app/(painel)/page.tsx` + `home.module.css`) | commit desta entrega | `dpl_CgavJHzpUgyrhzT3KYw8nvFdkv2P` |
| **Login novo:** palco do Vega (monograma em luz, "VEGA / COMANDO" display, logo do site) e acesso em vidro à direita com botão do site (`app/login/*`) | idem | idem |
| **Middleware:** libera `/painel/*` e o manifesto sem login. Antes, o vídeo do login, o grão, a logo e os sprites da abertura viravam redirecionamento para `/login` e nunca carregavam | idem | idem |
| **Chat remodelado** (publicado; o Gabriel confere na tela, ver §8): cabeçalho com o Vega vivo e `[03 / Conversa]`, conversas com trilho roxo, compositor de vidro com o botão do site, Vega sem balão e você em vidro, máscara no carregando, vazio com rosto e sugestões numeradas; transcrição, erro (máscara + `[Erro / Conexão]`), aviso (linha de sistema) e chip de uso (chip do site + detalhe em vidro) sem estilo em linha (`features/chat/chat.module.css`) | `3cd14dd` | `dpl_4kybdQ9Fya54gK9b8qxg8kkB7nCK` |
| Subseções da home com contagem dentro da tela (`[01 · Decisões]`…`[04 · Ao vivo]`); `[NN / Seção]` fica só para a tela | `a95c1ab` | `dpl_CwU4dzWsFFZRPUh8RXg2QT8vfEtU` |

## 2. Por que o painel parecia genérico (diagnóstico)
1. **As fontes nunca foram carregadas.** O `tokens.css` declarava `var(--font-archivo)` e `var(--font-jetbrains)`, mas nenhum
   `next/font` criava essas variáveis: tudo caía na fonte do sistema. Corrigido em `apps/painel/app/layout.tsx`, igual ao site
   (`C:\dev\sintetica_site\app\layout.tsx`).
2. **Os componentes usam estilo em linha** (`style={{…}}`): `AppShell` (52), `CommandPalette` (19), `FilterBar` (17), `LiveFeed` (14),
   `PageHeader` (13), `DataTable` (12), `StatTile` (8), `Dialog`/`Sheet`/`ConfirmCard` (8), `EmptyState`/`ErrorState` (6–7).
   Por isso mudar o CSS não mudava as telas. Cada um precisa passar para classes.
3. **O Vega só existia na rota /vega.** A adoção nas outras telas foi deixada "para depois do merge" e ninguém fez.
4. **A interface só publica com `bash infra/deploy-web.sh`.** O push sozinho não muda o site.

## 3. Quem está fazendo o quê agora (não editar o arquivo de outro chat)
| Chat | Onde | Arquivos dele |
|---|---|---|
| **Geradores GPT no fluxo de componentes** (local_61fddb63) | worktree `C:\dev\Sintetica-wt\painel-vega-em-tudo`, branch `feat/painel-vega-em-tudo` (base `e5d5baa`, **sem** o `980270e`) | `packages/ui/src/styles/globals.css` (bloco "ACABAMENTO VEGA"), `AppShell.tsx`, `nav.ts`, Tailwind v4 (`apps/painel/app/utilitarios.css`, `postcss.config.mjs`), `apps/painel/components/vega/*` (FundoDoNucleo, IconeDoAgente, NucleoDaHome, PalcoDoAgente, useVegaDoChat, VazioDesenhado) |
| **CRM e página de clientes com VEGA** (local_70e41fce) | worktree `C:\dev\Sintetica-wt\clientes-crm`, branch `feat/painel-clientes-crm` | `nav.ts`, `AppShell.tsx`, `CommandPalette.tsx` (menu por seções), `lib/api-client.ts`, `lib/stream-hub.ts`, `app/(painel)/clientes/**`, `features/clientes/**`, backend de clientes |
| **Este chat** | main (`C:\dev\Sintetica`) | `apps/painel/features/vega/*` (AberturaDoSite, VegaNoComando, FundoDoNucleo, SpriteDeLuz, cena.module.css), `app/layout.tsx` |

**Conflitos já previstos:**
- `AppShell.tsx` e `nav.ts` são editados pelos dois outros chats.
- `features/vega/FundoDoNucleo.tsx` (main) duplica `components/vega/FundoDoNucleo.tsx` (vega-em-tudo).
- Antes de publicar, quem for publicar faz merge da `origin/main` e fica com **um** FundoDoNucleo só.

## 4. O que falta fazer (a remodelagem inteira)
Referência visual (ler antes):
- `C:\dev\sintetica_site\app\globals.css`, a partir da linha 300: `.eyebrow` "[02 / MANIFESTO]", `.huge-title`, `.chip`, `.magnetic-btn`, `.glass`, `.text-link`.
- `C:\dev\sintetica_site\styles\ui.css`: header com nav em mono maiúsculo e sublinhado roxo; menu mobile com itens grandes numerados.
- `C:\dev\sintetica_site\styles\real-screens.css`: telas de sistema do site, que são o modelo das telas do painel.
- `C:\dev\sintetica_site\components\v2\*`: DotField, LatticeCanvas, AgentOrbit, Marquee, SplitText.
- Os mesmos componentes de canvas já existem em `packages/ui/src/components/canvas/`, mas **nenhuma tela usa**.
- Página `/vega` (`apps/painel/app/(painel)/vega/*`) e o pacote `@painel/vega`.

### 4.1 Base (`packages/ui`), sem estilo em linha
- [ ] `PageHeader`:
  - rótulo `[NN / Seção]` em mono roxo com filete;
  - título em Archivo 800 maiúsculo, `font-stretch` 108%, tamanho `--step-4`;
  - descrição no estilo `.lead`;
  - filete embaixo;
  - ação primária à direita.
- [ ] `StatTile`: rótulo em mono maiúsculo, número grande em Archivo condensado com tabular, sparkline maior, vidro.
- [ ] `Card`: vidro do site (`.glass`), filete de luz no topo, borda roxa ao passar o mouse.
- [ ] `Button`: primário igual ao `.magnetic-btn` (branco com texto preto, maiúsculo, preenchimento roxo subindo ao passar o mouse); fantasma com contorno.
- [ ] `Badge`: vira o `.chip` do site (mono, maiúsculo, ponto com brilho).
- [ ] `Tabs`: mono maiúsculo com sublinhado roxo (como o nav do site).
- [ ] `DataTable`: cabeçalho em mono pequeno e espaçado, linhas com filete, destaque roxo ao passar o mouse, cartões no celular.
- [ ] `FilterBar` e `Input`: rótulo em mono, campo com filete, foco roxo.
- [ ] `EmptyState` e `ErrorState`: usar `VazioDesenhado` / Vega em vez de caixa tracejada.
- [ ] `Skeleton` e `loading.tsx` da rota: máscara do Vega (`VegaCarregando`) em vez de cinza.
- [ ] `Dialog`, `Sheet`, `Toast` e `Tooltip`: vidro, filete e mono.
- [ ] `LiveFeed`, `ConfirmCard` e `KanbanColumn`: linguagem das telas de sistema do site (`real-screens.css`).
- [ ] `CommandPalette`: vidro e itens com número em mono (como o menu mobile do site).
- [ ] `AppShell`:
  - barra lateral com nav em mono maiúsculo e marcador roxo;
  - topo de vidro;
  - fundo com DotField ou Lattice sutil;
  - menu do celular com itens grandes numerados (site).
  - Coordenar com os dois chats acima.

### 4.2 Telas (cada uma muda layout, não só cor)
| Tela | Arquivo | O que mudar |
|---|---|---|
| Login | `app/login/page.tsx` | herói do site: emblema/Vega grande, título display, campo único de senha em vidro, fundo com campo de luz |
| Centro de comando | `app/(painel)/page.tsx` | feito o básico (Vega + métricas). Falta: faixa de métricas em números grandes, rede de agentes com `IconeDoAgente`, feed ao vivo no estilo do site |
| Chat | `features/chat/*` | feito o básico. Falta: lista de conversas, compositor, painel de atividade e grafo de roteamento na linguagem do Vega (`PalcoDoAgente`) |
| Tarefas | `app/(painel)/tarefas`, `features/tarefas` | quadro com colunas em vidro, cartões com rótulo mono e trilho de estado |
| Execuções | `execucoes` | linha do tempo ao vivo, progresso em barra de luz |
| Agentes | `agentes` | grade de agentes com `IconeDoAgente`, batimento pulsando, contas em chips |
| Projetos | `projetos` | cartões grandes com saúde em anel |
| Colab, Conexões, Continuidade, Custos | rotas homônimas | cabeçalho novo, tabelas e cartões novos; Custos com a barra de vida do Vega em destaque |
| Clientes / CRM | (chat do CRM) | seguir a mesma base |
| Erro, 404 e carregando | `error.tsx`, `not-found.tsx`, `loading.tsx` | Vega (garra caída no erro, máscara no carregando) |

### 4.3 Como publicar e conferir (obrigatório a cada entrega)
```bash
cd /c/dev/Sintetica && npx tsc --noEmit -p apps/painel/tsconfig.json && npm run build -w painel-web
```
```bash
cd /c/dev/Sintetica && bash infra/deploy-web.sh
```
- Conferir no navegador do app, logado em https://sintetica-painel-olive.vercel.app.
- Tirar captura de cada tela mudada.
- Fetch e push: a conta ativa do `gh` é outra. Use o token da gabrielsilva-sintetica só no comando (`gh auth token -u gabrielsilva-sintetica`).
- Modo de demonstração local (`PAINEL_MOCK=1`, porta 3120 em `.claude/launch.json`): não tem `commands` nem `chat/threads`, então a home e o chat dão erro nele. Conferir essas duas telas no site publicado.

## 5. Divisão combinada entre os chats (aceita em 2026-10-28)
| Chat | Fica com |
|---|---|
| **Geradores GPT** (worktree `painel-vega-em-tudo`) | toda a base de `packages/ui` (§4.1): globals.css, PageHeader, StatTile, Card, Button, Badge, Tabs, DataTable, FilterBar, Input, EmptyState, ErrorState, Skeleton, Dialog, Sheet, Toast, Tooltip, LiveFeed, ConfirmCard, KanbanColumn, Counter, SplitText e o visual do AppShell; telas Agentes, Execuções, Tarefas, Projetos, Colab, Conexões, Continuidade e Custos; `error.tsx`, `not-found.tsx` e `loading.tsx` do (painel); no chat, só `AgentActivityPanel`, `RoutingGraph` e `useVegaDoChat` (ChatReal e ChatDemo). Tailwind 4.3.3 só com utilitários (`app/utilitarios.css`): Colab, Conexões, Continuidade e Custos usavam classes do Tailwind sem ele instalado |
| **Este chat** (main) | `features/vega/*`, `app/layout.tsx`, login, home (`app/(painel)/page.tsx`) e o resto do chat: `EmptyChatState`, `ChatMessageItem`, `ChatLoadingState`, `ChatLayout`, `ChatThreadList`, `ChatComposer` |
| **CRM** (worktree `clientes-crm`) | `nav.ts` (menu por seções), `CommandPalette`, clientes |

Duplicatas:
- O Geradores GPT apaga o `components/vega/FundoDoNucleo.tsx` e o `NucleoDaHome.tsx` dele e usa o `features/vega/FundoDoNucleo`.
- `IconeDoAgente` e `VazioDesenhado` ficam em `apps/painel/components/vega/`, para uso na home e no chat.

Publicação: quem publicar junta a `origin/main` antes.

## 6. Sessões
- 2026-10-28: Vega no site publicado (`980270e`); diagnóstico das fontes; fontes publicadas (`dpl_2K94dCThPnisASVLx6q8PeCve4YB`); divisão com o Geradores GPT; este MD.
- 2026-10-28 (noite): home e login novos publicados (`e40f995`, `dpl_CgavJHzpUgyrhzT3KYw8nvFdkv2P`), com captura conferida no navegador.

## 7. Estado ao parar (limite de uso, 2026-10-28 noite): retomar daqui
**Chat remodelado: escrito, NÃO publicado e SEM commit.** Os arquivos estão só no disco da main (`C:\dev\Sintetica`):
- `apps/painel/features/chat/chat.module.css` (novo);
- `ChatLayout.tsx`: cabeçalho com o Vega vivo (`VegaAoVivo`, `VegaFala`), rótulo `[03 / Conversa]` e classes no lugar do `<style jsx>`;
- `ChatThreadList.tsx`: linhas com trilho roxo e botão do site;
- `ChatComposer.tsx`: vidro e botão do site;
- `ChatMessageItem.tsx`: o Vega sem balão, com filete; quem fala com ele, em vidro;
- `ChatLoadingState.tsx`: máscara numa cápsula de luz;
- `EmptyChatState.tsx`: rosto do Vega e título display, sugestões em linhas numeradas.

Conferido: typecheck limpo, build verde, `tests/unit/chat-real.test.tsx` 9/9.
Falta, nesta ordem:
1. **Corrigir 2 testes da home** (eles quebraram com a home nova do `e40f995`, que já está no ar). Os testes esperam o texto e a estrutura antigos; ajustar os testes à home nova:
   - `tests/unit/alerta-de-chaves.test.tsx` › "home: cartão de chaves › nenhuma chave perto de vencer: sem cartão";
   - `tests/unit/telas.test.tsx` › "tela Centro de comando › mostra vazio só porque a API respondeu vazio".
2. Conferir o chat no site depois de publicar: lista, mensagem do Vega, mensagem do usuário, carregando e tela vazia. Tirar captura.
3. `bash infra/deploy-web.sh`, conferir no navegador e fazer commit e push dos arquivos acima.
   - Antes, juntar a `origin/main`: o Geradores GPT vai publicar a base de `packages/ui` a partir dela.
   - Ele disse que as assinaturas de ConfirmCard, LiveFeed, Skeleton e EmptyState não mudaram.
4. Rótulos da home: as subseções usam `[02 / Decisões]`…`[05 / Ao vivo]`. A numeração combinada com o menu do CRM é por tela (01 Comando · 02 Vega · 03 Conversa · … · 13 Custos). Trocar as subseções da home para um rótulo sem número de tela (ex.: `[01 · Rede]`) para não confundir.

**Os outros dois chats** (ver §3 e §5):
- **Geradores GPT:** juntou a `e40f995` e ia testar e publicar a base de `packages/ui` e as telas dele. Ainda sem commit avisado.
- **CRM:** estrutura de seções do menu no `170ec38` (branch `feat/painel-clientes-crm`). O visual da casca fica com o Geradores GPT.

O servidor de prévia local (`painel-main-merge`, porta 3120, modo de demonstração) ficou ligado.

## 8. Sessão de 2026-10-28 (noite, chat "Painel | Remodelagem visual (main)")
- Chat terminado e publicado: `3cd14dd` (chat) e `a95c1ab` (rótulos da home + setup de testes), push na main, `dpl_CwU4dzWsFFZRPUh8RXg2QT8vfEtU`.
- Testes da home ajustados (texto vazio novo; nome do agente aparece no núcleo e na rede → `findAllByText`). Nenhum teste apagado.
- Teste da tela Conexões oscilava com a suíte em paralelo (`findBy`/`waitFor` de 1 s): `tests/unit/setup.ts` agora usa `asyncUtilTimeout` 5 s. Suíte 261/261 três vezes seguidas; typecheck e build verdes.
- Irmão "Vega em todas as telas" avisado do push (pode juntar a main).
- **Conferência no ar:** o navegador do app desta sessão abriu em `/login`, sem a sessão salva. O Gabriel decidiu: se ele tem de entrar para o agente tirar print, ele mesmo olha a tela. As capturas foram dispensadas e o Gabriel confere o chat e a home publicados.
- §4.2 da home (rede com `IconeDoAgente`): depende do merge da `feat/painel-vega-em-tudo` (o componente está em `apps/painel/components/vega/` daquele worktree, ainda não na main).

**Próximo ato:** depois do merge da `feat/painel-vega-em-tudo`, trocar o ponto da rede da home por `IconeDoAgente`. Se o navegador do app não tiver sessão, não pedir login ao Gabriel só para tirar print: conferir pelo build, pelos testes e pelo deploy pronto, e avisar o que ele deve olhar.

## 9. Depois do merge da `feat/painel-vega-em-tudo` (`7efec91`), 2026-10-28
- `acd5d3a`, push na main:
  - Home: `IconeDoAgente` no lugar do ponto de estado; executando, o ícone respira.
  - Login: até 768 px usa `login-lattice-loop-mobile` e o pôster mobile (conferido no servidor local: celular pega o vertical, desktop o largo).
  - Chat: `.raiz` sem `calc(100vh - 64px)` nem margem negativa; a altura vem da casca (`app/(painel)/ambiente.css`).
- tsc, 261 testes e build verdes. `npm install` feito na main (o merge trouxe `tailwindcss` e `@tailwindcss/postcss`).
- Publicado depois do aviso do irmão (o deploy dele era do `7efec91`): `dpl_AeawxLPfiPVgBmR3NcypNGR6vBdp`, Ready, no alias. Conferido no ar: login a 375 px carrega `login-lattice-loop-mobile.webm` e o pôster mobile. A home e o chat pedem login; o Gabriel confere.

**Próximo ato:** nenhum nesta frente (§4.2 da home, chat e login encerrados). Novo pedido de tela = novo chat (R12).
