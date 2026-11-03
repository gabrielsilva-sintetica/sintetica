# Modelos de vídeo abertos na GPU gratuita: onde cada um serve, por quê e como escrever o prompt

> Conclusões de um teste real (03/11/2026) de **Wan 2.2 5B, LTX 2.5, HunyuanVideo 1.5 e Mochi 1** numa T4 de 15 GiB do Google Colab. Escrito para ser lido sozinho, sem depender de nenhum projeto: serve de insumo ao método Prompt-Lens (escolha do modelo e escrita do prompt de vídeo). Números completos e receita de execução ficam no repositório da Sintetica (`agentes/colab/receitas/VIDEOS_ABERTOS.md`).

## 1. O que foi testado, e o limite disso
- **Peça:** uma fundição orbital de GPU (imagem 1080x1080 de fundo preto, com cilindro de vidro e anel âmbar, três chaminés, quatro braços com painéis violeta). Objetivo: animar luz e brilho, estrutura parada, câmera travada, fundo preto.
- **Um texto-para-vídeo e um imagem-para-vídeo por modelo, de 2 s** (Mochi: só texto, 1 s, porque não tem imagem-para-vídeo). Mesmo prompt, semente 7. **Uma peça por combinação: é indício, não estatística.** Máximos de resolução e de duração **não foram testados**.
- **As três imagem-para-vídeo usaram a mesma imagem e o mesmo prompt**, mas saíram em resoluções diferentes (Wan 512x512, LTX 512x512, Hunyuan 640x640, que o próprio modelo escolhe pelo tamanho da imagem): o tempo e a VRAM do Hunyuan não se comparam 1 a 1.
- Medidas: SSIM entre o primeiro e o último quadro (1 = o laço fecha sozinho), % da peça que muda entre quadros vizinhos, % do fundo que fica preto. Mosaicos com o instante em cada quadro (kit `estudo-de-videos` do Prompt-Lens).

## 2. Resultados
| Peça | Tempo | VRAM | SSIM 1º/último | Peça muda | Fundo preto | O que se vê |
|---|---|---|---|---|---|---|
| Wan, imagem 512x512 | **233 s** | 12,62 GiB | **0,983** | 15,3% | 95,4% | estrutura firme, brasa e disco pulsam, fundo limpo |
| Wan, texto 832x480 | 370 s | 13,54 GiB | 0,998 | 0,6% | 92,3% | quase parado; geometria simplificada |
| LTX, imagem 512x512 | 660 s | **7,93 GiB** | 0,655 | 20,1% | **99,1%** | fundo mais limpo, mas a peça gira |
| LTX, texto 832x448 | 727 s | 7,93 GiB | 0,220 | 34,8% | 97,5% | o mais fotográfico; não segue o assunto; câmera e escala mudam |
| Hunyuan, imagem 640x640 | 1.094 s | 14,45 GiB | 0,944 | **1,7%** | 91,8% | a mais fiel à imagem; estrelas no fundo |
| Hunyuan, texto 848x480 | 1.893 s | 14,47 GiB | 0,850 | 0,7% | 3,4% | cumpre o gesto; fundo roxo com estrelas, visual de brinquedo |
| Mochi, texto 848x480, 1 s | 1.310 s | 10,62 GiB | 0,753 | 13,5% | 83,8% | boa textura e luz; compõe por conta própria (vista de cima, à esquerda) |

## 3. Onde cada um serve (direção do Gabriel + o que se mediu)
- **Wan 2.2 5B, para gerações em massa rápidas.** Direção do Gabriel: "parece mais ideal". Medido: o mais rápido (233 s imagem, 370 s texto); com imagem de partida o laço quase fecha. O texto-para-vídeo dele simplifica a geometria: não serve para peça que tem de casar com um desenho.
- **LTX 2.5, para criação de alto nível fotográfico em aplicações comuns, sem os modelos caros** (Seedance, Kling, Flux e demais de alto realismo). Direção do Gabriel: "faz muito sentido". Medido: o visual mais fotográfico dos quatro e o mais leve (7,93 GiB em fp8), mas **não segura câmera travada** (20 a 35% da peça muda) e, em texto, não seguiu o assunto descrito. Serve onde o assunto livre é aceitável. Sai com faixa de áudio.
- **HunyuanVideo 1.5, para casar com a referência.** Direção do Gabriel: ativo visual já predefinido que precisa ser muito preservado, onde se cria flutuação e movimento por cima; e ele tem **estilo visual próprio** que coloca sobre a geração. Medido: a imagem-para-vídeo mais fiel (1,7% da peça muda) e o estilo próprio aparece (estrelas e fundo colorido onde se pediu preto; no texto, fundo roxo saturado de brinquedo). O mais lento e pesado na T4.
- **Mochi 1, como modelo auxiliar.** Direção do Gabriel: quando a velocidade não importa, reserva se outro parar e peças de teste; só texto-para-vídeo, então o brandbook entra só por descrição no prompt, sem imagem de referência; fora a ótima textura e luz, não tem vantagem sobre os outros. Medido: textura e luz boas, composição livre, confirma. **A economia de unidades de computação que se esperava dele não existiu** (seção 4).

