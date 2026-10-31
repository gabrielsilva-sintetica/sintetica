# Oficina GPT na VPS (31/10/2026)

Branch `claude/oficina-gpt-vps-52e9e8`, mesclada na main (bf27470). MD de execução: `docs/diario/execucoes/GPT-oficina-vps--MD_EXECUCAO.md`. Integração: `docs/integracoes/oficina-gpt.md`.

- VPS = Ubuntu 24.04; o app de desktop do ChatGPT não existe para Linux. Caminho: ChatGPT web num Chrome real (perfil persistente `~/.sintetica/oficina-gpt/perfil`) na tela virtual `:99`, guiado por CDP (127.0.0.1:9223) pelo `services/oficina-gpt` (playwright-core, sem navegador baixado).
- Serviços de usuário na VPS, ativos e no boot: `gpt-tela` (Xvfb), `gpt-chrome`, `gpt-vnc` (noVNC 127.0.0.1:6080; túnel SSH para ver a tela). `xdotool` instalado para teclar na tela.
- Fila: agente `gpt` com `ref.tipo` documento|edicao|codigo|imagem (migration `20261031150000`); executor roteia para a oficina (motor `gpt`, um por vez); saída em `~/.sintetica/oficina-gpt/saidas/<id>/`, imagem na resolução original lida nos bytes. Tela `/vps` já tem "Oficina GPT" e o seletor de tipo.
- **Homologada em 31/10 (02:58):** os quatro tipos rodaram por pedido real da fila (imagem 1254×1254 em 55 s; documento, edição e código em ~15 s). Login feito pelo Gabriel (Google no Chrome da VPS, conta Plus); migration aplicada pela sessão de controle (o classificador barra aplicar daqui).
- Executor próprio `executor-gpt` (`EXECUTOR_AGENTES=gpt`); o geral ficou `edwin,distilla,spider`. Desde 31/10 à noite, três vagas: cada pedido abre a própria aba e as três geram juntas (pedido da galáxia viva, fila de ~3 h de peças).
- Página do ChatGPT muda: seletores por `aria-label` em pt-BR e `[data-turn-key]`; código remontado do CodeMirror. Se quebrar, sonde a página logada pelo CDP (achados no MD de execução).
