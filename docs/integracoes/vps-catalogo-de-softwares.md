# VPS: catálogo de softwares e 2ª rodada de eficiência

> 2026-10-31. Pedido do Gabriel: "mais uma rodada de otimização de API, de cache, de uso da VPS, do Claude Code e do Antigravity que estão na VPS, de programas, e TODOS os softwares que podem ser criados e colocados na VPS; o que sugerir, mande para os chats relacionados fazerem". Base: `custo-da-api-e-vps.md` (1ª rodada), `docs/ambiente/VPS.md`, `painel.llm_usage` e a VPS vista por SSH (só leitura).
> Tudo aqui é sugestão com o motivo medido. Nenhuma trava, teto ou regra nova (R10, R13).

## 1. Estado medido (31/10, 02h40)
- **API:** desde o núcleo congelado (v61), toda chamada do Vega leu ~228 mil do cache; as conversas custaram de US$ 0,05 a US$ 0,11. Das US$ 6,42 do Sonnet desde a troca, US$ 4,87 foram gravações frias anteriores ao conserto.
- **VPS** (KVM 8: 8 vCPU, 31 GB, 387 GB, sem GPU; carga 0,0; 30 GB livres): `painel-api` e `painel-agente` (a Vercel aponta para a VPS desde 22h40), `executor-vps` (`claude -p` pela fila), `diretor-vps` (Claude Code no tmux), `spider.service`, Traefik com HTTPS, backup no Drive às 03:00, timers de eficiência sem IA. Claude Code 2.1.316 e Antigravity (`agy` 1.4.12) logados. As execuções na VPS já entram no `llm_usage` com custo 0 (`vps-claude-code:*`, `spider-vps:*`).
- **Achado desta rodada:** o agente da VPS subiu **sem `AGENTE_CACHE_TTL`** e ficou com o cache de 5 min, **sem renovador**. Como o chat passou do Fly para a VPS, a BASE expira 5 min depois de cada conversa e a seguinte paga ~US$ 0,57 (gravação de 5 min de ~228 mil tokens no Sonnet) em vez de US$ 0,05. O agente do Fly, que tinha 1 h e o renovador, ficou só com as rotinas. Conserto no código (padrão agora é `1h`, `services/agente/src/config.ts`) e na VPS (item 2.1).

## 2. Cache e API (o que ainda rende)
| # | O quê | Ganho | Quem |
|---|---|---|---|
| 2.1 | Agente da VPS com `AGENTE_CACHE_TTL=1h` (ou recompilar da `main`, que já tem `1h` por padrão) e `AGENTE_ESTADO_DIR=~/.sintetica/estado` (o renovador guarda o estado e retoma depois de reiniciar) | ~US$ 0,50 por conversa depois de 5 min parado | VPS |
| 2.2 | **Um agente só atendendo**: hoje o chat vai à VPS e as rotinas, o Spider e o Edwin do Fly vão ao agente do Fly. Os dois leem o mesmo cache (mesmo prefixo), mas cada um tem o seu renovador e o seu reinício. Ligar os agendadores na VPS (`PAINEL_ROTINAS`, `PAINEL_SPIDER`) e desligar no Fly, ou apontar o `AGENTE_URL` do Fly para a VPS | metade das renovações; um lugar para medir | VPS |
| 2.3 | `npm run base:build -- --manter-congelada` na VPS (o agente da VPS está com `distilla: ausente`); ou mandar todo Distilla pela fila (item 4.1) | `invocar_distilla` volta a funcionar no chat | VPS |
| 2.4 | **Deploy em lote**: 20 deploys em 5 h no dia 30. Com o núcleo congelado e a BASE congelada, deploy não esfria mais o cache, mas cada reinício derruba conversas em andamento e o estado do renovador no Fly. Um "deploy por lote" (junta o que chegou na `main` e publica de 30 em 30 min) na VPS | menos quedas; menos rebuild | VPS |
| 2.5 | Cauda da conversa com TTL de 5 min nas voltas de ferramenta (o Distilla já faz isso) | ~37% da gravação da cauda (pequeno: ~US$ 0,13 no dia 30) | agente (este chat, se pedirem) |
| 2.6 | BASE menor: 400 mil caracteres (~228 mil tokens) lidos em toda volta, US$ 0,046 por volta. Os 5 maiores arquivos (guia do Vega, `agente.md`, `ENV_E_CHAVES.md`, `FROTA_DO_GROK.md`, `painel-api.md`) somam 32%. Resumir o que é referência (tabelas de variáveis, rotas) em índice e deixar o texto inteiro para `ler_arquivo_repo` | até ~30% de cada volta; mexe no que o Vega sabe de cor, então só com teste de respostas | método de eficiência |
| 2.7 | Lotes (Batch API, 50% mais barato, junta com cache) para o que ainda for API e puder esperar até 24 h: relatório de custo comentado, resumos de WhatsApp da noite, pesquisa de clientes | 50% desses | rotinas / método |

