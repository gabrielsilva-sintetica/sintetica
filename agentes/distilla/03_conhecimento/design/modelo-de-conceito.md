# Modelo de conceito do índice

> Formato aprovado em 2026-10-27 (frente A do índice). Todo arquivo de `03_conhecimento/design/conceitos/NN-slug.md` segue este
> modelo; o gerador (`node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir`) recusa campo ou seção faltando. Copie o
> bloco abaixo, troque os valores e apague os comentários.

## Cabeçalho YAML

```yaml
---
id: velocidade-de-carga            # chave estável (slug); é o que o grafo e os vizinhos usam
titulo: "Velocidade de carga e orçamento de peso"
familia: qualidade                 # grafico | layout | ux | qualidade | marca | copy | conversao | processo
grupo: carga                       # subgrupo livre dentro da família (no gráfico: elemento, composicao, percepcao, organizacao, tempo, repertorio)
pergunta: "o que aparece primeiro, e quanto pesa até lá?"
estado: rascunho                   # rascunho | pronto (critério abaixo)
revisado: 2026-10-27
fontes:                            # qualquer fonte, com seção e data quando externa
  - "doc 35 §4"
  - "web.dev/articles/lcp (acesso 2026-10-27)"
medidas:                           # "o que medir e o limiar | ferramenta | onde está o como"
  - "LCP p75 ≤ 2,5 s | lighthouse ou chrome-devtools-mcp | tópico 26"
topicos: [17, 18, 26]              # números de 03_conhecimento/topicos/NN-*.md
docs: [06, 11, 35]                 # números dos docs NN_*.md
repos: [web-vitals]                # nomes da 1ª coluna de 05_terceiros/repos_ref/MANIFESTO.md
vm: [dono/nome]                    # estudados só na VM (doc 33)
ferramentas: [detectar-pilha.js]   # arquivos de 04_recursos/ferramentas/
toolkits: [direcao-de-design]      # pastas de 04_recursos/toolkits/
starter_kit: [nextjs]              # pastas de 04_recursos/starter_kit/
links: [desempenho.md]             # arquivos de 04_recursos/links/
mcp: [chrome-devtools-mcp]         # nome como aparece em 04_recursos/mcp/catalogo.md
conceitos: [enfase-e-ponto-focal]  # vizinhos (devem ligar de volta)
tensoes: [animacao-e-transicao]    # conceitos com que este briga; a seção "Tensões" explica
---
```

Campos obrigatórios: `id`, `titulo`, `familia`, `grupo`, `pergunta`, `estado`, `revisado`, `fontes`, `medidas`. As
listas de ligação podem ficar vazias, mas um conceito `pronto` precisa de pelo menos um artefato do repositório.

## Corpo: seções fixas, nesta ordem

| # | Seção (`## …`) | O que responde | Obrigatória |
|---|---|---|---|
| 1 | Em uma frase | o conceito sem jargão | sim |
| 2 | Quando importa e quando não usar | sinais de que o problema é este; quando o conceito não manda | sim |
| 3 | O que a evidência diz | fontes em palavras próprias, cada linha com marca ([LIDO], [MEDIDO]…) | sim |
| 4 | Regras de decisão | "se X → faça Y", com limiar e origem; é o que o agente aplica | sim |
| 5 | Como vira interface | HTML, CSS, copy ou componente | sim |
| 6 | Tokens e componentes | onde o conceito mora no sistema e que peça do repositório o realiza, e para quê | sim |
| 7 | Piso técnico | acessibilidade, peso, sem JS obrigatório, CSP estrita | sim |
| 8 | Evidência de mercado | o que se mediu ou observou em sites, apps e bibliotecas de grandes marcas; se não houver, **lacuna declarada** | sim |
| 9 | Como medir | detalha as `medidas` do YAML: passo, ferramenta, limiar | sim |
| 10 | Treino | exercícios com entrega verificável | sim |
| 11 | Tensões e erros comuns | conflitos com outros conceitos e erros vistos | sim |
| 12 | Onde aplicar | landing, loja, SaaS/painel, app (geral, nunca um cliente) | sim |
| 13 | Ligações (gerado) | escrita pelo gerador entre `<!-- ligacoes:inicio -->` e `<!-- ligacoes:fim -->` | gerada |

Não existe mais a seção "No repositório": a lista de artefatos sai do YAML na seção 13, e a explicação de **para que**
serve cada peça vai na seção 6.

## Datas (auditoria de 2026-10-27)
- Toda fonte do YAML termina com a data AAAA-MM-DD em que foi lida ou medida (`"doc 33 (…) — 2026-10-24"`).
- Toda marca do corpo leva a data logo depois da palavra: `[LIDO 2026-10-24: BCcampus §3.3]`, `[MEDIDO 2026-10-24: doc 29]`,
  `[INFERÊNCIA 2026-10-24]`, `[SEM VISUAL 2026-10-27: não confirmado]`. A data é a da fonte citada (data do doc ou da
  leitura), não a do dia em que o conceito foi editado.
