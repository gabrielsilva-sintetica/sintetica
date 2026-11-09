# contexto-do-projeto.md — Franco Leilões (estudo + laboratório)

```
Projeto:        franco-leiloes   (painel.projects.slug; kind = client)
Atualizado em:  2026-11-09 (noite)
Atualizado por: coordenador do estudo (Claude), cadastro no painel A2A
Fontes:         docs/CONTINUIDADE_GERAL.md, docs/_processo/00_INDICE.md, docs/diario/ (Version Comparison 001–004, Critical Debugs, Riscos assumidos, 2026-11-09 e 2026-11-10),
                docs/memorias/, CONTINUIDADE.md das pastas 01–06, C:\dev\leilao_lab\docs\ (LAB_LOG, RASTREABILIDADE, COBERTURA, ENV_E_CHAVES, ambiente/MUDANCAS_INFRA), git dos dois repositórios.
```

## 1. O que é o projeto
Estudo profundo, **passivo**, do sistema da **Franco Leilões** (plataforma white-label da Degrau) + **laboratório** que recria a plataforma como teste, para fundamentar um **ecossistema** em torno da leiloeira. Dois repositórios Git **privados** na conta `gabrielsilva-sintetica`:
- **Estudo** `franco-leiloes-estudo` (local `C:\dev\franco_leiloes`): `docs/01…06`, `_material_bruto/`, `prototipo_distilla/`, processo, diário, memórias.
- **Laboratório** `leilao-lab` (local `C:\dev\leilao_lab`): Next.js 16 + TypeScript, domínio puro testado, Postgres/Supabase, Vercel protegida, marca neutra.

## 2. O que resolve
Dá ao Gabriel (Sintetica) um mapa fundamentado de **como a plataforma funciona** (funcional, jurídico/fiscal, técnico), **onde estão as alavancas de receita** (recursos desligados, 2ª praça, lance único, financiamento) e **um protótipo rodando** que prova as regras de lance (soft close, desempate, proposta de venda) sem tocar no sistema da Franco.

## 3. Como fazemos (método)
- **Quatro sessões de IA em paralelo, uma por pasta de tópico** (cada uma escreve só na sua): T1 Funcional (`01_funcional`), T2 Mercado e Jurídico (`02_mercado_juridico`), T3 Engenharia Reversa (`03_engenharia_reversa`), T4 Benchmark + Laboratório (`04_benchmark_concorrentes` + `leilao_lab`). O **coordenador** (este chat) mantém o índice, o plano (`06`), o Distilla (`05`), o processo, o diário e **faz commit/push do estudo**.
- **Regras invioláveis** (texto do Gabriel, 09/11/2026; `docs/_processo/01_REGRAS_DE_EXECUCAO.md`): nunca dar lance, pedir habilitação, aceitar termos, enviar proposta, agendar visita, mandar mensagem ou alterar cadastro em nome do usuário sem pedido explícito no chat; engenharia reversa **só passiva** (sem intrusão, fuzzing, carga ou burla de bot-detection); não reproduzir dados pessoais de usuário/licitantes; só o Tópico 1 usa o navegador embutido logado; cada sessão escreve só na sua pasta; recurso com custo só depois de perguntar; no máximo 3 subagentes em paralelo por sessão com progresso em disco.
- **Processo da Sintetica** (Standard Process v2, camada Sintetica) adaptado em `docs/_processo/` (00–13 + templates) e **cópia fiel da fonte** em `docs/_processo/referencia_sintetica/` (commit `2ba6dc1` do repositório `sintetica`, inclui fases F0–F15, conceitos e os artigos 05–11). Kit diário em `docs/diario/`, memórias R11 em `docs/memorias/`.
- **Disco vale mais que relato** de sessão; fechamento começa pelo estado do Git.

## 4. Em que ponto está (foto de 2026-11-09, noite)
**Feito**
- Tópicos 1–3: documentação completa M01–M13 por tópico (T1 11 módulos + panorama + jornadas; T2 M01–M13, ~132 mil palavras, 323 requisitos RQ, nada validado por profissional; T3 catálogo de API `00a`, modelo de dados `00b`, M01–M13 com plano de recriação).
- Benchmark: C1 Leilão Imóvel, C2 Portal Zuk, C3 Mega Leilões + síntese (adotar 20 / evitar 10 / lacunas 12; backlog LAB-01..25).
- Plano executivo v1 reconciliado (ondas E0–E4 × P0–P7; MVP próprio ≈ 208 pessoas-semana, ≈ 17–22 meses com 3 devs; estimativas ±33%, não validadas).
- Protótipo Distilla (local, 5 rotas × 3 larguras, axe 0 violações). Faltam lentes 4–5 (som/microanimação, LCP/imagens) e aparelho real.
- Laboratório: último código: `3a03a04` (LAB-17); HEAD `52b8c51` (só docs, congelado) = `origin/main`; Postgres + Realtime Supabase medido em 1,4 s; divergências D-LAB-01/03/06 corrigidas, 02/05 aguardam observação E1/E3; rastreabilidade e cobertura documentadas.
- Processo implantado, repositório do estudo criado e publicado (`5e4e03e` … ver `git log`), **cadastro no painel** (este arquivo).
- Reunião com a Franco **realizada em 09/11/2026**.

