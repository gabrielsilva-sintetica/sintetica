# IOCUS Admin: remodelagem visual pela frota da VPS — MD de execução

> 31/10/2026. Pedido do Gabriel: "aplicar toda a lógica que aprendeu aqui de frontend para melhorar muito o frontend do Admin da IOCUS Park. Criar os chats na conta Claude do VPS, executar as melhorias, gerar os elementos e animações; tudo deve seguir o brandbook da IOCUS, no estilo do WebApp e site; pode mexer em tudo e remodelar, desde que nenhuma função se perca. NENHUMA FUNÇÃO PODE PARAR DE FUNCIONAR." Depois do resultado: mandar tudo ao Spider e à Distilla.

## Onde está
| O quê | Onde |
|---|---|
| Repositório | `github.com/iocusapp/iocus` (conta `iocusapp`), clone na VPS em `~/build/iocus-admin/repo` |
| Credencial do Git na VPS | `~/build/.iocus-gh.env` (token do `gh` da conta iocusapp, permissão 600); apagar ao fim |
| Orquestrador | `~/build/iocus-admin/orquestrador.sh`, sessão tmux `iocus-admin`; log `~/build/iocus-admin/logs/orquestrador.log` |
| Briefs (PromptLens, 6 blocos) | `~/build/iocus-admin/briefs/` (cópia de trabalho no scratchpad da sessão) |
| Branch de integração | `feat/admin-remodelagem` (worktree `~/build/iocus-admin/wt-integracao`) |
| Bancada de teste | `~/build/iocus-admin/bancada/` (Supabase + backend locais, Playwright, capturas antes/depois) |

## Chats (Claude Code da VPS, assinatura)
| Onda | Chat | Branch | Modelo |
|---|---|---|---|
| 1 | IOCUS Admin · Fundação visual (tokens do brandbook, casca, componentes ui, login, início, animações) | `feat/admin-remodelagem-fundacao` | opus |
| 1 | IOCUS Admin · Bancada de teste (stack local + roteiro de todas as rotas) | `feat/admin-remodelagem-bancada` | sonnet |
| 2 | IOCUS Admin · Telas: Operação (PDV, check-in, pulseiras, participantes, ingressos, vendas, reservas, NFC) | `feat/admin-remodelagem-operacao` | opus |
| 2 | IOCUS Admin · Telas: Festas e Atendimento (festas, atendimento, leads, clientes, restaurantes) | `feat/admin-remodelagem-festas` | opus |
| 2 | IOCUS Admin · Telas: Gestão e Resultados (resultados, financeiro, DRE, configurações, equipe, auditoria) | `feat/admin-remodelagem-gestao` | opus |
| 3 | IOCUS Admin · Integração e conferência (merge da main, coesão, bancada antes × depois) | `feat/admin-remodelagem` | opus |

Retomar um chat: `claude --resume <sessão>` na pasta da worktree (sessões em `logs/<slug>.sid`).

## Linha de base (main 62a314e, 31/10)
`npm ci`, `tsc --noEmit`, `npm test` (0 falhas) e `next build` verdes na VPS.

## Reversão (pedido do Gabriel: "MD de toda modificação para facilitar undeploy/voltar versão")
- Durante: cada chat grava `admin/docs/remodelagem/REGISTRO_<slug>.md` (commit, arquivos, o que mudou, como voltar); o orquestrador grava cada merge em `~/build/iocus-admin/REGISTRO_ORQUESTRADOR.md`.
- No fim: o chat de Integração junta tudo em `admin/docs/remodelagem/REGISTRO_DE_MUDANCAS.md` (voltar tudo, voltar por área, tabela de commits).
- Partida: `main` em `62a314e`. Produção do Admin (Vercel `iocus-admin-alpha`) **não é tocada** pela frota; o check-up do Gabriel é no Preview da branch.

## Onde o Admin é publicado (conferido 31/10)
Produção: **Vercel**, time `iocus`, projeto `iocus-admin-alpha` (`admin.iocuspark.com.br`), deploy automático a cada push na `main`; cada branch do GitHub ganha um **Preview** (status "Vercel – iocus-admin-alpha" no commit). O `admin/fly.toml` é legado (o app `iocus-admin` do Fly não responde).
- Check-up do Gabriel: push da branch `feat/admin-remodelagem` → link do Preview (pegar em `gh api repos/iocusapp/iocus/commits/<sha>/status`). Produção intocada.
- Publicar: mesclar o PR na `main` (a Vercel publica sozinha).
- Voltar: na Vercel, *Instant Rollback* para o deploy de produção anterior (o de `62a314e` ou o último antes do merge), ou `git revert -m 1 <merge>` e push na `main`.

