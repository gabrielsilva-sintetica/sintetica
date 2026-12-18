---
id: primeiro-uso
titulo: "Primeiro uso (onboarding sem tour, ajuda puxada)"
familia: ux
grupo: fluxo
pergunta: "quem acabou de chegar consegue fazer a primeira coisa de valor sem ler um tutorial?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, P. Laubheimer, Onboarding Tutorials vs. Contextual Help (2023-02-12), nngroup.com/articles/onboarding-tutorials — 2026-10-28"
  - "Apple HIG, Onboarding (versão JSON: rápido, opcional; tutorial pulado não volta sozinho; permissão no uso) — 2026-10-28"
  - "Atlassian Design, Onboarding spotlight (idealmente 1 passo; 3–4 no máximo; dispensar em todo passo), atlassian.design/components/onboarding/usage — 2026-10-28"
  - "Cloudscape (AWS), Onboarding (painel de ajuda e tutoriais práticos; ajuda disparada pela ação), cloudscape.design/patterns/general/onboarding — 2026-10-28"
  - "Cloudscape (AWS), Empty states (título e ação sempre) — 2026-10-28"
  - "doc 28 S01–S03 (onboarding e vazio, NN/g) e S13 (pedido de permissão no momento da ação) — 2026-10-23"
  - "doc 18 V07 (o melhor login é nenhum login; pedir dado quando o benefício aparece) — 2026-10-23"
  - "doc 21 W12 (três perfis: legacy, legend, learner) — 2026-10-23"
  - "tópico 36 passos 11–12 (primeiro uso sem tour; lista de primeiros passos) — 2026-10-23"
medidas:
  - "0 tours ou modais de boas-vindas obrigatórios antes da 1ª ação | inspeção do fluxo de cadastro | NN/g 2023, Apple HIG"
  - "dica guiada (spotlight) com 1 passo, no máximo 3–4, dispensável em todos | inventário | Atlassian Onboarding"
  - "tempo até o 1º valor (ação-chave concluída) antes × depois | analytics (PostHog) | seção Como medir"
  - "100% dos vazios de primeiro uso dizem o que vai aparecer e têm 1 ação | inventário | Cloudscape, doc 28 S03"
topicos: [36, 35]
docs: [18, 21, 27, 28]
repos: [driver-js, grafana]
vm: []
ferramentas: []
toolkits: []
starter_kit: [nextjs]
links: [ux-pesquisa.md]
mcp: [@posthog/mcp]
conceitos: [estados-e-retorno, fluxo-e-tarefa, carga-cognitiva-e-decisao, atrito]
tensoes: []
---

# 31 — Primeiro uso

## Em uma frase
Quem chega quer usar, não aprender a usar: o primeiro uso leva direto à primeira ação de valor, explica no lugar e na
hora (ajuda puxada), pede dado e permissão só quando o benefício aparece, e guarda o tutorial para quem quiser.

## Quando importa e quando não usar
- Importa em cadastro novo, primeiro acesso a um painel, função nova, produto com configuração inicial, app instalado.
- Sinais: carrossel de boas-vindas; tour de 8 passos; todas as permissões pedidas na abertura; painel vazio sem saída;
  conta exigida antes de ver qualquer coisa.
- **Não use** tour para compensar interface confusa: treino não compensa usabilidade ruim (doc 21 W12). Tutorial
  interativo vale para interação **nova** que a pessoa precisa praticar (NN/g 2023).
- O vazio em geral é do [29](29-estados-e-retorno.md); aqui é o vazio de quem chegou.

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Laubheimer 2023-02-12] Revelação "empurrada" (tutorial na abertura, modal de novidades) chega
  fora de contexto e é esquecida; a "puxada" aparece quando um sinal diz que a ajuda serve agora (dica, assistente na
  tarefa). Diretrizes: fácil de dispensar e de reencontrar; divulgação progressiva; ajuda junto de cada passo, sem
  memorizar; sem ajuda para o convencional; achar o momento por pesquisa. Sem números.
