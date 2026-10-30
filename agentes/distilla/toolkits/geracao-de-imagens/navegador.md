# Rotina do navegador: gerar no ChatGPT e no Grok Imagine

> Sobe para: [geração de imagens](README.md). Criada em 2026-10-28 (frente `geracao-multimodelo`).
> Para qualquer agente com navegador logado pelo humano: Claude Code (navegador do app ou Chrome), Antigravity (navegador
> dele) ou Grok Bot. A escolha da faixa (Gemini, GPT ou Grok) está no [README §0](README.md#0-qual-gerador-para-quê).
> A Gemini continua pela rota do Antigravity ([antigravity/](antigravity/README.md)).

## 0. Antes de abrir o site (portão de decisão)
1. A peça pode ser código (SVG, CSS, canvas, componente)? Então **não gere**.
2. Decida: qual peça, onde entra, a faixa, a proporção, o tamanho, o fundo (opaco ou transparente), a duração (vídeo) e o
   texto que fica no HTML por cima.
3. Escreva o pedido JSON de [MODELOS_DE_PROMPT.md](MODELOS_DE_PROMPT.md) (oito blocos, paleta em hex, `evitar`).
4. Compile o pedido num texto só (§3). Guarde o texto: ele vai no descritor.

## 1. Regras do navegador (valem nos dois sites)
- **O login é do humano.** O agente nunca digita senha, não cria conta, não troca plano, não aceita termo e não compra.
  Tela de login, verificação, termo ou plano: pare e peça ao humano.
- **Cookie:** recuse o que não é essencial.
- **Download:** só o que a tarefa gerou. Nada de outras conversas, histórico ou arquivos da conta.
- **Nada da conta no Git:** nem link de conversa, nem e-mail, nem captura com dado pessoal.
- **Qualidade mais alta sempre:** a maior opção de tamanho e qualidade que a interface oferecer. Nunca amplie o arquivo
  para parecer maior: o tamanho registrado é o real.
- **Navegador compartilhado:** se outra sessão usa o mesmo navegador, trabalhe numa aba sua e não mexa na aba dela.
- **Download sem clique (método padrão, aprovado pelo Gabriel em 2026-10-28):** nada de Baixar manual nem de parar para
  pedir confirmação. GPT: Compartilhar → Esta imagem → Apenas a imagem → Copiar link; o link público sai da resposta de
  `POST /backend-api/share/post/link` (campo `permalink`) nas requisições de rede da aba, e o
  [`baixar_gerado.sh`](baixar_gerado.sh) baixa o PNG original. Grok: a imagem já tem endereço público (o id vem dos links
  `/imagine/post/<id>` da página); o vídeo baixa depois de Ações da postagem → Compartilhar.

## 2. ChatGPT (faixa: peça elaborada e artística)
| Passo | Como |
|---|---|
| Onde | `chatgpt.com/images`, campo "Descreva uma nova imagem". Esforço de raciocínio no **máximo** (Alta). Não há seletor de tamanho nem de proporção: vão no texto |
| Pedir | o texto do §3 e, no fim: `One image, aspect ratio [16:9], the largest size available, highest quality.` Fundo transparente: `Transparent background (PNG with alpha), isolated subject, no ground shadow.` |
| Esperar | a imagem **final**. O ChatGPT às vezes mostra uma prévia e refaz; espere a geração terminar |
| Baixar | **por script**: `bash baixar_gerado.sh gpt <permalink> <saida.png>` (o permalink vem do compartilhamento, ver §1). Escolhe sozinho o PNG original entre as versões da página (a primeira é uma miniatura 1200×630) |
| Fundo | pedido no texto, o fundo transparente **vem de verdade** (PNG `rgba`, cantos com alfa 0). O visualizador mostra fundo escuro: não se engane, confira o arquivo. **Remover fundo** só se o alfa não vier (na prova, ele deixou mais reflexo que o original) |
| Não use | **Redimensionar** para "chegar ao 4K": é ampliação, apaga a marca C2PA e o tamanho deixa de ser real |
| Editar | na **mesma conversa**, uma mudança por vez, dizendo o que fica fixo: `Keep everything exactly. Only change: …` |
| Cota | a mensagem de limite diz quando volta. Passe para o vizinho da faixa (Gemini ou Grok), registre a troca e siga |

## 3. Grok Imagine (faixa: peça simples, em volume)
| Passo | Como |
|---|---|
| Onde | `grok.com/imagine`. Imagem: modo **Qualidade 2.0** (não Velocidade), contagem até ×12, proporções 2:3, 3:2, 1:1, 9:16 e 16:9. Vídeo: 480p ou 720p (**1080p bloqueado no plano atual**), 6, 10 ou 15 s, com áudio |
| Série | o mesmo **bloco de marca** em todas as peças; peça as variações de uma vez (`4 variations, numbered`) e mude só o que a série muda |
| Vídeo | de texto ou de uma imagem já escolhida (animar a imagem segura melhor a direção). Loop: `seamless loop, first and last frame identical`; confira a emenda |
| Baixar | **por script**: imagem `bash baixar_gerado.sh grok <id> <saida.jpg>` (ids dos links `/imagine/post/<id>` da página, um por peça da série); vídeo: compartilhe e passe a URL `assets.grok.com/.../generated_video.mp4` (o `src` do `<video>`). Em série, baixe todas e escolha numa folha de contato |
| Fundo | o Grok **não entrega alfa**. Use Remover fundo na peça, ou fundo sólido e `recortar_fundo.sh` |
| Áudio | o vídeo vem com faixa de áudio: tire com `-an` no pós-processo |
| Cota | como no ChatGPT: registre e passe para o vizinho |

## 4. Como os oito blocos viram um texto só
Na ordem dos blocos, em frases curtas: (1) o que é e onde entra, (2) assunto, (3) composição (onde fica o foco e onde o
HTML vai cobrir), (4) objetos, (5) luz pelo comportamento, (6) tratamento com a paleta em hex, (7) registro, e por fim
`Avoid: …` com o núcleo e a cauda do `evitar`. No navegador, **tamanho, proporção, fundo e duração vão no texto**. Na
API, iriam como parâmetro: hoje as rotas de API estão só documentadas (decisão de 2026-10-28: navegador primeiro).

## 5. Depois de baixar (todo gerador)
1. **Achar o arquivo:** o mais novo na pasta de downloads do navegador (no Windows, `%USERPROFILE%\Downloads`).
2. **Mover** para os originais, fora do Git (Drive do projeto ou `C:\dev\_painel_assets_originais\<frente>\`), com o
   nome `<peca>.<ext>`.
3. **Conferir por comando:**
   ```bash
   ffprobe -v error -select_streams v:0 -show_entries stream=width,height,pix_fmt,r_frame_rate:format=duration,size -of default=nw=1 <arquivo>
   ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 <arquivo>   # vazio = sem áudio
   ```
   `pix_fmt` com `a` (`rgba`, `ya8`, `yuva420p`) = tem alfa. Fundo "transparente" sem alfa = pedir de novo, ou fundo
   sólido e `recortar_fundo.sh`.
4. **Descritor** `<peca>.json` ao lado do pedido, com `nome`, `gerador` (`gemini`, `gpt` ou `grok`), `rota`
   (`navegador`), `modelo` (o nome que o site mostrar), `data`, `proporcao`, `tamanho_real`, `prompt`, `evitar`,
   `referencias`, `destino` (`codigo`, `ativo` ou `referencia`), `derivados`, `marca` (SynthID, C2PA ou o que houver)
   e `original` (caminho ou ID do Drive).
5. **Pós-processo:**
   - imagem: `bash imagem_para_web.sh <img> <pasta> "<alt>" [lcp] [larguras]` com larguras só até a largura real. Com
     alfa, o AVIF sai com duas trilhas (cor e alfa) e o WebP em `yuva420p`: confira com `ffprobe` antes de publicar;
   - fundo sólido para recortar: `bash recortar_fundo.sh <img> <saida.png> [0x00FF00]`;
   - ilustração plana: `vetorizar.py`, depois SVGO e `auditar_svg.py`;
   - vídeo (sem áudio, para fundo):
     ```bash
     ffmpeg -i in.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 -pix_fmt yuv420p out.webm
     ffmpeg -i in.mp4 -an -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4
     ffmpeg -i in.mp4 -frames:v 1 -c:v libwebp -quality 80 poster.webp
     ```
     Cada arquivo até 5 MB; o vídeo pausa fora da tela e vira pôster com movimento reduzido.
6. **Catálogo** (painel A2A): um registro na coleção `componentes` com os campos do descritor:
   `a2a registro gravar componentes --chave <peca> --dados @<peca>.json --tags <gerador>,<projeto>`.

## 6. O que foi medido
Medido em 2026-10-28 (teste T24 da B8 do painel A2A e prova da frente `geracao-multimodelo`). Quem medir de novo
atualiza a tabela com a data.

| | ChatGPT (Images 2.5) | Grok Imagine (Qualidade 2.0) | Nano Banana Pro pelo Antigravity (T23) |
|---|---|---|---|
| Onde se gera | `chatgpt.com/images` | `grok.com/imagine` | agente do Antigravity |
| Tamanho real | **1672×941** em 16:9 (pedido 3840×2160) e **1254×1254** em 1:1; sem seletor de tamanho | **1408×1408** em 1:1 | **1376×768** em 16:9, apesar do pedido "4K" |
| Formato | PNG rgb24 | JPEG yuvj420p | JPEG |
| Fundo transparente | **sim**, pedido no texto: PNG `rgba`, cantos com alfa 0 | **não vem**; Remover fundo ou `recortar_fundo.sh` | não documentado |
| Vídeo | não gera | 1280×720, 6 s, 24 fps, H.264 + **áudio AAC**; 1080p recusado no plano | Omni ou Veo (não medido) |
| Tempo | ≈ 45 s por imagem | ≈ 15 s para 4 imagens; ≈ 50 s por vídeo | — |
| Marca | C2PA (OpenAI); some ao ampliar | C2PA (Grok Imagine) + EXIF "Signature" | SynthID |
| Download | por script, a partir do link público (`baixar_gerado.sh gpt`) | por script (`baixar_gerado.sh grok`), imagem direto e vídeo depois de compartilhado | — |
| Cota | sem aviso no teste | janela de 18 h (imagem, imagem pro, edição, vídeo, vídeo 720p) | não publicada |

**Consequência:** sempre o máximo de cada gerador, conferido no arquivo. A Gemini é a faixa do 4K: se a rota entregar
menos que o pedido (como os 1376×768 do Antigravity na T23), gere de novo pela rota que entrega 4K (o seletor de tamanho
do app do Gemini ou do AI Studio, ou `image_size: "4K"`). O GPT e o Grok entregam o máximo deles (acima); o vídeo do
Grok sobe para 1080p quando o plano subir. Peça que precisa de
mais que ~1,7K: registre o tamanho real e sirva o `srcset` só até ele.
