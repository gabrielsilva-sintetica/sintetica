---
id: carga-cognitiva-e-decisao
titulo: "Carga cognitiva e decisão"
familia: ux
grupo: decisao
pergunta: "quanto a pessoa precisa ler, lembrar e decidir de uma vez para dar o próximo passo?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, K. Whitenton, Minimize Cognitive Load to Maximize Usability (2013-12-22), nngroup.com/articles/minimize-cognitive-load — 2026-10-28"
  - "GOV.UK Design System, Question pages (one thing per page; indicador de 12 etapas removido sem efeito), design-system.service.gov.uk/patterns/question-pages — 2026-10-28"
  - "IBM Carbon, Button usage (um primário por página; > 3 ações → menu), carbondesignsystem.com/components/button/usage — 2026-10-28"
  - "Apple HIG, Tab bars (versão JSON; lista padrão de 5 abas ou menos; aba navega, não age) — 2026-10-28"
  - "NN/g, J. Nielsen, Response Times: The 3 Important Limits (1993, atualização 2014) — 2026-10-28"
  - "doc 18 V16, V22–V24, V27 (NN/g, Pencil & Paper, Friedman: dispersão, tabelas, apps complexos, 3 tamanhos de texto) — 2026-10-23"
  - "doc 24 Y17 (densidade no tempo) e Y19 (Apple: onde estou, o que posso fazer, para onde vou) — 2026-10-23"
  - "doc 28 S08–S10 (camadas de complexidade, lei de Tesler, flexibilidade) — 2026-10-23"
  - "doc 25 §1.10 (NN/g: tirar o lodo da decisão) — 2026-10-23"
medidas:
  - "ações de mesmo nível visíveis num grupo ≤ 3; acima disso, menu | inventário de telas (DevTools) | Carbon Button usage"
  - "1 ação primária por tela ou área | auditoria-botoes-campos.py + inventário | Carbon, Atlassian"
  - "SEQ pós-tarefa ≥ 5,5 de 7 (meta da equipe) e tarefa com nota mais baixa identificada | teste com 5 pessoas | doc 31 R07"
  - "teste de memória: nenhuma etapa pede informação mostrada só na etapa anterior | revisão do fluxo | NN/g Whitenton"
topicos: [35, 36, 04]
docs: [18, 24, 25, 28, 31]
repos: [web-interface-guidelines]
vm: []
ferramentas: [auditoria-botoes-campos.py]
toolkits: [direcao-de-design]
starter_kit: []
links: [ux-pesquisa.md]
mcp: []
conceitos: [arquitetura-de-informacao-e-navegacao, fluxo-e-tarefa, acoes-e-affordance, primeiro-uso, formularios, estados-e-retorno, busca-e-filtros, hierarquia, gestalt, densidade, pesquisa-e-teste-com-usuarios]
tensoes: []
---

# 24 — Carga cognitiva e decisão

## Em uma frase
Toda tela gasta atenção e memória de quem usa; a interface boa tira o que não ajuda a decidir, mostra em vez de
pedir que se lembre e deixa só a decisão que importa agora.

## Quando importa e quando não usar
- Importa quando a pessoa hesita, volta atrás, pede ajuda ou abandona; quando há muitas ações do mesmo peso, texto
  longo antes da ação, escolhas parecidas em texto corrido ou dado que precisa ser lembrado de uma tela para outra.
- Sinais: "não sei o que fazer aqui"; muitos botões iguais; formulário que pede de novo o que já foi dito; painel com
  dezenas de métricas sem destaque.
- **Não use** para justificar esconder complexidade do domínio. Em ferramenta de especialista, a densidade costuma ter
  motivo; o trabalho é mostrar o "nível de zoom" certo, não apagar dados (doc 18 V23–V24). Densidade de tela é do
  conceito de densidade (família layout, frente B).
- Se o problema é a ordem visual (o que se vê primeiro), use [hierarquia](14-hierarquia.md); se é o agrupamento, use
  [Gestalt](11-gestalt.md).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Whitenton 2013-12-22] Três táticas: tirar ruído visual (links redundantes, imagem
  irrelevante, tipografia decorativa sem sentido); usar modelos mentais conhecidos (rótulos e layouts que a pessoa já
  viu em outros sites); descarregar tarefas (mostrar em vez de pedir leitura, reexibir o que já foi digitado, padrão
  inteligente). O artigo não traz números.
- [LIDO 2026-10-28: GOV.UK, Question pages] Comece com uma pergunta por página; agrupe perguntas só quando a pesquisa
  mostrar que ajuda. Um serviço tirou um indicador de 12 etapas sem efeito em conclusão nem tempo.
- [LIDO 2026-10-28: Carbon, Button] Um botão de alta ênfase por layout faz os demais parecerem menos importantes; com
  mais de 3 ações, use botão de menu em vez de grupo de botões.
