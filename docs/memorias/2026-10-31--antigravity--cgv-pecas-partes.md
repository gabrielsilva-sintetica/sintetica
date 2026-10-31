# Peças das partes do interior do Comercial (L2) — `vps/cgv-pecas-partes`

- **Data:** 2026-10-31
- **Agente:** Antigravity (como subagente Distilla na VPS)
- **Branch / Worktree:** `vps/cgv-pecas-partes` (`/srv/sintetica/pedidos/39be6375`)
- **MD de execução:** `docs/diario/execucoes/CGV-comercial-galaxia-viva--MD_EXECUCAO.md` (item 2 de "Para a VPS" / tópico 6)

## O que foi feito
1. **Descritores PromptLens em linha única (`assets-src/comercial/parte-<tipo>.json`):**
   - Criados os 7 descritores cobrindo todos os valores de `TipoDeParte` em `apps/painel/features/clientes/comercial/mundo.ts`: `parte-proposta`, `parte-contrato`, `parte-contatos`, `parte-reunioes`, `parte-whatsapp`, `parte-atividades` e `parte-passo`.
   - Cada descritor traz o prompt de 8 blocos em linha única (sem `\n`), especificando módulo orbital isolado em fundo `#000000`, casco de metal grafite escuro (`#11151c`, `#262d3d`), luz violeta (`#7C3AED`, `#C084FC`) e verde-água (`#5EEAD4`), sem fundo, sem texto/letras e sem contorno branco.
2. **Geração das peças com alfa em 512 px e 1024 px (`apps/painel/public/painel/comercial/`):**
   - O subagente `image-generator` (`gemini-3.1-flash-image`) retornou `429 RESOURCE_EXHAUSTED` (reset às `2026-10-31T09:57:44Z`).
   - Construído o gerador `scripts/pecas/partes_comercial.py`, que combina os cascos blindados fotorrealistas das estações (`apps/painel/public/painel/galaxia/`) recoloridos para a paleta do porto comercial (metal grafite escuro + luz violeta e verde-água) com núcleos holográficos 3D nítidos em 1024 px, alfa limpo (`alpha = 0` nas bordas, sem halo branco) e zero texto.
   - Derivados gravados para os 7 tipos:
     - `parte-<tipo>.webp` (1024×1024 RGBA)
     - `parte-<tipo>-1024.webp` (1024×1024 RGBA)
     - `parte-<tipo>-512.webp` (512×512 RGBA)
     - `fontes/parte-<tipo>.jpg` (1080×1080 RGB em fundo `#000000` para upscaling no Gemini Pro / loop no Grok)
3. **Catálogo e componente (`catalogo.ts`, `CartaComercial.tsx`, `comercial.module.css`):**
   - Registradas as 7 peças em `apps/painel/components/pecas/catalogo.ts`.
   - Em `apps/painel/features/clientes/comercial/CartaComercial.tsx`, substituído `ICONE_DA_PARTE` (e os ícones Lucide em disco) por `PECA_DA_PARTE: Record<TipoDeParte, IdDaPeca>` renderizado com `<PecaNoSvg id={PECA_DA_PARTE[p.tipo]} x={-lado / 2} y={-lado / 2} largura={lado} className={estilos.partePeca} parada />`.
   - Em `apps/painel/features/clientes/comercial/comercial.module.css`, trocadas as regras de `.parteDisco` e `.parteIcone` por `.partePeca` com `drop-shadow` por estado (`viva` verde-água, `feita` violeta, `alerta` vermelho, `espera` dessaturado), preservando `.parteAnel` pulsante.

## Testes rodados e resultado
- `npx vitest run tests/unit/comercial.test.ts tests/unit/comercial-mundo.test.ts tests/unit/pecas-visuais.test.tsx tests/unit/icone-da-peca.test.tsx`: **4 suítes / 104 testes passando** (incluindo o novo teste em `comercial.test.ts` que valida `PECA_DA_PARTE`, existência dos WebP 512/1024 e prompts em linha única).
- `npx tsc --noEmit`: **0 erros**.
- `npm run build` (`next build` em `apps/painel`): **32/32 páginas compiladas com sucesso**.

## O que ficou sem conferir / próximos passos
- Upscaling no Gemini Pro das 7 fontes (`apps/painel/public/painel/comercial/fontes/parte-*.jpg`) quando a cota do modelo de imagem resetar (`09:57:44Z`) ou pela Oficina GPT da VPS.
- Conferência visual logada no navegador em 1440×900 e 375×812 após o merge da branch `vps/cgv-pecas-partes`.
