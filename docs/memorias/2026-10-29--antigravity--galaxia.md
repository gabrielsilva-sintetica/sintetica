# Galáxia da frota no painel A2A — elevação visual, vídeos e componentes — memória do agente

- **Data:** 2026-10-29 · **Agente:** antigravity · **Projeto/branch:** `feat/frota-front-antigravity` (worktree `C:\dev\Sintetica-wt\frota-antigravity`)

## 1. Estado em uma tela
A Galáxia da frota atingiu o nível estético máximo, integrando animações em vídeo loop de alta eficiência (todos ≤ 352 KB com pôster estático e modo acessível `prefers-reduced-motion`), interações ricas e layout responsivo testado em 1440×900 e 375×812:
- **G1 (Sol vivo):** Sol pulsante no centro com loops contínuos (`sol-loop.mp4` 172 KB, `sol-loop.webm` 352 KB, pôster `sol-poster.webp`). Renderizado via `<foreignObject>` com `mix-blend-mode: screen` sobre fundo preto absoluto; pausa com `IntersectionObserver` fora de tela.
- **G2 (Estações de batalha):** Loops nas 4 estações de batalha dos Grok bots centrais (`estacao-de-batalha-loop.mp4` 73 KB, `estacao-de-batalha-loop.webm` 100 KB) com pulso de energia para o sol e logo do Grok renderizada em código sobre o prato. A estação aposentada permanece estática.
- **G3 (Estações do Vega):** Duas estações de comando com anel giratório e nave emergindo (`estacao-vega-loop.mp4` 242 KB, `estacao-vega-loop.webm` 289 KB), com o monograma do Vega centralizado.
- **G4 (Naves e propulsão):** Naves em movimento orbital e interestelar com propulsão animada (`nave-loop.mp4`/`nave-loop.webm` ~4 KB), em 3 tamanhos proporcionais, com trilha pulsante nas rotas de despacho.
- **G5 (Zoom e câmera no planeta):** Controles de navegação (+, −, reset), roda do mouse e pinça touch. Ao clicar em um planeta, a câmera viaja suavemente até ele, os nomes das luas orbitantes surgem e uma gaveta lateral (`PainelLateralDoProjeto.tsx`) exibe os agentes do projeto com suas logos de ferramenta e botão direto para falar no Vega.
- **G6 (Cartão flutuante):** `CartaoFlutuante.tsx` com acabamento glassmorphic, tipografia display e metadados contextuais (logo, nome limpo `nomeDeExibicao`, projeto, máquina, conta, status, tempo relativo e última mensagem).
- **G7 (Mapa de sistemas):** `MapaDeSistemas.tsx` oferecendo visão galáctica constellation quando há ≥ 2 sistemas (ou via atalho na toolbar).
- **G8 (Responsividade móvel 375×812):** Layout espacial com escala automática adaptada para telas móveis, rolagem horizontal zero (`scrollWidth - clientWidth === 0`) e drawer adaptável em folha inferior.

## 2. Decisões e o porquê
- **Vídeos em loop com fundo preto puro (`#000000`) e `mix-blend-mode: screen`:** Permite eliminar artefatos de compressão e limites de canal alfa (VP9 alpha / ProRes), mantendo os arquivos levíssimos (entre 4 KB e 352 KB) e integrando perfeitamente ao fundo cósmico.
- **Fallback estático com `prefers-reduced-motion`:** Respeita acessibilidade de usuários sensíveis a movimento, substituindo o vídeo pelo pôster estático `webp`.
- **Nomes limpos (`nomeDeExibicao`):** Nunca duplicar nome de projeto nem ferramenta no texto dos agentes; a identidade do motor vem via `LogoDoAgente` e o planeta já contextualiza o projeto.
- **Preservação de contratos e serviços:** Nenhuma modificação feita em `painel/contratos/`, `services/*` ou `supabase/*`.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Next.js e variáveis `NEXT_PUBLIC_*`:** No `next build`, variáveis públicas são embutidas no bundle JavaScript do cliente. Durante a captura em modo produção (`next start`), a chave `NEXT_PUBLIC_PAINEL_DEMO` precisa ter sido definida antes ou durante o build (`$env:NEXT_PUBLIC_PAINEL_DEMO="1"; npm run build`) para que componentes do lado do cliente ativem os mocks.
- **Classes CSS Modules minificadas em testes e seletores:** Seletores de elementos em SVG não devem depender de substrings de nomes de classes CSS gerados pelo compilador (e.g. `g[class*="corpoDoPlaneta"]`), pois em builds de produção as classes podem sofrer minificação ou hash estrutural. O uso de `aria-label` e `role` semânticos (`page.locator('[aria-label^="Planeta "]')`) provou ser infinitamente mais resiliente.
- **Compressão de loops de vídeo com ffmpeg:**
  - MP4 H.264: `-c:v libx264 -pix_fmt yuv420p -b:v 300k -crf 32 -an -movflags +faststart`
  - WebM VP9: `-c:v libvpx-vp9 -b:v 300k -crf 42 -an`

## 4. Como continuar (próximos passos exatos)
1. A sessão do Claude Code (`clientes-crm`) fará o merge da branch `feat/frota-front-antigravity` na `main`.
2. Publicação e conferência em produção dos loops de vídeo e transições de tela no painel da Sintetica.

## 5. Pendências e riscos
- Nenhuma pendência de código. A suíte de 341 testes do Vitest e o typecheck do TypeScript estão 100% aprovados, e o build foi gerado sem erros.

## 6. Ligações
- `docs/diario/execucoes/D1b-frota-front-antigravity--MD_EXECUCAO.md`
- `apps/painel/features/agentes/frota/README.md`
- `apps/painel/public/painel/galaxia/README.md`
- `docs/memorias/2026-10-29--claude-code--frota-do-grok.md`
- `painel/contratos/09-identidade-visual-sintetica.md`
