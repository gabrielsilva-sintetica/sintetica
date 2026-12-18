---
id: mensagens-de-erro-e-sistema
titulo: "Mensagens de erro e de sistema"
familia: copy
grupo: interface
pergunta: "a mensagem diz o que aconteceu, por quê e como resolver, sem culpar e sem perder o que foi digitado?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 24 Y08 (rubrica de erro: visibilidade, comunicação, eficiência), Y09 (mensagens adaptativas), Y10 (notificação) — 2026-10-23"
  - "doc 31 R01 (erro como padrão: o que aconteceu, causa, como resolver) — 2026-10-24"
  - "doc 30 M29 (4 dimensões de tom; humor irrita quem chega frustrado) — 2026-10-24"
  - "doc 26 C04 (erro de cartão pego antes do envio) — 2026-10-23"
  - "tópico 35 passos 3b–3c (rótulo → dica → erro → controle; :user-invalid; resumo no topo) — 2026-10-23"
  - "GOV.UK Design System: Error message, Error summary, Validation (design-system.service.gov.uk) — 2026-10-28"
  - "Stripe: códigos de pagamento recusado (docs.stripe.com/declines/codes) — 2026-10-28"
  - "NN/g: Error-Message Guidelines (Neusesser, Sunwall, 2023-05-14), lido na fonte — 2026-10-28"
  - "Baymard: inline form validation (baymard.com/blog/inline-form-validation) — 2026-10-28"
  - "Vercel Web Interface Guidelines, README — 2026-10-28"
  - "Mailchimp Content Style Guide: Voice and tone — 2026-10-28"
medidas:
  - "rubrica de erro ≥ 11 de 13 pontos por mensagem | rubrica NN/g (visibilidade, comunicação, eficiência) em planilha | seção Como medir"
  - "campos complexos com 4 a 7 mensagens por sub-regra | inventário de validações do servidor | doc 24 Y09"
  - "zero palavras de culpa ('inválido', 'incorreto', 'ilegal', 'erro do usuário') | 03_conhecimento/copy/ferramentas/revisar-copy.mjs | 03_conhecimento/copy/06-microcopy-e-interface"
topicos: [35, 23, 16]
docs: [24, 26, 30, 31]
repos: [web-interface-guidelines]
vm: []
ferramentas: []
toolkits: []
starter_kit: [nextjs]
links: [formularios-e-seguranca.md]
mcp: [a11y-mcp]
conceitos: [microcopy-de-acao, atrito, texto-escaneavel, erro-e-recuperacao, voz-e-tom]
tensoes: []
---

# 52 — Mensagens de erro e de sistema

## Em uma frase
Toda mensagem do sistema (erro, aviso, sucesso, notificação, vazio) diz o que aconteceu, por quê e o próximo passo, na
língua de quem lê, sem culpa, perto de onde aconteceu e preservando o trabalho da pessoa.

## Quando importa e quando não usar
- Importa em validação de formulário, falha de pagamento, erro de servidor, página 404, estado vazio, confirmação de
  sucesso, notificação e e-mail transacional.
- Sinais: "Ocorreu um erro"; "E-mail inválido" quando o servidor sabe que falta o "@"; formulário que apaga tudo ao
  errar; pessoa corrige o campo errado; erro aparece antes de a pessoa terminar de digitar.
- O **fluxo** de recuperação (voltar, desfazer, salvar rascunho) é da família UX (conceito de erro e recuperação, a
  ligar no merge); aqui é o **texto**.

## O que a evidência diz
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y08] Rubrica em três eixos. **Visibilidade:** perto da origem, indicadores redundantes,
  peso conforme a gravidade, nunca prematura. **Comunicação:** linguagem humana, descrição precisa, conselho de como
  resolver, sem culpar ("inválido", "ilegal", "incorreto"), sem humor repetitivo. **Eficiência:** prevenir, preservar
  o que foi digitado, oferecer a correção provável, ensinar o sistema.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y09] 98% dos sites usam mensagem genérica embora o back-end saiba a regra que falhou; erros
  simples levaram até 5 min; parte "conserta" o campo errado. Escreva **4 a 7 mensagens** por campo complexo. No login,
  mensagem específica só com limite de tentativas; sem ele, genérica.