## Diário
- 06:25 UTC: orquestrador no ar; Fundação e Bancada começaram.
- 06:32 UTC: novo pedido (alto nível, elementos gerados, registro de reversão, sem parar). Orquestrador v2: Fundação e Bancada retomadas com o adendo; entrou o chat **IOCUS Admin · Ateliê de elementos** (`feat/admin-remodelagem-elementos`, opus: SVG à mão, Oficina GPT/agy para imagem rica, Real-ESRGAN da VPS); reparo automático quando a verificação fica vermelha.
- 06:50 UTC: Fundação concluída e mesclada (8 commits, 75 arquivos; tsc, 491 testes, build verdes). Contrato `admin/docs/DESIGN_REMODELAGEM.md`: navy `#011627` + verde neon com tinta `#007A3D` no claro (AA), Outfit no lugar da Gilroy paga, Knicknack nos destaques, cores do Tailwind remapeadas para a marca (as telas herdam sem edição). Login conferido por mim no navegador (1440 e 375): bom.
- 07:48 UTC: Ateliê (19 ilustrações, fundos, padrões, animações; manifesto `admin/public/brand/ELEMENTOS.md`), Operação, Festas e Atendimento, Gestão e Resultados e Bancada concluídos, verdes e mesclados sem conflito.
- 08:31 UTC: Integração concluída: `tsc` limpo, 498/498 testes, lint sem erro novo, build ok; bancada `depois` × `antes`: 50/50 rotas, 64/64 fluxos, 0 achados novos. Registro consolidado `admin/docs/remodelagem/REGISTRO_DE_MUDANCAS.md`; README `admin/docs/remodelagem/README.md`.
- Push da branch `feat/admin-remodelagem` (`8372b95`) no GitHub da IOCUS; preview Vercel `success`: https://iocus-admin-alpha-jlye3i7np-iocus.vercel.app (proteção do time: entrar com a conta da Vercel da IOCUS). **Não mesclada; produção intocada.**
- Método salvo: Distilla (`toolkits/remodelagem-pela-vps/`, `memorias/APLICACOES.md`) e Spider (`TREINAMENTO.md` §7.x). Memória `docs/memorias/2026-10-31--claude-code--iocus-admin-remodelagem.md`.
- Publicado após o check-up do Gabriel ("Publicar"): PR https://github.com/iocusapp/iocus/pull/239 mesclado na `main` (commit de merge `fbdb980`); deploy de produção da Vercel `success`; `admin.iocuspark.com.br` conferido no navegador (login novo, sem erro no console). Voltar: Instant Rollback da Vercel ou `git revert -m 1 fbdb980`.

## Check-up pós-publicação e Planta dos salões (31/10, tarde)
- Check-up (chat "IOCUS Admin · Check-up completo pós-publicação", branch `fix/admin-checkup`): 930 cliques, 144 formulários, 87 GETs de produção sem login. 16 achados, **todos pré-existentes** (nenhum da remodelagem); 10 corrigidos no Admin (restaurantes, vínculo de lead, cardápio de festa, is_self no PDV, fuso). Relatório `admin/docs/remodelagem/CHECKUP_2026-10-31.md`; achados em `~/build/iocus-admin/checkup/ACHADOS.md`.
- Backend (chat "IOCUS Backend · Correções do check-up", branch `fix/backend-checkup`, tmux `iocus-backend`): saúde apagada no PUT de cliente, CPF sem telefone, membro excluído que volta, reembolso em dinheiro marcado como gateway. Publica sozinho no Fly `iocus-alpha` a cada push na main que toque `backend/`: só com OK do Gabriel.
- Planta dos salões (frota em `~/build/iocus-admin/eventos/`, orquestrador reaproveitado; Motor, Dados, Ateliê → Tela): vira a visualização de Salões e Mesas (`/parties/halls`, `/parties/tables`, Lista mantida). Regra real: junta salões vizinhos até a capacidade cobrir os convidados (não existe "acima de 7 usa 2"). Docs `admin/docs/planta/`.
- Branch `feat/admin-planta` (`8ab2ba0`) = planta + correções do check-up mescladas; tsc limpo, 596/596 testes, build ok; preview https://iocus-admin-alpha-a4xhjn84p-iocus.vercel.app. **Não mesclada; aguarda OK.**
- Publicado após o OK do Gabriel: PR https://github.com/iocusapp/iocus/pull/240 mesclado (merge `e827113`), Vercel produção `success`; rotas da planta respondem e Salões redireciona ao login sem erro de console. Voltar: `git revert -m 1 e827113` ou Instant Rollback. O "Admin CI" do GitHub Actions falha em todos os jobs sem passo falho desde pelo menos 28/10 (antes da remodelagem): é do Actions da conta, não do código (tsc/testes/build verdes na VPS).