**Em andamento:** fatia 3 do laboratório (LAB-16..24) está congelada; as sessões fecharam a rodada abaixo.
**Nova rodada (09/11 noite, objetivo do Gabriel: entender a lógica das plataformas de leilão, o que está ruim e planejar a engenharia reversa; NÃO construir plataforma agora). Escrita por agentes em uma passada, sem revisão linha a linha:**
- **T1:** `01_funcional/catalogo_telas_e_botoes/` (8 MDs, ~598 elementos), `logica_plataformas/` (14), `engenharia_concorrentes/` (5: síntese do que está ruim + scripts de C1, C2 Zuk, C3 Mega + sala da Mega); JS públicos baixados em `_material_bruto/concorrentes_js/` (código de terceiros, nunca executar).
- **T2:** `02_mercado_juridico/`: `logica_plataformas/L01–L15`, `regras_de_negocio/R01–R11` (~970 regras `RB-`), `D01–D09` (estudos de domínio), `INVARIANTES.md` (214 candidatas), `CONTRADICOES.md`; ~295 mil palavras; **conteúdo jurídico sem validação profissional**; falta conferência de qualidade.
- **T3:** `03_engenharia_reversa/logica_plataformas/` (docs 01–17; contador da Zuk com relógio do aparelho e resync de 60 s; habilitação da Mega por GET com `termo` vindo do cliente; habilitação da Zuk decidida no servidor).
- **T4:** `04_benchmark_concorrentes/logica_plataformas/` (L01–L17, ~262 itens "o que está ruim"), `P01` (plano de engenharia reversa, aprovado em 09/11: captura B/A, regras de conduta) e `P02` (cartilha de contas/exportações), fichas das Ondas 3 da Zuk e da Mega; laboratório congelado como apoio (último commit conhecido `88ced76`). **Desvio:** usou o navegador embutido (CD-07, reincidente).
- **Depende do Gabriel (P02):** caixa de e-mail do estudo, contas N1 nos concorrentes, exportações Superbid/SOLD, leituras no Brasil.

**Próximo ato (ordem):**
1. **Observação passiva E1–E4 (10/11 10:00–10:20 e 11/11 10:00): suspensa** (o Gabriel mandou cancelar os lembretes em 09/11 ~19h; só se ele pedir de novo; roteiro em `docs/01_funcional/CONTINUIDADE.md` §5). Quando ocorrer: capturas anonimizadas em `_material_bruto/capturas_tempo_real/`, Tópico 3 interpreta (M13 §13.7), só então marcar E1–E4 e resolver CD-01.
2. Gabriel envia o **briefing da reunião**: gravar, cruzar com M13 §10.3 (38 perguntas) e D1/D3/D6/D7, avisar os 4 tópicos, plano v1.1.
3. Cruzar backlog do Tópico 1 × LAB/RC; lentes 4–5 do Distilla; regerar inventário §14 (`python docs\_ferramentas\inventario.py`).

