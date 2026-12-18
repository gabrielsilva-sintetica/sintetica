---
id: acoes-e-affordance
titulo: "Ações e affordance (o que é clicável, o que faz, em que ordem)"
familia: ux
grupo: acao
pergunta: "a pessoa vê o que dá para fazer, sabe o que cada ação faz e qual é a principal?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "IBM Carbon, Button usage (um primário por página; > 3 ações → menu; verbo + substantivo; danger), carbondesignsystem.com/components/button/usage — 2026-10-28"
  - "Atlassian Design, Button usage (um primário por página ou área; evitar desabilitado; botão × link), atlassian.design/components/button/usage — 2026-10-28"
  - "NN/g, H. Loranger, Beyond Blue Links: Making Clickable Elements Recognizable (2015-03-08), nngroup.com/articles/clickable-elements — 2026-10-28"
  - "NN/g, J. Nielsen, Confirmation Dialogs Can Prevent User Errors (2018-02-18, revisto 2026-08-07) — 2026-10-28"
  - "doc 18 V11 (botão desabilitado), V12 (estados de botão), V13 (rótulo de CTA), V14 (menu de três pontos) — 2026-10-23"
  - "doc 21 W06–W08 (Apple e Material 3 Expressive: tingir só a primária; hierarquia por layout) e W09 (botão × link) — 2026-10-23"
  - "tópico 35 passo 1 (hierarquia de ações sem JS) e tópico 36 passo 13 (nomes acessíveis únicos) — 2026-10-23"
medidas:
  - "1 primário por tela ou área | inventário + auditoria-botoes-campos.py | Carbon, Atlassian"
  - "0 botões com nome acessível repetido na mesma tela | axe ou DevTools (árvore de acessibilidade) | tópico 36 passo 13"
  - "0 navegação feita com <button> e 0 ação feita com <a> sem href | axe ou DevTools | Atlassian, doc 21 W09"
  - "estados hover, foco, ativo e desabilitado distintos sem depender só de cor; foco ≥ 3:1 | DevTools + axe | WCAG 1.4.11, doc 18 V12"
topicos: [35, 36, 16]
docs: [18, 21]
repos: [aria-practices, react-spectrum, web-interface-guidelines]
vm: []
ferramentas: [auditoria-botoes-campos.py]
toolkits: []
starter_kit: [nextjs, vanilla]
links: [componentes.md, acessibilidade.md]
mcp: [chrome-devtools-mcp]
conceitos: [carga-cognitiva-e-decisao, arquitetura-de-informacao-e-navegacao, formularios, erro-e-recuperacao, toque-e-modos-de-entrada, hierarquia, enfase-e-ponto-focal, microcopy-de-acao, chamada-para-acao]
tensoes: []
---

# 27 — Ações e affordance

## Em uma frase
Tudo o que age precisa parecer acionável, dizer o que faz e mostrar seu peso: uma ação principal por área, as outras
mais discretas, o destrutivo à parte e o que é navegação como link.

## Quando importa e quando não usar
- Importa em toda tela com botão: rodapé de formulário, linha de tabela, cartão, barra de ferramentas, diálogo.
- Sinais: dois botões iguais lado a lado; "OK", "Enviar", "Saiba mais" sem objeto; botão cinza que parece desabilitado;
  título com fundo que parece botão; ações escondidas em três pontos quando cabiam na tela; `div` clicável.
- **Não aplique** "um primário" a uma vitrine de cartões independentes (cada cartão é a unidade de decisão; tópico 35).
- O **texto** do rótulo é do conceito 51 (microcopy de ação, frente D) e o CTA de marketing, do 56; aqui é a peça, o
  peso e o comportamento.

## O que a evidência diz
- [LIDO 2026-10-28: Carbon, Button] Um primário por página (exceto fluxo temporário); secundário só junto do primário,
  para a ação negativa (Cancelar, Voltar); mais de 3 ações → botão de menu; rótulo verbo + substantivo, em caixa de
  frase, sem truncar; botão de perigo para excluir/remover, nunca só ícone. Primário à esquerda em página inteira; à
  direita em assistente e diálogo.
- [LIDO 2026-10-28: Atlassian, Button] Um primário ou CTA por página ou área; evitar botão desabilitado, sobretudo em
  formulário (fora da ordem de tab, sem foco nem hover); nunca tooltip em botão desabilitado; botão age na página,
  link muda a URL; não trocar um pelo outro.
