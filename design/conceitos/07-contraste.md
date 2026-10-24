---
id: contraste
titulo: "Contraste"
familia: composicao
fontes:
  - "bc: 3.3 Contrast (Itten's pairs); Colour Contrast (seven kinds)"
  - "butterick: bold or italic; mixing fonts; maxims (things that look different should be different)"
topicos: [16, 02, 21, 29, 31]
docs: [16, 29, 33, 31]
repos: [axe-core-npm, web-interface-guidelines, aria-practices, carbon, uswds]
vm: [saadeghi/daisyui, nuxt/ui]
ferramentas: [detectar-pilha.js, auditoria-botoes-campos.py]
toolkits: [direcao-de-design]
conceitos: [cor, hierarquia, enfase-e-ponto-focal, tipografia, escala-e-proporcao]
---

# 07 — Contraste

## Em uma frase
Contraste é diferença percebida — de tamanho, peso, cor, forma, posição — e é a ferramenta que cria ponto focal e
hierarquia; sem ele tudo fica igual e nada se destaca.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.3] Contraste valoriza os dois lados de um par. Itten (Bauhaus) listou pares de composição —
  grande/pequeno, duro/macio, grosso/fino, leve/pesado, reto/curvo, muito/pouco, claro/escuro, diagonal/circular… —
  e sete contrastes de cor (ver [02](02-cor.md)). Nenhum layout usa um só, mas **um deve dominar**. Em texto, o
  contraste vem de cor, de serifa × sem serifa, de estilos pouco comuns juntos ou de tipo no lugar de imagem. Quando o
  contraste cai, o interesse cai junto.
- [LIDO: Butterick] Coisas iguais devem parecer iguais; coisas diferentes devem **ser** diferentes. E o ajuste vem
  no menor passo visível — contraste exagerado é tão ruim quanto nenhum.

## Como vira web
- **Contraste de acessibilidade** é piso legal, não estilo: 4,5:1 para texto normal, 3:1 para texto grande e para
  bordas/ícones de controle (WCAG 1.4.3 e 1.4.11). APCA é estudo, não norma.
- **Pares de token** garantem contraste por construção: `primary` / `primary-content` (daisyUI), `x` / `x-foreground`
  (shadcn). A regra 9 da skill de cor da daisyUI: o par precisa ter contraste claro em **todos** os temas
  [LIDO: doc 33].
- `prefers-contrast: more` e `forced-colors: active` (modo alto contraste do Windows): bordas reais em vez de sombra.
- Contraste de peso: `font-weight` com fonte variável permite passos finos (450, 550) em vez de saltar 400→700.

## Tokens e componentes
- Variantes de botão são uma escada de contraste: `solid` > `outline` > `ghost` > `link` (Nuxt UI, Chakra). A escolha
  da variante **é** a decisão de hierarquia ([14](14-hierarquia.md)).

## No repositório
- [Tópico 16](../../topicos/16-acessibilidade-base.md), [tópico 21](../../topicos/21-tema-claro-escuro-i18n.md),
  [checklist do tópico 29](../../topicos/29-checklist-qa-final.md).
- Medidor automático: `repos_ref/axe-core-npm`; regras de interface da Vercel: `repos_ref/web-interface-guidelines`.
- `ferramentas/auditoria-botoes-campos.py` acha botões e campos sem estado visível.

## Observado em sites [MEDIDO: doc 29]
- **Hermès** põe o estado no nome acessível ("Conta, desconectado", "Sacola, vazio"): o contraste de estado não
  depende só do visual.
- **Chanel**: menu inteiro em caixa-alta — contraste de forma alto, mas caixa-alta em itens longos pesa na leitura.

## Como medir
- axe (contraste de cor), DevTools (razão de contraste de cada texto), e o teste do cinza: imprima a tela em escala
  de cinza; o que era diferente só pela cor some.

## Treino
1. Em um card, crie hierarquia **sem mudar o tamanho** (só peso, cor e espaço). Depois **só com tamanho**. Compare.
2. Rode axe numa página da área logada e corrija o pior contraste mantendo a marca.

## Tensões e erros comuns
- Texto cinza-claro "elegante" sobre branco: falha 4,5:1 e some ao sol.
- Contraste por cor apenas (erro em vermelho sem ícone nem texto).

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Par fundo/conteúdo em todos os tokens; estados com texto; variante de botão escolhida pelo nível da ação (uma
`solid` por tela); testar em `forced-colors`.
