# agentes/geracao — geração de imagem e vídeo na A2A (Gemini, GPT e Grok)

> Branch B11, contrato 11. Esta pasta diz **como a A2A usa os três geradores**. O método (pedido, rotina de navegador, pós-processo) mora no kit do front-end e não se copia para cá: `C:\dev\aprendizado_frontend\toolkits\geracao-de-imagens\`.

## As três faixas
| Faixa | Gerador | Quem dirige | Rota |
|---|---|---|---|
| 4K e animação complexa | **Gemini**: Nano Banana Pro, Omni ou Veo | Antigravity | conta Google no Antigravity, sem chave (`antigravity/` do kit) |
| Peça elaborada e artística | **GPT**: ChatGPT Images 2.5 | Claude Code (navegador do app ou Chrome), Antigravity (navegador dele) ou Grok Bot | navegador logado no ChatGPT (`navegador.md` §2 do kit) |
| Peça simples em volume | **Grok**: Grok Imagine, imagem e vídeo | os mesmos | navegador logado no Grok (`navegador.md` §3 do kit) |

Como escolher, nessa ordem: dá para ser código? É código. Precisa de 4K ou vídeo complexo? Gemini. Pede gosto artístico? GPT. É simples ou em série? Grok.

**Resolução máxima sempre**, conferida no arquivo com `ffprobe`: Gemini em 4K (se vier abaixo do pedido, gerar de novo pela rota que entrega 4K), GPT no máximo do ChatGPT, Grok no máximo do plano. Depois, upscaling no Gemini Pro depois (regra do Gabriel, 2026-10-30).

**Navegador primeiro.** As rotas de API (OpenAI e xAI) ficam só documentadas no contrato 11, sem script e sem chave, porque saem mais caras e com menos limite que as assinaturas (decisão do Gabriel, 2026-10-28).

## Contas e logins
- ChatGPT e Grok: as contas do Gabriel. Os logins ficam no cofre do painel (`a2a acesso`). Não troca plano, não aceita cobrança e não compra.
- Antigravity: a conta Google do Gabriel.
- **Pool do Grok:** o Imagine gasta o mesmo pool semanal que o Grok Bot usa para orquestrar (`a2a/referencia/05`, §3). Lote grande: acompanhe o pool; se apertar, passe o lote para outro gerador.

## Onde fica cada coisa
| O quê | Onde |
|---|---|
| Original gerado (imagem ou vídeo em tamanho cheio) | fora do Git: pasta do projeto no Drive, ou `C:\dev\_painel_assets_originais\<frente>\` |
| Descritor da peça (`.json`) | `assets-src/<frente>/<peça>.json`, nos campos do contrato 11 §3 |
| Derivado leve (AVIF/WebP, WebM/MP4 com pôster) | `apps/painel/public/painel/<frente>/` (ou o `public/` do projeto) |
| Catálogo | coleção `componentes` do Supabase: `a2a registro gravar componentes --chave <peça> --dados @<peça>.json --tags <gerador>,<projeto>` |

## Como o painel fica sabendo
Quem gera manda progresso pelo CLI `a2a` (contrato 02):
- `a2a progresso` com `tool: "gpt"` para o GPT e `tool: "antigravity"` para a Gemini;
- o contrato 02 não tem valor de `tool` para o Grok Imagine: use o da ferramenta que dirige o navegador e escreva o gerador no `summary` (ex.: "Grok Imagine: 4 texturas"). Criar um valor novo no contrato é decisão do Gabriel.

## Conexões
Contrato 11 (`painel/contratos/11_geracao_de_midia_e_frontend.md`) · kit do front-end (`toolkits/geracao-de-imagens/`: `README.md` §0, `navegador.md`, `MODELOS_DE_PROMPT.md` §8) · integração `docs/integracoes/geracao-de-midia.md` · coleção `componentes` (criada na B12).
