# `lib/pwa/` — regras da instalação do PWA

- `instalacao.ts` — guarda do evento `beforeinstallprompt` fora do React (assinatura para `useSyncExternalStore`) e regras puras: `caminhoDeInstalacao` (installed > prompt > ios > manual), `ehIos` (inclui iPad que se apresenta como Mac), `ehCelularOuTablet` (cartão nunca no computador), `rodandoComoApp` (display-mode standalone ou Safari standalone).

Usado por `components/pwa/PwaDoPainel.tsx`. Testes: `tests/unit/pwa-instalacao.test.ts`.