- [LIDO 2026-10-28: Apple HIG, Tab bars] Navegar é mais fácil com menos abas; lista padrão de 5 ou menos (iPadOS); a aba
  "Mais" esconde conteúdo e deve ser rara.
- [LIDO 2026-10-28: NN/g, Nielsen 1993/2014] Até 0,1 s parece instantâneo; até 1 s o pensamento não se interrompe; por
  volta de 10 s a atenção se perde. Espera longa é carga: some a quem já está decidindo.
- [LIDO 2026-10-23: doc 18 V16] Dispersão: o layout do celular esticado no desktop espalha o relacionado por várias
  telas e aumenta a carga de memória.
- [LIDO 2026-10-23: doc 18 V27] Três tamanhos de texto (longo, curto, microcopy); se um rótulo resolve, não escreva um
  parágrafo — mas não tire a profundidade de quem precisa dela para decidir.
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 24 Y19] Apple: toda tela responde de cara "onde estou, o que posso fazer, para
  onde posso ir"; agrupar por tempo, progresso ou padrão reduz a sobrecarga de escolha.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S09] Lei de Tesler: a complexidade mínima não some, muda de lugar; a pergunta é
  quem a carrega (o sistema ou a pessoa).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S10] Flexibilidade: caminho guiado para o novato, acelerador para o frequente;
  lembrar a última escolha ajuda mais que personalização.
- [LIDO 2026-10-23: doc 25 §1.10] NN/g "sludge": em decisão difícil, tirar o lodo (comparação lado a lado,
  calculadora) em vez de empurrar.
- [NÃO CONFIRMADO 2026-10-28] Lei de Hick: o artigo da NN/g sobre ela deu 404 nesta data; não citar fórmula nem número.

## Regras de decisão
- **Ações:** no máximo 3 ações do mesmo nível visíveis num grupo; acima disso, menu "Mais" (Carbon Button usage,
  [LIDO 2026-10-28]). Uma primária por tela ou área (Carbon; Atlassian Button).
- **Uma pergunta por tela** em fluxo público ou de uso raro; agrupar 2 ou mais só com pesquisa que mostre ganho
  (GOV.UK Question pages, [LIDO 2026-10-28]).
- **Navegação principal com ≤ 5 destinos** no celular; o resto em "Mais" ou em navegação lateral (Apple HIG Tab bars,
  [LIDO 2026-10-28]; ver [25](25-arquitetura-de-informacao-e-navegacao.md)).
- **Nada para lembrar:** o que foi digitado ou escolhido numa etapa reaparece onde é usado (resumo, "Alterar") —
  NN/g Whitenton 2013 (descarregar tarefas). Limiar: 0 dados que a pessoa precise copiar de uma tela para outra.
- **Espera:** resposta > 1 s ganha indicador; > 10 s ganha progresso e saída (NN/g, Nielsen) — detalhe em
  [29](29-estados-e-retorno.md).
- **Escolha entre opções parecidas:** 2–5 opções com atributos → comparação lado a lado, mesmos atributos para todas
  (doc 28 S07, NN/g; doc 25 §1.10). Mais de 5 → filtro ou busca ([32](32-busca-e-filtros.md)).
- **Padrão inteligente:** a opção da maioria vem marcada, se não for consentimento nem compra a mais (NN/g Whitenton;
  consentimento sempre desmarcado, doc 18 V10).
- **App de especialista:** não cortar dados; oferecer visão padrão por perfil e escolha de colunas (doc 18 V22, V24).
- [INFERÊNCIA 2026-10-28] Meta SEQ ≥ 5,5 de 7 é desta base (prática de equipe), não de fonte; use para comparar
  tarefas entre si, não como norma.

## Como vira interface
- Grupo de ações: primária + até 2 secundárias; o resto em `<details>` "Mais ações" ou menu (`popover`).
- Fluxo em páginas curtas com `<form method="post">` por etapa; resumo com "Alterar" no fim ([26](26-fluxo-e-tarefa.md)).
- Texto em pirâmide invertida: a resposta primeiro, o detalhe em `<details>` (doc 24 Y02–Y03).
- Comparação: tabela com opções nas colunas, atributos nas linhas, cabeçalho fixo.
- Lembrar a última escolha (filtro, visão, ordenação) na URL ou no servidor, não em memória do navegador só.

## Tokens e componentes
- Variantes de botão com hierarquia (primária, secundária, terciária/fantasma) — o sistema decide o peso, não a tela
  ([46 sistema de design](46-sistema-de-design.md)).
