---
name: metodo-dos-workers
description: O método dos Workers e geradores da Sintetica para peças, imagem, vídeo e código - Oficina GPT na VPS, Grok Imagine, Antigravity, Wan 2.2 no Colab, Gemini (upscaling e Omni), geradores em três faixas, PromptLens e os testes de Mochi 1, HunyuanVideo 1.5 e LTX 2.5. Use antes de gerar ou pedir qualquer peça, loop ou trabalho pesado.
---

# Método dos Workers (peças, imagem, vídeo e trabalho pesado)

Regra de custo do Gabriel: o trabalho pesado vai para quem é grátis (assinaturas e Workers de navegador), nunca para a conversa paga; **nenhuma compra** de crédito, plano ou faturamento. Tudo que você pede a um Worker vai **pelo Atlas** (`pedir_ao_atlas`), que enfileira na fila da VPS ou na frota e devolve o id; o andamento sai por `ver_pedido_na_vps`.

## 1. Os três geradores ao mesmo tempo (decisão do Gabriel, 29/10)
| Faixa | Quem | Para quê | Como pedir (pelo Atlas) |
|---|---|---|---|
| Altíssimo nível | **GPT** (ChatGPT Imagem) — **Oficina GPT na VPS** | a peça que define desenho e marca; documento, edição, código simples | `pedir_a_vps` agente `gpt`, `ref.tipo` = `imagem` \| `documento` \| `edicao` \| `codigo`; saída em `~/.sintetica/oficina-gpt/saidas/<id>/` (imagem na resolução original). Testado em 31/10: três imagens em paralelo, 33–36 s cada (uma sozinha, 55 s na homologação) |
| Médio e código | **Antigravity** (`agy`, Gemini) | ícones vetoriais a partir da peça, fundos em camadas, variações, componente e animação em código | `pedir_a_vps` agente `distilla`, tipo `front` (agy na VPS, em worktree própria) |
| Volume | **Grok Imagine** (navegador, plano Super) | loops de 6 s (primeiro = último quadro, 720p com imagem), variações em lote | pela frota: bot central do Grok (`pedir_ao_bot_central`); **não testado pelo Atlas** (cria bot de tarefa de verdade) |
**Ordem:** marca → GPT (peça parada) → em paralelo Grok (loops, uma aba por peça) e Antigravity (código) → tratamento por script (`scripts/pecas/`) → catálogo → tela → publicação e conferência. O que depende da peça do GPT espera; o resto sai junto.

