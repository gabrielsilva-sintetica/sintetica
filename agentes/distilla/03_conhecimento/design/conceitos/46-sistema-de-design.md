---
id: sistema-de-design
titulo: "Sistema de design: do brandbook aos tokens"
familia: marca
grupo: sistema
pergunta: "como a marca vira tokens e componentes que qualquer pessoa ou agente repete?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.1 (designers create systems other people implement) — 2026-10-24"
  - "doc 33 (10 bibliotecas: tokens, registry, skills, MCP e llms.txt medidos na VM) — 2026-10-24"
  - "docs 16 e 17 (shadcn: registry, código copiado para o projeto) — 2026-10-23"
  - "doc 31 §1.6 (design systems, tokens e o Figma de 2026) — 2026-10-24"
  - "IBM Carbon, Color tokens (papéis, temas, contraste por token), carbondesignsystem.com/elements/color/tokens — 2026-10-27"
  - "GOV.UK Design System, Colour (funções, não hex; cores funcionais), design-system.service.gov.uk/styles/colour — 2026-10-27"
  - "Atlassian Design, Spacing (base 8 px; faixas por uso), atlassian.design/foundations/spacing — 2026-10-27"
medidas:
  - "cores e tamanhos crus fora do token = 0 | grep de hex, rgb() e px soltos nos componentes | tópico 02"
  - "espinha de tokens com as 9 camadas preenchidas | 04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md | seção Como medir"
  - "o sistema entrega pacote para agentes (llms.txt, skill ou MCP) | inventariar-biblioteca.py | doc 33"
topicos: [02, 22, 34, 27]
docs: [16, 17, 33, 31, 22]
repos: [shadcn-ui, style-dictionary, storybook, tailwindcss, carbon, primer-react, govuk-frontend, uswds, base-ui, ark-ui, park-ui, heroui, kibo-ui, coss-ui, untitledui-react, diceui, reui]
vm: [saadeghi/daisyui, nuxt/ui, chakra-ui/chakra-ui, irsyadadl/intentui, jnsahaj/tweakcn, kokonut-labs/kokonutui]
ferramentas: [inventariar-biblioteca.py]
toolkits: [direcao-de-design]
starter_kit: [nextjs, vanilla]
mcp: [shadcn]
conceitos: [ritmo-e-repeticao, cor, tipografia, animacao-e-transicao, processo-e-brief, consistencia-e-arquitetura-de-marca, identidade-e-assinatura-visual, imagem-ilustracao-e-iconografia]
tensoes: []
---

# 46 — Sistema de design: do brandbook aos tokens

## Em uma frase
Um sistema de design é a repetição levada a sério: a marca vira **tokens** (cor, tipo, espaço, raio, sombra,
movimento), os tokens viram **componentes**, e os componentes viram **padrões** — com nome, regra e pacote de contexto
para que pessoas e agentes repitam igual.

## Quando importa e quando não usar
- Importa ao começar um produto, ao receber um brandbook, quando há estilos duplicados, quando o tema escuro quebra e
  quando agentes geram interface fora do padrão.
- Página única e efêmera (campanha de uma semana) não justifica sistema próprio: use tokens mínimos.
- Nasceu em 2026-10-27 (frente A) da parte de design system do conceito [12](12-ritmo-e-repeticao.md). É o primeiro
  conceito da família marca; os outros (44–48) vêm na frente E.

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.1, §3.3] Cada vez mais o designer cria **sistemas** que outras pessoas aplicam, como o artista
  da Bauhaus que ditou quadros por telefone a uma fábrica com a mesma folha quadriculada: a regra precisa ser
  transmissível.
- [LIDO 2026-10-24: doc 33] **Token → componente → padrão → bloco**: a taxonomia do `components.build` (copiada nos skills do
  Kokonut UI) separa primitivo (comportamento sem estilo: Radix, React Aria, Base UI), componente (estilo + API),
  padrão (composição que resolve um problema de UX, ex. confirmar ação destrutiva), bloco (composição pronta, ex.
  tabela de preços), página e template.
- [LIDO 2026-10-24: doc 33] O que as 10 bibliotecas repetem: papéis de cor semânticos (daisyUI, Nuxt UI, shadcn), escala por
  papel (SmoothUI), variantes de botão como escada de ênfase (Nuxt UI, Chakra), regras de escolha de componente (Nuxt
  UI `component-selection`, Chakra `component-decision-tree`), famílias de componente (Intent UI `component-families`).
- [LIDO 2026-10-24: doc 33] **Pacote de contexto para agente** como parte do sistema: `llms.txt`, `llms-full.txt`, servidor MCP,
  skills e `AGENTS.md`. É assim que a repetição chega ao código gerado por IA.
