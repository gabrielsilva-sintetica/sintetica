# Oficina GPT (ChatGPT na VPS)

Ferramenta da frota para **documento, edição, código simples e, acima de tudo, imagem**, rodando na VPS (não no PC do Gabriel). Código: `services/oficina-gpt/`. MD de execução: `docs/diario/execucoes/GPT-oficina-vps--MD_EXECUCAO.md`.

## Como funciona
1. Pedido na fila `painel.vps_pedidos` com `agente = 'gpt'` e `ref.tipo` = `documento` | `edicao` | `codigo` | `imagem` (migration `20261031150000`). Opcional: `ref.arquivos` = caminhos na VPS para anexar.
2. O executor próprio da Oficina (`executor-gpt`: o `executor-vps` com `EXECUTOR_AGENTES=gpt` e três vagas) reivindica e roda `services/oficina-gpt/bin/gpt.mjs rodar`; cada pedido abre a própria aba no mesmo Chrome, e as três rodam juntas (testado em 31/10: três imagens ao mesmo tempo, 33–36 s cada). Mais vazão: subir `EXECUTOR_PARALELO` na unit. O executor geral fica com `edwin,distilla,spider`: assim um pedido de imagem não espera atrás dos pedidos longos do Claude Code.
3. A oficina abre uma conversa nova no ChatGPT do Chrome persistente (perfil salvo, tela virtual `:99`, CDP em 127.0.0.1:9223), anexa, envia e espera terminar.
4. Resultado em arquivo, em `~/.sintetica/oficina-gpt/saidas/<id>/`: `resposta.md` (Markdown pelo botão de copiar do ChatGPT), um arquivo por bloco de código (`codigo`/`edicao`) e `imagem-N.<ext>` na resolução original (bytes baixados dentro da página, com a sessão; reserva: canvas no `naturalWidth`). A largura × altura é lida nos próprios bytes.
5. A conclusão grava a saída (texto + caminhos) e o uso em `llm_usage` com `model = 'chatgpt-web-vps'` e `purpose = 'vps-gpt:<tipo>'`, custo 0 (assinatura). A tela `/vps` mostra o agente "Oficina GPT" e cria pedido com o seletor de tipo.

## Pedir
- Tela: `/vps` → "Quem roda: Oficina GPT" → tipo → título e pedido.
- API: `POST /v1/painel/vps/pedidos` com `{ "agente": "gpt", "titulo": "...", "prompt": "...", "ref": { "tipo": "imagem" } }`.
- Imagem: prompt no método PromptLens (8 blocos em linha única, do geral ao particular, fecha com o que evitar).

## Por que web e não o app de desktop
O app oficial do ChatGPT de desktop existe para Windows e macOS, não para Linux; a VPS é Ubuntu 24.04. O ChatGPT web num Chrome real (não headless) com perfil persistente é grátis, usa a mesma conta do Worker GPT e mantém a sessão entre reinícios.

## Login
Uma vez, pelo Gabriel, na tela da VPS (noVNC por túnel SSH, porta 6080): "Continue with Google" com a conta pessoal (`google-pessoal` no cofre). O agente leva até o campo de senha; a senha e a verificação do Google são do Gabriel. `node bin/gpt.mjs estado` diz se está logado.

## Variáveis (nomes)
`OFICINA_GPT_CDP`, `OFICINA_GPT_PASTA`, `EXECUTOR_OFICINA_GPT_BIN`, `EXECUTOR_GPT_TIMEOUT_MIN`, `EXECUTOR_AGENTES`.
