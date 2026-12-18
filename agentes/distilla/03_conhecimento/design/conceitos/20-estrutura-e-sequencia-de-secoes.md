---
id: estrutura-e-sequencia-de-secoes
titulo: "Estrutura e sequência de seções"
familia: layout
grupo: pagina
pergunta: "depois da dobra, cada seção responde à próxima pergunta de quem lê, e dá para escanear a página pelos títulos?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, K. Pernice, The Layer-Cake Pattern of Scanning Content on the Web (2019-08-04), nngroup.com/articles/layer-cake-pattern-scanning — 2026-10-28"
  - "NN/g, K. Flaherty, Zigzag Image–Text Layouts Make Scanning Less Efficient (2017-11-26), nngroup.com/articles/zigzag-page-layout — 2026-10-28"
  - "doc 15 §4 (anatomia de landing: 14 blocos, CTA repetido, prova duas vezes, fundos alternados; landing de campanha sem cabeçalho) — 2026-10-01"
  - "tópico 28 (7–10 seções, 1 h1, CTA primário 3×; ordem de decisão) — 2026-10-01"
  - "tópico 36, parâmetros (≤ 3 tamanhos de destaque; CTA no topo e no fim de página longa) e passos 4–5 (prova e garantia perto da decisão) — 2026-10-23"
  - "doc 31 R04 (página longa não mata, estrutura ruim mata; legenda automática) — 2026-10-24"
  - "doc 25 §1 (GoodUI, Unbounce, Copyhackers: ordem e prova) — 2026-10-23"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, 14 páginas iniciais (altura da página em telas, blocos do main e suas alturas) — 2026-10-28"
medidas:
  - "títulos de seção (h2) lidos em sequência contam a história da página | lista de cabeçalhos (leitor de tela, extensão) | NN/g layer-cake"
  - "1 h1 e 1 h2 por seção; nenhuma seção sem título visível ou nomeado | medir-qualidade-layout.py, axe | tópico 28"
  - "ação principal repetida no topo e no fim de página com > 3 telas no celular | captura a 375 px | tópico 36"
  - "≤ 3 linhas de zigue-zague imagem/texto seguidas, com imagem informativa | revisão do layout | NN/g zigzag"
topicos: [28, 36, 04]
docs: [15, 25, 31]
repos: [astrowind, shadcn-landing-page, tailwind-landing-page-template, nim]
vm: []
ferramentas: [medir-qualidade-layout.py, capturar-telas.mjs]
toolkits: [direcao-de-design, pesquisa-na-vm]
starter_kit: [vanilla, nextjs]
links: [grandes-marcas.md]
mcp: []
conceitos: [primeira-dobra-e-heroi, ritmo-e-repeticao, hierarquia, densidade, grade-responsiva, ordem-do-argumento, prova-e-confianca]
tensoes: []
---

# 20 — Estrutura e sequência de seções

## Em uma frase
A página é uma sequência de seções, cada uma com um título que responde à próxima pergunta de quem lê; o ritmo
visual (fundo, espaço, alinhamento) separa as seções e os títulos sozinhos contam a história para quem só escaneia.

## Quando importa e quando não usar
- Importa em landing, home, página de produto ou de preço, artigo longo, documentação.
- Sinais: seções sem título; títulos genéricos ("Recursos", "Por que nós"); zigue-zague de foto e texto por 8 linhas;
  prova só no fim; CTA repetido a cada bloco; página longa que ninguém termina.
- A **ordem do argumento** (o que convencer primeiro) é da família conversão (conceito de ordem do argumento, a ligar no
  merge); aqui é a **forma**: quantas seções, como se separam, como se escaneiam.

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Pernice 2019-08-04] Padrão "bolo em camadas": com subtítulos bem marcados, a pessoa lê os
  títulos e pula o corpo — o modo mais eficiente de escanear. Recomendações: subtítulo destacado de forma constante e
  previsível, ligado ao seu texto por espaço; palavras importantes primeiro; espaçamento irregular torna a página
  imprevisível. Coluna de texto sem estrutura cai no padrão F, menos eficiente.
- [LIDO 2026-10-28: NN/g, Flaherty 2017-11-26] Zigue-zague imagem/texto torna o escaneamento menos eficiente quando as
  imagens são decorativas (estudo com 4 sites, 30–35 pessoas por página); aceitável em páginas curtas de 2–3 linhas;
  imagens informativas funcionam igual nos dois layouts; o primeiro bloco define se a pessoa vai olhar as imagens.
