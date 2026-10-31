# Método de eficiência (código antes de IA) e o Spider — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** painel-a2a, `claude/metodo-eficiencia-spider-363e29` (MD de execução: `docs/diario/execucoes/MET-metodo-eficiencia--MD_EXECUCAO.md`)

## 1. Estado em uma tela
- **Feito e testado local, ainda não no ar:** `processo/05_METODO_DE_EFICIENCIA.md` (fundacional, 12 seções); guia curto na BASE (`services/agente/instrucoes/METODO_DE_EFICIENCIA.md`, +4,3 mil caracteres: 381.730 → 386.045); migrations `20261030300000_painel_metodo_de_eficiencia.sql` e `...300500_painel_spider.sql`; sensor do Drive e pré-checagem das rotinas na painel-api (`sensor.rs`, `rotinas.rs`); `tool_names` no uso do agente; `scripts/eficiencia/` (relatório de custo e varredura de saúde); Spider em `agentes/spider/` e `docs/integracoes/spider.md` (candidato).
- **No ar (30/10, Fly v60, INFRA-MET-001 e 002):** migrations `300000`, `300500`, `330000`; pré-checagem das rotinas, sensor do Drive, varredura, relatório, Spider rodando sozinho (ciclo de 15 min, conversa "Spider: ..." para casos que repetem), rituais por worktree, Despachante (`despachar_sugestao`, `lotacao`, multiplicidade), CLI a2a 1.13.0. O chat `spider-arte` pôs a identidade e a teia na galáxia.
- **Depende do Gabriel:** aprovar camada, nome e cor do Spider (está no ar com a recomendação); instalar o cron na máquina do Grok (opcional: o Spider já roda dentro da `painel-api`); higiene das 12 worktrees candidatas.
- **Regras:** as do Gabriel estão na íntegra em `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`; `processo/05` e o guia do Vega não criam regra (só medidas, como está montado e propostas).
- **Não existe ainda:** tela do Spider, gatilho de IA do Spider (fase 2), componente de teia na galáxia.

## 2. Medido em 30/10 (produção, só leitura)
US$ 46,07 em 3 dias; 28 chamadas frias = US$ 30,58 (66%); Opus 89% do gasto; BASE de 33 mil a 214 mil tokens em 2 dias; `tool_names` vazio em 173/173; rotina `clientes-diario` US$ 2,56–3,68 por execução; memória com 48% de embeddings; 3 agentes `busy` sem sinal há 16 h; latência média de pedido a Diretor 22 min; 22 acessos no cofre, 8 no Vault, 0 em texto, 0 chaves no Git.

## 3. Decisões e o porquê
- Spider como **Especialista** (fora da hierarquia, ligado ao Vega), não Diretor: não distribui trabalho e não pode entrar na fila de 22 min. Recomendação, aguarda o Gabriel.
- Spider = código + **Vega vestido** (padrão do Edwin): persona na mensagem, nunca no system, para não criar segunda BASE no cache.
- Pré-checagem com piso de 3 dias em `clientes-diario` (fontes e repositórios ainda não têm sensor): escolha minha, ajustável em `vega_routines.forcar_a_cada_dias`. Pedido do Gabriel de evitar uso desnecessário de IA; R13: só método, sem trava.
- Cor do Spider: prata-aço `#aeb9ca` (verde-água `#5eead4` e azul-céu `#38bdf8` já eram usados na galáxia).

## 4. O que aprendi
- O `verifica.sql` da main já estava desatualizado depois da área Propostas (47 tabelas, 46 com RLS, 17 gatilhos): corrigi junto. A cada migration com tabela/função, atualizar contagens e a lista de funções.
- Sem `psql` no Windows: `pip install --target <scratchpad> "psycopg[binary]"` e conexão com `PAINEL_DATABASE_URL` em modo `default_transaction_read_only=on` para medir produção.
- Teste local do banco com contêiner de nome e porta próprios (cópia do `run_local.sh`), para não colidir com outras sessões.
- Dependência nova `fflate` (Propostas): `npm ci -w @sintetica/agente --include-workspace-root --ignore-scripts` na worktree.
- Variáveis (só nomes): `PAINEL_DATABASE_URL`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`.

## 5. Como continuar
1. Gabriel libera: `npx supabase@2.121.0 db push --db-url "$PAINEL_DATABASE_URL" --yes` (ou `psql -f` das duas migrations); depois `git fetch origin && git merge origin/main` e deploy do Fly (`unset FLY_API_TOKEN`; `infra/deploy.sh`).
2. Medir depois: `node scripts/eficiencia/relatorio-de-custo.mjs --dias 7`; rotina `clientes-diario` do dia seguinte deve registrar `ultimo_precheck` e, sem arquivo novo, não abrir conversa.
3. Instalar o cron (`scripts/eficiencia/README.md`) pelo Grok Machine.
4. Sessão "Central de Comando" (outro chat) lê as funções novas; combinar com ela.

## 6. Ligações
`processo/05_METODO_DE_EFICIENCIA.md`, `docs/integracoes/spider.md`, `agentes/spider/`, `scripts/eficiencia/`, [[2026-10-30--claude-code--cache-e-modelos-do-vega]].
- **Lição do deploy:** `Overlapping method route` só aparece na subida (panic), não no `cargo test`: antes de deploy, procurar rota igual em `rotas/*.rs` (outro chat criou `/spider/teia`); e conferir `git log HEAD..origin/main` imediatamente antes.