- Componentes: `GrupoDeAcoes` (limite de 3 visíveis), `ResumoComAlterar`, `TabelaDeComparacao`, `Details`.
- Peças do repositório e para quê: [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passo 1
  (hierarquia de ações sem JS); [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 7 e 14 (escolha em
  cartões, comparação ≤ 5); `04_recursos/ferramentas/auditoria-botoes-campos.py` (grep por botões primários por tela e campos sem `autocomplete`/`inputmode`; escrito para um projeto, adapte as regex);
  `04_recursos/toolkits/direcao-de-design` (brief que define a tarefa principal antes da tela);
  [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) (no `05_terceiros/repos_ref/MANIFESTO.md`;
  não clonado nesta máquina).

## Piso técnico
- Menu "Mais" com `<details>` ou `popover` funciona sem JS; botão com `aria-expanded` se houver script.
- Nomes acessíveis únicos para ações repetidas (não "Editar" 10×) — reduz carga também para leitor de tela.
- Nada de tempo limite curto para decidir; se houver, aviso e extensão (WCAG 2.2.1).

## Evidência de mercado
- [LIDO 2026-10-28: GOV.UK, Question pages] **GOV.UK**: uma pergunta por página como ponto de partida; o time do
  Carer's Allowance tirou um indicador de 12 etapas sem efeito em conclusão nem tempo (menos coisa na tela, mesmo
  resultado).
- [LIDO 2026-10-28: Carbon, Button usage] **IBM Carbon**: um primário por página (exceto fluxos temporários); mais de 3
  ações viram botão de menu.
- [LIDO 2026-10-28: Apple HIG, Tab bars] **Apple**: lista padrão de 5 abas ou menos; aba navega, nunca age; aba "Mais"
  dificulta achar o conteúdo escondido.
- [LIDO 2026-10-28: Atlassian, Button] **Atlassian**: só um botão primário ou CTA por página ou área.
- [OBSERVADO 2026-10-23: tópico 36, passo 13] **Figma, Slack, Webflow** (anti-exemplo): botões iguais repetidos com o
  mesmo nome acessível ("Select plan" 3×, "COMEÇAR" 4×, "Open Dialog" 6×).

## Como medir
1. **Inventário de ações:** por tela, conte primárias e ações do mesmo nível visíveis. Limiar: 1 primária; ≤ 3 por
   grupo. `auditoria-botoes-campos.py` ajuda a contar primários (adapte as regex).
2. **Teste de memória:** percorra o fluxo; alguma etapa pede dado mostrado só antes? Limiar: 0.
3. **SEQ pós-tarefa** (1–7) com 5 pessoas; a tarefa de nota mais baixa é a próxima a simplificar (doc 31 R07).
4. **Teste de 5 segundos:** mostre a tela 5 s; a pessoa diz onde está e o que pode fazer? Limiar: 4 de 5 acertam
   [INFERÊNCIA 2026-10-28].

## Treino
1. Pegue uma tela com 6+ botões do mesmo peso; entregue a versão com 1 primária, ≤ 2 secundárias e menu "Mais", com o
   motivo de cada corte.
2. Reescreva um formulário de 1 página com 12 perguntas como fluxo de páginas curtas + resumo "Alterar"; meça o SEQ dos
   dois com 3 pessoas.
3. Troque um texto corrido que compara 3 planos por uma tabela de comparação; entregue antes × depois.

## Tensões e erros comuns
- **Simplificar × especialista:** cortar dado de quem decide por nuance piora a tarefa (doc 18 V24).
- **Uma pergunta por página × velocidade de quem repete:** serviços internos de uso diário podem agrupar (GOV.UK).
- Tirar rótulos para "limpar" a tela: o ícone sozinho aumenta a carga (doc 21 W08; [27](27-acoes-e-affordance.md)).
- Personalização como solução: quase ninguém personaliza; lembrar a última escolha ajuda mais (doc 28 S10).

## Onde aplicar
- **Landing:** uma ação principal; comparação de planos em tabela.
- **Loja:** uma decisão por etapa no checkout; variantes visíveis, não em texto.
- **SaaS/painel:** visão padrão por perfil; ações em lote no contexto; "Mais ações" por linha.
- **App:** ≤ 5 abas; ação da tela junto do conteúdo, não na barra persistente.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [04](../../topicos/04-layout-container-grid-espacamento.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [28](../../../02_estudos/05_videos-ux/28_rodada6_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Ferramentas:** [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Links:** [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md)
- **Vizinhos:** [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Primeiro uso](31-primeiro-uso.md) · [Formulários](28-formularios.md) · [Estados e retorno](29-estados-e-retorno.md) · [Busca e filtros](32-busca-e-filtros.md) · [Hierarquia](14-hierarquia.md) · [Gestalt](11-gestalt.md) · [Densidade de informação](21-densidade.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md)
- **Quem aponta para cá:** [Gestalt](11-gestalt.md) · [Hierarquia](14-hierarquia.md) · [Densidade de informação](21-densidade.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Formulários](28-formularios.md) · [Estados e retorno](29-estados-e-retorno.md) · [Primeiro uso](31-primeiro-uso.md) · [Busca e filtros](32-busca-e-filtros.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md)
<!-- ligacoes:fim -->
