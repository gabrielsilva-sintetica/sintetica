---
id: erro-e-recuperacao
titulo: "Erro e recuperação (prevenir, mostrar, corrigir, desfazer)"
familia: ux
grupo: retorno
pergunta: "quando algo dá errado, a pessoa percebe, entende o que fazer e volta ao caminho sem perder o que fez?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, T. Neusesser e E. Sunwall, Error-Message Guidelines (2023-05-14), nngroup.com/articles/error-message-guidelines — 2026-10-28"
  - "GOV.UK Design System, Error summary (topo do main, foco, links aos campos, título com 'Error:'), design-system.service.gov.uk/components/error-summary — 2026-10-28"
  - "NN/g, J. Nielsen, Confirmation Dialogs Can Prevent User Errors (If Not Overused) (2018-02-18, revisto 2026-08-07) — 2026-10-28"
  - "GitHub Primer, Degraded experiences (falha parcial; ≤ 5 avisos de indisponibilidade por página), primer.style/product/ui-patterns/degraded-experiences — 2026-10-28"
  - "Baymard, E. Scott, Improve Validation Errors with Adaptive Messages (2023-12-14; 98% genéricas; 4–7 mensagens por campo complexo) — 2026-10-28"
  - "doc 18 V01–V03, V06, V11, V28 (mensagens, visibilidade, momento, botão desabilitado, erro acima do campo) — 2026-10-23"
  - "doc 21 W11 (cegueira à mudança) — 2026-10-23"
  - "doc 24 Y08 (rubrica de erro, NN/g) e Y09 (mensagens adaptativas, Baymard) — 2026-10-23"
  - "tópico 35 passo 3b (erro do servidor: resumo no topo com links, valores repostos) e tópico 23 — 2026-10-23"
medidas:
  - "100% dos erros de formulário com mensagem junto do campo e resumo no topo com link para o campo | teste manual + axe | GOV.UK Error summary"
  - "0 dados digitados perdidos depois de um erro (exceto senha) | teste com envio inválido, com e sem JS | NN/g 2023"
  - "rubrica de erro (visibilidade, comunicação, eficiência) ≥ 10 de 12 itens por mensagem | rubrica da NN/g | doc 24 Y08"
  - "campos complexos (e-mail, telefone, senha, documento) com 4–7 mensagens específicas | inventário | Baymard 2023-12-14"
topicos: [35, 23, 16]
docs: [18, 21, 24, 26]
repos: [govuk-frontend, conform, primer-react]
vm: []
ferramentas: [auditoria-botoes-campos.py]
toolkits: []
starter_kit: [nextjs, vanilla]
links: [formularios-e-seguranca.md, acessibilidade.md]
mcp: []
conceitos: [formularios, estados-e-retorno, acoes-e-affordance, fluxo-e-tarefa, mensagens-de-erro-e-sistema]
tensoes: []
---

# 30 — Erro e recuperação

## Em uma frase
Erro é inevitável: previna o provável, mostre o que aconteceu perto de onde a pessoa olha, diga como sair, guarde o que
ela fez e, quando der, deixe desfazer em vez de pedir confirmação.

## Quando importa e quando não usar
- Importa em formulário enviado com erro, falha de rede ou de servidor, pagamento recusado, ação destrutiva, parte da
  página que não carregou, 404, sessão expirada.
- Sinais: "ocorreu um erro"; formulário que volta vazio; erro só em vermelho; erro no topo que ninguém vê; confirmação em
  toda ação; página inteira quebrada porque um contador falhou.
- **O texto** da mensagem (tom, palavras, exemplos ruim → bom) é do conceito 52 (mensagens de erro e de sistema,
  frente D); aqui é o **fluxo**: onde aparece, o que acontece com os dados, como volta. A validação inline em si é do
  [28](28-formularios.md).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Neusesser e Sunwall 2023-05-14] 12 diretrizes em 3 grupos. **Visibilidade:** perto do que
  causou; indicadores fortes e redundantes, nunca só cor ou animação; peso conforme a gravidade; nunca prematuro.
  **Comunicação:** linguagem legível, códigos só para diagnóstico; descrição precisa; remédio ou próximo passo; tom
  positivo, sem culpar. **Eficiência:** prevenir o provável; preservar o que foi digitado; sugerir a correção
  provável; ensinar como o sistema funciona. Falha total: desculpa com algo útil.
- [LIDO 2026-10-28: GOV.UK, Error summary] Resumo no topo do `main` (abaixo de Voltar, acima do `h1`), recebe foco;
  cada item é link para o campo (para grupo, o 1º campo com erro); texto igual ao da mensagem do campo; "Error: " no
  início do `<title>`; resumo sempre, mesmo com 1 erro.
- [LIDO 2026-10-28: NN/g, Nielsen 2018] Confirmação só para consequência séria, sobretudo irreversível; desfazer sempre
  que possível, como complemento; botões que dizem o resultado; confirmação demais vira clique automático.
- [LIDO 2026-10-28: Primer, Degraded experiences] Se a experiência principal funciona, renderize a página sem a parte
  secundária que falhou; nunca esconda a navegação global; esconda contadores e indicadores sem dado; não tire os
  controles do fluxo principal; para conteúdo criado pela pessoa, diga "indisponível", nunca um vazio (sugere perda);
  no máximo 5 avisos de indisponibilidade por página; nunca falhar em silêncio.
- [LIDO 2026-10-28: Baymard, Scott 2023-12-14] 98% dos sites usam mensagem genérica; escreva pelo menos 4–7 mensagens
  para os campos complexos (cartão, senha, telefone, e-mail); no login e na recuperação de senha, mensagem genérica se
  não houver limite de tentativas.
- [LIDO 2026-10-23: doc 18 V02] NN/g: mensagem junto do campo; ícone + texto + destaque; aviso informativo não usa o
  vermelho de erro.
- [LIDO 2026-10-23: doc 18 V28] Friedman: erro acima do campo no celular (abaixo, teclado e autofill cobrem); dados que
  não se perdem ao recarregar; desfazer e voltar que funcionam.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 21 W11] NN/g: erro no topo depois de recarregar passa despercebido (cegueira à
  mudança); o novo vai onde o olho já está.

## Regras de decisão
- **Erro de formulário:** mensagem junto do campo **e** resumo no topo com link para cada campo, mesmo com 1 erro;
  foco no resumo; "Erro: " no título da página (GOV.UK Error summary, [LIDO 2026-10-28]).
- **Preservar:** 100% dos valores repostos depois do erro, exceto senha (NN/g 2023, [LIDO 2026-10-28]).
- **Mensagens adaptativas:** 4–7 por campo complexo, uma por causa ([LIDO 2026-10-28: Baymard 2023-12-14]); login com
  mensagem genérica se não houver limite de tentativas.
- **Desfazer × confirmar:** ação reversível e frequente → desfazer por ≥ 5 s, sem confirmação
  [INFERÊNCIA 2026-10-28: o tempo é desta base]; irreversível e grave → confirmação com botões que nomeiam o resultado
  (NN/g Nielsen 2018).
- **Falha parcial:** a página renderiza sem a parte secundária; ≤ 5 avisos de indisponibilidade por página; conteúdo
  da pessoa diz "indisponível", não "vazio" (Primer Degraded experiences, [LIDO 2026-10-28]).
- **Peso pela gravidade:** aviso informativo ≠ erro; nunca só cor (NN/g 2023; doc 18 V02).
- **Ação única falhou** (pagamento): diga o que aconteceu com o dinheiro e se pode tentar de novo; nunca repita a
  cobrança ao voltar (GOV.UK Question pages, em [26](26-fluxo-e-tarefa.md)).
- **404/sem acesso:** diga o que houve e dê 1–2 caminhos (busca, início, quem libera acesso) — tópico 35 passo 4b.

## Como vira interface
- Servidor devolve a página com: `<title>Erro: …</title>`, resumo `<div role="alert" tabindex="-1">` com `<ul>` de links
  `#id-do-campo`, mensagem em cada campo (`aria-describedby`, `aria-invalid="true"`), valores repostos (tópico 35
  passo 3b).
- Desfazer: depois de excluir, a lista mostra "Projeto excluído. Desfazer" (formulário POST que restaura).
- Confirmação: `<dialog>` com título-pergunta, consequência e "Excluir projeto" / "Manter projeto".
- Falha parcial: bloco "Não foi possível carregar as métricas agora. Tentar de novo" no lugar do bloco, não na página.

## Tokens e componentes
- Componentes: `ResumoDeErros`, `MensagemDeErroDoCampo`, `DialogoDeConfirmacao`, `BarraDesfazer`,
  `AvisoDeIndisponibilidade`, página `404`.
