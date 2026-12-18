# 04 — Os chats da conta no repositório da Sintetica: o que cada um fazia e como recriar tudo

Escrito em 22/11/2026. Fontes: `docs/diario/execucoes/CONTROLE-PAINEL--MD_EXECUCAO.md` (chat de controle, 28–30/10) e `CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md` (retomada de 31/10, rodadas 2 a 2e), mais os MDs de execução e memórias R11 de cada chat. **Não li o histórico de conversa de nenhum chat**, só esses documentos; o que for deduzido está marcado "(deduzido)". Hoje **nenhum chat desta conta está aberto com `cwd` em `C:\dev\Sintetica`** (só este); os ids `local_…` abaixo são da conta antiga e **não valem em outra conta** (por isso a seção 3 manda abrir chats novos com nomes novos, R12).

## 1. Hierarquia

A Sintetica **não usou seções** (essa é a estrutura do Método v2.2). Foi: um chat de controle → chats filhos por frente, cada um num worktree/branch próprio e com MD de execução próprio. Os filhos abriram netos.

```
Painel A2A | Controle ............................. 3965e441   (CONTROLE-PAINEL--MD_EXECUCAO.md)
├── Painel | Remodelagem visual (main) ............ cf187a40   remodelagem-visual-painel
├── Painel | Vega em todas as telas ............... 7714a88b   VEGA-EM-TUDO
├── Painel | Clientes e CRM ........................ e8b647b9   C2, C2b
│   ├── Clientes: peças com GPT e Grok ............ b8672ce8   C2d
│   └── drive-clientes ............................ 62816eea   pastas do Drive
├── Painel | Pesquisa e enriquecimento ............ 1b2cc49b   C2g
├── Painel | Campos novos do cadastro / Edwin ..... c1a69997   C2h, EDWIN
└── Painel | Propostas: modelos e geração ......... 0ce32320   C4

VPS setup (controle da VPS) ....................... b250c146
├── Fila de pedidos painel → VPS .................. 5865cf4c   FILA-VPS
└── Spider auditor 24h ............................ 2909b024   SPV/SPIDER-AUDITOR

Spider: peças e animações ......................... c564e8c4   SPA, SPV, UNI-universo-visao-e-chats
├── Universo: página única dos ambientes .......... 3032bba0   UNI
│   └── Trilha e animações .......................... 798524b0   TRI
├── Transições: software e videogame .............. 9375c9a1   TRN
├── App Windows ................................... 2d57ee53   WIN
└── App Android ................................... 19703ab0   AND

Galáxia: lógica de posições e mobile .............. 6714a232   galaxia-posicoes, mobile-visualizacoes
├── Comercial: galáxia viva de negociações ........ 693c85d1   CGV
└── Vídeos grátis: Wan 2.2 no Colab ............... cb2dcf35   VID
Galáxia: polimento máximo ......................... 985a7e4e   GAL
Método de eficiência e Spider ..................... e41e077b   MET
Vega: cache da API ................................ e4731344   (memória cache-e-modelos-do-vega)
Central de Comando ................................ 1b06395f   CC
APIs de mídia e upscaling ......................... 700b8e55   docs/integracoes/apis-de-midia-compilado.md
Continuidade (escreveu a retomada de 31/10) ....... —
```
Total: 27 chats nomeados nos documentos. Existiram também chats de memórias posteriores que não constam da hierarquia (Distilla D3, Vega voz D2, WhatsApp C3, Vercel previews 01/11, higienização 06/11, Cútis 07/11 e o remodelamento do Admin IOCUS 31/10): ver `01_continuidade/memorias_de_sessao_R11/`.

## 2. Os 27 chats, um a um

**Painel A2A | Controle (`3965e441`).** Chat de controle aberto em 28/10 para tocar o painel com um chat conectado por frente (chats de verdade, não subagentes). Não edita código das frentes: distribui, recebe o relatório de fim de turno de cada filho, cobra coordenação e repassa ao Gabriel. Definiu a ordem de junção (Remodelagem → Vega em todas as telas → Clientes e CRM) e a numeração dos rótulos `[NN / Tela]` (01 Comando … 13 Custos). Depois abriu Pesquisa, Campos e Propostas. MD: `CONTROLE-PAINEL--MD_EXECUCAO.md`.