## 4. Custo em unidades de computação (CU): segue o tempo, não a memória
- A T4 cobra **por hora de VM ligada** (~1,5 CU/h nesta rodada: 6,1 CU em cerca de 4 h), não por VRAM ou RAM. Usar menos memória só economiza CU se a geração ficar mais rápida.
- Aqui não ficou: o LTX usou a menor VRAM (7,93 GiB) e levou 660 a 727 s; o Wan usou 12,6 GiB e levou 233 s; o Mochi usou 10,62 GiB e levou 1.310 s para 1 s de vídeo (3,5 vezes o tempo do Wan texto-para-vídeo) e mais RAM que o Hunyuan (31,5 contra 21 a 22 GiB).
- CU estimada por peça (tempo × ~1,5 CU/h): Wan 0,10 e 0,16 · LTX 0,28 e 0,31 · Hunyuan 0,46 e 0,79 · Mochi 0,55.
- Das 6,1 CU, só ~2,6 foram geração. O resto foi VM ligada em download de pesos, carga, seis tentativas que falharam e espera: **acertar a receita de primeira vale mais CU que escolher o modelo mais leve.**

## 5. Lições para escrever prompt de vídeo (o que se viu)
1. **Texto não reproduz um ativo específico.** Nos quatro texto-para-vídeo, a mesma descrição minuciosa da fundição virou outra coisa em cada modelo (Wan: cilindro estilizado; LTX: chama de vela com chão refletindo; Hunyuan: máquina de brinquedo roxa; Mochi: reator visto de cima). **Se o ativo precisa ser reconhecível, use imagem de partida** (imagem-para-vídeo); descrição só guia o movimento e o clima.
2. **Formato "still animado":** um gesto só, que volta ao ponto de partida, câmera travada, luz descrita pelo comportamento. Foi o que mais manteve a peça firme.
3. **O bloco AVOID dentro do texto não impediu estrelas nem fundo colorido no Hunyuan (nas duas peças).** Hipótese, **não testada**: as variantes destiladas rodam sem guia negativa (CFG 1,0), então nomear "stars" no texto positivo só as chama. Antes de contar com AVOID, teste a mesma peça e semente sem o bloco, com a restrição escrita de forma positiva ("fundo preto vazio").
4. **Limite de texto do Mochi: 256 tokens.** O prompt de 310 foi cortado no fim, justamente onde estava o AVOID. Para o Mochi, escreva uma versão curta.
5. LTX: a documentação do próprio modelo pede um parágrafo corrido de até 200 palavras (o prompt usado tem 178).
6. **Câmera "travada" no texto não garante câmera travada:** o LTX girou a peça e mudou a escala mesmo com "fixed locked camera". Meça o movimento (SSIM e % da peça que muda), não confie só no que o prompt pediu.

### Prompt-base usado (texto-para-vídeo; no imagem-para-vídeo muda só o bloco COMPOSITION, que passa a "foundry at the exact same position, size and angle as the image")
```
Cinematic locked-off 1:1 video plate in a premium photoreal sci-fi 3D render look, 24 fps, 2 seconds, seamless loop. SUBJECT: one orbital GPU foundry in dark gunmetal, a glass cylinder at its center holding a ring of glowing amber light, three short chimney stacks with orange-lit tubes, four thick arms with violet light panels, two slim robotic arms folded behind the cylinder. COMPOSITION: foundry centered, filling 60% of the frame, high three-quarter angle, fixed locked camera, pure black background #000000. SCENE: only the foundry. LIGHT AND MOTION: one gesture only, the amber ring slowly swells from a dim glow to a bright glow and settles back to exactly the same dim glow, the stack lights and violet panels breathe with it, everything else perfectly still. TREATMENT: brushed gunmetal and glass, palette #030305 #7C3AED #C084FC #E9D5FF #F59E0B, soft bloom on the lights only. REGISTER: calm industrial heartbeat, last frame identical to the first. AVOID: camera movement, zoom, rotation, cuts, a second gesture, morphing, new objects, stars, colored noise in the black background, text, logo, watermark, cartoon look, plastic texture.
```

## 6. O que não foi testado
Durações acima de 2 s e resoluções acima das da tabela; 720p do Hunyuan; bf16; o conteúdo do áudio do LTX; dois modelos ao mesmo tempo (a conta recusa a segunda T4: `Allocation refused`); GPU maior que a T4; a hipótese do AVOID da seção 5; nenhuma peça passou pelo upscaling no Gemini nem foi para a tela.
