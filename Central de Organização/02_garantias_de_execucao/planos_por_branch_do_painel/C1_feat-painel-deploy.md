# C1 — feat/painel-deploy

```
ID: C1            Onda: C (depois do merge da onda B)            Ferramenta: Claude Code (worker/Sonnet; manager nas decisões de infra)
Branch: feat/painel-deploy    Slug: painel-deploy    ref_commit: ponta de `origin/main` depois do merge da onda B
Depende de: A2 (banco no ar), A3, A4, A5 (e B1–B3) mergeadas      Libera: o painel no ar e o primeiro packet de ponta a ponta
Natureza: INFRA VIVA — fly.toml, secrets, variáveis e deploy sobem com commit e push na hora.
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Pôr o painel no ar: backend sempre ligado no **Fly** (conta da Sintetica), interface na **Vercel** (time Sintetica Solutions), segredos nos lugares certos, chave `painel-prod` da API do Claude, e um teste de ponta a ponta.

## Pendências do Gabriel (pergunte antes de criar; uma pergunta por recurso)
1. Fly: confirmar a **conta/organização da Sintetica**, **um app só** com dois processos, API e agente, de preferência na mesma máquina (sugestão de nome: `sintetica-painel`), região `gru` (São Paulo), tamanho das máquinas e custo mensal estimado.
2. Vercel: projeto no time **Sintetica Solutions**, nome (sugestão: `sintetica-painel`), domínio inicial `*.vercel.app`. **Domínio próprio e DNS só com autorização expressa** (mexer em DNS é último recurso, com registro).
3. API do Claude: criar a chave `painel-prod` no workspace Painel A2A (Console, navegador logado) e guardá-la **direto** em `fly secrets` — o Gabriel roda o comando ou você roda lendo de um arquivo local, sem imprimir.
4. Usuário do painel: o Gabriel digita a senha no terminal ao rodar `painel-api criar-usuario`.

## Ler (exatamente)
- `docs/integracoes/{painel-api,agente,painel-web,supabase}.md`, `docs/ambiente/ENV_E_CHAVES.md`, `painel/contratos/08`
- `a2a/02_referencia_stack_k2con_para_o_painel.md` (Fly, Vercel — comandos e a regra do `--global-config` da Vercel)
- Somente leitura: `C:\dev\K2CON\docs\ambiente\INFRAESTRUTURA.md` e os `fly.toml` de `C:\dev\K2CON\services\`

## Touch
`infra/**` (`fly.toml`, `Dockerfile` único que reúne o binário Rust e o serviço Node, `vercel.json` se preciso, `README.md`, scripts de deploy sem segredo) · `docs/ambiente/**` (acrescentar) · `docs/integracoes/{fly,vercel}.md`.
## Do not touch
Código dos serviços e do app (se um deploy exigir mudança de código, registre e devolva à branch dona), qualquer recurso da K2CON ou de cliente.

## Invariantes
- Fly: `min_machines_running = 1`, sem auto-parada, checagem de saúde em `/readyz`; **o app do painel é separado de tudo que é de cliente**.
- Vercel: CLI **sempre** com `--global-config C:\Users\Gabriel\.vercel-sintetica --scope sintetica-solutions` (o login padrão do computador e o conector global são da Áurea: **não usar**). Variáveis sensíveis marcadas como sensíveis.
- Segredos só por `fly secrets set` / env sensível da Vercel / Vault; valor nunca impresso, logado ou escrito em arquivo versionado. `PAINEL_INTERNAL_KEY` e `PAINEL_PROXY_KEY` gerados na hora, guardados nos dois lados.
- Toda mudança de servidor, variável ou deploy: `MUDANCAS_INFRA.md` + commit + push imediatos.

## Tópicos
- **T1** Perguntas acima; verificar `flyctl` logado na conta certa (sem trocar login de outras contas).
- **T2** `infra/` com um `fly.toml` (dois processos no mesmo app; entre eles, `localhost` ou `.internal`; escolha a forma mais barata que mantenha os dois sempre ligados), health checks, volumes não necessários; scripts `deploy-api`, `deploy-agente`, `deploy-web` (leem o ambiente, nunca contêm valores).
- **T3** Secrets no Fly (banco, chave interna, sessão, Anthropic `painel-prod`) e variáveis da Vercel (`PAINEL_API_URL`, `PAINEL_PROXY_KEY`); registrar no `REGISTRO_DE_CHAVES.md` (a chave nova, datas, local) **sem o valor**.
- **T4** Deploy do backend, criação do usuário do painel, deploy da interface, ajuste de CSP/domínios.
- **T5** Teste de ponta (aceite abaixo) e medição de custo mensal real estimado; atualizar `INFRAESTRUTURA.md`.
- **T6** Plano de retorno (rollback) e checklist de rotação (`painel-dev` até 2026-11-20).

## Aceite
| id | verificação |
|---|---|
| C1-1 | `GET /healthz` e `/readyz` do Fly respondem 200 (comando) |
| C1-2 | Login na URL da Vercel funciona; cookie `HttpOnly`/`Secure`; URL do Fly não aparece em nenhuma resposta ao navegador (teste) |
| C1-3 | Evento enviado com o CLI `a2a` (token de teste, escopo mínimo) aparece no centro de comando em < 2 s (captura) |
| C1-4 | Mensagem no chat → resposta em streaming → ferramenta de leitura → cache lido na 2ª mensagem; custo da sessão de teste ≤ US$ 0,50 (registro) |
| C1-5 | Comando criado no painel é recebido pelo CLI `a2a` por long polling e confirmado (teste) |
| C1-6 | Nenhum segredo no Git (`grep`) e `git status` limpo, push feito (hash informado) |
| C1-7 (humano) | O Grok Bot registra e envia um evento real (A7-7) |
