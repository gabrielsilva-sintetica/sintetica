# `lib/app/` — o painel dentro de um app nativo

| Arquivo | O que é |
|---|---|
| `android.ts` | Detecta o app (`window.__SINTETICA_APP__` ou sufixo `SinteticaApp/` no user agent), lê `/painel/app/android.json` (versão do APK), formata o tamanho. Testes: `tests/unit/app-android.test.ts` |

Usado por `components/pwa/PwaDoPainel.tsx` e `lib/pwa/instalacao.ts` (dentro do app não se oferece "Instalar"). Contrato: `docs/integracoes/app-android.md`.
