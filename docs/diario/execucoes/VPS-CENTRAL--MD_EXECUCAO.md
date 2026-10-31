# VPS central — MD de execução

```
Branch:   feat/vps-central (worktree C:\dev\Sintetica-wt\vps-central)
Aberta:   2026-10-30
Objetivo: VPS Hostinger KVM 8 como computador principal 24h do painel A2A (Diretor, Claude Code, painel, Drive, scripts nativos). Vercel, Supabase, Grok e Fly continuam.
```

## RETOMADA
Feito até aqui (2026-10-30):
- VPS: srv2113244 (Hostinger KVM 8, Campinas), IP 187.41.108.43, 8 vCPU, 31 GB RAM, 387 GB de disco, Ubuntu 24.04, ativa até 2028-10-30.
- Acesso por chave SSH (`~/.ssh/sintetica_vps` na máquina local), cadastrada no hPanel. Sem senha daqui em diante.
- Usuário `sintetica` (sudo sem senha, docker, linger ligado) com a mesma chave; é ele que roda os serviços (Claude Code não aceita permissões automáticas como root).
- Instalados: jq, unzip, build-essential, rclone, Node 24.22.2, npm 11.19.1, Claude Code 2.1.316, Rust 1.98.0 (usuário sintetica). Fuso: America/Sao_Paulo.
- Chave de deploy do GitHub gerada na VPS (`~/.ssh/github_vps`, `~/.ssh/github_front`); config em `~/.ssh/config`.

- Chaves de deploy (escrita) cadastradas por ordem do Gabriel: ids 168256222 (sintetica) e 168256223 (aprendizado-frontend). Repositórios clonados em `/srv/sintetica/sintetica` e `/srv/sintetica/aprendizado-frontend`.
- Compilação da API Rust e `npm ci` rodando em tmux `build` (log em /tmp/build.log na VPS).

## BLOQUEADO
- Nada.

## Próximo ato
1. Conferir /tmp/build.log; levar os valores de `~/.sintetica/painel-prod.env` para a VPS (arquivo fora do Git, permissão 600).
2. Login da conta Claude na VPS (uma vez) e serviço do Claude Code.
3. rclone com o Drive (OAuth uma vez).
4. Painel (API Rust + agente + web) como serviços systemd; Diretor principal; terceirização do Vega/Distilla/Spider/Edwin.

## Ordem de terceirização (medição do chat "Vega: cache da API do Claude", 7 dias; fonte: docs/integracoes/custo-da-api-e-vps.md na main)
1. Distilla como Claude Code na VPS (maior gasto: US$ 8,24 no Opus), com os repositórios de front-end e do projeto clonados.
2. Edwin e o diagnóstico do Spider que pede repositório, também como Claude Code na VPS: o painel grava o pedido, a VPS planeja e grava pelo a2a.
3. Chat do Vega continua na API (cache; conversa nova ~US$ 0,05): mesma BASE, mesma lista de ferramentas, o que varia vai na mensagem.
4. Spider: varredura já roda sem IA na painel-api; a VPS soma só checagens de máquina (logs, disco, serviços).
- Tudo que rodar na VPS tem de registrar a execução no painel (llm_usage) para não sumir da conta.

## Atualização 2026-10-30 (noite)
- `painel-prod.env` copiado para `/home/sintetica/.sintetica/` (600, fora do Git), por ordem do Gabriel.
- Serviços systemd de usuário (linger): `painel-api` (127.0.0.1:8080) e `painel-agente` (127.0.0.1:8081), `Restart=always`, sobem sozinhos. `PAINEL_ROTINAS=off` e `PAINEL_SPIDER=off` para não duplicar os agendadores que rodam no Fly. `/readyz` 200.
- Ainda NÃO exposto à internet e a Vercel continua apontando para o Fly. Troca do `PAINEL_API_URL` só com ordem do Gabriel.
- Pendente do Gabriel: login da conta Claude na VPS (código de uso único) e OAuth do rclone.

## Atualização 2026-10-30 (22h14)
- Claude Code logado na VPS (conta gabriel2@hermesia.ia.br, claude.ai); `claude -p` sem interface funciona.
- rclone (1.60.1) com remote `sintetica-drive` montado a partir das variáveis GOOGLE_DRIVE_* do env da VPS (config 600, sem OAuth novo). Raiz = pasta do painel. Detalhe: o rclone 1.60 só aceita o token se `access_token` não for vazio (usei placeholder).
- Backup diário dos repositórios para `vps-backup/` no Drive: `~/bin/backup-drive.sh` + `backup-drive.timer` (03:00 Brasília), sem target/node_modules.
- Negado pelo classificador: `curl | sudo bash` do instalador do rclone (atualização do rclone). Não contornado; rclone 1.60.1 funciona.
- Próximo: expor painel com HTTPS (identificar o que ocupa 80/443), Claude Code como serviço/Diretor, agentes da ordem de terceirização.

