# Família Qualidade e performance de front-end (`qualidade`) — índice de grupo

> Gerado por `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs`. Não edite à mão. Sobe para: [índice de conceitos](../README.md). Modelo: [modelo-de-conceito.md](../modelo-de-conceito.md).

## Grupo `carga`

| # | Conceito | Pergunta | Estado | Primeira medida |
|---|---|---|---|---|
| 34 | [Velocidade de carga e orçamento de peso](../conceitos/34-velocidade-de-carga.md) | o que aparece primeiro, e quanto pesa até lá? | pronto | LCP p75 de campo ≤ 2,5 s (bom), > 4 s ruim |
| 36 | [Estabilidade visual](../conceitos/36-estabilidade-visual.md) | alguma coisa na tela muda de lugar sem que a pessoa tenha pedido? | pronto | CLS p75 ≤ 0,1 (bom); > 0,25 ruim |

## Grupo `interacao`

| # | Conceito | Pergunta | Estado | Primeira medida |
|---|---|---|---|---|
| 35 | [Resposta à interação (INP) e desempenho percebido](../conceitos/35-resposta-a-interacao.md) | quando a pessoa toca, a tela responde em menos de 200 ms — e, se não der, ela sabe que algo está acontecendo? | pronto | INP p75 ≤ 200 ms (bom); > 500 ms ruim |

## Grupo `arquitetura`

| # | Conceito | Pergunta | Estado | Primeira medida |
|---|---|---|---|---|
| 37 | [Fronteira cliente/servidor e modo de renderização](../conceitos/37-fronteira-cliente-servidor.md) | o que precisa mesmo rodar no navegador, e o que pode chegar pronto do servidor? | pronto | JS da rota inicial ≤ orçamento do tipo (landing estática ≤ 30 KB; app React ≤ 170 KB) |

## Grupo `resiliencia`

| # | Conceito | Pergunta | Estado | Primeira medida |
|---|---|---|---|---|
| 38 | [Melhoria progressiva](../conceitos/38-melhoria-progressiva.md) | se o JavaScript falhar, atrasar ou for bloqueado, a pessoa ainda lê e conclui a tarefa? | pronto | com JS desligado: h1 visível e ≥ 80% do texto da versão com JS |

## Grupo `acessibilidade`

| # | Conceito | Pergunta | Estado | Primeira medida |
|---|---|---|---|---|
| 39 | [Acessibilidade: semântica, estrutura e nomes](../conceitos/39-semantica-e-nomes.md) | a árvore de acessibilidade diz o mesmo que a tela: que página é, onde estão as partes, o que cada controle faz? | pronto | 1 h1 visível ou nomeado por página; níveis sem salto |
| 40 | [Acessibilidade: teclado e foco](../conceitos/40-teclado-e-foco.md) | dá para fazer tudo só com o teclado, vendo sempre onde se está? | pronto | 1º Tab = pular para o conteúdo, visível, levando a um id existente |
| 41 | [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](../conceitos/41-preferencias-do-usuario.md) | a interface obedece ao que a pessoa já configurou no aparelho? | pronto | com prefers-reduced-motion: reduce, 0 animações de deslocamento, escala, paralaxe ou laço rodando |

## Grupo `confianca`

| # | Conceito | Pergunta | Estado | Primeira medida |
|---|---|---|---|---|
| 42 | [Segurança e terceiros](../conceitos/42-seguranca-e-terceiros.md) | que código de fora roda nesta página, quem autorizou, e o que impede um script injetado de rodar? | pronto | CSP aplicada (não só report-only) com script-src por nonce ou hash, sem 'unsafe-inline' efetivo, object-src 'none', base-uri 'none' ou 'self' |

## Grupo `superficie`

| # | Conceito | Pergunta | Estado | Primeira medida |
|---|---|---|---|---|
| 43 | [Encontrabilidade: SEO técnico e superfície para agentes](../conceitos/43-encontrabilidade.md) | um buscador, um leitor de tela e um agente de IA conseguem ler, entender e citar esta página sem rodar JS? | pronto | título e h1 no HTML entregue; 1 <title> único por URL |

## Tópicos mais ligados nesta família

- [36-padroes-de-grandes-marcas.md](../../topicos/36-padroes-de-grandes-marcas.md) — 5 conceito(s)
- [17-performance-carga-codesplitting.md](../../topicos/17-performance-carga-codesplitting.md) — 4 conceito(s)
- [16-acessibilidade-base.md](../../topicos/16-acessibilidade-base.md) — 4 conceito(s)
- [26-medicao-lighthouse-webvitals-orcamento.md](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md) — 3 conceito(s)
- [15-reduced-motion.md](../../topicos/15-reduced-motion.md) — 3 conceito(s)
- [01-stack-e-renderizacao.md](../../topicos/01-stack-e-renderizacao.md) — 3 conceito(s)
- [18-imagens-fontes-cls.md](../../topicos/18-imagens-fontes-cls.md) — 2 conceito(s)
- [27-libs-vs-css-puro.md](../../topicos/27-libs-vs-css-puro.md) — 2 conceito(s)
- [19-terceiros-consent-analytics.md](../../topicos/19-terceiros-consent-analytics.md) — 2 conceito(s)
- [23-formularios-e-upload.md](../../topicos/23-formularios-e-upload.md) — 2 conceito(s)
