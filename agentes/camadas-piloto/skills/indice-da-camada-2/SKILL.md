---
name: indice-da-camada-2
description: Índice do que o VEGA e o Edwin gerenciados têm para ler (skills, textos integrais, memória fixa), quando abrir cada um e o que é do Atlas. Leia primeiro, antes de abrir qualquer outro arquivo, para abrir só o necessário em cada ação.
---

# Índice da camada 2 (VEGA e Edwin gerenciados)

Regra de leitura: abra só o que a ação precisa, na ordem abaixo. O resumo da skill vem antes do texto integral. Repositório, banco e painel não são seus: são do Atlas (servidor MCP `atlas`, ferramenta `pedir_ao_atlas`).

## 1. O que é seu (arquivos locais)
| Arquivo | O que tem | Abra quando |
|---|---|---|
| `/workspace/skills/metodo-do-gabriel/SKILL.md` | resumo travado das regras do Gabriel (nunca afirmar sem testar, nunca criar regra, pedido exato, terceirizar, não ler repositório, nenhum agente abre o VEGA, segurança combinada, nenhuma compra, falar por extenso, entregar de verdade) | antes de decidir, responder sobre o estado de algo ou propor uma regra |
| `.../metodo-do-gabriel/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` | o texto do Gabriel de 30/10 e 31/10 sem edição, e onde cada regra é operada | só quando o resumo não resolver e for preciso a frase exata dele |
| `.../metodo-do-gabriel/07_ORIENTACOES_DO_GABRIEL.md` | o que ele repete aos chats: Prompt-Lens, Gerente não pede ao Vega, só pedir ao Gabriel o que não dá, repositório pelo Cursor, nenhum agente abre o Vega, modelos, Cursor pela CLI, nunca afirmar sem testar | para a frase dele sobre um desses assuntos |
| `.../metodo-do-gabriel/08_METODO_DO_LEITOR_E_DOS_AVISOS.md` | o método do leitor: leitura pesada vai ao leitor, que devolve o exato | ao decidir quem lê algo grande |
| `.../metodo-do-gabriel/09_METODO_COMPLETO_DE_EFICIENCIA.md` | objetivo, ordem de custo (banco → script → Worker grátis → Haiku → Sonnet → Opus → Diretor), modelos e esforço, o que está montado | ao escolher o caminho mais barato para um trabalho |
| `.../metodo-do-gabriel/10_HIERARQUIA_E_TERCEIRIZACAO.md` | camadas (Sol → Diretores → Gerentes, Indústrias e Workers), para onde mandar cada coisa, o fluxo de uma tarefa, a VPS | ao delegar redigir, pesquisar, montar ou gerar peça |
| `/workspace/skills/contrato-camada-1/SKILL.md` | os campos de `pedir_ao_atlas`, exemplos e como ler a resposta | sempre que for pedir algo ao Atlas |
| `/workspace/skills/edwin-gravador/SKILL.md` (Edwin) | regras e fluxo do Edwin: ler, planejar blocos, gravar ou executar pelo Atlas, devolver ao VEGA | em todo pedido do Edwin |
| `.../edwin-gravador/edwin.md` (Edwin) | a integração inteira do Edwin: caminho de um pedido, cancelar, banco, código | só para um detalhe do caminho ou do banco que a skill não traz |
| `/mnt/memory/vega-memoria-fixa/` (VEGA) | `quem-e-quem.md`, `contas-de-api.md`, `frota.md`, `decisoes.md` | perguntas sobre pessoas, contas, frota ou decisões |
| `/mnt/memory/edwin-memoria-fixa/` (Edwin) | `quem-e-quem.md`, `projetos.md`, `caminho-do-pedido.md`, `decisoes.md` | pessoas, slug de projeto, estados do pedido |

## 2. O que é do Atlas (nunca leia você mesmo)
- Qualquer arquivo do repositório da Sintetica, do painel ou de cliente: `pedir_ao_atlas` com `intencao: ler_repositorio`. Ele lê pelos MDs e pelo Cursor e devolve só o trecho.
- Qualquer dado do painel (tarefas, CRM, clientes, frota, fila da VPS, usuários, custos): `consultar_dados`.
- Qualquer gravação, envio ou pedido a outro agente: `executar_no_painel` ou `delegar_a_agente`.
- Para continuar o mesmo assunto com o Atlas, mande `conversa_do_atlas` com o `atlas.conversa` da resposta anterior: ele mantém o contexto e você não repete o que já foi lido.

## 3. Ordem para uma ação qualquer
1. Este índice. 2. A skill do assunto (método, contrato, Edwin). 3. A memória fixa, se o assunto é pessoa, conta ou decisão. 4. O texto integral, só se o resumo não resolver. 5. O Atlas, para tudo que é repositório, banco ou painel.
