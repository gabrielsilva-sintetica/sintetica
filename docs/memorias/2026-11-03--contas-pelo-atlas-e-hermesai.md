# Seção Contas, Atlas que adiciona conta e a conta da HermesAI (03/11/2026)

Ordem do Gabriel: "esse processo de adicionar contas precisa se tornar mais fácil, então acho que é bom já criar uma seção específica no painel para isso, que use do Atlas" e "vamos adicionar também a conta de API da HermesAI, que tem acesso a muitos créditos de API; por isso, vamos novamente revisar os agentes que vão rodar em cada API. Inicialmente, vamos criar agentes novos nessa nova conta de API, não vamos duplicar agentes para ela".

## O que existe (publicado e testado em 03/11)
- **Tela `/contas`** (só admin e `acesso_creditos`, item "Contas" no menu): contas por tipo (APIs de modelo, Workers de navegador, VMs e Colab, assinaturas, outros), estado, vagas aguardando login, quem usa, gasto e saldo estimado; botões Testar de novo, Colar chave, Login feito / Marcar como ativa; área "Agentes por conta" (hoje + PROPOSTA). Código `apps/painel/features/contas/`.
- **Assistente "Adicionar conta"** (gaveta, 4 passos): serviço do catálogo → dados e credencial → revisão (modo "só testar") → resultado do Atlas. O segredo vai só ao cofre `painel.acessos` (Vault) pela painel-api (`services/painel-api/src/rotas/contas.rs`, `POST /contas/adicionar`); o campo `segredo` é mascarado na auditoria de usuários. Nunca chega ao Atlas.
- **Atlas executa** (`services/agente/src/atlas/contas.ts`, sem modelo): nomes pelo catálogo, lê o cofre (ou a variável do próprio Atlas), prova a conta com chamada real barata, `painel.conta_registrar` (ai_accounts, cofre, conexão, contas_ativas só se vazio), audita. Ferramentas MCP `adicionar_conta` e `testar_conta`; HTTP `POST /rotinas/contas/adicionar`. Teste sem modelo: `services/agente/test/atlas-contas.test.ts`.
- **Banco** (migrations `20261103160000` a `160400`, aplicadas): `painel.contas_catalogo` (fonte única do formulário, da prova e dos nomes; cobre também as vagas do catálogo de Workers e VMs da outra sessão), colunas novas em `ai_accounts`, estado `pending_login`, `llm_usage.conta` livre (valor novo `hermes`).
- **Conexões**: a checagem da painel-api lê, na falta da variável, a chave do cofre; conta registrada em Contas nunca usa a chave de outra conta (nome comum `ANTHROPIC_API_KEY`).
- **HermesAI**: `claude-api-hermes`, variável `ANTHROPIC_API_KEY_HERMES`, cofre `claude-api-hermes`, conexão `claude-api-hermes`, `llm_usage.conta = hermes`, seção no `MAPA_DAS_CONEXOES.md`. **Aguarda a chave**: o Gabriel cola em `/contas` (botão Colar chave). Nenhum agente roda nela.
- **Revisão dos agentes por conta**: `docs/integracoes/agentes-por-conta-de-api.md` (tabela de hoje + PROPOSTA de 5 agentes novos: Revisor, Juiz, Triagem, Arquiteto, Cofre-fiscal opcional). Decisão do Gabriel pendente; custos propostos não medidos.

## Testado de verdade
Agente 248/248 e painel 797/797 e tipos (VPS); Rust `cargo test --lib` 53/53 (VPS). Atlas no Fly: `tools/list` com 4 ferramentas; `claude-api-vega` real (chave do cofre, HTTP 200 em ~260 ms, estado active); hermes sem chave (pending_login, sem teste); vaga de teste de Worker (pending_login). Tela publicada: Testar de novo e o assistente simulado pelo navegador; colagem de chave FALSA em conta de teste: foi ao cofre, o Atlas deu 401 e a conta ficou `pending_login`, a checagem de /conexoes leu do cofre ("Credencial recusada (HTTP 401)"); nenhum rastro da chave em auditoria, atividade, notas ou conexões. Contas de teste e o segredo falso foram apagados (ficam as linhas de `atlas_auditoria`).

## Não testado / depende do Gabriel
- Colar a chave real da HermesAI (só ele) e provar `claude-api-hermes` com ela; passar `ANTHROPIC_API_KEY_HERMES` ao Fly e à VPS só depois da decisão dos agentes.
- Criar agentes na conta (`agentes/camadas-piloto/setup-*.mjs` ainda não parametrizados por conta; espera a decisão).
- Fluxo "Login feito" e "Marcar como ativa" só testados no banco/unidade, não clicados em produção para não ativar vagas do outro catálogo.
- Chaves de serviços sem teste automático barato (jina) ficam pendentes até "Marcar como ativa".
