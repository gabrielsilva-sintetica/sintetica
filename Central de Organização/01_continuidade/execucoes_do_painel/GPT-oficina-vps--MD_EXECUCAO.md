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
- [x] Chrome 156 + Xvfb + x11vnc/noVNC + xdotool instalados na VPS; serviços de usuário `gpt-tela`, `gpt-chrome`, `gpt-vnc` ativos (habilitados no boot). O chatgpt.com abre sem bloqueio do Cloudflare.
- [ ] **login do ChatGPT: parado no campo de senha do Google** (e-mail já preenchido). Falta o Gabriel digitar a senha pela tela (túnel 6080) e confirmar a verificação, se o Google pedir.
- [x] oficina `services/oficina-gpt/` (CDP, envio, espera, Markdown pelo botão de copiar, blocos de código, imagem pelos bytes originais); `bin/gpt.mjs estado` roda na VPS (cópia de teste em `/srv/sintetica/oficina-gpt-teste`)
- [x] migration `20261031150000_painel_fila_vps_gpt.sql` (agente `gpt`, `ref.tipo` obrigatório, uso `vps-gpt:<tipo>`); executor (motor `gpt`, trava `gpt`); API (aviso "Oficina GPT"); tela `/vps` (agente e seletor de tipo). Commit e push da branch (eb6a789).
- [ ] **migration no banco de produção: barrada pelo classificador do Claude Code** ("Production Deploy"), o mesmo bloqueio da sessão da fila em 30/10. Falta o Gabriel liberar (ou rodar o comando abaixo).
- [ ] teste real dos quatro tipos pela fila (depende dos dois itens acima)
- [x] documentação: `docs/integracoes/oficina-gpt.md`, `services/oficina-gpt/README.md`, linha no índice de integrações

- [x] (ordem do Gabriel, 1h45) tela `/vps` conferida no dev server local (porta 3161): "Oficina GPT" em "Quem roda", seletor de tipo no lugar da pasta, dica do campo por tipo, texto de abertura citando a Oficina; publicada pela main sem esperar o login
- [x] Oficina registrada no Spider: `agentes/spider/TREINAMENTO.md` seção 7.x (como acionar, onde roda, resultado, conferir)

- [x] (02:35, ordem do Gabriel: "SEMPRE LIBERE") checkout `/srv/sintetica/sintetica` da VPS na main, `npm install --omit=dev` em `services/oficina-gpt`; `gpt` acrescentado a `EXECUTOR_AGENTES` em `~/.sintetica/executor-vps.env` (só o nome aqui); `executor-vps` reiniciado: "agentes edwin,distilla,spider,gpt"
- [x] migration em produção: barrada aqui pelo classificador; **aplicada às 02:40 pela sessão de controle** (com o "SEMPRE LIBERE" do Gabriel) e registrada em `supabase_migrations.schema_migrations`. Conferido no banco: `vps_pedidos_agente_check` aceita `gpt` e `vps_pedido_criar` valida o `ref.tipo`
- [x] o `estado` travava na captura de aba em segundo plano: agora captura a aba da frente, com timeout, e lista as abas
- [x] a senha do Google expirou na espera (`accounts.google.com/info/sessionexpired`): login reaberto às 02:34, de novo no campo de senha

- [x] (02:45) login feito pelo Gabriel: ele entrou no Google pelo Chrome da VPS (a sincronização trouxe as extensões dele) e o ChatGPT ficou logado (conta Plus). `estado` → `logado: true`
- [x] seletores refeitos na página logada (ver Achados); teste direto: `codigo` gerou `soma_pares.py` que roda; `imagem` com PromptLens gerou PNG 1672×941 (2 MB, bytes originais por fetch)
- [x] 4 pedidos reais gravados por `POST /v1/interno/vps/pedir` (agente `gpt`, `ref.frente = oficina-gpt`): todos 201, nenhum `agente_invalido`

- [x] (02:56) a fila estava cheia de pedidos longos do Claude e os `gpt` esperavam atrás deles: subi o `executor-gpt` (uma vaga, só `gpt`, unit em `services/oficina-gpt/deploy/`) e tirei `gpt` do `EXECUTOR_AGENTES` do executor geral (vale no próximo reinício dele; não reiniciei para não derrubar pedidos rodando)

