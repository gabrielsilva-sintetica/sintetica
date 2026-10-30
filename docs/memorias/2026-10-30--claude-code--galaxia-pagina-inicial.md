# Galáxia como página inicial, narrativa real, velocidade e workers — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** sintetica / `feat/frota-galaxia` (publicada na `main`; última conferida `cc65ced`)

## 1. Estado em uma tela
- `/` é a Galáxia (`app/(painel)/page.tsx`): a frota ao vivo, chips do "agora" contados da frota real e o placar de velocidade (`features/inicio/`, `GET metrics/speed`, já no ar com dados reais). Centro de comando em `/comando`; Agentes só com "Por projeto" e "Cartões". Menu, atalhos (`g i` galáxia, `g c` comando) e barra do celular atualizados.
- Narrativa da galáxia (`features/agentes/frota/galaxia.ts`): bot de tarefa = estação com os agentes dele orbitando nela (a estação orbita o planeta); agente de navegador = worker (drone) e a carga voa até quem o comanda quando ele entregou (mensagem de volta nos últimos 30 min); naves só onde há tráfego e no sentido dos dados (pedido indo, resultado voltando); linha de comando do bot central até o planeta dos bots dele; planetas com agentes espalhados e vazios no cinturão de fora; retrato no celular e no tablet em pé.
- Interação: arraste em unidades do desenho, roda com zoom no cursor sem rolar a página (ouvinte não passivo), pinça proporcional, Esc, toque mostra antes de abrir (cartão com "Conversar pelo Vega").
- Peças novas: 6 planetas do GPT com a marca (sem o contorno branco antigo), worker e carga; loops no Grok (720p, casco sólido). Descritores em `assets-src/galaxia/`.
- Em paralelo: sessão de backend (testes da frota) fazendo o Grok absorver os tempos e o contrato de VMs e Workers (`docs/integracoes/painel-vms-e-workers.md`); Antigravity com o prompt D1e (páginas `/vms` e `/workers`).

- **Som (2026-10-30, noite):** 6 trilhas geradas no Gemini (Lyria RealTime, plano gratuito, sem faturamento ligado) em `public/painel/som/`, revezando com transição em toda a plataforma e o tema próprio na Galáxia (`lib/trilha.ts`, `components/sons/Trilha.tsx`, controle no cabeçalho). Efeitos da galáxia em `lib/sons.ts` (zoom, aproximar, atracar, nave partindo, carga entregue) e ambiente por proximidade em `lib/ambiente-da-galaxia.ts`, só com o que está trabalhando de verdade. Scripts `scripts/pecas/musica_lyria.py` e `trilha.sh`.
- **VMs e Workers** do Antigravity juntados (`/vms`, `/workers`, `/colab` redireciona), ainda lendo `GET fleet`; a troca para `GET compute` foi pedida no D1e e entra quando ele mandar.
- **Rádio da galáxia (2026-10-30, madrugada):** de 3x de zoom, o corpo sob o mouse (ou escolhido no toque) fala; passar o mouse ou clicar numa nave abre a conversa da rota. Cada fala num balão em cima de quem fala, o boletim no cartão, a trilha abaixa (`lib/radio.ts`, `features/agentes/frota/RadioDaGalaxia.tsx`). Falas curtas e humanas; a voz bate com a língua do texto (pt; inglês só com `texto_en`; senão fala de droide). Só o elemento sob o mouse para (órbitas por `:has(.alvo:hover)`, nave pelo laço próprio `NaveNaRota`). Sem a rota no ar, fala o dado real encurtado (`humanizar`). Backend pedido à sessão de testes da frota: o Grok escreve os diálogos o tempo todo numa tabela própria, `GET radio/{slug}` e `GET radio/rota/{projeto}`, contrato em `docs/integracoes/painel-radio.md`.
- **Peças do Vega com a máscara (rodada de 2026-10-30):** estação do Vega, estação de batalha, nave (caça novo), carga e planetas 5 e 6 refeitos no GPT a partir das peças publicadas, com a folha só da máscara; loops novos no Grok (720p) e alfa; ícones vetoriais e a placa do satélite sem marca com a máscara (`logos/vega-mascara.svg`). O sol nunca teve marca. Originais em `_painel_assets_originais/galaxia/{gpt-original,grok}/mascara/`.
- **Galáxia reorganizada (2026-10-30, madrugada):** planeta só para cliente (`kind = client`), cada um redesenhado no GPT com a logo da empresa como parte do planeta (K2CON, Áurea Custódia, IOCUS, FENSOR, Via Permuta) e loop no Grok; projetos da Sintetica (`internal`/`product`: Veluna, Distilla, Site) viram estações com a logo deles; o Painel A2A é a **sede da Sintetica** no canto de baixo à direita, com feixe até o sol, os módulos da infraestrutura real em órbita (Supabase, Fly.io, Vercel, GitHub, Google Drive), os agentes do painel em volta e naves para todos os corpos com tráfego. O selo pequeno gravado por cima saiu (o Gabriel não quis).
- **Sessões no banco:** as 9 sessões do Claude Code deste trabalho e os workers do ChatGPT e do Grok Imagine estão registrados no Painel A2A (`scripts/frota/registrar_sessoes.py` + `sessoes-painel-a2a.json`), pela RPC do Supabase (`upsert_hosted_agent` e `ingest_event`); aparecem em volta da sede e o Vega lê.
- **Toque (celular e tablet):** toque com folga de 12 px, `touchcancel`, pinça em volta dos dedos, peças paradas no toque (só o sol anima), linhas sem roubar o toque, rádio ao escolher um corpo. Conferido na emulação de celular: pinça, arraste, toque com tremida, cartão e rádio.
- **Trilhas sem repetir em 4 horas:** 48 faixas novas de 5 min no Lyria (`scripts/pecas/musica_em_lote.py`, 8 sessões juntas), AAC 80k no bucket público `trilhas` do Supabase com cache de 1 ano; lista em `apps/painel/lib/trilhas-geradas.json`; o tocador sorteia só entre as que não tocaram nas últimas 4 horas no aparelho.
- **Selos reais em todos os planetas (2026-10-30, substituído pelos planetas próprios):** K2CON, Áurea Custódia, IOCUS, FENSOR, Via Permuta, Veluna (o V em três partes, `VELUNA.png` do Drive, máscara por `scripts/pecas/marca_veluna.py`), Distilla (emblema próprio, `projetos/distilla.svg`) e o monograma da Sintetica nos dois projetos dela. Origem de cada um em `apps/painel/public/painel/projetos/README.md`. O projeto `aprendizado-frontend` se chama Distilla no banco (migration `20261030200000`).
- **Rádio v2 no ar:** diálogos reais do VEGA Chat (`painel.radio_falas`), voz pt-BR do Gemini TTS; o front pede o último boletim da última hora e mostra "Canal quieto" sem nada. A release v30 do Fly (de outra sessão, de cópia antiga) tinha tirado o rádio; voltou com deploy da `main` (INFRA-D1-004).
- **Vega com rosto próprio:** o `VegaMarca` abre como o monograma da Sintetica na primeira aparição de cada página e vira a máscara com o corte (`POSES_ROSTO`, `abertura-da-pagina.ts`); o monograma parado fica só ao lado do nome SINTETICA (`sintetica`). Conferido no ar no comando, no cabeçalho, no botão flutuante e no /vega.
- **Número das telas** sai da ordem do menu (`numeroDaTela` / `rotuloDaTela` em `packages/ui/src/lib/nav.ts`): tela nova no menu renumera todas.

