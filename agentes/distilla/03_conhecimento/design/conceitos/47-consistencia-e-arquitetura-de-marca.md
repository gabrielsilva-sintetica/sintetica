---
id: consistencia-e-arquitetura-de-marca
titulo: "Consistência e arquitetura de marca"
familia: marca
grupo: arquitetura
pergunta: "esta página, este canal e esta submarca parecem a mesma família — e o que pode variar sem quebrar?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, R. Krause, Maintain Consistency and Adhere to Standards (Usability Heuristic #4) (2021-01-10), nngroup.com/articles/consistency-and-standards — 2026-10-28"
  - "medição própria: 04_recursos/ferramentas/medir-assinatura-de-marca.py na VM do Colab, 7 marcas com 2 páginas cada, 1440 e 375 px — 2026-10-28"
  - "Figma Learn, Extended collections (herdar nomes e modos; sobrescrever só valores; plano Enterprise), help.figma.com/hc/en-us/articles/36346281624471 — 2026-10-28"
  - "Spotify for Developers, Design guidelines (atribuição obrigatória; nada de co-branding; linha própria para o conteúdo), developer.spotify.com/documentation/design — 2026-10-28"
  - "doc 31 R19 (tokens W3C DTCG e marcas filhas por extensão), R20 (sistema com poucas regras firmes), R21 (Notion: catraca de uso do padrão antigo), legendas — 2026-10-24"
  - "doc 29 §0.3 e §3 (Farm Rio e Osklen na mesma pilha VTEX + deco.cx; Hermès com web components próprios) — 2026-10-24"
  - "doc 32 §2 (Mailchimp por Intuit; Coca-Cola Brasil com espanhol e 'Skip to content' em inglês) — 2026-10-24"
  - "tópico 36, Armadilhas (localização errada em marca global: Zara, Nike app) — 2026-10-24"
medidas:
  - "mesma família de fonte, cor e raio da ação em todas as páginas e canais da marca (diferenças = 0) | medir-assinatura-de-marca.py em ≥ 2 páginas por canal | seção Como medir"
  - "contagem de usos do padrão antigo só cai (Δ ≤ 0 por PR) | script de contagem no CI (catraca) | doc 31 R21"
  - "revisão de consistência ≥ 1 vez por ano, com lista dos piores desvios | inventário de telas + medidor | NN/g heurística 4"
  - "idioma e localização certos por canal: textos em outra língua = 0 | detectar-pilha.js / leitura (lang, rótulos) | tópico 36"
topicos: [36, 02, 21, 34]
docs: [29, 31, 32]
repos: [style-dictionary, storybook]
vm: []
ferramentas: [medir-assinatura-de-marca.py, detectar-pilha.js]
toolkits: [direcao-de-design]
starter_kit: []
links: [design-systems.md, grandes-marcas.md]
mcp: [figma-developer-mcp]
conceitos: [sistema-de-design, ritmo-e-repeticao, identidade-e-assinatura-visual, voz-e-tom, decisao-registrada-e-medicao]
tensoes: [historia-e-direcao-estetica]
---

# 47 — Consistência e arquitetura de marca

## Em uma frase
Consistência é a mesma marca em toda página, canal e submarca — mesma fonte, cor e forma de ação, mesmo tom —, e a
arquitetura de marca decide **o que é herdado e o que pode variar** quando há várias marcas, produtos ou parceiros na
mesma plataforma.

## Quando importa e quando não usar
- Importa quando o produto cresce (várias equipes, várias páginas), quando há submarcas ou marcas irmãs na mesma
  plataforma, quando se integra marca de parceiro, quando se abre um canal novo (app, e-mail, outro país) e quando
  agentes geram telas.
- Sinais: o botão principal muda de cor ou de raio entre páginas; site e app com tons diferentes; logo de parceiro
  misturado ao seu; página em outra língua; "a página nova parece de outro site".
- **Não use** para proibir variação útil: consistência é no que a pessoa aprende a usar (ação, navegação, tom), não
  em cada pixel de campanha ([17](17-historia-e-direcao-estetica.md)). Quebrar convenção só com ganho real de tarefa
  (NN/g).