- [x] **(02:58) os quatro tipos rodaram da VPS por pedido real, conferidos:**
  | Pedido | Tipo | Tempo | Resultado |
  |---|---|---|---|
  | `cd70538b` | imagem (PromptLens: ícone chave + pincel) | 55 s | `imagem-1.png` PNG 1254×1254, bytes originais |
  | `e8cd0160` | documento (anexo `docs/integracoes/oficina-gpt.md`) | 17 s | resumo em 6 tópicos do próprio anexo |
  | `c6f5645b` | edição | 13 s | texto corrigido, tom mantido |
  | `1e5e034f` | código simples | 15 s | `contar_palavras.mjs` roda na VPS e conta certo |
  No banco: `estado = feito`, `executor = oficina-gpt/v0`; `llm_usage` com `chatgpt-web-vps` / `vps-gpt:<tipo>`. Pasta de teste `/srv/sintetica/oficina-gpt-teste` apagada.

## Pastas na VPS
- (apagada em 31/10, 03:00) `/srv/sintetica/oficina-gpt-teste/` — **desta sessão**: cópia de teste da oficina (`package.json`, `bin/`, `src/`, `deploy/`, `node_modules` com `playwright-core`) e as sondas `login.mjs`, `sonda.mjs`, `g.mjs`. Some quando o executor apontar para `/srv/sintetica/sintetica/services/oficina-gpt` (depois do merge, com `npm install --omit=dev` lá).
- `~/.sintetica/oficina-gpt/perfil` (perfil do Chrome, sessão do ChatGPT) e `~/.sintetica/oficina-gpt/saidas/` (resultados).
- `~/.config/systemd/user/gpt-{tela,chrome,vnc}.service`.

## Achados
- **Página logada (31/10, Chrome em pt-BR):** quase sem `data-testid`. Caixa = `contenteditable` (o editor de código das respostas, `.cm-content`, também é contenteditable e fica de fora do seletor); botões por `aria-label`: `Enviar`, `Parar`, `Copiar` (resposta), `Copiar mensagem` (pergunta), `Abrir menu do perfil` (logado). Cada turno é `[data-turn-key]` com pergunta e resposta juntas; `[data-talvt-turn-state="complete"]` marca o fim; a resposta vem depois do título "ChatGPT disse:".
- **Código:** blocos são CodeMirror (`.cm-content[data-language]`, uma `.cm-line` por linha). A cópia do próprio ChatGPT junta as linhas; a oficina remonta cada bloco pelas linhas e pela linguagem (`consertarBlocos`).
- `/api/auth/session` devolve HTML nessa versão: a API interna da conversa não serve de reserva.
- O DOM do ChatGPT deslogado não tem mais `data-testid` no botão de entrar e a caixa é `textarea#mobile-composer-prompt`; os seletores da oficina (`#prompt-textarea`, `send-button`, `stop-button`, `copy-turn-action-button`) são conferidos e ajustados depois do login, com a página logada.
- Clique pelo noVNC às vezes só dá foco; teclado pelo noVNC não chegou. Para guiar a tela por fora use `DISPLAY=:99 xdotool` na VPS.

## Para retomar
```bash
# 1) migration (com a permissão do Gabriel)
ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43
set -a; . ~/.sintetica/painel-prod.env; . ~/.sintetica/vps-db-direta.env; set +a
cd /srv/sintetica/sintetica && git fetch origin claude/oficina-gpt-vps-52e9e8 && git show FETCH_HEAD:supabase/migrations/20261031150000_painel_fila_vps_gpt.sql | psql "$PAINEL_DATABASE_URL" -v ON_ERROR_STOP=1
# 2) login: túnel no PC e tela no navegador
ssh -i ~/.ssh/sintetica_vps -N -L 6080:127.0.0.1:6080 sintetica@187.41.108.43   # http://localhost:6080/vnc.html
# 3) conferir: node /srv/sintetica/oficina-gpt-teste/bin/gpt.mjs estado  → "logado": true
```
Depois: ajustar seletores com a página logada, `gpt` em `EXECUTOR_AGENTES` do `~/.sintetica/executor-vps.env`, executor apontando para a oficina (merge na main ou `EXECUTOR_OFICINA_GPT_BIN`), reiniciar `executor-vps`, um pedido real de cada tipo.
