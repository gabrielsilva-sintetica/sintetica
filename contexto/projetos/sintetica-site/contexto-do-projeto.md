# contexto-do-projeto.md — Site da Sintetica

```
Projeto:        sintetica-site
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/sintetica-site.md (versão de 01/10, com atualização de 27/10), contexto/site/06_conceito_do_site_e_tecnologia.md, docs/integracoes/distilla.md. O repositório do site não foi relido nesta sessão.
```

## 1. O que é o projeto
O site institucional `sinteticasolutions.com.br`: **Next.js 15 (App Router) + React 19 + TypeScript**, sem Tailwind nem biblioteca de UI (o design system inteiro cabe em `app/globals.css`), `nodemailer` como única dependência de runtime além do Next/React. Seis páginas: `/`, `/sistemas`, `/zombee`, `/seu-site-novo`, `/perguntas-frequentes`, `/drarosana`. Redesign v2 em 25/10/2026 (56 commits). Repositório `sinteticabr/site`.

## 2. O que resolve
Apresenta a Sintetica, qualifica o lead e o leva ao WhatsApp dos diretores; `/seu-site-novo` vende sites por briefing e upload.

## 3. Como fazemos
- Server Components por padrão; `"use client"` só em Preloader, cursor customizado e header interativo; animação por Intersection Observer.
- Página nova = copiar o padrão de `_execucao/BRANCH_*.md` (cada página tem seu CSS). Base construída pelo Guilherme; novas páginas feitas por agentes em cima dela; a **Distilla** é o especialista de front-end (76 documentos de execução do site e do portal da K2CON na coleção `memorias-distilla`).
- Deploy esperado na Vercel. Variáveis (só nomes): `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FB_APP_ID`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.
- O site é conferido contra o estado real dos produtos (Zombee, Sistemas): as páginas não prometem o que o repositório não comprova.

## 4. Em que ponto está
- **Data da foto:** 2026-10-27.
- **Feito:** redesign v2 no ar (6 páginas), SEO básico, briefing por e-mail, páginas de produto.
- **Em andamento / próximo ato:** **a confirmar** com o Gabriel.
- **Bloqueios e dívidas:** briefing vai para endereços fixos no código e, sem SMTP, perde o lead e mostra sucesso; sem política de privacidade; `/drarosana` com texto de saúde (risco de publicidade médica); promessas sem lastro (funções do agente Closer/Pós-venda/Tarefas/Auditoria, "implementar em até 15 dias", "Core Web Vitals 100/100", "3 a 5 dias, 100% garantido") — lista em `contexto/MESTRE_CONTEXTO_SINTETICA.md` §9.

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-10-25 | Redesign v2 | Gabriel/Guilherme | nova narrativa e páginas | `contexto/site/00_INDICE_SITE.md` |
| 2026-10-27 | Ler o site inteiro e guardar em MDs | Gabriel | primeira leitura foi rasa | `contexto/06_respostas_do_gabriel_2026-10-27.md` |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| Conteúdo integral por página | `contexto/site/01_conteudo_por_pagina.md` (30 KB) | Worker (`indice`) |
| Serviços e ofertas | `contexto/site/02_servicos_e_ofertas.md` | Worker (`texto`) |
| Cases e clientes, com o que os repositórios comprovam | `contexto/site/03_cases_e_clientes.md` | Gerente |
| Conceito, tecnologia e lacunas | `contexto/site/06_conceito_do_site_e_tecnologia.md` | Gerente |
| Receita de landing nova | `agentes/distilla/topicos/28-receita-nova-landing-page.md` | Distilla |

## 7. Armadilhas
- A cor de destaque do site é `#a855f7`; os MDs de marca citam `#B1AAE4`.
- Uploads (`app/uploads`) em ambiente serverless: onde os arquivos são gravados está por verificar.

## 8. A confirmar
- [ ] Onde vivem as credenciais SMTP em produção e se `/api/briefing` tem rate limit e honeypot — Guilherme/Gabriel.
- [ ] O que mudou no site desde 2026-10-27 — Cursor (`indice`).