- [LIDO 2026-10-01: doc 15 §4] Ordem de consenso em 5 modelos: cabeçalho → herói → prova curta (logos) → benefícios →
  como funciona → recursos → casos → números → preço → contato → FAQ → CTA final → rodapé. Regras: 1 CTA primário em
  todo o fluxo (herói, meio, fim); fundos alternados para ritmo; prova duas vezes (logos no topo, depoimentos no
  meio); landing de campanha remove o cabeçalho e corta seções; 5 blocos bastam se a oferta é simples.
- [LIDO 2026-10-01: tópico 28] Landing: 7–10 seções, 1 `h1`, CTA primário repetido 3×.
- [OBSERVADO 2026-10-23: tópico 36] ≤ 3 tamanhos de destaque por landing; CTA principal no topo e no fim de página longa,
  não mais; garantia e regra perto da decisão.
- [LIDO 2026-10-24: doc 31 R04, legenda automática] Página longa não é o problema; estrutura ruim é.

## Regras de decisão
- **Toda seção tem título (`h2`) que diz a resposta, não o rótulo**; lidos em sequência, os títulos contam a página
  (NN/g, layer-cake; tópico 28).
- **Landing: 5–10 seções**; 5 se a oferta é simples, até 10 se precisa de prova e objeções (doc 15 §4; tópico 28).
- **Ação principal no herói e no fim; no meio só em página com > 3 telas no celular** e nunca a cada bloco (tópico 36;
  doc 15 §4).
- **Zigue-zague imagem/texto só com ≤ 3 linhas e imagens informativas**; acima disso, imagens do mesmo lado
  (NN/g, Flaherty 2017).
- **Espaço entre seções ≥ 2× o espaço dentro da seção**, igual em toda a página (NN/g layer-cake: espaço irregular
  prejudica; razão do [11 — Gestalt](11-gestalt.md)).
- **Prova perto da promessa e de novo perto da decisão**; garantia e regra junto do preço (doc 15 §4; tópico 36 passos
  4–5).
- **Landing de campanha: sem navegação geral**, só o que serve ao objetivo (doc 15 §4).

## Como vira interface
```html
<main>
  <section aria-labelledby="s1" class="secao"><h2 id="s1">Concilie 30 contas sem planilha</h2>…</section>
  <section aria-labelledby="s2" class="secao secao--alt"><h2 id="s2">Como funciona em 3 passos</h2><ol>…</ol></section>
</main>
```
```css
.secao { padding-block: var(--espaco-secao); }          /* um token só para toda a página */
.secao > * + * { margin-block-start: var(--espaco-dentro); }
.secao--alt { background: var(--fundo-alternado); }     /* ritmo sem borda */
```

## Tokens e componentes
- Tokens: `--espaco-secao` (fluido, ex. 48 → 128 px) e `--espaco-dentro` (≤ metade dele); `--fundo-alternado`.
- Componente `Secao` (título obrigatório, variante de fundo) e biblioteca de seções por função (prova, como funciona,
  preço, FAQ com `<details>`, CTA final).
