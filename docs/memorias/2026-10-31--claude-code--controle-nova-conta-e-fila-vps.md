# Controle da nova conta e fila da VPS a todo vapor (31/10/2026, 01h30–04h30)

Chat de controle aberto na conta nova do Claude Code depois que a anterior bateu o limite. Só nomes de variáveis, nunca valores (R5).

## 1. O que foi feito
- **Retomada:** todo trabalho solto dos worktrees commitado e empurrado (comercial-galaxia-viva, galaxia-posicoes, trilha-animacoes, videos-gratis-wan, mais 3 branches à frente); main local alinhada à origin.
- **12 chats novos com nome novo (R12):** Universo: portais ligados às Transições · Trilha de bordo · Casco Windows · Casco Android · Galáxia: acabamento · Galáxia no celular · Mar comercial · Estúdio grátis (Wan 2.2 no Colab) · Carteira: campos e CRM · Spider: agendador e método · Fila da VPS: conferência · Oficina GPT (ChatGPT na VPS, pedido novo do Gabriel).
- **Fila da VPS como segunda linha de execução:** cada chat escreveu uma seção "Para a VPS" no seu MD; o controle enfileirou tudo pela `POST /v1/interno/vps/pedir` (≈60 pedidos: código e plano no Claude da conta gabriel@hermesia.ia.br, front no Antigravity, imagem na Oficina GPT), revisou cada entrega e juntou na main por branches de integração (`vps/integracao-HHMM`) testadas na própria VPS (tsc + vitest 651/651, desktop 12/12, Spider 49/49, cargo, gradlew, Playwright).
- **Liberações (Gabriel: "SEMPRE LIBERE"):** `EXECUTOR_FERRAMENTAS_CODIGO` com Bash inteiro, `PATH` do executor com `~/.cargo/bin`, `EXECUTOR_AGY_PERMISSAO=always-proceed` (código `7513035`), migrations `20261031010000` (ritual sem ruído) e `20261031150000` (tipo gpt) aplicadas e registradas. Tabela viva: `docs/ambiente/ENV_E_CHAVES.md`.
- **Publicado:** Windows 0.1.6 pela VPS (`spider construir-app`), APK build 7 pelo timer da VPS, e na main: luz pela estrela, artes do CRM, peças do Comercial (equipe e partes), ícones do Windows e do APK, fundição do Wan, filtros no endereço, Ficha no celular, testes e2e (estouro, toque, filtros), receitas no Spider.

## 2. Como retomar o controle
1. Registro de pedidos: o log do controle tinha a lista; o estado real está em `painel.vps_pedidos` (tela `/vps`) e no `journalctl --user -u executor-vps` da VPS.
2. Enfileirar: JSON `{comum, pedidos[{agente,tipo,frente,branch,titulo,prompt}]}` + script que lê `services/executor-vps/src/config.mjs` (`carregarConfig`) e faz POST com `Authorization: Bearer` da chave interna; rodar na VPS com `~/.sintetica/executor-vps.env` carregado.
3. Integrar: worktree local `C:\dev\Sintetica-wt\integracao-vps`, `git checkout -B vps/integracao-HHMM origin/main`, merge de cada `origin/vps/*` com teste passando; MD em conflito = somar os dois lados; conflito em código volta à VPS como pedido de merge. Antes de empurrar: `git grep '^<<<<<<< '` vazio e nenhum `node_modules` no índice. Testar o conjunto na VPS (worktree destacado em `/srv/sintetica/integracao`) e só então `git push origin HEAD:main`; conferir a Vercel READY.
4. Publicar o Windows: `gh auth token --user gabrielsilva-sintetica` → `~/build/.gh.env` temporário na VPS → `spider construir-app` → apagar o arquivo.

## 3. Armadilhas
- O executor com lista de comandos por binário barra `VAR=x bash ...` e caminhos absolutos; o serviço do systemd não tinha `~/.cargo/bin` no PATH.
- Reiniciar o executor derruba os pedidos em curso como `erro` (0 voltas): reenviar e liberar o worktree antigo (`git worktree remove`) antes, senão a branch está "em uso".
- O executor commitou um link `node_modules` (corrigido em `a5fd650`); pedido de código cria `node_modules` por `npm ci`, nunca por link.
- Pedidos grandes estouram 40 voltas (`error_max_turns`): reenviar com escopo enxuto.
- O gerador de imagem do Antigravity da VPS (gemini-3.1-flash-image) tem cota diária (429); imagem nova então vai pela Oficina GPT (`agente: gpt`, `ref.tipo: imagem`).
- Chats filhos não aceitam liberação repassada por outro chat; quem tem o "sim" do Gabriel no próprio chat aplica.

## 4. Fica com o Gabriel
Conferir a 0.1.6 instalada (notificação e `registro.log`) e o APK build 7 no aparelho; o arraste da galáxia no toque só se vê no celular real.
