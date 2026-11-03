# Os 2 MDs base de todo projeto e o pacote de pedido ao Worker

```
Projeto:     Sintetica (estrutura multi-agêntica / A2A)
Família:     Execução
Origem:      ordem do Gabriel Silva em 03/11/2026
Modelos:     processo/base_standard_rituals_v2/templates/CONTEXTO_DA_EMPRESA.md e CONTEXTO_DO_PROJETO.md
Código:      scripts/worker/pacote.mjs (monta o pacote), services/executor-vps/src/aviso.mjs (liga ao pedido)
```

## 1. O que o Gabriel pediu (03/11/2026, palavras dele)
> "SEMPRE envie contexto suficiente do projeto (e aí nesse caso, o mais eficiente para guardar tokens é criar 2 MDs base em todo projeto, um MD contextual da empresa e dos serviços que fazemos para ela e dos objetivos dela com o serviço; do projeto, de como fazemos, o que resolve, em que ponto está, etc; ambos seriam naturalmente atualizados como parte dos rituais de sessão, ou seja, adicionamos mais 2 MDs para os rituais de sessão); com essa lógica, o modelo que envia para o Worker não gasta quase nada de Token, pois ele envia os MDs contextuais, escreve mais 2-4 parágrafos do que precisa extrair do documento, site, PDF, arquivo, repositório, etc e então, recebe do Worker para onde enviou a informação que precisa ou o arquivo que precisa já construído ou o índice detalhado e contextual (para casos de documentos e repositórios massivos, o índice quebra a necessidade de tokens de entrada para análise pelo modelo, pois ele procura com embeddings muito mais pré-definidos com o índice entregue e o contexto a ser atrelado)."

Este MD não acrescenta regra além disso (R13). Ele fixa nome, lugar, esqueleto e o formato do pacote para que todo agente faça igual.

## 2. Os 2 MDs base (nome e lugar fixos)
Em todo projeto do painel (`painel.projects.slug`), na pasta `contexto/projetos/<slug>/`:

| Arquivo | Responde | Esqueleto |
|---|---|---|
| `contexto-da-empresa.md` | Quem é a empresa, quais serviços a Sintetica faz para ela, quais os objetivos dela com o serviço | `templates/CONTEXTO_DA_EMPRESA.md`: empresa, serviços que fazemos, objetivos, marca e linguagem, ponteiros, a confirmar |
| `contexto-do-projeto.md` | O que é o projeto, como fazemos, o que resolve, em que ponto está, decisões, ponteiros | `templates/CONTEXTO_DO_PROJETO.md`: o que é, o que resolve, como fazemos, em que ponto está, decisões, ponteiros exatos, armadilhas, a confirmar |
| `README.md` | Índice da pasta (R3) | arquivos e conexões |

- **Nada inventado.** O que não consta em fonte (repositório, banco, memória, Drive, palavra do Gabriel) fica escrito como `a confirmar`, com quem confirma. Os MDs de cada projeto citam as fontes no cabeçalho.
- **Tamanho:** até 12 KB cada (cerca de 3 mil tokens). Detalhe longo mora em outro MD e entra como ponteiro (arquivo e seção exatos). Eles existem para viajar em todo pedido.
- **Projeto interno** (painel-a2a, sintetica-site, aprendizado-frontend, veluna): a "empresa" é a própria Sintetica; o MD da empresa diz quem usa o produto e para quê.
- **Subprodutos** (por exemplo as peças do Veluna) ficam dentro do MD do projeto-pai, com ponteiro para o MD longo em `contexto/projetos/<nome>.md`.
- **Projeto novo** nasce com os dois MDs (copiados dos modelos) no ato 1; o ritual de abertura confere que existem.
- **Onde mais vivem (espelhos):** (a) Drive, subpasta `05` da pasta da empresa, quando o projeto tem pasta no Drive (`painel.projects.drive_folder_id`); (b) espelho de MDs do painel (`continuity_docs`, `a2a continuidade enviar <arquivo> --projeto <slug>`), de onde o painel e os agentes leem com `repo-md`. A fonte da verdade é o arquivo no Git.

## 3. O pacote de pedido ao Worker
Todo pedido a um Worker (DeepSeek, Kimi, Qwen, GLM, Gemini, ChatGPT/Oficina GPT, Grok, Origin, Claude de navegador, Cursor) é um pacote com seis partes, nesta ordem:

| # | Parte | Quem escreve |
|---|---|---|
| 1 | Contexto da empresa (`contexto-da-empresa.md`) | **código**, não o modelo |
| 2 | Contexto do projeto (`contexto-do-projeto.md`) | **código**, não o modelo |
| 3 | **O que extrair**: 2 a 4 parágrafos | o modelo remetente (única parte que ele escreve) |
| 4 | Fonte: link, caminho, anexo, repositório | o remetente (uma linha) |
| 5 | Formato de retorno (seção 4) | código, a partir de `arquivo`, `texto` ou `indice` |
| 6 | Onde entregar: arquivo, pasta, conversa, campo do painel | o remetente (uma linha) |

**Por que o remetente gasta quase nada:** ele não lê os MDs nem os copia para a conversa. Ele escreve só a parte 3 (e uma linha para a 4 e a 6); o código anexa o resto. O pedido sai com cerca de 6 mil tokens para o Worker, e o modelo que envia escreve algumas centenas.

**Como montar (três caminhos, o mesmo código):**
1. **Fila da VPS** (Atlas, Vega, Edwin, Distilla): `pedir_a_vps` com `projeto: "<slug>"`, `retorno: "arquivo|texto|indice"`, `fonte: "..."` e `prompt` = os parágrafos. O executor da VPS (que tem o repositório) anexa os MDs ao prompt, tanto para o Claude Code e o Cursor quanto para a Oficina GPT (`agente: "gpt"`). Sem `projeto`, o pedido segue como sempre foi.
2. **Linha de comando** (qualquer máquina com o repositório; para colar em Worker de navegador): `node scripts/worker/pacote.mjs --projeto <slug> --extrair-arquivo pedido.md --retorno indice --fonte "<link>" --entrega "<onde>" --saida pacote.md`. `--medir --projeto <slug>` mostra o tamanho dos dois MDs.
3. **Em código:** `montarPacote(...)` e `comContextoDoProjeto(...)` de `scripts/worker/pacote.mjs`.

O aviso do método (processo/08) fica uma vez só, no começo do prompt; o código o tira de dentro dos MDs ao montar. Se um dos MDs do projeto não existe, o pacote sai assim mesmo e diz qual falta (o Worker não preenche buraco com suposição).

### Como escrever os 2 a 4 parágrafos (parte 3)
1. **O que quer de volta**, concreto: "os prazos e multas do contrato", "as rotas HTTP e quem as chama", "10 variações da peça X".
2. **Onde olhar** dentro da fonte (seções, páginas, pastas) e o que ignorar.
3. **Para quê vai servir** (a decisão ou a tarefa seguinte), em uma frase; é o que decide o que é relevante.
4. **Restrições** que não estão nos MDs (prazo, formato do arquivo, o que o Gabriel disse hoje).
Nada de repetir o que os MDs já dizem.

## 4. Os três formatos de retorno
| Formato | Quando | O que o Worker devolve |
|---|---|---|
| `arquivo` | Imagem, documento, código, planilha que será usada como está | O arquivo final já construído, na melhor resolução ou qualidade da ferramenta, e uma linha dizendo onde ficou |
| `texto` | A resposta cabe em algumas páginas: dados, trechos, comparativos | Markdown estruturado, bem menor que a fonte, cada fato com origem exata; "não encontrei" quando não achar |
| `indice` | Fonte massiva (repositório inteiro, livro, site, dezenas de PDFs) | **Índice detalhado e contextual**, sem resumo: tabela com id, localização exata, do que trata, entidades e palavras-chave, por que importa para este projeto (ligado aos 2 MDs) e tamanho; depois a ordem de leitura, o que não vale ler e as lacunas |

O índice é o que "quebra a necessidade de tokens de entrada": o modelo que decide procura (por embeddings ou por palavra) dentro do índice, que já traz o contexto atrelado, e só abre os trechos que ele aponta. Índices de fontes que voltam a ser úteis ficam em `contexto/projetos/<slug>/indices/<fonte>.md` (com a data e a versão da fonte) e entram na pasta pelo `README.md`.

## 5. Uso 1: geração massiva de imagens
Faixas (decisão do Gabriel, contrato 11 e `agentes/camadas-piloto/skills/metodo-dos-workers`):
- **Qualidade altíssima:** GPT Image 2 (Oficina GPT, `agente: "gpt"`, `tipo: "imagem"`, saída original em `~/.sintetica/oficina-gpt/saidas/<id>/`) ou Gemini no navegador (4K, e o upscaling de toda peça antes da tela).
- **Simples e componentes 2D:** modelos gratuitos (Antigravity para componente e vetor; DeepSeek, Qwen e GLM para SVG e artefatos; Doubao e Qwen para imagem rápida). Volume: Grok Imagine.
- **Sempre:** PromptLens (linha única em inglês, do geral ao particular, termina em `AVOID:`; modelos em `agentes/distilla/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md`), o **brandbook** e a paleta (`docs/marca/`, `scripts/pecas/brandbook.py`; no cliente, a seção 4 do `contexto-da-empresa.md` e a pasta de identidade no Drive) e o nível de qualidade do prompt (o prompt é a peça que mais pesa; prompt solto o Gabriel não aceita).

