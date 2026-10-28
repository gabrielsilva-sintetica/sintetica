# Tecnologias compartilhadas

## Matriz projeto × tecnologia

| Tecnologia | Áurea | IOCUS | Veluna-Plat. | Zombee-Plat. | Máq. Vendas | Site | Veluna (monorepo) |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Next.js / React / TS | 15 / 19 | 16 (admin), site | sim | 16.3.4 | sim | 15 | — |
| Tailwind | — | ? | — | 4 | — | **não** (CSS à mão) | — |
| Supabase (Postgres/Auth) | sim | sim (PG 15) | sim | — (memória) | — | — | — |
| Vercel | sim | (não achado) | sim | sim | demo | sim | — |
| Rust | — | backend Axum + `nfc-agent` | — | — | — | — | — |
| Expo / React Native | — | app | — | — | — | — | — |
| Mercado Pago | sim (saque/cobrança) | — | — | — | — | — | — |
| Pagar.me | — | sim (antes Asaas) | — | — | — | — | — |
| Resend (e-mail) | sim | sim | — | — | — | (SMTP/nodemailer) | — |
| WhatsApp (Evolution / Periskope / UAZAPI) | Evolution (atendimento) | agente | — | Periskope/UAZAPI | simulado | links | Periskope/UAZAPI |
| Sim Studio | — | — | sim (`/chat`) | cadastro de fluxos | — | — | sim |
| Redis (Upstash) | opcional | — | — | — | — | — | — |
| Fly.io, OpenTelemetry/Grafana | — | sim | — | — | — | — | — |
| Python / Bash / Playwright | scripts `.cjs` | — | scripts `.mjs` | — | seed TS | — | ig-extract, Finder, VMs |
| Docker | — | só observabilidade | — | — | — | — | SearXNG, ArchiveBox, etc. |

## Padrões de engenharia que se repetem (candidatos a biblioteca/template interno)
- **Persistência plugável** com fallback em memória (Áurea: Postgres → Redis → memória; Zombee-Plataforma e Máquina de Vendas: JSON em memória até entrar banco).
- **Mutação só no servidor** + evento/auditoria em toda mudança (Áurea: `mutateState` + ledger com hash encadeado; Máquina de Vendas: `deal_events`; Zombee-Plataforma: ingestão com trava humana).
- **Envelope de erro com código registrado** e idempotência de ingestão (Máquina de Vendas → Zombee-Plataforma).
- **AGENTS.md como fonte, CLAUDE.md derivado** (Máquina de Vendas gera por script com hash anti-drift) vs **CLAUDE.md como fonte** (Áurea). Convém padronizar.
- **`docs/ENV_E_CHAVES.md`** (Veluna-Plataforma) — toda variável documentada com "o que quebra se mudar". Falta em Áurea/IOCUS/Site como padrão.
- **Painel admin com papéis/permissões + `audit_log`** (Áurea) — referência para o painel da Sintetica.
- **Diário e rituais**: `EXECUCAO_*.md`, `CRITICAL_DEBUGS`, `RISCOS_ASSUMIDOS` (Standard Process).
- **Seed determinístico congelado** (Máquina de Vendas) e **procedência por campo** (LGPD).
- **Design tokens**: roxo SINTETICA `#B1AAE4`, branco, cáqui (Máquina de Vendas `visual_id`); site com CSS-only dark.

## Infra e contas (só nomes; nenhum valor foi copiado)
- GitHub: `gabrielsilva-sintetica` (veluna, veluna-plataforma, zombee-plataforma, maquina_de_vendas, fork do iocus), `sinteticabr` (site), `gabrielsilva-aureacustodia` (Áurea), `iocusapp` (IOCUS oficial). **Cinco contas/orgs** para consolidar.
- Vercel: time "Sintetica Solutions" (a conta logada **não** tem o projeto do IOCUS).
- Supabase: um projeto por produto (Veluna-Plataforma, Áurea, IOCUS).
- IA: Claude Code (várias contas e sessões em nuvem), Grok (chats + agente + máquina Linux na nuvem), Gemini (deep research), Higgsfield (conector aguardando autorização), Colab (VMs de treino, uma por branch), VEO 3/InVideo/Canva (casos antigos).

## Observações
- **Stack "canônica" do Standard Process cita Rust**; na prática só o IOCUS usa Rust. Os demais são Next.js/TypeScript.
- Next.js: o `AGENTS.md` de vários repos avisa que é uma versão com breaking changes — ler `node_modules/next/dist/docs/` antes de codar.
