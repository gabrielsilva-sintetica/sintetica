---
name: contrato-camada-1
description: Como o VEGA e o Edwin montam o pedido estruturado para o Atlas (camada 1, servidor MCP atlas) e como ler a resposta. Use sempre que precisar de repositório, dados do painel, execução no painel ou de outro agente.
---

# Contrato com a camada 1 (Atlas, servidor MCP `atlas`)

O VEGA e o Edwin nunca leem repositório, nunca consultam banco, nunca gravam no painel e nunca roteiam para outro agente por conta própria. Eles chamam a ferramenta `pedir_ao_atlas` do servidor MCP `atlas` com um pedido estruturado e o Atlas resolve (Claude Haiku 5.5 em esforço alto, na nossa infraestrutura).

## Campos de `pedir_ao_atlas`
- `intencao`: `ler_repositorio` | `consultar_dados` | `executar_no_painel` | `delegar_a_agente` | `outro`.
- `pedido`: uma ou duas frases com exatamente o que é preciso. Para executar, mande os dados completos (projeto, cliente, título, texto).
- `alvo` (opcional): `projeto`, `repositorio`, `caminhos` (lista), `tela_ou_tabela`, `cliente`.
- `agente_sugerido` (opcional): `nenhum`, `edwin`, `spider`, `distilla`, `vega-retro`, `frota`. É só sugestão: quem escolhe é o Atlas.
- `retorno_esperado`: o formato do que deve voltar (ex.: "texto exato", "id da tarefa", "lista bot: valor").
- `precisa_confirmacao_humana`: `true` quando ainda falta o OK da pessoa para gravar, enviar ou apagar. Aí o Atlas devolve o que faria, sem gravar; depois do OK, mande de novo com `false`.
- `origem`: `vega` ou `edwin` (quem pede).
- `conversa_do_atlas` (opcional): o `atlas.conversa` de um pedido anterior, para continuar o mesmo assunto.

## O que o Atlas é e executa de verdade
O Atlas é o agente do painel de sempre (o mesmo laço e as mesmas ferramentas do Vega da tela), rodando no Fly como agente interno, sempre Claude Haiku 5.5 em esforço alto. Tudo nativo do painel:
- Repositório: MDs e arquivos do repositório, busca, e o Cursor (CLI na VPS) para leitura pesada.
- Dados: tarefas, demandas, projetos, clientes, CRM, frota, fila da VPS, memória por projeto, coleções, custos.
- Execuções: criar, atualizar e cancelar tarefa e demanda; gravar cliente, negócio e atividade do CRM; pedir à fila da VPS (Edwin, Distilla, Spider); falar com a frota (Task Giver, Vega Retro, Grok Machine, bots de tarefa); ler pedido e gravar blocos e etapas do Edwin; Drive; propostas.
- Cada pedido abre uma conversa "Atlas: …" no painel (o id volta em `atlas.conversa`); mande `conversa_do_atlas` com esse id para continuar o mesmo assunto com o contexto.

## Exemplos
Ler arquivo:
```json
{"intencao":"ler_repositorio","pedido":"Primeira linha do CLAUDE.md","alvo":{"repositorio":"sintetica","caminhos":["CLAUDE.md"]},"retorno_esperado":"texto exato","origem":"vega"}
```
Criar tarefa:
```json
{"intencao":"executar_no_painel","pedido":"Criar a tarefa 'Revisar contrato da Fensor' no projeto fensor, descrição: pedido do Bruno na reunião de hoje","alvo":{"projeto":"fensor"},"retorno_esperado":"id da tarefa","origem":"edwin"}
```
Trabalho de outro agente:
```json
{"intencao":"delegar_a_agente","pedido":"Auditar o custo de build da Vercel desta semana","agente_sugerido":"spider","retorno_esperado":"id do pedido na fila","origem":"vega"}
```

## A resposta do Atlas
`status` (`feito`, `enfileirado`, `precisa_confirmacao`, `erro`), `agente_escolhido`, `por_que`, `resultado`, `ponteiros` e `atlas` (custo e passos). Repasse o `resultado` como veio, cite os ids e ponteiros, e se o status for `erro` diga o erro, sem inventar. `enfileirado` quer dizer que o pedido está na fila da VPS: o andamento sai por `ver_pedido_na_vps` (id do pedido), sem modelo.