- [LIDO 2026-10-28: NN/g, Loranger 2015] Sinais de clicável: cor de link só em link e consistente; botão com forma
  retangular; não dar cara de botão ao que não é (título com fundo); ícone sozinho só se for reconhecível na hora; a
  seta é o sinal mais fraco. Um estudo antigo citado: botão em 3-D teve 416% mais cliques que o plano (efeito hoje
  menor, segundo a autora).
- [LIDO 2026-10-28: NN/g, Nielsen 2018] Confirmação só para ação grave e irreversível; botões que dizem o resultado
  ("Excluir arquivo" / "Manter arquivo"), nunca Sim/Não; confirmar demais ensina a clicar sem ler.
- [LIDO 2026-10-23: doc 18 V11] NN/g: botão desabilitado engana, esconde contexto e não diz por quê; uso legítimo
  durante processamento; se usar, focável e com o motivo.
- [LIDO 2026-10-23: doc 18 V12] NN/g: cinco estados mínimos (habilitado, desabilitado, foco, hover, ativo); foco
  grosso e óbvio; só cor não basta.
- [LIDO 2026-10-23: doc 18 V14] NN/g: menu de três pontos só para ações secundárias, junto do item; não esconder 1–2
  ações que cabem.
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 21 W07] Apple: primária separada e tingida; a ação específica de uma tela fica
  junto do conteúdo; não misturar ícone e texto no mesmo grupo; ícone ambíguo → texto.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 21 W08] Material 3 Expressive (dados do Google): botão maior e acima do teclado achado
  até 4× mais rápido; tirar rótulos de ações piorou a usabilidade [NÃO CONFIRMADO 2026-10-23: sem replicação].

## Regras de decisão
- **1 primário por tela ou área**; tudo que se repete por linha ou cartão é secundário (Carbon Button; Atlassian
  Button, [LIDO 2026-10-28]).
- **> 3 ações do mesmo nível → menu** "Mais ações" junto do item (Carbon Button, [LIDO 2026-10-28]); 1–2 ações que cabem
  ficam visíveis (doc 18 V14, NN/g).
- **Botão age, link navega:** `<button>` para ação na página, `<a href>` para mudar de URL — 0 trocas (Atlassian;
  doc 21 W09).
- **Desabilitado:** 0 botões de enviar desabilitados por validação; deixe clicar e mostre o erro (Atlassian; doc 18
  V11). Desabilitar só durante o envio, com texto "Enviando…".
- **Destrutivo:** separado da primária, estilo de perigo, nunca só ícone (Carbon). Irreversível e raro → confirmação
  com botões que dizem o resultado; frequente ou reversível → desfazer, não confirmação (NN/g Nielsen 2018) — ver
  [30](30-erro-e-recuperacao.md).
- **Estados:** hover, foco, ativo e desabilitado distintos por mais que cor; contorno de foco ≥ 3:1 (WCAG 1.4.11;
  doc 18 V12).
- **Ícone sem rótulo** só para ação universal (fechar, buscar); o resto com texto (NN/g Loranger; Apple W07).
- **Nome acessível único** por ação repetida ("Editar pedido 123"), 0 duplicados (tópico 36 passo 13).

## Como vira interface
- Rodapé de formulário: primário específico + "Cancelar" como link; destrutivo em bloco à parte no fim da seção
  (tópico 35 passo 1).
- Linha de tabela: ação mais comum visível; o resto em `<details>`/`popover` "Mais ações"; texto oculto com o nome do
  item.
- Confirmação de excluir: `<dialog>` com título-pergunta e botões "Excluir projeto" / "Manter projeto".
- Cartão inteiro clicável: link no título com `::after` cobrindo o cartão; ações secundárias acima dele com
  `position: relative` (doc 21 W10).

## Tokens e componentes
- Variantes de botão do sistema: `primario`, `secundario`, `terciario`/`fantasma`, `perigo`; estados como tokens
  (`--botao-foco-anel`, `--botao-hover`) — [46 sistema de design](46-sistema-de-design.md).
