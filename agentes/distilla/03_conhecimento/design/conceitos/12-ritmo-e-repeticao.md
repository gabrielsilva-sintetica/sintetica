---
id: ritmo-e-repeticao
titulo: "Ritmo e repetição"
familia: grafico
grupo: composicao
pergunta: "o que se repete vira sistema; o que varia dá ritmo"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Rhythm; 3.3 Repetition — 2026-10-24"
  - "butterick: maxims (be consistent; relate each new element to existing ones); paragraph and character styles — 2026-10-24"
  - "tópico 36 passos 12 e 13 (rodada 6, SaaS) — 2026-10-23"
  - "NN/g, A. Harley, Similarity Principle in Visual Design (2020-09-06), nngroup.com/articles/gestalt-similarity — 2026-10-27"
  - "IBM Carbon, Color tokens (papéis, temas, contraste por token), carbondesignsystem.com/elements/color/tokens — 2026-10-27"
medidas:
  - "variações do mesmo papel (botão, título, cartão) = 1 por nível | inventário da página | seção Como medir"
  - "seções com o mesmo padding vertical em sequência ≤ 2 | DevTools ou print | conceito 03"
topicos: [36, 28, 04]
docs: [29, 33, 31]
repos: []
vm: []
ferramentas: []
toolkits: [direcao-de-design]
conceitos: [gestalt, hierarquia, grid-e-sistemas, cor, tipografia, sistema-de-design, movimento, animacao-e-transicao, textura-e-padrao, alinhamento, processo-e-brief, consistencia-e-arquitetura-de-marca, estrutura-e-sequencia-de-secoes]
tensoes: []
---

# 12 — Ritmo e repetição

## Em uma frase
Repetir o mesmo tratamento para a mesma função cria consistência; variar a densidade de propósito cria ritmo. Sem
repetição não há sistema; sem variação há monotonia.

## Quando importa e quando não usar
- Importa quando a página parece desconexa (cada seção num estilo) ou monótona (todas iguais), e ao decidir quantas
  variantes um componente tem.
- O sistema inteiro (tokens, componentes, registry, pacote para agentes) é o conceito
  [46 — Sistema de design](46-sistema-de-design.md), que saiu daqui em 2026-10-27 (frente A).

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] **Ritmo** é o compasso de um motivo repetido em intervalos regulares ou não; numa revista ou
  site, nasce de variar a densidade de página para página dentro da grade, e é o que liga uma página à seguinte.
  Quem entende o ritmo valoriza a quebra. **Repetição** dá consistência (mesmo estilo de título, mesmo layout base);
  demais, vira monotonia — o sistema precisa permitir variação.
- [LIDO 2026-10-24: Butterick] Seja consistente: o que é igual parece igual, o que parece diferente é diferente. Relacione cada
  elemento novo aos que já existem. Estilos de parágrafo e de caractere (no CSS: classes e tokens) são o mecanismo.
- [LIDO 2026-10-24: `.ui-craft/tokens.md`, doc 33] Espaço uniforme em todas as seções (`py-24`) achata o ritmo.

## Regras de decisão
- Mesma função → mesmo tratamento (1 estilo de botão por nível, 1 de título por nível) (Butterick).
- Ações repetidas (por linha, por plano) se parecem, mas o nome acessível de cada uma é único: nomes repetidos = 0 (tópico 36, passo 13: "Select plan" 3× no Figma, "COMEÇAR" 4× no Slack são o anti-exemplo).
- Função nova → relacione a um elemento existente antes de criar um estilo (Butterick).
- Página longa → alterne seções densas e respirando; não aplique o mesmo `padding` a tudo ([03](03-espaco-negativo.md)).
- Se uma quebra de ritmo existe → ela marca algo importante (a seção da oferta, o CTA final); quebra sem motivo é ruído.
- Cor reservada ao que é clicável = 1, e nenhum elemento não clicável com ela; mesma forma para o mesmo tipo de elemento
  (ex.: todo botão retangular) (NN/g, Harley 2020-09-06).

## Como vira interface
- **Repetição**: classes e tokens por papel; variantes de componente limitadas.
- **Ritmo de página**: alternância de densidade e de fundo entre seções; a seção-chave quebra o padrão.
- Na receita de landing, o ritmo é a sequência de seções ([tópico 28](../../topicos/28-receita-nova-landing-page.md)).