- [LIDO 2026-10-28: Apple HIG, Onboarding] Fluxo rápido e opcional; ensinar demais faz esquecer; se pulou o tutorial,
  não mostrar de novo, mas deixar achável (ajuda, conta, ajustes); ensinar pela interação, num lugar seguro; dicas de
  contexto em vez de um fluxo único; permissão no 1º uso da função (só no onboarding se o app não funciona sem ela);
  deixar experimentar antes de pedir avaliação ou compra.
- [LIDO 2026-10-28: Atlassian, Onboarding spotlight] Para apresentar função nova a quem **já** usa (não para quem está se
  cadastrando); idealmente 1 passo, 3–4 no máximo; dispensar em todo passo; 1 por vez; mensagem de até 2 linhas.
- [LIDO 2026-10-28: Cloudscape, Onboarding] Painel de ajuda e tutoriais práticos, juntos; o usuário controla quando e
  quanto; nada de guia não pedido (distrai o especialista); ajuda disparada pela ação e acionável na hora.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S01] NN/g: promover funções no 1º uso é quase sempre desperdício; personalizar só se
  for curto, explicado e pulável; teste o produto **sem** onboarding antes de criar um.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S03] NN/g: o vazio ensina no lugar (Datadog: "marque favoritos para listá-los
  aqui"); botão de criar + link para a documentação; dados de demonstração em produto complexo.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S13] NN/g: explicar o motivo aumenta a concessão (estudo citado: +12%)
  [NÃO CONFIRMADO 2026-10-23: número do texto-base, não da pesquisa original]; pedir no momento da ação.
- [LIDO 2026-10-23: doc 18 V07] Chrome: não esconder função atrás de conta sem necessidade; pedir dado quando a pessoa vê
  o benefício.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 21 W12] NN/g: o novato (learner) precisa de ajuda dentro da tela e erro com próximo
  passo; o veterano (legacy) teme perder produtividade, não a mudança — novidade avisada e gradual.

## Regras de decisão
- **0 tours obrigatórios** antes da 1ª ação; tutorial, se houver, é opcional e achável depois (NN/g 2023; Apple HIG
  Onboarding, [LIDO 2026-10-28]).
- **Função nova para quem já usa:** dica guiada de 1 passo, no máximo 3–4, dispensável em todos, 1 por vez (Atlassian
  Onboarding spotlight, [LIDO 2026-10-28]).
- **Configuração inicial necessária:** lista de primeiros passos com progresso, calculada no servidor, que some ao
  terminar (tópico 36 passo 11) — ≤ 5 itens [INFERÊNCIA 2026-10-28].
- **Vazio de primeiro uso:** diz o que vai aparecer e quando, com 1 ação e 1 link de ajuda (Cloudscape Empty states;
  doc 28 S03).
- **Permissão** no momento do uso, com o porquê; nunca todas na abertura (Apple HIG Onboarding; doc 28 S13).
- **Conta depois do valor** quando possível (doc 18 V07; conceito 59, frente D).
- **Ajuda puxada:** `<details>` "Como funciona?" ou painel de ajuda no lugar; nada de guia não pedido (Cloudscape; NN/g).
- **Testar sem onboarding primeiro;** acrescentar só se o desempenho medido melhorar (doc 28 S01).

## Como vira interface
- Depois do cadastro, a pessoa cai na tela da tarefa principal, com o vazio que ensina e o botão de criar.
- Lista "Primeiros passos" (`<ol>` com estado de cada item vindo do servidor; some quando 100%).
- Ajuda no lugar: `<details><summary>Como funciona?</summary>…</details>` junto do bloco (sem JS).
- Dados de demonstração marcados como tal, com "Apagar exemplos".
- Novidade para quem já usa: faixa com data para sumir (sem cookie de "fechar") e página "O que mudou" (tópico 35
  passo 4b).

## Tokens e componentes
- Componentes: `EstadoVazio` (variante primeiro uso), `ListaDePrimeirosPassos`, `AjudaNoLugar` (`details`),
  `DicaGuiada` (1 passo), `PaginaDeNovidades`.
