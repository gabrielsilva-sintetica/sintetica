# Checklist de QA final de entrega (marcável, com como testar)

**Resumo em 3 linhas**
- Lista exaustiva e marcável para antes de entregar qualquer landing/site: visual/responsivo, a11y, reduced-motion, performance, SEO, formulários, terceiros/consent, segurança, cross-browser, impressão.
- Cada item tem o "como testar" ao lado; itens marcados (ref) apontam o guia com a receita (`NN-nome.md`).
- Valores-alvo vêm dos docs do estudo (06, 07, 10, 11); o que não foi confirmado está marcado.

## Quando usar / quando NÃO usar
- Use na última etapa (passo 14 de `28-receita-nova-landing-page.md`) e a cada release relevante. Copie para o PR/ticket e marque.
- NÃO substitui teste com usuários nem auditoria de acessibilidade profissional; é triagem técnica.
- NÃO rode tudo em dev server: use o build de produção.

## Como funciona (princípio)
Cada categoria tem testes automáticos (rápidos, no CI) e manuais (curtos, mas insubstituíveis: teclado, leitor de tela, celular real). Registre a limitação de cada medição (ex.: FCP/LCP não medidos em painel oculto, doc 06 §0).

## Receita genérica (o checklist)
### A. Visual e responsivo (320-1920)
- [ ] 320, 375, 414, 768, 1024, 1280, 1440, 1920 px sem overflow horizontal. Testar: DevTools device toolbar; console `document.documentElement.scrollWidth === document.documentElement.clientWidth` (use `clientWidth`, não `innerWidth`: a barra de rolagem de ~15 px os diferencia). (doc 10 §12 fez essa checagem em 320 px: `scrollWidth` = 320)
- [ ] Zoom do navegador a 200% e 400% sem perda de conteúdo/função (WCAG 1.4.4/1.4.10). Testar: `Ctrl +`; e viewport SEM `user-scalable=no`/`maximum-scale`. (guia 24)
- [ ] Texto fluido sem saltos; h1 plausível por faixa (ex.: ~22-24 px em 375 px até ~37 px em 1440 no hero do site estudado A, doc 06 §4; título de landing pode ser maior). Testar: arrastar largura contínua. (guia 03)
- [ ] Alvos de toque >= 44 px (`2.75rem`); espaçamento entre alvos. Testar: inspeção/Lighthouse. (guia 06)
- [ ] `100dvh/svh` no lugar de `100vh` (sem salto com barra de endereço). Testar: celular real/Safari iOS. (guia 04)
- [ ] Orientação paisagem em celular; telas altas e baixas; notch (`viewport-fit=cover` + `env(safe-area-inset-*)` no cookie/rodapé, doc 12 §4).
- [ ] Imagens nítidas em DPR 2-3, sem distorção (`object-fit`), sem CLS. Testar: Layout Shift Regions. (guia 18)
- [ ] Decoração esconde/simplifica no mobile (órbitas <1200 px, doc 07 §2.2) sem quebrar o layout.
- [ ] Menu mobile: abre/fecha, Esc, foco, rolagem do fundo travada, fecha ao navegar. (guia 06)
- [ ] Tema claro e escuro revisados (cores, imagens, SVG, sombras). (guia 21)
- [ ] Textos longos/traduzidos não quebram cards (EN/PT); `text-wrap: balance` em títulos; hifenização definida. (guia 22)
- [ ] Estados vazios/erro/carregando de cada componente (skeleton, 404, erro de formulário).

### B. Acessibilidade (guia 16)
- [ ] Só teclado: Tab em ordem lógica, foco sempre visível (`:focus-visible` com contraste), sem armadilha de foco; Enter/Espaço em botões. Testar: desconectar mouse.
- [ ] Skip-link primeiro foco, no idioma da página, leva a `<main id>`.
- [ ] Landmarks (`header/nav/main/footer`), 1 `h1`, hierarquia sem pular níveis, `aria-labelledby` em seções. Testar: extensão HeadingsMap/axe.
- [ ] Contraste AA: texto 4,5:1, grande 3:1, ícones/bordas 3:1 nos dois temas. Testar: Lighthouse/axe + conferir manualmente sobre gradientes/imagens.
- [ ] Imagens com `alt` útil; decorativas `alt=""`/`aria-hidden`; SVG informativo com `role="img"` + título/descrição. (guia 25)
- [ ] Links com texto distinguível (nada de "clique aqui"); `aria-label` coerente com o texto visível (WCAG 2.5.3, erro do BackHomeLink, doc 09); `aria-current` na página ativa.
- [ ] Formulário: label, erro por campo, `aria-invalid`, `aria-describedby`, foco no erro, `aria-live`. (guia 23)
- [ ] Carrossel/marquee/vídeo: botão de pausa, sem autoplay > 5 s sem controle (WCAG 2.2.2). (guia 24)
- [ ] Leitor de tela (NVDA/VoiceOver) percorre a página: textos divididos por palavra com `aria-label` no pai; sem leitura duplicada de cópias de marquee (`aria-hidden`).
- [ ] `lang` do `<html>` e de trechos em outro idioma; rótulos de ícones/redes no idioma da página (falha do site estudado A, doc 07 §5).
- [ ] Sem informação só por cor ou só por hover; zoom/reflow ok.

