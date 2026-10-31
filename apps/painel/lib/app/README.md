# `lib/app/` — o painel dentro de um app nativo e a distribuição dos apps

| Arquivo | O que é |
|---|---|
| `android.ts` | Detecta o app (`window.__SINTETICA_APP__` ou sufixo `SinteticaApp/<plataforma>/<versão>` no user agent), lê `/painel/app/android.json` (versão do APK), formata o tamanho. Testes: `tests/unit/app-android.test.ts` |
| `distribuicao.ts` | Link direto do instalador do Windows (release mais nova do repositório público `gabrielsilva-sintetica/painel-a2a-desktop`) e versão mínima de cada app; serve também `/app-config.json` (`app/app-config.json/route.ts`, público: `middleware.ts`) |

Usado por `components/pwa/PwaDoPainel.tsx` e `lib/pwa/instalacao.ts` (dentro do app não se oferece "Instalar"; em computador com Windows o cartão vira "Baixar para Windows"). Contratos: `docs/integracoes/app-android.md` (Android) e `docs/integracoes/app-desktop-e-mobile.md` (Windows e o que os dois compartilham). Programa de Windows: `apps/desktop/`.
