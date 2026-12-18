# Processo da Sintetica — índice normativo

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

```
Projeto:     Sintetica (estrutura multi-agêntica / A2A)
Família:     Execução
Gerado em:   2026-10-27
Fonte:       regras ditadas por Gabriel Silva em 2026-10-27 + Standard Process v2 (Máquina de Softwares)
```

> Este é o método com que **qualquer repositório e qualquer agente** da Sintetica trabalha. O Standard Process (`C:\dev\Standard Process`) passa a fazer parte desta estrutura: a cópia de trabalho está em `base_standard_rituals_v2/`; estes MDs são a **camada Sintetica** por cima dela.

## Mapa
| Arquivo | Conteúdo |
|---|---|
| `01_REGRAS_DE_EXECUCAO.md` | R1–R12 (**R10: segurança proporcional, combinada antes, nunca automática; R11: memórias do agente em `docs/memorias/` ao fim de cada execução; R12: nome e descrição de todo chat, agente e subagente batem com o que fazem**): subpastas, MD por pasta, API, backend, env table, chaves/DNS, "faça ou avise", **push obrigatório de migration/env**, testes no final |
| `02_EFFICIENCY_RULES.md` | E1–E12: pedido exato, MD no lugar de reler, teste no chunk, MD de execução, polish por último, winget, **sem subagentes** |
| `03_BRANCHES_E_COMMITS.md` | B1–B6: **nenhum commit até o fim**, planos não se commitam antes, branch não edita a raiz, logs vão para a main antes da higiene |
| `04_RITUAL_DE_SESSAO.md` | Classificação P/E/L/N, abertura, durante, fechamento (**Git primeiro**), higiene |
| `06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` | **Fonte primária:** todas as regras do Gabriel, no texto dele, sem edição (rituais, relatórios, higiene, organização, backend, push, segmentação, testes, commits, branches). Vale mais que `01` a `05` |
| `07_ORIENTACOES_DO_GABRIEL.md` | **Documento vivo:** as orientações que o Gabriel repete aos chats (cada uma com a frase dele e a origem), mantidas pelo Spider, que lembra os agentes em cada comando e audita se seguem. Gerado de `painel.orientacoes` |
| `05_METODO_DE_EFICIENCIA.md` | **Fundacional, cresce a cada rodada:** código antes de IA (escada de decisão), cache e custo medidos, dados e índices, rotinas com pré-checagem, delegação por camada, paralelismo, credenciais e continuidade, limpeza, como medir, candidatos e registro de melhorias |
| `11_OS_DOIS_MDS_BASE_E_O_PACOTE_DE_PEDIDO_AO_WORKER.md` | **Pedido do Gabriel, 03/11:** os 2 MDs base de todo projeto (`contexto/projetos/<slug>/contexto-da-empresa.md` e `contexto-do-projeto.md`, lidos na abertura e atualizados no fechamento) e o pacote de pedido ao Worker (os 2 MDs + 2 a 4 parágrafos do que extrair + formato de retorno: arquivo, texto ou índice), montado por código (`scripts/worker/pacote.mjs`) |
| `base_standard_rituals_v2/` | Constituição original (Session Start/End, Task Packet, papéis, invariantes, fases F0–F15, templates). Sem os exemplos da Áurea |
| `../a2a/00_LEIA_PRIMEIRO.md` | A estrutura A2A que estas regras sustentam |

## Ordem de leitura de um agente novo
1. `../CLAUDE.md` · 2. este índice · 3. `04_RITUAL_DE_SESSAO.md` · 4. o artigo da tarefa (01/02/03) · 5. MD de execução da branch · 6. só então o repositório.

## Precedência (quando duas fontes discordam)
1. **O que o Gabriel diz agora** (ou `06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` e `contexto/06_respostas_do_gabriel_*.md`).
2. Estes MDs (`01`–`04`).
3. `base_standard_rituals_v2/`.
4. Memória do agente (nunca vence um arquivo).

## Conflitos já resolvidos
| # | Aparente conflito | Resolução |
|---|---|---|
| C1 | "Dividir em agentes separados" (E9) × "evite subagentes" (E12) | Agente separado = **outra sessão/branch/ferramenta** (Claude Code, Grok Bot, Cursor Cloud Agent). **Subagente (ferramenta Agent) só com pedido expresso** |
| C2 | v2 E6 "commit em chunk funcional" × B1 "nenhum commit até o fim" | **B1 vale.** Commit após merge e testes, por agente separado. Única exceção: mudança de servidor/banco/env/DNS que afeta a próxima execução (commit + push na hora) |
| C3 | R8 "push sempre" × B1 "sem commit durante a branch" | R8 vale para **mudança crítica** (migration, env, banco, servidor, registro): push imediato. O restante vai no commit único pós-merge |
| C4 | R9 "testar só no final" × "push pedido não se recusa" | Se o Gabriel pediu push, **faz o push e informa o que não foi testado**. Não decide sozinho reter |
| C5 | v2 "Grok não assume commit/push" × R8 | Quem executa a branch commita/enviam o que R8 manda; o v2 continua valendo para app grande sem packet |
| C6 | `multi_agent_continuity` "perguntar a conta antes de push/deploy externo" × R8 "sempre push" | Perguntar **uma vez** qual conta/remoto cada projeto usa e registrar no MD do projeto; depois R8 corre sem repetir a pergunta |

## Esclarecimentos do Gabriel (2026-10-27)
- **Escopo de escrita/push:** a restrição de 27/10 ("repositório de cliente só leitura") foi **retirada** (Gabriel, 30/10 e de novo em 05/11/2026: "pode escrever no repositório de cliente, é óbvio que pode"). Escreve-se em qualquer repositório em que o trabalho esteja (K2CON, IOCUS, Áurea etc.), com as contas de `docs/ambiente/INFRAESTRUTURA.md`.
- **As regras de processo valem em todo lugar** (inclusive para o agente que viver no painel).
- **Resolvido (2026-10-27):** o trabalho segue em branch e o **merge só acontece no fim da tarefa**, como o Gabriel já faz normalmente. Única coisa que sobe antes do merge é mudança de infraestrutura viva (migration aplicada, variável de ambiente, DNS, chave): commit e push imediatos **na branch da tarefa**, com registro no MD de infraestrutura. R8 é só o número da regra "migration/env/banco/servidor sempre vão para o push" em `01_REGRAS_DE_EXECUCAO.md`; daqui em diante, ao falar com o Gabriel, a regra é dita por extenso.

## Outras formalizações das mesmas regras
`C:\dev\K2CON\docs\rituais\REGRAS_COMPLEMENTARES_2026-10.md` (2026-10-23) já traz R1–R12 ditados pelo Gabriel e declara valer para todo projeto da Sintetica. Correspondência com estes IDs em `../a2a/02_referencia_stack_k2con_para_o_painel.md`. Em divergência de texto, vale o do Gabriel de 2026-10-27 e este conjunto.

## Conexões
`docs/ambiente/MAPA_DAS_CONEXOES.md`: o Mapa das conexões (fonte única e viva de como cada serviço, servidor, banco e programa de requisição se fala; `a2a conexoes mapa [slug]`). Carregado na BASE do Vega, no Spider (`agentes/spider/TREINAMENTO.md` seção 10) e na Distilla. Teste: `services/agente/test/mapa-das-conexoes.test.ts`.