- Regra de vídeo (`REGRAS_DE_EXECUCAO.md` §Vídeos): exemplo visual de vídeo só vira regra depois de visto nos quadros
  do trecho; sem isso, `[SEM VISUAL AAAA-MM-DD: não confirmado]` e nada de generalizar.

## Quando um conceito está `pronto`
1. ≥ 1 fonte com marca de evidência na seção 3; **todas** as fontes e marcas com data (o gerador confere sempre);
2. ≥ 1 regra de decisão com **limiar** (número ou comparador ≤ ≥ < > =, fora de referências como "doc 33" ou "WCAG
   1.4.3") **e a fonte citada na própria linha** (doc, tópico, apostila, WCAG, biblioteca) — o gerador confere;
3. ≥ 1 medida no YAML com ferramenta;
4. ≥ 1 artefato do repositório ligado (tópico, doc, clone, ferramenta, toolkit ou kit);
5. ≥ 1 treino com entrega.
O que não cumpre fica `rascunho` e aparece no README como lacuna para as rodadas. Conceito `pronto` que deixa de
cumprir vira pendência no gerador até ser corrigido ou rebaixado.

## Padrão de índice (todas as pastas do repositório)

> Regra de Gabriel (2026-10-27, `REGRAS_DE_EXECUCAO.md` §Índices): índice em **todas** as pastas, em várias
> hierarquias, e o agente **sempre** passa pelo índice antes de ler. Vale para as frentes B–F e para tudo o que vier.

**Três níveis:**

| Nível | Arquivo | Responde | Exemplo |
|---|---|---|---|
| 0 — geral | `README.md` da raiz | o que é o repositório, ordem de leitura, tabela de **assuntos** (pastas) com link para o índice de cada um | `README.md` |
| 1 — assunto | `<pasta>/README.md` | o que a pasta é, todos os itens dela (arquivos e subpastas), conexões com outras pastas, como acrescentar | `03_conhecimento/design/README.md`, `04_recursos/toolkits/README.md` |
| 2 — grupo | `<pasta>/<sub>/README.md` **ou** índice de grupo gerado | os itens de um grupo (subpasta, família, tipo de componente) | `03_conhecimento/design/familias/grafico.md`, `04_recursos/toolkits/geracao-de-imagens/README.md` |

O índice de conceitos segue a mesma escada: `README.md` (raiz) → `03_conhecimento/design/README.md` (assunto) →
`03_conhecimento/design/familias/<familia>.md` (grupo: conceitos por `grupo`) → `03_conhecimento/design/conceitos/NN-*.md`. A pasta
`03_conhecimento/design/conceitos/` tem índice próprio (`03_conhecimento/design/conceitos/README.md`), gerado.

**Formato de todo índice (nível 1 ou 2):**
1. Título e **uma frase** do que a pasta é.
2. Linha **"Sobe para:"** com link para o índice do nível de cima (a raiz não tem).
3. Tabela **Item | O que é | Quando ler ou usar**, com **todo** arquivo e subpasta da pasta (subpasta aponta para o
   próprio índice).
4. **Conexões:** de que pastas recebe, para quais entrega, que conceitos do índice serve (link para `03_conhecimento/design/`).
5. **Como acrescentar** (opcional; obrigatório em pasta que cresce: conceitos, tópicos, toolkits, ferramentas, links).

**Regras:**
- Índice que pode ser gerado é gerado (entre marcadores `<!-- nome:inicio … -->` / `<!-- nome:fim -->`); o resto é
  escrito à mão e atualizado no mesmo ato em que um item entra ou sai.
- Fora do padrão: `.git/`, `node_modules/`, `.next/`, o conteúdo de cada clone em `05_terceiros/repos_ref/<nome>/` (o índice de
  `05_terceiros/repos_ref/` é o `MANIFESTO.md` gerado) e pastas ocultas.
- Conferência: `node 04_recursos/ferramentas/conferir-indices.mjs` lista pasta sem `README.md`, índice que não sobe ao pai e item
  que o índice não cita; `--conferir` falha se houver algum (roda no fim da frente, com o gerador do índice).

## Numeração
Os 17 primeiros ficam como estão (caminhos citados em ~250 links). Os novos usam os números reservados na proposta
aprovada (frente A, 2026-10-27): 18 gráfico · 19–23 layout · 24–33 UX · 34–43 qualidade · 44–48 marca · 49–54 copy ·
55–61 conversão · 62–64 processo (o 16 também é `processo`).