- Tokens semânticos: `erro`, `aviso`, `info`, `sucesso` — cada um com cor + ícone + texto (Carbon; tópico 35 passo 4b).
- Peças do repositório e para quê: [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passos 3b–3c
  (erro do servidor, `:user-invalid`); [tópico 23](../../topicos/23-formularios-e-upload.md) (status com `aria-live`);
  [tópico 16](../../topicos/16-acessibilidade-base.md) (foco e anúncio); `04_recursos/ferramentas/auditoria-botoes-campos.py` (campos sem `autocomplete`, que pioram a correção; adapte as regex);
  `04_recursos/starter_kit/nextjs` (`error.tsx`, `not-found.tsx`) e `04_recursos/starter_kit/vanilla`;
  [govuk-frontend](https://github.com/alphagov/govuk-frontend) (resumo de erros),
  [conform](https://github.com/edmundhung/conform) (erros por campo vindos do servidor) e
  [primer-react](https://github.com/primer/react) (Banner e Blankslate de falha) — no `05_terceiros/repos_ref/MANIFESTO.md`; não
  clonados nesta máquina.

## Piso técnico
- Erro vindo do servidor funciona sem JS (o foco no resumo pede JS; sem ele, o resumo é o 1º conteúdo após o título).
- WCAG 3.3.1 (erro identificado em texto), 3.3.3 (sugestão), 3.3.4 (prevenção em dado legal/financeiro: revisar,
  corrigir ou confirmar), 4.1.3 (mensagem de status).
- Nunca só cor (1.4.1); contraste do texto de erro ≥ 4,5:1 (1.4.3).
- Detalhe técnico só em log; ao usuário, causa e saída (motivos de fraude nunca expostos — conceito 52, frente D).

## Evidência de mercado
- [LIDO 2026-10-28: GOV.UK, Error summary] **GOV.UK**: resumo no topo com foco, links aos campos, "Error:" no título,
  texto idêntico ao do campo.
- [LIDO 2026-10-28: Primer] **GitHub Primer**: falha parcial sem derrubar a página; ≤ 5 avisos; "indisponível" em vez
  de vazio para conteúdo da pessoa.
- [LIDO 2026-10-28: Baymard 2023-12-14] **Benchmark de e-commerce**: 98% com mensagens genéricas; 4–7 adaptativas por
  campo complexo.
- [LIDO 2026-10-28: NN/g, Nielsen 2018] Exemplo de banco: confirmar pagamento fora do padrão (o dobro do usual, valor
  ilustrativo).

## Como medir
1. Envie cada formulário vazio e com dados errados, com e sem JS: resumo + mensagem por campo + valores repostos?
   Limiar: 100%.
2. Rubrica da NN/g (doc 24 Y08) em cada mensagem: 12 itens; limiar ≥ 10 [INFERÊNCIA 2026-10-28].
3. Inventário de mensagens por campo complexo: ≥ 4.
4. Falha simulada de um serviço secundário: a página principal funciona? Limiar: sim.
5. Leitor de tela: o erro é anunciado ao carregar (foco no resumo ou `role="alert"`).

## Treino
1. Pegue um formulário com "Dados inválidos" no topo e reescreva o fluxo: resumo com links, mensagens por campo, valores
   repostos, sem JS.
2. Troque a confirmação de "arquivar" por desfazer; mantenha confirmação só para "excluir para sempre".
3. Desenhe a falha parcial de um painel com 4 blocos quando 1 serviço cai.

## Tensões e erros comuns
- **Prevenir × atrapalhar:** validador agressivo bloqueia dado certo; sempre uma saída (doc 18 V06).
- **Mensagem específica × segurança:** login com "senha incorreta" ajuda, mas exige limite de tentativas (Baymard).
- Botão de enviar desabilitado em vez de erro (doc 18 V11; [27](27-acoes-e-affordance.md)).
- Erro mostrado como vazio, ou vazio como erro ([29](29-estados-e-retorno.md)).

## Onde aplicar
- **Landing:** erro do lead junto do campo, sem perder o que foi digitado.
- **Loja:** recusa de pagamento com saída (outro cartão, Pix); carrinho preservado.
- **SaaS/painel:** desfazer em arquivar/mover; falha parcial por bloco; confirmação só no irreversível.
- **App:** sem rede → fila e reenvio; aviso persistente, não toast.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [23](../../topicos/23-formularios-e-upload.md) · [16](../../topicos/16-acessibilidade-base.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [govuk-frontend](https://github.com/alphagov/govuk-frontend) · [conform](https://github.com/edmundhung/conform) · [primer-react](https://github.com/primer/react)
- **Ferramentas:** [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs) · [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [formularios-e-seguranca.md](../../../04_recursos/links/formularios-e-seguranca.md) · [acessibilidade.md](../../../04_recursos/links/acessibilidade.md)
- **Vizinhos:** [Formulários](28-formularios.md) · [Estados e retorno](29-estados-e-retorno.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Mensagens de erro e de sistema](52-mensagens-de-erro-e-sistema.md)
- **Quem aponta para cá:** [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Formulários](28-formularios.md) · [Estados e retorno](29-estados-e-retorno.md) · [Mensagens de erro e de sistema](52-mensagens-de-erro-e-sistema.md)
<!-- ligacoes:fim -->
