# Descritores de Ativos do Vega

Um descritor JSON por peça gerada para a página Vega (contrato 11, seção 3): gerador, rota, prompt, o que evitar, tamanho real, derivados e onde a peça entra. Cada peça escolhida também tem registro na coleção `componentes` do Supabase (chave `vega-<peça>`).

## Arquivos
| Grupo | Descritores | Gerador |
|---|---|---|
| Primeiras peças (B8-2 e T23) | `ceu-constelacao.json`, `campo-luz-nucleo.json`, `mascara-estudo.json`, `abertura-corte.json` | Gemini (Nano Banana Pro) pelo Antigravity |
| Camadas da B8-3 | `nucleo-poeira.json`, `nucleo-nevoa.json`, `mapa-malha.json`, `grade-perspectiva.json`, `onda-explosao.json` | Gemini pelo Antigravity |
| Teste do GPT e do Grok (T24) | `gpt-ceu-constelacao.json`, `gpt-maquete-aba-conexoes.json`, `grok-textura-constelacao.json`, `grok-brilhos-lilas.json`, `grok-video-campo-luz.json` | ChatGPT e Grok Imagine, pelo navegador |
| Sprites e loops da B8-4 | `gpt-sprite-{rastro,lampejo,golpe,anel}.json`, `grok-luz-cinza.json`, `grok-varredura.json`, `grok-particulas-proximas.json`, `grok-faisca.json`, `grok-poeira-estelar.json` | ChatGPT e Grok Imagine, pelo navegador |
| Peças g da B8-4 (sem uso na página) | `g1-nucleo-poeira.json` … `g7-animatic-abertura.json` | Antigravity. A procedência conferida está em `origem.procedencia_conferida`: `g3` é desenho por código (`g3-particulas-proximas.gerador.mjs`), `g4`–`g6` são cópias de peças anteriores, `g7` não foi gerada |

## Conexões
- Mestres originais fora do Git: `C:\dev\_painel_assets_originais\vega\`.
- Derivados leves versionados: `apps/painel/public/painel/vega/` (manifesto em `README.md` de lá).
- Regras de geração e de catálogo: `painel/contratos/11_geracao_de_midia_e_frontend.md` e `docs/integracoes/geracao-de-midia.md`.