- O **como** (tokens, componentes, pacote para agente) é do [46](46-sistema-de-design.md); os **elementos** da marca, do
  [44](44-identidade-e-assinatura-visual.md); a repetição visual dentro de uma tela, do [12](12-ritmo-e-repeticao.md).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Krause 2021-01-10] Duas consistências: **interna** (dentro do produto ou da família de
  produtos — menus na mesma ordem, uma cor para todos os links e primários, primário sempre do mesmo lado nos modais)
  e **externa** (convenções do setor e da web — lei de Jakob). Recomenda: design system como fonte única, ordem fixa de
  botões em formulários, ícones padrão, controles padrão, **tom alinhado** entre site, erro e marketing, revisões com
  várias equipes e uma **revisão de consistência por ano** para pagar a dívida de UX.
- [MEDIDO 2026-10-28: medir-assinatura-de-marca.py, 7 marcas × 2 páginas, 1440 px] **Família de fonte igual nas duas
  páginas em 7 de 7.** **Raio principal da ação igual em 5 de 7** (Apple 980 px, Mailchimp 26 px, Linear 9999 px,
  GOV.UK 0 px, Spotify 50%); diverge na **Stripe** (4 px no início × 16,5 px em Preços) e no **Airbnb** (8 px × 12 px na
  Ajuda). A Stripe também troca o roxo da ação (`rgb(83,58,253)` × `rgb(99,91,255)`). Até marcas maduras derivam entre
  páginas.
- [LIDO 2026-10-28: Figma Learn, Extended collections] Arquitetura multimarca no sistema: uma coleção-mãe e uma
  extensão por marca; a extensão **herda** nomes, modos (claro, escuro…) e ordem, e **só sobrescreve valores**; não pode
  criar variável nem modo (isso é da mãe). Recurso do plano Enterprise; a página não dá limite de marcas.
- [LIDO 2026-10-24: doc 31 R19, legenda] A especificação de tokens do W3C (DTCG) teve a primeira versão estável; o
  Figma importa e exporta nesse formato. Na palestra, até 10 marcas ficam no mesmo arquivo e acima disso em arquivos
  separados [NÃO CONFIRMADO 2026-10-28: a página de ajuda da Figma não traz esse número].
- [LIDO 2026-10-24: doc 31 R21, legenda] Notion: fazer valer o padrão vai do ignorável ao inevitável — documentação →
  `@deprecated` e alerta de lint → **catraca** (arquivo com a contagem de usos do padrão antigo, que só pode cair; se
  subir, o PR é bloqueado). Agentes contornam regras que não são inevitáveis.
- [LIDO 2026-10-24: doc 31 R20, legenda] Mercury (ex-Dropbox): poucas regras firmes e à vista; quem foge do padrão é
  sinal a ouvir, não desvio a punir.
- [MEDIDO 2026-10-24: doc 29 §0.3] Farm Rio e Osklen (grupo Azzas) na mesma pilha VTEX + deco.cx: **casa de marcas**
  sobre plataforma comum; Hermès com web components próprios (`h-*`): sistema encapsulado de uma marca só.
- [MEDIDO 2026-10-24: doc 32 §2.10] Coca-Cola Brasil com "produtos oficiales" e "Skip to content" em inglês num site em
  português — inconsistência de canal. Tópico 36 registra o mesmo em Zara e Nike app (pt-PT ou espanhol na loja
  brasileira).
- [LIDO 2026-10-28: Spotify, Design guidelines] Marca de parceiro: atribuição obrigatória ao lado do conteúdo, linha
  própria (nunca ao lado de serviço parecido), nada de co-branding e nada que imite nome, cor ou forma da marca.

## Regras de decisão
- **Ação igual em todo lugar**: família de fonte, cor e raio da ação principal com **0 diferenças** entre páginas e
  canais da mesma marca [MEDIDO 2026-10-28: medir-assinatura-de-marca.py — Stripe e Airbnb derivam].
- **Padrão antigo em migração → catraca**: a contagem de usos só cai, Δ ≤ 0 por PR, com bloqueio automático [LIDO
  2026-10-24: doc 31 R21, Notion].
- **Revisão de consistência ≥ 1 vez por ano**, com inventário e lista dos piores desvios [LIDO 2026-10-28: NN/g,
  heurística 4].
