# B8-4 — feat/painel-vega (quarta passada: as três faixas de geração, na resolução máxima)

```
ID: B8-4          Onda: B            Ferramenta: **Claude Code** (o chat da B8 que fez a T24), com o navegador do app
                                     logado no ChatGPT, no Grok e no Google. Antigravity só se for a rota de 4K da Gemini
Branch: feat/painel-vega (a MESMA)   Worktree: C:\dev\Sintetica-wt\painel-vega (não corte outro)
Ponto de partida: Passada 3 + T24 aprovada e ligada (2026-10-28), sem commit
Libera: o Vega pronto para o merge, com toda peça gerada no máximo de cada gerador
```

## Por que esta passada existe
- **Decisão do Gabriel (2026-10-28), contrato 11:**
  - três faixas de gerador: Gemini para 4K e animação complexa, GPT para peça elaborada e artística, Grok para peça simples em volume;
  - **resolução máxima sempre**, conferida no arquivo, sem trava;
  - gerar muito componente e transformar em código onde fizer sentido.
- **O 4K nunca chegou.** Os 10 originais da Gemini (B8-2 e B8-3) têm **1376×768**, inclusive os quatro fundos em uso. O Gabriel: "a Gemini sempre gera muito bem em 4K". Quem falhou foi a rota (o agente do Antigravity), não o modelo.
- **Peças da B8-3 que não foram geradas:** a 3ª camada da Visão, os sprites de luz, o animatic, a varredura da onda, os estudos de luz do monograma e as maquetes das abas que faltam.

