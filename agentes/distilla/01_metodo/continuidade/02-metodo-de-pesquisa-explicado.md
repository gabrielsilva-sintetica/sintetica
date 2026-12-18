# 02 — O método de pesquisa explicado (e por que é assim)

> O manual operacional é o [METODO_DE_PESQUISA.md](../METODO_DE_PESQUISA.md) (§1–§20). Este arquivo explica a lógica,
> conta como o método chegou aqui e lista as lições que mudaram regras. Para executar, use o METODO e o
> [RITUAIS.md](../../RITUAIS.md); para entender, leia este.

## 1. A ideia central
Uma **rodada** estuda um tema com cotas fixas e devolve três coisas: **evidência** (doc NN com marcas e fontes
datadas), **regra** (o que entra nos tópicos e na malha de design) e **ferramenta** (script, kit, MCP, link). Nada de
estudo que não muda o comportamento de quem constrói.

Cotas por rodada (desde a 5): 10 repositórios, 10 links, 20 sites de grandes marcas (1440 e 375 px), 20 apps (sem
instalar), 20 vídeos (ou 30, quando o humano pede). O par de docs é `NN` (repos/links/sites/apps) e `NN+1` (vídeos).

## 2. Por que cada tipo de fonte
| Fonte | O que só ela dá | Risco que o método controla |
|---|---|---|
| Repositório | como foi construído de verdade (código, licença, testes, a11y por grep) | clone grande → VM; licença divergente LICENSE × package.json |
| Link (guia, galeria, doc) | estado da arte e vocabulário | texto de terceiros → resumo próprio |
| Site de grande marca | padrão validado em escala + a **pilha** que o sustenta | antirrobô → não contornar; observar só páginas públicas |
| App | qualidade de uso em produto de bilhões | não instalar; ficha da loja; cópias com o mesmo nome |
| Vídeo | raciocínio de especialistas e demonstração | IP bloqueado → VM; nunca guardar transcrição |
| Apostila/livro | fundamentos estáveis e vocabulário de design | só fonte legal; conectar, não reescrever |
| Biblioteca de componentes | CLI, registry, MCP e **skills para agentes** | código copiado → só referência; medir movimento reduzido |
| MCP/CLI | ação direta para agentes | versão ≥ 2 semanas; telemetria desligada; aperto de mão |

## 3. Medir, marcar, salvar
- **Marcas**: [LIDO] (código/doc oficial), [MEDIDO] (contado/rodado nesta data), [OBSERVADO] (visto na interface, com
  largura), [TRANSCRIÇÃO OFICIAL], [SEM TRANSCRIÇÃO: texto-base], [ESTIMADO], [NÃO CONFIRMADO], [INFERÊNCIA].
- **Medidores padronizados** (o mesmo critério em todas as rodadas): `medir-repo.py` (use client, style=, reduced
  motion, aria/role/label, deps pesadas), `inventariar-biblioteca.py` (CLI, MCP, registry, llms.txt, skills, CSS
  moderno), `detectar-pilha.js` (pilha e sinais de página), `capturar-telas.mjs`, `fichas-google-play.py`, webstatus.dev
  (Baseline), `npm view` (versões), `conferir-links.mjs` (status).
- **Onde salvar**: tabela do [AGENTS.md](../../AGENTS.md) "Onde salvar cada coisa". Resumo: estudo → doc NN; receita →
  tópico; conceito → `03_conhecimento/design/`; script → `04_recursos/ferramentas/`; kit → `04_recursos/toolkits/`; link → `04_recursos/links/`; MCP → `04_recursos/mcp/`; peso → Drive.
- **Formato do doc** (METODO §12): cabeçalho em citação (data, foco, o que não repete, marcas) → §0 resumo em tabelas →
  fichas → padrões transversais com contagem ("8 de 20…") → erratas → fontes datadas → aplicações gerais (a)–(d).

## 4. Histórico das rodadas (o que cada uma acrescentou ao método)
| Rodada / docs | Tema | O que mudou no método |
|---|---|---|
| 01–15 | análise de dois sites reais (Web Star e Sintetica), repositórios de CSS e performance, templates | nasceram os guias `03_conhecimento/topicos/` e o padrão de medir em navegador |
| 1–4 (16–24) | shadcn/React Bits/Layers, sites e repos semelhantes, vídeos de UX, MCPs/CLIs/skills, back-office | aperto de mão de MCP; versão ≥ 2 semanas; transcrição nunca salva; skills locais fixas |
| 5 (25–26) | conversão e e-commerce | sites e apps de grandes marcas; capturas no Drive; `capturar-telas.mjs`; tópico 36 |
| 6 (27–28) | tecnologia e SaaS | roteiro de extração em JS por site; `medir-repo.py`; sessões recusadas → orquestrador faz |
| 7 (29–30) | moda, arte e cultura | **pilha detectada → onde aprender** (`detectar-pilha.js`); apps na VM; 30 vídeos |
| 8 (31–32) | escrita, IA que gera UI; imagem, ícone e vetor | **VM do Colab** como rota principal (`pesquisa-na-vm`, `estudo-de-videos`); Nano Banana/Antigravity |
| extra (33–34) | 10 bibliotecas com CLI/MCP; 2 apostilas de design | **malha `03_conhecimento/design/`** com YAML e gerador; pacote de contexto para agentes; `direcao-de-design` |
| extra (35) | lições de aplicação num produto real | lição de produto vira **regra geral** no checklist |

## 5. Lições que viraram regra (para não repetir)
1. **Antirrobô é a regra nos grandes varejistas**, também para o IP do Colab (7 de 20 alvos na rodada 8). Rota: VM →
   navegador embutido → trocar o item. Nunca contornar.
2. **YouTube bloqueia o IP local** (`IpBlocked`) — legendas pela VM; se a VM também for bloqueada, texto-base oficial.
3. **Busca de app por nome devolve cópias** quando a marca não tem app oficial (Dribbble, Procreate, Unsplash).
4. **Duas sessões em paralelo criaram kits iguais** — antes de criar pasta, perguntar (F6).
5. **Afirmar sem medir escapa fácil** em texto de síntese — revisar cada "observado" contra a nota da medida.
6. **A primeira otimização pode piorar** (doc 35) — medir antes e depois, sempre.
7. **Hierarquia é o conceito mais violado** em sites de marca (sem h1, vários h1, sem landmarks); **herói = LCP** é o
   segundo (lazy no herói, sem alt).
8. **Bibliotecas boas tratam movimento reduzido**; as de efeito muitas vezes não (0 arquivos) — divisor de qualidade.
9. **Pedido do humano no meio da rodada** pode chegar a várias sessões ao mesmo tempo — coordenar por mensagem e
   registrar quem ficou com o quê no MD 36.

## 6. Como abrir a próxima rodada (resumo)
1. `PLANO_DE_RODADAS.md`: tema, cotas, número do doc (próximo: 36).
2. Brief a partir de `instrucoes/brief-rodada-*.md` (com "Ler e só isto", touch, do-not-touch).
3. MD de execução no ato 1; VM com nome próprio; uma frente por sessão.
4. Estudar pelos rituais do `RITUAIS.md` §3; ligar cada padrão à malha.
5. Fechar pelo `RITUAIS.md` §6 e pelo `instrucoes/checklist-fim-de-rodada.md`.