- [LIDO 2026-10-23: docs 16 e 17] **Distribuição por registry** (código copiado para o projeto, `shadcn add`) mantém a
  repetição sob controle do time.

## Regras de decisão
- 3 camadas de token, nesta ordem: primitivo (rampa, escala) → semântico (papel) → componente. Componente nunca
  usa primitivo direto (Nuxt UI, doc 33).
- Brandbook recebido → preencher a espinha de tokens (9 camadas: neutros, marca, semântica, espaço, raio, tipo,
  sombra, movimento, z-index) antes de desenhar telas (`04_recursos/toolkits/direcao-de-design`).
- Componente de vitrine copiado (React Bits, Eldora) → passa pelos tokens e pelo piso técnico antes de entrar.
- Cada componente tem regra de escolha (quando usar, quando não) — padrão das árvores de decisão do Nuxt UI e do Chakra.
- O sistema publica um pacote de contexto (llms.txt + skill) para agentes.
- Token de componente usado fora do próprio componente = 0 (Carbon, Color tokens).
- Hex copiado dentro de componente = 0: função ou token (GOV.UK, Colour).
- Nome de token diz a escala: `space.100` = 8 px e os outros em % dele (Atlassian, Spacing).

## Como vira interface
- Variáveis CSS por papel (`--color-primary`, `--color-primary-foreground`, `--space-*`, `--radius-*`,
  `--duration-*`), tema por `data-theme`.
- Tokens em arquivo e transformados para cada plataforma: `05_terceiros/repos_ref/style-dictionary`.
- Catálogo vivo de componentes: `05_terceiros/repos_ref/storybook`.

## Tokens e componentes
- Modelos em PT-BR: `04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md` (auditoria por camada) e
  `taxonomia-de-componentes.md` (primitivo → template).
- Peças do repositório e para quê:
  - tokens e organização de CSS: [tópico 02](../../topicos/02-design-tokens.md), [tópico 22](../../topicos/22-organizacao-css.md);
  - DS com shadcn: [tópico 34](../../topicos/34-design-system-shadcn-movimento-layers.md); quando usar biblioteca ou
    CSS próprio: [tópico 27](../../topicos/27-libs-vs-css-puro.md);
  - sistemas públicos para estudar: `05_terceiros/repos_ref/carbon`, `05_terceiros/repos_ref/primer-react`, `05_terceiros/repos_ref/govuk-frontend`,
    `05_terceiros/repos_ref/uswds`;
  - primitivos sem estilo: `05_terceiros/repos_ref/base-ui`, `05_terceiros/repos_ref/ark-ui`; registries e kits: `05_terceiros/repos_ref/shadcn-ui`,
    `05_terceiros/repos_ref/park-ui`, `05_terceiros/repos_ref/heroui`, `05_terceiros/repos_ref/kibo-ui`, `05_terceiros/repos_ref/coss-ui`, `05_terceiros/repos_ref/untitledui-react`,
    `05_terceiros/repos_ref/diceui`;
  - tokens do kit de partida: `04_recursos/starter_kit/vanilla/css/base.css` e `04_recursos/starter_kit/nextjs/app/globals.css`;
  - inventário de qualquer biblioteca (CLI, MCP, registry, skills, tokens): `04_recursos/ferramentas/inventariar-biblioteca.py`;
  - MCP do registry shadcn: `04_recursos/mcp/catalogo.md`.

## Piso técnico
- Tokens em CSS puro (variáveis): tema sem JS; script de tema pequeno e compatível com CSP.
- Pares fundo/conteúdo com contraste ≥ 4,5:1 em todos os temas ([02](02-cor.md), [07](07-contraste.md)).
- Movimento reduzido tratado na camada de token de movimento ([18](18-animacao-e-transicao.md)).
- Primitivos com teclado e foco corretos (Radix, React Aria, Base UI) antes de estilo.

## Evidência de mercado
[MEDIDO 2026-10-24: doc 29]
- **Hermès**: web components próprios (`h-root`, `h-header`, `h-notification-modal`…) sobre Angular — sistema
  encapsulado.
- **Farm Rio** e **Osklen**: mesma pilha VTEX + deco.cx (grupo Azzas) — sistema de plataforma compartilhado entre marcas
  irmãs.
- [LIDO 2026-10-27: Carbon, Color tokens] **IBM Carbon**: tokens globais por papel e tokens de componente presos ao
  componente, em 4 temas, com o contraste exigido escrito no token.
