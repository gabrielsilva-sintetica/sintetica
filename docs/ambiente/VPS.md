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
| `painel-api` | API Rust em 127.0.0.1:8080; `PAINEL_ROTINAS=off` e `PAINEL_SPIDER=off` (os agendadores continuam no Fly) |
| `painel-agente` | agente do chat (Node) em 127.0.0.1:8081 |
| container `painel-proxy` | HTTPS público: https://srv2113244.hstgr.cloud (readyz 200, certificado válido) |
| `spider.service` (sistema) | aplicação do Spider (`services/spider`), env em `/etc/spider/spider.env` (600) |
| `diretor-vps` | Claude Code sempre ligado em tmux `diretor`, pasta `/srv/sintetica/sintetica`, modo automático. Entrar: `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43 -t tmux attach -t diretor` |
| `atualizar-repos.timer` | `git pull --ff-only` dos dois repositórios a cada 10 min |
| `backup-drive.timer` | 03:00 Brasília: repositórios para `vps-backup/` no Drive (rclone, remote `sintetica-drive`) |

## Repositórios e Claude
- `/srv/sintetica/sintetica` e `/srv/sintetica/aprendizado-frontend`, com chaves de deploy (escrita) cadastradas em cada repositório (`vps-sintetica`, `vps-sintetica-front`).
- Claude Code (conta Claude logada via claude.ai); `claude -p` serve para execução sem interface.
- Valores de ambiente: `~sintetica/.sintetica/painel-prod.env` (600, cópia do arquivo local fora do Git); nomes em `docs/ambiente/ENV_E_CHAVES.md`.

## Estado do corte
A Vercel ainda aponta para o Fly (`PAINEL_API_URL`). A VPS responde em paralelo, pronta. Trocar = decisão do Gabriel; o Fly fica como reserva.

## Procedimentos
- Estado: `ssh ... 'systemctl --user status painel-api painel-agente diretor-vps; sudo systemctl status spider'`.
- Atualizar a API: `cd /srv/sintetica/sintetica && git pull && cargo build --release -p painel-api && systemctl --user restart painel-api`.
- Logs: `journalctl --user -u painel-api -f`.
- Registrar no painel toda execução que sair da API para a VPS (llm_usage), para o custo continuar visível.
