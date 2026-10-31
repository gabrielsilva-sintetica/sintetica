# Compilado de APIs de mídia: vídeo, imagem, upscaling e áudio

> Pesquisa de 2026-10-30. Objetivo: parar de depender do Higgsfield (app) para modelos fora de GPT, Grok e Gemini, e usar **API por consumo, na medida da necessidade**. Vale para o painel, a Veluna e o Prompt-Lens.
> **Confiabilidade:** preço de página oficial está marcado **[oficial]**; o que veio de blog ou revendedor está marcado **[terceiro]** e deve ser conferido antes de orçar. Preço de IA muda toda semana. Nenhuma chave foi criada nem compra feita (regra: nenhuma compra de API).

## 1. Resumo: quem usar para quê

| Necessidade | Primeira escolha | Alternativa | Por quê |
|---|---|---|---|
| **Soul (retrato/moda/estética)** | Higgsfield API (Soul 2 / Soul Cinema) | nenhuma: é exclusivo | ~US$ 0,003 por imagem; o único motivo real de manter o Higgsfield |
| Vídeo barato em volume | Wan 3.0 (Runway/fal/Alibaba), Grok Imagine Lite, PixVerse | LTX 2.5 | US$ 0,02 a 0,10/s |
| Vídeo "padrão de entrega" | Kling 3.0 / Seedance 2.x | Veo 3.1 Fast | US$ 0,09 a 0,30/s |
| Vídeo premium com áudio | Veo 3.1 (US$ 0,40/s com áudio) | Kling 3.0 Pro com áudio | usar só no plano final |
| Edição de vídeo (trocar cenário, objeto) | Runway Aleph 2.0 (US$ 0,28/s) | Kling O3 | Aleph é o forte de edição |
| Imagem de alta fidelidade/texto | GPT Image 2.x, Nano Banana, Ideogram 4 | Seedream 5, Recraft 4.1 | já temos GPT e Gemini pelo navegador |
| Imagem barata em lote | Z-Image Turbo, FLUX 2 Flash, Seedream 5 Flash, FLUX Klein | Soul 2 | centavos |
| Upscale de imagem | SeedVR2 (ByteDance, fal) US$ 0,001/MP; Topaz para o caso nobre | Magnific US$ 0,25 | SeedVR2 é quase de graça |
| Upscale de vídeo | **ByteDance Video Upscaler** (fal/WaveSpeed) US$ 0,0072 a 0,0288/s; SeedVR2 vídeo | Topaz via fal; Magnific vídeo (por quadro) | ver §6.1 |
| Voz (TTS) | ElevenLabs v4 US$ 0,08/1K car. (Turbo 0,04) | Gemini TTS, MiniMax Speech, Kokoro | Gemini TTS custa centésimos |
| Música | Lyria 3.5 (US$ 0,08 por música) | ElevenLabs Music US$ 0,15/min; ACE-Step fal | Suno e Udio não têm API oficial |
| Efeito sonoro | ElevenLabs SFX | Sonilo V1.1 (fal, US$ 0,0018/s) | |
| Lip-sync | Sync Labs [terceiro] US$ 0,08/s | Hedra [terceiro] | conferir |

## 2. Estratégia: poucos agregadores, uma chave cada

Em vez de uma chave por modelo, **três agregadores cobrem quase tudo**. Em ordem de recomendação:

1. **fal.ai** (principal): ~600 modelos, pago por uso, sem assinatura, sem cobrança em erro de servidor nem fila. Preço exato por modelo em `https://fal.ai/models/<endpoint-id>/llms.txt`. Tem vídeo, imagem, upscale e áudio.
2. **Runway API** (surpresa): hoje é também **roteador de modelos de terceiros** com crédito único de US$ 0,01: Kling 2.5/3.0/O3/4.0, Wan 3, Seedance 2/2.5, Veo 3.1, Grok Imagine, Hailuo 3, MiniMax H3, Gemini Omni, GPT Image 2.x, Nano Banana, Seedream 5, Ideogram, Magnific (upscale), eleven_v3 (voz). Uma conta e uma chave para quase tudo, preço publicado e fixo.
3. **Higgsfield API** (só para Soul e os modelos próprios): conta separada, saldo em dólar.

