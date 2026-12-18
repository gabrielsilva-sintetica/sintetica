---
id: formularios
titulo: "Formulários (como pedir: campo, rótulo, ordem, validação)"
familia: ux
grupo: entrada
pergunta: "cada campo é fácil de entender, preencher, corrigir e enviar — no celular, no teclado e sem JS?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, K. Whitenton, Website Forms Usability: Top 10 Recommendations (2016-05-01), nngroup.com/articles/web-form-design — 2026-10-28"
  - "GOV.UK Design System, Text input (larguras fixas 2–20 caracteres; rótulo acima; dica de 1 frase; sem placeholder; autocomplete WCAG 1.3.5; inputmode), design-system.service.gov.uk/components/text-input — 2026-10-28"
  - "Baymard, E. Scott, Usability Testing of Inline Form Validation (2024-01-09; 31% no texto, 32% no resumo do vídeo), baymard.com/blog/inline-form-validation — 2026-10-28"
  - "web.dev, S. Dutton, Sign-up form best practices (atualizado 2020-12-09), web.dev/articles/sign-up-form-best-practices — 2026-10-28"
  - "medição da frente A: 04_recursos/ferramentas/medir-espacos-de-formulario.mjs em GOV.UK, Carbon e Atlassian (conceito 11) — 2026-10-27"
  - "doc 18 V02–V10 (erro visível, validação inline, coluna única, Aplicar, cadastro, validação nativa, controles, checkbox) — 2026-10-23"
  - "doc 24 Y14 (passkeys e autocomplete) e Y15 (CEP → cidade e UF, Baymard) — 2026-10-23"
  - "tópico 23 (formulário acessível e anti-spam) e tópico 35 passos 3–3c (atributos, ordem rótulo→dica→erro→controle, :user-invalid) — 2026-10-23"
medidas:
  - "100% dos campos com <label> visível; 0 placeholder no lugar de rótulo ou dica | axe + leitura | GOV.UK Text input"
  - "100% dos campos de dado pessoal com autocomplete correto | auditoria-botoes-campos.py | WCAG 1.3.5, GOV.UK"
  - "validação ao sair do campo (blur) e erro some na tecla que corrige | teste manual | Baymard 2024-01-09"
  - "uma coluna, exceto campos ligados (cidade/UF, validade/CVV) | inventário | NN/g Whitenton, doc 18 V04"
  - "espaço entre grupos ≥ 2× o espaço rótulo→campo | medir-espacos-de-formulario.mjs | conceito 11"
topicos: [23, 35, 36]
docs: [18, 24, 26, 20, 23]
repos: [conform, tanstack-form, govuk-frontend, simplewebauthn, novel, tiptap, react-day-picker, uppy]
vm: []
ferramentas: [auditoria-botoes-campos.py, medir-espacos-de-formulario.mjs, exemplo-qa-comum.mjs, exemplo-verificar-envio-unico.mjs, exemplo-verificar-listas-e-formularios.mjs, exemplo-verificar-validacao-e-movimento.mjs]
toolkits: []
starter_kit: [nextjs, vanilla]
links: [formularios-e-seguranca.md, acessibilidade.md]
mcp: []
conceitos: [fluxo-e-tarefa, acoes-e-affordance, erro-e-recuperacao, toque-e-modos-de-entrada, carga-cognitiva-e-decisao, gestalt, atrito, microcopy-de-acao]
tensoes: []
---

# 28 — Formulários

## Em uma frase
Formulário bom pergunta com rótulo visível, no controle certo, na ordem esperada, valida na hora certa, preserva o que
foi digitado e envia mesmo sem JavaScript.

## Quando importa e quando não usar
- Importa em contato, cadastro, login, checkout, configuração, filtro, qualquer `<form>`.
- Sinais: placeholder como rótulo; erro vermelho enquanto se digita; duas colunas que embaralham a ordem; "confirme seu
  e-mail"; data de nascimento em calendário; botão "Aplicar" dentro da etapa; teclado errado no celular.
