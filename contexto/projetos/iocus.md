# IOCUS (IOCUS Park Indoor)

> Plataforma de gestão e experiência do cliente de um parque indoor (Buritis): ingressos, check-in com pulseira NFC, festas, restaurante, financeiro, notificações. Backend Rust + Admin Next.js + App Expo, em produção.

## ATUALIZAÇÃO 2026-11-09 — leia isto primeiro (vale mais que o levantamento de 20/10 abaixo)
- **Porta de entrada do projeto:** `C:\dev\IOCUS_Park\iocus\docs\diario\RETOMADA.md` (estado vivo, em aberto, fechamento). **Mapa completo:** `…\docs\INDICE_DETALHADO.md`. **Memórias dos agentes (R11):** `…\docs\memorias\README.md`.
- **Estado:** main @ `48ff185f`, 117 migrations, 29 módulos de backend. Produção confirmada por escrito: Fly `iocus-alpha` **v540** (07/11). Depois entraram na main, sem confirmação de produção: IOCUS Admin Agent (A1/A2/A3), Exportações, aba Totem, cor da pulseira pela saída, galeria de fotos, câmera no check-in de festa.
- **Rodada N (07–08/11):** trilha de atividade, assistente IOCUS no app (Haiku 5.5), e-mails e lembretes, guia visual, polimento — tudo em produção. **Admin Agent (08/11):** agente no Admin + alertas da gestão; falta aplicar migrations `20261108120000/…125000/…130000`, gravar `ADMIN_AGENT_ANTHROPIC_API_KEY` no Fly e fazer deploy.
- **Chaves temporárias ligadas (Gabriel, 08/11):** rate limit desligado e janela de horário da pulseira desligada, para o teste no Wi-Fi do parque. Reverter quando ele mandar.
- **CI parado** (cobrança do GitHub Actions recusada); deploy do backend é manual com `flyctl`.
- Regras do Gabriel neste projeto: subchats (nunca subagentes), direto para produção, Rust/testes uma vez no fim, merge/push/deploy só pelo chat de controle, commits como `IocusApp`.

_Levantamento de 2026-10-20 (abaixo), somente leitura. Fontes: docs do repositório, `git log` e `gh repo view`. Nada foi executado._

## Resumo
- **O que é:** sistema completo para um parque de diversão indoor ("IOCUS Park Indoor — Buritis", site `iocuspark.com.br`). Atende o cliente (app/webapp), a equipe do parque (Admin/PDV) e a operação (API única com regras de preço, lotação de 350 visitantes simultâneos e tempo de permanência).
- **Funções principais:** venda de ingressos/passes (PDV e app), QR de acesso, **pulseira NFC** (gravação e leitura no check-in), controle de tempo (alerta de 15 min, extensão de tempo cobrada), festas de aniversário (reserva, pagamento, comprovante), restaurante, caixa (sangria, suprimento, troco), financeiro/DRE, central de notificações (e-mail, push, inbox), atendimento, leads, site institucional, totem com avatar.
- **Origem:** o repo se descreve como "template/esqueleto" derivado de projeto anterior; primeiro commit em 2026-07-28. Hoje é produto em produção, muito além do esqueleto (o README ainda tem trechos desatualizados, como módulos "Planned" que já existem).
- **Repositório:** `github.com/iocusapp/iocus` (privado, NÃO é fork; 784 commits; último 2026-10-20). `gabrielsilva-sintetica/iocus` é um fork privado dele. No clone local o remote `fork` aponta para um placeholder (`SEU-USUARIO`), nunca configurado de verdade.
- **Pastas irmãs em `C:\dev\IOCUS_Park`:** `iocus-b8` e `docs_externo` estão **vazias**; `iocus-b18` contém só `admin/node_modules` (resíduo de worktree removido). Não há nada para ler nelas. Eram worktrees por branch de trabalho (ver glossário); `git worktree list` hoje mostra só a pasta principal e `.worktrees/` está vazia.

