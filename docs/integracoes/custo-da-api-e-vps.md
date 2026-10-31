# Custo da API do Claude e o que a VPS muda

> 2026-10-30. Medido em `painel.llm_usage` e com testes de prefixo pequeno. Complementa `docs/integracoes/agente.md` (camadas e cache), `processo/05_METODO_DE_EFICIENCIA.md` e `agentes/spider/TREINAMENTO.md`. A VPS está em `docs/diario/execucoes/VPS-CENTRAL--MD_EXECUCAO.md` (branch `feat/vps-central`).

## 1. Onde o dinheiro foi (7 dias até 30/10)
| Quem | Chamadas | US$ | Observação |
|---|---|---|---|
| Vega no Opus (até 30/10, 20:30 UTC) | 109 | 32,91 | ~70% das conversas novas começavam frias (US$ 1,55 cada) |
| Distilla (Opus) | 46 | 8,24 | 137 mil tokens de saída: é trabalho de criação, não de leitura |
| Vega no Sonnet (desde a v41) | 15 | 5,86 | 5 conversas frias, uma depois de cada deploy que criou ferramenta: US$ 4,35 |
| Haiku e Sonnet delegados | 8 | 1,08 | |

## 2. As três causas de conversa fria e o conserto de cada uma
| Causa | Conserto | Onde |
|---|---|---|
| Opções da mensagem (web, código, anexo) mudavam a lista de ferramentas | lista fixa; opções em texto na mensagem | `anexos.ts`, `loop.ts` |
| Deploy de documentação remontava a BASE | BASE congelada e versionada; atualizar em lote | `services/agente/base/` |
| Deploy que criava ferramenta mudava a lista | núcleo congelado; ferramenta nova vai adiada (`defer_loading`) e é achada pela busca | `src/tools/nucleo.ts` |
Com as três, o custo de uma conversa nova do Vega é a leitura da BASE (~230 mil tokens a US$ 0,20 por milhão = **US$ 0,05**) mais o que ela fizer. Mudar o **esforço** não esfria nada (medido): cada rota escolhe o seu (Spider e blocos do Edwin em médio).

## 3. O que a VPS muda (KVM 8: 8 vCPU, 31 GB, sem GPU, 24 h, Claude Code instalado)
A API cobra por token; o Claude Code na VPS roda na assinatura da conta Claude. Então:

| Trabalho | Hoje | Com a VPS | Por quê |
|---|---|---|---|
| Chat do Vega (interativo, ferramentas do painel, voz) | API, Sonnet, cache | **continua na API** | precisa do streaming e das ferramentas do painel; com o cache, ~US$ 0,05 por conversa nova |
| Distilla (planos e polimento de front-end) | API, Opus, ~US$ 8 por dia de uso | **Claude Code na VPS**, com o repositório de front-end e o do projeto clonados lá | o maior gasto de criação; na VPS ele lê os arquivos localmente, sem pagar token de leitura, e não paga Opus por token |
| Edwin (planejar a partir da transcrição) | API, Sonnet | **Claude Code na VPS** (o painel só grava o pedido; a VPS planeja e grava os blocos pelo `a2a edwin`) | transcrição longa e muitas voltas de ferramenta |
| Spider, diagnóstico de achado | API, Sonnet, esforço médio | **Claude Code na VPS** quando o achado pede repositório; API só para o que é do banco | o playbook e o código estão na VPS |
| Spider, varredura por código | agendador da painel-api no Fly, a cada 15 min (`spider_ciclo`) | igual | já roda sem IA; a VPS pode somar as checagens que precisam da máquina (logs, discos, serviços) |
| Embeddings da memória | Gemini grátis (900 por dia) | igual; modelo local na VPS só se a cota apertar | o grátis já serve |
| Redação e leitura em massa | Haiku pela API | igual (centavos), ou Workers grátis pela frota | não compensa mudar |

O que mantém o cache nos dois lados: **mesma BASE, mesma lista de ferramentas**; tudo que varia vai na mensagem; quem dispara várias conversas de uma vez abre a primeira e espera ~15 s (o cache aquece) antes das outras.

## 4. Como medir
- Conversa nova do Vega: a 1ª chamada deve vir com `cache_read_tokens` perto de 230 mil. `cache_read = 0` com `cache_write` alto = conferir a linha do Spider no `TREINAMENTO.md`.
- O Spider já acusa "3 ou mais chamadas frias em 24 h" na varredura.
- O que for para a VPS sai do `llm_usage` (assinatura): o painel deve registrar a execução (comando, tempo) para a conta continuar visível.

## 5. 2ª rodada (31/10)
Achado: o agente da VPS (que atende o chat desde o corte da Vercel) estava com cache de 5 min e sem renovador. O padrão do agente passou a `1h`. A rodada inteira e o catálogo de softwares da VPS: `vps-catalogo-de-softwares.md`.