Fornecedores diretos só quando o volume justificar (BytePlus para Seedance, Google para Veo/Lyria/Nano Banana, ElevenLabs para voz).

Regra de uso inteligente: **rascunhar barato, finalizar caro.** Testar o prompt em modelo Lite/480p (centavos), subir a resolução ou o modelo só para a peça aprovada.

## 3. Higgsfield API (o que existe e quanto custa)

- **Acesso:** console em `console.higgsfield.ai` (conta pessoal ou empresa, forma de pagamento, recarga, criar chave; a chave aparece **uma vez**). Plano do app **não** afeta a API; cobrança é separada, **pré-paga em dólar**, sem assinatura. 20 requisições simultâneas por chave.
- **Docs:** `docs.higgsfield.ai` (índice para agentes: `docs.higgsfield.ai/docs/llms.txt`; SDK: `docs.higgsfield.ai/docs/how-to/sdk.md`). Catálogo e playground: `open.higgsfield.ai`.
- **Autenticação [oficial]:** header `Authorization: Key <ID>:<SECRET>`. Base `https://api.higgsfield.ai`.
- **Fluxo:** `POST /<caminho-do-modelo>` devolve `request_id`; consultar `GET /requests/{id}/status`; cancelar `POST /requests/{id}/cancel` (só em fila); ou webhook. Estados: queued, in_progress, completed, failed, nsfw, canceled. Arquivos ficam **7 dias**. Falha é reembolsada automaticamente. Exemplos de caminho: `higgsfield-ai/soul/v2/standard`, `higgsfield/genjutsu/motion-transfer/v1.0`.
- **Uso comercial:** o Higgsfield afirma que o que sai pela API pode ir para produto, anúncio e cliente.

Preços listados em `open.higgsfield.ai` (30/10/2026; "a partir de", variam por resolução/áudio; vários com **promoção** de 15 a 60% que vai acabar, então conte com o preço cheio do blog para orçar):

| Modelo | Tipo | Preço (promo no catálogo / cheio no blog) |
|---|---|---|
| **Soul 2** | imagem | ~US$ 0,003 por imagem |
| Soul Cinema | imagem | US$ 0,0032 (blog) |
| Soul Standard | imagem | a partir de US$ 0,094 |
| Marketing Studio Image | imagem | US$ 0,014 promo / 0,0059 blog (inconsistente) |
| AI Influencer | imagem | US$ 0,05 |
| Ideogram 4.0 | imagem | US$ 0,03 |
| Recraft 4.1 | imagem | US$ 0,035 |
| Qwen Image 3 | imagem | a partir de US$ 0,04 |
| Z-Image Turbo | imagem | US$ 0,015 |
| Grok Imagine 2.0 | imagem | a partir de US$ 0,04 |
| Workflows: Ads Studio, Product shots, Graphic ads, Marketplace design | imagem | US$ 0,014 a 0,084 |
| DoP | vídeo | US$ 0,125 por geração |
| Kling 2.5 / 2.6 / 3.0 / 4.0 | vídeo | US$ 0,042 / 0,07 / 0,112 (promo 0,042) / 0,11 promo, por segundo |
| Seedance 2.0 / 2.5 | vídeo | blog: 0,9332 / 0,0738; catálogo: 0,099 / 0,144 promo (**inconsistente, conferir**) |
| PixVerse 6 | vídeo | US$ 0,115/s |
| MiniMax H3 | vídeo | US$ 0,13/s (promo 0,065) |
| LTX 2.5 Fast / Pro | vídeo | US$ 0,09 / 0,12 a 0,17 por segundo |
| Wan 2.7 / 3.0 / 3.0 Prime | vídeo | US$ 0,05 / 0,02 a 0,20 / 0,027 por segundo |
| Grok Imagine Video 1.5 | vídeo | a partir de US$ 0,08/s |
| Genjutsu / Genjutsu Light (motion transfer) | vídeo | US$ 0,159 / 0,025 por segundo |
| Cinema Studio 4.0 | vídeo | a partir de US$ 0,206/s |

Leitura: o Higgsfield é caro em vídeo comparado a fal/Runway **exceto** nos exclusivos (Soul, Genjutsu, DoP, Cinema Studio, workflows de marketing). Para o resto, ir direto no agregador.

## 4. Vídeo

