# C2g — clientes-pesquisa (MD de Execução)

> **Branch:** `claude/clientes-pesquisa-26c849` (worktree `C:\dev\Sintetica\.claude\worktrees\clientes-pesquisa-26c849`, cortada da `main` em `460f7ea`)
> **Responsável:** Claude Code, chat "Painel | Pesquisa e enriquecimento dos clientes" (aberto pelo chat "Painel A2A | Controle")
> **Data:** 2026-10-28
> **Pedido do Gabriel:** "Agora há material de todos, pesquise qualquer coisa que puder somar para enriquecer a plataforma."

## RETOMADA (leia isto primeiro)
- **2026-10-28 ~21h (Brasília): pesquisa gravada em produção e nos 12 Docs "00 Contexto"; MD de oportunidades escrito; branch na main com push. FALTA a conferência na tela:** o navegador do app abriu no login (sessão de produção não salva) e o agente não digita a senha.
- **Próximo ato:** com o Gabriel logado no navegador do app, abrir `/clientes/crm` (cartões e gaveta da Allhands, Colabor e Piemonte), `/clientes/grupo-colabor` (abas Pesquisa e Atividades) e `/clientes/iocus` (aba Pesquisa); capturas 1440×900 por SendUserFile; marcar T8.

## Ler / Touch / Do not touch
- **Ler:** MD C2 (RETOMADA, D1–D7), memórias `2026-10-28--claude-code--clientes-crm.md` e `--drive-clientes.md`, `supabase/scripts/clientes_crm_dados.py`, `contexto/06_...`, `contexto/projetos/*.md`.
- **Touch:** `supabase/scripts/clientes_crm_dados.py`, `docs/integracoes/clientes-pesquisa-oportunidades.md` (novo), este MD, `docs/memorias/`, Docs "00 Contexto" no Drive (só acrescentar seção).
- **Do not touch:** `apps/painel/**`, `packages/**`, `services/**`, repositórios dos clientes, Docs de credenciais do Drive.

## Decisões
- **G1. Gravação só acrescenta.** O modo `pesquisa` do script grava `research_md`, `summary`, `context_md` (menos na IOCUS, que o Vega reescreveu em 28/10 às 23h15 UTC), `pains_md`, `offer_md`, `next_step` e atividades com chave nova. Não manda etapa, temperatura, prioridade, posição nem tarefas antigas: o que o Gabriel mexeu na tela fica.
- **G2. Ticket de referência só no texto**, marcado como estimativa. `ticket_cents` continua vazio onde não há valor combinado.

## Tópicos
- [x] T1. Leitura: MDs, script, funções SQL, estado em produção (leitura).
- [x] T2. Drive: pastas das 12 empresas comparadas com o índice. **Nenhum arquivo novo do Gabriel depois da organização (22h46 UTC de 28/10).** O material de ALL HANDS, AZZAS, COLABOR, MERCURE e PIEMONTE é o "00 Contexto" do chat do Drive, a "Lista de prospects", o "Máquina A2A - V1", o "CRM SINTETICA" e o "Sintetica Fast Attack Comercial" (que traz notas do caso Colabor: treinamentos normativos, ISO, diagnóstico cultural, agendamento automático de treinamentos).
- [x] T3. Pesquisa na web, empresa por empresa (fontes em cada `research_md`). Achados que mudam a leitura: Allhands = comunidade de ~100 empresários mineiros (os "100 clientes" do Tiago); Grupo Colabor = Nova Lima, treinamentos NR, CTM Móvel, associado ao IBRAM; FAENOL = fundação municipal (CNPJ diverge entre Drive e cadastro público); Accor migra para OPERA Cloud; Dito atende Animale e Farm; FENSOR adotada pela rede Meninos da Vila (Santos).
- [x] T4. Script: dicionário `PESQUISA`, `_pesquisa_stmts()`, `sql_pesquisa()` e o modo `python supabase/scripts/clientes_crm_dados.py pesquisa`; a carga inteira também inclui a pesquisa. Validado no Postgres local (`crm-api-pg`): carga inteira e pesquisa rodada duas vezes, sem duplicar.
- [x] T5. Produção (`INFRA-C2g-001`), conferida por consulta: 12 `research_md`, 11 `context_md` (IOCUS mantida), 7 negócios com dores, oferta e próximo passo, etapas e temperaturas iguais às de antes, 37 atividades novas (12 de pesquisa e 25 tarefas com prazo).
- [x] T6. Drive: seção "Pesquisa (gerada pelo agente, 28/10/2026)" no fim dos 12 Docs, conferida pelo export (aparece uma vez em cada). Script `drive_pesquisa.py` no scratchpad, idempotente (troca a seção). Armadilha: o export troca "í" por `&iacute;`, por isso o marcador ficou sem acento; a ALL HANDS duplicou na primeira rodada de teste e foi restaurada do backup.
- [x] T7. `docs/integracoes/clientes-pesquisa-oportunidades.md` (integrações, campos, rotinas do Vega, Allhands como canal); linha no README da pasta; `clientes-crm.md` e `supabase/scripts/README.md` atualizados.
- [ ] T8. **Conferência no ar com capturas: NÃO FEITA.** O navegador do app abriu no login; falta o Gabriel entrar.
- [x] T9. Memória `docs/memorias/2026-10-28--claude-code--clientes-pesquisa.md`, commit, main por fast-forward e push.

## Sessões
- 2026-10-28 (noite): leitura, Drive, pesquisa, script, local, produção, Drive, MD de oportunidades, registros; tela não conferida por falta de login.
