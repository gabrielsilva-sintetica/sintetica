---
id: contraste
titulo: "Contraste"
familia: grafico
grupo: composicao
pergunta: "o que é diferente precisa parecer diferente"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Contrast (Itten's pairs); Colour Contrast (seven kinds) — 2026-10-24"
  - "butterick: bold or italic; mixing fonts; maxims (things that look different should be different) — 2026-10-24"
  - "WCAG 2.2: 1.4.3, 1.4.11 (via tópico 16) — 2026-10-01"
  - "WCAG 2.2, 1.4.3 Contrast (Minimum), w3.org/WAI/WCAG22/Understanding/contrast-minimum — 2026-10-27"
  - "WCAG 2.2, 1.4.11 Non-text Contrast, w3.org/WAI/WCAG22/Understanding/non-text-contrast — 2026-10-27"
  - "IBM Carbon, Color tokens (papéis, temas, contraste por token), carbondesignsystem.com/elements/color/tokens — 2026-10-27"
  - "GOV.UK Design System, Colour (funções, não hex; cores funcionais), design-system.service.gov.uk/styles/colour — 2026-10-27"
medidas:
  - "texto ≥ 4,5:1; texto grande, bordas e ícones de controle ≥ 3:1 | axe-core ou DevTools | tópico 16"
  - "nenhuma informação só por cor (teste do cinza) | print em escala de cinza | seção Como medir"
topicos: [16, 02, 21, 29, 31]
docs: [16, 29, 33, 31]
repos: [axe-core-npm, web-interface-guidelines, aria-practices, carbon, uswds]
vm: [saadeghi/daisyui, nuxt/ui]
ferramentas: [detectar-pilha.js, auditoria-botoes-campos.py]
toolkits: [direcao-de-design]
conceitos: [cor, hierarquia, enfase-e-ponto-focal, tipografia, escala-e-proporcao, dados-densos, preferencias-do-usuario]
tensoes: []
---

# 07 — Contraste

## Em uma frase
Contraste é diferença percebida — de tamanho, peso, cor, forma, posição — e é a ferramenta que cria ponto focal e
hierarquia; sem ele tudo fica igual e nada se destaca.

## Quando importa e quando não usar
- Importa quando "nada se destaca", quando texto claro some, quando estados se confundem, e sempre como piso de
  acessibilidade.
- Contraste exagerado em tudo é tão ruim quanto nenhum: um deve dominar.

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] Contraste valoriza os dois lados de um par. Itten (Bauhaus) listou pares de composição —
  grande/pequeno, duro/macio, grosso/fino, leve/pesado, reto/curvo, muito/pouco, claro/escuro, diagonal/circular… —
  e sete contrastes de cor (ver [02](02-cor.md)). Nenhum layout usa um só, mas **um deve dominar**. Em texto, o
  contraste vem de cor, de serifa × sem serifa, de estilos pouco comuns juntos ou de tipo no lugar de imagem. Quando o
  contraste cai, o interesse cai junto.
- [LIDO 2026-10-24: Butterick] Coisas iguais devem parecer iguais; coisas diferentes devem **ser** diferentes. E o ajuste vem
  no menor passo visível — contraste exagerado é tão ruim quanto nenhum.

## Regras de decisão
- Piso legal, não estilo: 4,5:1 para texto normal, 3:1 para texto grande e para bordas/ícones de controle (WCAG 1.4.3
  e 1.4.11). APCA é estudo, não norma.
- Escolha **um** contraste dominante por composição (BCcampus §3.3); os outros apoiam.
- Ajuste no menor passo visível (Butterick): com fonte variável, use pesos intermediários (450, 550) antes de saltar.
- Variante de botão = nível da ação: uma `solid` por tela, depois `outline`, `ghost`, `link` ([14](14-hierarquia.md)).
- Estado nunca só por cor: texto, ícone ou nome acessível (Hermès faz no nome acessível, doc 29).
- Texto grande = ≥ 24 px, ou ≥ 18,5 px em negrito (WCAG 1.4.3); a razão não se arredonda: 4,499:1 falha.
- Borda de campo, ícone e indicador de estado ≥ 3:1 contra a cor vizinha; componente inativo é exceção (WCAG 1.4.11).

## Como vira interface
- **Pares de token** garantem contraste por construção: `primary` / `primary-content` (daisyUI), `x` / `x-foreground`
  (shadcn). A regra 9 da skill de cor da daisyUI: o par precisa ter contraste claro em **todos** os temas
  [LIDO 2026-10-24: doc 33].
