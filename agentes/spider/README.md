# `agentes/spider/` — o Spider (Especialista: teia, debugging e eficiência)

> **Estado: homologado pelo Gabriel em 2026-10-30** (Especialista, Spider, prata-aço). Roda 24 h como aplicação na VPS (`services/spider/`). Especificação: `docs/integracoes/spider.md`. Método: `processo/05_METODO_DE_EFICIENCIA.md`.

| Arquivo ou pasta | Para quê |
|---|---|
| `TREINAMENTO.md` | playbook de debugging (sintoma → causa → checagem por código → conserto) tirado dos incidentes reais, e o plano de cache. **Cresce a cada incidente resolvido** |
| `prompts/pedido-de-conserto.md` | a mensagem da conversa "Spider: <achado>" (o Spider é o Vega vestido: persona na mensagem, nunca no system) |
| `rotinas/README.md` | o que roda sozinho, onde e de quanto em quanto tempo (cron na máquina do Grok, comandos prontos) |
| `../../services/spider/` | **a aplicação executável** (VPS, 24 h): sondas, ronda de logs, pedido de logs aos Diretores, revisão diária com o agente de API Claude; instalação em `deploy/` |
| `identidade/` | logo SVG, tokens de cor, protótipo da teia animada e especificação dos sons (nada disso está em tela publicada) |

## Como o Spider trabalha (resumo)
0b. **Auditor constante (31/10):** audita prompts, custo, cache, logs e a máquina sem IA, caça bugs às 04:30 e conserta com `claude -p` na VPS (assinatura), sempre numa branch `spider/*` que o Gabriel decide mesclar (seção 12 de `docs/integracoes/spider.md`).
0. **Aplicação na VPS (24 h):** lê os logs dos Diretores, pede os que faltam, confere eficiência, fluxo em paralelo e regras sem origem (R13), sonda os serviços e a própria máquina e abre a revisão diária com o agente de API Claude (`services/spider/README.md`).
1. **Código primeiro:** `scripts/eficiencia/varredura-de-saude.mjs --consertar --gravar --quieto` a cada 15 min; `painel.spider_teia` desenha a teia.
2. **IA só no resto:** achado que o código não conserta e que se repete vira a conversa "Spider: ..." (Sonnet, esforço médio, mesma BASE do Vega: US$ 0,05 a US$ 0,15).
3. **Aprende:** quem resolve um erro novo acrescenta a linha em `TREINAMENTO.md` (R11 cobre a memória da execução; este arquivo cobre o que serve a qualquer agente).

## Conexões
Banco: `supabase/migrations/20261030300000_painel_metodo_de_eficiencia.sql`, `...300500_painel_spider.sql`. Programas: `scripts/eficiencia/`. Manual de Bordo: ficha `spider` (candidato). Galáxia (futuro): `apps/painel/features/agentes/frota/`.


## Métodos replicáveis (arte e visualizações)
`docs/integracoes/metodos-pecas-e-visualizacoes.md`: prompt PromptLens, geradores e armadilhas do navegador, alfa por silhueta, câmera em ref com texto de tamanho fixo, céu vetorial, HUD retrátil, teste sem login e checklist de peça nova. Atualizar quando um método novo funcionar.
