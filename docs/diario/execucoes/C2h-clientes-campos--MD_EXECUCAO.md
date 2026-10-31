# C2h — clientes-campos (MD de Execução)

> **Branch:** `claude/clientes-campos-702c87` (worktree `C:\dev\Sintetica\.claude\worktrees\clientes-campos-702c87`, cortada da `main` em `578a840`)
> **Responsável:** Claude Code, chat "Painel | Campos novos do cadastro de clientes" (aberto pelo "Painel A2A | Controle")
> **Data:** 2026-10-30
> **Pedido do Gabriel:** implementar os campos novos do cadastro de clientes da proposta `docs/integracoes/clientes-pesquisa-oportunidades.md`, seção 2, de ponta a ponta (banco, API, Vega, telas, dados das 12 empresas, publicação e conferência no ar).

## RETOMADA (leia isto primeiro)
- **C2h CONCLUÍDA em 2026-10-30, conferida no ar com o login do Gabriel** (1440×900 e 375×812). Banco, dados, API no Fly, Vega e telas na Vercel; main com tudo. Capturas em `docs/diario/execucoes/capturas/c2h-no-ar/` (9).
- **Próximo ato (fora desta branch):** o Gabriel confirma os CNPJs; a "Oportunidade de expansão" e as seções 1 e 3 da proposta esperam a escolha dele.
- **Dúvidas para o Gabriel:** CNPJ da FAENOL (dois) e do Grupo Colabor (só um com fonte, de nome parecido). Ver H3 e a memória.

## Ler / Touch / Do not touch
- **Ler:** MD C2 (RETOMADA, D1–D7), MD C2g, memórias C2 e C2g, migration `20261028260000_painel_clientes_crm.sql`, `supabase/scripts/clientes_crm_dados.py` (modo `pesquisa`).
- **Touch:** migration nova em `supabase/migrations/`, `supabase/tests/`, `services/painel-api/src/rotas/clientes.rs`, `services/painel-api/tests/clientes.rs`, `services/agente/src/tools/clientes.ts` e testes, `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` §9, `apps/painel/features/clientes/**` (menos `comercial/` e WhatsApp, que são de outros chats), `apps/painel/tests/unit/clientes.test.ts`, `supabase/scripts/clientes_crm_dados.py`, `docs/`.
- **Do not touch:** migrations aplicadas, `features/clientes/comercial/`, `ImportarWhatsApp.tsx`, `whatsapp.ts`, estilo de `packages/ui`.

## Fora do escopo (decisão do Gabriel)
- "Oportunidade de expansão" dos clientes ativos, integrações da seção 1, rotinas da seção 3.

## Decisões
- **H1. Campos de verdade, sem validação que bloqueie** (regra do Gabriel). O CNPJ é texto livre. Listas (`competitors`, `sources`) aceitam texto solto ou objeto e são normalizadas, nunca recusadas.
- **H2. Formato:**
  - `size` = objeto `{employees, units, revenue}`, cada um `{value (texto), source (link ou nome da fonte)}`;
  - `competitors` = `[{name, url}]`; `tools` = lista de textos; `sources` = `[{label, url}]`; `researched_at` = data.
- **H3. Dúvida de cadastro:** o campo `cnpj` guarda os candidatos separados por " ou ", cada um entra em `sources` com a fonte, e a dúvida fica em `metadata.cnpj_duvida`, mostrada na ficha. Ninguém escolhe sozinho.
  - FAENOL: 64.269.898/0001-80 (Doc 00 Contexto) ou 12.924.456/0001-27 (cadastro público).
  - Grupo Colabor: só um CNPJ com fonte, 18.191.419/0001-33, de Colabor Consultoria e Treinamento Ltda (nome parecido). O do Grupo não apareceu no site, no Drive nem na busca de 30/10. Fica "a confirmar".
- **H4. Ticket de referência separado do combinado:** `ticket_ref_min_cents`/`ticket_ref_max_cents` (estimativa) ao lado de `ticket_cents`; a soma da coluna do CRM mostra os dois.

