# `lib/app/` — onde estão os programas do painel

| Arquivo | Para quê |
|---|---|
| `distribuicao.ts` | Constantes de distribuição: link direto do instalador do Windows (release mais nova do repositório público `gabrielsilva-sintetica/painel-a2a-desktop`), versão mínima de cada app. O Android entra aqui quando existir |

## Conexões
- Botão "Baixar para Windows": `components/pwa/PwaDoPainel.tsx`.
- `app/app-config.json/route.ts` serve `/app-config.json` (público, sem sessão: `middleware.ts`) com estas mesmas constantes, para os apps nativos lerem.
- Programa de Windows: `apps/desktop/` (README lá). Contrato para Windows e Android: `docs/integracoes/app-desktop-e-mobile.md`.
