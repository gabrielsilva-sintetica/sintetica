---
name: imagens-do-gpt-sem-download
description: "Como trazer imagens do ChatGPT e vídeos do Grok Imagine (navegador do app) para o projeto sem download nem confirmação, em resolução cheia"
metadata:
  node_type: memory
  type: reference
  originSessionId: 0665d357-766f-43b5-9786-e927d41855cf
  modified: 2026-10-30T20:02:42.786Z
---

**Gemini (upscaling, 2026-10-30, provado):** anexar pelo "+" → "Add from Drive" (o Drive OAuth do painel é a mesma conta pessoal logada no Gemini: subir o original pela API do Drive e escolher no seletor); o botão "Download full size image" salva **sozinho** em `C:\Users\Gabriel\Downloads\Gemini_Generated_Image_*.jpg` (2048²): pegar de lá por script. A CSP do Gemini bloqueia fetch, `Image()` e iframe de fora; clipboard é negado. **Nunca esperar o Gabriel clicar para baixar** (ele cobrou duro em 30/10).

O navegador do app às vezes não salva downloads; a CSP do chatgpt.com bloqueia `fetch` para localhost; a URL assinada do GPT e o `curl` do vídeo do Grok dão 403 sem a sessão. O que funciona (scripts no repo, `scripts/pecas/`, fluxo em `docs/integracoes/pecas-visuais.md`):

1. **GPT:** no `javascript_tool`, canvas no **`naturalWidth`** da `<img alt="Imagem 1 gerada">` (1254² ou 1536×1024; nunca a prévia, que saiu com 640 px) → `toDataURL('image/webp', 0.95)`.
2. **Grok Imagine (vídeo):** `fetch(video.currentSrc, {credentials:'include'})` dentro da página → `FileReader` → data URL.
3. O resultado passa do limite e a ferramenta salva em `tool-results/…txt`; `python scripts/pecas/salvar_do_navegador.py <arquivo> <destino>` grava (imagem ou vídeo).
4. **Mandar imagem para o Grok:** a CSP só deixa carregar do domínio do painel: publicar a fonte (push na main) e usar `Image()` com `crossOrigin='anonymous'` → canvas → File → `input[type=file]` do form. Último quadro: interceptar `HTMLInputElement.prototype.click` e clicar "Adicionar último quadro". Proporção e resolução pelos `[role=menuitemradio]`.
5. Grok com primeiro e último quadro só vai até **720p (960×960)**; 1080p só no vídeo sem imagem.

**Preferência do Gabriel (2026-10-29):** primeiro o link compartilhado da geração baixado por script; os passos acima são a reserva. **ChatGPT, provado:** botão `Compartilhar imagem gerada 1` → `Copiar link` (interceptar `navigator.clipboard.writeText` para ler o link `chatgpt.com/s/m_...`) → `python -I scripts/pecas/baixar_link_compartilhado.py <link> <destino>` traz a original em 1254². Nunca depender de confirmação de download na máquina dele.

Originais fora do Git em `C:\dev\_painel_assets_originais\galaxia\` (`gpt-original/`, `grok/`). Ligação: [[frota-do-grok]], [[geradores-em-tres-faixas]].
