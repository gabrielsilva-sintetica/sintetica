# Toolkit — imagens, vetores e maquetes com Nano Banana (no Antigravity ou pela API)

> Sobe para: [04_recursos/toolkits/](../README.md).

> **Situação (2026-10-24, orquestrador):** absorvido por [`04_recursos/toolkits/geracao-de-imagens/`](../geracao-de-imagens/README.md)
> (use `MODELOS_DE_PROMPT.md` de lá). Esta pasta fica como referência porque os docs 30 e 32 citam os prompts por arquivo.


```
criado em:   2026-10-24, sessão 7B (rodada 7, doc 30), a pedido do humano
para quê:    quando uma branch de front-end precisar de imagem, ilustração, ícone, textura, maquete ou diagrama,
             ela pode rodar no Google Antigravity e deixar o agente de lá chamar o Nano Banana
herda de:    Prompt-Lens (C:\dev\VELUNA\agents\prompt-lens\TREINO_PL4.0\PL_4.0_Applications\00_bases) — só a anatomia
             de prompt, o negativo em núcleo + cauda e duas regras de texto; reescrito aqui, sem depender de lá
estado:      guia [LIDO] na doc oficial; scripts/gerar_imagem.py [NÃO TESTADO: sem chave de API nesta sessão]
```

## 1. O que é cada peça (doc oficial, acessada em 2026-10-24)

| Nome | ID na API | Para quê | Resolução |
|---|---|---|---|
| **Nano Banana 2.1** | `gemini-nano-banana-2.1` | o padrão atual: gerar e editar, várias referências, edição em turnos | 1K, 2K, **4K** |
| **Nano Banana Pro** | `gemini-3-pro-image` | ativo profissional: texto mais exato, consistência de marca, mais conhecimento de mundo; até 6 objetos + 5 personagens + **3 referências de estilo** | até 4K |
| Nano Banana 2 | `gemini-3.1-flash-image` | geração anterior (aceita 0.5K) | 0.5K–4K |
| Nano Banana 2 Lite | `gemini-3.1-flash-lite-image` | rascunho rápido e barato; sem edição em turnos, sem busca | só 1K |
| Nano Banana (legado) | `gemini-2.5-flash-image` | migrar | — |

- Proporções: `1:1`, `3:2`, `2:3`, `3:4`, `4:3`, `4:5`, `5:4`, `9:16`, `16:9`, `21:9`. **Proporção e tamanho são
  parâmetro da ferramenta** (`aspect_ratio`, `image_size` com K maiúsculo: `"4K"`), não frase no prompt — o Prompt-Lens
  mediu geradores ignorando a proporção pedida em texto.
- Toda imagem sai com marca d'água invisível **SynthID**.
- **Não gera SVG nem fundo transparente** (a doc não cita nenhum dos dois). Vetor e recorte saem do pós-processo (§5).
- O Gemini também lê vídeo do YouTube por URL (entrada "vídeo → imagem" no Nano Banana 2.x): serve para gerar uma
  referência a partir de um trecho de vídeo estudado, sem baixar o vídeo.

**No Antigravity:** o agente decide sozinho quando gerar imagem. O post oficial (2025-11-20) cita três usos: **maquete
de UI antes de escrever o código**, diagrama de arquitetura e imagem para site ou app no lugar de banco de imagens.
Rules ficam em `.agents/rules/` (o antigo `.agent/` ainda vale), workflows em `.agents/workflows/` (viram comando com
barra) e skills em `.agents/skills/<nome>/SKILL.md`. Cada arquivo de rule tem no máximo 12.000 caracteres.

## 2. Onde ele ajuda num kit de front-end — e onde não

