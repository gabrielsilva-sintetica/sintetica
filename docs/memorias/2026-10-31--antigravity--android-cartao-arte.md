# 2026-10-31 — Antigravity — Ícone do cartão "Baixar APK" (ramo Android)

## O que foi feito
- **Peça gerada com o subagente `image-generator`** (`vps/android-cartao-arte`, item 3 de `docs/diario/execucoes/AND-app-android--MD_EXECUCAO.md`): prompt no método PromptLens (8 blocos) com `docs/marca/brandbook-referencia.png` como referência visual para garantir a geometria exata da máscara do Vega (contorno oval `#F4F3F0`, fendas horizontais de pontas arredondadas `#F4F3F0` e corte diagonal lilás `#B1AAE4` do topo-esquerdo para baixo-direito `\`) dentro de um squircle 3D de vidro obsidiana com chanfro titânio-violeta e dois micro-pinos de antena no topo.
- **Upscaling e canal alfa real**: ampliação em 2048×2048 (Lanczos + nitidez) seguida de extração de silhueta por flood-fill do vazio `#030305` e exportação em `apps/painel/public/painel/app/icone-android-{128,256}.{webp,png}` (RGBA, cantos transparentes, interior sólido). Descritor salvo em `assets-src/painel/icone-cartao-android.json`.
- **Aplicação exclusiva no ramo Android**: em `apps/painel/components/pwa/PwaDoPainel.tsx` e `pwa.module.css`, quando `caminho === 'apk'` o cartão exibe `<picture>` (`1x` 128 px / `2x` 256 px em WebP com fallback PNG) e aplica `.iconeAndroid` (`background: transparent; filter: drop-shadow(...)`), preservando `/painel/brand/icon-192.png` no Windows e no PWA/iOS.

## Testes e conferência
- `npx vitest run tests/unit/app-android.test.ts tests/unit/pwa-instalacao.test.ts tests/unit/sem-mock-fora-da-demonstracao.test.ts`: 15 testes passando.
- `npx tsc --noEmit` e `npx next build`: compilação limpa das 32 rotas sem erros de tipo ou de CSS Modules.
- Conferência visual e de layout em `375px` e `768px` com user agent Android via Playwright (`/usr/bin/google-chrome` headless): `scrollWidth === clientWidth`, `currentSrc` carregando `icone-android-256.webp` (`naturalWidth: 128`, `complete: true`) e fundo transparente (`rgba(0, 0, 0, 0)`).