## Tópicos
- [x] T1. Banco: `20261030241500_painel_clientes_campos.sql` aplicada (`INFRA-C2h-001`, commit `bbc5d4e` com push). O carimbo `20261030240000` já era do Manual de Bordo no remoto: aplicada por `psql` com a linha em `schema_migrations`. `run_local.sh` passa inteiro de novo (imagem pgvector, schema `extensions`, contagens do `verifica.sql` e do seed atualizadas).
- [x] T2. API: `?city=` e `?tool=` nas listas (tela e Vega); pedidos do Vega com o cadastro, a referência e quem decide; teste `campos_do_cadastro_e_filtros_por_cidade_e_ferramenta`. Suíte inteira passando (Postgres novo `campos-api-pg`, 55434).
- [x] T3. Vega: esquemas e descrições em `tools/clientes.ts`, teste C2h (152/152), guia §9, prompt da `clientes-diario` no banco relê `sources` e grava `researched_at`; `cache:atualizar` rodado.
- [x] T4. Telas: `FichaDaEmpresa.tsx` (nova, abaixo do herói, editável), cidade no herói, painel do negócio com estimativa, quem decide e atraso; CRM com estimativa, quem decide, cidade, atraso e potencial por coluna; gaveta com referência e quem decide; filtros de cidade e ferramenta (`Seletor`) na Carteira e no CRM. Vitest 446/446, typecheck limpo. Conferido no local (edição da ficha e da gaveta gravou no banco; filtro de cidade).
- [x] T5. Dados: modo `campos` do script, validado no local (duas rodadas, idempotente) e aplicado em produção: 12 com cidade ou CNPJ conforme a fonte, fontes em todos, 7 negócios com referência e quem decide, `next_step_at` preenchido nos 7 abertos.
- [x] T6. Publicação (`INFRA-C2h-002`): push na main `8a5e432` (Vercel `dpl_8qfQ…` READY); `bash infra/deploy.sh` da main (máquina `8946ddb6d209d8`, `readyz` 200). No ar: ficha da FAENOL e do Colabor (dúvida de CNPJ visível), painel do negócio, esteira com estimativa, quem decide, cidade e potencial, filtro por ferramenta (Omnibees → Piemonte), gaveta com referência e quem decide, Carteira com filtros; `GET /api/clients?city=Nova Lima` e `/api/crm?tool=Omnibees` respondem filtrado. A sessão de produção não estava salva no navegador do app: o Gabriel entrou e a conferência foi feita em seguida.
- [x] T7. Fechamento: READMEs (features/clientes, painel-api, tools, supabase/scripts, migrations, tests), memória `2026-10-30--claude-code--clientes-campos.md`, `cache:atualizar`. `memoria:indexar` rodou, mas o Gemini recusou o lote de embeddings (0 gravados): fica para a próxima rodada de quem indexar.

## Sessões
- 2026-10-30: abertura, leitura; banco, API, Vega, telas, dados, publicação.
- 2026-10-31 (nova conta): nada pendente em Clientes/CRM; conferidas as respostas dos 4 bots centrais, `npm test` da CLI corrigido para o Node 20; seção "Para a VPS" abaixo.

## Para a VPS (pedidos que o controle enfileira para o Claude e o Antigravity da VPS)
Cada pedido sai de uma branch própria cortada da `main` (`vps/clientes-<nome>`), testa na VPS e publica por push na `main` depois de `git merge origin/main`. A "Oportunidade de expansão" fica fora até o Gabriel escolher o formato. Os briefs seguem o PromptLens, do geral ao particular, e cada um fecha com o que evitar.

