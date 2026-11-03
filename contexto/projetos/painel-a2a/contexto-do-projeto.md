# contexto-do-projeto.md — Painel A2A

```
Projeto:        painel-a2a
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         a2a/00_LEIA_PRIMEIRO.md, docs/integracoes/manual-de-bordo.md, docs/integracoes/README.md, agentes/camadas-piloto/README.md, docs/memorias/2026-11-02--claude-code--piloto-camadas-vega-atlas.md, 2026-11-03--claude-code--conexoes-atlas-plataforma.md, distilla-gerenciada.md, spider-gerenciado.md, docs/memorias/README.md (índice completo, mais de 90 memórias)
```

## 1. O que é o projeto
O painel de controle multiagente da Sintetica, neste repositório (`gabrielsilva-sintetica/sintetica`):
- **Front** `apps/painel` (Next.js na Vercel) e programas Windows e Android (`apps/desktop`, app Android);
- **API** `services/painel-api` (Rust/axum, no Fly e na VPS) sobre **Supabase** (schema `painel`, Vault, Storage);
- **Agente** `services/agente` (Vega no Fly) e, desde 02/11, as **camadas**: VEGA e Edwin gerenciados na Claude Platform (conta do Fernando) e o **Atlas** (camada 1, MCP em `sintetica-atlas.fly.dev`), mais Distilla e Spider gerenciados (03/11);
- **VPS** `srv2113244`: fila `painel.vps_pedidos`, executor (`services/executor-vps`), Oficina GPT (`services/oficina-gpt`), Spider (`services/spider`), máquina viva (`services/maquina-viva`);
- **Frota** de Grok Bots (Diretores), Gerentes (Claude Code, Antigravity, Codex, Cursor CLI), Indústrias (Cursor Cloud, Colab) e Workers de navegador.

## 2. O que resolve
Uma torre de controle: o Gabriel vê e comanda tudo que os agentes fazem, nada se perde entre contas e chats, o custo do modelo caro fica baixo (a frota gratuita faz o trabalho pesado) e cada decisão fica registrada.

## 3. Como fazemos
- **Processo:** `processo/00_INDICE.md` (R1–R13, E1–E12, B1–B6, ritual de sessão, métodos 05 a 11). Uma frente = uma branch = um agente; sem commit por edição; fechamento começa pelo Git; memória em `docs/memorias/` ao fim (R11).
- **Hierarquia:** Sol (Vega) → Diretores (Grok Bots) → Gerentes, Indústrias e Workers; Especialistas (Distilla, Veluna, Zombee, Prompt-Lens) ligados direto ao Sol. Detalhe: `docs/integracoes/manual-de-bordo.md` e `processo/10_*`.
- **Trabalho pesado fora do PC:** build e teste na VPS e nas VMs do Colab; publicação pelo push na main (Vercel e Fly); nenhum PR a menos que o Gabriel peça.
- **Pacote de pedido ao Worker:** os 2 MDs do projeto + 2 a 4 parágrafos + formato de retorno (`processo/11_*`, `scripts/worker/pacote.mjs`).

## 4. Em que ponto está
- **Data da foto:** 2026-11-03.
- **Feito (com memória em `docs/memorias/`):** painel no ar com Clientes/CRM, galáxia como página inicial, Central de Comando, Spider (na VPS e gerenciado), Edwin, WhatsApp no comercial, propostas e contratos, cofre de acessos, app Windows (0.1.5) e Android, camadas VEGA+Atlas, Edwin/Distilla/Spider gerenciados, conexões `atlas` e `claude-platform` na tela /conexoes (03/11), skills por hash e timer na VPS.
- **Em andamento (sessões irmãs de 03/11):** catálogo de Workers e VMs; seção de contas do Atlas; este padrão dos 2 MDs.
- **Próximo ato:** o Gabriel define a próxima frente; os 2 MDs base de cada projeto passam a ser atualizados a cada fechamento.
- **Bloqueios conhecidos:** conta `grok-1` sem créditos (grupo secundário de Grok Bots em uso); Vercel com custo de builds sob vigilância (`docs/memorias/` "vercel-custo-de-builds" nas memórias do Gabriel).

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-10-27 | Next.js + backend Rust; Supabase = banco; Drive = mídia; login e senha únicos | Gabriel | escolha de stack | `contexto/06_respostas_do_gabriel_2026-10-27.md` |
| 2026-11-01 | Leitura pesada vai ao leitor (CLI do Cursor, Workers, API do Gemini); o agente repassa só o exato | Gabriel | economia de token | `processo/08_*` |
| 2026-11-02 | Camada 1 (Atlas) nossa no Fly; camada 2 (VEGA gerenciado) na Claude Platform | Gabriel | piloto | `agentes/camadas-piloto/README.md` |
| 2026-11-03 | 2 MDs base por projeto e pacote de pedido ao Worker | Gabriel | o remetente quase não gasta token | `processo/11_*` |
| 2026-11 | Nenhum agente abre o Vega por conta própria; rotinas vão à fila da VPS | Gabriel | custo (US$ 2–3 por conversa) | memória "nenhum-agente-abre-o-vega" |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| O que estamos construindo | `a2a/00_LEIA_PRIMEIRO.md` | todo agente novo |
| Quem faz o quê na frota | `docs/integracoes/manual-de-bordo.md` | Atlas, Vega, Diretores |
| Como falar com cada serviço | `docs/ambiente/MAPA_DAS_CONEXOES.md` (`a2a conexoes mapa [slug]`) | todos |
| Camadas VEGA/Atlas | `agentes/camadas-piloto/README.md` | Gerente |
| Memórias de cada sessão | `docs/memorias/README.md` | Gerente |
| Contratos do painel | `painel/contratos/` | Gerente |

## 7. Armadilhas
- Status do painel (offline, sinal antigo) é indício, não diagnóstico: testar antes de afirmar.
- Contas Git erradas: Sintetica = `gabrielsilva-sintetica`, IOCUS = `iocusapp`, Áurea = `gabrielsilva-aureacustodia`.
- Build com erro na Vercel trava todos os chats e deixa o site no deploy antigo (token do projeto em `painel-prod.env`).
- Execução de comando da fila de Windows pode não achar `a2a` no PATH: usar `node agentes/grokbot/cli/bin/a2a.js`.

## 8. A confirmar
- [ ] Estado real das sessões irmãs de 03/11 (catálogo de Workers, contas do Atlas) — ler o MD de execução de cada uma ao fechar.
