# B5 — feat/cursor-delegacao

```
ID: B5            Onda: B            Ferramenta: **Antigravity** (estrutura de integração)
Branch: feat/cursor-delegacao    Slug: cursor-delegacao    ref_commit: ponta de `origin/main` depois do merge da onda A
Depende de: A7 (CLI a2a), A3 (rotas)      Libera: terceirização automática do código básico
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Fazer a terceirização funcionar: quando o plano tiver código básico e estrutural (esqueleto, endpoints, boilerplate, configuração de build/infra, testes de rotina), o painel despacha para o **Cursor** automaticamente, com o packet virando prompt, e o resultado volta como evento e prova de aceite. Assim os agentes caros (Claude Code, Antigravity) ficam com planejamento, lógica difícil e polimento.

## Ler (exatamente)
- `painel/contratos/03` (`delegate_cursor`), `04` (packet), `02` (`cursor_run`, `packet_completed`), `07` (§5 roteamento), `06` (packets)
- `a2a/referencia/02_guia_agente_conexoes_apis_mcps_clis.md` e `a2a/referencia/05_limites_custos_processamento_armazenamento.md` (Cursor e cotas)
- `agentes/grokbot/` (CLI `a2a` e `LEIA_PRIMEIRO_GROK.md`)
- **Documentação oficial atual do Cursor** (Cloud Agents, CLI e API): leia antes de assumir qualquer interface; o que não estiver na documentação fica marcado `[NÃO CONFIRMADO]`.

## Touch
`agentes/cursor/**` · `docs/integracoes/cursor.md`.
## Do not touch
`agentes/grokbot` (use, não edite), `services/`, `apps/`, raiz.

## Invariantes
- O Cursor é a **mesma conta** do Grok Bot e o pool semanal é compartilhado: o kit registra o consumo (evento `cursor_run` com duração e resultado) para o painel mostrar a cota.
- Duas vias, escolhidas pela documentação real: **(a)** pela API/CLI do Cursor, se a conta tiver acesso programático; **(b)** pelo Cursor instalado no computador do Grok, operado por ele. Documente a via escolhida e por quê. A (b) é a presumida até a documentação provar a (a).
- Nunca delegar ao Cursor: decisão de arquitetura, segredo, infra viva, front de alto nível, nada fora do `touch` do packet. O Cursor trabalha em branch própria e **nunca na main**; o resultado só entra pelo merge.
- O código devolvido é conferido contra `acceptance` antes de marcar o packet como concluído.

## Tópicos
- **T1** `REGRAS_DE_DELEGACAO.md`: critério objetivo do que é "escrita básica e estrutural" (lista de exemplos e de contraexemplos), e quando NÃO delegar; mesma tabela do contrato 07 §5, em linguagem operacional.
- **T2** `packet2cursor`: transforma um packet em prompt do Cursor (objetivo, `read`, `touch`, `do_not_touch`, invariantes, `acceptance`, como entregar: branch, resumo, sem commit na main), com testes de fixture.
- **T3** Despacho e retorno: comando `delegate_cursor` → execução → eventos `cursor_run` (início, andamento, fim) → verificação do aceite → `packet_completed` ou `packet_failed` com evidência (PR/commit, saída dos testes).
- **T4** Rotina do Grok para operar o Cursor (se via b): abrir, colar o prompt, acompanhar, coletar resultado; o que registrar a cada 5 min.
- **T5** Teste: dry-run com repositório local de teste e, com repositório de teste no GitHub aprovado pelo Gabriel, uma delegação real pequena.
- **T6** `docs/integracoes/cursor.md`.

## Pendências do Gabriel
Qual interface do Cursor a conta tem (API/CLI/apenas aplicativo) · repositório de teste na conta `gabrielsilva-sintetica` para a delegação real (peça autorização para criar; pode ser privado).

## Aceite
| id | verificação |
|---|---|
| B5-1 | `packet2cursor` gera prompt válido para 3 packets de exemplo (fixtures) com todos os campos obrigatórios (teste) |
| B5-2 | Packet sem `acceptance` verificável é recusado antes de qualquer delegação (teste) |
| B5-3 | Fluxo `delegate_cursor` → `cursor_run` → `packet_completed` simulado de ponta a ponta com servidor falso (saída) |
| B5-4 | A via escolhida está justificada com a fonte da documentação; o que não foi confirmado está marcado |
| B5-5 (humano) | Delegação real pequena devolve branch/PR sem tocar na main e o aceite é verificado |
| B5-6 | `grep` de segredos sem achados |