## Tokens e componentes
- Tokens de espaço por papel de seção (compacta, padrão, destaque) em vez de um único valor.
- Peças do repositório e para quê: espaçamento e container ([tópico 04](../../topicos/04-layout-container-grid-espacamento.md));
  padrões de seção das grandes marcas ([tópico 36](../../topicos/36-padroes-de-grandes-marcas.md)); auditoria de
  repetição de tokens na espinha (`04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md`).

## Piso técnico
- Consistência é também acessibilidade: o mesmo componente se comporta igual em todo lugar (WCAG 3.2.3 e 3.2.4).
- Ritmo em CSS (tokens de espaço): sem JS.

## Evidência de mercado
[MEDIDO 2026-10-24: doc 29]
- **Farm Rio** e **Osklen**: mesma pilha VTEX + deco.cx (grupo Azzas) — repetição de plataforma entre marcas irmãs.
- [OBSERVADO 2026-10-23: tópico 36, passo 12] **Grafana, Cloudscape**: a ação do vazio repete o rótulo do primário do
  cabeçalho — mesma função, mesmo nome.
- [OBSERVADO 2026-10-23: tópico 36, passo 13] **Figma, Slack, Webflow** (anti-exemplo): repetição visual certa e nome
  acessível repetido ("Select plan" 3×) — a repetição tem de parar no nome.
- [LIDO 2026-10-24: doc 33] As 10 bibliotecas repetem papéis de cor, escala por papel e a escada de variantes de botão
  (daisyUI, Nuxt UI, Chakra, SmoothUI) — ver [46](46-sistema-de-design.md).
- [LIDO 2026-10-27: NN/g, Harley 2020-09-06] **Etsy**: seta repetida marca todo link clicável e cada selo ("Free
  shipping", "Bestseller") tem cor e ícone próprios; **Asos**: forma arredondada repetida nas subcategorias e reta nos
  filtros — duas funções, dois tratamentos.
- [LIDO 2026-10-27: Carbon, Color tokens] **IBM Carbon**: tokens de componente nunca são usados fora do próprio componente —
  a repetição fica presa à função.

## Como medir
- Contar variações do mesmo papel: quantos estilos de botão, de título, de cartão existem? (Ideal: um por nível.)
- Sequência de seções: quantas seguidas têm o mesmo `padding` e o mesmo fundo?

## Treino
1. Faça o inventário de botões de uma página: liste cada variação e reduza a 3–4 níveis.
2. Numa landing longa, marque cada seção como densa ou respirando e corrija sequências de 3+ iguais.

## Tensões e erros comuns
- Consistência que vira monotonia (mesmo layout em todas as seções).
- Copiar componente de vitrine sem passar pelos tokens: a repetição quebra no primeiro tema ([46](46-sistema-de-design.md)).

## Onde aplicar
- **Landing e loja:** ritmo de seções com quebra na oferta.
- **Painel ou área logada:** repetição estrita (mesmos componentes, mesma posição das ações).
- **App:** padrões de tela repetidos para o usuário aprender uma vez.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [28](../../topicos/28-receita-nova-landing-page.md) · [04](../../topicos/04-layout-container-grid-espacamento.md)
- **Docs:** [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Vizinhos:** [Gestalt](11-gestalt.md) · [Hierarquia](14-hierarquia.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Cor](02-cor.md) · [Tipografia](05-tipografia.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Movimento](09-movimento.md) · [Animação e transição](18-animacao-e-transicao.md) · [Textura e padrão](04-textura-e-padrao.md) · [Alinhamento](06-alinhamento.md) · [Processo de design e brief](16-processo-e-brief.md) · [Consistência e arquitetura de marca](47-consistencia-e-arquitetura-de-marca.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md)
- **Quem aponta para cá:** [Cor](02-cor.md) · [Textura e padrão](04-textura-e-padrao.md) · [Tipografia](05-tipografia.md) · [Alinhamento](06-alinhamento.md) · [Movimento](09-movimento.md) · [Gestalt](11-gestalt.md) · [Hierarquia](14-hierarquia.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Processo de design e brief](16-processo-e-brief.md) · [Animação e transição](18-animacao-e-transicao.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Consistência e arquitetura de marca](47-consistencia-e-arquitetura-de-marca.md)
<!-- ligacoes:fim -->
