---
id: microcopy-de-acao
titulo: "Microcopy de ação e rótulo"
familia: copy
grupo: interface
pergunta: "o rótulo diz o que vai acontecer depois do clique, com as palavras que a pessoa usa?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 24 Y01 (enchimento, repetição, porquê primeiro, lista de palavras) e Y04 (botão do checkout) — 2026-10-23"
  - "doc 31 R01 (perguntas para decidir o rótulo; escrita no design atômico) — 2026-10-24"
  - "doc 26 C01 (rótulo 'visitante'), C03 (dizer para que serve o dado), C19 (palavras que as pessoas procuram) — 2026-10-23"
  - "tópico 35 passo 1 (rótulo diz o resultado) e tópico 36 passo 2 (botão diz o que vai acontecer) — 2026-10-24"
  - "03_conhecimento/copy/FONTES.md: T4D passos 3 e 4 (economia de palavras, uma ação por peça) — 2026-10-27"
  - "GOV.UK Design System: Button (design-system.service.gov.uk/components/button) — 2026-10-28"
  - "Vercel Web Interface Guidelines, README (github.com/vercel-labs/web-interface-guidelines) — 2026-10-28"
medidas:
  - "nenhum primário com rótulo genérico ('OK', 'Enviar', 'Continuar', 'Clique aqui', 'Saiba mais') | 03_conhecimento/copy/ferramentas/revisar-copy.mjs ou grep no código | seção Como medir"
  - "um primário por tela | auditoria-botoes-campos.py | tópico 35"
  - "mesmo termo para a mesma ação em todo o produto (lista de palavras) | grep pelos termos evitados | seção Como medir"
topicos: [35, 36, 23]
docs: [24, 26, 31]
repos: [web-interface-guidelines]
vm: []
ferramentas: [auditoria-botoes-campos.py]
toolkits: []
starter_kit: [nextjs]
links: [formularios-e-seguranca.md]
mcp: [a11y-mcp]
conceitos: [especificidade, mensagens-de-erro-e-sistema, chamada-para-acao, atrito, acoes-e-affordance, formularios, voz-e-tom]
tensoes: []
---

# 51 — Microcopy de ação e rótulo

## Em uma frase
Botões, links, rótulos e dicas são o texto mais lido de uma interface: dizem o resultado da ação (não o mecanismo),
usam sempre a mesma palavra para a mesma coisa e explicam o porquê antes do pedido.

## Quando importa e quando não usar
- Importa em todo botão, link de ação, rótulo de campo, dica, estado vazio, confirmação, item de menu e passo de fluxo.
- Sinais: "Continuar" num passo que cobra; dois nomes para a mesma ação ("Salvar" e "Gravar"); botão desabilitado
  sem dizer o que falta; campo pessoal sem motivo; a pessoa hesita antes de clicar.
- Não é sobre o botão de venda da landing e sua posição (conceito [56](56-chamada-para-acao.md)) nem sobre a mensagem
  de erro (conceito [52](52-mensagens-de-erro-e-sistema.md)); aqui é o texto de cada controle.

## O que a evidência diz
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 24 Y01] Quatro mudanças: tirar enchimento ("simplesmente", "rapidamente", exclamação,
  "Ops", "Desculpe"), evitar repetição entre título e corpo, começar pelo porquê, manter uma **lista de palavras**
  (termo usado, termos evitados, definição) — rótulos de botão entram nela.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y04] "Continuar" depois do cartão faz temer cobrança sem revisão; "Continuar para a
  revisão" × "Finalizar pedido" + "Seu cartão ainda não será cobrado".
