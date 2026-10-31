# Galáxia: docas, serviços-estação e níveis de detalhe — MD de execução (continuidade)

Chat: `galaxia-posicoes` (local_0ce32320-1de8-43f5-9eed-4aae78ebba0b), branch `claude/galaxia-posicoes-56cfa1`. Começou em 2026-10-31. **Atualizado a cada etapa; quem retomar começa por aqui.**

## 1. Pedido do Gabriel (nas palavras dele, 31/10)
1. "Melhore os elementos do Supabase, Drive, etc, eles estão fora demais da ideia de estações": os serviços da sede viram estações de verdade.
2. "As naves que saem precisam sair de um ambiente de um docker de naves mesmo (a portinha abrindo, etc)", em todos os elementos.
3. No zoom: "as spiders entrando pelas portas ou por outras entradas", "os workers em funções entrando e saindo de naves ou dentro das estações", "quero ver tudo", "vai só aumentando o nível de detalhes de tudo", e "tudo que aplicar aqui, evolui também na visão universal" (`/universo`).
4. Gerar muita coisa: "eu tenho um redefinidor do GPT pra usar" e "mandar até no chat de cada um deles gerar o que você precisar".
5. Mais níveis e upscaling: planetas com partes internas (K2CON: o sistema de parcerias, outros sistemas depois; "isso pode virar continentes no planeta dela"), no zoom "workers no continente trabalhando, gerentes, naves de cada um chegando e saindo", o Distilla reconstruindo e pintando onde trabalhar, spiders entrando em sistemas, o Edwin (robozinho) entrando e saindo de locais enviando informação e ouvindo dentro de um projeto, "vai evoluindo essa narrativa".
6. Um chat próprio para a visão de galáxia do Comercial: constelações que se formam, processos comerciais e negociações.
7. Estudar vídeos grátis (DeepSeek, Kimi, geradores de navegador) ou Wan 2.2 numa VM do Colab para animações simples; o complexo vai no Google Omni (Antigravity da VPS ou do navegador); salvar o que funcionar e avisar a Spider e os outros chats.
8. "Não deixa de ir fazendo os MDs de continuidade, de como tá fazendo."

## 2. Chats criados (sessões filhas)
| Chat | id | O que faz |
|---|---|---|
| `comercial-galaxia-viva` | local_693c85d1-7b12-41e0-9a2d-15bfd859a0d6 | a carta comercial vira galáxia viva em níveis de zoom, ambiente do Universo |
| `videos-gratis-wan` | local_cb2dcf35-1753-4104-9793-c66bedb0a18a | estudo de vídeo grátis, Wan 2.2/LTX no Colab, esteira para os outros chats |

## 3. Como as peças estão sendo geradas (método que funcionou nesta sessão)
- **ChatGPT Imagem no navegador do app** (conta do Gabriel já logada em `chatgpt.com`, plano Plus). O painel do navegador fica escondido: `screenshot` dá timeout, mas `javascript_tool` funciona. Um chat por peça, em abas (`tabs_create`): `navigate` para `https://chatgpt.com/`, esperar o `div.ProseMirror[contenteditable=true]`, `execCommand('insertText')` com o prompt PromptLens e clicar o botão `Enviar`. Seis abas em paralelo.
- Prompts e descritores: `assets-src/servicos/` (`_prompts.json`, um JSON por peça, README). Bloco de série: estação photoreal de gunmetal, rim violeta e teal, fundo preto #000000, 78% do quadro, **uma doca de naves aberta na frente-baixo** (para ancorar a porta animada em código), sem texto.
- Trazer a imagem: botão "Compartilhar imagem gerada" → copiar link → `python -I scripts/pecas/baixar_link_compartilhado.py <link> <destino>`; originais em `C:\dev\_painel_assets_originais\servicos\gpt-original\`. Depois upscaling no Gemini Pro, `fonte_quadrada.py`, alfa, catálogo (`docs/integracoes/pecas-visuais.md`).

## 4. Estado (atualizar)
- [x] Seis prompts escritos e enviados ao ChatGPT: servico-supabase, servico-fly, servico-vercel, servico-github, servico-googledrive, porto-orbital.
- [ ] Trazer as seis imagens, tratar e catalogar.
- [ ] Código das docas (porta animada, nave nascendo da doca), serviços como estações na sede, workers e spiders entrando.
- [ ] Contrato de níveis de detalhe: `docs/integracoes/niveis-de-detalhe.md`.
- [ ] Levar para o `/universo`.

## 5. Como continuar
Ler este MD, `docs/integracoes/niveis-de-detalhe.md` (quando existir), `apps/painel/features/agentes/frota/POSICOES.md` e `docs/integracoes/universo.md`. Os chats filhos avisam aqui quando terminam.
