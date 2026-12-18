# Modelo: Relatório pós-teste

> Entregável do **passo 3.2** do [método principal](../METODO_PRINCIPAL.md). Feito depois de cada publicação de página em produção. Teste de verdade: clicar em todos os botões, preencher os campos da página, abrir cards e blocos, e comparar com o mockup. Depois, correção e criação do que faltar, execução completa da correção, nova publicação e novo teste, até estar tudo certo. Só então a próxima página.

**Veredito** (uma linha, no topo): ____ (tudo certo, ou o que falta).

**Exemplos reais** (para ler a estrutura; não copie dados de cliente):
- `C:\dev\IOCUS_Park\iocus\admin\docs\eventos\POLIMENTO.md`: antes × depois por tela, com a captura de cada uma; e a seção "proposto e não aplicado", com o porquê de cada proposta que ficou de fora.
- `C:\dev\IOCUS_Park\iocus\admin\docs\eventos\REGISTRO_polimento.md`: uma linha por commit, com o que mudou e como voltar.
- `C:\dev\IOCUS_Park\iocus\docs\MVP1_EXECUTION_CHECKLIST.md`: regra de "[x]" só com evidência.
- `C:\dev\AureaCustodiaMVP\Central de Organização\01_continuidade\geral\EXECUCAO_BRANCH_B_O_QUE_FALTA.md`: veredito no topo, e achados com gravidade.

## 1. Identificação
- Página ou subpágina:
- URL de produção (ambiente do teste):
- Data do teste:
- Versão publicada (data ou commit):
- Dispositivos testados: [ ] desktop  [ ] mobile

## 2. Botões
| Elemento | Texto | Destino esperado (mockup) | Destino observado | Testado como | Resultado |
|---|---|---|---|---|---|
| | | | | clique; ou clique com dado de teste, se grava dado; ou não testado, com o motivo | |

- Botões que gravam dado: testados em produção com dado de teste (decisão do Gabriel, em 17/12/2026).
- Dado de teste usado (identificação):

## 3. Campos e formulários
| Campo | Preenchido com | Validação esperada | Validação observada | Resultado |
|---|---|---|---|---|
| | | | | |

## 4. Cards, blocos, filtros e pop-ups
| Elemento | Ação feita (abrir, fechar, filtrar) | Resultado observado | Resultado |
|---|---|---|---|
| | | | |

## 5. Antes × depois (mockup x produção)
| Tela ou elemento | Antes (evidência) | Depois (evidência) | O que mudou |
|---|---|---|---|
| | | | |

## 6. Falhas encontradas
| Nº | Descrição | Gravidade (crítica, alta, média ou baixa) | Evidência | Correção planejada | Estado |
|---|---|---|---|---|---|
| | | | | | |

## 7. Rotas de API e integrações
- Algo nesta página mexeu em rota de API ou integração? [ ] não  [ ] sim, com a prova (por exemplo, diff vazio nesses caminhos).

## 8. Rodadas do teste
| Rodada | Início | Duração | Resultado | Prova (arquivo) |
|---|---|---|---|---|
| | | | | |

## 9. Proposto e não aplicado (com o porquê)
| Proposta | Por que não agora |
|---|---|
| | |

## 10. Achados fora do escopo (não corrigidos)
| Achado | Onde | Quem trata |
|---|---|---|
| | | |

## 11. Correção, nova publicação e reteste
- Correções feitas (data e resumo):
- Nova publicação (data ou commit):
- Reteste (data e resultado): [ ] tudo certo  [ ] nova rodada necessária

> Regra de evidência (como o IOCUS e o Real Olímpico escrevem): um item só vira [x] com evidência colada neste relatório. Afirmação sem prova fica "não verificado".