| Provedor / modelo | Preço | Fonte | Acesso |
|---|---|---|---|
| **Runway API** (crédito US$ 0,01) | | [oficial] `docs.dev.runwayml.com/guides/pricing` | conta em `dev.runwayml.com`, criar projeto, comprar crédito |
| Kling 3.0 Standard / Pro (sem áudio / com) | 0,09 / 0,13 ; 0,12 / 0,17 por s | oficial | |
| Kling 3.0 4K | 0,43/s | oficial | |
| Kling O3 Std / Pro | 0,13 / 0,17 | oficial | |
| Kling 4.0 720p/1080p | 0,1256 / 0,188 (desconto até 30/11/2026) | oficial | |
| Wan 3 480/720/1080p | 0,05 / 0,10 / 0,20 | oficial | |
| Seedance 2 480/720/1080/4K | 0,14 / 0,30 / 0,40 / 1,50 | oficial | |
| Seedance 2 Fast / Mini | 0,11 e 0,24 / 0,07 e 0,15 | oficial | |
| Seedance 2.5 480/720/1080 | 0,20 / 0,30 / 0,68 | oficial | |
| Veo 3.1 (com áudio / sem) | 0,40 / 0,20 | oficial | |
| Veo 3.1 Fast (com / sem) | 0,15 / 0,10 | oficial | |
| Gen-4.5 / Gen-4 Turbo / Aleph 2 | 0,12 / 0,05 / 0,28 | oficial | Aleph = edição de vídeo |
| Grok Imagine 1.5 (480/720/1080) | 0,10 / 0,16 / 0,29 | oficial | |
| Grok Imagine 1.5 Lite | 0,02 / 0,03 / 0,14 | oficial | o mais barato com qualidade usável |
| Hailuo 3 (768p / 2K) | 0,10 / 0,15 | oficial | |
| MiniMax H3 Max (480/768) | 0,05 / 0,08 | oficial | |
| Gemini Omni Flash 1.1 (360p a 4K) | 0,034 / 0,10 / 0,15 / 0,30 | oficial | |
| HappyHorse 1.0 (720/1080) | 0,15 / 0,30 | oficial | |
| **fal.ai** (mesmos modelos, tabela "a partir de") | PixVerse V6 0,005; Grok Video 1.5 0,01; H3 Max Turbo 0,025; Grok Video 0,05; Kling 2.5/2.6 0,07; Kling 3 e O3 0,14; Seedance 2.0 Fast 0,0112 por mil tokens; Seedance 2.0 Mini 0,007 por mil tokens | [oficial, só o piso] `fal.ai/pricing` | `fal.ai`, chave em Dashboard, pré-pago. Preço exato por modelo no `llms.txt` do endpoint |
| **Google direto** (Gemini API / Vertex) | Veo 3.1 e Fast: ver §8 | | `ai.google.dev` |
| **Luma API** | Ray3.2: 5s 540p US$ 0,15; 720p 0,30; 1080p 1,20. 10s: 0,45 / 0,90 / 3,60. V2V 5s: 0,72 / 1,44 / 2,16. Reframe por s: 0,06 / 0,12 / 0,36. HDR = 2x | [oficial] `lumalabs.ai/api/pricing`; docs `docs.agents.lumalabs.ai` | |
| **Kling direto** | faixa US$ 0,08 a 0,42/s; pacotes pré-pagos (ex.: US$ 700 por 5.000 unidades, validade 180 dias) | [terceiro]; Kling não publica a tabela | contato comercial; **mais barato e simples via Runway ou fal** |
| **BytePlus ModelArk** (Seedance, Seedream direto) | Seedance 2.0 por token; ~US$ 0,15/s em 720p | [terceiro] | console BytePlus, ativar Ark, criar chave; base `https://ark.ap-southeast.bytepluses.com/api/v3`, `Authorization: Bearer` |
| **Alibaba Cloud** (Wan direto) | wan2.6-i2v-flash 720p US$ 0,025/s (0,05 com áudio); 1080p 0,0375 (0,075 com áudio); wan2.2-i2v-flash 480p 0,015; wan2.2-t2v-plus 480p 0,02 | [terceiro] | DashScope / Model Studio |
| **Replicate** (Cloudflare desde dez/2025) | Veo 3.1 0,40/0,20; Veo 3.1 Fast 0,15/0,10; Wan 2.1 i2v 480p 0,09 | [terceiro] | `replicate.com`; mais caro que fal em vídeo aberto |
| PixVerse API (direto) | ~US$ 0,01 por crédito; V6 720p 9 créditos/s (~0,09) | [terceiro] | |
| LTX (Lightricks) | 2.3 Fast 0,03/s; Pro 0,04/s [terceiro]; LTX 2.5 Pro via Higgsfield 0,12 a 0,17 | misto | aberto, bom para rascunho |
| Pika | 2.5 a US$ 0,04 a 0,09/s [terceiro, conflita] | | |
| Vidu | ~0,0375/s (2.0) [terceiro], sem preço oficial confirmado | | |
| Amazon Bedrock (Luma Ray2) | US$ 1,50/s em 720p | [terceiro] | caro, ignorar |