- Componentes: `Botao`, `LinkBotao` (aparência de botão, semântica de link), `MenuDeAcoes`, `DialogoDeConfirmacao`.
- Peças do repositório e para quê: [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passos 1 e 5
  (hierarquia e envio único); [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 2 e 13 (botão diz o que
  acontece; nomes únicos); [tópico 16](../../topicos/16-acessibilidade-base.md) (foco visível);
  `04_recursos/ferramentas/auditoria-botoes-campos.py` (grep por botões primários por tela e campos sem `autocomplete`/`inputmode`; escrito para um projeto, adapte as regex); `04_recursos/starter_kit/nextjs` e
  `04_recursos/starter_kit/vanilla` (botões e foco de base); [aria-practices](https://github.com/w3c/aria-practices) (padrão de
  menu button), [react-spectrum](https://github.com/adobe/react-spectrum) (estados de pressão e foco),
  [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) — no `05_terceiros/repos_ref/MANIFESTO.md`; não
  clonados nesta máquina.

## Piso técnico
- Elemento nativo (`button`, `a href`); nada de `div` clicável.
- Foco visível ≥ 3:1 (WCAG 1.4.11; 2.4.7) e alvo ≥ 24×24 px (WCAG 2.5.8).
- Ação funciona sem JS: botão dentro de `<form method="post">`; vários botões com `name`/`value` distinguem ações
  (doc 18 V29).
- `<dialog>` nativo para confirmação (foco e Esc); funciona com CSP estrita.

## Evidência de mercado
- [LIDO 2026-10-28: Carbon, Button] **IBM Carbon**: um primário por página; > 3 ações → menu; verbo + substantivo;
  perigo nunca só ícone.
- [LIDO 2026-10-28: Atlassian, Button] **Atlassian**: um primário por página ou área; evitar desabilitado; nunca
  tooltip em desabilitado; botão × link pela URL.
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 21 W06–W07] **Apple** (WWDC25): tingir só a ação primária; secundárias em
  "Mais"; ação da tela junto do conteúdo.
- [OBSERVADO 2026-10-23: tópico 36, passo 13] **Figma, Slack, Webflow** (anti-exemplo): "Select plan" 3×, "COMEÇAR" 4×,
  "Open Dialog" 6× com o mesmo nome acessível.
- [LIDO 2026-10-28: NN/g, Loranger 2015] Casos de clicabilidade (cor de link, forma de botão, falsos botões).

## Como medir
1. **Inventário por tela:** primários (limiar 1), ações por grupo (≤ 3 visíveis), destrutivo separado.
2. axe ou árvore de acessibilidade do DevTools: nomes acessíveis repetidos (limiar 0), `div` com `onclick` (limiar 0).
3. **Teclado** (doc 24 Y07): todo botão alcançável, foco visível, Enter/Espaço ativam.
4. **Teste do borrão/olhos semicerrados:** a primária ainda é a mais visível? (doc 18 V22).
5. **Contraste dos estados** com DevTools/`chrome-devtools-mcp`: foco e borda ≥ 3:1.

## Treino
1. Audite uma página de preços pela árvore de acessibilidade (DevTools); corrija nomes repetidos e entregue o antes × depois.
2. Redesenhe uma barra com 6 ações iguais: 1 primária, 2 secundárias, menu "Mais"; justifique cada escolha.
3. Troque um "Enviar" desabilitado até validar por um botão sempre ativo com erro claro; teste com teclado e leitor de
   tela.

## Tensões e erros comuns
- **Um primário × vitrine:** em lista de produtos cada cartão tem seu CTA (tópico 35).
- **Confirmação × desfazer:** confirmar tudo vira clique automático; desfazer é melhor no reversível (NN/g).
- Botão ativo que parece desabilitado (cinza claro): lido como inativo (doc 18 V11).
- Ícone de três pontos longe do item: lido como "expandir" (doc 18 V14).
- Cor de destaque em tudo: nada se destaca ([08 ênfase](08-enfase-e-ponto-focal.md)).

## Onde aplicar
- **Landing:** um CTA principal; o secundário como link.
- **Loja:** "Adicionar à sacola" primário; favoritos e compartilhar discretos.
- **SaaS/painel:** primário no cabeçalho da página; ações de linha em menu; excluir com confirmação ou desfazer.
- **App:** primária ao alcance (centro/baixo), destrutivo longe dela.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [16](../../topicos/16-acessibilidade-base.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [aria-practices](https://github.com/w3c/aria-practices) · [react-spectrum](https://github.com/adobe/react-spectrum) · [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Ferramentas:** [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs) · [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [componentes.md](../../../04_recursos/links/componentes.md) · [acessibilidade.md](../../../04_recursos/links/acessibilidade.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Formulários](28-formularios.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md) · [Hierarquia](14-hierarquia.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Chamada para ação](56-chamada-para-acao.md)
- **Quem aponta para cá:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Hierarquia](14-hierarquia.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Formulários](28-formularios.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Chamada para ação](56-chamada-para-acao.md)
<!-- ligacoes:fim -->
