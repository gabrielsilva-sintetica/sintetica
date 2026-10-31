# Vídeos grátis para as peças do painel (Wan no Colab, geradores de navegador, Omni)

> Estudo prático de 2026-10-31 (chat `videos-gratis-wan`). Objetivo: produzir os loops curtos das peças (portas de doca, naves saindo, workers e spiders entrando em estações, interiores de planetas) **sem pagar nada**, e deixar uma esteira que os outros chats repitam sem perguntar. Regra do Gabriel: nenhuma compra de crédito, plano ou faturamento (`feedback-nenhuma-compra-de-api`). Este MD é atualizado a cada teste; a seção 9 é o diário de testes.

## 1. Achados que valem para todo mundo (ler primeiro)

1. **O CLI `colab` do WSL já está logado e cria VM de GPU por comando**, sem abrir o Colab no navegador: `colab new -s <nome> --gpu T4 --high-mem`, `colab exec -f script.py`, `colab upload/download`, `colab stop`. Esse é o caminho automatizado (nenhum clique do Gabriel). Conta tem Colab Pro (saldo de 267,01 CU em 31/10; T4 gasta ~1,57 CU/h). Só se usa o saldo que já existe; nada é comprado.
2. **VM T4 high-mem**: Tesla T4 15 GiB de VRAM, 50 GiB de RAM, 236 GB de disco, torch 2.11, diffusers 0.42.1, Python 3.13. Faltam `ftfy` e `sentencepiece` (o `wan_colab.sh` instala).
3. **O PC do Gabriel tem uma RTX 4050 Laptop com 6 GiB** (WSL com CUDA visível): serve para modelos pequenos, não para o Wan 5B sem quantização. Registrado como plano B.
4. **Gemini no navegador (conta do Gabriel, plano Pro) tem "Create video" com Gemini Omni**: aceita imagem, texto e vídeo; proporções só 16:9 e 9:16 (sem 1:1: entregar a peça centrada num quadro 16:9 preto e recortar depois).
5. **Wan Create (`create.wan.video`, Wan 3.0) exige login**; no navegador do app não há sessão. Tem `First&Last Frame`, 720P, 5 s e bônus diário gratuito de créditos. Criar conta fica com o Gabriel.
6. Claude in Chrome: nenhum navegador conectado hoje (`list_connected_browsers` vazio); o navegador do app é o único.

## 2. Tabela de decisão por tipo de animação (versão inicial, ajustada pelos testes abaixo)

| Tipo de animação | Caminho | Por quê |
|---|---|---|
| Luzes que pulsam, janelas piscando, portas deslizando, rotação simples, partículas | **Código** (CSS/SVG/canvas sobre a imagem parada) | custo zero, leve, loop perfeito, sem WebM |
| Loop simples e estático (peça parada com luz e movimento pontual), em lote | **Wan 2.2 5B no Colab** (`scripts/pecas/wan_colab.sh`) | grátis (CU que já existem), automatizado por comando |
| Volume e rapidez (várias peças por vez) | **Grok Imagine** (como hoje, `pecas-visuais.md` §3 passo 4) | 720p, primeiro e último quadro, vários por vez |
| Cena complexa (muitas ações, personagens, câmera) | **Gemini Omni** (navegador, aba Create video; ou Antigravity) | modelo mais forte; só 16:9 e 9:16 |
| Texto de prompt, revisão, notebooks, pós-processamento | **Workers de chat gratuitos** (DeepSeek, Kimi, Qwen) | não geram vídeo; ajudam a escrever |

## 9. Diário de testes
(preenchido abaixo, um bloco por teste: modelo, entrada, prompt, tempo, VRAM, saída, defeitos)
