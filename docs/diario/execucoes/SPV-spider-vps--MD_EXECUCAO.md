# SPV — Spider na VPS: aplicação executável 24 h (MD de Execução)

> **Branch:** `claude/spider-arte-855a66` (continuação do chat "Spider: identidade visual"; trabalho novo, MD novo)
> **Responsável:** Claude Code · **Data:** 2026-10-30
> **Pedido do Gabriel (palavras dele):** "Pode homologar e quero que o Spider fique rodando O TEMPO INTEIRO, lendo os logs que cada diretor tá enviando de execuções (e pedindo logs também) para saber se regras de eficiência estão sendo seguidas, se execuções pode melhorar com multiplicidade de fluxo, se regras erradas foram criadas, se algum processo poderia ser melhor, se algum debugging pode acontecer por máquina interna, etc. Agora que vamos ter a VPS do Hostinger pra usar muito processamento, desenvolva o necessário como aplicação executável da Spider, além da IA conectada a ela (o próprio agente de API Claude) para que isso seja possível."

## RETOMADA (leia isto primeiro)
- **Homologado:** ficha `spider` do Manual de Bordo em `homologado` (produção, 30/10), com `onde` e `como_chamar` da aplicação na VPS.
- **Aplicação pronta e testada:** `services/spider/` (Node 20+, sem dependências): 17 testes sem rede; ronda real em modo seco contra produção funcionou (sondas dos três serviços e máquina). Bateria SQL local com a migration nova: ver o log abaixo.
- **FALTA O OK DO GABRIEL (modo automático negou: "Production Deploy"):** aplicar a migration `supabase/migrations/20261030340000_painel_spider_logs.sql` em produção (`supabase db push --db-url "$PAINEL_DATABASE_URL"`; `--dry-run` mostra só ela pendente). Sem ela a aplicação sobe, mas só faz sondas e máquina e avisa "falta a migration".
- **Falta (Fly):** deploy da painel-api com `POST /v1/interno/spider/conversa` (revisão diária). `git fetch origin` + `git merge origin/main` imediatamente antes (`bash infra/deploy.sh`).
- **Falta (VPS):** o Gabriel passa o IP/SSH da VPS da Hostinger (ou copia a pasta): `scp -r services/spider root@IP:/root/spider` e `ssh root@IP 'cd /root/spider && bash deploy/instalar-vps.sh'`; preencher `/etc/spider/spider.env` (A2A_SUPABASE_URL, A2A_SUPABASE_KEY, PAINEL_INTERNAL_KEY) e rodar o script de novo.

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
- [ ] T6 **Aplicar a migration em produção (aguarda o OK do Gabriel)**
- [ ] T7 Deploy da painel-api (rota de conversa) e instalação na VPS (aguarda IP/SSH)
- [ ] T8 Conferir no ar: a ronda aparece na janela da teia e o primeiro dossiê real

## Log
- 2026-10-30: ficha homologada; migration, rota, aplicação e testes prontos; modo automático negou o `db push` (R7: avisado na hora).