## 01/11/2026 — Eventos em 6 páginas, NFC, check-up 2 e regressão (tudo na VPS, tudo na main, sem PR)
- **Publicado na main da IOCUS (conta `iocusapp`), topo `d38959a`, Vercel `success`:** Eventos em 6 páginas (Check-in com busca por nome, Reservas + Agenda, Mapa, CRM, Faturamentos, Parâmetros; rotas antigas redirecionam), NFC, check-up 2 e polimento imersivo. 22/22 rotas conferidas em produção sem login. Docs em `admin/docs/eventos/` e `admin/docs/nfc/`.
- **NFC em produção:** migration aditiva `20261031120000_add_nfc_devices_stations.sql` aplicada à mão no Supabase de produção antes do push (4 tabelas: `nfc_devices`, `park_stations`, `nfc_operations`, `wristband_location_events`) e registrada em `schema_migrations`; backend `/api/v1/nfc/*` no ar (401 sem login). **Pendente de pessoas:** gerar o instalador novo do agente num Windows (`nfc-agent/scripts/build-installer.ps1`) e conferir no balcão (roteiro em `admin/docs/nfc/NFC_MELHORIAS.md` §7).
- **Check-up 2** (`checkup/ACHADOS2.md`): corrigido no Admin o ALTO da Agenda (troca de dia/aba/filtro não mudava a tela no build de produção, causa: `<Link>` com prefetch para o próprio caminho + `router.replace`; commit `0a7db19`), "Nova Regra" de restaurante só com ativos, filtros de `/leads`, fonte Outfit local. Só registrados (backend): excluir membro que convidou outros (500), `/team` com membro apagado no GoTrue (503), Grafana (falta `NEXT_PUBLIC_GRAFANA_ERRORS_URL` no deploy).
- **Regressão de integrações** (`checkup/ACHADOS3.md`, `admin/docs/eventos/REGRESSAO.md`): contrato Admin × backend, pagamentos por webhook simulado, totem de Avatar e NFC com agente fictício. **Achado do totem (pré-existente, backend):** `POST /visits/{id}/avatar/slots/{1..3}` dá 500 porque o INSERT não preenche `storage_path` (NOT NULL); o caminho por identidade funciona. Também: reserva em nome de cliente exige só `is_staff()` (decisão do dono), 405/422 fora do envelope I4, webhook Pagar.me não provável sem chave. Chat **IOCUS Backend · Correções 2** (`fix/backend-checkup2`, tmux `iocus-backend2`) corrige totem, exclusão de membro e envelope; publica o controle depois.
- **Vercel e o publicador:** o publicador contínuo (merge na main a cada 2 min) estourou o limite de builds da conta (`Deployment rate limited — retry in 24 hours`, `?upgradeToPro=build-rate-limit`); o site ficou no último deploy bom até o limite renovar e `d38959a` publicar. Publicar em lote, não a cada 2 min.
- **Armadilhas desta jornada:** sessões da VPS morreram com "Exit code 137" (as cinco compilações ao mesmo tempo; o orquestrador reinicia e retoma); o orquestrador só mescla na ordem da lista (um chat pronto fica atrás de outro lento: mesclar à mão); `pkill -f` com o padrão na própria linha do `ssh` mata o shell remoto (255); `node_modules` ligado por atalho quebra o build do Turbopack; o checkout compartilhado da Sintetica pode mudar de branch por outro chat (usar worktree temporária para publicar na `main`).
- **Usuário do Git por projeto:** IOCUS = `iocusapp` (`gh auth switch --user iocusapp`), Sintetica = `gabrielsilva-sintetica`; trocar a cada projeto.
