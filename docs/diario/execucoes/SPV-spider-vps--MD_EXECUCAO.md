# SPV — Spider na VPS: aplicação executável 24 h (MD de Execução)

> **Branch:** `claude/spider-arte-855a66` (continuação do chat "Spider: identidade visual"; trabalho novo, MD novo)
> **Responsável:** Claude Code · **Data:** 2026-10-30
> **Pedido do Gabriel (palavras dele):** "Pode homologar e quero que o Spider fique rodando O TEMPO INTEIRO, lendo os logs que cada diretor tá enviando de execuções (e pedindo logs também) para saber se regras de eficiência estão sendo seguidas, se execuções pode melhorar com multiplicidade de fluxo, se regras erradas foram criadas, se algum processo poderia ser melhor, se algum debugging pode acontecer por máquina interna, etc. Agora que vamos ter a VPS do Hostinger pra usar muito processamento, desenvolva o necessário como aplicação executável da Spider, além da IA conectada a ela (o próprio agente de API Claude) para que isso seja possível."

## RETOMADA (leia isto primeiro)
- **Homologado:** ficha `spider` do Manual de Bordo em `homologado` (produção, 30/10), com `onde` e `como_chamar` da aplicação na VPS.
- **Aplicação pronta e testada:** `services/spider/` (Node 20+, sem dependências): 17 testes sem rede; ronda real em modo seco contra produção funcionou (sondas dos três serviços e máquina). Bateria SQL local com a migration nova: ver o log abaixo.
- **NO AR (OK do Gabriel: "Sim, aplicar os dois"):** migration `20261030340000` aplicada em produção (`supabase db push`) e painel-api redeployada no Fly (rota `POST /v1/interno/spider/conversa`; `readyz` 200). Conferido com dado real: `spider_logs` leu 33 agentes e 8 filas; uma ronda real (sem pedir logs) entregou 4 casos ao ciclo, gravou o histórico `spider-vps` e a janela da teia na galáxia mostra "Aplicação na VPS: última ronda há 2 min · ciclo da API há 10 min" (captura enviada). A revisão diária real abriu a conversa `857cf84c-0b53-4567-b52e-910a4a6a4362` (16.122 caracteres; o agente aceita até 20.000, por isso o Spider compacta o dossiê).
- **Falta (VPS):** o Gabriel passa o IP/SSH da VPS da Hostinger (ou copia a pasta): `scp -r services/spider root@IP:/root/spider` e `ssh root@IP 'cd /root/spider && bash deploy/instalar-vps.sh'`; preencher `/etc/spider/spider.env` (A2A_SUPABASE_URL, A2A_SUPABASE_KEY, PAINEL_INTERNAL_KEY) e rodar o script de novo. Até lá, nada roda 24 h: só as rondas que alguém dispara à mão (`node services/spider/bin/spider.mjs ronda`).

## Combinação com o chat do Método (backend do Spider)
O chat "Método de eficiência..." já pôs no ar o ciclo da painel-api (`spider.rs`, `spider_ciclo`, `spider_casos`, a cada 15 min: conserto por código, casos, conversa de IA quando repete; migration `330000`). A aplicação da VPS **não repete isso**: alimenta os mesmos casos por `painel.spider_achar` (só aviso e alerta) e acrescenta o que o ciclo não vê: os **logs** dos agentes, o pedido de logs, a sonda dos serviços e da máquina, a análise de fluxo e a revisão diária.

## Ler / Touch / Do not touch
- **Ler:** `docs/integracoes/spider.md`, `services/painel-api/src/spider.rs`, `supabase/migrations/20261030330000_painel_spider_backend.sql`, `agentes/spider/`.
- **Touch:** `services/spider/` (novo), `supabase/migrations/20261030340000_painel_spider_logs.sql` (novo), `supabase/tests/spider_logs.sql` e `run_local.sh`, `services/painel-api/src/rotas/frota.rs` (rota `spider/conversa`), `apps/painel/components/spider/` (ronda na janela), `agentes/spider/`, `docs/`.
- **Do not touch:** migrations já aplicadas (330000 é do chat do Método), `spider.rs`.

## Tópicos
- [x] T1 Homologar a ficha `spider` (produção) e atualizar `onde`/`como_chamar`/`limites`
- [x] T2 Migration `340000`: `spider_logs` (dossiê: agentes, erros repetidos, filas e latências, pedidos repetidos, paralelismo, regras suspeitas, mensagens), `spider_achar`, `ronda` e `ciclo` em `spider_teia`; teste `spider_logs.sql` na bateria local
- [x] T3 Rota `POST /v1/interno/spider/conversa` (chave interna sem sessão de usuário), `cargo check` ok
- [x] T4 Aplicação `services/spider`: config, analisadores, playbook, sondas, pedidos, ronda, daemon, IA, CLI, testes, systemd, Docker, README
- [x] T5 Tela: a janela da teia mostra "Aplicação na VPS: última ronda há X min" e "ciclo da API"
- [x] T6 Migration aplicada em produção (30/10, com o OK do Gabriel)
- [x] T7a Deploy da painel-api (rota de conversa) no Fly
- [ ] T7b Instalação na VPS (aguarda IP/SSH)
- [x] T8 Conferido no ar: ronda na janela da teia, dossiê real e revisão aberta