- Peças: [tópico 28](../../topicos/28-receita-nova-landing-page.md), [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md),
  [tópico 04](../../topicos/04-layout-container-grid-espacamento.md) (ritmo vertical); `04_recursos/ferramentas/medir-qualidade-layout.py`
  (altura e blocos em lote, na VM via `04_recursos/toolkits/pesquisa-na-vm`), `04_recursos/ferramentas/capturar-telas.mjs`;
  `04_recursos/toolkits/direcao-de-design` (brief → lista de seções); kits `04_recursos/starter_kit/vanilla` e `04_recursos/starter_kit/nextjs`; modelos
  **não clonados nesta máquina**: [astrowind](https://github.com/onwidget/astrowind) (seções como componentes),
  [shadcn-landing-page](https://github.com/nobruf/shadcn-landing-page),
  [tailwind-landing-page-template](https://github.com/cruip/tailwind-landing-page-template).

## Piso técnico
- `section` com `aria-labelledby`; níveis de cabeçalho em ordem ([39](39-semantica-e-nomes.md)).
- FAQ com `<details>` (0 JS); seções pesadas abaixo da dobra em ilha com altura reservada ([36](36-estabilidade-visual.md)).
- `content-visibility: auto` só abaixo da dobra e com altura medida (tópico 17).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] Altura da página inicial em telas (altura ÷ 812 px a 375 px) e
blocos do `main` (onde o script separa as seções; marcas com um invólucro único aparecem como "1"):

| Marca | Telas no celular | Blocos | Observação |
|---|---|---|---|
| Stripe | 25,3 | 8–10 | página longa em seções altas; CTA no herói |
| BBC | 22,9 | 17 | portal de notícias: muitas faixas curtas |
| GitHub | 17,3 | 1 (invólucro) | — |
| Shopify | 14,5 | 14 | uma seção por argumento |
| Figma | 13,3 | 8 | — |
| Nubank | 11,4 | 1 (invólucro) | — |
| GOV.UK | 9,8 | 3 | utilitária |
| IBM | 9,2 | 1 (invólucro) | — |
| Apple | 8,7 | 3 | heróis de produto empilhados |
| Linear | 7,2 | 1 (invólucro) | — |
| Vercel | 6,2 | 1 (invólucro) | — |
| Mercado Livre | 5,8 | 1 (invólucro) | vitrine |
| Notion | 4,9 | 4 | curta: herói, prova, produto, CTA |

- Leitura: as páginas de marca vão de ≈ 5 a ≈ 25 telas no celular; Notion (4 blocos) e Shopify (14) são os extremos
  com seções detectáveis — a quantidade segue a oferta, como o doc 15 §4 previa. Nenhuma das 13 com página comparável
  passou de rolagem horizontal.
- [LIDO 2026-10-28: NN/g] HelloFresh e Splitwise são os casos de zigue-zague do estudo (imagens decorativas e com texto
  competindo com o corpo).
- [LIDO 2026-10-01: doc 15 §4] AstroWind, shadcn-landing-page, SaaS-Boilerplate, Cruip e next-saas-stripe-starter na
  mesma ordem de seções.

## Como medir
1. Lista de cabeçalhos (leitor de tela ou extensão): os `h2` em sequência contam a página? Limiar: alguém de fora resume
   a oferta só por eles.
2. `medir-qualidade-layout.py`: telas no celular, blocos e alturas; captura a 375 px de cada seção.
3. Mapa de rolagem (analytics): onde cai a maioria; a seção seguinte precisa justificar estar ali.

## Treino
1. Escreva só os `h2` de uma landing (sem corpo) e peça a 3 pessoas para dizer o que a empresa faz.
2. Pegue uma página com 6 linhas de zigue-zague decorativo e alinhe as imagens; compare escaneamento (teste de 5 pessoas).
3. Corte uma landing de 12 para 7 seções e registre o que saiu e por quê.

## Tensões e erros comuns
- Mais seções × atenção: cada seção nova precisa de uma pergunta nova; repetir argumento cansa.
- Ritmo por borda em tudo (ver [12](12-ritmo-e-repeticao.md)); espaço irregular entre seções.
- CTA a cada bloco (ruído) × CTA só no topo (página longa perde quem chegou ao fim).

## Onde aplicar
- **Landing:** 5–10 seções, títulos-resposta, CTA no herói e no fim.
- **Loja:** página de produto em seções (detalhes, avaliações, entrega, perguntas) com âncoras.
- **SaaS/painel:** página de configurações em seções com títulos e índice lateral.
- **App web:** telas de ajuda e onboarding em blocos escaneáveis.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [28](../../topicos/28-receita-nova-landing-page.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [04](../../topicos/04-layout-container-grid-espacamento.md)
- **Docs:** [15](../../../02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) · [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [astrowind](https://github.com/onwidget/astrowind) · [shadcn-landing-page](https://github.com/nobruf/shadcn-landing-page) · [tailwind-landing-page-template](https://github.com/cruip/tailwind-landing-page-template) · [nim](https://github.com/ibelick/nim)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design) · [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [grandes-marcas.md](../../../04_recursos/links/grandes-marcas.md)
- **Vizinhos:** [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Hierarquia](14-hierarquia.md) · [Densidade de informação](21-densidade.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Ordem do argumento](55-ordem-do-argumento.md) · [Prova e confiança](57-prova-e-confianca.md)
- **Quem aponta para cá:** [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Hierarquia](14-hierarquia.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Densidade de informação](21-densidade.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Ordem do argumento](55-ordem-do-argumento.md) · [Prova e confiança](57-prova-e-confianca.md)
<!-- ligacoes:fim -->
