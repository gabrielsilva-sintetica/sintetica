# Modelo: Plano de Mockups

> Entregável do **passo 1.4** do [método principal](../METODO_PRINCIPAL.md). Um mockup para **cada página e subpágina**, em desktop e em mobile. O GPT gera cada mockup com as referências da seção 1; logo depois, o mesmo contexto vai ao Gemini, junto do mockup, para crítica; o mockup é melhorado com a crítica. Entrega: **um só PDF** bem formatado. Cada página explica as funções e desenha, sobre uma cópia do mockup, cada criação e como fazê-la. Este passo não pede aprovação.

**Exemplos reais** (para ler a estrutura; não copie dados de cliente): a pasta `C:\dev\AureaCustodiaMVP\docs\polimento\2026-12-17--Melhorias_Paginas\paginas\cliente\inicio\` tem o ciclo completo desta etapa: `criticas\README.md` (registro de cada crítica), `criticas\SCORES.md` (como a nota foi tirada), `02_INVENTARIO_DE_BOTOES.md` e a sequência de versões dos mockups (v1 a v4).

## 1. Pacote de referências (o mesmo em cada envio)
Envie ao GPT e, depois, ao Gemini, sem exceção. Marque o que foi enviado:
- [ ] Contexto do projeto (2 a 4 parágrafos): [texto ou link]
- [ ] Brandbook completo: [link]
- [ ] Plano de design: [link]
- [ ] Repositórios, MCPs, CLIs e demais recursos do Distilla, por link: [lista]
- [ ] Mockup enviado (versão): [arquivo]
- [ ] Prompt usado, na íntegra: [link]

## 2. Registro das críticas
| Crítico | Pacote enviado | Estado | Onde fica o resultado |
|---|---|---|---|
| GPT (mockup) | seção 1 | feito, sim ou não | |
| Gemini (crítica secundária) | seção 1 e o mockup | feito, sim ou não | |

- Regra de registro (exemplo do Real Olímpico): nota só entra com a conversa que a gerou. Nada é estimado.
- Como a nota foi tirada, quando houver teste de compreensão: quem respondeu, o que recebeu, o que não recebeu, e o limite que a própria IA declarou.

## 3. Ciclo de cada mockup: GPT, Gemini e melhoria
- Mesmo contexto de referências enviado ao Gemini: [ ] sim
- Crítica do Gemini (resumo, com a nota se houver):
- Melhorias aplicadas:
- Versão final do mockup (arquivo e versão, por exemplo v4):

## 4. Página ou subpágina: <nome>
- Identificador (ex.: P-01, P-01.2):
- Mockup desktop (arquivo):
- Mockup mobile (arquivo):
- Função da página:

### 4.1 Inventário de botões, links e campos
| # | Elemento | Texto ou rótulo | O que faz | Destino | Estado |
|---|---|---|---|---|---|
| | | | | | clicado (com dado de teste, se grava dado), ou não testado, com o motivo |

- Botões que gravam dado (pagamento, envio, exclusão): testados em produção com dado de teste (decisão do Gabriel, em 17/12/2026).
- Dado de teste usado (identificação):
- Botões que faltam nesta página, e por quê:

### 4.2 Funções, blocos e cards
| Elemento | Tipo (botão, bloco, card, campo, filtro ou pop-up) | O que faz | Resultado esperado | Dados usados |
|---|---|---|---|---|
| | | | | |

### 4.3 Desenho sobre a cópia do mockup
- Arquivo com as marcações:
- Legenda (cada marcação e como deve ser feita):

_Repita a seção 4 para cada página e subpágina._

## 5. Conexões, dependências e links
### 5.1 Entre páginas e botões
| Origem (página ou botão) | Ação | Destino (página ou endpoint) | Condição |
|---|---|---|---|
| | | | |

### 5.2 Banco de dados
| Entidade ou tabela | Campos usados | Telas que leem | Telas que gravam |
|---|---|---|---|
| | | | |

### 5.3 Backend
| Endpoint ou serviço | Método | Usado por | Entrada | Saída |
|---|---|---|---|---|
| | | | | |

### 5.4 Links externos e integrações
| Integração | Para quê | Página | Configuração (só o nome da variável, nunca o valor) |
|---|---|---|---|
| | | | |
