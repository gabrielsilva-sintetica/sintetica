# contexto-do-projeto.md — K2CON

```
Projeto:        k2con
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/k2con.md, a2a/02_referencia_stack_k2con_para_o_painel.md, docs/memorias/2026-10-29--claude-code--distilla-fusao-pendente.md e docs/integracoes/distilla.md (coleção memorias-distilla), contexto/04_riscos_e_pendencias.md. O repositório não foi relido nesta sessão (foto de 24–27/10).
```

## 1. O que é o projeto
O monorepo `gabrielsilva-sintetica/k2con` (39 commits, último de 2026-10-24): **Rust (axum) + Next.js 16**, com Supabase, Fly (API em `gru`) e Vercel provisionados para a Sintetica. Entregue: **Portal de Parceiros "AutoCollection Clube"** (`apps/parceiros` + `services/parceiros-api`).

## 2. O que resolve
Dá aos parceiros comerciais da K2CON um lugar para ver vendas, comissões e indicações, pegar criativos e landing pages exclusivas, e dá à K2CON papéis e auditoria separando equipe interna de parceiros externos. As quatro frentes do escopo (parcerias, social selling, LPs e automações, marketing, mais o administrativo-financeiro) estão em `contexto-da-empresa.md` §2.

## 3. Como fazemos
- Padrão de stack Sintetica: Next.js + TypeScript no front, Rust (axum) onde há regra de dinheiro, Supabase, Vercel, Fly, Drive para mídia pesada.
- O "Sistema de Parcerias" reaproveita padrões do admin da Áurea (papéis, permissões, `audit_log`, ledger com hash encadeado). Landing pages seguem os kits do aprendizado-frontend / Distilla. Criativos: Prompt-Lens e a frota de geradores.
- Os 76 documentos de execução do Portal de Parceiros e do site da Sintetica estão na coleção `memorias-distilla` do painel (texto inteiro).
- Contas e variáveis só por nome; valores no cofre `painel.acessos`.

## 4. Em que ponto está
- **Data da foto:** 2026-10-27 (levantamento) e 2026-10-29 (memórias da Distilla).
- **Feito:** Portal de Parceiros em código, com Supabase/Fly/Vercel provisionados.
- **Em andamento:** nenhuma frente além do portal confirmada. **A confirmar** com o Gabriel qual é a próxima (social selling e benchmarking eram as prioridades 1 e 2).
- **Próximo ato:** o Gabriel escolher a frente seguinte; antes, ler o repositório por `indice` para a foto atual.
- **Bloqueios:** acessos de terceiros (RD, Piperun, WordPress, administradoras); regra de cancelamento de cota sem definição.

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-10-27 | Tirar o Fly da K2CON da conta Fly da Sintetica sem derrubar o portal; no futuro, contas próprias pagas pelo cliente | Gabriel | o Fly era desnecessário nesta fase (demonstração simples) | `contexto/projetos/k2con.md` §Decisão. A revisão corre no chat do projeto K2CON |
| 2026-10-27 | K2CON é cliente ativo do Gabriel (não só representação) | Gabriel | correção do documento mestre de junho | `contexto/06_respostas_do_gabriel_2026-10-27.md` |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| Escopo por frente, riscos | `contexto/projetos/k2con.md` | Worker de leitura |
| Stack e infra | `a2a/02_referencia_stack_k2con_para_o_painel.md` | Gerente |
| Documentos de processo do cliente | Google Docs "Processos K2CON" (link em `contexto-da-empresa.md` §5) | Worker (`texto`) |
| Padrões de LP | `agentes/distilla/topicos/28-receita-nova-landing-page.md` | Distilla |

## 7. Armadilhas
- Planilhas e documentos de contratos de adesão e propostas do cliente estão no Drive (`inventario-propostas-e-contratos.md`): são do produto do cliente, não propostas da Sintetica.
- A pasta local estava vazia em 2026-10-20; o código chegou a partir de 2026-10-23.

## 8. A confirmar
- [ ] Estado atual do repositório e do Fly depois da decisão de infra — Cursor (`indice`).
- [ ] Qual a próxima frente — Gabriel.
