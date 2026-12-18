# Geração de imagens, vetores e componentes visuais (Gemini, GPT e Grok; Antigravity e navegador)

> Sobe para: [04_recursos/toolkits/](../README.md).

## 0. Qual gerador para quê
Decisão de 2026-10-28 (contrato 11 do painel A2A, `C:\dev\Sintetica\painel\contratos\11_geracao_de_midia_e_frontend.md`):
gerar **muito componente** com os melhores modelos e transformar em código onde fizer sentido.

| Faixa | Gerador | Para quê | Rota |
|---|---|---|---|
| **Alta resolução (4K) e animação complexa** | **Gemini**: Nano Banana Pro (`gemini-3-pro-image`) em 4K; Omni ou Veo para vídeo | peça em 4K; vídeo com coreografia e várias camadas | Antigravity (este kit, §1 a §3) ou app do Gemini / AI Studio no navegador, sempre pedindo 4K |
| **Elaborado e artístico** | **GPT**: GPT Image 2.5 ("ChatGPT Images 2.5") | herói, ilustração-chave, direção de arte, maquete, objeto com fundo transparente, edição fina | navegador logado no ChatGPT ([navegador.md](navegador.md) §2) |
| **Simples e em volume** | **Grok**: Grok Imagine, imagem e vídeo | séries de texturas, fundos, variações, spots, partículas, estados vazios, loops curtos | navegador logado no Grok ([navegador.md](navegador.md) §3) |

**Como escolher, nessa ordem:**
1. Dá para ser código (ícone, forma, padrão, gradiente, gráfico com dado, texto, animação de interface)? É código.
2. Precisa de 4K ou de vídeo complexo? Gemini.
3. É peça de destaque, que pede gosto artístico e elaboração? GPT.
4. É peça simples, ou vai em série? Grok.

Direção de arte aberta: dois geradores lado a lado e o humano escolhe. Cota acabou: passa para o vizinho e registra.
**Resolução máxima sempre**, conferida no arquivo: Gemini em 4K (se vier abaixo do pedido, gere de novo pela rota que
entrega 4K; na T23 o Antigravity entregou 1376×768), GPT no máximo que o ChatGPT entregar, Grok no máximo do plano.
Depois, upscaling no Gemini Pro depois (regra do Gabriel, 2026-10-30). **Navegador e Antigravity primeiro:** as rotas de API do GPT
(`gpt-image-2.5-sunburst`, `quality: "max"`) e do Grok (`grok-imagine-image`, `grok-imagine-video`) ficam só
documentadas no contrato 11, sem script, porque saem mais caras e com menos limite que a assinatura.

> Kit criado em 2026-10-24 (rodada 8, [doc 31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)). Serve para que uma branch do kit de front-end
> seja executada no **Google Antigravity** (ou por API, num agente gerenciado do Gemini) aproveitando o **Nano Banana**:
> imagem de alta resolução (até 4K), texto legível dentro da imagem, edição por conversa e até 14 referências.
> O método de prompt foi adaptado de um pedaço do Prompt-Lens (`C:\dev\VELUNA\agents\prompt-lens`, `00_bases/Anatomia_de_prompt.md`,
> `Gen_Method_4.0.md` §3, §7 e §10, `Checklist_de_revisao.md`), reescrito para assets de web. Não depende da estrutura do Prompt-Lens.

## 1. O que o Nano Banana faz e o que não faz [LIDO: ai.google.dev/gemini-api/docs/image-generation, 2026-10-24]

