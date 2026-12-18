# 03_conhecimento/copy/ferramentas/ — índice

> Sobe para: [03_conhecimento/copy/README.md](../README.md). Ferramentas gerais do repositório: [04_recursos/ferramentas/README.md](../../../04_recursos/ferramentas/README.md).

## Rotas por tarefa
- **"Revisar um e-mail ou página"** → `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs texto.md`.
- **"Revisar textos de um componente ou tela"** → `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs Tela.tsx`.
- **"Rodar no CI"** → `--estrito` (sai com 1 se houver alerta); `--json` para outro agente.

## Arquivos
| Item | O que é | Quando ler ou usar (comando) | Conceitos |
|---|---|---|---|
| `revisar-copy.mjs` | revisão automática de copy em PT-BR: assunto e 1ª frase longos, frases e parágrafos longos, enchimento, adjetivos de valor sem número, culpa em erro, interjeições, pressão falsa, exclamações, rótulos genéricos de botão/link, legibilidade (Flesch adaptado ao PT) | `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs <arquivo.md\|.txt\|.html\|.tsx\|.json> [--json] [--estrito]` | 49, 50, 51, 52, 54, 56, 57, 58, 60 |

## Como ler a saída
- Cada alerta cita o conceito que o justifica (`[conceito 54]`). É **heurística**: confira cada alerta; "melhor" pode
  ser legítimo num contexto, "inválido" pode estar num texto de documentação.
- `--json` devolve as medidas e os alertas para outro agente; `--estrito` sai com código 1 se houver alerta (CI).
- Entradas: Markdown/texto (rótulos entre colchetes `[Assim]` contam como botão; linha `Assunto:` conta como assunto
  de e-mail), HTML/TSX (texto de `<button>` e `<a>`), JSON de mensagens (todas as strings).

## Limiares (e origem)
| Medida | Limiar | Origem |
|---|---|---|
| Assunto de e-mail | ≤ 40 caracteres | T4D passo 22; conceitos 49 e 60 |
| Primeira frase | ≤ 14 palavras | T4D passos 4 e 6; conceito 49 |
| Média por frase | ≤ 20 palavras | conceito 54 [INFERÊNCIA 2026-10-27] |
| Frase longa | > 35 palavras | conceito 54 [INFERÊNCIA 2026-10-27] |
| Parágrafo | ≤ 60 palavras (~4 linhas no celular) | conceito 54 [INFERÊNCIA 2026-10-27] |
| Flesch PT | ≥ 50 para público geral | fórmula de Martins et al. (1996); limiar [INFERÊNCIA 2026-10-27]; sílabas por aproximação |
| Listas de palavras | ver o código (comentários com a origem) | doc 24 Y01, Y08; LC p8, p53; conceito 50 |

## Testado
- 2026-10-27, Node da máquina: 4 amostras (e-mail ruim com 9 alertas, e-mail bom sem alertas, HTML com botão "OK",
  JSON de mensagens com "inválido"); `--estrito` devolve 1 com alertas.

## Ligações
- Usada em: [07-checklists-e-revisao/checklist-de-revisao.md](../07-checklists-e-revisao/checklist-de-revisao.md) (itens ⚙),
  [03-titulos-e-ganchos/ritmo-e-escaneabilidade.md](../03-titulos-e-ganchos/ritmo-e-escaneabilidade.md), seções "Como
  medir" dos conceitos 49–54.
- Complemento: skill `legibilidade-flesch-kincaid` (nota e reescrita no nível do público) e
  `04_recursos/ferramentas/auditoria-botoes-campos.py` (código de app: primários por tela, campos sensíveis).