**Painel | Remodelagem visual (`cf187a40`, `main`).** Dono de `features/vega/*`, `app/layout.tsx`, login, home e chat. Terminou em 28/10 e foi ao ar junto com a C2; avisou que o Vega em todas as telas juntaria na main. MD: `remodelagem-visual-painel--MD_EXECUCAO.md`.

**Painel | Vega em todas as telas (`7714a88b`, `feat/painel-vega-em-tudo`).** Dono da base `packages/ui`, visual do `AppShell`, `components/vega/*`, Tailwind e das telas Agentes, Execuções, Tarefas, Projetos, Colab, Conexões, Continuidade e Custos. Terminou e mesclou depois da Remodelagem. MD: `VEGA-EM-TUDO--MD_EXECUCAO.md`.

**Painel | Clientes e CRM (`e8b647b9`, `feat/painel-clientes-crm`).** Dono de `clientes/**`, `features/clientes/**`, `lib/api-client.ts`, backend e Vega de clientes. Concluída e no ar em 28/10 (main `460f7ea`, Fly release 8, 12 clientes no Supabase); ficaram 24 melhorias C2f com o Antigravity. Abriu os filhos abaixo. MDs: C2 e C2b.

**Clientes: peças com GPT e Grok (`b8672ce8`) e drive-clientes (`62816eea`).** O primeiro (`feat/clientes-front-geradores`, C2d, que já traz a C2c) gerou as peças de front; o segundo padronizou as 12 pastas do Drive (subpastas 01–04 e 99, Docs "00 Contexto" e "01 Índice", "05 Agentes e execução" em 6 empresas).

**Painel | Pesquisa e enriquecimento dos clientes (`1b2cc49b`).** Aberto pelo controle: pesquisa com fonte das 12 empresas, gravada em produção por `supabase/scripts/clientes_crm_dados.py` e nos Docs "00 Contexto"; escreveu `docs/integracoes/clientes-pesquisa-oportunidades.md`. Pronta em 30/10 (merge `07e3d3c`). MD: C2g.

**Painel | Campos novos do cadastro / Edwin (`c1a69997`).** Aberto em 30/10 depois que o Gabriel escolheu os campos do cadastro (§2 da proposta); C2h no ar; depois `feat/edwin`. Falta só a "Oportunidade de expansão" (formato ainda não escolhido). MDs: C2h e EDWIN.