### C. Reduced-motion (guia 15)
- [ ] Emular `prefers-reduced-motion: reduce` (DevTools > Rendering): nada se move; hero/traços em estado final; marquee/carrossel parados. Testar: percorrer a página inteira.
- [ ] Bloco global `animation-duration:.01ms !important; transition-duration:.01ms !important; scroll-behavior:auto` presente (doc 07 §2.5).
- [ ] JS: smooth scroll desligado, canvas estático (1 frame), parallax 0, autoplay parado, view transitions sem animação. Testar: ativar a preferência e **recarregar** (Lenis do site estudado A não reavalia em runtime, doc 07 §3.2; lib atual lê a media query em tempo de scroll, doc 08 §1).
- [ ] Conteúdo continua visível (reveals não ficam em `opacity:0`).

### D. Performance (guia 17, 18, 26)
- [ ] Lighthouse mobile x5 (mediana): alvos conforme o tipo (landing estática: LCP <= 2,0 s, TBT <= 100 ms, CLS <= 0,05; com animação: 2,5 s/200 ms/0,1; doc 11 §C).
- [ ] Orçamento de KB (JS/CSS gz, imagens, total) respeitado; `size-limit` verde. Testar: `npm run size`.
- [ ] LCP element identificado; hero sem `loading=lazy`, com `fetchpriority=high`, AVIF/WebP, `width/height`. Testar: Lighthouse `lcp-discovery`/`lcp-breakdown`.
- [ ] Nenhuma imagem > 150 KB acima da dobra em mobile; `srcset/sizes` corretos. Testar: Network (tamanho transferido vs exibido).
- [ ] Fontes: woff2 self-host, <= 2 famílias, `font-display`, fallback ajustado, preload só da crítica. Testar: Network + Lighthouse `font-display-insight`.
- [ ] CLS: mídia com dimensões, banners/ilhas com `min-height`, `content-visibility` com `contain-intrinsic-size` realista (scrollHeight estável, doc 06 §1).
- [ ] INP: handlers curtos, listeners `passive`, DOM < 1500 nós (site estudado A ~980, doc 06 §2). Testar: DevTools Performance > Interactions, web-vitals attribution.
- [ ] JS/CSS não usado reduzido. Testar: Coverage; chunks pesados (ex.: markdown do chat, 196 KB gz, doc 06) só quando usados.
- [ ] Canvas/rAF pausam fora do viewport e com aba oculta; DPR <= 2. Testar: Performance (sem frames ao rolar para fora).
- [ ] Cache: assets com hash `immutable`, HTML revalidado, Brotli ativo. Testar: `curl -I`, aba Network (coluna Content-Encoding).
- [ ] Teste em celular médio real/CPU 4x + rede 4G lenta.

### E. SEO (guia 20)
- [ ] `title` e `description` únicos; canonical absoluto https; um `h1`; conteúdo principal no HTML servido. Testar: `curl -s URL | grep -i "<title>\|canonical\|<h1"`; "Visualizar código-fonte".
- [ ] OG/Twitter (imagem 1200x630 ou 1672x941 como o site estudado A), testado em depurador social.
- [ ] JSON-LD válido (`Organization`/`WebSite`). Testar: Rich Results Test/Schema validator.
- [ ] `sitemap.xml` (URLs 200, `lastmod` real) e `robots.txt` apontando para ele; sem `noindex` acidental. Testar: abrir ambos (o site estudado B tinha robots apontando sitemap inexistente, doc 09).
- [ ] Multi-idioma: idioma na URL, `hreflang` recíproco + `x-default` (guia 21).
- [ ] Favicons, `apple-touch-icon`, manifest coerente (`theme_color` igual ao `meta`; maskable com safe-zone, doc 07 §4.3).
- [ ] 404 com status 404; redirects 301 (www/https/slash); links internos sem 404. Testar: crawler.
- [ ] FAQ/respostas em HTML real (não só após clique/JS).