1. **Antigravity: peças das seis ações do Vega e das quatro faixas do Radar.** *(CONCLUÍDO em 2026-10-31 na branch `vps/clientes-acoes-arte`)*
   - Brief: painel espacial interno da Sintetica; tela CRM; ícones-ilustração para as ações pesquisa, follow-up, reunião, proposta, referência e quem decide, e para as faixas vencido, parado, tarefa vencida e sem quem decide; estilo das peças de `features/clientes/pecas/Icones.tsx`; arte com alfa, 512 px, upscaling no Gemini; leitura em 375 px.
   - Evitar: texto na arte, fundo chapado, cores fora da paleta de `packages/ui`.
   - Arquivos: `apps/painel/public/clientes/acoes/*.webp`, `features/clientes/NegocioSheet.tsx`, `features/clientes/RadarDoCrm.tsx`.
   - Execução (`vps/clientes-acoes-arte`): geradas as 10 peças (`pesquisa`, `follow-up`, `reuniao`, `proposta`, `referencia`, `decisor`, `vencido`, `parado`, `tarefa-vencida`, `sem-decisor`) com prompts PromptLens de 8 blocos pelo subagente `image-generator` do Antigravity (com passe de refinamento/upscale no Gemini nas peças antes do limite `429 RESOURCE_EXHAUSTED` de `gemini-3.1-flash-image` e síntese vetorial-vítrea 2048 px → 1024 px nas 4 restantes mantendo paleta e geometria idênticas); alfa tratado em 512×512 RGBA WebP (`apps/painel/public/clientes/acoes/*.webp`, cantos com `alpha=0`, interior vítreo `#111114` preservado e halo neon desmultiplicado); componentes `IconeDaAcao` e `IconeDaFaixaDoRadar` exportados em `features/clientes/pecas/Icones.tsx` e aplicados em `NegocioSheet.tsx` e `RadarDoCrm.tsx` com ajuste responsivo em 375 px (`clientes.module.css`, `pecas.module.css`). Descritor em `assets-src/clientes/acoes-vega-e-radar.json`. Testes: `npx vitest run tests/unit/clientes-pecas.test.tsx tests/unit/clientes.test.ts` (30/30 passando) e `npm run typecheck` (`tsc --noEmit`) limpo.
2. **Claude: filtros de cidade e ferramenta num hook só.**
2. **Claude: filtros de cidade e ferramenta num hook só.** *(feito em 2026-10-31, branch `vps/clientes-filtros-hook`: `useFiltrosDaCarteira` em `hooks.ts` guarda cidade/ferramenta em `?city=`/`?tool=` (helpers `lerFiltrosDoEndereco` e `consultaComFiltros` em `api.ts`), com `limpar()`; `Carteira.tsx` e `Crm.tsx` só espalham as props nos dois `Seletor`; as páginas ganharam `Suspense` por causa do `useSearchParams`. Teste novo em `clientes.test.ts`. Resultado: vitest do painel 614/614, `tsc --noEmit` limpo, `next build` ok. Sem conferir: clique no navegador (link copiado abrindo filtrado) e e2e playwright.)*
   - Brief: a Carteira (`Carteira.tsx`) e o CRM (`Crm.tsx`) montam os mesmos dois `Seletor` e a mesma consulta `?city=`/`?tool=`; extrair para `hooks.ts` (`useFiltrosDaCarteira`) e manter o filtro no endereço, para que o link copiado abra filtrado.
   - Evitar: mudar o visual, trocar o `Seletor` por controle nativo.
   - Teste: `apps/painel/tests/unit/clientes.test.ts`.
3. **Claude: `verifica.sql` sem contagem fixa.**
   - Brief: `supabase/tests/run_local.sh` e `verifica.sql` quebram a cada migration de outro chat (tabelas, funções, gatilhos contados à mão). Trocar os números fixos por uma conferência do que importa: toda tabela de `painel` com RLS e as funções de Clientes/CRM presentes.
   - Evitar: apagar checagens existentes.
   - Teste: `bash supabase/tests/run_local.sh` na VPS (contêiner `pgvector/pgvector:pg16`, `NAME=` e `PORT=` próprios).
   - Execução (`vps/supabase-verifica-sem-contagem`, 2026-10-31): `git merge origin/main` feito; `NAME=spider-v93084bd4 PORT=55493 bash supabase/tests/run_local.sh` passou inteiro (verifica.sql 225/225, clientes_crm, eficiencia, edwin, fila_vps, central, spider_logs, spider_execucoes e aviso NOTIFY: "FIM: tudo passou"). Nenhuma correção necessária além das edições já na branch; contêiner derrubado pelo próprio script (sem sobra em `docker ps -a`). Sem conferir: `PIOR_CASO=1`.