| Ativo | Usar Nano Banana? | Como |
|---|---|---|
| Imagem de hero / editorial (moda, cultura, marca) | **sim** — Pro, 4K, 16:9 ou 21:9 (desktop) **e** 4:5 ou 9:16 (celular) gerados à parte, como direção de arte de verdade (`<picture>` com `media`) | `prompts/hero-editorial.md` |
| Variações de direção de arte de uma mesma página | **sim** — mesma referência de estilo (até 3 no Pro), 3–4 variações para escolher antes do código | `prompts/direcao-de-arte.md` |
| Maquete de tela antes do código | **sim** — é o uso n.º 1 do Antigravity; serve para decidir, **nunca** é entregue como imagem | `prompts/maquete-de-ui.md` |
| Textura, grão, papel, fundo abstrato | **sim** — 2K basta; depois vira AVIF leve ou é trocado por CSS (gradiente/ruído) se der | `prompts/textura.md` |
| Ícone, ilustração "spot", logotipo provisório | **sim, como esboço** — preto sobre branco, alto contraste, sem gradiente; **vetorizar** (§5) e limpar à mão | `prompts/icone-para-vetor.md` |
| Diagrama de explicação (como funciona, fluxo) | sim para rascunho; o final vai em SVG/HTML com texto real | `prompts/diagrama.md` |
| Imagem de compartilhamento (`og:image`, 1200×630) | sim — fundo/foto gerado; **título em HTML/SVG por cima** no build | `prompts/og-image.md` |
| **Texto da interface, botão, preço, dado** | **não** — texto vai em HTML (acessível, traduzível, indexável). Nem parágrafo dentro do bitmap: o Prompt-Lens mediu glifos degradando acima de ~15 palavras por imagem | — |
| Componente (código) | não gera código; gera a **referência visual**. O código sai do agente com o DS | — |
| Foto de pessoa real, produto real, logo de terceiro | **não** — direito de imagem e marca; só personagem fictício ou o produto do próprio cliente com referência dele | — |

## 3. Gabarito de prompt (adaptado da "Anatomia de prompt" do Prompt-Lens)

Ordem fixa, do geral ao particular — o primeiro bloco diz o que a peça é, o último o que ela não pode ser:

```
1. PEÇA      classe + uso + registro       "Editorial fashion photograph for a website hero, medium-format film look"
2. SUJEITO   quem/o quê + ação + posição    "an adult model walking left to right, placed in the right third"
3. DETALHE   material, superfície, pose     "wool coat in camel, matte texture; left hand in pocket, right arm swinging"
4. CENÁRIO   lugar + inventário curto       "empty museum corridor, travertine floor, one bench, tall window"
5. LUZ       pelo COMPORTAMENTO             "late daylight from the left: long soft shadows, warm highlights on the floor"
6. ESPAÇO    onde o texto do site vai ficar "large calm negative space in the left half for an HTML headline"
7. TRATAMENTO cor, grão, foco               "muted palette of sand, ink and rust; fine grain; no vignette"
8. SENSAÇÃO  duas palavras                  "quiet, confident"
9. NEGATIVO  núcleo fixo + cauda do assunto (abaixo)
```

- **Bloco de marca colado em todo prompt** (vem do "bloco de realismo fixo" do Prompt-Lens): 2–3 linhas com paleta,
  tratamento e sensação da marca, iguais em toda peça da série. Gere a **capa primeiro** e use-a como referência das
  demais.
- **Aspas = literal.** Se precisar de uma palavra na imagem (placa, embalagem), entre aspas, curta, de preferência
  impressa num objeto ("embossed", "screen printed"), nunca como "adesivo" solto.
- **Espaço negativo é pedido, não sorte** (bloco 6): diga em que metade/terço fica o vazio para o título HTML.
- Registre o **"com o quê"** de cada imagem (modelo, data, proporção, tamanho, referências): é o que permite refazer.

**Negativo — núcleo fixo** (nega o "look de IA"): `CGI, cartoon, plastic skin, plastic texture, bad anatomy,
over-HDR, over-sharpening, text, watermark, logo`. **Cauda** = como aquele assunto costuma quebrar: pessoas → `extra
fingers, distorted hands, merged limbs`; arquitetura → `warped lines, impossible perspective`; ícone → `gradient,
shadow, 3D, texture, thin hairlines`; textura → `visible seams, repeated tiles, focal object`.

## 4. Regras de front-end para imagem gerada (vêm do doc 30)

1. **Imagem de LCP não é decoração:** hero gerado sai em AVIF + WebP, `width`/`height` declarados, `fetchpriority="high"`,
   sem `loading="lazy"`, servido do próprio domínio (doc 30 §2, M15).