- Peças do repositório e para quê: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 11–12 (primeiro uso
  sem tour; vazio com tipo e ação); [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passo 4b (vazio
  por motivo; mudança anunciada com data para sumir); `04_recursos/starter_kit/nextjs` (página com dados do servidor);
  [driver-js](https://github.com/kamranahmedse/driver.js) (dica guiada, se for preciso) e
  [grafana](https://github.com/grafana/grafana) (vazio com a ação do cabeçalho) — no `05_terceiros/repos_ref/MANIFESTO.md`; não
  clonados nesta máquina.

## Piso técnico
- Nada de modal que prende o foco na chegada; dica guiada com Esc, foco devolvido e dispensável pelo teclado.
- Primeiro uso funciona sem JS (lista e ajuda em HTML); dica guiada é melhoria.
- Respeitar `prefers-reduced-motion` em destaques pulsantes (Atlassian: limitar pulsos).

## Evidência de mercado
- [LIDO 2026-10-28: Apple HIG, Onboarding] **Apple**: rápido, opcional; pulou, não volta sozinho; permissão no 1º uso.
- [LIDO 2026-10-28: Atlassian, Onboarding spotlight] **Atlassian**: 1 passo ideal, 3–4 no máximo, dispensar em todo
  passo, 1 por vez.
- [LIDO 2026-10-28: Cloudscape, Onboarding] **AWS Cloudscape**: painel de ajuda + tutoriais práticos disparados pela
  ação.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S03] **Datadog**: vazio de favoritos que ensina a marcar.
- [OBSERVADO 2026-10-23: tópico 36, passo 12; doc 27] **Grafana, Cloudscape**: vazio com a mesma ação do cabeçalho.

## Como medir
1. **Inspeção:** do cadastro à 1ª tela útil, conte telas que não são a tarefa (tour, modal, carrossel). Limiar: 0.
2. **Tempo até o 1º valor** (PostHog; `@posthog/mcp`): mediana do cadastro à ação-chave, antes × depois.
3. **Inventário de dicas:** passos por dica (≤ 3–4), dispensável em todos.
4. **Teste com 5 pessoas novas:** tarefa "faça X pela primeira vez" sem ajuda; quantas concluem sem abrir tutorial.

## Treino
1. Pegue um app com tour de boas-vindas; desenhe o primeiro uso sem tour (vazio que ensina + ajuda no lugar) e
   justifique cada corte.
2. Escreva os 4 vazios de primeiro uso de um painel (lista, gráfico, notificações, equipe), cada um com título, frase e
   ação.
3. Troque um pedido de 3 permissões na abertura por pedidos no momento de cada função.

## Tensões e erros comuns
- **Educar × deixar usar:** tour longo parece tornar o produto mais difícil do que é (doc 28 S01).
- **Novato × veterano:** dica para o novato distrai o especialista (Cloudscape); dê controle de quanto ver.
- Spotlight para quem está se cadastrando (Atlassian: é para quem já usa).
- Personalizar aparência no 1º uso: a pessoa ainda não sabe o que prefere (doc 28 S01).

## Onde aplicar
- **Landing:** "experimente sem cadastro" quando der.
- **Loja:** comprar sem conta; conta na confirmação (conceito 59).
- **SaaS/painel:** vazio que ensina, lista de primeiros passos, dados de exemplo.
- **App:** sem carrossel; permissão no uso; tutorial achável em Ajustes.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [27](../../../02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md) · [28](../../../02_estudos/05_videos-ux/28_rodada6_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [driver-js](https://github.com/kamranahmedse/driver.js) · [grafana](https://github.com/grafana/grafana)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md)
- **MCPs:** [@posthog/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Estados e retorno](29-estados-e-retorno.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Atrito: pedir pouco](59-atrito.md)
- **Quem aponta para cá:** [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Estados e retorno](29-estados-e-retorno.md) · [Atrito: pedir pouco](59-atrito.md)
<!-- ligacoes:fim -->
