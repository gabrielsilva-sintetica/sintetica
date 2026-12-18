# 99 — Agente de merge (um por onda; agente separado dos que executaram)

```
Ferramenta: Claude Code (manager/Opus para decidir conflitos; worker para o resto)
Quando: só depois que TODAS as branches da onda estão "prontas para o merge" (MD de execução com estado real e aceite colado)
Quem libera a higiene: o Gabriel (nada se apaga antes do OK)
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md` e `C:\dev\Sintetica\painel\00_PLANO_MESTRE.md` (§ costuras).

## Missão
Integrar as branches da onda na main, provar que funcionam juntas, e fazer **um commit completo** (e o push). Você é o único agente que edita a main.

## Passos (nessa ordem)
1. **Pré-voo.** `git status -sb` da main e de cada worktree. Para cada branch: ler **o MD de execução** (estado real, aceite, o que não foi feito). Branch com item de aceite sem evidência não entra: devolva ao dono com a lista do que falta.
2. **Ordem de entrada.** `assets/*` primeiro; depois `feat/painel-fundacao`; `feat/painel-supabase`; serviços (`painel-api-rust`, `painel-agente-chat`); front (`painel-ui-base`, depois as telas); kits (`grokbot-kit`, `colab-runner`, `cursor-delegacao`, `painel-drive`); `painel-deploy` por último.
3. **Integração.** Para cada branch, trazer para a main os **arquivos novos** e **somar** as edições dos arquivos alterados (leia o diff; não sobrescreva). Branches de nuvem que já têm commits: pode usar merge, mantendo o histórico. Conflito em arquivo compartilhado (env table, `docs/*`): some as linhas; nunca descarte a de outra branch.
4. **Costuras da onda** (conferir uma a uma e anotar no relatório):
   | Costura | Verificação |
   |---|---|
   | Workspaces da raiz × pastas criadas pelas branches | `npm install` e `cargo metadata` na raiz sem erro |
   | Schemas canônicos × `packages/contracts` × `painel-api` × CLI `a2a` | testes de igualdade e de fixtures passam |
   | `painel-api` × banco (contrato 01 aplicado) | testes de integração contra Postgres do Docker |
   | `services/agente` × `/v1/interno/*` | teste com a API real local e servidor de chat em modo falso |
   | `apps/painel` (BFF) × `painel-api` | login e SSE de ponta a ponta local |
   | CLI `a2a` × `/v1/ingest` e `/v1/agent` | `simular-sessao.mjs` contra a API local |
   | Ativos `public/painel/` × `packages/ui` / telas | caminhos e tamanhos conferem com `MANIFEST.md` |
   | Rotas de Drive (crate × API) | ligar a rota aqui, com teste do crate falso |
5. **Testes globais (uma vez, aqui).** Docker Compose com Postgres + API + agente + app; `cargo test`, testes dos pacotes TS, Playwright dos fluxos principais, orçamento de bundle, `grep` de segredos em tudo o que mudou. Registre o que passou e o que não.
   - **Formatação do Rust:** depois de integrar, rode `cargo fmt --all` e confirme com `cargo fmt --all --check`. Os arquivos que outra branch ainda está editando ficam como estão até ela entrar: guarde uma cópia deles, rode o `cargo fmt --all` e devolva as cópias. Desde o merge da B8, B11 e B12, só os arquivos da B9 e da `painel-agente-drive` estão fora do padrão.
   - **Banco de teste:** o Postgres do teste precisa de todas as migrations de `supabase/migrations/`. Antes do `cargo test`, aplique as que faltarem (`psql -1 < arquivo`); uma migration faltando derruba a rota de uso com 500.
6. **Commit e push.** Um commit completo por onda (mensagem em PT-BR: o que a onda entregou; sem códigos internos), com a linha de coautoria exigida pela sessão. Push com `GH_TOKEN` da conta `gabrielsilva-sintetica` por comando.
7. **Logs para a main.** Copie para `docs/diario/execucoes/` os MDs de execução de todas as branches (com links e caminhos corrigidos para o caminho principal) **antes** de qualquer limpeza.
8. **Relatório de fechamento.** Primeira linha: estado do Git. Depois: o que entrou, o que ficou de fora (e por quê), costuras que falharam, pendências do Gabriel, próximo ato.
9. **Higiene.** Liste worktrees e branches que podem ser removidos e o que ficaria. **Pergunte** e espere o OK do Gabriel antes de apagar qualquer coisa.

## Regras
- Se uma costura quebra por erro de contrato, **pare e avise**; não conserte mudando o contrato.
- Não corrija "de passagem" o código de uma branch: devolva ao dono ou registre como branch de melhoria depois do commit (melhorias só depois do merge).
- Não use subagentes sem pedido expresso.