## Leia, nesta ordem (e só isto)
1. `C:\dev\Sintetica\painel\contratos\11_geracao_de_midia_e_frontend.md` (inteiro, versão da `main`: `c8099af` ou mais nova).
2. `C:\dev\Sintetica\painel\branches\B8-3_NAO_MODIFICAR.md`: **continua valendo**.
3. `C:\dev\Sintetica\painel\branches\B8-3_MELHORAR.md` §3 (a tabela de peças) e §4 (regras de formato e orçamento). Onde §4 conflitar com esta passada, vale esta.
4. **Kit de geração da B11** (ainda sem merge: use os arquivos do worktree, não os da `main` do front-end), em `C:\dev\aprendizado_frontend-wt\geracao-multimodelo\toolkits\geracao-de-imagens\`:
   - `README.md` §0;
   - `navegador.md` (rotina do ChatGPT e do Grok, conferência, pós-processo, catálogo);
   - `MODELOS_DE_PROMPT.md` §8;
   - `imagem_para_web.sh`: **use este**. A versão da `main` perde o alfa no AVIF (sai com fundo preto); esta leva o alfa numa segunda trilha.
5. No worktree: a seção T24 e "T24 aprovado e ligado" do MD de execução da B8, e `apps/painel/public/painel/vega/README.md`.

## O que já está aplicado (não refazer)
- **Na tela (T24):** o céu do GPT na aba Voz, o loop do Grok e os brilhos na Visão, e a textura do Grok no mapa.
- **Limpeza:** as ampliações saíram e os `-1920` falsos viraram `-1376`.
- **Prova do fundo transparente no GPT (B11):** o pedido no texto entrega PNG `rgba` de verdade. O "Remover fundo" não é preciso.

## Regras desta passada
**Resolução máxima, conferida por `ffprobe` em todo arquivo baixado.** Depois, upscaling no Gemini Pro depois (regra do Gabriel, 2026-10-30). O `srcset` vai só até a largura real.

| Gerador | Máximo esperado | Se vier abaixo |
|---|---|---|
| Gemini (Nano Banana Pro) | **3840 px no lado maior** (4K) | gere de novo por outra rota (T25); se nenhuma der 4K, avise na hora e siga com o que houver |
| GPT (ChatGPT Images 2.5) | 1672×941 em 16:9, 1254×1254 em 1:1 | é o teto do ChatGPT hoje: aceite |
| Grok Imagine | imagem 1408×1408; vídeo 720p (**1080p** quando o plano subir: escolha sempre a maior opção que a tela mostrar) | é o teto do plano: aceite |

**Download:** sempre por script, sem clique (método padrão do kit, aprovado pelo Gabriel): compartilhar e rodar `toolkits/geracao-de-imagens/baixar_gerado.sh` (`gpt <permalink>` ou `grok <id|url do vídeo>`). Nada de Baixar manual nem de pedir confirmação.

**Alfa:**
- GPT: o pedido de fundo transparente no texto entrega alfa de verdade;
- Grok: não entrega alfa. Para luz somada com `screen` sobre fundo preto, não precisa. Para recorte, use Remover fundo ou `recortar_fundo.sh`;
- todo derivado com alfa: confira duas trilhas no `.avif` e `yuva420p` no `.webp`.

**Descritor e catálogo:**
- descritor nos campos do contrato 11 §3 (`gerador`, `rota`, `modelo`, `tamanho_real`, `destino`, `marca`, `original`…);
- um registro por peça escolhida na coleção `componentes` do Supabase (já existe):
  ```bash
  set -a; . C:/dev/Sintetica/agentes/grokbot/.env.grok; set +a   # nunca imprima os valores
  node C:/dev/Sintetica/agentes/grokbot/cli/bin/a2a.js registro gravar componentes --chave vega-<peça> --dados @<descritor>.json --tags <gerador>,painel-a2a
  ```

**Continua valendo:** nada gerado com logo, letra, monograma, máscara final ou texto; nada do Street Fighter; orçamento ≤ 600 KB por aba no desktop 1440; o 4K só desce em tela 4K pelo `srcset`; nada gerado é o LCP; tudo pausa fora da tela e vira pôster com movimento reduzido ou `saveData`.

## Tópicos
- **T25 Rota de 4K da Gemini.** Mesmo pedido, rotas nesta ordem. Meça o arquivo em cada uma e fique com a primeira que entregar ≥ 3840 px no lado maior:
  1. AI Studio (`aistudio.google.com`): Nano Banana Pro, resolução de saída 4K;
  2. app do Gemini (`gemini.google.com`): Nano Banana Pro, baixar no tamanho original;
  3. Antigravity, pedindo `image_size: "4K"` de forma explícita.

  O login do Google é do Gabriel. Registre no MD a rota vencedora e o tamanho de cada tentativa, e escreva a mesma tabela em `navegador.md` §6 do kit da B11.
- **T26 Refazer em 4K o que está em uso.** `nucleo-poeira`, `nucleo-nevoa`, `grade-perspectiva` e `onda-explosao`:
  - mesmo pedido do descritor atual, pela rota da T25;
  - derivados em 1280, 1920, 2560 e 3840 (só até a largura real), com o `srcset` completo no lugar do `-1376`;
  - original em `C:\dev\_painel_assets_originais\vega\4k\`; o de 1376 fica onde está.
  - Se a aba Voz no celular recorta o céu 16:9, gere também um **céu 9:16** (Gemini, 4K) para o `<source>` do celular.
- **T27 Gerar as peças que faltam da B8-3**, cada uma na sua faixa:

  | Peça | Onde | Faixa e por quê | Entrega |
  |---|---|---|---|
  | **Partículas próximas** (3ª camada do parallax) | Visão | **Gemini 4K**: fundo grande | WebP 1280–3840, fundo preto, somada com `screen` |
  | **Loop em tons de cinza** para tingir por CSS conforme o estado (lilás, bronze, vermelho) | Visão | **Grok vídeo**: loop simples | WebM VP9 + MP4 ≤ 5 MB, sem áudio, pôster. O loop atual (`grok-campo-luz-loop`) é lilás fixo, só com `mix-blend-mode: screen`. Gere a versão em cinza e tinja pela cor do estado do `useVega`, com uma camada de cor por cima (`mix-blend-mode: color`) |
  | **Estudos de luz do monograma** (bloom, halo, reflexo), com o monograma oficial renderizado em branco como referência anexada, **sem redesenhar a forma** | `VegaMarca` | **GPT**: edição fina com referência | só referência, para calibrar `--vm-*` e o desfoque |
  | **Sprites de luz da abertura** (rastro horizontal, lampejo de impacto) | `VegaAbertura` | **GPT com fundo transparente**: peça de destaque com alfa nativo | WebP e AVIF com alfa, ≤ 60 KB cada |
  | **Sprites do golpe, do Barcelona e da garra caída** (rastro, anel de impacto, lâmina apagando) | golpe e efeitos | **GPT com fundo transparente**; série de variações pode ir no Grok + recorte | WebP e AVIF com alfa, ≤ 60 KB cada |
  | **Animatic da abertura** | `VegaAbertura` | **Gemini Omni ou Veo**: animação complexa | referência, com link no MD; **portão do Gabriel** |
  | **Varredura de luz** (2–3 s) | cena de onda | **Grok vídeo**: loop curto | WebM + MP4, sem áudio, pôster |
  | **Maquetes das abas que faltam** (desktop 1440 e celular 375): Visão, Estados, Voz, Preferências e Garra | página | **GPT**: o melhor em maquete de tela | só referência; **portão do Gabriel** |

  Anexar referência (o monograma renderizado, a captura atual): use a ferramenta de upload do navegador que tiver. Se não houver, peça ao Gabriel para arrastar o arquivo (um passo).
- **T28 Portão.** Mostre ao Gabriel, de uma vez, as maquetes, o animatic, os estudos de luz e os sprites, e espere o OK. É a única parada.
- **T29 Ligar nas cenas** o que foi aprovado: sprites na abertura e nos efeitos, a 3ª camada e o loop tingido na Visão, a varredura na onda, e os fundos 4K com `srcset` completo.
- **T30 Catálogo.** Um registro em `componentes` para **cada peça escolhida da B8**: as da T23, da B8-3, da T24 e desta passada. Chave `vega-<peça>`.
- **T31 Medir e fechar.** Rode tudo uma vez: lógica, typecheck, `next build`, navegador (19 testes ou mais), fps, peso por aba e LCP. Cole a saída no MD numa seção "Passada 4".

## Aceite
| id | verificação |
|---|---|
| B8-29 | Rota de 4K da Gemini escolhida por medição (tamanho de cada tentativa no MD), ou o aviso de que nenhuma deu 4K |
| B8-30 | Os quatro fundos em uso com original ≥ 3840 px e `srcset` até a largura real (`ffprobe` colado) |
| B8-31 | Cada peça da tabela da T27 gerada na faixa certa, com descritor nos campos do contrato 11 §3, original fora do Git e tamanho real conferido |
| B8-32 | Sprites com alfa: duas trilhas no `.avif`, `yuva420p` no `.webp`, cantos com alfa 0, cada um ≤ 60 KB |
| B8-33 | Direções, maquetes, animatic e estudos aprovados pelo Gabriel, registrados no MD |
| B8-34 | Coleção `componentes` com um registro por peça escolhida da B8 (contagem colada) |
| B8-35 | Nada do `B8-3_NAO_MODIFICAR.md` desfeito; testes, build, fps (≥ 55), peso por aba (≤ 600 KB no desktop 1440) e LCP medidos e colados; nenhum link público de compartilhamento criado sem OK |

## Fora do touch (só avise)
Três AVIF da A6 perderam o alfa pelo defeito antigo do `imagem_para_web.sh`: `apps/painel/public/painel/agent/agent-core-{idle,thinking,dispatching}.avif` (uma trilha só, enquanto o WebP irmão tem alfa). Nenhum código os usa hoje. Não mexa: é da A6 e da B7. Só registre no MD se encontrar um uso.
