# Atualização estrutural dos 4 Grok Bots centrais — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code (chat "Painel | Clientes: cadastro, CRM agêntico e polimento") · **Branch:** `feat/edwin` (main)

## 1. Estado em uma tela
- `agentes/grokbot/ATUALIZACAO_2026-10-31.md` (na main) resume tudo o que mudou desde 28/10 (regras na íntegra e L6, método de eficiência, Edwin, propostas, Receita, Spider, Central, VPS, cache, CLI 1.14.0), o que muda em cada papel e traz o prompt a colar.
- Enviado como `message` aos quatro com `a2a falar` (remetente `vega`): Task Giver (comando `bec36b46`), Grok Machine (`8e20d354`), VEGA Chat (`dc2eaf32`), VEGA Retro (`115c2e6c`). Cada bot deve atualizar a CLI para 1.14.0, reler os MDs, responder com `a2a responder` e gravar `atualizacao-2026-10-31` em `ambiente-do-grok`.

## 1b. Respostas (conferidas em 31/10, nova conta)
- Os quatro responderam em até 3 min (04:13 a 04:14 UTC), todos na CLI 1.14.0 e com `atualizacao-2026-10-31` gravado em `ambiente-do-grok`.
- Erro que três deles viram e foi corrigido: o `npm test` da CLI usava `test/**/*.test.mjs`, que o `sh` e o Node 20.20 das máquinas não expandem; em paralelo, os e2e disputavam as portas 9893/9894; e o `.env` do bot (`A2A_AGENT_SLUG`) vazava para os testes. Agora: `node --test --test-concurrency=1 test/*.test.mjs`, e o `test/helpers.mjs` tira toda variável `A2A_*` herdada. Conferido: 79/79 no Node 20 (contêiner `node:20` na VPS, com `A2A_AGENT_SLUG` definido) e no Node 24 local.
- A auditoria do Spider na máquina do Grok Machine (31/10 01:20) achou peças de Workers em `/home/box/Downloads` sem limpar (Grok, Gemini, `banner.png`, `no-diretor.png`, `spider-hero.jpg`); ele não apagou porque não sabe se a tarefa que as usa ainda está aberta e pede a confirmação.

## 2. Decisões e o porquê
- Pedido do Gabriel: "manda o VEGA atualizar os Grok Bots principais com tudo que for necessário", com o nível de melhorias, estruturas, convenções e lógicas novas. Seguiu o precedente de `ATUALIZACAO_2026-10-28.md`.
- Intenção `message` (não `create_bot`) para não nascer bot por causa da atualização.

## 3. Como continuar
Conferir as respostas dos quatro (`a2a conversa --bot <slug>` e `a2a comandos`); se algum não responder em ~1 h, reenviar (`a2a falar --papel <p> --intencao message`). Próxima atualização: nova `ATUALIZACAO_<data>.md` e o mesmo envio.

## 4. Ligações
`agentes/grokbot/frota/00_METODO_DA_FROTA.md`, `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`, `[[frota-do-grok]]`.
