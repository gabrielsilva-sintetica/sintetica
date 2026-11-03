# contexto-do-projeto.md — IOCUS Park Indoor

```
Projeto:        iocus
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/iocus.md (foto de 2026-10-20), docs/memorias/2026-10-31--claude-code--iocus-admin-remodelagem.md, docs/diario/execucoes/IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md. O repositório do cliente não foi relido nesta sessão.
```

## 1. O que é o projeto
O sistema do parque: **backend Rust 1.97 + Axum 0.7** (monólito modular, Fly app `iocus-alpha`, `api.iocuspark.com.br`), **Supabase** (só auth; todo dado passa pela API), **Admin** Next.js 16 + Tailwind v4 + shadcn (Vercel, PWA e APK TWA para NFC no Android), **app** Expo SDK 57, **site** Next.js 16, **nfc-agent** em Rust para Windows (leitor USB ACS ACR122U). Pagamentos Pagar.me (antes Asaas); e-mail Resend. 784 commits e 97 migrations em 20/10.

## 2. O que resolve
Tira o parque do caderno e da planilha: um QR e uma pulseira NFC viram controle de entrada, tempo e cobrança; festas e restaurante entram no mesmo caixa; o financeiro mostra receita real.

## 3. Como fazemos
- Trabalho no repositório **do cliente** com branches por frente (B-numeradas) e PRs; fork nosso só para referência. Escrita com a conta `iocusapp`.
- Frota de chats do Claude Code na VPS (`~/build/iocus-admin/`) para trabalhos grandes de Admin, com bancada local (Supabase + backend com semente + Playwright) como prova de função; kit em `agentes/distilla/toolkits/remodelagem-pela-vps/`.
- Invariante I7: Supabase só autentica, a API é a fonte dos dados. Admin roda na Vercel (não no Fly; `admin/fly.toml` é legado).
- Deploy do backend: `flyctl deploy` a cada push na main (GitHub Actions).

## 4. Em que ponto está
- **Data da foto:** 2026-10-20 (backend) e 2026-10-31 (Admin).
- **Feito:** produção no Fly (release v438 em 20/10), receita real em Resultados/Financeiro/DRE, extensão de tempo cobrada, Pagar.me no Admin, e-mails (Resend), NFC com agente Windows e APK. **Admin remodelado e no ar** (PR iocusapp/iocus#239, merge `fbdb980`, 31/10; 50/50 rotas e 64/64 passos de fluxo na bancada; voltar com `git revert -m 1 fbdb980` ou Instant Rollback da Vercel). Planta e check-up publicados (PR #240); backend em `fix/backend-checkup`.
- **Em andamento:** B41–B44 (cor da pulseira por horário, voucher PDF, endereço de cobrança, comprovante de festa) mescladas em 19–20/10, produção não confirmada; validação do Pagar.me real (`payments_fee_sync` não leu taxas); avatar/totem Mira (B27 pausada).
- **Próximo ato:** o resultado do check-up do Gabriel e dos ajustes da remodelagem; depois conferir B42–B44 em produção.
- **Bloqueios:** wallet (B7) aguarda contrato do Anderson; sem homologação: Pix/cartão reais, NFC offline, protocolo de saída de crianças, textos legais; pulseira ainda em "modo teste" (aceita qualquer cartão; travar em MIFARE Classic 1K).

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-10-27 | IOCUS é o único cliente com fluxo formal | Gabriel | esclarecimento | `contexto/06_respostas_do_gabriel_2026-10-27.md` |
| 2026-10-31 | Remodelagem do Admin com brandbook do cliente, nenhuma função pode parar, MD de cada mudança para voltar versão | Gabriel | pedido da sessão | `admin/docs/remodelagem/README.md` (no repositório do cliente) |
| 2026-10-31 | Resultado do check-up vai para o Spider e a Distilla | Gabriel | método salvo | `agentes/distilla/memorias/APLICACOES.md` |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| Visão e stack completas | `contexto/projetos/iocus.md` | Worker de leitura |
| Remodelagem: registro, reversão por área | `admin/docs/remodelagem/REGISTRO_DE_MUDANCAS.md` (repo `iocusapp/iocus`) | Cursor (`indice`) |
| MD de execução da remodelagem | `docs/diario/execucoes/IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md` | Gerente |
| Especificação por módulo do backend | `backend/src/modules/*/SPEC.md` (repo do cliente) | Cursor |
| Bancada e builds na VPS | `~/build/iocus-admin/` (VPS) | frota |

## 7. Armadilhas
- O README do repositório tem módulos "Planned" que já existem; o `MVP1_EXECUTION_CHECKLIST` ("NOT READY") é antigo.
- O Vercel do IOCUS é de outro time (`iocus`, projeto `iocus-admin-alpha`), não o da Sintetica.
- Conta Git errada dá erro de push: IOCUS = `iocusapp`, Sintetica = `gabrielsilva-sintetica`.

## 8. A confirmar
- [ ] Produção inclui B42–B44? — conferir no Fly/Vercel.
- [ ] Resultado do check-up do Gabriel — Gabriel.
