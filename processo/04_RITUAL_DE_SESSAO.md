# Ritual de sessão — abertura, execução e fechamento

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
Origem:      síntese de Gabriel Silva (2026-10-27) + Standard Process v2 (02_SESSION_START, 03_SESSION_END, 08_HIGIENE_DE_PASTAS) + multi_agent_continuity
Base:        processo/base_standard_rituals_v2/02_* e 03_*
```

## 1. Ato zero — classificar o pedido (antes de qualquer ferramenta)
| Tipo | Sinais | O que fazer |
|---|---|---|
| **P** | pergunta, "me diz", "onde está", "abre X e responde" | Responde e **para** (E1). Sem ritual, sem leitura extra, sem commit |
| **E** | "implementa", "faz a branch", "corrige", packet existente, "continua de onde parou" | Execução recortada pelo MD da branch |
| **L** | "leitura", "analisa o repo", "o que mudou" | Leitura que **não altera código de produto**; produz os artefatos de leitura (ver v2 `02.x`) |
| **N** | repo novo, projeto sem `docs/diario/` | Primeira implantação do padrão |
Pedido misto: separa (primeiro L, depois packet para E).

## 2. Abertura (tipo E)
Ordem fixa (E11):
1. `CLAUDE.md` da raiz e da pasta de trabalho.
   Em seguida `docs/memorias/README.md` do projeto e as memórias mais recentes do assunto (R11).
2. **MD de execução da branch** (bloco `RETOMADA` no topo) e a lista **Ler/Touch/Do not touch**.
   **Os 2 MDs base do projeto** (`contexto/projetos/<slug>/contexto-da-empresa.md` e `contexto-do-projeto.md`; padrão em `11_OS_DOIS_MDS_BASE_E_O_PACOTE_DE_PEDIDO_AO_WORKER.md`). Se faltam, crie dos modelos (`base_standard_rituals_v2/templates/CONTEXTO_*.md`) com o que as fontes dizem e `a confirmar` no resto.
3. Última entrada do relatório/Session End anterior.
4. `git status -sb` e `git log -5` (só aqui, uma vez).
5. Logs, **somente se necessário**. Repositório: **somente o que a lista "Ler" manda**.
Não perguntar o que o MD já responde. Não pedir aprovação de plano (B3).

## 3. Durante
- **Atualizar o MD de execução a cada tópico concluído** (E4). É o seu único relatório de andamento.
- **Falha de ferramenta ou bloqueio: avisar na hora, em destaque, em mensagem própria**, e parar naquele item. Nunca enterrar no relatório final.
- Ação manual não crítica que simplifica tudo (winget, extensão, variável): **pedir ao Gabriel** (E8). Se não consegue executar algo: código + onde + para quê (R7).
- Nada de commit, lint, typecheck ou suíte por arquivo (E3, B1). Nada de edição em arquivo geral da raiz (B5).
- O que não puder ser feito por inteiro: **primeira linha em negrito e caixa alta** dizendo o que NÃO será feito; não executar a parte que sobra sem permissão.

## 4. Fechamento (Session End)
Ordem (não inverter):
1. **Primeira linha da resposta: estado do Git** (B4).
2. Atualizar o MD de execução com o **estado real** (feito / em andamento / não feito / o que quebrou) e o **próximo ato** explícito. Interromper sem "próximo ato" é sessão abandonada.
3. Rodar o teste **da branch** (ou do chunk grande), não de cada arquivo (E3).
4. Relatórios do dia (v2 `13_RELATORIOS`): execuções; modificações estruturais/críticas; features e correções em linguagem de negócio.
5. Migration/env/banco/config tocados → `git status`, commit e **push** (R8).
6. Se o trabalho era packet: marcar complete/fail com o resultado e a evidência (se houver). Aceite é opcional e nunca trava.
7. Atualizar a `ENV_E_CHAVES.md` / registro de chaves se algo mudou (R5, R6).
9. **Conferir nome e descrição** do chat, agente, subagente, tarefa e packet da execução: têm que bater com o que foi feito (R12).
10. **Atualizar os 2 MDs base do projeto**: em `contexto-do-projeto.md` o "em que ponto está", o próximo ato e as decisões novas; em `contexto-da-empresa.md` só se o serviço ou os objetivos mudaram; cabeçalho com data e quem. Reenviar os espelhos (Drive 05 da empresa e `a2a continuidade enviar`). Todo pedido a Worker leva esses dois MDs (`scripts/worker/pacote.mjs`).
8. **Salvar as memórias do agente sobre o projeto** em `docs/memorias/AAAA-MM-DD--<agente>--<assunto>.md` no repositório do projeto (modelo em `docs/memorias/_MODELO.md`) e acrescentar a linha no índice `docs/memorias/README.md` (R11). Sem essa memória o fechamento não está completo.

## 5. Higiene de pastas (depois de merge + testes + OK do Gabriel)
1. Informar resultado (ok ou lista de erros) e o que foi mesclado.
2. **Perguntar** antes de apagar; listar proposta de remoção e de manutenção.
3. **Antes de higienizar worktrees e branches, enviar os logs/MDs de execução para a main** (B6).
4. MDs de execução de branch mesclada **não se apagam**: vão para `docs/diario/execucoes/arquivo/`.
5. Nada se apaga antes do OK.

## 6. Regras de comportamento que valem em toda sessão
- Completude acima de rapidez; escopo exato; não inventar regra (opinião do agente vai rotulada).
- Gabriel não digita comandos de terminal: o agente propõe curto, ele confirma, o agente executa (quando R7 permite).
- Criar recurso ou fazer deploy em provedor externo (Vercel, GitHub, nuvem): **perguntar a conta** e confirmar a ação, mesmo dentro de tarefa aprovada.
- Acessos e segredos: no cofre do painel (`painel.acessos`, `a2a acesso`) e nos `.env`; nos MDs, o rótulo ou o nome da variável.
- Dado de cliente nunca no núcleo de um método (`[SLOT]`).
