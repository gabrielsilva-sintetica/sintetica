# 01 — Visão e arquitetura do conhecimento

## 1. O que é
> Fonte do objetivo: [MANIFESTO.md](../../MANIFESTO.md). Este arquivo explica a arquitetura que o serve.

Um **super-repositório de conhecimento de front-end, UX e design**, construído por pesquisa com evidência (código lido,
medidas em navegador, sites e apps de grandes marcas, vídeos, apostilas, bibliotecas de componentes, MCPs). Serve a dois
públicos:
1. **Qualquer agente ou pessoa** que vai construir ou melhorar um site/app — consulta o guia do problema e aplica.
2. **Um futuro agente de otimização de front-end/UX** (arquivo 05), que vai usar esta base como memória e critério.

Não é o repositório de um produto. Produtos (de qualquer cliente) leem daqui e escolhem; nada aqui é escrito para um deles.

## 2. As camadas (de baixo para cima)

```
6. 06_agente/            especificação do agente de otimização (o que faz, entradas, ferramentas, critérios)
5. 04_recursos/toolkits/ · 04_recursos/ferramentas/ · 04_recursos/mcp/ · 04_recursos/cli/ · 04_recursos/apis/
                      o conhecimento virado AÇÃO: scripts, kits, skills, MCPs configurados
4. 03_conhecimento/design/            a MALHA: 64 conceitos em 8 famílias (design gráfico, layout, UX, qualidade, marca, copy, conversão, processo) ligando tudo abaixo (mapa, índice reverso, grafo)
3. 03_conhecimento/topicos/           36 guias práticos (receita, parâmetros, armadilhas, checklist) — "como fazer"
2. NN_*.md (raiz)     35 docs de estudo com evidência — "o que foi visto, medido e lido, e onde"
1. fontes             05_terceiros/repos_ref/ (clones), 04_recursos/links/ (massas de links), Drive (capturas), vídeos, apostilas, sites
```

- **Para cima** cada camada condensa a de baixo: muitos docs → um tópico; muitos tópicos e docs → um conceito; um
  conceito → uma regra de agente.
- **Para baixo** cada afirmação aponta a evidência: conceito → doc/tópico → repositório/site/vídeo com data.
- **Na horizontal** o grafo: conceitos se ligam entre si (vizinhos), e o índice reverso diz, para cada artefato, que
  conceitos ele serve.

## 3. Os arquivos que governam
| Arquivo | Papel | Quem muda |
|---|---|---|
| `AGENTS.md` (+ `CLAUDE.md`) | porta de entrada de qualquer agente | orquestrador |
| `RITUAIS.md` | rituais de sessão, eficiência e estudo — leitura obrigatória | orquestrador |
| `METODO_DE_PESQUISA.md` | o manual de pesquisa (§1–§20) | orquestrador |
| `PLANO_DE_RODADAS.md` | rodadas programadas, cotas, numeração | orquestrador |
| `DRIVE.md` | Drive: pastas, regras, inventário | orquestrador |
| `PROMPT_ORQUESTRADOR.md` | prompt original do chat orquestrador (histórico e regras R1–R12) | humano |
| `03_conhecimento/topicos/30-…` | índice geral, erratas, mapa problema → guia, tabela de confiança | orquestrador |
| `03_conhecimento/design/conceitos/*.md` (YAML) | fonte única das ligações da malha | orquestrador |

## 4. Papéis
- **Humano (Gabriel, "diretor")**: decide escopo, aprova o que é irreversível, faz login/chave quando precisa. Não roda
  comandos — o agente executa e relata.
- **Orquestrador**: dono dos arquivos gerais; abre e coordena sessões; integra, revisa por último, commita, faz push.
- **Sessões de pesquisa**: uma frente cada (doc NN + MD NN + kit próprio declarado); não commitam.
- **Ambientes**: Claude Code (pesquisa/código/Git), Antigravity (imagem com Nano Banana), VM do Colab (computação),
  Drive (peso).

## 5. Princípios que atravessam tudo
1. **Evidência antes de opinião** — marca em toda afirmação ([LIDO], [MEDIDO], [OBSERVADO], [INFERÊNCIA]…).
2. **Interconexão** — nenhum estudo fica solto: liga a conceito, tópico, artefato.
3. **Absorver, não reescrever** — de uma fonte sai índice, conexão, regra, treino e ferramenta; resumo puro é inútil.
4. **Transferibilidade** — todo trabalho deixa MD de execução com próximo ato; outro agente continua sem conversa.
5. **Leve local, pesado na VM.**
6. **Acessibilidade, desempenho e "sem JS obrigatório / CSP estrita" como piso** em toda aplicação.