Os 2 a 4 parágrafos de um pedido de imagem dizem: a peça e o uso (onde vai aparecer), a quantidade e as variações, a referência (arquivo ou link) e o que a peça precisa transmitir. Os MDs entram com o resto: quem é a empresa, a paleta, o tom, o que evitar. Retorno: `arquivo`. O prompt PromptLens final fica gravado junto da peça.

## 6. Uso 2: leitura massiva
- **Repositório público:** modelos que conectam ao GitHub: Origin e Cursor (CLI na VPS, `cursor-leitura`; contas `cursor-2` e depois `cursor-1`), conforme a regra de repositório do Manual de Bordo. Outros modelos de navegador que leiam repositório pelo GitHub entram quando o Grok Machine os homologar (`a2a manual`); até lá, **a confirmar**. Retorno: `indice`, com caminho e linha exatos.
- **Documentos, PDFs e sites:** Workers gratuitos de navegador (DeepSeek primeiro; Kimi para documento longo; Qwen e GLM); busca por sentido: API do Gemini. Retorno: `texto` quando cabe, `indice` quando a fonte é massiva.
- **Repasse:** o que voltou segue para o Diretor ou Gerente só com o ponteiro exato do que ele precisa ler (método do leitor, processo/08).

## 7. Quanto o remetente gasta (medido)
Teste real de 03/11/2026 (Oficina GPT da VPS, `agente: gpt`, `tipo: documento`, projeto `sintetica-site`, retorno `indice`, fonte `contexto/site/01_conteudo_por_pagina.md` anexada), tokens medidos com `count_tokens` da API da Anthropic:

| O quê | Tokens |
|---|---|
| O que o remetente escreveu (3 parágrafos, `pedido.md`) | **245** |
| Pacote que o Worker recebeu (2 MDs + parágrafos + formato), montado por código | 4.009 |
| Fonte indexada (30 KB) | 13.863 |
| Índice devolvido | 14.789 |

O pedido foi à fila com `ref.projeto`; quem montou o pacote foi o executor da VPS (zero token de modelo). O Worker citou os "dois MDs de contexto" e cruzou os números do case São José Viagens do site com os do MD (776 contatos, R$ 2.734,70 → R$ 129.757,35), ou seja, os MDs chegaram e foram usados. Duração: 240 s, custo para a Sintetica: nenhum (assinatura do ChatGPT). **Achado honesto:** para uma fonte de 14 mil tokens o índice saiu do tamanho da fonte (cada linha traz classificação e relevância); o ganho de tokens do índice aparece em fontes massivas, onde ele é bem menor que o todo. Para fonte pequena, prefira `texto` com a pergunta exata. Resultado guardado em `contexto/projetos/sintetica-site/indices/conteudo-por-pagina.md`.

## 8. Nos rituais
- **Abertura** (`04_RITUAL_DE_SESSAO.md` §2, v2 `02_SESSION_START.md` §3.1): ler os 2 MDs do projeto em que a sessão trabalha; se faltam, criar do modelo.
- **Fechamento** (`04` §4, v2 `03_SESSION_END.md` §2.2): atualizar a seção "em que ponto está" e as decisões do `contexto-do-projeto.md`, e o `contexto-da-empresa.md` se o serviço ou os objetivos mudaram; atualizar o cabeçalho (data e quem); reenviar os espelhos (Drive 05 e `continuity_docs`). É o que o pacote leva ao próximo Worker.

## 9. Arquivos e conexões (R3)
| Arquivo | O que é |
|---|---|
| `templates/CONTEXTO_DA_EMPRESA.md`, `templates/CONTEXTO_DO_PROJETO.md` | os modelos |
| `contexto/projetos/<slug>/` | os 2 MDs de cada projeto (lista em `contexto/projetos/README.md`) |
| `scripts/worker/pacote.mjs` e `pacote.test.mjs` | montagem do pacote e testes (sem rede, sem modelo) |
| `services/executor-vps/src/aviso.mjs` (`comContextoDoPedido`), `gpt.mjs`, `prompts.mjs` | ligação ao executor da VPS |
| `services/agente/src/tools/vps.ts` | `pedir_a_vps` com `projeto`, `retorno`, `fonte` |
| `agentes/camadas-piloto/skills/metodo-dos-workers/SKILL.md` | a skill do Atlas e do VEGA que cita este MD |
