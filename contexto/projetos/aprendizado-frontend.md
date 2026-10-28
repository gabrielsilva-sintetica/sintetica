# Aprendizado de Front-End

> Base de conhecimento genérica (não é produto) sobre como construir landing pages rápidas, acessíveis e animadas, extraída de dois sites reais e ~35 repositórios; com dois kits de partida testados.

## Resumo
- Estudou o site da Sintetica ("site B") e o Web Star Studio ("site A") com leitura de código **e medição em navegador**, mais repositórios de design responsivo/CSS-first, front-end leve, a11y, segurança/SEO e templates de landing.
- Entrega: 15 documentos de análise (`01`–`15`), **33 guias por tópico** (`topicos/`, com índice no tópico 30 e receita de landing nova no 28), e **kits de partida neutros** (`starter_kit/vanilla`, `starter_kit/nextjs`).
- Cada afirmação é marcada como MEDIDO / LIDO / INFERIDO / NÃO CONFIRMADO.
- Inclui tópicos específicos de UX para plataformas de colecionáveis/trading (31) e simulador de taxas/inspeção (32) — insumo direto da **Áurea Custódia**.

## Status
- Material consolidado em 2026-10-01, com erratas aplicadas na mesma data. Sem git (pasta solta em `C:\dev\aprendizado_frontend`).
- Limites declarados: Safari/Firefox nunca testados; `prefers-reduced-motion` real e leitor de tela não testados; Lighthouse/Core Web Vitals não medidos; envio real do formulário (Resend) não testado.

## Negócio e pessoas
- Ativo interno de método para o time (humano ou agente) criar sites/landings de clientes e das marcas da Sintetica.

## Stack e infraestrutura
- Next 15.5 + React 19 + TS strict sem Tailwind (kit Next: SEO/JSON-LD/OG, API de contato com honeypot, rate limit e 503 sem provider, tema sem flash, Lenis e View Transitions opcionais); HTML/CSS/JS puro (kit vanilla); bibliotecas estudadas: Lenis, cobe, Motion, Open Props, Utopia, Playwright, axe etc.

## Estrutura
- `01`–`15_*.md` análises; `topicos/` (33 guias copiáveis); `starter_kit/`; `webstar_raw/` (código público de terceiros, só estudo); `repos_ref/` (clones rasos com licença própria).

## Como funciona
- Metodologia: stack → estrutura → tokens → animação → responsividade → performance → a11y/SEO → receita, sempre com evidência (arquivo:linha ou medição).
- Para aplicar em outra landing: apontar o agente para `topicos/30-mapa-de-evidencias-e-indice.md` e `topicos/28-receita-nova-landing-page.md`.

## Conexões com outros projetos da Sintetica
- Origem: **sintetica_site**. Consumidores: **AureaCustodiaMVP** (tópicos 31/32), **Veluna-Plataforma**, **IOCUS** (admin web), qualquer landing de cliente (**DOIZ**/Zombee).

## Ativos reutilizáveis
- Os dois starter kits, `base.css` fluido testado, checklists de performance/a11y/segurança, receitas de scroll/sticky/reveal.

## Riscos, dívidas e pendências
- Código de terceiros em `webstar_raw/` e `repos_ref/` não deve ser reutilizado literalmente nem commitado em repositório de cliente (licenças).
- Falta validar os kits em Safari/Firefox/iOS e medir Web Vitals em produção.

## Onde ler mais
- `C:\dev\aprendizado_frontend\README.md`, `topicos\30-mapa-de-evidencias-e-indice.md`, `topicos\28-receita-nova-landing-page.md`, `starter_kit\TESTADO.md`