### F. Formulários (guia 23)
- [ ] Envio real ponta a ponta: lead chega (e-mail/CRM/banco). Teste de falha: derrubar SMTP/CRM, lead persistido e alerta; NUNCA `success:true` sem entrega.
- [ ] Validação servidor + cliente; honeypot, tempo mínimo, rate limit (10 envios seguidos -> 429).
- [ ] Upload: `.exe` renomeado `.pdf` rejeitado (magic bytes), limite de tamanho, nome aleatório, armazenamento privado, download protegido.
- [ ] Consentimento LGPD (checkbox não pré-marcado, política real linkada, finalidade clara); sem PII em logs.
- [ ] Mobile: teclado certo (`type`, `inputmode`, `autocomplete`), `font-size:16px` nos inputs, sem zoom automático do iOS.
- [ ] Mensagem de sucesso/erro acessível; botão evita duplo envio.

### G. Terceiros e consentimento (guia 19)
- [ ] Inventário de todo script externo; nenhum carrega antes do consentimento quando exigido (Consent Mode padrão "denied"; doc 07 §1.1). Testar: Network com cookies limpos, recusar -> nada de GTM/pixel.
- [ ] Banner leve, sem CLS, "recusar" tão fácil quanto "aceitar", escolha persistida e revogável, versionada (`cookie-consent:v1`, doc 07 §3.9).
- [ ] Analytics sem PII; filtro de bots/ambientes de teste; eventos confirmam conversão só após sucesso do servidor.
- [ ] Chat/widgets lazy e não bloqueiam LCP/INP; embeds de vídeo com facade.
- [ ] Links `target=_blank` com `rel="noopener noreferrer"` (doc 07 §1.2-F).

### H. Segurança
- [ ] HTTPS + HSTS; cabeçalhos `X-Content-Type-Options: nosniff`, `Referrer-Policy`, CSP (ao menos `frame-ancestors`/`object-src`; CSP completa exige nonce => renderização dinâmica, doc 14), `Permissions-Policy`. Os cabeçalhos sem CSP foram verificados por curl no kit Next; o efeito real em produção/CDN não foi testado (teste com securityheaders.com). `npm audit`: o aviso de `postcss` embutido no Next 15.5.x só some com Next 16 (quebra de versão).
- [ ] Sem segredos no bundle/HTML (chaves de API, SMTP); `.env` fora do repo. Testar: busca no `dist/` por tokens.
- [ ] Rotas de API com validação, rate limit, CORS restrito; uploads fora de `public/`; sem listagem de diretório.
- [ ] HTML dinâmico escapado (e-mails, mensagens); sem `dangerouslySetInnerHTML` com input do usuário; dependências auditadas (`npm audit`).
- [ ] `/admin`, `/login` com `noindex` ou fora do robots conforme estratégia; sem endpoints de debug.

### I. Cross-browser
- [ ] Chrome, Safari (iOS e macOS), Firefox, Edge: layout, tema, formulários, vídeo/canvas. Testar: BrowserStack ou dispositivos reais; Safari iOS é o que mais quebra (`100vh`, `backdrop-filter`, `:has`, `scroll-snap`).
- [ ] Features "limited" com fallback/`@supports`: scroll-driven animations, anchor positioning, `text-wrap:pretty`, `interpolate-size`, view transitions cross-document (doc 10 §9). `light-dark()` com fallback se público antigo.
- [ ] WebGL/canvas com fallback (cobe devolve no-op sem contexto, doc 08 §2); `webglcontextlost` tratado.
- [ ] Sem erros no console em nenhum navegador; sem warnings de hidratação (Next).
- [ ] JS desligado: conteúdo legível e CTA funcional (link/WhatsApp/`mailto`). (guia 24)

### J. Impressão
- [ ] `@media print`: tema claro forçado, sem animações/sombras, nav/footer/botões ocultos, `break-inside:avoid` em cards, acordeões expandidos, imagens com limite de altura, URLs de links úteis (padrão visto no site estudado A: `@page A4`, 21 regras, doc 07 §2.6). Testar: `Ctrl+P`/emulação de mídia print. Para landing pura é opcional; para páginas de proposta/contrato, obrigatório.

## Parâmetros recomendados
Larguras de teste: 320, 375, 414, 768, 1024, 1280, 1440, 1920. Lighthouse: 5 execuções, mediana. Alvos de métrica: guia 26 (tabela por tipo). Contraste AA. Alvos de toque 44 px. Autoplay <= 5 s sem pausa.

## Acessibilidade e reduced-motion
Seções B e C acima. Lighthouse/axe pegam ~30-40% dos problemas [estimativa comum, NÃO CONFIRMADA nos docs]: o teste de teclado e de leitor de tela é obrigatório.

## Performance
Seção D. Ferramentas custam 0 KB para o usuário (rodam no CI/DevTools). O próprio RUM adiciona ~3-5 KB gz (doc 11 §1).

## Armadilhas
- Testar só no desktop/Chrome; só em dev; só uma rodada de Lighthouse.
- Aprovar com painel de navegador oculto (FCP/LCP vazios, doc 06 §0).
- Confiar em CLS=0 com `scrollHeight` instável.
- Marcar "ok" em reduced-motion sem recarregar a página após ativar a preferência.
- Esquecer o estado de erro/vazio, a 404 e o e-mail de notificação do formulário.
- Entregar sem registrar o baseline de medição.

## Como validar/medir
Rotina: (1) automático no CI (build, size-limit, Lighthouse CI, axe, links quebrados); (2) manual guiado por este arquivo em 3 dispositivos (celular real, tablet/emulado, desktop) e 2 navegadores; (3) pós-deploy: web-vitals p75 em 7 dias e Search Console.

## Checklist (resumo executivo, 10 itens)
- [ ] Sem overflow 320-1920; zoom 400% ok.
- [ ] Teclado e leitor de tela ok; contraste AA nos dois temas.
- [ ] Reduced-motion e JS desligado ok.
- [ ] Lighthouse mobile dentro do orçamento (mediana de 5).
- [ ] LCP, CLS, INP de campo configurados.
- [ ] SEO técnico verificado (canonical, sitemap, JSON-LD, hreflang).
- [ ] Formulário com falha simulada e upload malicioso testados.
- [ ] Terceiros só após consentimento.
- [ ] Cabeçalhos de segurança e segredos revisados.
- [ ] Safari iOS e Firefox testados; impressão (se aplicável).


**Acréscimo de 2026-10-24 (doc 35, aplicação real num produto):**
- [ ] `x-vercel-id` (ou equivalente): borda e função na mesma região da API e do banco.
- [ ] Buscas de Server Component em paralelo (`Promise.all`), série só quando a sessão decide redirect.
- [ ] Otimização de bundle medida antes **e depois**; `page_client-reference-manifest.js` diz quem puxa cada chunk.
- [ ] Componente só de marcação sem `"use client"`; ícone estático sem biblioteca de cliente (SVG/sprite).
- [ ] Nome acessível único por destino (script de estrutura além do axe; exceção: link em `th scope="row"`).

## Estudos de caso
- **Sintetica** (doc 09): falharia em A (zoom travado, sem menu mobile), B (zoom, headings pulados, `aria-label` divergente), C (ticker/diagrama/landing sem reduced-motion), E (robots -> sitemap inexistente, sem canonical/JSON-LD), F (SMTP ausente -> `success:true`, uploads públicos), D (preloader 2 s + 0,8 s).
- **Web Star** (docs 06, 07): passaria bem em viewport livre, reduced-motion, print, Consent Mode, SEO; mas teria pontos em D (JS 597 KB gz, `scrollHeight` instável), B (labels EN, carrossel sem pausa por foco) e H/I [NÃO CONFIRMADOS].

## Fontes
Docs: 03, 06 §0/§1/§2/§4, 07 §1.1/§1.2/§2.5/§2.6/§3.2/§3.9/§4/§5, 08 §1/§2, 09, 10 §9/§12, 11 §1/§B/§C, 12 §4. Guias 01-28 desta pasta.

Corrigido em 2026-10-01: o teste de overflow horizontal usa `scrollWidth === clientWidth` (não `innerWidth`, por causa da barra de rolagem) e o item de cabeçalhos ganhou a ressalva sobre CSP/nonce e `npm audit` (04_recursos/starter_kit/TESTADO.md, 04_recursos/starter_kit/nextjs/TESTADO.md).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Contraste](../design/conceitos/07-contraste.md) — Design gráfico
- [Hierarquia](../design/conceitos/14-hierarquia.md) — Design gráfico
- [Processo de design e brief](../design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Acessibilidade: semântica, estrutura e nomes](../design/conceitos/39-semantica-e-nomes.md) — Qualidade e performance de front-end
- [Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)](../design/conceitos/42-seguranca-e-terceiros.md) — Qualidade e performance de front-end
- [Pesquisa e teste com usuários](../design/conceitos/63-pesquisa-e-teste-com-usuarios.md) — Processo (transversal)
- [Decisão registrada e medição (os pares do treino)](../design/conceitos/64-decisao-registrada-e-medicao.md) — Processo (transversal)
<!-- indice:fim -->