- [LIDO 2026-10-24: doc 31 R01, legenda automática] Mensagem de erro é padrão do sistema: o que aconteceu, a causa, como resolver.
- [LIDO 2026-10-24: doc 30 M29] Tom tem 4 eixos; humor irrita quem chega frustrado e cansa em mensagem frequente.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C04] Erro de cartão pego por Luhn antes do envio evita "pagamento recusado", que a pessoa lê
  como bloqueio ou fraude.
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 24 Y01] "Ops", "Desculpe", "Obrigado" e exclamação em alertas soam insinceros.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y10] Notificação: relevante, no momento certo, não repetitiva e informativa por si só.
- [LIDO 2026-10-28: GOV.UK Design System, Error message] Mensagem ao lado do campo **e** no resumo; prefixo oculto
  "Error:" para leitor de tela; não limpar os campos; evitar jargão, "forbidden/illegal", "please", "sorry",
  "valid/invalid", "oops" e frases genéricas de erro ou de campo obrigatório; campo vazio → instrução
  ("Enter your first name"); formato errado → descrição do que é aceito; usar as palavras da pergunta.
- [LIDO 2026-10-28: GOV.UK Design System, Error summary] Resumo no topo do `main`, recebe foco, cada item é link para o
  campo, mesmas palavras da mensagem do campo; título da página começa com "Error:"; aparece até com 1 erro.
- [LIDO 2026-10-28: GOV.UK Design System, Validation] Validar no envio, não ao sair do campo nem enquanto digita;
  reexibir a página com o que a pessoa preencheu.
- [LIDO 2026-10-28: Baymard, inline form validation] Posição oposta: 31% (título e corpo; o resumo em vídeo diz 32%; Baymard, 2024-01-09) dos sites não têm validação em linha; validar
  ao sair do campo (e, em campos de tamanho fixo como CEP, cartão e telefone, ao completar o tamanho); nunca antes de a
  pessoa digitar; tirar o erro a cada tecla assim que ficar certo; marcar positivamente o que está certo.
- [LIDO 2026-10-28: NN/g, Error-Message Guidelines, 2023-05-14] Perto da origem; nunca só cor ou animação; peso
  conforme a gravidade (modal só para grave); sem erro prematuro; linguagem simples, código escondido salvo para
  diagnóstico; específico; oferecer remédio; sem culpa ("invalid", "illegal", "incorrect"); sem humor; prevenir;
  preservar o que foi digitado.
- [LIDO 2026-10-28: Stripe, códigos de pagamento recusado] Cada código traz o próximo passo para o cliente (outro cartão,
  falar com o emissor, tentar de novo); recusas por suspeita de fraude, cartão perdido ou roubado **não** devem ter o
  motivo revelado: mostrar como recusa genérica.
- [LIDO 2026-10-28: Vercel Web Interface Guidelines] A mensagem de erro guia a saída; erro ao lado do campo e foco no
  primeiro erro no envio; nenhuma tela sem próximo passo; falha de atualização otimista desfaz ou oferece "Desfazer".
- [LIDO 2026-10-28: Mailchimp, Voice and tone] Tom se ajusta ao estado de quem lê; clareza antes de graça; humor forçado é
  pior que nenhum.
- Não lidos (não citar): Polaris "error messages" (URL antiga redireciona para página genérica em 2026-10-28), Atlassian
  e Material 3 (páginas montadas por JS, sem texto na leitura de 2026-10-28).

## Regras de decisão
Cada regra traz a evidência de marca e um exemplo próprio "ruim → bom" (genérico; brasileiro ao lado quando ajuda).
- **Toda mensagem = o que aconteceu + como resolver**, corpo ≤ 2 frases (GOV.UK Error message; NN/g 2023; Vercel WIG).
  Ruim → bom: "Ocorreu um erro." → "Não salvamos porque a conexão caiu. Suas alterações estão neste aparelho; tente de novo."