## 2. Decisões e o porquê
- O Vega vem da logo da Sintetica mas não é ela (Gabriel, 2026-10-30): a máscara e o corte são a identidade dele; peça nova do Vega não leva o monograma.
- Rádio: falas curtas, gente conversando, conteúdo real; nunca voz numa língua lendo texto de outra.
- Galáxia antes do Centro de comando (Gabriel, 2026-10-30): a visão da frota é a entrada; tudo que aparece é dado real.
- Nave sem tráfego não voa: rota apagada é mais honesta que nave decorativa.
- Tarefa importada já concluída (created = completed) distorce o lead time: pedido à sessão de backend para separar.

## 3. O que aprendi
- Música e mídia grandes vão para o Supabase Storage com cache longo, não para o Git nem para `public/`.
- No celular, vídeo com alfa dentro de SVG trava a tela (e o Safari não toca VP9 com alfa): no toque, peças paradas.
- Toque de dedo treme 5 a 10 px: limiar de arraste de 5 px engolia os toques.
- Deploy da API só a partir da `main` atualizada: um deploy de cópia antiga apaga rota de outra sessão sem aviso (o rádio sumiu assim). Depois de publicar, conferir rádio e métricas.
- Logo de várias cores vira disco no `marca_do_projeto.py`; separar as partes em níveis e com fenda (como na Veluna).
- O service worker do PWA segura o build antigo: `registration.update()` e recarregar antes de conferir no ar.
- A primeira captura de tela depois de recarregar pode sair vazia (animação de entrada): tirar outra.
- Na aba de teste em segundo plano o navegador pausa `requestAnimationFrame`: títulos que se escrevem e contadores ficam no começo ("P", "0"); não é defeito da tela.
- O teste `bff-proxy` (streaming) pode falhar por tempo com a suíte cheia e o navegador carregado; passa sozinho.
- ChatGPT: botão de enviar é `aria-label="Enviar"`; um chat pode travar em "Pensando": refazer em chat novo.

## 4. Como continuar
0. Quando a sessão de testes da frota avisar que `radio/` e `radio/rota/` estão no ar: conferir uma resposta real, abrir o canal de perto e numa nave, e ver se as falas chegam curtas e com `texto_en`.
1. Quando a sessão de backend avisar: juntar a branch dela de novo (métricas, Grok, contrato) e conferir o placar.
2. Quando o Antigravity terminar a D1e: juntar `feat/vms-e-workers`, conferir `/vms` e `/workers` em 1440, 768 e 375, e procurar dado inventado.

## 5. Pendências e riscos
- O teste do pacote Vega (`npm test` em `packages/vega`) quebrava com a pasta `src/distilla`; corrigido para varrer subpastas.

## 6. Ligações
`docs/integracoes/pecas-visuais.md`, `docs/diario/execucoes/D1e-prompt-antigravity-vms-e-workers.md`, `[[2026-10-29--claude-code--galaxia-pecas-e-loops]]`, `[[2026-10-30--claude-code--testes-da-frota]]`.
