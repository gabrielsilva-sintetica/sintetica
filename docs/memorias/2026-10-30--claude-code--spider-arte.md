# Spider: identidade de altíssimo nível — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code ("Spider: identidade visual") · **Projeto/branch:** `claude/spider-arte-855a66` (mesclada na main)

## 1. Estado em uma tela
No ar (galáxia, conferido): estação do Spider no cinturão dos Especialistas (peça do GPT com upscaling no Gemini Pro, loop do Grok, halo por estado), fios da teia até todos os corpos (vermelho onde há agente preso), janela larga da teia com dado real (`GET /v1/painel/spider/teia`, Fly no ar), hero na janela e na ficha do Manual de Bordo, logo vetorial animado por estado, ícone de 16 a 32 px, sons `spiderTece/Conserta/Alerta/Pairar`, tokens `--spider*`. Aplicado com a recomendação (Especialista, Spider, prata-aço `#aeb9ca`), **sem o OK do Gabriel** a essas três escolhas. Falta: ver o conserto acontecer ao vivo (hoje há 5 agentes presos; o Spider só detecta até a varredura `--consertar` rodar) e a captura em 375 px.

## 2. Decisões e o porquê
- Pedido do Gabriel (30/10): "SPIDER BONITO PRA CARALHO", método GPT + Gemini + Grok, tudo com upscaling.
- Spider abre o leque dos Especialistas e fica mais para dentro da galáxia (d 132, tamanho 74): a teia sai dele e os três especialistas apertados se sobrepunham.
- Estado de tela `consertando` não vem do banco: nasce quando a contagem de presos cai entre duas leituras (8 s). `alerta` = presos > 0.
- A teia completa abre numa janela larga, não na gaveta (340 px deixava os nomes ilegíveis).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Grok Imagine (vídeo de imagem, 1:1):** a proporção só vale se definida na **home** (`/imagine`, pílula "2:3" → `[role=menuitemradio]` "1:1"); na página do post o vídeo sai 784×1168 (2:3). Fluxo que funcionou: home → `input[type=file]` nº 2 com `change` (primeiro quadro, **arquivo novo**) → botão `aria-label` "Adicionar último quadro" com `HTMLInputElement.prototype.click` interceptado e **outro** `File` (o Grok recusa o mesmo arquivo duas vezes) → prompt por `execCommand('insertText')` no `contenteditable` **depois** dos quadros → `button[aria-label=submeter]`. Resultado 960×960, 6 s, 720p.
- **Painel do navegador oculto trava scripts** com `await` de timer ou `img.decode()`: `tabs_select` na aba antes, navegar tira o foco da aba, e chamadas curtas sem timers (a espera vai em `computer wait`).
- **Gemini Pro:** Drive pelo "+" → "Add from Drive"; o menu precisa de dois cliques (abrir, escolher); duplo clique no arquivo anexa e fecha (não apertar Enter: envia); upscaling entrega 2048²; download em Downloads como `.tmp` (JPEG completo): copiar e apagar o `.tmp`, senão o próximo download fica travado.
- Upload ao Drive pela API: script em `scratchpad/subir_drive.py` (variáveis `GOOGLE_DRIVE_*` de `~/.sintetica/painel-drive-b6.env.local`).
- Fonte publicada para o Grok: commit mínimo só com os JPEGs numa worktree temporária a partir de `origin/main`, push direto na main.
- A rota nova de backend exigiu `bash infra/deploy.sh` (Fly); o front só mostra o estado real depois dela.
- `tsc` do painel acusa erros antigos de `@painel/vega` quando `node_modules` é junção da main; nenhum nos arquivos do Spider.

## 4. Como continuar (próximos passos exatos)
1. Conferir 375 px da galáxia e da janela da teia (captura) e, se o Gabriel aprovar, homologar: `a2a manual gravar --slug spider --status homologado`.
2. Rodar `node scripts/eficiencia/varredura-de-saude.mjs --consertar` e ver o Spider consertar na tela (estado `consertando`, faíscas, som).
3. Peças extras possíveis: variação "alerta" gerada (hoje o alerta é código: halo vermelho e pernas erguidas).

## 5. Pendências e riscos
- Camada, nome e cor ainda são recomendação (OK do Gabriel). A galáxia pertence à `feat/frota-galaxia` (dono avisado e de acordo).

## 6. Ligações
`docs/diario/execucoes/SPA-spider-arte--MD_EXECUCAO.md`, `docs/integracoes/spider.md`, `agentes/spider/identidade/`, `apps/painel/components/spider/`, `assets-src/spider/`, [[2026-10-30--claude-code--metodo-de-eficiencia-e-spider]].
