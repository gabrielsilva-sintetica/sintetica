# Modelo: MD de execução por página

> Entregável do **passo 2.2** do [método principal](../METODO_PRINCIPAL.md): um MD para **cada página**. Ele é lido para executar tudo o que o Plano de Execução FrontEnd prevê para essa página. A rotina de gatilho abaixo manda ler o Plano de Execução FrontEnd e o Plano de Mockups antes de qualquer execução. Copie este arquivo para cada página.

**Exemplos reais** (para ler a estrutura; não copie dados de cliente):
- `C:\dev\franco_leiloes\docs\11_automacao_bnup\N6_execucao\N6--MD_EXECUCAO.md`: estado do Git, decisões tomadas, testes numerados, rodadas com prova, achados fora do escopo e o bloco de retomada.
- `C:\dev\franco_leiloes\docs\10_visualizacao\prompts\distilla-polimento.md`: onde parou, próximo ato único, regras vivas e "não fazer".
- `C:\dev\AureaCustodiaMVP\docs\polimento\README.md`: a tabela de frentes, em que cada uma tem a lista de arquivos que pode tocar.

## Rotina de gatilho (copie para o início do MD da página)
Antes de executar esta página, leia, nesta ordem:
1. Plano de Execução FrontEnd: seções "d" e "e" da página **<nome>**. [link]
2. Plano de Mockups: seção 4 da página **<nome>** e seção 5 (conexões). [link]
3. Só então execute a lista abaixo.

## Página: <nome> (<identificador>)
- Estado: [ ] em execução  [ ] publicada em produção (data: ___)  [ ] em teste pós-teste  [ ] concluída
- URL de produção:
- Rodadas de polimento concluídas: ___ de 5
- Garantias: cada uma só vira "cumprida" com a evidência colada aqui (captura, log, resultado de teste).

## Escopo de arquivos
- Pode tocar:
- Não pode tocar (contratos, rotas de API, integrações, textos de erro):

## Estado do Git
- Branch:
- Último commit:
- Árvore limpa: [ ] sim  [ ] não (o que falta commitar)

## Garantias da página
| G | Critério medido | Evidência colada | Estado |
|---|---|---|---|
| G1 | | | cumprida, ou não verificada |

## Lista de execução
- [ ] Componente:
- [ ] Animação:
- [ ] Feature, filtro ou pop-up:
- [ ] Conexão com banco ou backend:
- [ ] Publicada em produção

## Decisões tomadas aqui
| Decisão | Porquê | Quem decidiu |
|---|---|---|
| | | |

## Relatórios de teste desta página
| Data | Relatório | Resultado |
|---|---|---|
| | relatório pós-teste (preencher) | |

## Registro de execução
Uma linha por publicação ou commit. A coluna "como voltar" é o que permite desfazer cada passo, como no registro de reversão do Real Olímpico.
| Commit | Arquivos | O que mudou | Como voltar |
|---|---|---|---|
| | | | |

## Achados fora do escopo (não corrigidos)
| Achado | Onde | Quem trata |
|---|---|---|
| | | |

## RETOMADA
- Parou em:
- Estado do branch:
- Não feito, e por quê:
- Próximo ato (um só):
- Não fazer:
