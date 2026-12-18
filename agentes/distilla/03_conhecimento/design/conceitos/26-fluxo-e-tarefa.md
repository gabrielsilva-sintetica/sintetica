---
id: fluxo-e-tarefa
titulo: "Fluxo e tarefa"
familia: ux
grupo: fluxo
pergunta: "a sequência de telas leva a pessoa do começo ao fim da tarefa, com volta, revisão e saída, sem perder o que fez?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "GOV.UK Design System, Question pages (link Voltar obrigatório; botão Continuar; voltar não repete ação única), design-system.service.gov.uk/patterns/question-pages — 2026-10-28"
  - "GOV.UK Design System, Check answers (resumo com Alterar; volta ao resumo depois de alterar), design-system.service.gov.uk/patterns/check-answers — 2026-10-28"
  - "GOV.UK Design System, Complete multiple tasks (lista de tarefas para transação longa em várias sessões), design-system.service.gov.uk/patterns/complete-multiple-tasks — 2026-10-28"
  - "IBM Carbon, Progress indicator usage (processo linear com 3 ou mais etapas), carbondesignsystem.com/components/progress-indicator/usage — 2026-10-28"
  - "doc 18 V05 (um primário por etapa, Baymard), V25 (rastreador de status, NN/g), V29 (melhoria progressiva) — 2026-10-23"
  - "doc 24 Y04 (rótulo que diz o próximo passo; etapas visíveis, Baymard) — 2026-10-23"
  - "doc 24 Y17 (densidade de valor: etapas podem valer mais) — 2026-10-23"
  - "tópico 35 passo 3 (etapas na legend) e passo 4b (processo como lista de etapas) — 2026-10-23"
medidas:
  - "taxa de conclusão por etapa e abandono por etapa antes × depois | funil no analytics (PostHog) | seção Como medir"
  - "indicador de etapas só em fluxo linear com ≥ 3 etapas e número fixo | inventário | Carbon Progress indicator"
  - "botão Voltar do navegador devolve a etapa anterior com os dados em 100% das etapas | teste manual | GOV.UK Question pages"
  - "resumo com Alterar antes de enviar; Alterar volta ao resumo em 100% dos casos | teste manual | GOV.UK Check answers"
topicos: [35, 23, 36]
docs: [18, 24, 26]
repos: [govuk-frontend, conform]
vm: []
ferramentas: []
toolkits: []
starter_kit: [nextjs]
links: [formularios-e-seguranca.md, ux-pesquisa.md]
mcp: [@posthog/mcp]
conceitos: [carga-cognitiva-e-decisao, arquitetura-de-informacao-e-navegacao, formularios, estados-e-retorno, erro-e-recuperacao, primeiro-uso, atrito, pesquisa-e-teste-com-usuarios]
tensoes: []
---

# 26 — Fluxo e tarefa

## Em uma frase
Uma tarefa é uma sequência de decisões; o fluxo bom mostra onde a pessoa está, guarda o que ela fez, deixa voltar e
revisar sem recomeçar, e diz com clareza quando terminou.

## Quando importa e quando não usar
- Importa em checkout, cadastro, solicitação, configuração inicial, importação, qualquer processo com mais de uma tela
  ou que pode durar mais de uma sessão.
- Sinais: abandono numa etapa; pessoa que usa o "voltar" do navegador e perde dados; pedido enviado sem revisão;
  chamado "meu pedido foi?"; botão intermediário ("Aplicar", "Salvar") ignorado.
- **Não use** etapas para picotar uma tarefa curta: 1–2 telas não precisam de indicador. O conteúdo de cada pergunta é
  de [28 formulários](28-formularios.md); quanto se pede é do conceito 59 (atrito, frente D).

## O que a evidência diz
- [LIDO 2026-10-28: GOV.UK, Question pages] Link "Voltar" no topo de toda página de pergunta (tranquiliza quem não
  confia no botão do navegador); o "voltar" do navegador também funciona e mostra a página como estava; depois de
  uma ação única (pagar, enviar), voltar não repete a ação — mostra uma mensagem. Botão "Continuar", alinhado à
  esquerda. Mostre "Pergunta 3 de 9" só se der para contar com segurança.
- [LIDO 2026-10-28: GOV.UK, Check answers] Um resumo antes da confirmação; "Alterar" ao lado de cada resposta (com
  texto oculto que diz o quê); a resposta vem preenchida; ao continuar, volta ao resumo sem repetir o resto, a não
  ser que a mudança exija perguntas novas. Pergunta opcional pulada aparece como "Não informado". O resumo deixa claro
  que nada foi enviado até confirmar.
- [LIDO 2026-10-28: GOV.UK, Complete multiple tasks] Lista de tarefas só para transação longa, feita em mais de uma
  sessão; antes, tente reduzir tarefas. Ordem livre quando possível; nome da tarefa começa por verbo; poucos status
  (Concluído, Incompleto, Não pode começar ainda…); a pessoa pode dizer "volto depois".
- [LIDO 2026-10-28: Carbon, Progress indicator] Indicador de etapas para processo linear com 3 ou mais etapas; não usar
  com menos de 3, com etapas em qualquer ordem, ou quando o número muda por lógica condicional. Rótulo de 1–2 palavras,
  verbo + substantivo.
- [LIDO 2026-10-23: doc 18 V05] Baymard: "Aplicar"/"Salvar" dentro de uma etapa são ignorados; um único primário por
  etapa que salva tudo (exceção: cupom).
- [LIDO 2026-10-23: doc 18 V25] NN/g: rastreador de status logo ao concluir e dentro da conta; linguagem humana, não
  termos do sistema.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y04] Baymard: "Continuar" vago depois do cartão faz temer cobrança; "Continuar
  para a revisão" × "Finalizar pedido"; mostrar as etapas.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y17] Etapas ocupam mais tela e tempo, mas podem valer mais (menos erro, mais
  envios): densidade de valor.
- [LIDO 2026-10-23: doc 18 V29] Melhoria progressiva: cada etapa como `<form>` que funciona sem JS; o JS melhora, não
  habilita.

## Regras de decisão
- **Indicador de etapas** só com processo linear, ≥ 3 etapas e número fixo (Carbon Progress indicator,
  [LIDO 2026-10-28]); com etapas condicionais, mostre só o nome da seção, sem total (GOV.UK Question pages).
- **Voltar:** link "Voltar" no topo de 100% das etapas, e o "voltar" do navegador devolve a etapa com os dados (GOV.UK
  Question pages, [LIDO 2026-10-28]).
- **Revisar antes de enviar:** fluxo com ≥ 3 etapas termina num resumo com "Alterar"; "Alterar" volta ao resumo
  (GOV.UK Check answers, [LIDO 2026-10-28]).
- **Um primário por etapa** que salva tudo; sem "Salvar" intermediário, exceto cupom (doc 18 V05, Baymard).
- **Tarefa longa em várias sessões** → lista de tarefas com status e "volto depois" (GOV.UK Complete multiple tasks).
- **Rótulo do avanço diz o próximo passo** ("Continuar para a revisão"; o final diz o ato: "Enviar pedido") — doc 24
  Y04; Carbon: verbo + substantivo.
- **Ação única não se repete** ao voltar ou recarregar: POST → 303 → página de confirmação (GOV.UK; padrão PRG).
- **Fim claro:** confirmação com o que acontece agora, prazo e onde acompanhar (doc 18 V25).

## Como vira interface
- Cada etapa: `<form method="post">` com `<fieldset><legend>2 de 5 · Seus dados</legend>` (tópico 35 passo 3);
  servidor guarda o rascunho; resposta 303 para a etapa seguinte.
- Link "Voltar" (`<a href>` para a etapa anterior, não `history.back()`).
- Resumo: lista de descrição (`<dl>`) com "Alterar<span class=sr-only> nome</span>" por linha; botão "Enviar pedido".
- Confirmação: título com o resultado, número, o que acontece agora, link para o status.
- Processo em andamento numa conta: `<ol>` de etapas com o valor atual e a próxima ação (tópico 35 passo 4b).

## Tokens e componentes
- Componentes: `IndicadorDeEtapas` (só ≥ 3 etapas fixas), `LinkVoltar`, `ResumoComAlterar`, `ListaDeTarefas`,
  `PaginaDeConfirmacao`, `RastreadorDeStatus`.
- Peças do repositório e para quê: [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passos 3, 4b e 5
  (etapa na `legend`, processo como lista, envio único sem desabilitar o botão);
  [tópico 23](../../topicos/23-formularios-e-upload.md) (envio POST com status);
  [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 1 e 7 (ação principal sem JS; etapa como pergunta);
  `04_recursos/starter_kit/nextjs` (Server Actions com formulário que envia sem JS);
  [govuk-frontend](https://github.com/alphagov/govuk-frontend) (resumo, lista de tarefas, link Voltar) e
  [conform](https://github.com/edmundhung/conform) (formulário em etapas com validação no servidor) — no
  `05_terceiros/repos_ref/MANIFESTO.md`; não clonados nesta máquina.

## Piso técnico
- Fluxo inteiro funciona sem JS (POST + 303); rascunho no servidor, nunca dado pessoal na URL.
- Título da página muda a cada etapa ("Seus dados — Etapa 2 de 5 — Serviço"), para leitor de tela e histórico.
- Indicador de etapas não depende só de cor: texto "Concluído"/"Atual"; `aria-current="step"`.
- Tempo limite de sessão avisado e extensível (WCAG 2.2.1); dados não se perdem ao expirar (WCAG 2.2.5, AAA).

## Evidência de mercado
- [LIDO 2026-10-28: GOV.UK, Question pages e Check answers] **GOV.UK**: link Voltar obrigatório, "voltar" que não
  repete pagamento, resumo com Alterar que volta ao resumo; o time do Carer's Allowance tirou um indicador de 12
  etapas sem efeito na conclusão.
- [LIDO 2026-10-28: Carbon, Progress indicator] **IBM Carbon**: indicador só para 3+ etapas lineares; rótulos verbo +
  substantivo ("Configure IdP"); 7 estados, inclusive erro que diz como corrigir.
- [LIDO 2026-10-28: GOV.UK, Complete multiple tasks] **GOV.UK**: lista de tarefas para transação longa; "Sim, concluí
  esta seção / Não, volto depois".
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y04] **Baymard** (checkout): botão que diz para onde vai e frase "seu cartão ainda
  não será cobrado".

## Como medir
1. **Funil por etapa** (PostHog; `@posthog/mcp`): conclusão e abandono por etapa, antes × depois. A etapa de maior
   abandono é a próxima a revisar.
2. **Teste do voltar:** em cada etapa, "voltar" do navegador e link Voltar; dados preservados? Limiar: 100%.
3. **Teste do recarregar** depois de enviar: nada se repete (sem segundo pedido). Limiar: 0 duplicados.
4. **Inventário do indicador:** existe só onde há ≥ 3 etapas fixas (Carbon).
5. **SEQ** depois da tarefa inteira com 5 pessoas (doc 31 R07).

## Treino
1. Mapeie um checkout público em etapas; marque onde falta Voltar, resumo e confirmação clara; entregue o fluxo
   corrigido.
2. Construa um fluxo de 3 etapas sem JS (POST + 303 + resumo com Alterar) e prove com JS desligado.
3. Troque um "Salvar" intermediário por salvamento no primário da etapa; teste com 3 pessoas se alguém se perde.

## Tensões e erros comuns
- **Uma pergunta por página × velocidade:** em uso diário, agrupar pode ser melhor (GOV.UK pede pesquisa).
- Indicador com total que muda no meio (etapas condicionais) quebra a confiança.
- `disabled` no botão de enviar para evitar duplo envio tira o `name=value` do envio; use bloqueio por estado
  (tópico 35 passo 5).
- Voltar que leva ao início do fluxo ou limpa o formulário.

## Onde aplicar
- **Landing:** lead em 1 etapa; confirmação diz o que acontece depois.
- **Loja:** checkout com etapas, resumo editável e confirmação com número e prazo.
- **SaaS/painel:** configuração inicial como lista de tarefas; importação com progresso e status.
- **App:** fluxo de cadastro curto; voltar do sistema preserva o que foi digitado.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [23](../../topicos/23-formularios-e-upload.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [govuk-frontend](https://github.com/alphagov/govuk-frontend) · [conform](https://github.com/edmundhung/conform)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [formularios-e-seguranca.md](../../../04_recursos/links/formularios-e-seguranca.md) · [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md)
- **MCPs:** [@posthog/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Formulários](28-formularios.md) · [Estados e retorno](29-estados-e-retorno.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Primeiro uso](31-primeiro-uso.md) · [Atrito: pedir pouco](59-atrito.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md)
- **Quem aponta para cá:** [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Formulários](28-formularios.md) · [Estados e retorno](29-estados-e-retorno.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Primeiro uso](31-primeiro-uso.md) · [Atrito: pedir pouco](59-atrito.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md)
<!-- ligacoes:fim -->