2. **Direção de arte real:** recortes diferentes por proporção (`<picture><source media>`), não o mesmo arquivo
   espremido. O assunto não pode cair atrás do texto em nenhum recorte.
3. **Contraste do texto sobre imagem** medido no pior ponto do recorte (WCAG 1.4.3, 4,5:1); se não der, véu sólido ou
   o texto sai da imagem (doc 30, M24).
4. **`alt`** descreve a função ("Modelo de casaco caramelo num corredor de museu"); decorativa → `alt=""`.
5. **Sem texto no bitmap** para nada que o leitor precise ler (§2).
6. **Transparência e vetor no pós-processo** (§5), nunca prometidos ao cliente como saída do gerador.
7. **Sinalização:** a SynthID fica; se a imagem retrata algo que poderia ser lido como fato (pessoa, lugar, produto),
   o site não a apresenta como foto real.

## 5. Pós-processo (scripts previstos)

> **Estado (2026-10-24):** estes scripts **não foram escritos aqui**. O orquestrador decidiu que a sessão 5B absorve
> este kit em `04_recursos/toolkits/geracao-de-imagens/`, que já traz `gerar_imagem.py` e `vetorizar.py`. A tabela fica como
> especificação do que falta.

| Script | Faz | Onde roda |
|---|---|---|
| `scripts/gerar_imagem.py` | **só fora do Antigravity**: chama a API (Interactions, `POST /v1beta/interactions`) com modelo, proporção e tamanho; grava o PNG e um `.json` com o "com o quê". Chave **só** em `GEMINI_API_KEY` | local ou VM [NÃO TESTADO] |
| `scripts/imagem_para_web.sh` | gera AVIF e WebP em 640/960/1280/1920/2560 px com ffmpeg e imprime o `<picture>` com `srcset`, `sizes`, `width`, `height` | local (ffmpeg 9 está no PATH) |
| `scripts/vetorizar.py` | PNG preto e branco → SVG com `vtracer` (num venv do scratchpad), modo binário; depois limpar à mão | local, venv |
| `scripts/recortar_fundo.sh` | fundo de cor sólida pedida no prompt (ex.: `#00FF00`) → PNG com alfa por `colorkey` do ffmpeg | local |

## 6. Branches no Antigravity — como usar este kit

O método completo (quando abrir a branch de ativos, a passagem de bastão, o ritual e as regras de eficiência) está em
[`instrucoes/rituais-eficiencia-e-branches.md`](../../../01_metodo/instrucoes/rituais-eficiencia-e-branches.md). Em resumo:

1. **No Antigravity não há chave de API:** ele usa a conta Google do humano e chama o Nano Banana (inclusive o Nano
   Banana 2 e o Pro) pelo servidor. Se a frente precisar de computação (converter ou medir imagens em lote), o
   Antigravity usa a VM do Colab, e a geração continua no Antigravity. O `gerar_imagem.py` por API (no kit da 5B) é só
   para rodar fora do Antigravity.
2. Abra uma branch `assets/<frente>-<recorte>` no Antigravity, numa cópia de trabalho própria. Leve o prompt de
   `prompts/` com o bloco de marca, as proporções e os tamanhos.
3. Entregue os arquivos finais em `public/` (≤ 5 MB) ou no Drive (originais 4K), com um `.json` por imagem (o "com o
   quê"). O **Claude Code** integra na branch de código e mede LCP, contraste e `alt`.
4. Nada de chave, senha ou `.env` no Git ou no Drive.

## 7. Fontes (2026-10-24)
- ai.google.dev/gemini-api/docs/image-generation (modelos, proporções, tamanhos, referências, SynthID, Interactions API).
- antigravity.google/blog/nano-banana-pro (2025-11-20: maquete de UI, diagramas, imagens para sites).
- discuss.ai.google.dev/t/new-folder-for-rules/126165 (`.agents/rules` e compatibilidade com `.agent/`);
  thepromptshelf.dev (limite de 12.000 caracteres por rule) [NÃO CONFIRMADO na doc oficial].
- Prompt-Lens, só leitura: `00_bases/Anatomia_de_prompt.md`, `Negativo.md`, `Geradores.md` §3–§4,
  `Recomendacoes_Aplicaveis/Recomend_Specialists_09.26.md` (bloco fixo, capa primeiro).
