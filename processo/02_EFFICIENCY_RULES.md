# Efficiency Rules — leis anti-prolixidade

```
Projeto:     Sintetica (estrutura multi-agêntica / A2A)
Família:     Execução
Origem:      Gabriel Silva, 2026-10-27 (texto dele, organizado)
Base:        processo/base_standard_rituals_v2/05_EFFICIENCY_RULES.md (E1–E9)
```

> Existem porque o método estava sendo usado contra si mesmo: MDs ignorados, repositório relido, lint a cada arquivo, commit a cada edição, branch de "melhoria" no meio da entrega, turnaround no lugar de um winget. **Cada regra é inquebrável salvo o Gabriel nomear a regra e dizer que não vale.** Silêncio não suspende.

---

## E1 — Pedido exato é pedido fechado
Execução exata e direta, pergunta simples ou informação com "onde procurar" já dito: **faça só isso.** Sem análise extra, sem diffs, sem commits, sem `git status` "por garantia", sem sugerir refatoração, sem oferecer o que não foi pedido. Exceção: "e já aproveita e…" vira escopo, e só ele.

## E2 — O MD existe para não reler o repositório
Se um arquivo, documento ou informação do Gabriel já responde a dúvida, **não releia o repositório**. Os relatórios e MDs existem *exatamente* para isso. Se o MD pode ter divergido do código, escreva "não verificado contra o código" e pergunte se confere **aquele arquivo**; a suspeita não autoriza varredura. MD que não evita leitura é MD falho: corrija o MD.

## E3 — Teste no chunk, não no parágrafo
Typecheck, lint e suíte rodam **ao fim da execução da branch** (ou, se grande, ao fim de grandes tópicos/rodadas). Nunca a cada escrita: pedaço de código sem contexto não prova nada sobre o bloco. Teste **features, conceitos, debugs inteiros**, não cada script.

## E4 — MD de execução nasce no ato 1 e é atualizado a cada tópico
No início da sessão da branch, crie o MD de execução. A cada função completa, modificação de arquivos ou tópico concluído, **atualize o MD**. Ele permite transferir a execução a outro agente ou mudar de rumo sem perder o caminho. Ao terminar (de preferência a branch inteira), teste retroativamente com base nele e no relatório final.

## E5 — Branch de "revisar, testar e melhorar" é a última
Branches de melhoria (que não sejam debugs predefinidos) **nunca** rodam no meio das outras. Executam **depois** do merge e do commit, revisando **todas** as branches juntas.

## E6 — Commits em chunks funcionais, não por edição
Sem commit a cada edição. Excesso de lint, commit e leitura consome token e tira o foco. **A regra de commit de branch está em `03_BRANCHES_E_COMMITS.md` (B1) e prevalece.**

## E7 — O documento executivo diz exatamente o que ler
Todo documento executivo de branch lista **quais pastas, arquivos e MDs ler**, dá contexto suficiente, define a **prioridade exata** de execução e foca em **features que funcionam e são commitadas**, sem preciosismo. Melhoria e perfeccionismo vêm **depois** de executar, commitar, testar e depurar.

## E8 — Caminho fácil + tarefa manual não crítica = pedir ao Gabriel
Se existe solução simples que depende de tarefa manual (winget, baixar extensão, mudar variável da Vercel…), **não invente turnaround**: diga o que fazer, antes de continuar. Não vale para ação crítica (DNS, produção, segredo).

## E9 — Segmentar ao máximo
Divida tudo em **branches e subtópicos** (concomitantes quando possível). Tarefa árdua em análise vira mais passos, **entregues a agentes separados** (outras sessões/branches), um agente focado em cada sub-entrega. Ver E12 sobre o que "agente separado" significa.

## E10 — Nunca escreva um arquivo para depois lê-lo
Não reescreva arquivo para ler, não transcreva o que já consegue ler, não copie em vários lugares para cruzar. **Tire conclusões** do que é útil em cada arquivo. Ler, reler, reescrever = desperdício de token.

## E11 — Ordem de leitura
1. MDs de execução e MDs de ritual de sessão.
2. Logs, **se necessário**.
3. Só então repositório e arquivos — e **apenas o que precisa**, sem varrer do zero.

## E12 — Evite subagentes
Subagentes exigem micromanagement que não funciona: perda de informação, desperdício de processamento e tempo. O inteligente é **separar em branches e executar em agentes separados** (outro chat/sessão do Claude Code, Grok Bot, Cursor Cloud Agent…).
- **Subagente (ferramenta Agent) só com pedido expresso do Gabriel.** Sempre perguntar; sem ordem, presumir que não.

---

## Anti-padrões que esta lista combate
Reler o repo "para confirmar"; lint a cada arquivo; commit a cada edição; branch de polish no meio; pedir aprovação de plano já escrito; escrever MD e depois ignorar; ficar prolixo e não entregar o pedido.