- **Quanto** se pede (cortar campos, conta depois) é do conceito 59 (atrito, frente D); o **texto** da mensagem de erro é
  do 52 (frente D); aqui é o **como**. O agrupamento visual é do [11 Gestalt](11-gestalt.md).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Whitenton 2016-05-01] 10 recomendações: formulário curto; rótulo perto do campo e grupos com
  título; uma coluna (exceto campos curtos ligados, como cidade/estado/CEP); ordem lógica e valores comuns primeiro;
  sem placeholder; controle pelo dado (rádio em vez de lista para 2–3 opções; largura do campo pelo tamanho esperado);
  marcar obrigatório e opcional (opcionais limitados a 1–2); explicar requisitos antes (regra de senha, formato); sem
  botão Limpar; erro específico, visível, sem depender de cor, preservando o que foi digitado. Cita Seckler et al.
  (CHI 2014): 78% de envio na 1ª tentativa em formulários que seguiam as diretrizes × 42% nos que não seguiam.
- [LIDO 2026-10-28: GOV.UK, Text input] Rótulo acima, curto, sem dois-pontos; dica em uma frase curta, sem link; nunca
  placeholder no lugar de rótulo, dica ou exemplo (some ao digitar e falha contraste); larguras fixas de 20, 10, 5, 4, 3
  e 2 caracteres para dado de tamanho conhecido; `autocomplete` obrigatório onde há propósito (WCAG 1.3.5, AA);
  `inputmode="numeric"`/`"decimal"`; evitar `type="number"`; `spellcheck=false` em nome, e-mail e número de referência.
- [LIDO 2026-10-28: Baymard, Scott 2024-01-09] 31% dos sites não têm validação inline (o resumo do vídeo diz 32%);
  validar ao sair do campo; campos de tamanho fixo (CEP, telefone, cartão) também ao atingir o tamanho; o erro some a
  cada tecla, no instante em que o valor fica válido.
- [LIDO 2026-10-28: web.dev, Dutton] `autocomplete` (`email`, `tel`, `new-password`, `username`); não duplicar campo de
  contato — confirme por código; `type` certo dá o teclado e validação básica; permitir colar senha; dizer por que a
  senha foi recusada; `name`/`id` diferentes em cadastro e login.
- [MEDIDO 2026-10-27: medir-espacos-de-formulario.mjs, conceito 11] Rótulo→campo × campo→próximo rótulo: GOV.UK 5 → 20–30
  px; Carbon 8 → ≥ 36 px; Atlassian 6 → 13 px (≈ 2,2×, 2,17).
- [LIDO 2026-10-23: doc 18 V04] Baymard: várias colunas fazem errar a ordem e pular obrigatórios.
- [LIDO 2026-10-23: doc 18 V06] Friedman: nunca validar ao focar; campo inválido em edição valida durante a digitação;
  validador agressivo trava quem tem dado certo — sempre uma saída.
- [LIDO 2026-10-23: doc 18 V08] Validação nativa (`required`, `type`, `pattern`) bloqueia envio inválido sem JS;
  `setCustomValidity` troca o texto.
- [LIDO 2026-10-23: doc 18 V09] NN/g: lista com mais de ~15 opções → combobox com digitação; data distante em campo de
  texto com formato, não calendário.
- [LIDO 2026-10-23: doc 18 V10] NN/g: rótulo inteiro clicável; checkbox na vertical; consentimento desmarcado.
- [LIDO 2026-10-23: doc 18 V28] Friedman: erro **acima** do campo (abaixo, o teclado e o autofill cobrem).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y15] Baymard: CEP → cidade e UF abaixo do CEP, logo após o último dígito, com
  manual como saída; 28% dos sites móveis não fazem.

## Regras de decisão
- **Rótulo visível acima do campo em 100% dos campos; 0 placeholder como rótulo ou dica** (GOV.UK Text input,
  [LIDO 2026-10-28]; NN/g Whitenton).
- **Uma coluna**; só campos curtos ligados dividem a linha (NN/g Whitenton, [LIDO 2026-10-28]; doc 18 V04).
- **Controle pelo dado:** 2–3 opções → rádio (NN/g Whitenton); > 15 opções → combobox com digitação (doc 18 V09,
  NN/g); data distante → texto com formato.
- **Largura pelo tamanho esperado:** larguras fixas de 2–20 caracteres para dado conhecido (GOV.UK Text input).
- **Opcionais ≤ 2** e escritos "(opcional)" (NN/g Whitenton, [LIDO 2026-10-28]); obrigatório com `*` explicado no topo
  (tópico 35 passo 3b).
