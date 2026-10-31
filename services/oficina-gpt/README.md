# services/oficina-gpt — Oficina GPT da VPS

O ChatGPT web num Chrome persistente da VPS (tela virtual), guiado por código pelo CDP, como ferramenta da frota: **documento, edição, código simples e imagem**. O executor da VPS (`services/executor-vps`) entrega aqui os pedidos do agente `gpt` da fila `painel.vps_pedidos`. Integração completa: `docs/integracoes/oficina-gpt.md`.

Por que web e não o app de desktop: o app oficial do ChatGPT só existe para Windows e macOS; a VPS é Ubuntu 24.04.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `src/oficina.mjs` | conecta no Chrome (`OFICINA_GPT_CDP`, padrão `http://127.0.0.1:9223`), abre conversa nova, anexa, envia, espera, grava `resposta.md`, os blocos de código e as imagens na resolução original |
| `bin/gpt.mjs` | `estado` (Chrome no ar, logado, captura em `~/.sintetica/oficina-gpt/estado.png`); `rodar` (pedido JSON na entrada, resultado JSON na saída) |
| `deploy/gpt-tela.service` | Xvfb `:99` (1440×1000) |
| `deploy/gpt-chrome.service` | Chrome com o perfil `~/.sintetica/oficina-gpt/perfil` (sessão do ChatGPT salva), CDP só em 127.0.0.1 |
| `deploy/executor-gpt.service` | executor próprio da Oficina: o mesmo `executor-vps` com `EXECUTOR_AGENTES=gpt` e três vagas (três abas do mesmo Chrome rodando juntas), para o navegador não disputar vaga com os pedidos longos do Claude Code |
| `deploy/gpt-vnc.service` | x11vnc + noVNC em 127.0.0.1:6080, para entrar na conta pela tela (túnel SSH) |
| `test/oficina.test.mjs` | `node --test`: prompt por tipo, blocos de código, tamanho da imagem nos bytes |

## Conexões
- Entrada: `services/executor-vps/src/gpt.mjs` (motor `gpt`; cada pedido abre a própria aba, as vagas rodam juntas).
- Saída: `~/.sintetica/oficina-gpt/saidas/<id do pedido>/` na VPS; a saída do pedido na fila leva o texto e os caminhos.
- Conta: Google pessoal do Gabriel (`google-pessoal` / `gpt-pessoal` no cofre `painel.acessos`), a mesma do Worker GPT.

## Variáveis (só nomes)
`OFICINA_GPT_CDP`, `OFICINA_GPT_PASTA`; no executor, `EXECUTOR_OFICINA_GPT_BIN`, `EXECUTOR_GPT_TIMEOUT_MIN`, e `gpt` em `EXECUTOR_AGENTES`.

## Instalar na VPS
```bash
sudo apt-get install -y ./google-chrome-stable_current_amd64.deb xvfb x11vnc novnc websockify xdotool fonts-noto fonts-noto-color-emoji
cd /srv/sintetica/sintetica/services/oficina-gpt && npm install --omit=dev
cp deploy/*.service ~/.config/systemd/user/ && systemctl --user daemon-reload && systemctl --user enable --now gpt-tela gpt-chrome gpt-vnc executor-gpt
```
Entrar na conta uma vez: no PC, `ssh -i ~/.ssh/sintetica_vps -N -L 6080:127.0.0.1:6080 sintetica@187.41.108.43` e abrir `http://localhost:6080/vnc.html?autoconnect=1&resize=scale`.