**Aviso de ciclo de vida:** o Veo 3.1 (endpoint na fal) tem **descontinuação marcada para 17/11/2026** segundo a fal; Veo 3 e Veo 3 Fast foram aposentados em agosto. Antes de fixar Veo no painel, conferir o sucessor (Gemini Omni Flash aparece como candidato). O Kling 4.0 está com desconto até 30/11/2026.

## 5. Imagem

| Provedor / modelo | Preço por imagem | Fonte |
|---|---|---|
| Runway: Gen-4 Image 0,05 (720p) / 0,08 (1080p); Gen-4 Image Turbo 0,02; Muse Image 0,01 | | oficial |
| Runway: Seedream 5 Pro 0,05 (1K) / 0,09 (2K); Lite 0,04; **Flash 0,02** | | oficial |
| Runway: Nano Banana 2.1 0,04 / 0,06 / 0,12 (1K/2K/4K); Gemini 3 Pro Image 0,20 / 0,40 (4K) | | oficial |
| Runway: GPT Image 2 0,01 a 0,41; GPT Image 2.5 (Flare/Sunburst) 0,01 a 0,75 | | oficial |
| Runway: Ideogram 4.5 0,01 a 0,25; Ideogram 4.0 0,04 a 0,11; Bria FIBO 0,05 / 0,10; Grok Imagine 2.0 0,04 a 0,08 | | oficial |
| Google direto: Nano Banana 2.1 1K 0,0336 / 2K 0,0504 / 4K 0,113 (batch metade) | | oficial `ai.google.dev` |
| Google direto: Gemini 3 Pro Image 1K/2K 0,134 / 4K 0,24; 3.1 Flash Image 0,045 a 0,151; Flash Lite Image 0,0336 | | oficial |
| fal: Seedream V4.5 0,04; Seedream 5.0 Pro 0,0675; Nano Banana 0,0398; Nano Banana 2 0,08; Nano Banana Pro 0,15 | | oficial (piso) |
| fal por megapixel: Sana 0,001; FLUX.1 schnell 0,003; Z-Image Turbo 0,005; FLUX 2 Flash 0,005; FLUX 2 0,012; FLUX.1 dev 0,025; FLUX 3 Image 0,048 | | oficial |
| Black Forest Labs direto: FLUX.2 pro/max/flex/klein, FLUX 3 Image (1K a 4K), Eraser, Outpainting, VTO; pré-pago; rascunho por US$ 0,048; Klein ~0,009 (1K) a 0,014 (2K) | | oficial parcial (`bfl.ai/pricing`, `dashboard.bfl.ai`, `docs.bfl.ai`) |
| Luma Uni-1.1 2K: texto-para-imagem 0,0404; Max 0,10; edição 0,0434 / 0,103; referências +0,003 cada | | oficial |
| Ideogram direto: Turbo 0,03; Default 0,06; Quality 0,10 | | [terceiro] |
| **Recraft direto** (SVG nativo; ver `recraft.md`): V4.1 raster 0,035 / vetor 0,08; Flash 0,007; V4 Styles vetor 0,05; Pro 2K raster 0,21 / vetor 0,30; vectorize 0,01; remover fundo 0,01; crisp upscale 0,004 | | **oficial** `recraft.ai/docs/api-reference/pricing` |
| OpenAI: GPT Image 2 1024: baixa 0,006 / média 0,053 / alta 0,211 | | [terceiro] |
| Stability AI: Stable Image Ultra ~0,08 | | [terceiro] |
| xAI: Grok Imagine Image 2.0 0,04 (1K) / 0,06 (2K) | | [terceiro] |
| Higgsfield: Soul 2 ~0,003; Soul Standard 0,094; ver §3 | | oficial |
| Leonardo, Krea: só assinatura achada; **sem preço de API confirmado** | | |