- **Várias marcas na mesma plataforma → uma mãe e extensões**: semântica, modos e componentes herdados; cada marca só
  troca valores (cor, fonte, raio, logo). Marca que precisa de componente próprio vira exceção registrada
  ([64](64-decisao-registrada-e-medicao.md)) [LIDO 2026-10-28: Figma Learn, Extended collections].
- **Escolha de arquitetura** [INFERÊNCIA 2026-10-28: tipologia clássica (monolítica, endossada, casa de marcas); fonte
  primária não lida]:
  - produtos que vendem juntos e dividem público → **monolítica** (uma marca, submarcas descritivas);
  - marca nova que precisa do aval da mãe → **endossada** ("Mailchimp, uma empresa Intuit"; doc 32);
  - públicos ou preços que se prejudicariam → **casa de marcas** com plataforma compartilhada e identidades separadas
    (Farm Rio × Osklen; doc 29).
- **Marca de parceiro dentro da sua tela**: atribuição ao lado, sem misturar logos e sem imitar a marca do parceiro
  [LIDO 2026-10-28: Spotify].
- **Canal novo ou país novo**: idioma, rótulos e atalhos no idioma do canal — textos em outra língua = 0 (tópico 36,
  doc 32).
- **Convenção externa** (busca com lupa, carrinho no canto, primário no mesmo lado): só se quebra com ganho de tarefa
  medido (NN/g heurística 4).

## Como vira interface
- Tokens em três camadas ([46](46-sistema-de-design.md)) com uma camada **de marca** trocável por `data-brand`
  (`:root[data-brand="b"] { --color-acao: …; --font-display: …; --radius-acao: … }`), herdando a semântica.
