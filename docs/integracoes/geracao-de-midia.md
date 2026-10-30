# Integração: geração de imagem e vídeo (Gemini, GPT, Grok)

> Branch B11, contrato 11. Três geradores, cada um na sua faixa, todos pelo **navegador ou pelo Antigravity**, com o login do Gabriel. Método no kit do front-end: `C:\dev\aprendizado_frontend\toolkits\geracao-de-imagens\` (`README.md` §0, `navegador.md`, `MODELOS_DE_PROMPT.md` §8).

## 0. Quem gera o quê (Gabriel, 2026-10-29)
**GPT** para o altíssimo nível (complexo, muito criativo, muito realista); **Antigravity** (Nano Banana, Omni) para o nível médio e para transformar peças em código; **Grok Imagine** (plano Super) para volume, imagem e vídeo rápidos, vários por vez. Sempre o prompt-lens, sempre pensando a ordem: o que depende do quê vai em sequência, o resto ao mesmo tempo nos três. Fluxo das peças com os scripts: `pecas-visuais.md`.

## 1. Conexões
| Conexão | Para quê | Como | Credencial |
|---|---|---|---|
| `chatgpt.com` | GPT (ChatGPT Images 2.5): peça elaborada e artística | navegador logado (Claude Code, Antigravity ou Grok Bot) | login do Gabriel no navegador; nada guardado pelo agente |
| `grok.com` (Imagine) | Grok Imagine, imagem e vídeo: peça simples em volume | navegador logado | login do Gabriel; gasta o pool semanal do Grok |
| Antigravity | Gemini (Nano Banana Pro, Omni ou Veo): 4K e animação complexa | IDE do Antigravity | conta Google do Gabriel, sem chave |
| `api.openai.com`, `api.x.ai` | rotas de API | **não usadas** (decisão de 2026-10-28) | `OPENAI_API_KEY`, `XAI_API_KEY`: planejadas, sem uso |
| Supabase (coleção `componentes`) | catálogo das peças escolhidas | CLI `a2a registro gravar componentes` | as do CLI `a2a` |

## 2. Limites e custo conhecidos (2026-10-28)
| | GPT | Grok | Gemini |
|---|---|---|---|
| Cota no navegador | não publicada (Plus: ~50 imagens a cada 3 h, por relato) | pool semanal compartilhado com o chat, o Grok Bot e o Cursor/Build | cota do Antigravity, não publicada |
| Tamanho (medido) | 1672×941 em 16:9, 1254×1254 em 1:1 | 1408×1408 em 1:1 | 4K pedido; conferir o arquivo (na T23 o Antigravity entregou 1376×768) |
| Vídeo | não | plano xAI Super: 1080p no vídeo só de texto; **720p (960×960 em 1:1) no vídeo a partir de imagem** com primeiro e último quadro; 6, 10 ou 15 s, com áudio; várias variações por pedido | Omni ou Veo |
| API (só referência) | até ~US$ 0,21 por imagem em `max` a 1024×1024 | ~US$ 0,02 por imagem; US$ 0,05 por segundo de vídeo | por imagem, doc do Gemini |

**Resolução máxima sempre**, conferida no arquivo: Gemini em 4K, GPT no máximo do ChatGPT, Grok no máximo do plano. Depois, upscaling de toda peça no Gemini Pro do navegador (regra do Gabriel, 2026-10-30). A tabela medida fica em `navegador.md` §6 do kit; quem medir atualiza lá e aqui.

## 3. Falhas conhecidas e o que fazer
- **Download:** sempre por script, sem clique nem confirmação: compartilhar → link público → `toolkits/geracao-de-imagens/baixar_gerado.sh` (método padrão aprovado pelo Gabriel em 2026-10-28). O Baixar manual pede confirmação no app e para o trabalho.
- **Navegador compartilhado:** várias sessões podem usar o mesmo navegador do app. Cada uma trabalha na própria aba.
- **Cota acabou:** registrar, passar para o vizinho da faixa e seguir.
- **Fundo "transparente" sem alfa:** pedir de novo, ou fundo sólido e `recortar_fundo.sh`.
- **Prévia no ChatGPT:** a primeira imagem pode ser prévia e ser refeita. Esperar a final.
- **Sem valor de `tool` para o Grok Imagine no contrato 02:** o gerador vai no `summary` do evento.