## Atualização 2026-10-30 (22h20)
- HTTPS público no ar: https://srv2113244.hstgr.cloud (Traefik + Let's Encrypt), readyz 200 de fora.
- Spider instalado (spider.service); Diretor (Claude Code em tmux) e timer de atualização dos repositórios criados. Documento: docs/ambiente/VPS.md; memória: docs/memorias/2026-10-30--claude-code--vps-central.md.
- Próximo ato: corte da Vercel (com Gabriel), migration do Spider em produção (com Gabriel), fila de pedidos para Distilla/Edwin.

## Atualização 2026-10-30 (22h40) — corte da Vercel
- Migration 340000 do Spider: já estava aplicada ("Remote database is up to date"); Spider da VPS lê logs (33 agentes na ronda seca).
- API e agente da VPS recompilados da main (9ac5533) e a Vercel publicada apontando para a VPS.
- Problema achado e corrigido: pooler do Supabase (pool_size 15, modo sessão) estourou com duas APIs. API da VPS passou para conexão direta + `PAINEL_DB_POOL=12` (branch feat/db-pool-env, push feito, sem merge). 0 erros depois.
- NÃO conferido: login e telas pelo navegador depois do corte (não usei a senha do painel). Conferir abrindo https://sintetica-painel-olive.vercel.app.
- Próximo ato: fila de pedidos painel -> VPS (Distilla, Edwin, Spider com repositório) e mesclar feat/db-pool-env.

## Conferência no navegador (2026-10-30, 22h50) — feita com o Gabriel logado
- https://sintetica-painel-olive.vercel.app: galáxia (frota ao vivo), Carteira (5 clientes) e Central de Comando (US$ 32,31 no dia, 31/65 agentes conectados) carregaram com dados reais, "Ao vivo" aceso.
- painel-api da VPS: 0 erros em 10 min; conexões chegando pelo HTTPS da VPS.
- Não testado: envio de mensagem no chat do Vega (gasta API) e demais telas.

## Atualização 2026-10-30 (23h15)
- Sessões abertas: fila painel->VPS (`local_5865cf4c-fd98-4bcd-b359-ce6a6fd91f5b`, branch fila-vps-executor) e Spider auditor (`local_2909b024-cae6-4f51-8ed1-729ed7a26203`, branch spider-auditor-vps).
- Timers de eficiência sem IA na VPS (varredura 15 min, custo 07:00, memória 04:00) e comando `vps`. Achado da varredura: custo do dia US$ 32,35 vs média US$ 2,31, 22 chamadas frias em 24 h (US$ 22,44).
- BLOQUEADO: instalar Antigravity (`agy`): classificador negou o instalador oficial (código externo). Passo do Gabriel ou liberação.

## 2026-10-30 (23h30)
- Antigravity (`agy` 1.4.12) instalado e logado na VPS com a conta do Gabriel; `agy -p` funciona. Não há mais bloqueio.

## 2026-10-30 (23h50)
- Agente da VPS: cache 1h e estado em disco (pedido do chat do cache, urgente). Backup noturno do banco no Drive (teste ok, 9,9 MB). Ferramentas nativas via apt.
- NEGADO pelo classificador: `fly secrets set PAINEL_ROTINAS=off PAINEL_SPIDER=off` (mover agendadores do Fly para a VPS). Pendente de decisão do Gabriel; enquanto isso os agendadores seguem no Fly e desligados na VPS.
- Não instalado ainda do catálogo: Ollama, faster-whisper, SearXNG, Crawl4AI, Uptime Kuma, restic para o Drive (binário instalado, falta repositório), runner do Actions, docling, recebedor de webhooks.

## 2026-10-30 (23h50)
- Gabriel rodou `fly secrets set PAINEL_ROTINAS=off PAINEL_SPIDER=off`; Fly v68 com agendadores desligados (log conferido). Agendadores ligados na painel-api da VPS (log: rotinas e Spider ligados, 0 erros). Um agente só rodando rotinas.