## Log
- 2026-10-30: ficha homologada; migration, rota, aplicação e testes prontos; modo automático negou o `db push` (R7: avisado na hora).
- 2026-10-30 (depois do OK): migration e deploy aplicados; achados do primeiro dossiê real: três Diretores "trabalhando" sem log há 224 min, cauda longa na Cobaia (p95 200 min), disco do PC em 92%; as fichas do Manual saíram da revisão de regras sem origem (já limpas); recursos da máquina renomeados `maquina_*`.

## Página /spider e mapa ao vivo (30/10, noite)
- **Peças da teia (Workers da frota):** nós Sol/Diretor/Gerente/Indústria/Worker, fundo 2752 px, banner e loop de 6 s, tratados por `scripts/pecas/teia_spider.py` e no ar em `public/painel/spider/teia/`; manifesto com os prompts em `assets-src/spider/teia.json`. Os nós saíram do Gemini Pro (o ChatGPT estava sem login).
- **Dossiê pela Vercel:** `spider/logs` e `spider/dossie` davam 404 só pelo BFF; o dossiê agora vem junto da teia (`GET spider/teia?logs=1&janela=6`, campo `dossie`) e a página lê dali. Fly redeployado.
- **Mapa do Spider** (`apps/painel/features/spider/mapa/`, pedido do Gabriel: "nada é legível, o caminho da Spider é aleatório, tudo real, com zoom, som, várias aranhas, todas as tarefas, clusters por projeto e empresa, rádio entre elas"): zoom 0,06× a 10× (roda, pinça, botões, teclado), busca, camadas, filtro por situação, minimapa, tela cheia, inspetor com o log real; empresas e projetos como clusters, **todas** as tarefas (uma bolinha cada), estradas reais agente → projeto; **aranhas reais** (uma por agente com atividade nos logs ou tarefa em execução, mais o Spider, que vai aos casos abertos e aos nós presos) que andam pela estrada até a tarefa e soldam; rádio entre elas com as transmissões do Grok (`lib/radio.ts`); sons `spiderZoomEntra/Sai`, `spiderRadio/Fim`, `spiderEscolher`. Arte gerada aqui no Gemini Pro (2048 px): `aranha-topo` (corpo vira o tronco da aranha animada), `placa-empresa`, `placa-projeto`. Testes: `tests/unit/spider-mapa.test.ts` (15).
- **Pedido à frota cancelado:** o pedido `SPV-pedido-a-frota-mapa-do-spider.md` foi enviado ao Task Giver e cancelado em seguida, a pedido do Gabriel ("Gera esses elementos todos AQUI"). As peças foram geradas por esta sessão no Gemini do navegador.
- Combinado com o Gabriel: o que for da estrutura de eficiência (Vega/frota) ele avisa ou usa o Vega; esta sessão não abre conversa do Vega.

## Mapa do Spider, rodada 2 (30/10, madrugada)
- **Pedido do Gabriel:** sem quadrados pretos, mais espaço entre os núcleos, mais níveis de zoom e mapa mais extenso, fundo em vetor, upscaling, painéis retráteis, textos estilizados, conexão com a galáxia; depois: centro com densidade absurda, e **nenhum texto nas visualizações criativas, só ao passar o mouse, clicar ou aproximar, com o painel e o rádio falando**.
- **Feito e no ar (conferido em 1440 e 375):** arte com alfa de verdade (`scripts/pecas/mapa_spider.py`: alfa = maior canal; nós em 1024 e placas em 1280, do Gemini Pro em 2048); placa da frota gerada no Gemini Pro; frota com posições 2,7× mais abertas, empresas e projetos com folgas maiores, zoom 0,025× a 14×; teia de fundo em **vetor** desenhada no canvas (`teia-vetorial.ts`) e `teia-vetor.svg` (`scripts/pecas/teia_vetor.mjs`) no hero da página; níveis de detalhe (empresas → projetos → agentes → tarefas → títulos → núcleos de processo com arcos de eventos, execuções e mensagens e um satélite por tarefa); textos em Archivo e JetBrains Mono lidos do CSS; todos os grupos de controles retráteis (`Retratil.tsx`, estado em `localStorage`, recolhidos por padrão no celular) e botão "Ocultar controles"; **sem texto por padrão** (chave "Nomes" desligada): o foco (mouse, clique ou o corpo trazido ao centro pelo zoom, `proximidade.ts`) ganha nome, números, painel de foco e o rádio (voz e legenda; uma vez a cada 5 min por conversa); `/spider?foco=<slug>` voa até o corpo; inspetor com "Ver na galáxia" e a narrativa com porquê do planeta.
- **Defeito achado e corrigido:** o iterador das aranhas era consumido uma vez só e os nomes delas nunca eram desenhados.
- **Não feito / dito com franqueza:** a VPS (`srv2113244`) não foi usada: não há acesso SSH nesta sessão (a ronda do Spider que já roda lá continua alimentando os logs); não rodei um segundo upscaling generativo sobre as artes (os originais já saíram do Gemini Pro em 2048 px e o redimensionamento é Lanczos); o rádio falando ao aproximar foi implementado e testado em unidade, mas só conferi ao vivo o foco da aranha e o painel, não o áudio.
- **Galáxia:** chat [Galáxia: polimento máximo das constelações] (`local_985a7e4e-b713-415b-8fc3-eb9851859da5`) aplicando o mesmo nível na página inicial, com os links de ida e volta (`/spider?foco=` e `/?foco=`) e a regra de sem texto fixo.
