# VPS central — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** feat/vps-central

## 1. Estado em uma tela
VPS Hostinger KVM 8 (187.41.108.43) montada como computador principal 24 h: API Rust, agente do chat, Spider, Claude Code (tmux `diretor`), HTTPS pelo Traefik, rclone/Drive, backup diário e atualização dos repositórios. Detalhe e procedimentos: `docs/ambiente/VPS.md`. Vercel ainda no Fly.

## 2. Decisões e o porquê
- Acesso por chave SSH cadastrada no hPanel, nunca senha — pedido do Gabriel: tudo automático, sem pedir segredo todo dia.
- Usuário `sintetica` não-root: o Claude Code não aceita modo automático como root.
- Painel em paralelo ao Fly, agendadores (Vega e Spider) desligados na VPS para não duplicar; a troca da Vercel é decisão do Gabriel.
- Drive: rclone montado com as variáveis GOOGLE_DRIVE_* do env (sem OAuth novo). rclone 1.60 exige `access_token` não vazio no token.
- Ordem de terceirização (medição do chat do cache): Distilla, Edwin, Spider com repositório na VPS; chat do Vega fica na API.

## 3. O que aprendi
- O classificador de modo automático negou: cadastro de chave de deploy (liberado depois pelo Gabriel), `curl | sudo bash` do instalador do rclone.
- Traefik da Hostinger usa provider docker: container com labels + `network_mode: host` e socat em 127.0.0.1:18080 funcionou.
- A conta `gh` ativa na máquina local é a da Áurea: sempre `GH_TOKEN=$(gh auth token --user gabrielsilva-sintetica)` por comando.

## 4. Como continuar
1. Decidir com o Gabriel o corte da Vercel (`PAINEL_API_URL` para https://srv2113244.hstgr.cloud) e ligar os agendadores só em um lado.
2. Migration `20261030340000_painel_spider_logs.sql` em produção (aguarda OK; o Spider da VPS faz só sondas sem ela).
3. Fila de pedidos painel -> VPS para Distilla, Edwin e Spider com repositório, registrando em llm_usage.

## 5. Pendências e riscos
- Firewall (ufw) inativo e fail2ban ausente: decisão do Gabriel (R10). SSH por senha já está desligado.
- Atualizar o rclone (instalador externo foi negado).

## 6. Ligações
`docs/diario/execucoes/VPS-CENTRAL--MD_EXECUCAO.md`, `docs/ambiente/VPS.md`, `docs/integracoes/custo-da-api-e-vps.md`.
