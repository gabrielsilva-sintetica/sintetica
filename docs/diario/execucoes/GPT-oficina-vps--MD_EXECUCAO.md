# Oficina GPT na VPS — MD de execução

Branch `claude/oficina-gpt-vps-52e9e8` (chat "Oficina GPT na VPS"). Início 2026-10-31. Pedido do Gabriel (pela sessão de controle): homologar o GPT dentro da VPS como ferramenta da frota (documento, edição, código simples e, acima de tudo, imagem), ligado à fila `painel.vps_pedidos` como tipo novo `gpt`. Conta do ChatGPT: a mesma do Worker GPT (Google pessoal, rótulo `gpt-pessoal` / `google-pessoal` no cofre).

## Decisões
- **VPS = Ubuntu 24.04 (Linux), 8 vCPU, 31 GB, sem navegador instalado.** O app oficial do ChatGPT de desktop só existe para Windows e macOS. Caminho grátis escolhido: **ChatGPT web num Chrome persistente** (perfil salvo em disco) numa tela virtual (Xvfb), o mesmo método do Worker GPT no navegador, guiado por código pelo protocolo de depuração do Chrome (CDP, só em 127.0.0.1).
- **Login uma vez, pelo Gabriel:** a sessão do ChatGPT fica no perfil do Chrome da VPS. O primeiro login é feito pelo Gabriel na própria tela da VPS (noVNC por túnel SSH), porque o login do Google numa máquina nova costuma pedir verificação e o agente não digita senha. Depois disso a sessão persiste.
- Fila: agente novo `gpt` em `vps_pedidos`; `ref.tipo` = `documento` | `edicao` | `codigo` | `imagem`. O executor roteia `gpt` para a oficina (motor `gpt`), uma vaga por vez no navegador (trava `gpt`).
- Resultado em arquivo: `~/.sintetica/oficina-gpt/saidas/<id>/` (resposta em `.md`, código extraído, imagens na resolução original). A saída do pedido leva o texto e os caminhos.

## Tópicos
- [x] MD de execução criado
- [x] sistema da VPS visto (Linux; sem Chrome; sudo disponível)
- [ ] Chrome + Xvfb + noVNC na VPS (serviços de usuário)
- [ ] login do ChatGPT (Gabriel, uma vez)
- [ ] oficina `services/oficina-gpt/` (CDP, envio, espera, coleta de texto e imagem)
- [ ] migration do agente `gpt` + API + executor
- [ ] teste real dos quatro tipos pela fila
- [ ] documentação, memória, commit e push

## Achados