- **Campo vazio → instrução com as palavras da pergunta; formato errado → o que é aceito** (GOV.UK Error message).
  Ruim → bom: "Campo obrigatório." → "Informe a data de nascimento"; "Data inválida." → "A data precisa estar no passado".
  BR: "CEP inválido." → "O CEP tem 8 números, como 01310-100". Genérico: "Invalid postcode" → "Enter a postcode,
  like SW1A 1AA".
- **O servidor sabe a sub-regra → a mensagem diz a sub-regra; 4–7 mensagens nos campos complexos** (doc 24 Y09,
  Baymard adaptativas).
  Ruim → bom: "E-mail inválido." → "Falta o @ no e-mail (ex.: nome@empresa.com)".
- **0 palavras de culpa ou enchimento:** "inválido", "incorreto", "ilegal", "por favor", "desculpe", "ops" (GOV.UK Error
  message; NN/g 2023). O sujeito é o campo ou o sistema.
  Ruim → bom: "Você digitou o telefone errado." → "O telefone tem 10 ou 11 números com DDD; faltam 2".
  Genérico: "Invalid ZIP" → "The ZIP code has 5 digits".
- **Quando validar — escolha e registre:** formulário de serviço longo e público amplo → **no envio**, com resumo no
  topo (GOV.UK Validation); checkout e campos de tamanho fixo → **ao sair do campo / ao completar o tamanho**, tirando o
  erro a cada tecla quando corrigido (Baymard 2024-01-09: 31% sem validação em linha; o resumo em vídeo diz 32%). Nos dois: **0 erros antes de a pessoa
  digitar** (NN/g 2023). Ver Tensões.
- **Preserve 100% do que foi digitado**, inclusive no erro do servidor, sem pôr valores na URL (GOV.UK Validation;
  NN/g 2023; tópico 36 passo 6).
- **Mais de 0 erros no envio → resumo no topo com foco e links para cada campo, mesmas palavras**, e `<title>` com
  "Erro:" (GOV.UK Error summary; Vercel WIG: foco no primeiro erro).
- **Ofereça a correção provável** quando houver (NN/g 2023).
  Ruim → bom: "Endereço não encontrado." → "Este CEP é de Campinas. Usar Campinas?". Genérico: "Did you mean gmail.com?".
- **Gravidade define peso: modal só para erro grave; ≥ 2 sinais além da cor** (ícone + texto) (NN/g 2023).
- **Pagamento recusado → próximo passo; fraude, cartão perdido ou roubado → 0 motivo revelado**, só recusa genérica
  (Stripe, códigos de recusa).
  Ruim → bom: "Recusado: cartão roubado." → "O pagamento não foi aprovado. Use outro cartão ou fale com o banco emissor."
- **Login e recuperação de senha:** genérica, a menos que haja limite de tentativas por minuto e por IP (doc 24 Y09).
- **Humor em erro: 0** (NN/g 2023; Mailchimp Voice and tone; doc 30 M29). Exceção rara: falha total do sistema.
- **Código técnico só no diagnóstico** (detalhe expansível ou "código para o suporte: 4812") (NN/g 2023; Stripe separa
  código de mensagem).

## Como vira interface
- Rótulo → dica → erro → controle; `aria-describedby` junta dica e erro; `aria-invalid="true"` no campo.
- Erro do servidor: `<title>Erro: …</title>`, resumo no topo em `role="alert"` com links para cada campo (tópico 35).
- Textos-modelo e a rubrica pronta: [`03_conhecimento/copy/06-microcopy-e-interface/microcopy-de-acao-erro-e-sistema.md`](../../copy/06-microcopy-e-interface/microcopy-de-acao-erro-e-sistema.md).

