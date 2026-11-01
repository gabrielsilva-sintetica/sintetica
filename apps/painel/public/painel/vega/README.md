# public/painel/vega/ — imagens e vídeo de ambiente do Vega

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Camadas de ambiente da página Vega (`@painel/vega`). O personagem em si (monograma, máscara, garra, assinatura) é código, nunca imagem gerada. Regra: `srcset` só até a largura real do original, nunca ampliado; AVIF só quando sai menor que o WebP. Um descritor por peça em `assets-src/painel/vega/` (contrato 11 §3), e um registro por peça na coleção `componentes` do Supabase (chave `vega-<peça>`).

## Originais (fora do Git)
`C:\dev\_painel_assets_originais\vega\`, com uma cópia temporária em `G:\Meu Drive\SINTETICA SOLUTIONS\_temp-geracao-vega\`.

| Gerador | Originais | Tamanho real |
|---|---|---|
| Gemini / Nano Banana Pro (B8-2, B8-3 e B8-4) | `vega-*.jpg`, `4k/g*` | **1376×768** (o Antigravity não entrega 4K). Na pasta `4k/`: `g1` e `g2` são gerações novas; `g4`, `g5` e `g6` são cópias byte a byte de `vega-grade-perspectiva`, `vega-onda-explosao` e `vega-ceu-constelacao-9x16`; a `g3` (3840×2160 com alfa) foi **desenhada por código**, não pela Gemini (script em `assets-src/painel/vega/g3-particulas-proximas.gerador.mjs`); a `g7` não foi gerada |
| GPT, ChatGPT Images 2.5 (T24 e B8-4) | `gpt/` | 1672×941 em 16:9; 1254×1254 em 1:1, com alfa nos sprites |
| Grok Imagine (T24 e B8-4) | `grok/` | imagens 1408×1408 (1:1) e 1792×1008 (16:9); vídeo 1280×720 |

## Arquivos e onde entram
| Arquivo | Origem | Onde entra | Peso |
|---|---|---|---|
| `gpt-ceu-constelacao-{1280,1672}.{avif,webp}` | GPT (T24) | aba Voz, fundo de "Por que Vega" | 98–194 KB |
| `grok-luz-{lilas,bronze,vermelho}-loop-1280.{webm,mp4}` e `-poster-1280.webp` | Grok (B8-4): loop em cinza, emenda cruzada (5 s), sem áudio, pré-tingido nas 3 cores do estado | Visão, camada 3; a variante segue a cor do estado (`tintaDaLuz`); com movimento reduzido, só o pôster | WebM 47–52 KB, MP4 170–178 KB, pôster 4–5 KB |
| `grok-brilhos-lilas-{704,1408}.{avif,webp}` | Grok (T24) | Visão, camada 4, brilhos somados como luz (`screen`) | 8–43 KB |
| `grok-particulas-proximas-{1280,1792}.avif` e `-1280.webp` | Grok (B8-4), com alfa pela luminância (sem `mix-blend`) | Visão, camada 5, partículas próximas | AVIF 35–69 KB, WebP 159 KB |
| `grok-textura-constelacao-704.{avif,webp}` | Grok (T24) | mapa A2A (Conexões), fundo repetível | 31–65 KB |
| `gpt-sprite-rastro-{640,1280}.{avif,webp}` | GPT (B8-4), alfa | abertura, fase 1 (o Corte), prop `luzDoCorte` | AVIF 3–7 KB, WebP 13–46 KB |
| `gpt-sprite-lampejo-{400,800}.avif` e `-400.webp` | GPT (B8-4), alfa | abertura, fase 2, prop `luzDoImpacto` | AVIF 2–7 KB, WebP 18 KB |
| `gpt-sprite-golpe-{600,1200}.avif` e `-600.webp` | GPT (B8-4), alfa | golpe, rastro de luz por cima dos riscos | AVIF 13–40 KB, WebP 66 KB |
| `gpt-sprite-anel-{600,1200}.avif` e `-600.webp` | GPT (B8-4), alfa | golpe (impacto) e cena de onda | AVIF 25–83 KB, WebP 97 KB |
| `grok-varredura-1280.{webm,mp4}` e `-poster-1280.webp` | Grok (B8-4), acelerado para 3 s, sem áudio | cena de onda, por cima da explosão | WebM 98 KB, MP4 184 KB |
| `nucleo-poeira-{1280,1376}.webp` | Nano Banana (B8-3) | Visão, camada 1 | 39–43 KB |
| `nucleo-nevoa-{1280,1376}.webp` | Nano Banana (B8-3) | Visão, camada 2 | 14–16 KB |
| `grade-perspectiva-{1280,1376}.webp` | Nano Banana (B8-3) | fila vazia (Garra) | 15–16 KB |
| `onda-explosao-{1280,1376}.webp` | Nano Banana (B8-3) | cena de onda | 54–59 KB |
| `g1`…`g6-*` | Antigravity (B8-4): Gemini, menos a `g3` (código); `g4`–`g6` repetem peças da B8-3 e da T23 | **sem uso** na página (biblioteca); registradas na coleção `componentes` como `referencia` | 5–168 KB |

Os sprites e a varredura só descem quando a cena acontece (abertura, golpe, onda). Nenhum é o LCP.

## Retirados
- **2026-10-28, T24:**
  - `ceu-constelacao-*`: ampliações do original de 1376×768; trocado pelo céu do GPT;
  - `campo-luz-poster-*`: ampliação;
  - `mapa-malha-*`: competia com os trilhos;
  - os `-1920` da B8-3 tinham 1376 px; viraram `-1376`.
- **2026-10-28, B8-4:**
  - `grok-campo-luz-*` (o loop lilás fixo da T24) e o loop em cinza com camada de tinta (`multiply`): a tinta por cima do vídeo derrubava a Visão para 36 fps; virou o loop pré-tingido;
  - os WebP de 1200 px do anel e do golpe e o de 800 do lampejo, acima do teto de 60 KB (o AVIF cobre a tela grande).

  Arquivos em `C:\dev\_painel_assets_originais\vega\retirados-b8-4\`.

## Conexões
- Usado por `apps/painel/app/(painel)/vega/vega-pagina.tsx`: o helper `SpriteDeLuz` e as props `luzDoCorte` e `luzDoImpacto` da `VegaAbertura`.
- Usado pelo CSS `vega.module.css` da mesma rota: `nucleoLuz`, `nucleoLuzes`, `mapaTextura`, `aberturaRastro`, `aberturaLampejo`, `golpeLuz`, `golpeRastro`, `golpeAnel`, `ondaVarredura` e `ondaAnel`.
- O pacote `@painel/vega` não referencia mídia (teste de lógica): quem usa passa os elementos prontos.
