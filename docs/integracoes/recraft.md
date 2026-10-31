# Integração: Recraft (imagem raster e **SVG nativo**, para a Distilla)

> Pesquisa de 2026-10-30, **tudo de página oficial** (`recraft.ai/docs`). Nenhuma conta, chave ou compra feita. Por que importa: o Recraft é a única API da lista que gera **SVG vetorial editável de verdade** (não imagem rasterizada vetorizada depois), com estilo de marca reutilizável e paleta exata. Para a Distilla (subagente de front-end) isso vira logotipo, ícone, ilustração de estado vazio, padrão e fundo que entram no código sem perder qualidade.

## 1. Acesso
| Item | Valor |
|---|---|
| Base | `https://external.api.recraft.ai/v1`, HTTP simples, `Authorization: Bearer <token>` |
| Token | criar em `recraft.ai/app/api/api-keys`; variável `RECRAFT_API_TOKEN` |
| Compatível com OpenAI SDK | sim: trocar `base_url` e `api_key` |
| Cobrança da API | **unidades pré-pagas** (US$ 1 = 1.000 unidades), compradas à parte da assinatura; **não expiram**, **não reembolsáveis** |
| Limites | **100 imagens por minuto** e **5 requisições por segundo** por usuário (valem para todos os tokens) |
| Armazenamento | URL pública válida **~24 h**; baixar tudo que for ficar |
| Prompt | até 10.000 caracteres (V4.x); 1.000 (V2/V3) |
| Entrada de imagem | PNG, JPG, WEBP (SVG onde o endpoint aceita); < 20 MB; até 16 MP e 4096 px no lado maior; mín. 256 px |
| Direitos comerciais | plano pago e imagens da API: direitos comerciais completos; plano grátis do app **não** serve (imagem pública, sem licença comercial) |
| Disponível também em | OpenRouter e Vercel AI Gateway |
| Docs para agentes | `recraft.ai/docs/llms.txt` (índice), `recraft.ai/docs/api-reference/agents.md` (API inteira em uma página, < 20 KB), `llms-full.txt` |
| Skill do Claude Code | `recraft-api`, instalação de um comando na página `recraft.ai/docs/api-reference/ai-tools.md` (cria `~/.claude/skills/recraft-api/SKILL.md`) |
| MCP oficial | `https://mcp.recraft.ai/mcp` (HTTP, OAuth): `claude mcp add --transport http recraft https://mcp.recraft.ai/mcp`. **Gasta os créditos da assinatura do app**, não as unidades da API |

## 2. Preços da API (por imagem, USD) [oficial: `docs/api-reference/pricing`]
| Modelo (id) | Raster | Vetor (SVG) | Pro 2K raster | Pro vetor |
|---|---|---|---|---|
| **V4.1 Flash** (`recraftv4_1_flash`), ~1,3 s | **0,007** | não | não | não |
| **V4.1** (`recraftv4_1`, padrão) e **V4.1 Utility** | 0,035 | 0,08 | 0,21 | 0,30 |
| **V4 Styles** (`recraftv4_styles`, estilo por 1 a 10 referências) | 0,035 | **0,05** | 0,10 | 0,12 |
| V4 | 0,04 | 0,08 | 0,25 | 0,30 |
| V3 | 0,04 | 0,08 | não | não |
| V2 (mais barato em ícone simples) | 0,022 | 0,044 | não | não |

Estilo por referência cobra **US$ 0,005** a mais por requisição (criar o estilo). Gerar de 1 a 6 imagens por requisição.

**Edição com V3 (por imagem):** imagem para imagem, inpaint, outpaint, trocar fundo e gerar fundo: 0,04 raster / 0,08 vetor.

**Ferramentas (por requisição):**
| Ferramenta | USD |
|---|---|
| Erase region | 0,002 |
| **Crisp upscale** | **0,004** |
| Criar estilo | 0,005 |
| **Vectorize** (PNG/JPG para SVG) | **0,01** |
| **Remove background** | **0,01** |
| Enhance prompt | 0,01 |
| Remix | 0,04 |
| Enhance details (V4.1 Pro) | 0,21 |
| Creative upscale | 0,25 |

Sem preço publicado: variações (`variateImage`, que é o "Remix").