## Tokens e componentes
- Cor de erro nunca sozinha: cor + ícone + texto (selo do Carbon, tópico 35).
- Mensagens vêm de um catálogo por código de regra (servidor), traduzível; o componente só exibe.
- Peças: `04_recursos/starter_kit/nextjs/components/ui/ContactForm.tsx` (erro por campo com `aria-invalid` + `aria-describedby`);
  [tópico 23](../../topicos/23-formularios-e-upload.md) (validação e anti-spam), [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
  (ordem, `:user-invalid`, resumo), [tópico 16](../../topicos/16-acessibilidade-base.md) (base de acessibilidade);
  [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina).

## Piso técnico
- Erro anunciado a leitor de tela (`role="alert"` no resumo; `aria-describedby` no campo); foco vai ao resumo no envio.
- Funciona sem JS: validação nativa + erro devolvido pelo servidor com os valores repostos.
- Contraste AA do texto de erro; mensagem não some sozinha antes de ser lida (WCAG 2.2.1).

## Evidência de mercado
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C04] 53% dos sites não validam Luhn; 51% não espaçam o número do cartão.
- [LIDO 2026-10-28: Baymard, inline form validation, 2024-01-09] 31% (título e corpo; o resumo em vídeo diz 32%; Baymard, 2024-01-09) dos sites sem validação em linha.
- [LIDO 2026-10-28: GOV.UK Design System] O governo britânico padroniza mensagem, resumo e validação para todos os
  serviços — é a referência pública mais completa de texto de erro.
- [LIDO 2026-10-28: Stripe, códigos de recusa] Um processador de pagamentos publica, por código, o que dizer ao cliente
  e o que não revelar.

## Como medir
1. **Rubrica (doc 24 Y08):** 13 itens (visibilidade 4, comunicação 5, eficiência 4), 1 ponto cada, por mensagem. Limiar: ≥ 11 em todas; < 9 reescreve [INFERÊNCIA 2026-10-27: limiar desta base, não da NN/g].
2. **Cobertura:** inventário das regras de validação do servidor × mensagens. Limiar: 1 mensagem por sub-regra nos
   campos complexos (4–7).
3. `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs mensagens.json` — limiar: zero termos de culpa, zero "Ops", zero
   exclamação em erro.
4. Em uso: tempo até corrigir e abandono no campo (analytics por campo), antes × depois.

## Treino
1. Escreva as mensagens adaptativas de e-mail, telefone e senha (4–7 cada). Entrega: tabela regra → mensagem → nota
   na rubrica.
2. Pontue 10 mensagens de erro de apps conhecidos na rubrica; reescreva as 3 piores.
3. Reescreva "Ocorreu um erro" para 3 causas diferentes (rede, sessão expirada, servidor) com o próximo passo.

## Tensões e erros comuns
- **Especificidade × segurança:** no login, a mensagem específica permite varrer contas; só com limite de tentativas.
  No pagamento, a Stripe manda esconder o motivo de recusa por fraude.
- **Validar no envio (GOV.UK) × ao sair do campo (Baymard):** as duas fontes de referência discordam. GOV.UK atende
  serviços públicos para todo tipo de pessoa (inclusive quem digita devagar e usa tecnologia assistiva); Baymard mede
  checkout de e-commerce. Decida pelo contexto, registre a decisão e teste; em ambos, nada de erro antes de digitar.
- Humor de marca em erro; mensagem que culpa; mensagem que some em 3 s; erro em vermelho sem texto; apagar o
  formulário no erro.

## Onde aplicar
- **Landing:** formulário de contato com erro por campo e valores preservados.
- **Loja:** cartão validado antes do envio; erro de pagamento com o próximo passo (outro cartão; outro meio local, como Pix no Brasil).
- **SaaS/painel:** catálogo de mensagens por código; vazio com motivo e uma ação.
- **App:** notificação informativa por si só; erro offline que diz o que foi salvo.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [23](../../topicos/23-formularios-e-upload.md) · [16](../../topicos/16-acessibilidade-base.md)
- **Docs:** [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [formularios-e-seguranca.md](../../../04_recursos/links/formularios-e-seguranca.md)
- **MCPs:** [a11y-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Atrito: pedir pouco](59-atrito.md) · [Texto escaneável e legível](54-texto-escaneavel.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Voz e tom](45-voz-e-tom.md)
- **Quem aponta para cá:** [Erro e recuperação](30-erro-e-recuperacao.md) · [Voz e tom](45-voz-e-tom.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Texto escaneável e legível](54-texto-escaneavel.md) · [Atrito: pedir pouco](59-atrito.md)
<!-- ligacoes:fim -->
