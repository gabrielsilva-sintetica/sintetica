# `components/pwa/` — o painel como aplicativo instalado (PWA)

Pedido do Gabriel (2026-10-28): ao abrir no celular ou no tablet, oferecer a instalação do painel, no modelo do Admin da IOCUS.

## Arquivos
| Arquivo | Onde monta | Para quê |
|---|---|---|
| `PwaDoPainel.tsx` | `app/layout.tsx` (raiz, depois do conteúdo) | Registra `public/sw.js` só em produção (em desenvolvimento, desregistra); guarda o `beforeinstallprompt` e ouve `appinstalled`; no celular e no tablet, 2,6 s depois de abrir (passada a abertura do Vega), mostra o cartão "Instale o Painel A2A". "Instalar" abre a instalação nativa do Chrome ou o passo a passo (Safari no iPhone/iPad, menu ⋮ nos outros). O X esconde até o fim da sessão |
| `pwa.module.css` | — | Cartão de vidro com filete roxo acima da barra inferior do celular, área segura respeitada |

## Conexões
- Regras e guarda do evento: `lib/pwa/instalacao.ts` (testes em `tests/unit/pwa-instalacao.test.ts`).
- Manifesto: `app/manifest.ts` (`/manifest.webmanifest`); ícones 192, 512 e maskable em `public/painel/brand/`; service worker `public/sw.js` (nunca guarda API nem HTML). `middleware.ts` libera `/manifest.webmanifest` e `/sw.js` sem sessão.

## Armadilhas
- O ouvinte fica no layout raiz: o Chrome dispara o evento uma vez por carregamento.
- Nunca `preventDefault()` no evento (esconderia a oferta nativa) e nada de `await` antes de `prompt()` (o Chrome exige o gesto).
- A instalação de verdade só se confirma no aparelho, com o painel publicado (HTTPS).
