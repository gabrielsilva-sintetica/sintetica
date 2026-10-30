# Campos novos do cadastro de clientes (C2h) — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code (chat "Painel | Campos novos do cadastro de clientes", aberto pelo "Painel A2A | Controle") · **Projeto/branch:** painel-a2a, `claude/clientes-campos-702c87` (juntada na `main`)

## 1. Estado em uma tela
- **No ar e conferido com o login do Gabriel** (30/10, desktop e celular); capturas em `docs/diario/execucoes/capturas/c2h-no-ar/`. Fly `8946ddb6d209d8`, Vercel `dpl_8qfQHNJJKhAEox58H71FHm6x5Tvt`, main `8a5e432` e seguintes.
- **Banco de produção:** migration `20261030241500_painel_clientes_campos.sql` (`INFRA-C2h-001`).
  - `clients`: `legal_name`, `cnpj`, `city`, `region`, `size`, `competitors`, `tools`, `sources`, `researched_at`.
  - `crm_deals`: `ticket_ref_min_cents`, `ticket_ref_max_cents`, `decision_maker`.
  - Funções com as mesmas assinaturas; `list_clients` e `list_crm` filtram por `city` e `tool`; `list_crm.stages` traz o potencial estimado.
- **Dados das 12 empresas** em produção pelo modo `campos` de `supabase/scripts/clientes_crm_dados.py`, com fonte em cada número; `next_step_at` = prazo da primeira tarefa comercial aberta (só onde estava vazio).
- **API** (`rotas/clientes.rs`): `?city=` e `?tool=`; os pedidos "Atualizar com o Vega" e "Pesquisar com o Vega" gravam o cadastro, o ticket de referência e quem decide.
- **Vega** (`tools/clientes.ts`, guia §9): campos novos e filtros; a rotina `clientes-diario` relê as `sources` de todos os clientes e grava `researched_at`.
- **Telas:**
  - Cliente: ficha da empresa editável, logo abaixo do herói (`FichaDaEmpresa.tsx`); cidade no herói; estimativa, quem decide e atraso no painel do negócio.
  - CRM: cartão com estimativa, quem decide, cidade e atraso; coluna com o combinado e o potencial; gaveta com referência mínima e máxima e quem decide.
  - Carteira e CRM: filtros de cidade e ferramenta pelo `Seletor`.

## 2. Decisões e o porquê
- **Sem validação que bloqueie** (regra do Gabriel): CNPJ é texto livre; listas aceitam texto solto ou objeto e são normalizadas (`_link_list`, `_size`, `_loose_text_list`).
- **CNPJ em dúvida:** os candidatos ficam no `cnpj` separados por " ou ", cada um em `sources` com a fonte, e a dúvida em `metadata.cnpj_duvida`, mostrada na ficha. Ninguém escolhe sozinho.
- **Grupo Colabor:** só um CNPJ apareceu com fonte, 18.191.419/0001-33 (Colabor Consultoria e Treinamento Ltda, Econodata, nome parecido). O CNPJ do Grupo não estava no site, no Drive nem na busca de 30/10. Ficou "a confirmar", com a dúvida anotada.
- **FAENOL:** dois CNPJs, 64.269.898/0001-80 (Doc 00 Contexto) e 12.924.456/0001-27 (cadastro público).
- **Ticket de referência separado do combinado.** Nos prospects com recorrência, `ticket_kind` passou a `monthly`, e a faixa é a mensal da oferta de 28/10; a implantação continua no texto da oferta. A soma da coluna conta 12 meses.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Carimbo de migration ocupado:** a `20261030240000` (Manual de Bordo, de outro chat) já estava no remoto e não estava na main. O `db push` recusaria. A solução foi aplicar por `psql` numa transação e inserir a linha em `supabase_migrations.schema_migrations` (version, name, statements). Antes de escolher o carimbo, rode `migration list`.
- **`run_local.sh` estava quebrado** desde a memória vetorial. Agora usa a imagem `pgvector/pgvector:pg16`, o `local_roles.sql` cria o schema `extensions`, o seed espera `4/12/9` e o `verifica.sql` foi atualizado ao banco de 30/10 (37 tabelas, 36 com RLS, 15 gatilhos e as funções de frota, rádio, WhatsApp e memória).
- **Testes da API:** use um contêiner novo com todas as migrations (`campos-api-pg`, porta 55434, imagem pgvector). O `painel-api-postgres-test` antigo está sem as migrations recentes.
- **Prévia local:** `.claude/launch.json` do worktree (sem commit), com `campos-api` (painel-api.exe com env no scratchpad) e `campos-web` (Next na 3147). A sessão local é o cookie `sintetica_session` em base64url. A prévia trava o `.exe`: pare antes de `cargo test`.
- **Sessão de produção no navegador do app** não fica salva entre chats: pedir ao Gabriel que entre antes da conferência. Enquanto o backend compila, a tela já mostra os campos novos (a API repassa o JSON das funções SQL).
- **`memoria:indexar`** em 30/10: o Gemini recusou o lote de embeddings (0 gravados).
- **Deploy do Fly tirou o Manual de Bordo do ar (v39, ~20:13 UTC de 30/10):** saiu de `8a5e432`, e os commits do Manual de Bordo chegaram à `main` logo depois. `GET /v1/painel/manual-de-bordo` deu 404 até o controle republicar. Regra: `git fetch origin && git merge origin/main` imediatamente antes do `bash infra/deploy.sh`, não só antes do push. A BASE do Vega agora é versionada em `services/agente/base` e o deploy não a remonta.
- **Python pelo Bash:** heredoc grande com acentos falha. Escreva o script com a ferramenta Write e rode `python -X utf8`.

## 4. Como continuar (próximos passos exatos)
1. O Gabriel confirma os CNPJs da FAENOL e do Grupo Colabor. Depois: `gravar_cliente` com o `cnpj` certo e `metadata: {cnpj_duvida: null}`, ou edição na ficha.
2. Nova rodada de campos: editar `CAMPOS` no script, `python -X utf8 supabase/scripts/clientes_crm_dados.py campos > campos.sql` e aplicar com `docker exec -i crm-api-pg psql "$PAINEL_DATABASE_URL" -v ON_ERROR_STOP=1 -q -o /dev/null < campos.sql`.

## 5. Pendências e riscos
- Fora do escopo, por decisão do Gabriel: oportunidade de expansão dos ativos, integrações da seção 1 e rotinas da seção 3 da proposta.
- A rotina diária agora relê as fontes de todos os 12 clientes: o custo do Vega por dia sobe um pouco.
- A migration `20261030240000_painel_manual_de_bordo.sql` está aplicada no remoto e ainda não estava na `main` em 30/10 ~17h. Quem a escreveu precisa fazer o commit.

## 6. Ligações
`[[2026-10-28--claude-code--clientes-crm]]`, `[[2026-10-28--claude-code--clientes-pesquisa]]`, `docs/diario/execucoes/C2h-clientes-campos--MD_EXECUCAO.md`, `docs/integracoes/clientes-pesquisa-oportunidades.md` §2, `docs/ambiente/MUDANCAS_INFRA.md` (INFRA-C2h-001 e 002).