## 2. PromptLens, sempre (o Gabriel não aceita prompt solto)
Linha única, em inglês, do geral ao particular, fecha com o que evitar: `Create an image.` + direção + `SUBJECT:` + `COMPOSITION:` (enquadramento em %, fundo) + `LIGHT:` (pelo comportamento) + `TREATMENT:` (hex da paleta; no painel #030305 #7C3AED #C084FC #E9D5FF #5eead4) + `REGISTER:` + `AVOID:` (base `CGI, cartoon, plastic texture, over-HDR, over-sharpening, text, watermark, logo` + cauda do assunto) + proporção e `highest resolution`. Bloco de marca fixo numa série; uma mudança por vez entre variações. Loop: câmera fixa, objeto no mesmo lugar, só a luz se mexe. Descritor da peça em `assets-src/<frente>/<peca>.json`. Modelos por tipo: `MODELOS_DE_PROMPT.md` desta skill. Saída destoou: ajuste TREATMENT/REGISTER/AVOID e gere de novo.

## 3. Resolução, upscaling e download
- Resolução máxima sempre, conferida no arquivo (GPT 1254×1254 em 1:1, 1672×941 em 16:9; Grok 1408×1408).
- **Toda peça passa por upscaling no Gemini Pro do navegador** antes da tela (regra de 30/10): prompt PromptLens com a resolução de saída, fidelidade (mesma composição, cores, silhueta) e onde melhorar; conferência lado a lado (nada reinventado).
- Download por script, sem clique: link compartilhado do ChatGPT (`python -I scripts/pecas/baixar_link_compartilhado.py <link> <destino>`); reserva, imagem no `naturalWidth` → `salvar_do_navegador.py`. Na Oficina GPT os bytes já saem originais.
- Logo nunca chapada: gravada no material (`apps/painel/components/pecas/LogoGravada.tsx`). Alfa de verdade (nada de quadrado preto): `scripts/pecas/alfa.sh` com a máscara do corpo.

## 4. Vídeo grátis: qual caminho (testes de 31/10 e 03/11; direção do Gabriel de 03/11; `VIDEOS_ABERTOS.md`)
| Animação | Caminho |
|---|---|
| pulso, piscar, porta, rotação, partículas | **código** (CSS/SVG/canvas) |
| **gerações em massa rápidas**; loop de peça parada com imagem aprovada | **Wan 2.2 TI2V-5B no Colab T4** (o mais rápido: 233 s imagem-para-vídeo, 370 s texto-para-vídeo, por 2 s; laço quase fecha, SSIM 0,983, fundo limpo) — receita `WAN.md`. O texto-para-vídeo dele simplifica a geometria |
| **alto nível fotográfico em aplicações comuns**, sem usar Seedance, Kling, Flux e os outros modelos caros de realismo | **LTX 2.5** (o visual mais fotográfico e o mais leve, 7,93 GiB em fp8, 660 a 727 s). Não seguiu o assunto descrito no texto e girou a peça na imagem, mesmo com câmera travada (20 a 35% da peça muda): serve onde o assunto livre é aceitável. Saída com faixa de áudio (tire com `-an`). Preparar a VM com `video_aberto_ltx_preparar.sh` |
| **casar com a referência**: flutuação e movimento sobre um ativo visual predefinido que precisa ser muito preservado | **HunyuanVideo 1.5 imagem-para-vídeo** (a mais fiel: 1,7% da peça muda; 1.094 s, 14,45 GiB). Tem estilo visual próprio sobre a geração (estrelas no fundo, fundo roxo saturado no texto-para-vídeo): conte com limpar o fundo (`corpo_mascara.py`, `fundo_limpo.sh`) |
| **modelo auxiliar**: quando a velocidade não importa, reserva se outro parar, peças de teste | **Mochi 1** (só texto-para-vídeo: o brandbook entra só por descrição no prompt, sem imagem de referência; 1 s a 848x480 em 1.310 s; lê no máximo 256 tokens, prompt curto). Fora a textura e a luz, sem vantagem sobre os outros |
| cena com ação (naves entrando, personagens) | **Gemini Omni** no navegador (1280×720, só 16:9 e 9:16, < 2 min por 10 s) |
| volume com primeiro e último quadro | **Grok Imagine** (720p, ~1 min) |
| prompt, revisão, notebook | Workers de chat grátis (DeepSeek, Kimi, Qwen) |

- **Texto não reproduz um ativo específico.** Nos quatro texto-para-vídeo, a mesma descrição minuciosa da fundição virou outra coisa em cada modelo. Se o ativo precisa ser reconhecível, use imagem de partida (imagem-para-vídeo); a descrição só guia o movimento e o clima. Formato "still animado": um gesto só que volta ao ponto de partida, câmera travada, luz pelo comportamento. Câmera "travada" no texto não garante câmera travada: meça (SSIM e % da peça que muda). O AVOID no texto não impediu as estrelas do Hunyuan. Lições completas: `videos-abertos-conclusoes-para-prompt-lens.md` desta skill, §5.
- **Custo em unidades de computação (CU) segue o tempo com a VM ligada** (~1,5 CU/h na T4 high-mem), não a VRAM nem a RAM. CU estimada por peça: Wan 0,10 (imagem) e 0,16 (texto) · LTX 0,28 e 0,31 · Hunyuan 0,46 e 0,79 · Mochi 0,55 (1 s). O Mochi **não** economiza CU: levou 3,5 vezes o tempo do Wan texto-para-vídeo e usou mais RAM que o Hunyuan. Das 6,1 CU da rodada, só ~2,6 foram geração; o resto foi download de pesos, carga, tentativas que falharam e espera.
- **Limites da medição:** uma peça por combinação (T4 15 GiB, mesmo prompt, semente 7, 2 s; Mochi 1 s), indício e não estatística; máximos de resolução e duração não testados. As três imagem-para-vídeo usaram a mesma imagem, mas em resoluções diferentes (Wan 512, LTX 512, Hunyuan 640, escolhida pelo pipeline): o tempo e a VRAM do Hunyuan imagem não se comparam 1 a 1. A conta do Colab recusa a segunda T4 (`Allocation refused`): os vídeos rodam em fila, um por vez.
- Job pronto: `agentes/colab/jobs/exemplos/video-<hunyuan15|mochi|ltx25|wan22>.job.json`; peças em `assets-src/videos-teste/abertos/`; comparação por `scripts/pecas/comparar_videos.py`. Passo a passo e armadilhas: `VIDEOS_ABERTOS.md` desta skill.

## 5. Onde roda cada coisa
- **VPS** (`srv2113244`): fila `painel.vps_pedidos` com os agentes `edwin`, `distilla` (Claude Code e agy), `spider`, `gpt` (Oficina GPT) e `atlas` (tipo `comando`: bash sem IA na pasta do repositório — build, testes, ffmpeg, rclone, scripts). Compilar e testar é sempre aqui, nunca no PC do Gabriel.
- **Colab** (VMs de GPU, Colab Pro, só o saldo que já existe): jobs em `agentes/colab/` (`a2a-colab.sh executar|estado|trazer|parar`). Peso no Drive, não no Git (`scripts/pecas/drive_subir.py`).
- **Grok Machines / frota**: bots centrais e de tarefa (Task Giver → Diretor → Workers), pela ferramenta da frota do Atlas.

## 5b. Todo pedido a Worker leva os 2 MDs base do projeto (ordem do Gabriel, 03/11/2026)
Em `pedir_ao_atlas` (e no `pedir_a_vps` do Atlas) diga o `projeto` (slug) e escreva só **2 a 4 parágrafos** do que extrair, mais o `retorno` esperado: `arquivo` (peça ou documento pronto), `texto` (estruturado e bem menor que a fonte) ou `indice` (detalhado e contextual, para fonte massiva). O código anexa `contexto/projetos/<slug>/contexto-da-empresa.md` e `contexto-do-projeto.md`: você não os lê nem os copia, e por isso gasta quase nenhum token. Padrão completo: `processo/11_OS_DOIS_MDS_BASE_E_O_PACOTE_DE_PEDIDO_AO_WORKER.md`.

## 6. Arquivos desta skill
| Arquivo | Abra quando |
|---|---|
| `oficina-gpt.md` | pedir imagem/documento à Oficina GPT, onde sai, login |
| `geracao-de-midia.md` | conexões, limites e falhas dos três geradores |
| `pecas-visuais.md` | o fluxo inteiro de uma peça com os scripts, projeto novo, falhas |
| `metodos-pecas-e-visualizacoes.md` | PromptLens aplicado, armadilhas dos geradores, alfa, checklist de peça nova |
| `videos-gratis-e-wan.md` | o diário dos testes de vídeo e a comparação dos caminhos grátis |
| `WAN.md` | a receita do Wan 2.2 no Colab passo a passo |
| `VIDEOS_ABERTOS.md` | HunyuanVideo 1.5, LTX 2.5 e Mochi 1 no Colab: números medidos, para que serve cada um, como pedir, armadilhas |
| `videos-abertos-conclusoes-para-prompt-lens.md` | onde cada modelo aberto serve e as lições de prompt de vídeo (texto não reproduz ativo, still animado, AVOID, limite do Mochi) |
| `MODELOS_DE_PROMPT.md` | modelos de prompt por tipo de peça |
| `colab.md` | como um job do Colab roda e é registrado |