Recorte útil: vetor/logotipo = Recraft; texto na imagem = Ideogram, GPT Image ou Nano Banana; foto realista = FLUX, Seedream ou Nano Banana Pro; rascunho em lote = Z-Image Turbo, FLUX Flash ou Seedream Flash; retrato com estética = Soul.

## 6. Upscaling

| Serviço | Preço | Observação |
|---|---|---|
| **SeedVR2** (fal) imagem | US$ 0,001 por megapixel | melhor custo; vídeo também (por segundo de inferência) |
| Real-ESRGAN (hospedado) | ~US$ 0,002 por imagem [terceiro] | fiel, sem inventar detalhe; escala até 10 |
| Crystal (Replicate) | ~US$ 0,025 [terceiro] | bom para imagem gerada por IA |
| **Magnific Precision Upscaler v2** (via Runway) | US$ 0,25 por imagem; US$ 1,50 acima de 4096px | oficial Runway |
| Magnific API direta | ~US$ 0,05 a 0,20 por upscale [terceiro] | Freepik virou Magnific em 28/04/2026; docs `docs.freepik.com`; chaves valem em `api.freepik.com` e `api.magnific.com`; **conferir se ainda existe pago por uso** |
| **Topaz API direta** | Developer US$ 50/mês (500 créditos, US$ 0,10 cada); Scale US$ 240/mês (3.000 créditos, 0,08 cada). 1 crédito até 24 MP; 2 = 32 MP; 3 = 48; 4 = 64; 6 = 128; 10 = 256; 16 = 512 MP | [oficial] `topazlabs.com/api`, docs `developer.topazlabs.com`. Mensalidade fixa, **só se compensar** |
| Topaz via fal | Wonder ~US$ 0,24 por foto vs 0,54 direto [terceiro]; vídeo Proteus US$ 0,10 por 10 s em 720p, 0,20 em 1080p, 0,60 em 4K [terceiro, conflita com Astra 2 a US$ 3 por 10 s] | via fal evita a mensalidade |
| Magnific vídeo (Runway) | US$ 0,007 a 0,012 **por quadro** | caro em vídeo longo |
| Runway: SDR para HDR 0,20/s; interpolação de quadros 0,005/s | oficial | |

### 6.1 Upscalers da ByteDance (os baratos e bons)

São **dois modelos diferentes**, ambos acessíveis hoje por agregador (a ByteDance não vende o serviço direto numa página de preços própria; o do vídeo é o recurso de melhoria do BytePlus VOD, revendido pelos agregadores).

| Modelo | Serve para | Preço | Endpoint / acesso |
|---|---|---|---|
| **ByteDance Video Upscaler** (padrão) | vídeo, até 4K em escala (alvo até 8K) | **US$ 0,0072/s em 1080p, 0,0144/s em 2K, 0,0288/s em 4K** (30 fps; 60 fps dobra). 5 s é o mínimo cobrado e 600 s o teto por trabalho | fal: `fal-ai/bytedance-upscaler/upscale/video` (`Authorization: Key $FAL_KEY`). WaveSpeed: `POST https://api.wavespeed.ai/api/v3/bytedance/video-upscaler` (`Bearer`, consulta do resultado em `/predictions/{id}/result`) |
| ByteDance Video Upscaler **Pro** | mesmo, com 10/12 bits e fidelidade máxima | 10x o padrão: US$ 0,072 / 0,144 / 0,288 por s | mesmo endpoint, `enhancement_tier: pro` |
| **SeedVR2** (vídeo, aberto) | vídeo com boa consistência entre quadros, até 4K | **US$ 0,001 por megapixel** (largura x altura x quadros). Ex.: 1920x1080 em 121 quadros = US$ 0,25 | fal: `fal-ai/seedvr/upscale/video`; WaveSpeed: `wavespeed-ai/seedvr2/video` (US$ 0,10 por 5 s em 720p, 0,20 em 1080p, 0,25 em 2K, 0,30 em 4K [terceiro]) |
| **SeedVR2** (imagem) | foto e imagem gerada, fator até 10x ou alvo até 2160p | **US$ 0,001 por megapixel** | fal: `fal-ai/seedvr/upscale/image` |