- [LIDO 2026-10-24: doc 31 R01, legenda automática] O rótulo se decide com perguntas: o que vem antes e depois, qual a ação inversa, se
  o componente é o certo, se trunca ao traduzir, se cabe no tom. Escrita segue o design atômico: voz → termos e verbos
  → padrões de conteúdo.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C01] As pessoas procuram a palavra "visitante"; "Continuar com seu e-mail" obriga a pensar.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C03] Dado pessoal sem motivo quebra confiança: frase curta ao lado ("Para validar o
  pagamento"); 39% dos sites pedem telefone sem explicar.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C19] Rodapé com as palavras que as pessoas procuram ("Devolução", "Frete"), e distinção
  entre ler ("Política de devolução") e agir ("Devolver um item").
- [LIDO 2026-10-23: tópico 35 passo 1] O rótulo diz o resultado ("Registrar venda"), não o mecanismo ("Enviar", "OK").
- [LIDO 2026-10-27: T4D passos 3 e 4] Economia de palavras: cortar "muito", redundâncias e repetição; dizer exatamente o que fazer
  ("responda com a palavra X" gera mais resposta que "responda").
- [LIDO 2026-10-28: GOV.UK Design System, componente Button] Texto do botão em caixa de frase, descrevendo a ação
  (verbos curtos; mais palavras quando a ação precisa, como acrescentar outro endereço); evitar botão desabilitado (contraste
  ruim, confunde) salvo pesquisa; evitar mais de um botão padrão por página.
- [LIDO 2026-10-28: Vercel Web Interface Guidelines, README (clone `web-interface-guidelines`)] Rótulo específico em vez
  de vago (o exemplo deles troca um "continuar" genérico por "salvar a chave de API"); voz ativa e segunda pessoa; o mínimo de termos
  diferentes; reticências em opção que abre outra etapa ("Rename…") e em estado de carregamento ("Saving…"); botão em
  carregamento mantém o rótulo; números em algarismo ("8 deployments"); placeholder com exemplo de formato.

## Regras de decisão
Cada regra traz a evidência de marca e um exemplo próprio "ruim → bom" (genérico; brasileiro ao lado quando ajuda).
- **Botão = verbo + objeto do resultado, 1–4 palavras** (GOV.UK Button; Vercel WIG; tópico 35 passo 1).
  Ruim → bom: "Enviar" → "Enviar proposta"; "OK" → "Salvar alterações". BR: "Confirmar" → "Emitir boleto".
- **Passo que mexe com dinheiro ou dado → o rótulo diz se é revisão ou definitivo**, com 1 frase de segurança ao lado
  quando ainda não cobra (doc 24 Y04, Baymard).
  Ruim → bom: "Continuar" → "Continuar para a revisão" + "Seu cartão ainda não será cobrado".
- **Botão desabilitado → 0 por padrão:** troque pelo passo que falta ou deixe habilitado e explique no envio
  (GOV.UK Button: evitar desabilitado; doc 25 §5.5: Allbirds).
  Ruim → bom: [Comprar] apagado → "Escolha um tamanho".
- **1 botão principal por tela** (GOV.UK Button: um só botão padrão por página; tópico 35).
- **Mesma ação, mesmo verbo; ≤ 1 termo por conceito** na lista de palavras (doc 24 Y01, Apple; Vercel WIG: poucos termos).
  Ruim → bom: "Salvar" numa tela e "Gravar" noutra → "Salvar" nas duas.
- **Dado pessoal obrigatório → 1 dica com o uso** ao lado do rótulo; sem motivo, "(opcional)" ou sai (doc 26 C03, Baymard).
  Ruim → bom: "Telefone*" → "Telefone — para avisar se a entrega atrasar". BR: "CPF*" → "CPF — exigido na nota fiscal".
- **0 palavras de enchimento em rótulo:** "simplesmente", "fácil", "por favor", exclamação, "Ops" (doc 24 Y01, Apple;
  GOV.UK Error message evita "please" e "oops").
- **Porquê antes do pedido** em dicas, permissões e avisos (doc 24 Y01, Apple).
  Ruim → bom: "Ative as notificações" → "Para avisar quando chegar, ative as notificações".
- **Link diz o destino; 0 "clique aqui" ou "saiba mais" sozinho** (WCAG 2.4.4; Vercel WIG: links reais para navegar).
  Ruim → bom: "Saiba mais" → "Ver política de devolução".
- **Ação que abre outra etapa termina em "…"; carregando mantém o rótulo e acrescenta o estado** (Vercel WIG).
  Ruim → bom: "Renomear" que abre um campo → "Renomear…"; botão vira "Salvando…" sem mudar de tamanho.
- **Ação destrutiva nomeia o objeto e a consequência** (doc 24 Y01, Apple: título e botão sem repetição; Vercel WIG:
  oferecer desfazer).
  Ruim → bom: "Tem certeza?" [Sim] → "Excluir 3 notas? Não dá para desfazer." [Excluir 3 notas] [Manter].

## Como vira interface
- `<button type="submit">Emitir nota</button>`; segurança ao lado em `<p id="aviso">` ligado por `aria-describedby`.
- Dica entre rótulo e controle: rótulo → dica → erro → controle (tópico 35 passo 3b).
- Lista de palavras e padrões: [`03_conhecimento/copy/06-microcopy-e-interface/microcopy-de-acao-erro-e-sistema.md`](../../copy/06-microcopy-e-interface/microcopy-de-acao-erro-e-sistema.md).

## Tokens e componentes
- O componente `Button` não tem rótulo padrão ("Enviar"); o rótulo é obrigatório na API.
- A lista de palavras mora junto do sistema de design (conceito [46](46-sistema-de-design.md), frente A) e é a fonte
  dos rótulos; tradução usa a mesma chave.
- Peças do repositório: `04_recursos/starter_kit/nextjs/components/ui/ContactForm.tsx` (rótulo visível, erro por campo);
  `04_recursos/ferramentas/auditoria-botoes-campos.py` (telas com mais de um primário, campos sensíveis sem `autocomplete`);
  [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) (regras de texto de interface); [tópico 23](../../topicos/23-formularios-e-upload.md)
  e [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) (formulário e hierarquia de ações).

## Piso técnico
- Nome acessível = texto visível (WCAG 2.5.3); ícone sozinho tem `aria-label` com o mesmo verbo.
- Link com propósito claro pelo texto (WCAG 2.4.4); rótulo sempre visível, nunca só placeholder.
- Rótulo cabe em 375 px sem truncar; prever +30% de comprimento na tradução.

## Evidência de mercado
- [OBSERVADO 2026-10-23: doc 25 §5.5] Allbirds põe "SELECT A SIZE" no lugar do botão desabilitado; Apple põe "Frete grátis" ao
  lado de "Continuar"; Glossier põe o preço no botão; Boticário põe objeto e preço no nome acessível.
- [LIDO 2026-10-28: GOV.UK Design System, Button] Serviços do governo britânico: um botão padrão por página, verbos de
  ação, desabilitado evitado.
- [LIDO 2026-10-28: Vercel Web Interface Guidelines] Regras públicas de texto de interface da Vercel (rótulo específico,
  reticências, números, placeholders).

## Como medir
1. `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs tela.html` ou grep no código por `>(OK|Enviar|Continuar|Clique aqui|Saiba mais)<`.
   Limiar: zero em primários e links de ação.
2. `python -I 04_recursos/ferramentas/auditoria-botoes-campos.py <app>` — limiar: uma tela, um primário.
3. Grep pelos termos da coluna "evitar" da lista de palavras. Limiar: zero.
4. Teste com 5 pessoas: "o que acontece se clicar aqui?" — limiar ≥ 4 de 5 acertam.

## Treino
1. Monte a lista de palavras (termo, evitar, definição) de um app com 10 ações. Entrega: tabela + grep sem ocorrências.
2. Reescreva os rótulos de um checkout público passo a passo, dizendo revisão × definitivo. Entrega: antes × depois.
3. Troque 5 botões desabilitados pelo passo que falta.

## Tensões e erros comuns
- Rótulo "criativo" de marca ("Bora!") contra clareza; o tom é da família marca, mas no botão vence a clareza.
- Rótulo curto demais que vira genérico ("Ok") × longo demais que trunca no celular.
- Mudar o nome da ação entre telas porque cada time escreveu a sua.

## Onde aplicar
- **Landing:** botão com o resultado ("Começar teste de 14 dias").
- **Loja:** "Adicionar à sacola — R$ 89", "Finalizar pedido", "Continuar para a revisão".
- **SaaS/painel:** verbos do domínio, lista de palavras do produto, ação destrutiva com objeto.
- **App:** permissões com porquê antes; rótulos curtos e iguais em todas as telas.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [23](../../topicos/23-formularios-e-upload.md)
- **Docs:** [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Ferramentas:** [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [formularios-e-seguranca.md](../../../04_recursos/links/formularios-e-seguranca.md)
- **MCPs:** [a11y-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Especificidade: número, data, custo](50-especificidade.md) · [Mensagens de erro e de sistema](52-mensagens-de-erro-e-sistema.md) · [Chamada para ação](56-chamada-para-acao.md) · [Atrito: pedir pouco](59-atrito.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Formulários](28-formularios.md) · [Voz e tom](45-voz-e-tom.md)
- **Quem aponta para cá:** [Ações e affordance](27-acoes-e-affordance.md) · [Formulários](28-formularios.md) · [Voz e tom](45-voz-e-tom.md) · [Especificidade: número, data, custo](50-especificidade.md) · [Mensagens de erro e de sistema](52-mensagens-de-erro-e-sistema.md) · [Chamada para ação](56-chamada-para-acao.md) · [Atrito: pedir pouco](59-atrito.md)
<!-- ligacoes:fim -->
