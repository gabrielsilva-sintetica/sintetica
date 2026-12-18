# TESTADO.md — o que foi verificado neste template

Ambiente: Windows 11, Node 24.19, npm 11.17, Next 15.5.27, React/React-DOM 19.3.0, TypeScript 5.9.3, Lenis 1.3.26. Navegador: painel embutido do Claude (base Chromium). Data: 2026-10-01.

## Build e tipos

| Item | Resultado | Observação |
|---|---|---|
| `npx tsc --noEmit` (strict + noUncheckedIndexedAccess) | OK, 0 erros | |
| `npm run build` (padrão) | OK, sem erros nem avisos | Sem ESLint configurado (de propósito: `next lint` está sendo descontinuado). |
| First Load JS `/` | **105 kB** (rota 2,61 kB + 103 kB compartilhado) | |
| First Load JS `/_not-found` | 104 kB (991 B) | |
| `/api/contact` (dinâmica) | 103 kB compartilhado, 136 B próprios | Nenhum JS de página é baixado numa chamada de API; número é só do shared. |
| `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/twitter-image` | 136 B cada (103 kB shared) | Rotas de metadados, estáticas. |
| `/icon.svg` | 0 B | |
| CSS total | 13,0 kB raw / 3,9 kB gz (1 arquivo) | |
| Chunks sob demanda | dotField (`678.*.js`) só baixa quando o canvas chega perto da viewport; Lenis (`691.*.js`) só com `NEXT_PUBLIC_SMOOTH_SCROLL=1` | |
| Build com `NEXT_VIEW_TRANSITIONS=1` + `NEXT_PUBLIC_SMOOTH_SCROLL=1` | OK, mas First Load JS `/` sobe para **118 kB** (shared 115 kB) | Ligar `experimental.viewTransition` faz o Next usar o React experimental embutido: +12 kB. Ver README. |

## Servidor (`next start`, porta 3217) e HTTP

| Item | Resultado | Observação |
|---|---|---|
| Home 200 | OK | Cache-Control `s-maxage=31536000` (estático padrão do Next). |
| Conteúdo sem JS (curl do HTML) | OK | Hero (h1), Serviços, Como funciona, FAQ, Contato, skip-link, JSON-LD, canonical, og:image presentes no HTML. |
| `.reveal` não depende de JS para ficar visível | OK | O HTML não traz `opacity:0` inline; o CSS só esconde com `.js .reveal`, e `class="js"` é posta pelo script inline. Não foi possível desligar JS no navegador do painel; verificado por leitura do HTML/CSS. |
| `<meta viewport>` | `width=device-width, initial-scale=1, viewport-fit=cover` | Sem `maximum-scale`/`user-scalable`. |
| canonical / og:image / sitemap / robots usam `NEXT_PUBLIC_SITE_URL` | OK | Padrão `http://localhost:3000`; com `https://exemplo.com.br` no build todos mudaram (testado). |
| `/sitemap.xml`, `/robots.txt` | 200, conteúdo coerente | robots aponta o sitemap; `Disallow: /api/`. |
| Cabeçalhos de segurança | presentes | nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP, HSTS. CSP não incluída (ver README). |
| `/opengraph-image` | 200 (PNG gerado) | |

## API de contato (curl)

| Caso | Resultado |
|---|---|
| Válido, sem provider | **503** `not_configured` (nunca "ok") |
| Campos inválidos | 400 com `errors` por campo |
| Honeypot preenchido | 400 `rejected` |
| JSON quebrado | 400 |
| Content-Type errado | 415 |
| Corpo > 10 kB | 413 |
| Origin de outro site | 403 |
| GET | 405 + `Allow: POST` |
| 6ª requisição em 10 min do mesmo IP | 429 |
| Válido + webhook de teste (servidor mock local) | **200** e o mock recebeu o JSON |
| Válido + webhook que responde 500 | **502** `delivery_failed` |

## Navegador (painel embutido)

| Item | Resultado | Observação |
|---|---|---|
| 320 px | sem overflow (`scrollWidth` 320; nenhum elemento passa da largura) | |
| 768 px | sem overflow (753 + barra de rolagem) | |
| 1440 px | sem overflow | Menu desktop (links + CTA) aparece; botão Menu some. |
| Console | sem erros próprios; só o `503` da chamada de teste do formulário | |
| Menu mobile por teclado | OK | Tab chega ao botão; Enter abre (`aria-expanded=true`, foco no 1º link); Esc fecha e devolve o foco ao botão. |
| Menu: Tab para fora do painel fecha | implementado (focusin fora do header), não exercitado no navegador | |
| Formulário vazio | OK | Foco no 1º campo inválido; `aria-invalid` + `aria-describedby` nos 3 campos; resumo em `role=status`. |
| Formulário válido sem provider | OK | Mostra "O envio de mensagens ainda não está configurado..." (503), nada de sucesso falso. |
| Reveal ao rolar | OK | Elementos ganham `.is-visible` ao entrar na viewport. |
| `aria-current` por seção | OK | "Serviços" marcado ao rolar até a seção. |
| StickyScene (CSS scroll-driven) | OK | Filho fica em `top:0` durante o pin; traço (`stroke-dashoffset`) e opacidade progridem (0,71 em ~35% do range). |
| Tema escuro | OK | `data-theme=dark`, `aria-pressed=true`, persiste em localStorage e após reload, sem flash na leitura. |
| DotField | OK | Chunk só baixa com o hero na viewport; canvas 2x DPR, classe `is-ready`. |
| Lenis ligado (`NEXT_PUBLIC_SMOOTH_SCROLL=1`) | `html.lenis` aplicado; chunk lazy baixado | Rolagem de âncora animada: leitura final inconclusiva (painel oculto). |

## NÃO deu para testar

- JavaScript desligado de verdade (o painel não oferece); só leitura de HTML/CSS e curl.
- Fallback JS do StickyScene (`--p`, `@supports not`): o Chromium do painel suporta `animation-timeline`, então o ramo não executa. Código revisado, não exercitado.
- `prefers-reduced-motion: reduce` no navegador (sem emulação disponível). Regras CSS revisadas; `useReveal` e `dotField` verificam a media query.
- Safari, Firefox e iOS (só Chromium). `animation-timeline` é "limited" fora do Chromium.
- Lighthouse, web-vitals, leitor de tela (NVDA/VoiceOver), contraste medido por ferramenta.
- Envio real por Resend (sem chave); só webhook mock.
- Rolagem de âncora com Lenis até o offset correto e `View Transitions` entre rotas (o template tem uma rota só; o componente `ViewTransitions` não foi usado na árvore).
- Viewport hospedado em produção/CDN (HSTS, cache).
- O painel do navegador ficou oculto durante parte dos testes: rAF, IntersectionObserver e animações só avançavam após uma captura de tela. Os resultados acima foram lidos depois de acordar a renderização.

## Avisos de ambiente

- `npm audit` aponta 2 vulnerabilidades (postcss embutido no próprio Next 15.5.x, via `next`); a correção sugerida (`next@16`) é quebra de versão. Afeta o build de CSS, não o runtime. Reavalie ao atualizar o Next.