**Parâmetros úteis do ByteDance Video Upscaler (fal):** `target_resolution` (1080p, 2k, 4k, 6k, 8k), `target_fps` (24 a 120, interpola quadros), `enhancement_preset` (**`aigc`** para vídeo gerado por IA, `ugc`, `short_series`, `old_film`, `general`), `enhancement_tier` (fast, standard, pro), `scale_ratio` (1,1 a 10; vale só até 4K), `fidelity` (high ou medium), `bit_depth` (8, 10, 12; 10 e 12 só no Pro). Faz também melhoria de rosto, cor e texto, remoção de ruído, de borrão e de artefato de compressão.

**Qual usar:**
- **Vídeo gerado por IA (Kling, Seedance, Veo, Wan) subindo para 1080p/4K:** ByteDance Video Upscaler com preset `aigc`, tier padrão. Um clipe de 10 s em 4K custa cerca de **US$ 0,29**. É o mais barato por segundo de toda a lista.
- **Vídeo em que importa a coerência entre quadros ou a reprodução exata (seed):** SeedVR2.
- **Imagem:** SeedVR2 imagem (US$ 0,001 por MP: uma imagem de 4 MP sai por menos de meio centavo).
- **Peça nobre de cliente:** testar a mesma peça no Pro e no Topaz (Starlight/Astra, US$ 1,20 a 5,00 por 10 s) e só pagar o caro se a diferença aparecer.
- Comparativo da fal (vídeo): FlashVSR US$ 0,0005/MP, Real-ESRGAN 0,0008/MP, Topaz Proteus US$ 0,10 por 10 s em 720p, Bria US$ 0,14/s (até 8K), FLUX 3 Video Upscaler US$ 0,14 a 0,20/s, Crystal US$ 0,10 por MP por s.

**Pontos a conferir:** a fal não declara duração máxima; o WaveSpeed cobra no máximo 600 s por trabalho. Os preços do WaveSpeed vêm da própria página dele, mas ela avisa que pode estar defasada. Como o preço do vídeo ByteDance é por segundo e o do SeedVR2 é por megapixel, o SeedVR2 fica mais caro em clipes longos de alta resolução (um 15 s em 1440p a 24 fps sai por ~US$ 1,33 segundo a fal).

## 7. Áudio

| Categoria | Serviço | Preço | Fonte |
|---|---|---|---|
| Voz (TTS) | ElevenLabs v4 / v3 / v2 Multilingual | US$ 0,08 por 1.000 caracteres | [oficial] `elevenlabs.io/pricing/api` |
| | ElevenLabs v4 Turbo / Flash / v3 Conversational | US$ 0,04 por 1.000 car. | oficial |
| | eleven_v3 via Runway | 1 crédito por 50 caracteres (US$ 0,0002/car.) | oficial |
| | Gemini 3.8 Flash TTS | ~US$ 0,00225 por 10 s de áudio (sobe em 01/01/2027) | oficial Google |
| | MiniMax Speech 2.8 HD / Turbo | US$ 0,10 / 0,06 por 1.000 car. | [terceiro] |
| | Kokoro (fal) 0,02; Index TTS 2.0 0,002/s | | oficial fal |
| Transcrição | ElevenLabs Scribe v2 | US$ 0,22 por hora; realtime 0,39 | oficial |
| Música | Lyria 3.5 (Google) | US$ 0,08 por música completa | oficial |
| | ElevenLabs Music | US$ 0,15 por minuto (blogs divergem: 0,30) | oficial |
| | MiniMax Music 3.0 | ~US$ 0,15 por faixa (acesso novo pode estar fechado) | [terceiro] |
| | ACE-Step (fal) 0,0002/s; Sonilo Text-to-Music 0,0025/s | | oficial fal |
| | Suno / Udio | **sem API oficial**; só por revendedor (Apiframe etc.), risco de contrato | [terceiro] |
| Efeito sonoro | ElevenLabs SFX | US$ 0,12 por minuto (página também diz por geração) | oficial |
| | Sonilo Text to SFX (fal) | US$ 0,0018/s | oficial |
| Troca de voz / dublagem | ElevenLabs Voice Changer 0,12/min; Dubbing v1 0,33 a 0,50/min; v2 2,20/min | | oficial |
| | Chatterbox speech-to-speech (fal) 0,015/min; Seed Audio 1.0 US$ 0,1875/min | | oficial fal |
| Lip-sync / avatar | Sync Labs sync-2.0 US$ 0,08/s; Hedra US$ 0,05/s | | [terceiro] |