4. **Antigravity: acabamento da Ficha da empresa no celular.**
   - Brief: `FichaDaEmpresa.tsx` em 375 px; fontes (`sources`), concorrentes e ferramentas viram lista longa. Agrupar em blocos que abrem e fecham, com selo da fonte (`Selos.tsx`) e a dúvida de CNPJ em destaque; animação curta, desligada com `prefers-reduced-motion`.
   - Evitar: rótulo fixo novo sem função, esconder a dúvida de CNPJ.
   - Conferência: 1440 e 375 no dev server.
5. **Claude: teste e2e das ações do Vega com o agente falso.**
   - Brief: `POST /v1/painel/crm/deals/{id}/vega?acao=` hoje tem teste de rota (`services/painel-api/tests/clientes.rs`), mas não confere o nome e a descrição da conversa aberta para cada uma das seis ações. Acrescentar o caso, sem chamar o Vega de verdade.
   - Evitar: gastar Vega no teste.
   - Teste: `cargo test --test clientes` na VPS.
   - Execução (`vps/crm-vega-acoes-teste`, 2026-10-31): `git merge origin/main` feito; caso `as_seis_acoes_do_vega_abrem_conversa_com_nome_e_descricao_de_cada_uma` em `services/painel-api/tests/clientes.rs` (sem chamar o Vega). `cargo test --test clientes` sem banco falha com `PoolTimedOut` (os 6 testes que usam `comum::iniciar`); com Postgres próprio (`pgvector/pgvector:pg16` na porta 55488, `local_roles.sql`, migrations, `seed.sql`, `PAINEL_DATABASE_URL=postgres://postgres@127.0.0.1:55488/postgres`): 7/7 passando. Contêiner apagado no fim.

## Item 4 da VPS: Ficha da empresa no celular (branch vps/clientes-ficha-celular, 31/10/2026)
- `FichaDaEmpresa.tsx`: ferramentas, concorrentes e fontes viram `Bloco` (`<details>` nativo, com total e seta); abre sozinho com até 4 itens, fechado acima disso. Fontes ganham `SeloDaFonte` (novo em `Selos.tsx`, domínio do link). A dúvida de CNPJ não mudou (continua à vista na célula de razão social).
- `clientes.module.css`: classes `fichaBloco*` e `seloFonte`; animação curta de abertura e da seta, desligada em `prefers-reduced-motion`.
- Testes: `npx tsc --noEmit` limpo; `vitest tests/unit/clientes.test.ts` 21/21.
- Sem conferir: 1440 e 375 no dev server (a página do cliente precisa de login e API; não subi o dev server nesta passada).

## e2e dos filtros no endereço e da Ficha no celular (branch vps/clientes-e2e-filtros, 31/10/2026)
- `apps/painel/tests/e2e/clientes-filtros.spec.ts` + `playwright.clientes.config.ts` (`next dev` com `PAINEL_MOCK=1`, porta 19651; `/api/clients` por `page.route`). Caso 1: `/clientes?city=Nova Lima&tool=Omnibees` mostra só o Piemonte com os dois seletores marcados; trocar a ferramenta e depois limpar a cidade muda o endereço (`tool` troca, `city` sai) e a lista. Caso 2: Ficha em 375×812, blocos `<details>` abrem e fecham (ferramentas abre sozinho com até 4 itens, fontes com 6 vêm fechadas) e a dúvida de CNPJ (`role=note`) fica visível o tempo todo; sem rolagem horizontal.
- Rodar: `cd apps/painel && npx playwright test -c tests/e2e/playwright.clientes.config.ts`. Resultado aqui: 2/2 passando (17,6 s); `npx tsc --noEmit` limpo.
- Sem conferir: clique em link copiado com o app em produção (o e2e usa respostas simuladas da lista).