## 3. Claude Code e Antigravity na VPS (assinatura em vez de token)
| # | O quê | Por quê | Quem |
|---|---|---|---|
| 3.1 | **Roteador da fila**: cada pedido escolhe a ferramenta: `claude -p` (código, planos, conserto), `agy -p` (front-end e peças com Gemini, cota do Google), API só para o que precisa do painel ao vivo | tirar da API tudo que não é conversa ao vivo | fila |
| 3.2 | Modelo por tipo no `claude -p` (`--model haiku` para ler e redigir, `sonnet` para executar, `opus` para Distilla e arquitetura) e `--max-turns` por tipo | a assinatura também tem limite: gastar o Opus só onde ele faz diferença | fila |
| 3.3 | Uma sessão por projeto e frente (`--resume`): o Claude Code reaproveita o próprio cache e o contexto entre pedidos do mesmo projeto | menos releitura do repositório | fila |
| 3.4 | Medidor da assinatura: duração, voltas, tokens do `--output-format json` e os avisos de limite no `llm_usage` (`purpose = vps-claude-code:<tipo>`), e "limite atingido → espera e tenta de novo" (não cai para a API sozinho) | a conta continua visível na Central | fila |
| 3.5 | Vagas em paralelo (`EXECUTOR_PARALELO`) por frente, com worktree e branch por pedido de código | várias frentes ao mesmo tempo (feedback do Gabriel: máximo de segmentação) | fila |
| 3.6 | Rotinas do Vega (`vega_routines`) pela fila em vez de conversa da API, depois da pré-checagem por código | as rotinas diárias saem da API | rotinas / método |
| 3.7 | Edwin: planejamento pela fila (já há `vps-claude-code:edwin`); blocos que viram documento ou proposta também | idem | Edwin |
| 3.8 | Propostas: o gerador docx (`a2a proposta`) como serviço da fila na VPS | sai do computador local | propostas |

## 4. Softwares para criar ou instalar na VPS
Ordem: o que tira custo ou espera primeiro.

### 4.1 Execução e agentes
| Software | O que faz | Quem |
|---|---|---|
| **Distilla na fila** | pedido do Vega → `claude -p --model opus` na VPS com o repositório de front-end e o do projeto clonados; entrega as frentes ao Diretor | fila |
| **Transcritor local** (faster-whisper, CPU int8) | transcreve as gravações do Edwin na própria VPS, em vez do Diretor com Workers do navegador (hoje leva até a latência da fila do Grok, ~22 min) | Edwin + VPS |
| **Modelo local** (Ollama ou llama.cpp com um modelo de 7 a 8 B quantizado) | triagem do Spider, classificação de eventos, resumo de logs, extração de campos; custo zero, sem cota | VPS + Spider |
| **Embeddings locais** (nomic-embed ou bge-m3 no mesmo Ollama) | memória vetorial sem a cota de 900 por dia do Gemini | VPS + memória |
| **Leitor de documentos** (docling ou unstructured, com Tesseract para OCR) | PDF, DOCX e planilha viram texto limpo antes de ir a qualquer modelo | VPS |
| **Navegador sem tela** (Playwright) | capturas e testes de tela do Distilla (larguras, axe, e2e) e do Edwin | fila |
| **Renderizador de vídeo em código** (Remotion e ffmpeg) | loops e animações das telas por código, sem gerador pago | VPS |

### 4.2 Busca e dados
| Software | O que faz | Quem |
|---|---|---|
| **Busca na web própria** (SearXNG) | busca para os agentes sem a cobrança do `web_search` da API | VPS |
| **Raspador** (Crawl4AI ou Firecrawl próprio) | pesquisa de clientes e concorrentes vira texto limpo e barato | VPS + clientes |
| **Índice dos repositórios** (ripgrep, tree-sitter e embeddings) com uma rota HTTP | `buscar_no_repo` e `ler_arquivo_repo` do Vega pela VPS em vez da API do GitHub: mais rápido, sem limite e só o trecho | VPS + agente |
| **Espelho do Drive** (rclone bisync e índice de texto) | o Vega e os agentes buscam no texto dos Docs sem abrir a API do Drive a cada vez | VPS |
| **Cópia do banco** (pg_dump noturno para a VPS e para o Drive) | backup e base local para relatórios pesados sem carregar o Supabase | VPS |

### 4.3 Operação e vigilância
| Software | O que faz | Quem |
|---|---|---|
| **Página de status** (Uptime Kuma) | Fly, Vercel, Supabase e os serviços da VPS num lugar; o Spider lê | VPS + Spider |
| **Métricas da máquina** (node_exporter ou Netdata) | CPU, memória, disco e serviços para o Spider | VPS + Spider |
| **Backup incremental** (restic para o Drive) | substitui a cópia simples de toda noite | VPS |
| **CI própria** (runner do GitHub Actions na VPS) | testes, lint, build e Playwright sem minutos pagos | VPS |
| **Build local para o Fly** (`flyctl deploy --local-only` na VPS) | build mais rápido e o deploy por lote do item 2.4 | VPS |
| **Recebedor de webhooks** (WhatsApp por Periskope ou Zombee, GitHub, Vercel) | ligado 24 h na VPS | WhatsApp |
| **Proxy de modelos com registro** (LiteLLM ou próprio) | todas as chamadas de Claude, OpenAI e Gemini dos agentes passam por um lugar e caem no `llm_usage` com o agente certo; só registro, sem teto | VPS |

## 5. O que o Spider pode vigiar a mais (com o que já existe)
- Agente com `cache_ttl` diferente de `1h`, ou sem renovador, no log `agente_no_ar` (a VPS estava assim).
- `ferramentas_sha` (novo no log `agente_no_ar`) ou `base_sha` diferente entre o Fly e a VPS, ou mudando de um boot para o outro: a próxima conversa vai gravar a BASE de novo.
- Deploys em rajada (mais de 3 em 1 h) e conversa fria logo depois: atribuir a causa sozinho (ferramentas, BASE ou TTL), pela linha do `TREINAMENTO.md`.
- Pedido da fila parado, ou a assinatura no limite (item 3.4).
