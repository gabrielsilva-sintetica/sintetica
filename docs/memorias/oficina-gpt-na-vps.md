# Oficina GPT na VPS (31/10/2026)

Branch `claude/oficina-gpt-vps-52e9e8` (não mesclada). MD de execução: `docs/diario/execucoes/GPT-oficina-vps--MD_EXECUCAO.md`. Integração: `docs/integracoes/oficina-gpt.md`.

- VPS = Ubuntu 24.04; o app de desktop do ChatGPT não existe para Linux. Caminho: ChatGPT web num Chrome real (perfil persistente `~/.sintetica/oficina-gpt/perfil`) na tela virtual `:99`, guiado por CDP (127.0.0.1:9223) pelo `services/oficina-gpt` (playwright-core, sem navegador baixado).
- Serviços de usuário na VPS, ativos e no boot: `gpt-tela` (Xvfb), `gpt-chrome`, `gpt-vnc` (noVNC 127.0.0.1:6080; túnel SSH para ver a tela). `xdotool` instalado para teclar na tela.
- Fila: agente `gpt` com `ref.tipo` documento|edicao|codigo|imagem (migration `20261031150000`); executor roteia para a oficina (motor `gpt`, um por vez); saída em `~/.sintetica/oficina-gpt/saidas/<id>/`, imagem na resolução original lida nos bytes. Tela `/vps` já tem "Oficina GPT" e o seletor de tipo.
- **Parado em dois pontos (31/10):** (1) login do Google no Chrome da VPS no campo de senha, e-mail preenchido; é o Gabriel quem digita a senha; (2) a migration em produção foi barrada pelo classificador do Claude Code ("Production Deploy"). Comandos de retomada no MD de execução.
- Depois do login: conferir seletores na página logada (a página deslogada já não tem `data-testid` no botão de entrar) e fazer um pedido real de cada tipo.