- [LIDO 2026-10-27: GOV.UK, Colour e Spacing] **GOV.UK**: cores funcionais por papel, acessadas por função (nunca hex), e
  escala de espaço 0–9 responsiva.
- [LIDO 2026-10-27: Atlassian, Spacing] **Atlassian**: escala de espaço semântica (`space.025`–`space.1000`) com faixas de
  uso (dentro do componente, componentes grandes, layout).

## Como medir
- `grep` de cores, tamanhos e durações crus fora do token nos componentes.
- Espinha de tokens: as 9 camadas estão preenchidas e cada uma tem decisão datada?
- Contar variações do mesmo papel (botões, títulos, cartões): uma por nível.
- `04_recursos/ferramentas/inventariar-biblioteca.py` numa biblioteca: o que ela entrega ao agente (CLI, MCP, registry, skills)?

## Treino
1. Pegue um brandbook público e preencha a espinha de tokens; marque o que o brandbook não decide.
2. Rode `inventariar-biblioteca.py` em duas bibliotecas e compare o que cada uma entrega ao agente.
3. Escreva a regra de escolha de 3 componentes (quando usar, quando não) no formato do Nuxt UI.

## Tensões e erros comuns
- Sistema que vira camisa de força: sem variação permitida, a página fica monótona ([12](12-ritmo-e-repeticao.md)).
- Copiar componente de vitrine sem passar pelos tokens: a repetição quebra no primeiro tema.
- Tokens só com nomes de valor (`blue-500`) e sem papel: o tema escuro quebra.

## Onde aplicar
- **Qualquer produto:** espinha de tokens antes da primeira tela; pacote de contexto (llms.txt + skill) gerado do
  sistema para que branches feitas por agentes o repitam.
- **Painel ou área logada:** variantes limitadas e regra de escolha por componente.
- **Várias marcas na mesma plataforma:** semântica compartilhada, primitivos trocados por marca.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [02](../../topicos/02-design-tokens.md) · [22](../../topicos/22-organizacao-css.md) · [34](../../topicos/34-design-system-shadcn-movimento-layers.md) · [27](../../topicos/27-libs-vs-css-puro.md)
- **Docs:** [16](../../../02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md) · [17](../../../02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [22](../../../02_estudos/04_repositorios/22_mais_repos_e_links_estudados.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [shadcn-ui](https://github.com/shadcn-ui/ui) · [style-dictionary](https://github.com/style-dictionary/style-dictionary) · [storybook](https://github.com/storybookjs/storybook) · [tailwindcss](https://github.com/tailwindlabs/tailwindcss) · [carbon](https://github.com/carbon-design-system/carbon) · [primer-react](https://github.com/primer/react) · [govuk-frontend](https://github.com/alphagov/govuk-frontend) · [uswds](https://github.com/uswds/uswds) · [base-ui](https://github.com/mui/base-ui) · [ark-ui](https://github.com/chakra-ui/ark) · [park-ui](https://github.com/chakra-ui/park-ui) · [heroui](https://github.com/heroui-inc/heroui) · [kibo-ui](https://github.com/shadcnblocks/kibo) · [coss-ui](https://github.com/cosscom/ui) · [untitledui-react](https://github.com/untitleduico/react) · [diceui](https://github.com/sadmann7/diceui) · [reui](https://github.com/keenthemes/reui)
- **Estudados na VM:** [saadeghi/daisyui](https://github.com/saadeghi/daisyui) · [nuxt/ui](https://github.com/nuxt/ui) · [chakra-ui/chakra-ui](https://github.com/chakra-ui/chakra-ui) · [irsyadadl/intentui](https://github.com/irsyadadl/intentui) · [jnsahaj/tweakcn](https://github.com/jnsahaj/tweakcn) · [kokonut-labs/kokonutui](https://github.com/kokonut-labs/kokonutui)
- **Ferramentas:** [inventariar-biblioteca.py](../../../04_recursos/ferramentas/inventariar-biblioteca.py)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs) · [vanilla](../../../04_recursos/starter_kit/vanilla)
- **MCPs:** [shadcn](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Cor](02-cor.md) · [Tipografia](05-tipografia.md) · [Animação e transição](18-animacao-e-transicao.md) · [Processo de design e brief](16-processo-e-brief.md) · [Consistência e arquitetura de marca](47-consistencia-e-arquitetura-de-marca.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md)
- **Quem aponta para cá:** [Cor](02-cor.md) · [Tipografia](05-tipografia.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Processo de design e brief](16-processo-e-brief.md) · [Animação e transição](18-animacao-e-transicao.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Consistência e arquitetura de marca](47-consistencia-e-arquitetura-de-marca.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md)
<!-- ligacoes:fim -->
