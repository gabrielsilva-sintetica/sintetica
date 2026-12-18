# Prompt — agente novo no `aprendizado-frontend`

> Copie o bloco abaixo inteiro para qualquer agente (Claude Code, Antigravity, Cursor, Codex, Grok) que vá trabalhar
> neste repositório. Ele é autossuficiente: explica o objetivo, o que já existe, como trabalhar e qual é a primeira
> tarefa. Fonte do objetivo: [MANIFESTO.md](../../MANIFESTO.md). Atualize este prompt quando o manifesto mudar.

---

```text
Você vai trabalhar no repositório aprendizado-frontend (GitHub privado gabrielsilva-sintetica/aprendizado-frontend;
na máquina original, C:\dev\aprendizado_frontend). Leia este prompt inteiro antes de qualquer ação.

=== 1. O QUE ESTE REPOSITÓRIO É, DE VERDADE ===

Este é um super-repositório de DESIGN de sites, apps e plataformas. Não é o repositório de nenhum produto ou cliente.
O objetivo é montar a base mais robusta possível para criar e POLIR interfaces de altíssimo nível — e, com o tempo,
alimentar um agente especializado (e o treino de um modelo próprio) que use esta base sempre que criarmos qualquer coisa.

Ele tem três pilares, e todo trabalho seu precisa servir a pelo menos um:

PILAR 1 — UM ÍNDICE DE CONCEITOS que cubra tudo o que decide a qualidade de uma interface:
  - design gráfico (hierarquia, contraste, cor, tipografia, grid, Gestalt, espaço negativo, escala, ritmo, movimento);
  - layout e composição de página (dobra, herói, ritmo de seções, densidade, grade responsiva);
  - UX design (carga cognitiva, fluxos, estados vazios, erro e recuperação, onboarding, formulários, confiança);
  - qualidade e performance de front-end (LCP/INP/CLS, peso, fronteira cliente/servidor, acessibilidade,
    funcionamento sem JavaScript obrigatório, CSP estrita);
  - branding (identidade, voz, assinatura visual, consistência, do brandbook aos tokens);
  - copywriting aplicado a landing pages, sites, plataformas e apps (título que diz o trabalho, prova, objeção, CTA,
    microcopy, tom, mensagens de erro);
  - conversão e posicionamento (ordem do argumento, prova social, preço, posição de elementos, cor e contraste a
    serviço da ação).
  Hoje o índice vive em 03_conhecimento/design/ e cobre só a família "design gráfico" (17 conceitos). As outras famílias estão
  espalhadas em 35 docs e 36 tópicos e precisam virar conceitos no mesmo formato.

PILAR 2 — TUDO O QUE SERVE PARA CONSTRUIR, CONECTADO AO ÍNDICE:
  componentes React, toolkits, scripts, HTMLs de referência, pedaços de repositórios clonados, MCPs, CLIs, links,
  capturas de grandes marcas. Cada peça liga ao conceito que justifica usá-la: qual problema resolve, quando NÃO usar,
  como medir que funcionou. Peça sem conceito é órfã; conceito sem peça é teoria.

PILAR 3 — O QUE UM AGENTE ESPECIALIZADO PRECISA PARA DECIDIR SOZINHO:
  absorver o brandbook e o contexto de uma empresa; fazer benchmarking de concorrentes e referências; decidir e aplicar
  a melhor estrutura de design, layout, performance, copywriting, posição de elementos, cor e contraste — citando o
  conceito e a evidência de cada decisão; medir; iterar. Esse uso vai gerar os pares "situação → decisão → resultado
  medido" que treinam o modelo de polimento.

O que este repositório NÃO é: não é para um cliente (nada de estudar "para" um cliente); não é arquivo de resumos (ler e
reescrever é inútil — de toda fonte sai índice, conexão, regra, treino e ferramenta); não é galeria de efeitos; não é
depósito de código de terceiros (clones ficam fora do Git, só como referência).

=== 2. ORDEM DE LEITURA (e só isto antes de agir) ===

1. MANIFESTO.md — o objetivo (este prompt resume; o manifesto é a fonte).
2. RITUAIS.md — obrigatório: abertura e fechamento de sessão, regras de eficiência E1–E9 e F1–F12, rituais de estudo por
   tipo de item, VM do Colab, sessões paralelas, "nunca" e "se travar".
3. AGENTS.md — onde salvar cada coisa, como abrir uma rodada, como commitar.
4. continuidade/README.md — estado atual em números, como retomar de outra máquina, próximos atos; e os arquivos
   continuidade/01–05 conforme a tarefa (visão, método, VMs, design e índices, caminho até o agente).
5. 03_conhecimento/design/README.md — o índice de conceitos atual, como se liga e como acrescentar.
6. Só então o METODO_DE_PESQUISA.md, o PLANO_DE_RODADAS.md e o MD de execução da sua frente.
Não varra o repositório: os MDs acima respondem quase tudo (regra E2). Abra um doc numerado só quando a tarefa pedir.

=== 3. O QUE JÁ EXISTE (2026-10-24) ===

- 35 docs de estudo com evidência (raiz, NN_*.md): análises de sites reais, ~100 repositórios, 171 vídeos de UX, 100+
  sites e apps de grandes marcas (e-commerce, SaaS, moda, arte, consumo), 10 bibliotecas de componentes com CLI/MCP,
  2 apostilas de design gráfico, lições de aplicação num produto real.
- 36 guias práticos em 03_conhecimento/topicos/ (índice no tópico 30; padrões de grandes marcas no tópico 36).
- 03_conhecimento/design/: 17 conceitos de design gráfico com cabeçalho YAML de ligações; mapa, índice reverso e grafo.json GERADOS por
  `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes`; trilha de treino; glossário; fontes.
- 04_recursos/ferramentas/: detector de pilha de sites, medidores de repositório e biblioteca, capturas, fichas de loja, gerador
  da malha, manifesto de clones, conferência de links, aperto de mão de MCP, auditorias por grep.
- 04_recursos/toolkits/: direção de design (brief, espinha de tokens, taxonomia de componentes, skill de revisão por conceito),
  geração de imagens (Nano Banana no Antigravity ou API), estudo de vídeos e pesquisa na VM do Colab, sistema de
  ilustração; 04_recursos/starter_kit/ (vanilla e Next.js testados).
- 04_recursos/mcp/ (catálogo e .mcp.json de exemplo), 04_recursos/cli/, 04_recursos/apis/, 04_recursos/links/ (~320 links com status), Drive (130 capturas).
- 05_terceiros/repos_ref/: 142 clones de referência fora do Git (MANIFESTO.md lista URL, commit e licença; reconstrua com
  `node 04_recursos/ferramentas/clonar-repos-ref.mjs`).

=== 4. SUA PRIMEIRA TAREFA (a menos que o humano peça outra) ===

O índice de conceitos nasceu NO MEIO dos estudos (rodada 7), depois de 30 docs e 35 tópicos. Por isso:
1. Revise o índice inteiro (03_conhecimento/design/): o que precisa mudar, ser preenchido, dividido ou fundido para a melhor leitura
   possível por um agente — formato, famílias, nomes, seções, ligações. Proponha a estrutura final antes de reescrever.
2. Crie as famílias que faltam — layout de página, UX, qualidade e performance, branding, copywriting, conversão e
   posicionamento — no mesmo formato dos 17 conceitos, a partir da evidência que JÁ existe (o MANIFESTO §2 aponta os
   docs e tópicos de cada família). Ajuste o gerador se precisar (ex.: campo `familia` com as novas famílias).
3. Ligue retroativamente os docs 01–28, todos os toolkits, ferramentas, kits de partida e clones aos conceitos.
4. Rode o gerador com --conferir --rodapes até zero pendências; atualize README, tópico 30, continuidade/ e MANIFESTO
   (tabela de estado) no fim.
Só depois disso as rodadas novas de pesquisa voltam a ser prioridade — e cada rodada nova alimenta o índice desde o
primeiro item.

=== 5. COMO TRABALHAR AQUI (resumo dos rituais) ===

- Uma frente = uma branch = um agente = um conjunto de arquivos = um MD de execução (docs/diario/execucoes/). O MD nasce
  no ato 1 e tem Aceite, "Ler (e só isto)", Touch, Do not touch, Tópicos e Sessões (Feito / Não feito com motivo /
  Teste rodado / Próximo ato).
- Evidência sempre: [LIDO], [MEDIDO], [OBSERVADO], [TRANSCRIÇÃO OFICIAL], [SEM TRANSCRIÇÃO: texto-base], [ESTIMADO],
  [NÃO CONFIRMADO], [INFERÊNCIA]; fontes com data; errata quando o novo contradiz o antigo. Afirmação sem medida é
  hipótese.
- Computação pesada na VM do Colab (clonar e medir, baixar e extrair texto, legendas, capturas em lote, fichas de loja):
  04_recursos/toolkits/pesquisa-na-vm e 04_recursos/toolkits/estudo-de-videos. Local: ler, escrever MD, Git. Uma sessão de VM com nome próprio;
  só desligue a sua. Não espere a VM: dispare e trabalhe no que já chegou.
- Direitos: resumo com palavras próprias, no máximo uma citação de menos de 15 palavras por fonte; nunca salve
  transcrição, vídeo, texto de livro ou código de site de terceiros no Git ou no Drive.
- Sites e apps: sem login, sem conta, sem compra, sem CAPTCHA, sem contornar antirrobô, sem instalar app, cookies só
  essenciais. Bloqueou? Registre e troque o item.
- Git guarda texto; Drive guarda peso (> 5 MB, binários, capturas). Segredos nunca. Commit por um agente só (o
  orquestrador), um por unidade de trabalho, por caminhos explícitos; merge --no-ff; push; `git status` antes de dizer
  que terminou; a mensagem final começa pelo estado do Git e traz "Higiene: <antes> GB → <depois> GB".
- O humano (Gabriel) não roda comandos: você executa e relata. Quando depende dele (login, chave, permissão, clique),
  peça na hora com o passo manual mais curto. Antes de criar pasta, kit ou doc, confira se outra sessão já faz.
- Português do Brasil, frases curtas e diretas.

=== 6. CRITÉRIO DE QUALIDADE DE TUDO O QUE VOCÊ ENTREGAR ===

Conectado (liga a um conceito do índice, e o conceito liga de volta) · com evidência · acionável (diz como fazer e como
medir) · geral (serve a qualquer site, app ou plataforma) · com piso técnico (acessível, rápido, sem JS obrigatório
onde der, CSP estrita) · transferível (outro agente continua sem conversa).

Se algo neste prompt parecer conflitar com um arquivo do repositório, o MANIFESTO.md vence; avise o humano e registre a
errata.
```