## Status
**FEITO (em produção)**
- Backend no Fly.io, app `iocus-alpha` (região gru, 1 máquina), `https://api.iocuspark.com.br`. Em 2026-10-20: migrations B38 e B40 aplicadas em produção e deploy **release v438** do Fly (v438 = número da release do Fly, não versão semântica).
- 97 migrations Supabase; ~54 branches remotas; testes de 19/10: ~869 unitários no backend, ~458 no Admin.
- Entregas recentes (B36–B40): receita real em Resultados/Financeiro/DRE; Atendimento com dados reais; extensão de tempo cobrada (preço editável, Pix/dinheiro/maquininha); agente de WhatsApp vende extensão só por Pix; Pagar.me no Admin e no Financeiro (cobrança de festa, estorno, chargeback, taxa/líquido).
- Notificações por e-mail ligadas em produção (Resend, domínio verificado); central de notificações (B34/B35).
- NFC: agente Windows (leitor USB ACS ACR122U) com instalador Inno Setup; Admin como PWA/APK (TWA) para NFC no Android (Poco X7 Pro homologado).
- Site institucional no ar (home, experiências, gastronomia, reservas).

**EM ANDAMENTO / mergeado recentemente, produção não confirmada**
- B41–B44 (cor da pulseira por horário de entrada, cor no voucher PDF, endereço de cobrança no cartão, comprovante de festa em PDF) mergeadas em 19–20/10 (PRs #205–#208). Só a migration de cores da pulseira aparece já no remoto; os docs não dizem se o deploy v438 inclui B42–B44.
- Validação do Pagar.me real: o job `payments_fee_sync` achou 7 cobranças e não leu nenhuma taxa (Financeiro mostra "—").
- Avatar/totem (Mira): documentado, B27 pausada.

**PLANO / bloqueado**
- `MVP1_EXECUTION_CHECKLIST` (auditado 2026-08-11) dizia "NOT READY FOR PARK OPERATIONS"; está antigo, vários itens já avançaram. Seguem sem homologação: Pix/cartão reais, NFC offline, protocolo de saída de crianças, carteira (wallet, B7, aguarda contrato do Anderson), textos legais (CD-10).
- Travar a pulseira só em MIFARE Classic 1K (hoje o agente está em "modo teste" e aceita qualquer cartão; roteiro em `docs/nfc/NFC_TRAVAR_MIFARE_CLASSIC.md`).

## Negócio e pessoas
- **Usuários finais:** visitantes do parque (responsáveis, crianças, dependentes). **Operadores:** caixa/PDV, check-in, atendimento, restaurante, gestão (Admin com RBAC). **Agente WhatsApp** (fluxo externo, "Sim Studio") consome a API com o papel `agent`.
- **Pessoas (git e docs):** Gabriel Silva (Admin, coordenação, executa deploys/migrations de produção, responsável pelo módulo NFC), Anderson Carvalho (backend/pagamentos, wallet), Guilherme/Gui Oliveira (app Expo), mais colaboradores menores (fnjorge, psymatrix, aluisioordones1). A maioria dos commits recentes vem das contas `iocusapp`/`IocusApp` com co-autoria de Claude (trabalho assistido por IA "a pedido do Gabriel").
- **Relação com a Sintetica: NÃO ESTÁ CLARO nos docs.** Indícios: o Gabriel (dono da Sintetica) lidera e opera o IOCUS; contas de teste usam e-mail do domínio da Sintetica; a CLI da Vercel da máquina está logada na conta `sintetica-solutions`, que **não** tem o projeto do IOCUS (o IOCUS fica em outra conta/time Vercel); o repo oficial pertence a uma conta separada (`iocusapp`). Pode ser produto próprio, cliente ou sociedade. Nenhum doc fala de contrato, dono do parque ou participação. Perguntar ao Gabriel.

## Stack e infraestrutura
- **Backend:** Rust 1.97 + Axum 0.7, monólito modular (módulos: web, auth, tickets, workers, notifications, payments, checkins, wristbands, visits, parties, restaurants, cash, finance, customers, support, leads, identity, audit, team, settings, profiles, credentials, bookings). sqlx, Moka (rate limit em memória), fila de jobs no Postgres (`FOR UPDATE SKIP LOCKED`) + advisory locks. Escala **vertical**, 1 máquina.
- **Banco/Auth:** Supabase (Postgres 15 + Auth, projeto `iocus-alpha`). Supabase é só auth; todo dado passa pela API (invariante I7). JWT HS256 + JWKS.
- **Admin:** Next.js 16 + Tailwind v4 + shadcn, UI pt-BR, PWA. **admin-apk:** TWA Android (Gradle, build por GitHub Actions) para Web NFC.
- **App cliente:** Expo SDK 57 / React Native 0.86, expo-router, NativeWind; webapp na Vercel. **Site:** Next.js 16 em `iocuspark.com.br`.
- **nfc-agent:** executável Rust para Windows (PC/SC, WebSocket em 127.0.0.1) que liga o Admin ao leitor USB.
- **Pagamentos:** Pagar.me (atual, Pix/cartão) e Asaas (anterior, ver `docs/integrations/ASAAS.md`); provedor simulado em dev. **E-mail:** Resend. **Push:** Expo. **WhatsApp:** webhook.
- **Observabilidade:** OpenTelemetry com Loki/Tempo/Prometheus/Grafana (local via Docker compose, perfil `observability`; Grafana Cloud em produção).
- **Docker:** `docker-compose.yml` só sobe a stack de observabilidade; o Postgres local vem do Supabase CLI (usa Docker). `backend/Dockerfile` para o deploy no Fly. Scripts `dev-start.bat`, `dev-lite.*`, `dev-full.*`.
- **CI/CD (GitHub Actions):** backend (fmt, clippy `-D warnings`, testes em postgres:15), `backend-deploy` (flyctl deploy a cada push na main), admin, app, site, nfc-agent, build-admin-apk, ai-rules.
- **Portas locais:** API 8090, Admin 3001, site 3002, Supabase 54341–54344, Grafana 3010.

## Estrutura do repositório
- Raiz: `C:\dev\IOCUS_Park\iocus` com `backend/` (Rust, `src/modules/*` com `SPEC.md` por módulo, `fly.toml`), `admin/`, `app/`, `site/`, `admin-apk/`, `nfc-agent/`, `supabase/` (config, 97 migrations, seeds), `observability/`, `scripts/` (gerar tipos da API, consultar logs), `docs/`.
- `docs/`: arquitetura numerada (1–5), `AI-INDEX.md` (índice mestre), `cross-cutting/`, `ambiente/` (variáveis e registro de edições críticas), `nfc/`, `integrations/`, `politicas/` (LGPD, termos, cancelamento de festas), `plans/`, `diario/` (memória do projeto: `BRANCHES/B*.md`, `FAIXAS/`, `VERSION_COMPARISON_DAILY.md`, `CRITICAL_DEBUGS.md`).
- Regras de IA: `AGENTS.md` na raiz e por área é a fonte da verdade; `CLAUDE.md` e `.cursor/rules` são espelhos gerados (`node .cursor/scripts/sync-ai-rules.js`).
- Contrato normativo das pulseiras: `NFC_CONTRACT.md`.

## Como funciona (glossário)
- **Bnn (B38, B40, B44...):** número sequencial de "rodada/branch de execução", com briefing em `docs/diario/BRANCHES/Bnn-*.md`. Cada uma costuma ter branch `feat/bnn-descricao`, um worktree próprio `iocus-bnn` (uma pasta por agente, para não misturar branches) e merge por PR na `main`. Daí as pastas `iocus-b8` e `iocus-b18`.
- **vNNN:** release do Fly.io (`flyctl releases`); v438 = deploy de 2026-10-20.
- **Faixas A/B/C:** divisão de trabalho por área (A admin, B backend, C agente NFC), de setembro.
- **CD-nn:** item de "Critical Debugs". **Fnn:** achado numerado nas entradas do `VERSION_COMPARISON_DAILY` (append-only; entrada 017 = B40).
- **Pulseira NFC (wristband):** identificada pelo UID de fábrica; grava-se a UUID (`1:<uuid>`); QR de identidade `2:g:`/`2:d:` para responsável/dependente. Padrão MIFARE Classic 1K (lote Fudan FM11RF08); NTAG213 no Android.
- **PDV:** ponto de venda no Admin. **Caixa:** sessão por operador. **Extensão:** compra de tempo extra da visita. **Agente:** papel de máquina do fluxo WhatsApp. **Totem/Mira:** quiosque de avatar.
- **Invariantes (AGENTS.md §1):** nunca logar PII; dinheiro em centavos inteiros; UTC; envelope de erro padrão; segredos nunca no código; Supabase só para auth; tarefa só termina com fmt/clippy/testes (backend) ou typecheck/test (front) passando.

## Conexões com outros projetos da Sintetica
- Nenhuma dependência de código com outros repos da Sintetica encontrada nos docs. Únicas ligações: o domínio de e-mail da Sintetica nas contas de teste e a conta Vercel `sintetica-solutions` da máquina, que não hospeda o IOCUS.
- O agente de WhatsApp (Sim Studio) consome as rotas de extensão; o repo desse fluxo não foi identificado. Verificar se existe em `C:\dev`.

## Ativos reutilizáveis
- Padrão de módulo Rust (`tickets` como exemplo canônico: SPEC, handlers, service, repository), envelope de erro, registro de métricas e stack OTel/Grafana.
- Sistema de regras de IA (`AGENTS.md` + espelhos gerados + CI `ai-rules`) e o ritual de sessão/diário (`docs/diario/`): bom modelo para outros repos.
- Integrações prontas: Pagar.me/Asaas (Pix, webhook, estorno), Resend, push Expo, webhook de WhatsApp; módulo de caixa; central de notificações com PDF de voucher.
- `nfc-agent` (PC/SC + WebSocket), TWA Android para Web NFC e scripts de dev para Windows (`dev-start.bat`, `dev-lite`).

## Riscos, dívidas e pendências
1. **Produção:** conferir o Pagar.me real (taxa não lida pelo job `payments_fee_sync`) e confirmar se `PARTIES_ONLINE_SALES_ENABLED` está ligado (a política de cancelamento de festas vale com ele ligado e espera revisão jurídica).
2. **Jurídico (CD-10):** textos legais com campos por preencher e termo de responsabilidade curto (LGPD, crianças).
3. **"alpha" é a produção:** não existe app de staging (`fly.toml.prod` é aspiracional); deploy automático na main sem aprovação.
4. **Rota antiga de extensão (F7) e mock antigo de festa (F17/F18):** ainda existem; o mock conta como receita "simulado". Falta migrar o fluxo do agente WhatsApp e fechar.
5. **NFC em modo teste (B25):** aceita qualquer cartão; falta travar em MIFARE Classic 1K. Wallet e protocolo de saída de crianças sem homologação; MVP1 checklist desatualizado.
6. Testes quebrados conhecidos: `cash_integration` (CD-11) e suítes de componente do app (CD-08). README e docs 1–3 desatualizados.
7. **Relação comercial/propriedade com a Sintetica indefinida nos docs.** Remote `fork` local aponta para placeholder. `supabase db push` e deploy de produção só o Gabriel executa (o modo automático bloqueia).
8. Não confirmado se B42–B44 estão em produção (v438 foi publicado antes do merge da B44).

## Onde ler mais
- C:\dev\IOCUS_Park\iocus\docs\AI-INDEX.md (índice mestre e status por módulo)
- C:\dev\IOCUS_Park\iocus\AGENTS.md (invariantes e regras)
- C:\dev\IOCUS_Park\iocus\README.md e C:\dev\IOCUS_Park\iocus\INSTALACAO.md (subir o ambiente local)
- C:\dev\IOCUS_Park\iocus\NFC_CONTRACT.md e C:\dev\IOCUS_Park\iocus\docs\nfc\
- C:\dev\IOCUS_Park\iocus\docs\ambiente\AMBIENTE_E_VARIAVEIS.md e REGISTRO_DE_EDICOES_CRITICAS.md (produção e pendências do Gabriel)
- C:\dev\IOCUS_Park\iocus\docs\diario\BRANCHES\README.md (numeração Bnn) e C:\dev\IOCUS_Park\iocus\docs\diario\VERSION_COMPARISON_DAILY.md (histórico)
- C:\dev\IOCUS_Park\iocus\docs\diario\AMBIENTE_E_PASTAS.md (worktrees por faixa/branch)
- C:\dev\IOCUS_Park\iocus\docs\MVP1_EXECUTION_CHECKLIST.md, C:\dev\IOCUS_Park\iocus\docs\integrations\, C:\dev\IOCUS_Park\iocus\admin-apk\README.md, C:\dev\IOCUS_Park\iocus\nfc-agent\README.md
- Pastas irmãs vazias/resíduo: C:\dev\IOCUS_Park\iocus-b18, C:\dev\IOCUS_Park\iocus-b8, C:\dev\IOCUS_Park\docs_externo
