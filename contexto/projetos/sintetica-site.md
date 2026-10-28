> **Atualização 2026-10-27:** este MD descreve a versão de 01/10. O site passou por **redesign v2 em 25/10 (56 commits)** e hoje tem 6 páginas (`/`, `/sistemas`, `/zombee`, `/seu-site-novo`, `/perguntas-frequentes`, `/drarosana`). O conteúdo completo e atual está em `../site/` (leitura integral feita em 2026-10-27). Cor de destaque do site: `#a855f7` (os MDs de marca citam `#B1AAE4`).

# Site Sintetica Solutions

> Site institucional/landing da Sintetica (domínio canônico `sinteticasolutions.com.br`), com páginas de produto (`/zombee`, `/sistemas`) e de captação (`/seu-site-novo`).

## Resumo
- Next.js 15 (App Router) + React 19 + TypeScript, **sem Tailwind e sem biblioteca de UI**: o design system inteiro cabe em `app/globals.css` (tokens em `:root` + classes + breakpoints).
- Migrado de um site PHP/HTML legado (plano em `CONVERSION_PLAN.md`, 18 tarefas, todas marcadas como feitas); a base foi construída por **Guilherme** (citado em `_execucao/ARQUITETURA_FRONTEND_ANALISE.md`), e novas páginas foram feitas por agentes em cima dela.
- Dark-mode only na prática (o `SINTETICA_SOLUTIONS-DS.md` fala em light/dark, mas é aspiracional — a fonte de verdade é o CSS).
- Narrativa de venda ("dobras"): Hero → Propósito/manifesto → O que resolvemos → Agente 24/7 SDR/Closer → Mídia e performance → Sistemas (CRM/Auditoria) → Contato com cartões dos diretores e links de WhatsApp.
- Posicionamento visível nos docs: "Anti-SaaS", "Anti-Coach", tecnologia + estratégia + inteligência de dados.

## Status
- Último commit: 2026-10-01 (34 commits), `main`. Repositório **`sinteticabr/site`** (conta/org GitHub `sinteticabr`, privado).
- FEITO: landing completa; SEO (Open Graph, Twitter cards, `robots.txt`, canonical, `fb:app_id` opcional); páginas `/zombee` e `/sistemas` (3 branches de execução documentadas em `_execucao/`); `/seu-site-novo` com upload e **envio de briefing por e-mail** (`app/api/briefing`, nodemailer/SMTP).
- Sem registro de pendências formais; dívidas técnicas listadas em `aprendizado_frontend/09_sintetica_aprofundado.md`.

## Negócio e pessoas
- Vitrine comercial da Sintetica Solutions; CTA principal: WhatsApp dos diretores e proposta/briefing.
- `/seu-site-novo` é um **funil de venda de sites** (cliente sobe material e manda briefing).
- Arquivos de marca: `SINTETICA-BRANCO.ai`, `SINTETICA-PRETO.ai` (+ SVGs em `public/`), apresentação `SINTETICA_SOLUTIONS.pdf`.

## Stack e infraestrutura
- Next 15, React 19, TS, `nodemailer` (única dependência de runtime além do Next/React). Deploy esperado na Vercel.
- Variáveis (só nomes): `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FB_APP_ID`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`.

## Estrutura do repositório
- `app/` (`page.tsx`, `layout.tsx`, `globals.css`, `zombee/`, `sistemas/`, `seu-site-novo/`, `api/briefing/`, `uploads/`), `components/{sections,ui}`, `hooks/useScrollAnimation.ts`, `public/`, `_execucao/` (planos e análise), documentos de marca na raiz.

## Como funciona
- Server Components por padrão; `"use client"` só em Preloader, cursor customizado e header interativo; animação por Intersection Observer.
- Nova página = copiar o padrão de `_execucao/BRANCH_*.md` (cada página tem seu CSS próprio).

## Conexões com outros projetos da Sintetica
- Divulga **Zombee** (agente SDR/closer) e **Sistemas** (CRM/Máquina de Vendas/auditoria) — as páginas devem refletir o estado real desses produtos.
- **aprendizado_frontend** nasceu da análise deste site (é o "site estudado B") e devolve receitas para ele.
- Usa os padrões de `AGENTS.md`/branches do **Standard Process**.

## Ativos reutilizáveis
- Design system CSS-only, hook de scroll, estrutura de seções, rota de briefing com anexos, kits em `aprendizado_frontend/starter_kit`.

## Riscos, dívidas e pendências
- Credenciais SMTP em produção: confirmar onde vivem (Vercel) e que rota `/api/briefing` tem rate limit/honeypot (o starter kit tem; o site pode não ter).
- Uploads (`app/uploads`) — verificar onde os arquivos são gravados em ambiente serverless.
- Conferir se o conteúdo comercial (preços, ofertas, clientes) está atualizado frente aos produtos reais.

## Onde ler mais
- `C:\dev\sintetica_site\CONVERSION_PLAN.md`, `SINTETICA_SOLUTIONS-DS.md`, `_execucao\ARQUITETURA_FRONTEND_ANALISE.md`, `app\globals.css`