**Painel | Propostas: modelos e geração no CRM (`0ce32320`).** Levantou propostas e contratos do Drive, escreveu o método e refez o modelo padrão (marca d'água e formatação); a área "Proposta" do CRM muda conforme a etapa. Proposta pela frota no Fly v53; a da DOIZ (`SIN-P-2026-004 v1`) estava pedida e sem entrega conferida. MD: C4.

**VPS setup (`b250c146`).** Controle da VPS; dele nasceram o Spider auditor e a fila. **Fila de pedidos painel → VPS (`5865cf4c`)**: código de fila, roteador claude/agy e estudo diário do Spider, hoje mesclado e rodando da main (`8f71c22`); MD `FILA-VPS`. **Spider auditor 24h (`2909b024`)**: checagem de cache do agente (`b478a72`); depende da fila; MDs SPV/SPIDER-AUDITOR.

**Spider: peças e animações (`c564e8c4`).** Dono do mapa do Spider e do contrato dos portais: zoom 0,025×–14×, sem texto fixo, arte com alfa. Escreveu `UNI-universo-visao-e-chats.md` e abriu os quatro chats UNI. MDs: SPA, SPV.

**Universo (`3032bba0`), Transições (`9375c9a1`), App Windows (`2d57ee53`), App Android (`19703ab0`), Trilha e animações (`798524b0`).** Universo: rota `/universo` e motor de portais (`docs/integracoes/universo.md`), no ar 31/10; Transições: View Transition, hiperespaço, HUD e sons (`AMBIENTES` em `lib/viagem/ambientes.ts`); App Windows: Electron em `apps/desktop`, versão 0.1.3+ com atualização automática; App Android: APK publicado pela VPS (build 4, `701eb37`); Trilha (aberto pelo Universo): mais música e movimento. MDs: UNI, TRN, WIN, AND, TRI.

**Galáxia: posições e mobile (`6714a232`), Comercial: galáxia viva (`693c85d1`), Vídeos grátis Wan (`cb2dcf35`).** Posições com porquê no ar (cada corpo num dado real) e depois visualizações no celular (medição em 375/768); desse chat nasceram o Comercial (negociações em níveis de zoom, CGV) e Vídeos grátis (estudo de geradores e Wan 2.2 no Colab, VID). MDs: galaxia-posicoes, mobile-visualizacoes, CGV, VID.

**Galáxia: polimento máximo (`985a7e4e`).** Cinturão de asteroides, tela cheia, superfície do planeta (Gemini Pro, PromptLens) e métodos replicáveis para o Spider; faltavam peças novas, publicar e memória. MD: GAL.

**Método de eficiência e Spider (`e41e077b`).** Concluído: processo/05, pré-checagem de rotinas, Spider no ar (Fly v60, depois v69 com `INFRA-MET-003`), higiene de pastas. MD: MET. **Vega: cache da API (`e4731344`)**: 2ª rodada de eficiência (cache 5 min na VPS, catálogo de softwares); rodar `cache:atualizar` e `memoria:indexar` a cada versão. **Central de Comando (`1b06395f`)**: no ar (Fly v57); MD CC. **APIs de mídia e upscaling (`700b8e55`)**: compilado de APIs e Recraft; sem compras.

**Continuidade.** Chat que escreveu `CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md` antes do limite da conta (31/10): tabela de chats, backup de 23 branches/worktrees no GitHub, WIP commitado, prompt de retomada (§6).

## 3. Como recriar EXATAMENTE em outra conta

1. Abrir o Claude Code em `C:\dev\Sintetica`; `git fetch`; trabalhar a partir de `origin/main` (a `main` local estava desatualizada).
2. Ler `CLAUDE.md`, `processo/00_INDICE.md`, `CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md` (§6 tem o prompt de retomada), `docs/memorias/README.md`. Para cada worktree em `.claude/worktrees` e `C:\dev\Sintetica-wt`, `git status` e commitar o solto antes de mexer.
3. Abrir, **nesta ordem e com nomes novos (R12)**: o controle (`Painel A2A | Controle`, lê `CONTROLE-PAINEL`), depois um chat por frente com o MD de execução da coluna "MD" da hierarquia acima (o chat pai abre os netos: Spider-arte → UNI; Clientes → geradores/drive; Galáxia posições → CGV/VID; VPS setup → fila/auditor). Cada brief: "leia o MD de execução (RETOMADA) e a memória do tema; continue de onde parou".
4. Pelo método da casa: chats de verdade, **sem subagentes** sem ordem do Gabriel (E12); só dizer "pronto" com a tela publicada e conferida no ar (1440 e 375); publicar = push na `main` após `git fetch` e merge de `origin/main`; ao fim, memória R11 em `docs/memorias/`.
5. Só abrir o que a tabela marca "retomar: sim"; os "parado/concluído" só se o Gabriel mandar.

## 4. Cruzamento com o Método Eficiente v2.2

| v2.2 | Sintetica hoje | Diferença |
|---|---|---|
| Seção → Controle → apoio → tema → Branch → Execução/Auditoria/Específico | Controle → chats filhos por frente → netos | Sem seções; o filho faz Branch e Execução juntos; não há Auditoria por branch (o Spider auditor faz esse papel por código) nem chats de Tester, Relatórios, Processo Padrão, Higienização, Merge/Deploy separados |
| Pasta completa, sem worktree, sem branch nova | Um worktree e uma branch por chat (`.claude/worktrees`, `Sintetica-wt`) | **Oposto**; o v2.2 foi definido para o IOCUS depois disso. Ao aplicar na Sintetica, o Gabriel decide se migra |
| Garantia de Execução com o pedido exato | Não existe; vale o MD de execução com `RETOMADA` (R-regra E4) | Aplicar o v2.2 = passar a salvar `GARANTIA_DE_EXECUCAO__<Tarefa>.md` ao lado |
| Rotinas 5/3/15/30 min | Não havia; só rotina do Spider e do ouvinte da fila | — |
| Nomes `<SEÇÃO> \| <TEMA> \| <PAPEL>` | "Painel \| <frente>" | Parecido; faltam papel e seção |
| Nunca build local | Regra equivalente: compilar na VPS/Colab (memória "Compilar fora do PC") | Igual na intenção |
| Tester em 375/768/1280 | Conferir em 1440 e 375 no ar, feito pelo próprio chat | Falta o chat Tester |
