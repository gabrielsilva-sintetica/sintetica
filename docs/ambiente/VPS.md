# VPS Hostinger — computador principal 24 h do painel A2A

```
Atualizado em: 2026-10-30
Regra: este arquivo diz QUEM, ONDE e COMO. Nunca o valor de senha, token ou chave (R5).
```

## Máquina
- Hostinger KVM 8, Campinas: `srv2113244.hstgr.cloud`, IP 187.41.108.43. 8 vCPU, 31 GB RAM, 387 GB disco, Ubuntu 24.04. Ativa até 2028-10-30, renovação automática ligada.
- Fuso: America/Sao_Paulo.
- Acesso: SSH só por chave (chave `~/.sintetica`-independente: `~/.ssh/sintetica_vps` na máquina do Gabriel, cadastrada no hPanel). Usuário de trabalho: `sintetica` (sudo sem senha, docker, linger ligado). Senha root fica com o Gabriel; ninguém a usa.
- Proxy HTTPS: Traefik da Hostinger (`/docker/traefik`, portas 80/443, Let's Encrypt). O painel entra por ele via `~/painel-proxy/docker-compose.yml` (container socat com labels).

## O que roda (tudo sobe sozinho; unidades em `~sintetica/.config/systemd/user/`)
| Unidade | O quê |
|---|---|
| `painel-api` | API Rust em 127.0.0.1:8080; agendadores das rotinas e do Spider ligados (desde 23h48) |
| `painel-agente` | agente do chat (Node) em 127.0.0.1:8081 |
| container `painel-proxy` | HTTPS público: https://srv2113244.hstgr.cloud (readyz 200, certificado válido) |
| `spider.service` (sistema) | aplicação do Spider (`services/spider`), env em `/etc/spider/spider.env` (600) |
| `diretor-vps` | Claude Code sempre ligado em tmux `diretor`, pasta `/srv/sintetica/sintetica`, modo automático. Entrar: `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43 -t tmux attach -t diretor` |
| `atualizar-repos.timer` | `git pull --ff-only` dos dois repositórios a cada 10 min |
| `varredura-saude.timer` | a cada 15 min: `scripts/eficiencia/varredura-de-saude.mjs --gravar --quieto` (sem IA; código de saída 1 e 2 são avisos, não falha). Log em `~/.a2a/varredura.log` |
| `relatorio-custo.timer` | 07:00: `relatorio-de-custo.mjs --dias 7` para `~/.a2a/custo-ultimos-7-dias.md` |
| `memoria-indexar.timer` | 04:00: `npm run memoria:indexar` do agente (embeddings) |
| `backup-banco.timer` | 02:30: `pg_dump` (container `postgres:17` em rede host, conexão direta) dos schemas `painel` e `public` para `vps-backup/banco/` no Drive, guarda 14 dias. Primeiro teste: 9,9 MB |
| `backup-drive.timer` | 03:00 Brasília: repositórios para `vps-backup/` no Drive (rclone, remote `sintetica-drive`) |

## Agente do chat
`painel-agente` com `AGENTE_CACHE_TTL=1h` (corrige o cache de 5 min do primeiro corte: cada conversa nova custava ~US$ 0,57 em vez de ~US$ 0,05) e `AGENTE_ESTADO_DIR=~/.sintetica/estado`; BASEs congeladas mantidas (`npm run base:build -- --manter-congelada`); base_sha igual ao do Fly.

## Ferramentas nativas instaladas (apt)
restic, prometheus-node-exporter (ativo), tesseract-ocr (+por), poppler-utils, ffmpeg, python3-venv/pip, psql 16 (o servidor é 17: dump pelo container postgres:17).

## Comando `vps`
`~sintetica/bin/vps`: `status` (máquina, serviços, painel, Claude, timers, falhas), `logs <unidade>`, `reiniciar <unidade>`, `claude` (entra no tmux do Diretor), `custo`, `timers`. Env das rotinas sem IA: `~sintetica/.a2a/env` (600).

## Repositórios e Claude
- `/srv/sintetica/sintetica` e `/srv/sintetica/aprendizado-frontend`, com chaves de deploy (escrita) cadastradas em cada repositório (`vps-sintetica`, `vps-sintetica-front`).
- Claude Code (conta Claude logada via claude.ai); `claude -p` serve para execução sem interface.
- Valores de ambiente: `~sintetica/.sintetica/painel-prod.env` (600, cópia do arquivo local fora do Git); nomes em `docs/ambiente/ENV_E_CHAVES.md`.

## Estado do corte (2026-10-30, 22h40)
- **A Vercel aponta para a VPS**: `PAINEL_API_URL=https://srv2113244.hstgr.cloud` (publicado com `infra/deploy-web.sh`, alias sintetica-painel-olive.vercel.app). O Fly continua no ar só como reserva (`PAINEL_ROTINAS=off` e `PAINEL_SPIDER=off` nos segredos do Fly desde 2026-10-30 23h47, v68). **Os agendadores (rotinas do Vega e ciclo do Spider) rodam na VPS.** Para devolver ao Fly: ligar de volta lá e pôr `PAINEL_ROTINAS=off PAINEL_SPIDER=off` na unidade `painel-api` da VPS. Voltar para o Fly: `bash infra/deploy-web.sh` sem `PAINEL_API_URL`.
- **Banco:** a API da VPS usa a conexão **direta** do Postgres (`db.<ref>.supabase.co:5432`, IPv6, limite 60), em `~sintetica/.sintetica/vps-db-direta.env` (600). O pooler em modo sessão do Supabase tem `pool_size: 15` para todo mundo e estourava (`EMAXCONNSESSION`) com duas instâncias da API; a VPS fora do pooler resolveu (0 erros em 90 s).
- Pool da API da VPS: `PAINEL_DB_POOL=12`. Variável nova na branch `feat/db-pool-env` (padrão 20, não mescla na main ainda; o binário da VPS foi compilado com ela. Se a VPS compilar da main, o pool volta a 20 fixo, o que a conexão direta suporta).

## Procedimentos
- Estado: `ssh ... 'systemctl --user status painel-api painel-agente diretor-vps; sudo systemctl status spider'`.
- Atualizar a API: `cd /srv/sintetica/sintetica && git pull && cargo build --release -p painel-api && systemctl --user restart painel-api`.
- Logs: `journalctl --user -u painel-api -f`.
- Registrar no painel toda execução que sair da API para a VPS (llm_usage), para o custo continuar visível.

## Antigravity (instalado e logado)
CLI `agy` 1.4.12 em `~sintetica/.local/bin`, logado com a conta Google do Gabriel (silva.gab.music539@gmail.com, OAuth, 2026-10-30). Uso sem interface: `agy -p "<prompt>" [--model <id>] [--output-format json] [--mode auto|accept-edits|plan]`; `agy models` lista os modelos (Gemini 4 Argon, Gemini 3.8 Flash, Claude Opus 5.5 e outros). Autoatualiza. Entrou na frota como Worker de média tarefa e código (geradores em três faixas); integração ao executor da fila fica com a branch fila-vps-executor.
