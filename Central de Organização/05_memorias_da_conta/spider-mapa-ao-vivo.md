---
name: spider-mapa-ao-vivo
description: /spider tem mapa com zoom, clusters por empresa/projeto, todas as tarefas, aranhas reais e rádio; Gabriel mandou gerar tudo na própria sessão com os Workers do navegador
metadata:
  type: project
---

Gabriel (30/10/2026, noite) achou a teia da `/spider` ilegível e pediu: tamanho legível, zoom de várias vezes, caminho real das aranhas, várias aranhas que representem os logs do Supabase, todas as tarefas, clusters por projeto e empresa, rádio entre as aranhas, efeitos sonoros. Código em `apps/painel/features/spider/mapa/` (README lá); memória do repo `docs/memorias/2026-10-30--claude-code--spider-mapa.md`.

**Why:** a primeira versão desenhava joias minúsculas e as aranhas andavam sem sentido; ele quer o painel inteiro da operação numa tela.

**How to apply:** ele disse "Gera esses elementos todos AQUI" e "Usa os workers aqui": gerar as peças na própria sessão pelo Gemini/Grok do navegador, sem pedir à frota. "O que for pra usar nossa estrutura de eficiência, eu aviso ou uso o VEGA": não abrir conversa do Vega por conta própria. Conferir sempre em `/spider?v=N` (service worker guarda página). Ligação: [[spider-na-vps]], [[feedback-entregar-de-verdade]].

**Rodada 2 (madrugada de 31/10):** sem texto por padrão (nome, painel e rádio só no foco: mouse, clique ou aproximação), arte com alfa (`scripts/pecas/mapa_spider.py`), teia de fundo em vetor, mais espaço e zoom de 0,025× a 14×, controles retráteis, links `/spider?foco=` e 'Ver na galáxia'. A VPS não foi usada (sem SSH). Outro chat, 'Galáxia: polimento máximo das constelações' (local_985a7e4e-b713-415b-8fc3-eb9851859da5), aplica o mesmo na página inicial. Ver [[feedback-sem-texto-nas-visualizacoes]].

**Estação do Spider (31/10):** no fim da teia do mapa, com fios das empresas e da frota; clique abre info real, 'Falar com a Spider' e 'Viajar para a galáxia' (`/?foco=spider`). Chats criados a pedido do Gabriel: Universo, Transições, App Windows, App Android (ver `docs/diario/execucoes/UNI-universo-visao-e-chats.md`). Conferir deploy pela API antes de culpar cache: [[vercel-deploys-pela-api]].

**Rodada 3 (31/10):** painéis circulares com a peça da galáxia no núcleo e planeta de cada projeto (dissolve nas tarefas ao aproximar), aranhas com tamanho do mundo e que consertam mudanças reais (`mudancas.ts` + `despachar`), tarefas como joia de perto. O navegador embutido não renderiza com a janela do app escondida (screenshot dá timeout) e a pasta Downloads é compartilhada com os outros chats: conferir o arquivo antes de usar.