**Bloqueios / dependem do Gabriel:** login/liberação da conta de teste e pedido para retomar a observação (T1); trilha A × B; orçamento e equipe (3–4 devs, Q-33); validação jurídica/contábil/DPO; projeto Supabase próprio quando o cliente pagar (≈ US$ 10/mês, só com OK); remodelagem pela VPS (timing).

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-11-09 | Banco do laboratório = Supabase (Postgres + Realtime) | Gabriel | Vercel não mantém WebSocket; Postgres transacional para `FOR UPDATE` | M13 §13.8; LAB_LOG |
| 2026-11-09 | Laboratório fica **provisoriamente** no projeto `sintetica-painel` (papel `lab_app`) até o cliente pagar (fim da semana); só estudo + primeiro MVP | Gabriel | sem custo novo antes do pagamento | CD-02, RA-01; `docs/diario/RISCOS_ASSUMIDOS.md` |
| 2026-11-09 | Adotar o processo da Sintetica (R1–R13, rituais, kit diário, memórias) | Gabriel | continuidade por qualquer agente | `docs/_processo/` |
| 2026-11-09 | **Publicar TUDO** no repositório privado do estudo na conta da Sintetica (incl. `_material_bruto/` e protótipo) | Gabriel | "são clientes meus e eu tenho as permissões"; gerir pelo painel A2A | `docs/_processo/01_REGRAS_DE_EXECUCAO.md` regra 6 |
| 2026-11-09 | Laboratório e o que for publicado na web seguem com **marca neutra e protegidos** | Gabriel | regra inviolável 6 | `docs/CONTINUIDADE_GERAL.md` §2 |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| **Primeira coisa ao retomar** | `docs/PENDENCIAS_ABERTAS.md` (o que perguntar ao Gabriel na primeira resposta; ordem dele, 09/11/2026) |
| Índice e mapa (onde está cada coisa, glossário, onde entram os briefings) | `docs/_painel/franco-leiloes/INDICE_E_CONTEXTO_BASICO.md` |
| Retomada completa | `docs/CONTINUIDADE_GERAL.md` (§12 passo a passo) e `docs/PROMPTS_DE_CONTINUIDADE.md` (prompt do chat principal e um por tópico) | qualquer agente, primeiro |
| Processo e rituais | `docs/_processo/00_INDICE.md` → `04_RITUAL_DE_SESSAO.md`; fonte: `docs/_processo/referencia_sintetica/` | Gerente/Diretor |
| Estado do dia | `docs/diario/RITUAL_DE_SESSAO_RESUMO.md`, `docs/diario/2026-11-10/PRIMEIRAS_ACOES_DO_DIA.md`, `docs/diario/CRITICAL_DEBUGS.md` | quem abre a sessão |
| Defeitos abertos | CD-01 soft close do laboratório é hipótese; CD-02 laboratório no banco do painel; CD-05 3 lotes com 2ª praça > 1ª; CD-06 carga/`after()`/aparelho real não testados; CD-07 T4 usou navegador embutido | Gerente |
| Catálogo de API | `docs/03_engenharia_reversa/00a_catalogo_api.md`; endpoints SignalR `/LancesHub`, `/LotesHub`, `/propostaHub`; antiforgery `XSRF-TOKEN` no header `__RVT` | Workers técnicos (`texto`) |
| Plano executivo | `docs/06_plano_executivo/01_plano_executivo_ecossistema_v1.md` | Diretor |
| Laboratório | `C:\dev\leilao_lab\docs\` (RETOMADA, LAB_LOG, BRIEF_FATIAS, RASTREABILIDADE, COBERTURA, ENV_E_CHAVES, SUPABASE_PASSO_A_PASSO, ambiente/MUDANCAS_INFRA) | T4 |
| Variáveis do laboratório (só nomes) | `leilao_lab/docs/ENV_E_CHAVES.md`: `DATABASE_URL`, `DATABASE_POOL_MAX`, `LAB_SESSION_SECRET`, `LAB_AUDIT_SALT`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e outras; valores no cofre e na Vercel | quem faz deploy |
| Memórias | `docs/memorias/README.md` | todos (R11) |
| Sessões do Claude Code (recriáveis) | T1 `local_63d9a1a9-d1ed-4ffc-93e3-a5d3f416220e`, T2 `local_78f15bc3-a5cf-492a-b0a1-0e99ff649cc8`, T3 `local_45229410-41b8-4fb9-88ab-950acafdb1f3`, T4 `local_f0bc5c4a-da4f-4f93-b849-2c282936d5e9` (só existem na máquina do Gabriel; para outra máquina usar `docs/PROMPTS_DE_CONTINUIDADE.md`) | coordenador |
| Cadastro no painel | `docs/_painel/franco-leiloes/COMANDOS_DO_PAINEL.md` | Gabriel / agente com o `a2a` |

## 7. Armadilhas
- **Nada de dado pessoal** (usuário de teste, licitantes) nos MDs; capturas com apelidos anonimizados.
- **Segredos:** valores só no cofre do painel e na Vercel; os repositórios levam só nomes de variáveis. Antes de `git add -A`, conferir `git status` (o `.gitignore` do estudo cobre `.env*`, `.claude/`, `qa/shots`).
- O laboratório usa o **mesmo projeto Supabase do painel** (`sintetica-painel`, papel `lab_app`, ≤ 2 conexões): não rodar migration fora de `npm run db:migrar` do laboratório; desfazer: `drop owned by lab_app; drop role lab_app;`.
- Estimativas e requisitos jurídico/fiscais **não validados**: não decidir nada com base neles sem advogado/contador.
- Os lembretes de 10/11 e 11/11 foram **cancelados** por ordem do Gabriel (09/11); sem observação, o soft close do laboratório (CD-01) segue hipótese.
- 2ª praça > 1ª em 3 lotes públicos (02389/001, 02376/001, 02375/LOTE 001): dado do site, conferir no edital.

## 8. A confirmar
- [ ] Tudo da seção 4 "Em andamento" ao fechar a rodada das pastas `logica_plataformas/` — coordenador.
- [ ] Briefing da reunião (resultados, pedidos da Franco, papel da Degrau) — Gabriel.
- [ ] Trilha A × B, orçamento/equipe, validação profissional — Gabriel.
- [ ] Quando migrar o laboratório para projeto Supabase próprio — Gabriel (após pagamento do cliente).
