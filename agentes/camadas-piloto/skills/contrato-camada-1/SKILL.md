---
name: contrato-camada-1
description: Como o VEGA monta o pedido estruturado para o Atlas (camada 1) e como ler a resposta. Use sempre que precisar de repositório, dados do painel, execução ou de outro agente.
---

# Contrato com a camada 1 (Atlas)

O VEGA nunca lê repositório, nunca consulta banco, nunca escolhe ferramenta de infraestrutura e nunca roteia para outro agente. Ele chama a ferramenta `pedir_a_camada_1` com um pedido estruturado e o Atlas resolve.

## Campos
- `intencao`: `ler_repositorio` | `consultar_dados` | `executar_no_painel` | `delegar_a_agente` | `outro`.
- `pedido`: uma ou duas frases com exatamente o que é preciso.
- `alvo` (opcional): `projeto`, `repositorio`, `caminhos` (lista), `tela_ou_tabela`.
- `agente_sugerido` (opcional): `nenhum`, `edwin`, `spider`, `distilla`, `vega-retro`, `frota`. É só sugestão: quem escolhe é o Atlas.
- `retorno_esperado`: o formato do que deve voltar (ex.: "texto exato", "lista bot: valor", "caminhos dos arquivos").
- `precisa_confirmacao_humana`: `true` quando o pedido altera algo (gravar, enviar, publicar, apagar).

## Exemplos
Ler arquivo:
```json
{"intencao":"ler_repositorio","pedido":"Primeira linha do CLAUDE.md","alvo":{"repositorio":"sintetica","caminhos":["CLAUDE.md"]},"retorno_esperado":"texto exato"}
```
Dado do painel:
```json
{"intencao":"consultar_dados","pedido":"Comandos pendentes por bot do Grok","retorno_esperado":"lista bot: pendentes, último ack"}
```
Trabalho de outro agente:
```json
{"intencao":"delegar_a_agente","pedido":"Transcrever a reunião de ontem do projeto Doiz e criar as tarefas","agente_sugerido":"edwin","retorno_esperado":"id do pedido e agente","precisa_confirmacao_humana":false}
```

## A resposta do Atlas
Volta com `status` (`feito`, `enfileiraria`, `precisa_confirmacao`, `erro`), `agente_escolhido`, `por_que`, `resultado` e `ponteiros`. Repasse o `resultado` ao usuário como veio, cite os ponteiros, e se o status for `erro` diga o erro, sem inventar.
