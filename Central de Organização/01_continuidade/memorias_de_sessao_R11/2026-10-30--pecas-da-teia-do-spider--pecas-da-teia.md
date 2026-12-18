# Peças da teia do Spider — memória do agente

- **Data:** 2026-10-30 · **Agente:** grok (bot pecas-da-teia-do-spider; frente 10 "merge e entrega") · **Projeto/branch:** painel-a2a · main
- **Comando:** fa9cf44e-d95a-4006-8559-5c5726ed1190 (pedido do Gabriel de 30/10/2026: arte de alto nível para a teia do Spider no painel)

## 1. Estado em uma tela
- Oito peças finais prontas e no bucket privado `spider-pecas` (Supabase Storage), com os oito originais (`-original`), `manifest.json` e `preview.jpg` (folha de contato 1600 px).
- Pasta local no box: `/workspace/a2a/pecas-da-teia-do-spider/entrega/`.

| Arquivo | Frente | Gerador | Tamanho real |
|---|---|---|---|
| no-sol.png | 1 "Spider: nó Sol" | Gemini Pro (web) | 2048x2048 |
| no-diretor.png | 2 "Spider: nó Diretor" | Gemini Pro | 2048x2048 |
| no-gerente.png | 3 "Spider: nó Gerente" | Gemini Pro | 2048x2048 |
| no-industria.png | 4 "Spider: nó Indústria" | Gemini Pro | 2048x2048 |
| no-worker.png | 5 "Spider: nó Worker" | Gemini Pro | 2048x2048 |
| banner.png | 6 "Spider: banner da página" | Gemini Pro | 2048x1143 (original 2752x1536) |
| teia-fundo.jpg | 7 "Spider: fundo da teia 4K" | Gemini Pro | 2752x1536 (não chegou a 4K) |
| teia-loop.mp4 | 8 "Spider: loop da teia" | Grok Imagine (vídeo só texto, 1080p, 6 s, 16:9) | 1904x1072, 6,04 s, 24 fps |

- Prompts: os do pedido, literais, em `f*/prompt.txt` (banner com a linha extra "Keep the spider's design exactly as in the attached portrait."). Todas as imagens com as duas referências anexadas (`referencias/spider-hero.jpg`, `referencias/estacao-spider.jpg`). Variação escolhida: a única gerada em cada chat (1 de 1).

## 2. Decisões e o porquê
- **Troca de faixa:** frentes 1 a 6 saíram do ChatGPT para o Gemini Pro (vizinho da faixa, como o pedido permite), porque o ChatGPT estava sem login no box.
- **Frente 9 ("Spider: upscaling", Gemini Pro):** conferência sem geração. Os nós já saíram do Gemini Pro em 2048x2048, então não houve ampliação generativa; o banner saiu maior (2752x1536) e foi reduzido a 2048 no lado maior por Lanczos (Pillow). Os "originais" PNG são conversão sem perdas do JPEG do Gemini.
- Fundo e vídeo entregues como cópia byte a byte (qualidade mantida).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- `a2a bucket criar` deu status 544 (timeout do banco do Storage) na primeira tentativa; na segunda criou. Depois disso todos os `a2a bucket enviar ... --sobrescrever` passaram de primeira. Verificação: `a2a bucket listar spider-pecas` (18 objetos).
- O MP4 do Grok vem com faixa de áudio AAC ambiente baixa (média -40,9 dB) e uma capa MJPEG embutida; o Storage gravou o MP4 como `application/octet-stream`.
- O Gemini entregou no máximo 2752x1536 no 16:9.
- Agentes registrados: `pecas-da-teia-do-spider--gemini-web--spider-upscaling` e `pecas-da-teia-do-spider--other--merge-e-entrega`.

## 4. Como continuar (próximos passos exatos)
1. Ligar as peças na página `/spider` do painel (baixar com `a2a bucket baixar spider-pecas <arquivo>`).
2. Tocar `teia-loop.mp4` com `muted loop playsinline`; se o salto no reinício incomodar, fazer cross-fade de ~0,5 s no fim ou ping-pong.
3. Se quiser fundo mais calmo no centro, escurecer com um gradiente radial no CSS por cima de `teia-fundo.jpg`.

## 5. Pendências e riscos (conferência honesta)
- **Nós:** fundo preto puro, sem texto/marca d'água visível, metal frio e cor só na joia. Indústria e Worker ocupam menos que os 78% pedidos (~60% e ~55%); Sol ocupa mais (~85-90%). Fios chegam até a borda.
- **Banner:** desenho da aranha fiel ao retrato; paleta fria. Fundo azul-grafite com névoa (não preto profundo), terço direito mais escuro mas com fios (não vazio), aranha vista de frente/levemente de cima, fio de luz do abdômen pouco evidente.
- **Fundo:** a névoa azul deixou o centro mais claro que as bordas (o pedido queria centro calmo/escuro); não é 4K.
- **Loop:** mesma composição no primeiro e no último quadro, mas fios, nós e névoa deslocados (diferença média 8,8/255, maior que entre primeiro e meio, 7,4): o loop não é perfeito. Só uma variação foi gerada.
- Nada foi comprado; só cotas de assinatura.

## 6. Ligações
- Manifesto: `spider-pecas/manifest.json` · pasta `/workspace/a2a/pecas-da-teia-do-spider/` (box) · pedido `PEDIDO_fa9cf44e.md`.