| | |
|---|---|
| Modelos | `gemini-nano-banana-2.1` (padrão para gerar e editar), `gemini-3-pro-image` (**Nano Banana Pro**: mais conhecimento de mundo e controle fino), `gemini-3.1-flash-image` (Nano Banana 2), `gemini-3.1-flash-lite-image` (mais barato; só 1K; sem edição em várias etapas), `gemini-2.5-flash-image` (legado) |
| Tamanho | `1K` (padrão), `2K`, `4K` (**K maiúsculo**: `4k` é recusado). 512 px só no Nano Banana 2 |
| Proporção | `1:1`, `3:2`, `2:3`, `3:4`, `4:3`, `4:5`, `5:4`, `9:16`, `16:9`, `21:9` (lista do Flash Lite; a dos outros modelos não foi conferida) |
| Referências | até 14 imagens. Pro: 6 de objeto, 5 de personagem, 3 de estilo. 2.1: 10 de objeto, 4 de personagem |
| Saída | PNG ou JPEG em base64. **Não gera SVG**; transparência não é documentada |
| Marca | toda imagem leva **SynthID** (marca d'água invisível) |
| Texto na imagem | bom para título curto, rótulo, infográfico; texto longo degrada (o Prompt-Lens mediu isso nos outros geradores) |
| No Antigravity | o próprio agente decide quando chamar o modelo de imagem: maquete de UI antes do código, diagrama de arquitetura, imagem para o site [LIDO: antigravity.google/blog/nano-banana-pro]. Onde o arquivo é salvo e a cota **não são documentados** |

**Consequência para "vetores"** [INFERÊNCIA]: vetor não sai do Nano Banana. Há três caminhos, nesta ordem de preferência:
1. **O modelo escreve o SVG como código** (o agente do Antigravity, Claude ou Gemini). Serve para ícone, forma, padrão, gráfico e ilustração de traço simples. É editável, leve e acessível (`<title>`).
2. **Raster chapado → SVG** com `vetorizar.py` (vtracer). Serve para ilustração plana gerada pelo Nano Banana: peça "flat vector style, solid colors, no gradients, plain background" e vetorize.
3. **Biblioteca pronta** (Lucide e similares) para ícone de interface. Ícone gerado por IA raramente mantém a consistência de um conjunto.

## 2. Quando gerar e quando não gerar

| Use o Nano Banana para | Não use para |
|---|---|
| imagem de destaque (hero), ilustração de seção, textura e fundo | logo e marca (use o arquivo oficial) |
| maquete de tela para validar uma direção **antes** do código | ícone de interface (biblioteca ou SVG escrito) |
| imagem de Open Graph e de compartilhamento | texto corrido, preço, número, termo legal (vai no HTML) |
| estado vazio, ilustração de erro, onboarding | pessoa real, produto real de terceiro, marca de terceiro |
| variações para teste A/B de criativo | prova social (foto de "cliente" inventada é engano) |
| diagrama de explicação (texto curto) | gráfico com dado (o dado muda; gere com código) |

## 3. Como rodar

| Onde | Como | Precisa de |
|---|---|---|
| **Antigravity (IDE)** | copie `antigravity/` para a raiz do projeto como `.agents/` (regras, workflow `/gerar-asset`, skill `assets-web`); peça ao agente "rode /gerar-asset para o hero da home" | Antigravity instalado e logado; o agente usa o Nano Banana Pro se a conta tiver acesso, senão o Nano Banana |
| **Navegador (ChatGPT e Grok Imagine)** | [navegador.md](navegador.md): pedido em texto, download por script ([baixar_gerado.sh](baixar_gerado.sh)), conferência por `ffprobe`, descritor e registro em `componentes` | navegador logado pelo humano (Claude Code, Antigravity ou Grok Bot); `ffmpeg`/`ffprobe` |
| **API, sem IDE** | `python -I gerar_imagem.py --pedido pedido.json --saida <pasta>` | `GEMINI_API_KEY` no ambiente (nunca em arquivo); `pip install google-genai==2.29.0 Pillow` num venv |
| **Agente gerenciado (sandbox remota)** | `python -I agente_gerenciado.py --tarefa tarefa.md --saida <pasta>` (manda a tarefa, o kit vai como arquivo inline e o resultado volta num `.tar`) | `GEMINI_API_KEY`; o agente `antigravity-preview-05-2026` (prévia) |
| **Vetorizar** | `python -I vetorizar.py entrada.png saida.svg` (local num venv, ou na VM do Colab com `04_recursos/toolkits/estudo-de-videos/vm.sh`) | `pip install vtracer==0.6.15` |
| **Para a web** | `bash imagem_para_web.sh <img> <pasta> "<alt>" [lcp] [larguras] [sizes]`: AVIF e WebP nas larguras e o `<picture>` pronto | ffmpeg com libaom-av1 e libwebp |
| **Transparência** | `bash recortar_fundo.sh <img> <saida.png> [0x00FF00]`: fundo sólido pedido no prompt → PNG e WebP com alfa | ffmpeg |

**Estado (2026-10-24):**
- **testados**:
  - `vetorizar.py` na VM do Colab: ilustração plana virou SVG de 5 caminhos;
  - `imagem_para_web.sh` local, ffmpeg 9.0.1: mosaico de 1800 px → AVIF de 14, 38 e 66 KB e WebP de 21, 59 e 106 KB, com o `<picture>`;
  - `recortar_fundo.sh` local: saída `rgba`;
  - `imagem_para_web.sh` com **alfa** (2026-10-28): antes, o AVIF perdia a transparência (uma trilha só, fundo preto);
    agora sai com a trilha de alfa. Esfera do GPT 1254×1254 → AVIF de 3, 7 e 13 KB e WebP de 8, 22 e 45 KB; o AVIF
    decodificado tem alfa 0 nos cantos e 254 no centro;
- **não testados** (sem chave da API nesta máquina) [NÃO TESTADO]: `gerar_imagem.py` e `agente_gerenciado.py`, escritos a partir da doc e do notebook oficial (`google-gemini/cookbook`, `quickstarts/Get_started_managed_agents.ipynb`).
- **Navegador (2026-10-28):** rotina escrita; a medição de cada site (tamanho real, alfa, vídeo, download, cota) fica na tabela de [navegador.md](navegador.md) §6.

**Passo manual do humano, uma vez, para liberar as rotas da API:** criar a chave no Google AI Studio e guardá-la como
variável de ambiente `GEMINI_API_KEY` na máquina, ou no **Colab Secrets** se rodar no Colab. Nunca no chat, no Git nem no
Drive.

## 3-bis. Divisão de trabalho entre Claude Code e Antigravity (ideia da sessão 7B, ajustada)
- **Claude Code:** pesquisa, código, testes, medição (LCP, contraste, axe) e Git.
- **Antigravity:** branches de **ativos visuais** (`assets/<frente>-<tema>`): roda `/gerar-asset`, entrega os arquivos web
  em `public/` (originais 4K e acima de 5 MB no Drive) e o `.json` de cada pedido.
- **Volta ao Claude Code:** integra o `<picture>`, mede o LCP e o contraste e registra no MD da frente.
- **Claude Code também gera** (desde 2026-10-28): com o navegador logado no ChatGPT e no Grok, uma branch `assets/*` roda
  no Claude Code pela [navegador.md](navegador.md). O resto não muda: branch própria, só os finais no Git, um `.json` por peça.
- **Sem a IDE:** o mesmo trabalho sai por API com `agente_gerenciado.py` (sandbox remota com o kit carregado).

## 4. O pedido: um JSON por asset

O prompt nasce de um pedido estruturado, não de uma frase solta. Modelos por tipo de asset em [MODELOS_DE_PROMPT.md](MODELOS_DE_PROMPT.md).
Regras herdadas do Prompt-Lens, adaptadas:
- **Proporção e tamanho são parâmetros da ferramenta**, não palavras do prompt (o Prompt-Lens mediu geradores ignorando "16:9" escrito). Vão em `aspect_ratio` e `image_size`.
- **Texto entre aspas é literal**; o resto é instrução. Texto crítico (preço, CTA, termo) **não** vai na imagem: vai no HTML por cima.
- **Adjetivo de qualidade sem âncora é proibido** ("lindo", "moderno", "premium"). Diga o que torna a peça assim: material, luz, paleta em hex, referência anexada.
- **Dado de cliente em `[SLOT]`**: marca, hex, nome de produto. O modelo de prompt guardado na base nunca leva dado real.
- **O pedido diz o que a imagem NÃO pode ter** (bloco `evitar`): texto inventado, logo falso, mãos deformadas, marca d'água visível, moldura.

## 5. Os quatro portões (do Prompt-Lens, `Gen_Method_4.0.md` §10, adaptados)

| Portão | Quando | Pergunta |
|---|---|---|
| 1. Decisão | antes de escrever | proporção, tamanho, onde a imagem entra na página e o texto que fica no HTML já estão decididos? |
| 2. Convergência | depois de escrever | há adjetivo sem âncora? A paleta está em hex? A referência está anexada? |
| 3. Física e legibilidade | ao olhar a saída | o texto renderizado está certo letra por letra? O foco visual está onde o texto do HTML não vai cobrir? Há mão, rosto ou objeto deformado? |
| 4. Entrega | antes de publicar | AVIF/WebP em várias larguras, `width`/`height`, `alt` escrito, `fetchpriority="high"` só no LCP, peso dentro do orçamento, licença e SynthID registrados |

A ordem da revisão é a do custo de correção (Prompt-Lens, `Checklist_de_revisao.md` §1): primeiro o que obriga a gerar de
novo (composição, proporção, assunto); depois o que se corrige editando (cor, detalhe); por último a exportação.

## 6. Depois de gerar (o que transforma imagem em asset de front-end)

1. **Exportar** em AVIF e WebP, nas larguras do layout (ex.: 640, 960, 1440, 1920), com `srcset` e `sizes`. A 4K original fica no Drive, nunca no Git (`DRIVE.md`).
2. **LCP:** a imagem de destaque leva `fetchpriority="high"` e não leva `loading="lazy"`; as outras, `loading="lazy"` e `decoding="async"`.
3. **`alt`** descreve a função na página, não "imagem gerada por IA". Imagem decorativa: `alt=""`.
4. **Registrar** no MD da frente: modelo, data, pedido JSON, referências usadas e que a imagem tem SynthID.
5. **Vetor:** depois do `vetorizar.py`, rode o SVGO (`npx svgo@<versão fixa>`), acrescente `<title>` e confira o contraste das cores.

## 7. Fontes (acessadas em 2026-10-24)
- ai.google.dev/gemini-api/docs/image-generation (modelos, tamanhos, proporções, referências, SynthID, exemplo de código).
- antigravity.google/blog/nano-banana-pro (o agente decide quando gerar; maquete, diagrama, assets).
- github.com/google-gemini/cookbook, `quickstarts/Get_started_managed_agents.ipynb` (Apache-2.0): agente gerenciado, `environment`, `sources`, rede com lista de domínios, snapshot.
- Antigravity, regras e workflows: `.agents/rules/` (antes `.agent/rules/`), `.agents/workflows/`, `AGENTS.md` lido desde a 1.20.5, limite de 12.000 caracteres por regra. Fontes de terceiros, sem a página oficial [NÃO CONFIRMADO].
- Prompt-Lens (só leitura): `00_bases/Anatomia_de_prompt.md`, `Gen_Method_4.0.md` §3, §7, §10, `Geradores.md` §3–§4, `Checklist_de_revisao.md` §1.
