PEDIDO À FROTA — peças do mapa do Spider (clusters, aranha vista de cima, folha de caminhada). Pedido do Gabriel (30/10/2026): a teia do /spider vira um mapa com zoom, clusters por empresa e projeto, todas as tarefas e várias aranhas reais com rádio entre elas.

CONTEXTO
O Spider é o Especialista que interconecta a teia dos agentes. Identidade: aranha mecânica poderosa, metal frio com fios de luz. Paleta fria: prata-aço #aeb9ca, gelo #eaf3ff, grafite #11151c, aço-sombra #6b7789. As peças serão desenhadas em modo aditivo (luz sobre o fundo escuro do painel): FUNDO PRETO PURO #000000 em todas, nada cortado, nada de texto. Referências de estilo (baixe e anexe nos chats):
- Retrato: https://sintetica-painel-olive.vercel.app/painel/spider/fontes/spider-hero.jpg
- Nó da teia (já pronto): https://sintetica-painel-olive.vercel.app/painel/spider/teia/no-diretor.webp
- Banner (já pronto): https://sintetica-painel-olive.vercel.app/painel/spider/teia/banner.webp

FRENTES (abertas ao mesmo tempo; um chat por frente; os nomes abaixo são os nomes exatos dos chats)
| # | Frente | Ferramenta | Entrega |
|---|---|---|---|
| 1 | "Spider: placa de empresa" | Gemini Pro (worker gemini_web, conta gemini-pro), 1:1, maior tamanho | placa-empresa.png |
| 2 | "Spider: placa de projeto" | Gemini Pro (outro chat), 1:1 | placa-projeto.png |
| 3 | "Spider: aranha vista de cima" | Gemini Pro (outro chat), 1:1 | aranha-topo.png |
| 4 | "Spider: folha de caminhada" | Grok Imagine (worker grok_web), imagem 3:2 | aranha-caminhada.png |
Se alguma ferramenta estiver sem login ou sem cota, diga na hora qual e passe a frente para o vizinho da faixa (Grok ↔ GPT ↔ Gemini), registrando a troca. A regra do Gabriel vale: toda peça gerada passa pelo Gemini Pro (upscaling) antes de ir à tela; se já saiu do Gemini Pro em 2048 px, a conferência basta.

PROMPTS (use literalmente)
Frente 1: "Top-down ground plate for a company district on a luminous mechanical spider web map. SUBJECT: a large circular dais seen from directly above, brushed titanium (#aeb9ca, #11151c) with concentric rings of fine ice-white circuitry, eight radial threads of light leaving the rim and fading to black, small hexagonal brackets around the edge, a calm empty center where a label will sit. COMPOSITION: perfectly centered, filling 88% of a square frame, pure black background #000000, nothing cropped. LIGHT: thin cool rim light on every edge, soft inner glow. TREATMENT: cold steel and ice-white only. REGISTER: ultra-detailed premium sci-fi concept art, same family as a fleet of space stations. AVOID: text, watermark, logo, color other than cold steel and ice-white, cartoon look, plastic texture, over-HDR. 1:1, highest resolution, solid black background."
Frente 2: o mesmo prompt, mas "a smaller, lighter hexagonal plate with a single ring of circuitry and six radial threads, simpler and thinner than a company dais".
Frente 3 (anexe o retrato do Spider como referência de design, sem mudar o desenho dela): "The mechanical spider SPIDER seen from directly above (top-down orthographic), body centered, eight articulated legs spread symmetrically in a walking pose, brushed titanium plates (#aeb9ca, #11151c), the abdomen core and the cluster of lenses glowing ice-white (#eaf3ff), hydraulic pistons at the joints. COMPOSITION: the whole animal inside 82% of a square frame, head pointing UP, pure black background #000000, nothing cropped. LIGHT: cold rim light on every plate edge. AVOID: text, watermark, logo, warm or purple light, extra spiders, web, cartoon look, plastic texture. 1:1, highest resolution, solid black background."
Frente 4: "A 3 by 2 contact sheet (3 columns, 2 rows) of six frames of the same top-down mechanical spider SPIDER walking forward, head pointing up in every frame, identical body and design in all six frames, only the legs change position to show one full walking cycle (alternating tetrapod gait), equal frame size, pure black background #000000 in every cell, no borders, no text. Brushed titanium (#aeb9ca, #11151c), lenses and abdomen core glowing ice-white. 3:2, highest resolution." (peça uma segunda variação se a primeira trocar o desenho do corpo entre os quadros; entregue a que mantiver o corpo igual)

COMO ENTREGAR
1. Sem download manual: no Gemini, "Download full size image" salva sozinho em Downloads (anexo pelo Drive; "Create image" ligado); no Grok, fetch da imagem dentro da página; no ChatGPT, canvas no naturalWidth ou link compartilhado.
2. Arquivos: placa-empresa.png, placa-projeto.png, aranha-topo.png, aranha-caminhada.png, mais os originais antes do upscaling com sufixo -original. Envie ao bucket privado spider-pecas (`a2a bucket enviar spider-pecas <arquivo> --destino <nome>`), mais manifesto-mapa.json com, por arquivo: gerador, modelo que o site mostrou, data, tamanho em pixels, prompt usado e variação escolhida.
3. Avise com `a2a responder --comando <id deste comando> --texto "..."` a cada frente pronta e quando tudo estiver no bucket.
4. Nada de compra, plano ou crédito: só as cotas das assinaturas. Cada agente registrado com a logo da ferramenta e o nome exato do chat.
5. Não invente regra nem trava: se algo não puder ser feito, diga o que não será feito.
FIM: quatro arquivos no bucket spider-pecas, cada um conferido contra o prompt (fundo preto puro, sem texto, mesma aranha), e o manifesto.
