# contexto-do-projeto.md — Áurea Custódia (Real Olímpico)

```
Projeto:        aurea-custodia
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/aurea-custodia.md (foto de 2026-10-20), contexto/04_riscos_e_pendencias.md, contexto/site/03_cases_e_clientes.md, docs/memorias/2026-10-28--claude-code--drive-clientes.md. Nada foi relido no repositório da Áurea nesta sessão: o estado abaixo é o da foto de 20/10 e pode ter andado.
```

## 1. O que é o projeto
A plataforma **Real Olímpico / AureaCustodiaMVP**: Next.js 15 + React 19 + TypeScript strict, Supabase (schema `aurea.*`, ledger append-only com hash encadeado), Vercel (gru1), Mercado Pago (Checkout Pro, Pix, cartão recorrente, webhook com HMAC), Correios, Resend, WhatsApp pela Evolution API (ainda não ligado em produção) e uma estação de análise em Electron para a bancada. 274 commits em 20/10; primeiro em 2026-08-15.

## 2. O que resolve
Dá a colecionadores um cofre com recibo digital para moedas olímpicas físicas e um mercado onde negociá-las sem se conhecerem, com custódia paga, taxas explícitas e trilha de auditoria. Para o dono, entrega DRE e relatórios sem planilha.

## 3. Como fazemos
- Frentes paralelas de agentes de código (login/landing/termos, banco/pagamentos, admin/logística, estação de análise), depois ciclos curtos de correção de produção. Server Actions como único caminho de mutação; `src/domain/` mantido puro (superfície protegida: `constants.ts`, `fees.ts`, `market.ts`, `types.ts`).
- Dinheiro sempre em centavos inteiros; RLS em tudo; CI no GitHub Actions (lint, typecheck, test, build).
- Contas e variáveis só por nome (lista em `contexto/projetos/aurea-custodia.md`); valores no cofre do painel (`painel.acessos`).
- Marketing: peças geradas pelo método do Prompt-Lens (Veluna) com a frota de geradores; ver `contexto/projetos/veluna/`.

## 4. Em que ponto está
- **Data da foto:** 2026-10-20 (levantamento) com complemento de 2026-10-27/28 (decisões e Drive).
- **Feito:** marketplace multi-ativo, custódia mensal (R$ 2,00 por moeda), faturas por lote, admin com RBAC, NFS-e automática (2026-10-23), saque aprovado só pela equipe, Payouts do Mercado Pago construído e **desligado** (`MP_PAYOUTS_ATIVO`), domínio oficial no ar.
- **Em andamento / decisão:** ligar o saque automático por Pix (precisa do par de chaves e do prazo/tarifa do Mercado Pago, "para decidir com o sócio"); anúncios e cadastro de usuários externos começando; repositório a fechar (privado).
- **Próximo ato:** o Gabriel decidir o saque automático e o escopo da campanha; conferir no repositório o que mudou desde 20/10 antes de qualquer trabalho de código.
- **Bloqueios:** credenciais de produção do Mercado Pago (B-7), `CRON_SECRET` e `AUREA_RELATORIOS_TOKEN` na Vercel, regime tributário, política de retenção de vídeo/foto (LGPD), seguro e backup testado.

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-09-11 | Assumir o risco de guardar dinheiro de terceiros (RA-01) | Gabriel | MVP com sócios virou operação | `contexto/projetos/aurea-custodia.md` |
| 2026-10-12 | Moeda só se negocia com custódia paga | Gabriel | evitar inadimplência | idem |
| 2026-10-14 | Saque só aprovado pela equipe; Payouts desligado | Gabriel | furo de segurança fechado | idem |
| 2026-10-27 | Repositório vira privado nesta semana | Gabriel | anúncios e cadastro externo | `contexto/06_respostas_do_gabriel_2026-10-27.md` |
| 2026-10 | Não codificar imposto até o contador definir | Gabriel | contradição Lucro Presumido × Simples | `contexto/04_riscos_e_pendencias.md` |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| Visão completa da plataforma, taxas, stack, estrutura do repositório | `contexto/projetos/aurea-custodia.md` | Worker de leitura (`indice`) |
| Risco, contradições e pendências | `contexto/04_riscos_e_pendencias.md` | Gerente |
| Frente de front (UX de colecionáveis, simulador) | `agentes/distilla/topicos/31-padroes-ux-plataformas-colecionaveis-e-trading.md` e `32-simulador-taxas-e-inspecao-numismatica.md` | Distilla |
| Peças de marketing (Test-Run 3) | Drive, pasta 04 Mídia da Áurea | Workers de imagem |

## 7. Armadilhas
- A conta ativa do `gh` e o Vercel padrão da máquina podem ser os da Áurea: para a Sintetica, usar a conta `gabrielsilva-sintetica` (`gh auth switch`).
- Valores de nota nas telas do site da Sintetica são ilustrativos; os da plataforma estão no repositório.
- O repositório é de outra conta: escrita só com ordem do Gabriel (processo/00: nenhum repositório de cliente é tocado sem ele).

## 8. A confirmar
- [ ] O que mudou no repositório desde 2026-10-20 (commits, migrations 042+) — ler pelo Cursor (`indice`).
- [ ] Se o saque pendente do cliente citado em 14/10 foi pago — Gabriel.
- [ ] Estado atual de anúncios e cadastros — Gabriel.