## 3. O que cada modelo faz
- **V4.1:** o padrão. Fotorrealismo, ilustração, prompt curto. Estilo expressivo, mais "arte".
- **V4.1 Utility:** mesmo preço, mas **previsível**: luz chapada, frontal, cena simples. Indicado para mockup e foto de produto.
- **V4.1 Flash:** rascunho em 1,3 s por US$ 0,007; **não aceita `style`**.
- **V4 Styles:** replica o estilo de 1 a 10 referências (imagens ou SVGs); é o caminho da **identidade visual de cada cliente**. Controle `style_match`: `flexible` ou `precise`.
- **V4:** gosto de design, vetores prontos para produção; saída SVG, PNG, JPG, PDF, TIFF e Lottie no app; texto legível em frases curtas e médias (cartaz, cardápio, embalagem).
- **V3:** único com **`text_layout`** (posição exata de cada palavra por caixa), `negative_prompt`, `artistic_level`, `no_text` e **estilos curados** (`style`), mais todas as operações de edição.
- **V2:** mais barato para ícone e ilustração simples.
- **Pro:** 2K (2048x2048 em 1:1); vetor não tem tamanho fixo.
- Controles: `controls.colors` (lista de cores `rgb` com `weight`), `controls.background_color`. Seed por `random_seed`. Formato raster: WebP (padrão) ou PNG.
- 14 proporções (1:1, 2:1, 3:2, 4:3, 5:4, 16:9, 9:16, 4:5 etc.). Modelos vetoriais só aceitam proporção (`w:h`).

## 4. Endpoints
`POST /images/generations` (também `/generations/raster` e `/generations/vector`), `/images/imageToImage`, `/inpaint`, `/outpaint`, `/replaceBackground`, `/generateBackground`, `/vectorize`, `/removeBackground`, `/eraseRegion`, `/crispUpscale`, `/creativeUpscale`, `/enhance`, `/variateImage`, `/prompts/enhance`; estilos em `/styles` (criar, listar, obter, apagar; `/styles/basic` para os básicos); `/users/me` devolve usuário e saldo. A resposta traz `credits` (unidades gastas) e `image_id`; SVG vem como link.

## 5. Como a Distilla usaria (ideias de encaixe)
1. **Ícones e ilustrações do front-end** direto em SVG, com a **paleta do tema** em `controls.colors` e fundo transparente ou da marca: V4.1 vetor a US$ 0,08, ou V4 Styles vetor a US$ 0,05 quando o estilo já existe.
2. **Estilo da marca por cliente**: criar um estilo com 1 a 10 imagens ou SVGs da identidade (US$ 0,005) e reutilizar o `style_id`: consistência entre peças.
3. **Converter o que GPT, Grok ou Gemini geraram para SVG**: `vectorize` por US$ 0,01, ideal para marcas, ícones e arte chapada.
4. **Recorte de fundo** barato (US$ 0,01) para peças e mockups; `crisp upscale` a US$ 0,004 para subir peça gerada (para fotos grandes, SeedVR2 a US$ 0,001 por MP continua melhor, ver `apis-de-midia-compilado.md` §6.1).
5. **Rascunho de layout/arte** em V4.1 Flash (US$ 0,007), aprovar e só então gerar em Pro (US$ 0,21) ou vetor.
6. **Texto exato dentro da imagem** (selo, banner): V3 com `text_layout`.
7. **Padrões contínuos** (seamless) para fundo de tela: recurso do app, conferir se a API expõe.
8. **Ligação com agentes:** skill `recraft-api` para o Claude Code e MCP próprio. Para o painel, preferir a **API com `RECRAFT_API_TOKEN`** (unidades, sem depender de assinatura); o MCP serve para uso interativo.

## 6. Custos de referência
| Tarefa | Custo |
|---|---|
| 10 rascunhos Flash | US$ 0,07 |
| 1 ícone SVG (V4.1) | US$ 0,08 |
| 1 ilustração SVG com estilo da marca (V4 Styles) | US$ 0,05 |
| Kit de 20 ícones SVG no estilo da marca | ~US$ 1,00 |
| 1 logotipo SVG Pro (V4.1 Pro vetor) | US$ 0,30 (US$ 0,12 em V4 Styles Pro vetor) |
| Vetorizar 1 imagem de GPT/Grok | US$ 0,01 |
| Tirar fundo | US$ 0,01 |
| Peça Pro raster 2K | US$ 0,21 |

## 7. Conferir antes de usar
- A página antiga do V4 não menciona o V4.1, e agregadores ainda chamam o Pro de "V4 Pro". Usar os ids `recraftv4_1*`: o `recraftv4_1` é o padrão da API e a doc manda sempre passar `model` explicitamente.
- Terceiros citam "4K" no Pro; a doc oficial só fala em **2K** (2048x2048). Valer o oficial.
- Aceitação de **fontes próprias** é do app (formatos .woff/.woff2/.ttf/.otf); a doc não diz que a API aceita.
- O Recraft não cobre vídeo pela API; no app há geração de vídeo, ver `docs/recraft-studio/video-generation`.
- Preços de assinatura do app (Free, Basic, Pro, Teams) não estão na página aberta; só importam se for usar o MCP.

## 8. Fontes
`recraft.ai/docs/api-reference/pricing`, `.../endpoints`, `.../appendix.md` (limites), `.../models/recraft-v4-1.md`, `.../ai-tools.md`, `recraft.ai/docs/mcp-reference/remote-server.md`, `recraft.ai/docs/recraft-models/recraft-V4`, `recraft.ai/docs/llms.txt`, `recraft.ai/pricing`, `recraft.ai/blog/best-ai-image-generation-api`.
