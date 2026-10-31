# VPS central — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** feat/vps-central

## 1. Estado em uma tela
VPS Hostinger KVM 8 (187.41.108.43) montada como computador principal 24 h: API Rust, agente do chat, Spider, Claude Code (tmux `diretor`), HTTPS pelo Traefik, rclone/Drive, backup diário e atualização dos repositórios. Detalhe e procedimentos: `docs/ambiente/VPS.md`. Vercel aponta para a VPS desde 22h40; Fly fica de reserva e roda os agendadores.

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

- Pooler Supabase (sessão) tem pool_size 15 para todos: duas APIs estouram (`EMAXCONNSESSION`). A VPS usa a conexão direta (IPv6, limite 60) com `PAINEL_DB_POOL`.

## 4. Como continuar
1. Conferir login e telas no navegador após o corte; mesclar `feat/db-pool-env`.
2. Decidir quando mover os agendadores (Vega e Spider) do Fly para a VPS.
3. Fila de pedidos painel -> VPS para Distilla, Edwin e Spider com repositório, registrando em llm_usage.

## 5. Pendências e riscos
- Firewall (ufw) inativo e fail2ban ausente: decisão do Gabriel (R10). SSH por senha já está desligado.
- Atualizar o rclone (instalador externo foi negado). Antigravity (agy) instalado e logado na VPS.

## 6. Ligações
`docs/diario/execucoes/VPS-CENTRAL--MD_EXECUCAO.md`, `docs/ambiente/VPS.md`, `docs/integracoes/custo-da-api-e-vps.md`.