- **Validação:** ao sair do campo; tamanho fixo ao completar; nunca ao focar; erro some na tecla que corrige
  ([LIDO 2026-10-28: Baymard 2024-01-09]; doc 18 V06).
- **Ordem rótulo → dica → erro → controle** (erro acima do campo) — tópico 35 passo 3b (GOV.UK); doc 18 V28.
- **Dado pessoal com `autocomplete`** em 100% dos campos aplicáveis (WCAG 1.3.5; GOV.UK); nunca em cadastro de outra
  pessoa (`autocomplete="off"` no form).
- **Nada duplicado:** 0 campos "confirme" (web.dev, Dutton); senha com mostrar/ocultar e colar permitido.
- **Um primário por etapa**, sem Limpar nem Aplicar intermediário (NN/g Whitenton; doc 18 V05).
- **Espaço entre grupos ≥ 2× o de dentro** (conceito 11, medição de 3 design systems [MEDIDO 2026-10-27]).

## Como vira interface
- Campo: `<label for>` + dica (`aria-describedby`) + erro + `<input type autocomplete inputmode spellcheck>` (tabela do
  tópico 35 passo 3).
- Grupos: `<fieldset><legend>`; escolha única com 2–4 opções explicadas → cartões de rádio (tópico 36 passo 7).
- Validação: atributos nativos + `:user-invalid` no CSS (sem JS, Baseline amplo desde 2026-05); servidor valida
  sempre e devolve erro por campo com valores repostos (tópico 35 passo 3c).
- Envio: `<form method="post">` → 303; envio único sem `disabled` (tópico 35 passo 5).
- Login: `autocomplete="username webauthn"` para passkey (doc 24 Y14).

## Tokens e componentes
- Componentes: `Campo` (rótulo, dica, erro, controle, opcional), `GrupoDeCampos` (`fieldset`), `CartaoDeEscolha`,
  `CampoDeData`, `CampoCEP` (detecção com saída manual).
