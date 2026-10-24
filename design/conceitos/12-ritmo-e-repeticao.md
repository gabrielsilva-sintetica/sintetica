---
id: ritmo-e-repeticao
titulo: "Ritmo e repetição (consistência e sistema)"
familia: composicao
fontes:
  - "bc: 3.3 Rhythm; 3.3 Repetition; 3.1 (designers create systems other people implement)"
  - "butterick: maxims (be consistent; relate each new element to existing ones); paragraph and character styles"
topicos: [02, 22, 34, 36, 27]
docs: [16, 17, 33, 31]
repos: [shadcn-ui, style-dictionary, storybook, tailwindcss, carbon, primer-react, govuk-frontend, uswds, base-ui, ark-ui, park-ui, heroui, kibo-ui, coss-ui, untitledui-react, diceui]
vm: [saadeghi/daisyui, nuxt/ui, chakra-ui/chakra-ui, irsyadadl/intentui, jnsahaj/tweakcn, kokonut-labs/kokonutui]
ferramentas: [inventariar-biblioteca.py, gerar-manifesto-repos-ref.mjs]
toolkits: [direcao-de-design, pesquisa-na-vm]
conceitos: [gestalt, hierarquia, grid-e-sistemas, cor, tipografia, processo-e-brief]
---

# 12 — Ritmo e repetição

## Em uma frase
Repetir o mesmo tratamento para a mesma função cria consistência; variar a densidade de propósito cria ritmo. Um
**design system** é repetição levada a sério, com nome, token e componente.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.3] **Ritmo** é o compasso de um motivo repetido em intervalos regulares ou não; numa revista ou
  site, nasce de variar a densidade de página para página dentro da grade, e é o que liga uma página à seguinte.
  Quem entende o ritmo valoriza a quebra. **Repetição** dá consistência (mesmo estilo de título, mesmo layout base);
  demais, vira monotonia — o sistema precisa permitir variação.
- [LIDO: BCcampus §3.1, §3.3] Cada vez mais o designer cria **sistemas** que outras pessoas aplicam, como o artista
  da Bauhaus que ditou quadros por telefone a uma fábrica com a mesma folha quadriculada: a regra precisa ser
  transmissível.
- [LIDO: Butterick] Seja consistente: o que é igual parece igual, o que parece diferente é diferente. Relacione cada
  elemento novo aos que já existem. Estilos de parágrafo e de caractere (no CSS: classes e tokens) são o mecanismo.

## Como vira web
- **Token → componente → padrão → bloco**: a taxonomia do `components.build` (copiada nos skills do Kokonut UI) separa
  primitivo (comportamento sem estilo: Radix, React Aria, Base UI), componente (estilo + API), padrão (composição que
  resolve um problema de UX, ex. confirmar ação destrutiva), bloco (composição pronta, ex. tabela de preços), página e
  template [LIDO: doc 33].
- **Distribuição por registry** (código copiado para o projeto, `shadcn add`) mantém a repetição sob controle do time
  ([doc 16](../../16_shadcn_reactbits_layers_estudados.md), [doc 17](../../17_sites_e_repos_similares_estudados.md)).
- **Ritmo de página**: alternar seções densas e respirando; não aplicar o mesmo `padding` a tudo ([03](03-espaco-negativo.md)).

## Tokens e componentes — o que as 10 bibliotecas do doc 33 repetem
- Papéis de cor semânticos (daisyUI, Nuxt UI, shadcn), escala por papel (SmoothUI), variantes de botão como escada de
  ênfase (Nuxt UI, Chakra), regras de escolha de componente (Nuxt UI `component-selection`, Chakra
  `component-decision-tree`), famílias de componente (Intent UI `component-families`) [LIDO: doc 33].
- **Pacote de contexto para agente** como parte do sistema: `llms.txt`, `llms-full.txt`, servidor MCP, skills e
  `AGENTS.md`. É assim que a repetição chega ao código gerado por IA.

## No repositório
- [Tópico 02 — tokens](../../topicos/02-design-tokens.md), [tópico 22 — organização de CSS](../../topicos/22-organizacao-css.md),
  [tópico 34 — DS com shadcn](../../topicos/34-design-system-shadcn-movimento-layers.md), [tópico 36 — grandes marcas](../../topicos/36-padroes-de-grandes-marcas.md).
- Sistemas públicos para estudar: `repos_ref/carbon`, `repos_ref/primer-react`, `repos_ref/govuk-frontend`,
  `repos_ref/uswds`; catálogo vivo: `repos_ref/storybook`; tokens: `repos_ref/style-dictionary`.
- Inventário de qualquer biblioteca (CLI, MCP, registry, skills, tokens): `ferramentas/inventariar-biblioteca.py`.

## Observado em sites [MEDIDO: doc 29]
- **Hermès**: web components próprios (`h-root`, `h-header`, `h-notification-modal`…) sobre Angular — sistema
  encapsulado. **Farm Rio** e **Osklen**: mesma pilha VTEX + deco.cx (grupo Azzas) — repetição de plataforma entre
  marcas irmãs.

## Como medir
- Contar variações do mesmo papel: quantos estilos de botão, de título, de cartão existem? (Ideal: um por nível.)
- `grep` de cores e tamanhos crus fora do token.

## Treino
1. Faça o inventário de botões de uma página: liste cada variação e reduza a 3–4 níveis.
2. Rode `inventariar-biblioteca.py` em duas bibliotecas e compare o que cada uma entrega ao agente.

## Tensões e erros comuns
- Consistência que vira monotonia (mesmo layout em todas as seções).
- Copiar componente de vitrine (React Bits, Eldora) sem passar pelos tokens: a repetição quebra no primeiro tema.

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
DS da área logada com papéis, escala por papel e variantes limitadas; pacote de contexto (llms.txt + skill) gerado do DS
para que branches feitas por agentes repitam o sistema.
