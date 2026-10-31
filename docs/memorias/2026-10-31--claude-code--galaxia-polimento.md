# Galáxia (página inicial) no nível do mapa do Spider — memória do agente

- **Data:** 2026-10-30/31 · **Agente:** Claude Code (Sonnet 5.5) · **Branch:** `claude/galaxia-polimento-9049e4` (worktree `galaxia-polimento-9049e4`), empurrada na `main`.

## 1. Estado em uma tela
A galáxia (`/`) ganhou: câmera com voo suave, zoom de 0,5x a 24x sobre o quadro que mostra tudo, pinça, setas e F de tela cheia; mundo 40% mais espaçado (`ESPACO` em `galaxia.ts`); nomes de tamanho fixo na tela (10 a 16 px) com detalhe por zoom; céu em vetor no canvas (4 camadas, nebulosas, filamentos, "Céu em SVG"); todos os controles em grupos retráteis que lembram o estado (Navegação, Buscar, Camadas, Minimapa, "Como ler a galáxia"); busca que voa até o corpo; minimapa; link "Ver no mapa do Spider" (`/spider?foco=<slug>`) no cartão e no painel do projeto; cinturão de asteroides (folha do Gemini Pro 2048 px, silhueta como alfa). MD de execução: `docs/diario/execucoes/GAL-galaxia-polimento--MD_EXECUCAO.md`.

## 2. Decisões e o porquê
- Continuou em **SVG** (vídeos com alfa em foreignObject, órbitas em CSS, naves, rádio por `data-corpo` e botões acessíveis dependem dele); o que o canvas do Spider dá (zoom nítido, texto legível) veio da câmera em ref com `transform` direto no `<g>`, da variável `--inv` (1 / px por unidade) que deixa fonte, contorno e distância do rótulo em pixels de tela, e do céu em canvas.
- `camera.ts` do mapa do Spider foi reaproveitado (import direto de `features/spider/mapa/camera`).
- Posições com porquê (`POSICOES.md`) intactas: só o fator de espaço entra (ângulos, ordem e texto não mudam).
- Tela cheia pela API do navegador (cobre o painel); onde não há (celular), a galáxia ocupa a janela.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Alfa por silhueta, não por luminância, para rocha escura** (`scripts/pecas/asteroides.py`): luminância deixa o basalto translúcido; o fundo preto puro é achado por inundação a partir do canto.
- As peças da galáxia (32 imagens, minis e 24 loops WebM) já têm alfa de verdade; o "quadrado preto" que se vê num `next dev` de worktree é de `--spider-a12` indefinido (o `@painel/ui` resolve pelo checkout principal); na Vercel os tokens vêm do código publicado.
- Teste local sem login: API falsa (dados de exemplo) + `next dev` com `PAINEL_API_URL` nela + cookie `sintetica_session` = base64url de `{userId,email,role,createdAt,expiresAt}`.
- Gemini Pro (conta já logada no navegador embutido): o botão "Download full size image" salva em `~/Downloads/Gemini_Generated_Image_*.jpg`; o envio do pedido precisa da aba em primeiro plano (`tabs_select`).
- Testes que falham na `main` e não são desta branch: `bff-proxy` (tempo), `chat-distilla` (pacote vega do checkout principal), `sem-mock-fora-da-demonstracao` (a pasta `spider` entrou no grupo do painel).

## 5. Rodada 2 (31/10)
- Prompts de arte refeitos no PromptLens (a regra do Gabriel está em `feedback-promptlens-sempre`); o documento de métodos para o Spider e para os outros chats é `docs/integracoes/metodos-pecas-e-visualizacoes.md`.
- Superfície do planeta (`SuperficieDoPlaneta.tsx`, 2 texturas do Gemini Pro): aparece quando o planeta passa de 380 px na tela. Textura para máscara circular: pedir "flat top-down terrain map texture, NOT a globe" e proibir "globe, sphere, space".
- Dividi o trabalho com o chat `galaxia-posicoes` (docas e estações de serviço são dele); `GalaxiaDaFrota.tsx` é comum: `git merge origin/main` antes de empurrar.