- `prefers-contrast: more` e `forced-colors: active` (modo alto contraste do Windows): bordas reais em vez de sombra.
- Contraste de peso: `font-weight` com fonte variável permite passos finos (450, 550) em vez de saltar 400→700.

## Tokens e componentes
- Variantes de botão são uma escada de contraste: `solid` > `outline` > `ghost` > `link` (Nuxt UI, Chakra). A escolha
  da variante **é** a decisão de hierarquia ([14](14-hierarquia.md)).
- Peças do repositório e para quê: medidor automático de contraste (`05_terceiros/repos_ref/axe-core-npm`); regras de interface da
  Vercel (`05_terceiros/repos_ref/web-interface-guidelines`); botões e campos sem estado visível
  (`04_recursos/ferramentas/auditoria-botoes-campos.py`); acessibilidade base e tema
  ([tópico 16](../../topicos/16-acessibilidade-base.md), [tópico 21](../../topicos/21-tema-claro-escuro-i18n.md));
  [checklist do tópico 29](../../topicos/29-checklist-qa-final.md).

## Piso técnico
- WCAG 1.4.3 (texto) e 1.4.11 (componentes) em claro e escuro.
- `forced-colors: active` testado: bordas reais, não só sombra ou fundo.
- Foco visível com contraste ≥ 3:1 contra o fundo.

## Evidência de mercado
[MEDIDO 2026-10-24: doc 29]
- **Hermès** põe o estado no nome acessível ("Conta, desconectado", "Sacola, vazio"): o contraste de estado não
  depende só do visual.
- **Chanel**: menu inteiro em caixa-alta — contraste de forma alto, mas caixa-alta em itens longos pesa na leitura.
- [LIDO 2026-10-27: Carbon, Color tokens] **IBM Carbon** escreve o contraste exigido na própria descrição do token
  (4,5:1 AA para texto, 3:1 AA para elemento não textual) — o contraste vira propriedade do token, não verificação tardia.
- [LIDO 2026-10-27: GOV.UK, Colour] **GOV.UK** exige WCAG 2.2 1.4.3 AA em texto e elementos interativos e tem um amarelo
  de foco com texto escuro por cima, usado só para foco.

## Como medir
- axe (contraste de cor), DevTools (razão de contraste de cada texto), e o teste do cinza: imprima a tela em escala
  de cinza; o que era diferente só pela cor some.

## Treino
1. Em um card, crie hierarquia **sem mudar o tamanho** (só peso, cor e espaço). Depois **só com tamanho**. Compare.
2. Rode axe numa página de painel e corrija o pior contraste mantendo a marca.

## Tensões e erros comuns
- Texto cinza-claro "elegante" sobre branco: falha 4,5:1 e some ao sol.
- Contraste por cor apenas (erro em vermelho sem ícone nem texto).

## Onde aplicar
- **Qualquer produto:** par fundo/conteúdo em todos os tokens; estados com texto; testar em `forced-colors`.
- **Painel ou área logada:** variante de botão escolhida pelo nível da ação (uma `solid` por tela).
- **Landing e loja:** o contraste dominante aponta para o CTA.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [16](../../topicos/16-acessibilidade-base.md) · [02](../../topicos/02-design-tokens.md) · [21](../../topicos/21-tema-claro-escuro-i18n.md) · [29](../../topicos/29-checklist-qa-final.md) · [31](../../topicos/31-padroes-ux-plataformas-colecionaveis-e-trading.md)
- **Docs:** [16](../../../02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [axe-core-npm](https://github.com/dequelabs/axe-core-npm) · [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) · [aria-practices](https://github.com/w3c/aria-practices) · [carbon](https://github.com/carbon-design-system/carbon) · [uswds](https://github.com/uswds/uswds)
- **Estudados na VM:** [saadeghi/daisyui](https://github.com/saadeghi/daisyui) · [nuxt/ui](https://github.com/nuxt/ui)
- **Ferramentas:** [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js) · [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Vizinhos:** [Cor](02-cor.md) · [Hierarquia](14-hierarquia.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Tipografia](05-tipografia.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md)
- **Quem aponta para cá:** [Cor](02-cor.md) · [Tipografia](05-tipografia.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Hierarquia](14-hierarquia.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md)
<!-- ligacoes:fim -->