- Tokens em arquivo DTCG e transformados por plataforma com Style Dictionary — [style-dictionary](https://github.com/style-dictionary/style-dictionary)
  (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina); catálogo vivo para conferir as variações —
  [storybook](https://github.com/storybookjs/storybook) (idem, não clonado nesta máquina).
- Catraca: `scripts/contagem-padrao-antigo.json` no projeto + passo de CI que falha se algum número subir.
- `lang` certo por página e por trecho (`lang="es"` no trecho em espanhol, se for intencional).

## Tokens e componentes
- O conceito vive na **camada de marca** dos tokens e nas regras de herança: o que a extensão pode sobrescrever (cor,
  fonte, raio, logo, ilustração) e o que é da mãe (semântica, espaço, componentes, comportamento).
- Peças do repositório e para quê:
  - medir a coerência entre páginas e canais: `04_recursos/ferramentas/medir-assinatura-de-marca.py` (2+ páginas por marca);
    pilha e idioma: `04_recursos/ferramentas/detectar-pilha.js`;
  - tokens e temas: [tópico 02](../../topicos/02-design-tokens.md), [tópico 21](../../topicos/21-tema-claro-escuro-i18n.md);
    sistema com shadcn: [tópico 34](../../topicos/34-design-system-shadcn-movimento-layers.md);
  - armadilhas de marca global (idioma por canal): [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md);
  - espinha de tokens com camada de marca: `04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md`;
  - ler variáveis e componentes de um arquivo do Figma: `figma-developer-mcp` (`04_recursos/mcp/catalogo.md`);
  - links: `04_recursos/links/design-systems.md`, `04_recursos/links/grandes-marcas.md`.

## Piso técnico
- Tema e marca trocados por CSS (variáveis), sem JS obrigatório; o script de tema, se houver, é pequeno e compatível
  com CSP estrita.
- Toda marca filha passa nos mesmos contrastes (4,5:1 texto; 3:1 controles) em todos os modos — extensão que só troca
  a cor precisa ser reconferida.
- `lang` correto (WCAG 3.1.1 e 3.1.2): leitor de tela pronuncia certo.

## Evidência de mercado
[MEDIDO 2026-10-28: medir-assinatura-de-marca.py, VM do Colab, 1440 px; duas páginas por marca]

| Marca | Páginas | Família | Cor da ação | Raio da ação |
|---|---|---|---|---|
| Apple | início × iPhone | igual (SF Pro) | igual | igual (980 px) |
| Mailchimp | início × Preços | igual (Tally) | igual (amarelo) | igual (26 px) |
| GOV.UK | início × Design System | igual (GDS Transport) | igual (verde) | igual (0 px) |
| Linear | início × Preços | igual (Inter) | igual | igual (9999 px) |
| Spotify | início × Premium | igual (SpotifyMixUI + cortes de título) | cinza próximo | igual (50%) |
| Airbnb | início × Ajuda | igual (Cereal) | cinza igual | **8 px × 12 px** |
| Stripe | início × Preços | igual (sohne-var) | **dois roxos** | **4 px × 16,5 px** |

- [LIDO 2026-10-28: NN/g, Krause] Casos: Sutter Health (botão "Finish Later" mudou de lugar e as pessoas pularam o
  check-in) — inconsistência interna custa tarefa.
- [LIDO 2026-10-28: Figma Learn] Extended collections como arquitetura multimarca dentro do sistema.
- [LIDO 2026-10-28: Spotify] Regras de atribuição e de não co-branding para quem integra a marca.
- [MEDIDO 2026-10-24: doc 29] Azzas (Farm Rio, Osklen): casa de marcas sobre plataforma comum.

## Como medir
1. **Entre páginas e canais:** `medir-assinatura-de-marca.py` em ≥ 2 páginas por canal (site, ajuda, preços, app web),
   a 1440 e 375 px; compare `fonte.top[0]`, `acao.fundo_top[0]` e `acao.raio_top[0]`. Limiar: 0 diferenças.
2. **Catraca:** contagem de usos do padrão antigo por PR; Δ ≤ 0.
3. **Revisão anual:** inventário de telas (capturas pela VM), lista de desvios ordenada pelo impacto na tarefa.
4. **Idioma:** `lang` e amostra dos rótulos por canal; textos em outra língua = 0.

## Treino
1. Meça 3 páginas de uma marca grande e entregue a tabela de diferenças com a correção em token para cada uma.
2. Desenhe a arquitetura de uma plataforma com 3 marcas: o que é da mãe, o que cada extensão sobrescreve, e uma
   exceção registrada com motivo.
3. Escreva a catraca de uma migração (padrão antigo, contagem atual, regra do CI) e simule um PR que a quebra.

## Tensões e erros comuns
- **Consistência × expressão ([17](17-historia-e-direcao-estetica.md)):** campanha e página editorial pedem variação;
  a ação, a navegação e o tom não variam.
- **Controle × contribuição (doc 31 R20):** sistema que só proíbe vira porteiro; poucas regras firmes, o resto aberto.
- Raio e cor da ação que derivam com o tempo (Stripe, Airbnb); marca filha que copia componentes em vez de herdar;
  idioma errado por canal; logo de parceiro colado ao seu.

## Onde aplicar
- **Landing e campanha:** herda ação, fonte e tom do site; varia imagem e composição.
- **Loja com várias marcas:** plataforma e componentes comuns, camada de marca por loja.
- **SaaS/painel:** mesma ordem de ações e mesmos componentes em todos os módulos; catraca nas migrações.
- **App:** mesmos tokens do site (ou extensão), tom igual, notificações no idioma do aparelho.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [02](../../topicos/02-design-tokens.md) · [21](../../topicos/21-tema-claro-escuro-i18n.md) · [34](../../topicos/34-design-system-shadcn-movimento-layers.md)
- **Docs:** [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [32](../../../02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [style-dictionary](https://github.com/style-dictionary/style-dictionary) · [storybook](https://github.com/storybookjs/storybook)
- **Ferramentas:** [medir-assinatura-de-marca.py](../../../04_recursos/ferramentas/medir-assinatura-de-marca.py) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Links:** [design-systems.md](../../../04_recursos/links/design-systems.md) · [grandes-marcas.md](../../../04_recursos/links/grandes-marcas.md)
- **MCPs:** [figma-developer-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Voz e tom](45-voz-e-tom.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
- **Em tensão com:** [História e direção estética](17-historia-e-direcao-estetica.md)
- **Quem aponta para cá:** [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Voz e tom](45-voz-e-tom.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
<!-- ligacoes:fim -->
