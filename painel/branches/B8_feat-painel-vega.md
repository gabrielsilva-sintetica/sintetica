# B8 — feat/painel-vega

```
ID: B8            Onda: B            Ferramenta: **Antigravity**
Branch: feat/painel-vega    Slug: painel-vega    ref_commit: ponta de `origin/main` depois do commit que trouxe o contrato 10
Depende de: A4, A5, merge da onda A, contrato 10      Libera: o Vega nas telas (adoção depois do merge B)
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Dar vida ao **Vega**, o agente do painel: símbolo, assinatura, estados animados, reações aos eventos ao vivo, a camada de brincadeira (garra) com os comandos secretos, sons sintetizados e a voz dele no agente. Tudo num pacote próprio, `packages/vega`, mais uma página "Vega" que serve de vitrine. As telas da onda B adotam o pacote depois do merge. É o rosto do painel: o acabamento tem de ser o melhor do produto.

## Ler (exatamente)
- `painel/contratos/10_vega_personagem_e_voz.md` (inteiro; é a fonte) e `painel/contratos/09_identidade_visual_e_front.md`.
- `painel/contratos/02_evento.schema.json` (tipos, `severity`, `progress.state`, `tool`) e, no `painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md`, a seção 3 (BASE do `system` e cache).
- `packages/ui/README.md`, `docs/integracoes/painel-web.md`, `apps/painel/lib/use-live-stream.ts`, `apps/painel/public/painel/MANIFEST.md`.
- `services/agente/src/base-build.ts` e `services/agente/test/fundacao.test.ts`.
- `contexto/historico/06_identidade_visual.md` (três barras, monograma, animação oficial da marca).

## Touch
`packages/vega/**` (pacote novo do workspace, `@painel/vega`) · `apps/painel/app/(painel)/vega/**` (a página Vega) · `apps/painel/package.json` (só a linha da dependência `@painel/vega`) · `services/agente/src/base-build.ts` (só a linha do contrato 10 na BASE) · `services/agente/test/fundacao.test.ts` (só o caso novo) · `docs/integracoes/painel-vega.md`.
## Do not touch
`packages/ui/**` (é da B7; o Vega só consome tokens e primitivas), `apps/painel/app/(painel)/{layout,page,loading,error,not-found}.tsx`, `apps/painel/app/(painel)/{chat,projetos,tarefas,agentes,execucoes,colab,continuidade,conexoes,custos}/**`, `apps/painel/app/{layout.tsx,login/**,%5Fkit/**}`, `apps/painel/app/{icon,apple-icon,opengraph-image,manifest}.*`, `apps/painel/lib/**`, `apps/painel/public/painel/**` (não apague nem troque os ativos `agent/agent-core-*`), o resto de `services/agente/**`, `crates/`, `supabase/`, `agentes/`, `painel/contratos/`.

## Invariantes
- A fonte é o contrato 10. Se o código precisar divergir, pare e avise.
- **Nenhum material da Capcom:** nenhuma imagem, sprite, som, música, fonte, logo ou captura do Street Fighter. A garra é feita das três barras; os sons são sintetizados na hora (Web Audio), sem arquivo; as frases são nossas.
- **Tudo vetorial e leve:** SVG e CSS; `motion` (já está na stack) só se precisar de mola ou gesto. Nada de Lottie, vídeo ou imagem gerada para o personagem. Carga inicial do pacote ≤ 25 KB gz; sons e comandos secretos carregam sob demanda.
- **A brincadeira é opcional:** uma constante `VEGA_BRINCADEIRA_PADRAO = true` e a preferência "máscara" do usuário, guardada com `try/catch`. Sem variável de ambiente nova; se for inevitável, o nome entra na tabela de env.
- **As regras do contrato 10 viram código testado**, não convenção: orçamento de piada, máscara automática, prioridade de estados.
- **Movimento com orçamento:** na área logada o Vega anima para comunicar estado; golpe e cenas são eventos, não loops. Todo loop pausa com a aba oculta, fora da tela, com `saveData` e com `prefers-reduced-motion` (reduz sem zerar).
- **Acessível:** cada mudança de estado relevante tem rótulo para leitor de tela (`aria-live="polite"`, sem tagarelar); nada pisca mais de 3 vezes por segundo; contraste AA; o som nunca é a única pista; vibração só depois de um gesto do usuário.
- **API estável e documentada** para as telas da onda B adotarem depois do merge. Texto vindo de agentes continua texto puro. Sem dado de cliente em exemplos.

## Tópicos
- **T1 Pacote e tokens.** `packages/vega` com `README.md` e `.gitignore`. Tokens `--vega-cor` (`#B1AAE4`), `--vega-humano` (`#F4F3F0`), `--vega-decisao` (aponta para `--warm`) e `--vega-erro` (aponta para `--danger`); durações e curvas herdadas do contrato 09. A geometria (comprimento, espessura e raio das barras, ângulos da estrela, inclinação e afastamento da garra) fica em constantes, num lugar só.
- **T2 Símbolo e assinatura.** `<VegaGlyph mode="estrela|garra" state=…>` em SVG, com transições por CSS (`transform-box: fill-box`). Tamanhos 16, 24, 32, 48, 96 e 256 com espessura ajustada a cada tamanho (no 16 px, barras mais grossas e sem órbita). `<VegaWordmark>` desenha V≡GΛ em traço, sem fonte, com a variação "VEGA · SINTETICA". Nascimento (barras empilhadas → estrela) em 1,1 s, uma vez por sessão.
- **T3 Máquina de estados e reações ao vivo.** `VegaProvider` e `useVega()`: estado atual, modo, máscara e uma fila de reações com prioridade (erro > esperando você > roteando > pensando > repouso) e tempo mínimo em cada estado, para o símbolo não tremer. `useVegaReactions(evento)` recebe o evento do contrato 02 (a tela passa o que vem do `use-live-stream`; o pacote não importa nada de `apps/`). Mapa:
  - `run_started` e `progress.working` → `pensando`;
  - `packet_claimed`, `cursor_run` e `colab_job` → `roteando`, levando a ferramenta para os ramos;
  - `progress.waiting`, `progress.blocked` e `blocked` → `esperando_voce`;
  - `error`, `packet_failed` e `progress.error` → `erro`;
  - `run_ended`, `packet_completed` e `commit_made` → `concluido`;
  - `account_limit_reached` → "a garra caiu"; `account_switched` → "pegou a garra de volta";
  - `severity: critical` → máscara automática.
  Os tipos que sobram (`continuity_saved`, `audit_finding`, `command_ack`, `note`, `progress.idle`, `progress.limit_reached`) ganham reação explícita (mesmo que seja "nenhuma"), escrita na tabela do MD.
- **T4 Roteamento com ramos.** `<VegaRouting tool=…>`: a partir da estrela, uma barra se estende em ramo até o nó da ferramenta escolhida (os valores de `tool` do contrato 02: Claude Code, Antigravity, GPT, Cursor Cloud, Colab, Grok, shell, Sim Studio), com os outros nós em órbita discreta. Pronto para a coluna "Trabalho dos agentes" do chat adotar.
- **T5 Camada garra.**
  - **Golpe de conclusão:** três riscos de garra cruzam a área (SVG com `stroke-dashoffset`, 0,7 s), só em conclusão que importa (packet, branch, onda) e dentro do orçamento de piada.
  - **A garra cai** no erro recuperável; o botão "Pegar a garra" chama a ação de tentar de novo que a tela passar.
  - **Rolling Crystal Flash:** giro rápido quando o roteamento passa de 20 s.
  - **Fila vazia:** as barras sobem uma grade (a grade do fundo da A5, se exportada; se não, uma grade SVG própria) com "Nada na fila. Fui escalar a grade."
  - **Sequência:** contador de tarefas concluídas sem erro ("4 seguidas"), que zera no erro.
  - **Rodadas:** cada nova tentativa de uma execução aparece como "Rodada 2", "Rodada 3".
  - **Barra de vida:** `<VegaLifeBar>` mostra o teto da conversa (contrato 07) e o custo do dia contra o teto em três segmentos (as três barras); fica bronze perto do fim.
  - **Onda integrada com aceite todo verde:** cena única de comemoração (golpe e "Onda B integrada. Sem um arranhão."), uma vez por onda.
- **T6 Comandos secretos (de carga, como os golpes dele).** Com o foco fora de campo de texto:
  - segurar ← por 2 s e soltar apertando → dispara o **Rolling Crystal Flash** (giro e frase);
  - segurar ↓ por 2 s e soltar apertando ↑ dispara o **Flying Barcelona Attack**: a garra salta até a borda de cima e mergulha no **item mais urgente da tela** (a tela marca qual é, por exemplo a confirmação mais antiga), que fica destacado. É brincadeira com função.
  No celular: toque longo de 2 s no símbolo e deslizar para o lado ou para cima. Os dois também ficam prontos para virar comando da paleta (Ctrl/⌘+K) depois do merge com a B7; anote no MD como registrar.
- **T7 Máscara (modo sério).** Interruptor no menu do símbolo e na página Vega; liga sozinha em `critical`. Com a máscara: estrela parada, sem golpe, sem som e sem frase de brincadeira. Preferência lembrada; `useVega().mascarado` fica exposto para as telas.
- **T8 Som e toque (desligados por padrão).** Web Audio sintetizado, sem arquivo: "estrela" (duas notas curtas e suaves) na conclusão, "garra" (três cortes de ruído filtrado) no golpe e "queda" no erro. Volume baixo, um som por evento, nunca em loop, só depois do primeiro gesto do usuário. No celular, vibração de três pulsos curtos no golpe, se o aparelho suportar.
- **T9 Presença na aba.** `useVegaFavicon()` desenha o símbolo no estado atual num `<canvas>` de 32 px e troca o ícone da aba (lilás normal, bronze esperando você, vermelho em erro). `useVegaTitle()` põe "(1) Vega espera você" no título quando há confirmação pendente. Os ganchos ficam prontos; quem liga é o `layout`, depois do merge (é da B7).
- **T10 Página Vega** em `(painel)/vega`: o símbolo grande com os dois modos e todos os estados (vitrine viva com botões), a assinatura, a história do nome (os cinco fatos do contrato 10), o interruptor da máscara, o teste de som, a tabela evento → reação e, atrás de um "Segredos" recolhido, a lista dos comandos secretos. Funciona com dados falsos de evento para demonstrar cada reação.
- **T11 A voz no agente.** Em `services/agente/src/base-build.ts`, acrescente `painel/contratos/10_vega_personagem_e_voz.md` à BASE logo depois do contrato 07, sem mudar a ordem do resto e sem nada dinâmico. Caso novo em `fundacao.test.ts`: o arquivo entra na posição certa e a BASE sai idêntica em duas montagens. Meça o tamanho da BASE antes e depois (tokens estimados) e anote no MD. A partir daí o agente se apresenta como Vega e segue o orçamento de piada pelo contrato.
- **T12 QA e documento.** Testes da máquina de estados (cada tipo do contrato 02), do limitador de piada (relógio falso), da máscara automática, dos comandos secretos (teclado simulado), do reduce e do favicon gerado. Playwright na página Vega em 375, 768 e 1440 px com captura de cada estado nos dois modos e um vídeo curto do nascimento, do golpe e do Barcelona. axe sem `serious` nem `critical`. `docs/integracoes/painel-vega.md` com a API exportada, a tabela evento → reação e a adoção por tela, três linhas de exemplo cada: chat (avatar, ramos, voz), tarefas e execuções (sequência e rodadas), custos (barra de vida), layout (ícone da aba e título), login (nascimento) e paleta de comandos (comandos secretos).

## Aceite
| id | verificação |
|---|---|
| B8-1 | `next build` passa; carga inicial de `@painel/vega` ≤ 25 KB gz, com som e comandos secretos sob demanda (medido e colado) |
| B8-2 | Teste da máquina de estados: os 17 tipos do contrato 02 e os 6 valores de `progress.state` levam à reação da tabela (tabela e saída coladas) |
| B8-3 | Limitador de piada com relógio falso: nunca duas seguidas, nenhuma em `critical`, no máximo uma a cada 10 min |
| B8-4 | Máscara: liga em `critical`; desliga animação de brincadeira, som e frase; a preferência sobrevive a recarregar e não quebra com `localStorage` bloqueado |
| B8-5 | Com `prefers-reduced-motion`: sem giro, deslocamento nem golpe; cor e opacidade continuam (teste e captura) |
| B8-6 | Comandos secretos de teclado disparam o Rolling e o Barcelona, e o Barcelona destaca o item marcado como mais urgente (teste) |
| B8-7 | Varredura do pacote: nenhum arquivo de imagem, som ou fonte (só SVG em código e TypeScript); sons gerados por Web Audio |
| B8-8 | BASE do agente: contrato 10 logo depois do 07, ordem fixa, idêntica entre montagens (teste); tamanho antes e depois no MD |
| B8-9 | Página Vega: capturas 375/768/1440 de todos os estados nos dois modos e vídeo curto (nascimento, golpe, Barcelona); axe sem `serious`/`critical`; zero rolagem horizontal |
| B8-10 | `docs/integracoes/painel-vega.md` com API, tabela evento → reação e adoção por tela; `grep` de segredos sem achados |