- Tokens: espaço rótulo→campo (pequeno) e entre grupos (≥ 2×); larguras em `ch`.
- Peças do repositório e para quê: [tópico 23](../../topicos/23-formularios-e-upload.md) (formulário acessível,
  honeypot, upload); [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passos 3–3c e 5 (atributos,
  ordem, `:user-invalid`, envio único); [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 6–7;
  `04_recursos/ferramentas/auditoria-botoes-campos.py` (campos sem `autocomplete`/`inputmode`; escrito para um projeto, adapte as regex) e
  `04_recursos/ferramentas/medir-espacos-de-formulario.mjs` (razão entre/dentro); `04_recursos/starter_kit/nextjs` (`ContactForm`) e
  `04_recursos/starter_kit/vanilla`; [conform](https://github.com/edmundhung/conform), [tanstack-form](https://github.com/TanStack/form),
  [govuk-frontend](https://github.com/alphagov/govuk-frontend) e [simplewebauthn](https://github.com/MasterKale/SimpleWebAuthn)
  (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonados nesta máquina) — validação no servidor com melhoria progressiva,
  componentes de campo de referência e passkeys.

## Piso técnico
- Envia e valida sem JS; servidor é a fonte da verdade.
- Rótulo programático (WCAG 1.3.1, 3.3.2); erro em texto (3.3.1) e sugestão (3.3.3); `autocomplete` (1.3.5).
- Alvo de toque do controle e do rótulo ≥ 24×24 px (2.5.8); rótulo clicável.
- Nunca dado pessoal na URL (GET); senha nunca reposta.

## Evidência de mercado
- [LIDO 2026-10-28: GOV.UK, Text input] **GOV.UK**: larguras fixas, rótulo acima, dica curta, nenhum placeholder,
  `autocomplete` obrigatório em produção, evitar `type="number"`.
- [MEDIDO 2026-10-27: conceito 11] **GOV.UK, IBM Carbon, Atlassian**: razão entre grupos / dentro de 2,17× a 6×.
- [LIDO 2026-10-28: Baymard 2024-01-09] **Benchmark de e-commerce**: 31% sem validação inline; regra do blur.
- [LIDO 2026-10-28: web.dev] **Google Chrome**: cadastro sem campos duplicados, `autocomplete` certo, colar senha.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y14] **pixiv** (99% de sucesso de login com passkey) e **adidas** (+8% de passkeys
  criadas automaticamente) — dados dos fornecedores.

## Como medir
1. axe: campo sem rótulo, placeholder como rótulo (leitura) — limiar 0.
2. `auditoria-botoes-campos.py`: campos pessoais sem `autocomplete`/`inputmode` — limiar 0.
3. `medir-espacos-de-formulario.mjs <url> 375` e `1280`: razão entre/dentro ≥ 2.
4. Teste de validação: digitar errado, sair, corrigir — o erro aparece no blur e some na tecla certa?
5. Teste sem JS: desligue o JS; o formulário envia e o erro volta do servidor com valores repostos?
6. Funil por campo (abandono e tempo) — conceito 59/61 da frente D.

## Treino
1. Reescreva um formulário com placeholder-rótulo em duas colunas para o padrão (rótulo acima, uma coluna, larguras
   fixas, opcional escrito); entregue antes × depois e a medição de espaços.
2. Implemente validação com `:user-invalid` + servidor, sem JS; prove o comportamento com JS desligado.
3. Escreva 4–7 mensagens adaptativas para o campo de e-mail (ver [30](30-erro-e-recuperacao.md)).

## Tensões e erros comuns
- **Validar cedo × validar no envio:** Friedman testou só no envio + validação positiva e achou mais calmo; teste os dois
  (doc 18 V06).
- **Erro acima × abaixo:** GOV.UK e Friedman (acima) × muitos design systems (abaixo); no celular, acima.
- Máscara que bloqueia digitação; regex só com letras latinas em nome (doc 18 V07).
- `autocomplete` com dado de quem digita em cadastro de terceiro (tópico 35).

## Onde aplicar
- **Landing:** lead curto, rótulos visíveis, envio sem JS, honeypot.
- **Loja:** checkout com CEP → cidade/UF, cartão validado ao completar.
- **SaaS/painel:** formulários longos em grupos com `fieldset`, erro do servidor por campo.
- **App:** teclado certo por campo; passkey no login.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [23](../../topicos/23-formularios-e-upload.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [20](../../../02_estudos/03_sites-e-marcas/20_mais_sites_e_repos_estudados.md) · [23](../../../02_estudos/04_repositorios/23_mais_repos_e_links_estudados_r4.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [conform](https://github.com/edmundhung/conform) · [tanstack-form](https://github.com/TanStack/form) · [govuk-frontend](https://github.com/alphagov/govuk-frontend) · [simplewebauthn](https://github.com/MasterKale/SimpleWebAuthn) · [novel](https://github.com/steven-tey/novel) · [tiptap](https://github.com/ueberdosis/tiptap) · [react-day-picker](https://github.com/gpbl/react-day-picker) · [uppy](https://github.com/transloadit/uppy)
- **Ferramentas:** [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py) · [medir-espacos-de-formulario.mjs](../../../04_recursos/ferramentas/medir-espacos-de-formulario.mjs) · [exemplo-qa-comum.mjs](../../../04_recursos/ferramentas/exemplo-qa-comum.mjs) · [exemplo-verificar-envio-unico.mjs](../../../04_recursos/ferramentas/exemplo-verificar-envio-unico.mjs) · [exemplo-verificar-listas-e-formularios.mjs](../../../04_recursos/ferramentas/exemplo-verificar-listas-e-formularios.mjs) · [exemplo-verificar-validacao-e-movimento.mjs](../../../04_recursos/ferramentas/exemplo-verificar-validacao-e-movimento.mjs)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs) · [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [formularios-e-seguranca.md](../../../04_recursos/links/formularios-e-seguranca.md) · [acessibilidade.md](../../../04_recursos/links/acessibilidade.md)
- **Vizinhos:** [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Gestalt](11-gestalt.md) · [Atrito: pedir pouco](59-atrito.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md)
- **Quem aponta para cá:** [Gestalt](11-gestalt.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Atrito: pedir pouco](59-atrito.md)
<!-- ligacoes:fim -->