## 8. Google direto: o que a página oficial dizia

A página `ai.google.dev/gemini-api/docs/pricing` **não trazia** Veo nem Imagen (só Omni, Nano Banana, Lyria e TTS). Veo 3.1 por segundo: US$ 0,40 (padrão com áudio), US$ 0,10 (Fast 720p) e Lite ~US$ 0,05 com áudio, segundo blogs [terceiro]. Gemini Omni Flash: ~US$ 0,10 por segundo em 720p (US$ 17,50 por milhão de tokens de vídeo). Como já usamos Gemini pelo Antigravity, a API só entra se faltar cota.

## 9. Conflitos e pontos a conferir antes de gastar

1. **Seedance no Higgsfield**: blog diz 2.0 a US$ 0,9332/s e 2.5 a 0,0738/s; catálogo diz 0,099 e 0,144. Provavelmente "a partir de" em resoluções diferentes. Testar com 1 geração de 480p e olhar a cobrança.
2. **Marketing Studio Image**: 0,0059 (blog) vs 0,014 (catálogo).
3. **Kling 3.0**: Runway 0,09 a 0,17, fal 0,14, Kling direto 0,084 a 0,42. A Runway está no meio-baixo e tem preço fixo publicado.
4. **ElevenLabs**: música e efeito sonoro aparecem "por minuto" na tabela e "por geração" no FAQ; Music 0,15 vs 0,30 em blogs.
5. **Topaz vídeo na fal**: US$ 0,10 por 10 s (Proteus) contra US$ 3 por 10 s (Astra 2).
6. **Magnific API**: migração de marca; ver se o pago por uso continua.
7. **Ciclo de vida**: Veo 3.1 (17/11/2026), Gemini 2.5 Flash Image (shutdown 15/03/2027), Kling 4.0 com promoção até 30/11/2026, Gemini TTS 3.8 sobe de preço em 01/01/2027.
8. O preço da fal mostrado em `fal.ai/pricing` é só o **piso** por categoria; o valor real está em `fal.ai/models/<id>/llms.txt`.

## 10. Como contratar (ordem sugerida, sem comprar nada ainda)

1. **fal.ai**: cobre imagem, vídeo, upscale (SeedVR2, Topaz) e áudio. Uma chave.
2. **Runway API**: cobre Kling, Seedance, Veo, Wan, Aleph e Magnific em um crédito só.
3. **Higgsfield API**: apenas para Soul e exclusivos (Genjutsu, DoP, Cinema Studio).
4. **ElevenLabs**: só quando houver voz de marca.
5. Depois, se o volume pedir: BytePlus (Seedance) e Google (Veo/Lyria).

Chaves vão em MD privado fora do Git; no Git só nomes de variáveis (R5): `FAL_KEY`, `RUNWAY_API_SECRET`, `HF_API_KEY_ID`, `HF_API_KEY_SECRET`, `ELEVENLABS_API_KEY`, `BFL_API_KEY`, `TOPAZ_API_KEY`, `BYTEPLUS_ARK_API_KEY`, `GEMINI_API_KEY`.

## 11. Fontes
Oficiais abertas: `docs.dev.runwayml.com/guides/pricing`, `elevenlabs.io/pricing/api`, `ai.google.dev/gemini-api/docs/pricing`, `topazlabs.com/api`, `bfl.ai/pricing`, `lumalabs.ai/api/pricing`, `fal.ai/pricing`, `open.higgsfield.ai`, `docs.higgsfield.ai`, `higgsfield.ai/blog/higgsfield-api`. Agregadores e blogs: `developersdigest.tech` (índice de 19 provedores, 18/10/2026), `costbench.com`, `teamday.ai`, `invideo.io`, `magichour.ai` (índice de preço de vídeo), `apiframe.ai`, `crazyrouter.com`, `recraft.ai/blog`, `kie.ai/blog/ideogram-v4-pricing`.
