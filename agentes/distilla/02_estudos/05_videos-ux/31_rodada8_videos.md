# 31 — Rodada 8: 30 vídeos com legenda real (escrita, pesquisa, acessibilidade, CSS de interação, desempenho percebido, design systems e IA que gera interface)

> Estudo de 2026-10-24, pedido do humano direto a esta sessão: *"uma rodada de mais 30 vídeos"*, estudando o modelo de
> terceirização de computação do Prompt-Lens (VM do Colab + scripts) e adaptando-o: legenda e descrição bastam em 99% dos
> casos; quadros só do trecho que precisa ser visto; e, para tudo o que for estudado, como usar o **Nano Banana** dentro do
> **Antigravity** para gerar imagens, vetores e componentes.
>
> **O que muda nesta rodada: há legenda de verdade.** Pela primeira vez desde o doc 21, os 30 vídeos foram lidos pela
> própria legenda (8 manuais, 22 automáticas), trazida por uma **VM do Google Colab** comandada pelo toolkit novo
> [`04_recursos/toolkits/estudo-de-videos/`](../../04_recursos/toolkits/estudo-de-videos/README.md). Desta rede, a legenda continua bloqueada (`IpBlocked`
> e 429, até no navegador). Num vídeo, o trecho visual foi conferido com **30 quadros** extraídos na VM (R24). Nenhuma
> transcrição foi salva na base; ficaram só no scratchpad, que foi apagado.
>
> **Não repete** nenhum dos 111 vídeos de `04_recursos/links/videos-ux.md` nem os da rodada 7 (doc 30, em andamento em paralelo; IDs
> cruzados com as notas da sessão 7B). **Evita** os temas da rodada 7: layout editorial, tipografia, movimento e grades.
>
> Marcas:
> - **[LEGENDA]**: legenda manual do canal, lida inteira;
> - **[LEGENDA AUTOMÁTICA]**: legenda automática do YouTube, lida inteira (nomes próprios podem sair errados);
> - **[OBSERVADO]**: visto nos quadros extraídos (diz o trecho);
> - **[MEDIDO]**: medido nesta data (diz como);
> - **[LIDO]**: lido no código ou na doc; **[NÃO CONFIRMADO]**: dito no vídeo e não verificado; **[INFERÊNCIA]**: conclusão minha.

| | |
|---|---|
| Vídeos | **30**, todos de 2025–2026, todos com legenda: 8 manuais, 22 automáticas; 1 com 30 quadros conferidos |
| Canais | Figma (Config 2025 e 2026, Schema 2025) 6 · NN/g 3 · Chrome for Developers 1 · Kevin Powell 1 · Web Dev Simplified 1 · Joy of Code 1 · Baremetrics 1 · Remy Development 2 · ThrillX 1 · WebAIM (Rob Carr) 1 · Cloudways (Amber Hinds) 1 · AAArdvark 1 · Øredev 1 · JNation 1 · Frontend Nation 1 · Fireship 1 · Jesse Showalter 1 · Eric Tech 1 · Jack Roberts 1 · Lukas Margerie 1 · AI Edge Mastery 1 · Khushi Darbar 1 |
| Computação | 2 VMs de CPU do Colab (a 1.ª foi bloqueada pelo YouTube depois de 18 vídeos e trocada; ver §5); busca, legendas e quadros na VM; leitura e escrita aqui |
| Toolkits novos | [`04_recursos/toolkits/estudo-de-videos/`](../../04_recursos/toolkits/estudo-de-videos/README.md) (terceirização) e [`04_recursos/toolkits/geracao-de-imagens/`](../../04_recursos/toolkits/geracao-de-imagens/README.md) (Nano Banana, Antigravity, agente gerenciado, vetorização) |
| Produto real | Estudo de caso num produto real (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3). |

---

## 0. Resumo em uma tabela

| Nº | Vídeo | Canal / quem fala | Publicado | Duração | Tema | Fonte |
|---|---|---|---|---|---|---|
| R01 | Config 2025: Writing is designing | Figma (Andy Welfle) | 2025-05-30 | 22:54 | escrita de interface | legenda automática |
| R02 | monday.com landing page teardown | Remy Development | 2026-10-08 | 4:26 | landing page | legenda automática |
| R03 | ClickUp landing page teardown | Remy Development | 2026-10-12 | 5:25 | landing page | legenda automática |
| R04 | I Studied 1000 Landing Pages, Here's What Works in 2026 | ThrillX (Arsh Sanwarwala) | 2025-09-21 | 16:45 | landing page | legenda automática |
| R05 | This SaaS Pricing Strategy Kills Conversions | Baremetrics | 2026-03-18 | 11:03 | preço e planos | **legenda** |
| R06 | How to Avoid Doing UX Theatre | NNgroup | 2026-08-10 | 4:27 | pesquisa | **legenda** |
| R07 | Post-Task vs. Post-Test Questionnaires | NNgroup | 2026-03-02 | 5:29 | teste de usabilidade | **legenda** |
| R08 | AI for UX Analysis: How Accurate Is It? (podcast 56) | NNgroup + Baymard | 2025-12-19 | 1:05:48 | IA na avaliação de UX | legenda automática |
| R09 | Evaluating Accessibility When Time is Scarce | OklahomaABLETech (Rob Carr, WebAIM) | 2025-03-24 | 50:19 | acessibilidade | **legenda** |
| R10 | How Accessibility Failures Drive Down Your Core Web Vitals | Cloudways (Amber Hinds) | 2026-04-01 | 39:11 | acessibilidade × desempenho | **legenda** |
| R11 | Quick Wins for Web Accessibility (ep. 25) | AAArdvark | 2025-06-20 | 13:19 | acessibilidade | **legenda** |
| R12 | 96: CSS anchor positioning | Chrome for Developers | 2026-10-13 | 13:14 | CSS de interação | **legenda** |
| R13 | A couple of great anchor positioning use cases | Kevin Powell | 2026-01-28 | 20:01 | CSS de interação | legenda automática |
| R14 | The New selectedcontent HTML Element | Web Dev Simplified | 2025-02-18 | 5:46 | select customizável | legenda automática |
| R15 | 20 Modern CSS Features You Should Know About | Joy of Code | 2026-03-08 | 30:58 | CSS moderno | legenda automática |
| R16 | Creating Fast-Feeling Web Apps | Øredev (Trung Vo) | 2025-12-04 | 40:15 | desempenho percebido | legenda automática |
| R17 | Web Performance Meets Human Sciences | JNation (Matheus Albuquerque) | 2025-05-27 | 25:05 | desempenho percebido | legenda automática |
| R18 | Creating fluent Frontend Experiences in an age of AI | Frontend Nation (Tejas Kumar) | 2025-06-24 | 28:16 | streaming de UI | legenda automática |
| R19 | DTCG W3C release and multi-brand design systems (Schema 2025) | Figma | 2025-11-10 | 20:45 | tokens | legenda automática |
| R20 | Design systems anarchy (Config 2026) | Figma (Lauren LoPrete) | 2026-07-01 | 21:38 | design systems | legenda automática |
| R21 | Building Notion's design system (Config 2026) | Figma (Notion) | 2026-07-01 | 20:53 | design systems, migração | legenda automática |
| R22 | Agentic workflows and the MCP (Config 2026) | Figma | 2026-06-26 | 32:17 | agentes, Code Connect | legenda automática |
| R23 | Figma deep dive: Make (Config 2026) | Figma | 2026-06-26 | 29:33 | diretrizes para IA | legenda automática |
| R24 | 5 Ways Nano Banana Pro Transforms Your UX/UI Design Workflow | Lukas Margerie | 2025-12-09 | 11:34 | Nano Banana | legenda automática + **30 quadros** |
| R25 | JSON Workflow with Nano Banana Pro | AI Edge Mastery | 2025-12-28 | 2:56 | Nano Banana, prompt | **legenda** |
| R26 | Google just changed the future of UI/UX design (Stitch) | Fireship | 2026-03-19 | 4:50 | Stitch | legenda automática |
| R27 | Google Stitch, is it any good? | Jesse Showalter | 2026-05-29 | 20:42 | Stitch | legenda automática |
| R28 | Google Stitch + AntiGravity: Full Workflow | Eric Tech | 2026-02-24 | 24:38 | Stitch + Antigravity | legenda automática |
| R29 | Claude Code + Nano Banana 2 = $10,000 Websites | Jack Roberts | 2026-03-11 | 22:48 | Nano Banana, sites | legenda automática |
| R30 | Fitts's Law in Touchscreen UX | Khushi Darbar | 2025-12-16 | 6:27 | toque e celular | legenda automática |

---

## 1. Fichas por vídeo

### 1.1 Escrita de interface e landing page

#### R01 — Config 2025: Writing is designing with Andy Welfle
Figma (Andy Welfle, Glean) · 2025-05-30 · 22:54 · <https://www.youtube.com/watch?v=2IbCtThC12c> · **[LEGENDA AUTOMÁTICA]** (VM do Colab, 4.651 palavras)
- Capítulos: importância das palavras · perguntas de design · escrita no design · componentes · ferramentas visuais · experiências · pesquisa · útil · entrar cedo · visão do todo.

1. **Tire as palavras de uma tela e ela vira inutilizável**: o exercício de apagar o texto do DoorDash ou do Notion mostra que marca, cor e ícone não bastam para navegar.
2. **"O que esse botão deve dizer?" se responde com perguntas**: o que vem antes e depois, qual ação segue o clique, se o componente é o certo (menu, link), qual é a ação inversa, se trunca ao traduzir, se cabe no tom.
3. **Escrita segue o design atômico.** Nos fundamentos, voz, tom, gramática e estilo (o Polaris da Shopify documenta isso). Nos elementos, termos e ações, como substantivos e verbos com lista de palavras do produto (o Spectrum da Adobe tem uma). Nos componentes, padrões de conteúdo.
4. **Mensagem de erro é padrão, não improviso:** o que aconteceu, a causa, como resolver (Spectrum).
5. **Protótipo de conversa numa planilha** basta para ver lacunas; "não confunda fazer um entregável com fazer diferença".
6. **Útil, usável e responsável.** Usável: o link leva direto à busca em vez de explicar onde clicar. Útil: os termos do Pinterest têm um "em poucas palavras" sob cada seção. Responsável: a frase do Lyft para motorista surdo; as palavras também podem enganar.
7. **Pesquisa para palavras:** entrevista (o vocabulário de quem usa), teste de usabilidade, investigação contextual e card sort (o modelo mental de categorias).
8. **IA é ferramenta, não colega**: ajuda a escalar, mas não tem gosto nem decide.

Citação: "don't mistake making a deliverable with making a difference" (Andy Welfle, citando o coautor)

#### R02 — monday.com landing page teardown: clear to AI, vague to people
Remy Development · 2026-10-08 · 4:26 · <https://www.youtube.com/watch?v=U1qqYDJ7rps> · **[LEGENDA AUTOMÁTICA]** (534 palavras; narração por voz sintética, segundo a descrição)

1. **Teste dos 5 segundos:** o título vende uma visão ("pessoas e agentes num time") e não diz para que serve o produto. O subtítulo repete a ideia.
2. **O que funciona:** um botão primário, repetido na barra do topo; risco removido ("sem cartão", plano grátis); prova logo depois (logos conhecidos); seletor de caso de uso sem sair da página.
3. **A imagem do produto explica mais que o título** (um quadro de campanha com tarefas, datas e status). O título deveria dizer isso, e a imagem confirmar.
4. **No celular o título muda** (teste de título) e o formulário sobe para o topo, o que é forte; mas os dois títulos falam de agentes, não do trabalho.
5. **Velocidade (Lighthouse, celular, 2 execuções):** LCP de ~8 s, 11 MB baixados, metade de terceiros, nota ~40. O maior elemento no celular é um vídeo em autoplay; uma imagem parada carregaria muito mais rápido.
6. **Nome inconsistente para buscadores e IA:** o título da página diz "AI workspace"; o `llms.txt`, "AI work platform"; os dados estruturados, "Work OS" (nome antigo). **Uma frase do que o produto faz, igual em todo lugar.**
7. Correção sem redesenho: o título lidera com o trabalho, e a IA vira o motivo para trocar. Depois, testar contra a versão atual.

#### R03 — ClickUp landing page teardown: a headline that hides the product
Remy Development · 2026-10-12 · 5:25 · <https://www.youtube.com/watch?v=0Y6S1Cz3jCQ> · **[LEGENDA AUTOMÁTICA]** (668 palavras)

1. "Um espaço de trabalho feito para pensar e trabalhar" serve para qualquer software; o dado estruturado diz "software de gestão de projetos". **Quatro descrições diferentes** no título da página, na meta description, no `llms.txt` e no JSON-LD.
2. O que funciona: um primário escuro, "grátis para sempre, sem cartão" ao lado, preço a um clique na barra, "começar grátis" e "pedir demonstração" para quem quer testar ou conversar.
3. **No celular a imagem do produto some** e entram blocos com nomes de produto ("ClickUp 4.0", "Brain"): quem chega perde justamente o que explicava melhor.
4. Velocidade: mais de 13 s sem nada na tela, título completo depois de 20 s, 14 MB (metade é script), nota ~25.
5. Três correções: **o título diz o trabalho**, **mandar ao celular só o script da primeira tela** (o resto carrega ao rolar), **uma descrição igual** no título, nos dados estruturados e no cabeçalho.

Citação: "One clear phrase is easier to repeat." (Remy Development)

#### R04 — I Studied 1000 Landing Pages, Here's What Works in 2026
Arsh Sanwarwala (ThrillX, agência de CRO) · 2025-09-21 · 16:45 · <https://www.youtube.com/watch?v=PcwuZJNJny4> · **[LEGENDA AUTOMÁTICA]** (3.208 palavras)
- Capítulos: regra dos 5 segundos · conexão emocional · estrutura · escaneabilidade · prova social verificável · hierarquia visual · simplicidade.

1. **A primeira dobra decide.** Fórmula: título com o **benefício** (o "por que eu deveria me importar", sem jargão), subtítulo com o que é e o diferencial, **duas provas sociais** no topo, botão com verbo de benefício e, logo abaixo, o que **tira medo, incerteza e dúvida** (teste grátis, devolução, garantia), mais uma imagem ou vídeo que confirma a mensagem.
2. **Emoção primeiro, lógica depois:** imagem de pessoas como o público usando o produto; texto em "problema → agitação → solução".
3. **Página longa não mata conversão; estrutura ruim mata.** Cada seção precisa aproximar da ação (proposta de valor, prova, objeções, casos).
4. **O que se esconde não se vê:** avaliações abertas no celular, nunca em carrossel nem em menu sanfonado.
5. **As pessoas escaneiam:** cada título de seção deve dizer o benefício sozinho ("O que nos torna únicos" não diz nada).
6. **Prova que prova:** logos de "visto em" repetidos geram desconfiança. Melhor a citação do veículo junto do logo, e avaliação com nome, foto e **fonte verificável** (Google, Capterra).
7. **Hierarquia visual e poucas opções:** título → subtítulo → botão. Escolha demais paralisa.
8. **Simplicidade vence criatividade** (lei de Jakob): um título, um texto perto dele, prova no topo, botão, redução de medo e imagem.
9. Os ganhos citados (+38%, +64%, +80%, +132%, +282%) são de clientes da própria agência, sem método publicado [NÃO CONFIRMADO].

#### R05 — This SaaS Pricing Strategy Kills Conversions (and what to do instead)
Baremetrics (Andrea e Luke) · 2026-03-18 · 11:03 · <https://www.youtube.com/watch?v=sfNILPH-Wxk> · **[LEGENDA]** (manual, 1.412 palavras)
- Capítulos: preço escondido · psicologia × prática · filtro de curiosos · venda assistida × autosserviço · "a partir de" · faixas simples · unidade ambígua em IA · anual por padrão · detalhamento · FAQ como dica · rolagem · checklist.

1. **Preço escondido** ("fale com vendas" em tudo, "comece grátis" sem dizer quanto dura o teste) irrita quem está **comparando**. Ele filtra curiosos, e isso só faz sentido em venda assistida, com "agendar demonstração" como ação principal.
2. **Autosserviço: mostre "a partir de R$ X"**, o mínimo que a pessoa vai pagar, e diga quanto dura o teste grátis.
3. **Faixas simples e crescentes** (Solo, Pro, Empresa), com um plano destacado ("mais escolhido": o que ele chama de *violator*).
4. **Unidade ambígua é o problema das ferramentas de IA:** "20.000 tarefas" sem dizer o que é uma tarefa. Defina **no ponto da decisão**, com uma dica (tooltip) ao lado do termo, não num FAQ no fim.
5. **Anual por padrão,** com o desconto em relação ao mensal escrito em porcentagem.
6. **Tabela detalhada** de recursos por plano abaixo das colunas, em sanfona por categoria para não se perder.
7. **Depois da segunda dobra, quase ninguém vê** (mapas de calor do Hotjar e do VWO). As colunas de preço cabem na primeira dobra **com fonte saudável**, "como um pôster", sem espremer benefícios.
8. Teste as variações: destaque, alternância anual/mensal, texto do botão.

Citação: "If you're putting important information past the second fold, you're hiding it." (Luke, Baremetrics)

### 1.2 Pesquisa, teste e IA na análise de UX

#### R06 — How to Avoid Doing UX Theatre
NNgroup · 2026-08-10 · 4:27 · <https://www.youtube.com/watch?v=bc_2sW1TGG4> · **[LEGENDA]** (manual, 675 palavras)

1. **Teatro de UX** é usar métodos sem resultado: se o último achado não mudou nada no roadmap, não foi UX. Confundir atividade com progresso.
2. Quatro causas: **objetivo vago** (pesquisa que não responde às perguntas do time vira curiosidade), **evidência fraca** (método frágil, tarefa enviesada, só confirmar hipótese), **achado mal aplicado** (relatório que parece lição de casa, difícil de achar) e **lançar sem testar**.
3. Remédios: alinhar objetivo e escopo antes, com as restrições técnicas e financeiras; estudos **melhores, não maiores**, com tarefas sem viés e limites documentados.
4. **Entregue o achado como decisão:** destaques, a decisão em jogo, as trocas, a evidência e o próximo passo, num lugar fácil de achar. Nada de relatório de 100 páginas.
5. Tratar o design como experimento vivo: testar em pequena escala antes de lançar para todos.
6. Comece pequeno: **um objetivo, um estudo melhor, um teste, uma mudança visível no roadmap**.

Citação: "the cure for UX theater is evidence that moves decisions" (NN/g)

#### R07 — Post-Task vs. Post-Test Questionnaires in Quantitative Usability Testing
NNgroup · 2026-03-02 · 5:29 · <https://www.youtube.com/watch?v=kRT8p81oXqs> · **[LEGENDA]** (manual, 771 palavras)

1. **Questionário pós-tarefa:** logo depois de cada tarefa, de 1 a 3 perguntas, **sempre as mesmas**, para comparar tarefas. O clássico é o **SEQ** ("Quão fácil ou difícil foi esta tarefa?", de 1 a 7).
2. Serve para captar a reação na hora (sem depender da memória) e **isolar a tarefa problemática** (a tarefa 1 com nota média pior que as outras).
3. **Questionário pós-teste:** no fim da sessão. **SUS** (10 perguntas, usabilidade percebida) ou **SUPR-Q** (8 perguntas: usabilidade, credibilidade, aparência e lealdade, bom para site no ar).
4. **Use os dois:** o pós-tarefa aponta onde dói, o pós-teste dá a impressão geral. Reserve tempo para não apressar quem participa.
5. Exemplo: num site de hotel, SEQ depois de "reservar um quarto" e depois de "achar o horário de check-in"; SUS no fim.

#### R08 — 56. AI for UX Analysis: How Accurate Is It? (NN/g UX Podcast)
NNgroup (Therese Fessenden e Kate Moran entrevistam Christian e Jamie Holst, Baymard) · 2025-12-19 · 1:05:48 · <https://www.youtube.com/watch?v=DM-DVExbkUE> · **[LEGENDA AUTOMÁTICA]** (11.718 palavras)
- Capítulos: hype · origem da Baymard · UX baseada em evidência · impacto da IA · crise de precisão · insights rasos · exigir prestação de contas · a abordagem do UX-Ray · observabilidade · trocas · confiança × moda · júnior · responsabilidade profissional.

1. **Precisão é a pergunta que ninguém faz.** No teste da Baymard, o GPT-4 acertou **20%** de uma avaliação heurística feita por especialistas. Num estudo de pesquisadores da Microsoft (março de 2025), quatro ferramentas de IA para UX e CRO ficaram **entre 50% e 70%** [NÃO CONFIRMADO: estudo citado, não lido].
2. **70% de acerto é uma proposta ruim:** de 10 sugestões, 3 pioram a conversão, e **não dá para saber quais**. Separá-las exige a auditoria que a ferramenta prometia evitar.
3. **Detalhe pequeno pesa:** trocar os pontinhos por miniaturas na galeria da PDP deu +1% de conversão num varejista da Fortune 500; repetir "Fazer pedido" no topo da revisão do pedido deu cerca de US$ 10 milhões por ano [NÃO CONFIRMADO: casos de cliente]. Uma IA genérica sugeriria o contrário ("simplifique, tire as miniaturas"). A IA produz coisas **com forma de boa ideia**.
4. **A arquitetura que funcionou (UX-Ray):** detecção de objeto acha o componente; o LLM multimodal só **classifica qual padrão** está ali (entre 5 conhecidos); uma **árvore de regras determinística**, escrita por humanos a partir da pesquisa, decide se é bom ou ruim e o que mudar. O gerativo fica "numa caixa".
5. **Observabilidade:** como a IA só diz o que vê ("são pontinhos"), um humano percebe o erro na hora ("são miniaturas"). Já uma análise errada não dá para distinguir de uma certa.
6. **Escopo × precisão:** com 95% de precisão, o UX-Ray cobre 40 heurísticas; aceitando 70%, cobriria 87. Medir a própria precisão custou mais de US$ 100 mil. A maioria das ferramentas não publica número nenhum.
7. **Casos reais quebram:** um anúncio lateral que parecia migalhas num site polonês. Peça a documentação da precisão, em amostra diversa, não em 5 sites parecidos.
8. **Riscos para quem está começando:** júnior não sabe revisar a saída; heurísticas aplicadas por LLM são vagas demais; o instinto de UX se forma fazendo avaliação. "Aja como profissional e seja dono do resultado."

Citação: "AI is very, very good at making things that are shaped like good ideas" (Kate Moran)

### 1.3 Acessibilidade na prática

#### R09 — Evaluating Accessibility When Time is Scarce
OklahomaABLETech (Rob Carr, WebAIM) · 2025-03-24 · 50:19 · <https://www.youtube.com/watch?v=2aehv2K7nME> · **[LEGENDA]** (manual, 9.353 palavras; sem capítulos)

1. **Antes de avaliar, a pergunta existencial: para quê?** Só listar o que está quebrado leva bem menos tempo que diagnosticar e dizer como corrigir. O objetivo define o esforço.
2. **O relatório depende de quem lê.** Liderança quer painel; o time do produto quer o que está errado, como corrigir e onde aprender; quem edita conteúdo só corrige conteúdo. Mandar tudo para todos sobrecarrega e cria tensão.
3. **Avise antes e chame quem conhece o site.** Um relatório que chega de surpresa gera tensão. Quem conhece o sistema revela, por exemplo, três seletores de data diferentes, o que triplica o trabalho.
4. **Liderança decide prioridade** entre propriedades e correções, e dá **tempo** para corrigir e aprender. Treinar sem tempo para praticar não muda nada. Sem isso vira "acessibilidade de bate-toupeira".
5. **Ordem de prioridade:** o que é crítico para a missão → o que cada um pode corrigir (quem edita conteúdo corrige conteúdo) → o que cabe na agenda → tráfego (só um dos fatores, apesar de ser o mais fácil de medir) → o que importa para o público (programas voltados a pessoas com deficiência sobem na lista).
6. **Amostra dentro do site:** um exemplo de **cada template**, de **cada componente** (seletor de data, sanfona, abas, visualizador) e de **cada jornada crítica** (pagar uma conta). Cabeçalho, rodapé e **menu do celular** (quase sempre quebrado) podem ser avaliados como componentes, em ciclos.
7. **Ferramentas:** guia de avaliação e referência rápida da WebAIM; verificador de contraste; **teclado** (inclusive com zoom de 200–300% e nos pontos de quebra); WAVE como extensão (local, sem mandar dados); DevTools; leitor de tela; e **pessoas com deficiência, pagas e com tarefas definidas**.
8. **Leitor de tela:** 10 a 20 atalhos bastam para avaliar. Mantenha a verbosidade padrão: por padrão o leitor não fala parênteses, e "(30 milhões)" virou ganho em vez de perda numa tabela financeira. Na pesquisa da WebAIM com usuários, JAWS tem 40,5%, NVDA 37,7%, VoiceOver no Mac 9,7%; no celular, VoiceOver 70,6% e TalkBack 34,7%.
9. **Ferramenta automática acha só de 30% a 60%** ("números inventados", diz ele); serve para tendência e para descobrir necessidade de treino. Compra de terceiros: aliar acessibilidade a segurança e privacidade na avaliação de fornecedor.

Citação: "stuff can be conformant and still really suck" (Rob Carr)

#### R10 — How Accessibility Failures Drive Down Your Core Web Vitals (Cloud Bootcamp 2026)
Cloudways (Amber Hinds, Equalize Digital) · 2026-04-01 · 39:11 · <https://www.youtube.com/watch?v=d35t6rmY1JE> · **[LEGENDA]** (manual, 5.861 palavras)
- Capítulos: o que é acessibilidade · afeta o SEO? · sobreposição com Core Web Vitals · demonstração (tema WordPress) · padrões que ferem os dois · como construir · testar cedo · perguntas.

1. **Acessibilidade não é fator direto de ranking** (John Mueller, 2022), mas o que ela pede (HTML semântico, `alt`, link com texto que diz o destino, título e hierarquia de cabeçalhos) torna o site **mais fácil de rastrear**, por buscadores e por IA.
2. **Os padrões que ferem acessibilidade E Core Web Vitals:**
   - **animação de entrada ao rolar:** movimento vestibular, conteúdo escondido do leitor de tela, espera para ler; atrasa a renderização (LCP, INP);
   - **carrossel automático:** difícil pelo teclado, sem pausa, controles sem nome; imagens grandes e JS pesado (LCP, INP);
   - **conteúdo que rola sem parar:** JS rodando o tempo todo, e o próximo clique responde devagar;
   - **modal e pop-up inserido tarde** (inclusive o de cookies): foco perdido atrás da página; CLS e INP;
   - **abas e sanfonas em `div`:** sem teclado e sem ARIA; o JS que imita o `<button>` pode bloquear a renderização;
   - **rolagem infinita:** o rodapé foge;
   - **imagem de fundo no hero:** sem texto alternativo, contraste ruim do texto por cima, maior elemento da página (LCP);
   - **construtor de páginas** que carrega o script do carrossel em toda página;
   - **embeds** (YouTube, chat, anúncio) que entram tarde: CLS.
3. **Na demonstração**, um tema de revista gratuito tirou desempenho 54 e acessibilidade 84 no celular: render-blocking, jQuery Migrate, imagens enormes, reflow forçado, scripts do Swiper e do YouTube.
4. **Remédios:** perguntar "preciso deste JS, desta animação?"; trocar a foto de fundo do hero (o padrão "menos ousado e mais chato") por imagem ao lado, SVG ou CSS; **carregar o player do YouTube só ao tocar** (fachada com imagem); página com propósito.
5. **Grave sessões (Hotjar, Clarity) antes de defender um carrossel:** no site dela, ninguém tocava nos vídeos nem passava para a segunda aba. Quatro itens fixos em vez de 20 no carrossel reduzem DOM e JS.
6. **Botão, não `div`:** o elemento nativo é a maior economia de JS. Testar acessibilidade e desempenho **durante** a construção.
7. **IA que escreve código herda os erros da web** (mais de 90% dos sites têm falhas de acessibilidade), daí a necessidade de treino.

Citação: "Use a button, not a div." (Amber Hinds)

#### R11 — Quick Wins for Web Accessibility (AAArdvark Accessibility Podcast, ep. 25)
AAArdvark (Natalie MacLees e Natalie Garza) · 2025-06-20 · 13:19 · <https://www.youtube.com/watch?v=Km7KGgrKKck> · **[LEGENDA]** (manual, 2.280 palavras)

Lista para quem **não é desenvolvedor**, baseada nas *Easy Checks* do W3C. Cada item se testa em minutos, sem ferramenta especial:
1. **Título da página** único e que descreve a página: é a primeira coisa que o leitor de tela anuncia.
2. **Texto alternativo** pela função da imagem **naquele contexto** (a mesma imagem pode ter `alt` diferente em páginas diferentes), sem "foto de"; decorativa leva `alt=""`.
3. **Cabeçalhos são o sumário da página:** um H1, H2 por seção, H3 dentro, sem pular nível; e cada um diz o que vem abaixo.
4. **Contraste** conferido em **todos os tamanhos de tela** quando há texto sobre imagem ou gradiente: o texto passa por partes diferentes da imagem conforme a largura.
5. **Zoom de 200%** sem sobreposição, sem conteúdo cortado, com todos os botões e links ao alcance.
6. **Teclado em tudo:** botões, links, slides do carrossel, sanfonas. Muitos aparelhos de tecnologia assistiva "são teclados" para o computador.
7. **Rótulo sempre visível**, nunca só placeholder (some ao digitar o primeiro caractere; quem é interrompido esquece o campo); erro que diz como corrigir.
8. **Nada que se mexe, pisca pisca ou toca sozinho** sem um jeito de pausar; o ideal é a pessoa escolher iniciar. Pisca-pisca pode causar dano físico.
9. **Mídia:** controles pelo teclado, legenda e transcrição.

### 1.4 CSS de interação: anchor positioning, select customizável e CSS moderno

#### R12 — 96: CSS anchor positioning (The CSS Podcast)
Chrome for Developers (Una Kravets, Bramus Van Damme) · 2026-10-13 · 13:14 · <https://www.youtube.com/watch?v=_TwxnaeUWl4> · **[LEGENDA]** (manual, 2.429 palavras)
- Capítulos: a API · relação de âncora · funções `anchor()` e área · reposicionamento e alternativas · recursos avançados.

1. **Suporte:** chegou no Chrome 125 e no **Safari 26** e faz parte do **Interop 2025**; o episódio esperava suporte nos três motores até o fim de 2025 [NÃO CONFIRMADO: Baseline não conferido no webstatus.dev nesta rodada].
2. **Substitui o JS de tooltip, popover e menu** que media a viewport e virava o balão perto da borda.
3. `anchor-name: --minha-ancora` no elemento âncora (nome com dois hífens, como propriedade personalizada) e `position-anchor: --minha-ancora` no elemento posicionado (com `position: absolute`). **Popover com invocador já cria âncora implícita**: não precisa nomear.
4. `bottom: anchor(top)` ("o fundo do balão no topo da âncora"); aceita propriedades lógicas, que são o certo em interface multilíngue.
5. **`position-area`** cria uma grade 3×3 em volta da âncora: `top center` (célula do meio), `top` (as três colunas), `top span-left` (meio + esquerda).
6. **`position-try-fallbacks: flip-block, flip-inline`** tenta outras posições, da esquerda para a direita, quando a primeira transborda. Para casos próprios, `@position-try --abaixo { position-area: bottom; margin: … }` (submenu que vai para baixo em tela estreita).
7. **`anchor-size(width)`**: popover com a mesma largura do botão que o abriu. "Siga o líder": um só indicador que pula de âncora em âncora (scroll spy, marcadores de carrossel).
8. Em desenvolvimento: **consultas de âncora** (`container-type: anchored` + `@container anchored(fallback: flip-block)`) para virar a setinha do balão conforme a posição usada. Para **animar** a troca de posição, use `top`/`left` (ou lógicos), porque `position-area` ainda não interpola.

#### R13 — A couple of great anchor positioning use cases
Kevin Powell · 2026-01-28 · 20:01 · <https://www.youtube.com/watch?v=lXS2P3xtAUY> · **[LEGENDA AUTOMÁTICA]** (4.128 palavras)
- Capítulos: prender a outro elemento · `anchor-scope` · prender a mais de um elemento.

1. **Prender um selo a um "primo" no HTML** (a etiqueta, que está no bloco de texto, vai para o canto da imagem do cartão) **sem mudar a marcação** e sem número mágico: `anchor-name` na imagem, `position-anchor` no selo, `bottom: anchor(bottom)`, `right: anchor(right)`.
2. **Deslocamento com `calc()`:** `bottom: calc(anchor(bottom) + 8px)`, porque o valor da âncora é resolvido pelo navegador.
3. **Armadilha:** um `position: relative` num ancestral pode quebrar a âncora; o artigo de James Stuckey (OddBird) lista os efeitos colaterais.
4. **`anchor-scope`:** sem ele, vários cartões com o mesmo `anchor-name` fazem todos os selos irem para a **última** âncora. `anchor-scope: --product-image` no cartão limita o nome àquele cartão.
5. **Prender a duas âncoras ao mesmo tempo** (linha que liga o comentário às respostas num fio de conversa): `top: anchor(--comment bottom)` e `bottom: anchor(--reply center)`, num pseudo-elemento por resposta, com `anchor-scope` na própria resposta para cada linha parar na sua.
6. Arremate só com borda (lados transparentes) e `border-radius` no canto, sem imagem; e o mesmo pseudo-elemento pode animar de uma âncora para outra.

Citação: "anchor name, anchor scope" (Kevin Powell, ao corrigir o próprio erro)

#### R14 — The New selectedcontent HTML Element Changes Selects Forever
Web Dev Simplified (Kyle Cook) · 2025-02-18 · 5:46 · <https://www.youtube.com/watch?v=tNBufpGQihY> · **[LEGENDA AUTOMÁTICA]** (1.451 palavras)

1. **Select customizável só com HTML e CSS:** as `<option>` passam a aceitar HTML (bandeira, nome, detalhe), e o `<selectedcontent>` dentro do botão mostra o HTML da opção escolhida.
2. **Ligar:** `appearance: base-select` no `select` **e** no `::picker(select)` (a lista aberta). Sem isso, ou num navegador sem suporte, fica o `<select>` nativo comum: **melhoria progressiva de verdade**.
3. Estilo: `option` e `selectedcontent` em flex com espaço; `option::checkmark` (marca padrão, por acessibilidade) pode ser escondido e trocado por `option:checked` com fundo.
4. A API mudou de nome durante o desenvolvimento (`selectedoption` → `selectedcontent`, `::before` → `::checkmark`): na época do vídeo, só no Chrome Canary com flag. Confira o suporte atual antes de usar.

#### R15 — 20 Modern CSS Features You Should Know About
Joy of Code (Matia) · 2026-03-08 · 30:58 · <https://www.youtube.com/watch?v=KGc5DYl6Lbs> · **[LEGENDA AUTOMÁTICA]** (6.724 palavras)
- Capítulos: 22 recursos, na ordem do "CSS Wrapped 2025" do Chrome.

Passeio pelas novidades de 2025 do Chrome. Nem todas estão nos três motores; o autor lembra que muitas têm polyfill.
1. **Comandos declarativos:** `<button commandfor="d" command="show-modal">` abre `<dialog>` e popover sem JS; aceita comando próprio (`--confetti`) ouvido por evento `command`.
2. **`<dialog closedby="any">`**: fecha clicando fora ("light dismiss"); `closerequest` = só Esc.
3. **`popover="hint"` + `interestfor`**: dica e cartão de prévia que abrem com hover **ou foco** e não fecham os outros popovers; funciona também em link.
4. **Select customizável** (o mesmo do R14), agora com `::picker-icon`, `::checkmark` e HTML dentro de `<option>`.
5. **Carrossel só com CSS:** `::scroll-button()` (botões de verdade, focáveis, que se desabilitam no fim) e `::scroll-marker` (pontinhos estilizáveis, com `:target-current`); `scroll-snap-stop: always` para avançar um item por vez.
6. **`scroll-target-group: auto`** no sumário + `:target-current` = **"você está aqui" (scroll spy) sem IntersectionObserver**.
7. **Consultas de âncora** (`container-type: anchored`, `@container anchored(fallback: flip-block)`): a setinha do balão vira junto.
8. **Consultas de estado de rolagem** (`@container scroll-state(snapped: x)`, também `stuck` e `scrollable`).
9. **`sibling-index()` e `sibling-count()`**: atraso escalonado de entrada sem atributo por item; com `@starting-style`.
10. `scrollIntoView({container: 'nearest'})` rola só o carrossel, não a página; **grupos aninhados de View Transition** mantêm recorte e 3D; **`moveBefore()`** move vídeo ou iframe no DOM sem recarregar.
11. **`attr()` tipado** em qualquer propriedade (`attr(data-color type(<color>), red)`): nota em estrelas com máscara e `--percent`.
12. Evento `toggle` com `source` (saber se o banner de cookies fechou por "aceitar" ou "recusar"); **`text-box: trim-both cap alphabetic`** centraliza o texto do botão de verdade; `shape()` para `clip-path` responsivo.
13. **`if()`** (media, supports e style) e **`@function`** (função própria com argumento padrão: raio de canto que some perto da borda); sintaxe de intervalo (`>`, `<`) nas consultas de estilo; `stretch` como tamanho; **`corner-shape`** (squircle, scoop, notch, bevel) com `superellipse()`.

### 1.5 Desempenho percebido

#### R16 — Creating Fast-Feeling Web Apps (Øredev 2025)
Øredev Conference (Trung Vo, GDE em Angular e desempenho web) · 2025-12-04 · 40:15 · <https://www.youtube.com/watch?v=EtoHagQQPrI> · **[LEGENDA AUTOMÁTICA]** (6.560 palavras)

1. **Desempenho percebido** é a quarta frente, ao lado de tempo de carga, uso rápido e fluidez: se parece rápido, é rápido para quem usa. O exemplo é o elevador: um espelho e música resolveram a reclamação de "lento" sem mudar a velocidade.
2. **Spinner com atraso de 300 ms:** a resposta de ~200 ms com spinner **parecia** mais lenta ao chefe. Com um `setTimeout` de 300 ms, que é limpo quando a resposta chega antes, o spinner some do caso rápido e fica só para os ~5% lentos. O Spotify faz assim ao trocar de playlist.
3. **Espera longa (10–20 s): ocupe o tempo** com dicas ou texto de progresso que muda (o Lighthouse e a Emirates, com o avião voando). A animação de espera deve ser **rápida**: animação lenta reforça a lentidão.
4. **Dados em cache com uma biblioteca** (React Query, SWR): o difícil é invalidar, não guardar. `staleTime` de 30 s a 3 min evita refazer a mesma busca (voltar à lista, repetir o termo buscado, arrastar o controle de volta).
5. **Dado inicial vindo da lista:** ao abrir o detalhe, mostre o que a lista já tinha (`initialData`) e complete depois, para a abertura parecer instantânea.
6. **Atualização otimista:** o modal "aceito os termos" fecha **na hora** e o pedido segue em segundo plano. Se falhar, volta ao estado anterior com aviso. É o que todo chat faz ("enviando… / tentar de novo"). Em React 19, `useOptimistic`.
7. **Base psicológica (Maister, 1985):** tempo ocupado parece mais curto que tempo vazio; as pessoas querem começar logo. A espera mal tratada vira "lento", "chato", "confuso", "frustrante".

Citação: "occupied time will feel shorter than unoccupied time" (Trung Vo, citando a psicologia da espera)

#### R17 — Web Performance Meets Human Sciences (JNation 2025)
JNation (Matheus Albuquerque, Medallia; GDE em desempenho) · 2025-05-27 · 25:05 · <https://www.youtube.com/watch?v=6Z2QyUeZCXo> · **[LEGENDA AUTOMÁTICA]** (4.086 palavras)

1. **Velocidade não é um número só, e métricas de laboratório podem ser "hackeadas"** (o Lighthouse pode ser enganado). O que não se engana é o comportamento: tempo no site, rejeição, conversão, receita. A cadeia é contexto → experiência → comportamento → resultado.
2. **Viés de sobrevivência (o caso "Feather" do YouTube, 2012):** depois de deixar a página mais leve, as métricas **pioraram**, porque pela primeira vez gente da Ásia, da África e da Sibéria, que antes desistia em 20 min, conseguia carregar (em 2 min). Quem a lentidão expulsa nem entra na amostra.
3. **O que filtra pessoas sem a gente ver:** aparelho (o custo de processar 1 MB de JS em celular barato), banda (4G varia de ~6 a ~45 Mb/s entre países), **preço** (internet em casa custa ~45% da renda mensal em Moçambique, ~2% no Brasil, ~1% em Portugal), política (o firewall chinês perde pacotes de CSS e JS) e **acessibilidade**.
4. **Desempenho é acessibilidade:** leitor de tela depende do teclado; atraso de entrada, foco perdido por layout que pula, DOM enorme e reflow ferem os dois. A MDN trata desempenho como parte da acessibilidade.
5. **Memória da experiência:** efeito de posição serial (lembramos o começo e o fim) e regra do pico-fim. Retenção depende da primeira e da última página da jornada; conversão, da página **logo antes** da conversão.
6. **Percepção do tempo:** espelho no elevador; em Houston, levar a esteira de bagagem para mais longe (7 min andando, 1 min esperando) zerou as reclamações. Limites clássicos: 0,1 s (instantâneo), 1 s (fluxo de pensamento), 10 s (atenção); os 50 ms da "long task" vêm do modelo RAIL.
7. **Medir frustração sem perguntar:** cliques de raiva, rolagem aleatória e rápida (procurando o próximo passo), cursor "agitado" (ansiedade ou carga cognitiva). Correlacionar com Core Web Vitals (LCP × retenção, CLS × recarga) e com o resultado de negócio. Escolha a métrica que importa para o produto (na v0 da Vercel, o tempo até o campo de texto receber foco).
8. **Core Web Vitals são ponto de partida, não linha de chegada.** Reconhecer a demora ("está demorando mais que o normal") reduz a percepção negativa.

Citação: "Core Web Vitals are a better starting point than a finish line" (citando Tammy Everts)

#### R18 — Frontend Nation 2025: Creating fluent Frontend Experiences in an age of AI
Unlearn (Tejas Kumar, DataStax) · 2025-06-24 · 28:16 · <https://www.youtube.com/watch?v=-JjD6IbRrNM> · **[LEGENDA AUTOMÁTICA]** (5.031 palavras; demonstração ao vivo de código)

1. **Resposta gerativa bloqueante cresce com o texto:** um ensaio de 15 s deixa a pessoa olhando para nada. **Transmita (stream)** e mostre conforme chega; o tempo até aparecer algo cai muito.
2. **JSON comum não se lê pela metade** (`JSON.parse` de um pedaço falha). Use **NDJSON**, um objeto por linha: o servidor só envia quando a linha fecha, e o cliente desenha **um item da lista por vez**. Lista + detalhe é o padrão da web, e a lista é JSON.
3. **Interface gerada é JSON:** o DOM é objeto, então um modelo pode transmitir componentes (o AI SDK da Vercel faz isso; o ChatGPT desenha o cartão do clima).
4. **Busca em linguagem natural** ("filmes com protagonista feminina forte") acha o que a busca por palavra-chave da Netflix não acha.
5. **Suporte que entrega a ação, não instruções:** em vez de "clique aqui, depois ali", o próprio formulário de redefinir senha aparece na conversa.
6. **Tese (opinião dele):** a interface de chat é mais acessível por natureza (voz para quem não vê, texto para quem não ouve), e com MCP "qualquer coisa com API ganha outro front-end". Ele expõe um fluxo do Langflow como servidor MCP e o Claude Desktop marca um workshop na agenda.
7. [INFERÊNCIA] A conclusão "o site vai acabar" é dele e contraria a linha da base: IA em segundo plano, não troca de tela por chat (doc 28 S15, regra de IA do sistema de design de um produto real). O que se aproveita: **stream de listas**, **resposta que vira ação** e **API limpa** para que agentes usem o produto.

### 1.6 Design systems, tokens e o Figma de 2026

#### R19 — DTCG W3C release and adapting design systems for multiple brands (Schema by Figma 2025)
Figma (Kaelig Deloumeau-Prigent, copresidente do grupo de tokens do W3C; Chad Bergman, Figma) · 2025-11-10 · 20:45 · <https://www.youtube.com/watch?v=XI8cjfw8rt8> · **[LEGENDA AUTOMÁTICA]** (2.939 palavras)
- Capítulos: o padrão de tokens · variáveis no Figma · nova interface · coleções estendidas · multimarca em escala · migração.

1. **Primeira versão estável da especificação de design tokens** do grupo de comunidade do W3C (DTCG), depois de cinco anos e três rascunhos: JSON pronto para produção, API estável para ferramentas e plugins e **interoperabilidade** entre ferramentas, **sem prender a um fornecedor**.
2. **O Figma importa e exporta variáveis no formato da especificação**, nativamente: exporta um JSON por modo (ou a coleção inteira em .zip); importa criando variáveis numa coleção vazia, atualizando valores num modo existente ou gravando só as diferenças numa coleção estendida.
3. **Coleções estendidas (multimarca):** a marca filha **herda** estrutura e modos (claro, escuro, alto contraste) da coleção raiz e **só sobrescreve o que muda** (a cor da marca).
4. **Regra dos 10:** até 10 marcas, extensões **no mesmo arquivo** (manutenção central, a mudança propaga na hora); acima disso, em **arquivos separados**, de modo que cada time é dono da sua extensão.
5. **Migração** de "cada marca é um modo" para extensões, em seis passos: exportar os valores das outras marcas, apagar os modos de marca, criar a extensão, importar (vira sobrescrita), aceitar a atualização da biblioteca e reaplicar o modo nas telas. Os IDs das variáveis se mantêm, e é isso que importa.
6. Interface nova de variáveis em tela cheia; coleções assinadas visíveis (só leitura, mas copiáveis, exportáveis e extensíveis); `swap library` passa a trocar variáveis.

Citação: "we shouldn't still be copy pasting values across our design tools" (Kaelig)

#### R20 — Design systems anarchy ft. Lauren LoPrete (Mercury) | Config 2026
Figma (Lauren LoPrete, chefe de fundações de design da Mercury; antes Expedia, Dropbox e Cash App) · 2026-07-01 · 21:38 · <https://www.youtube.com/watch?v=lY3dhHTJGWQ> · **[LEGENDA AUTOMÁTICA]** (2.865 palavras)
- Capítulos: raízes faça-você-mesmo · porteiro do sistema · o punk aplicado · Gilman · Haçienda · CBGB · uma cena, não um sistema.

1. **O time de design system virou porteiro**: prometemos velocidade e passamos anos dizendo o que não pode. Com IA e cortes, o instinto é apertar o controle, e ela propõe o contrário.
2. **"A IA é a nossa fotocopiadora":** como no punk, qualquer um (pessoa ou agente) pode produzir. A pergunta é que cena se constrói com isso.
3. **O sistema é o lugar do show, e os times de produto são as bandas.** O sistema não escolhe o repertório; garante que soe bem.
4. **Lição do 924 Gilman** (casa aberta e sem fins lucrativos em Berkeley): **princípios explícitos e poucos**, à vista, e depois sair do caminho. Barreira baixa para contribuir. Dois princípios da Dropbox: "seja dono do produto, não do sistema" e "confie nos parceiros para usar as ferramentas de jeitos que não prevemos".
5. **Lição da Factory Records e da Haçienda:** **o ofício não se negocia** e **mostra, não diz**. A documentação caprichada é o argumento de qualidade e atrai quem se importa com ofício.
6. **Lição do CBGB:** poucas regras firmes (traga seu equipamento, toque música original), o resto livre. Bandas que se ouviam no mesmo palco inventaram gêneros novos. Quem experimenta fora do sistema é um **sinal** a ouvir, não um desvio a punir.
7. **Baixe o piso, suba o teto:** confiança traz gente; ofício mostra o alvo; a fuga do padrão é o ponto.

Citação: "Your system is the venue." (Lauren LoPrete)

#### R21 — Everyone's still eating: building Notion's design system | Config 2026
Figma (Tamara e Shauna, time de design system da Notion) · 2026-07-01 · 20:53 · <https://www.youtube.com/watch?v=u7_Qof3AJ1g> · **[LEGENDA AUTOMÁTICA]** (3.661 palavras)
- Capítulos: o jantar · problemas do jeito antigo · fundações · migração · IA e automação · lições · fazer valer o padrão · cultura.

1. **"Não precisamos de design system, o capricho está no DNA"** funcionou até o crescimento: tooltip torto, anel de foco cortado, componentes com props contraditórias, vários "final_v5", estilo em objetos JS inline (sem `:hover`). Migrar foi **"trocar a toalha com todo mundo jantando"**.
2. **Design system = conjunto de decisões compartilhadas**, com dono, comunicação e processo de mudança. Começaram pelas fundações: cor, tipo, ícones.
3. **Cor:** várias gerações convivendo (hex fixo → claro/escuro → semânticos incompletos). O sistema novo tem **os mesmos tokens em toda paleta** e **versão translúcida de cada cor opaca**, o que deixa o alto contraste a um mapeamento de distância.
4. **Ícones:** milhares de duplicados com traço e caixa diferentes foram redesenhados por uma pessoa num conjunto próprio. Scripts sincronizam Figma → código: SVG otimizado, **RGBA → OKLCH**, texto em `rem`.
5. **IA na migração:** os agentes escrevem o plano, o time revisa e o agente executa as **trocas mecânicas**, verificadas por tipos e testes. Falham no **perceptivo** (comparar cores, ícone mal posicionado na caixa). Claude Code + MCP da Notion criaram rastreadores de descontinuação (529 ícones usados uma vez só). Uma ferramenta de **regressão visual que reproduz cliques reais** (Meticulous) checou cada PR automático.
6. **Lição:** a migração é uma cadeia de passos pequenos e implícitos. Explicitar os passos permite decidir o que vai para IA, para colega ou para a própria mão.
7. **Fazer valer o padrão, do ignorável ao inevitável:** documentação e anúncios → `@deprecated` e alerta de lint → **"catraca"** (arquivo com a contagem de usos do padrão antigo, que **só pode cair**; se subir, o PR é bloqueado por um bot).
8. **Agentes não leem o Slack nem o sublinhado amarelo** e contornam as regras: o lint barrava `style`, e o agente aplicou o estilo por `ref`. Só o inevitável vale para humanos **e** agentes. "Faça o jeito certo ser o jeito fácil."

Citação: "Your design system has to enforce itself." (Notion)

#### R22 — Figma deep dive: Agentic workflows and the MCP | Config 2026
Figma (Jake, Developer Advocacy) · 2026-06-26 · 32:17 · <https://www.youtube.com/watch?v=D5WUW9X_-L0> · **[LEGENDA AUTOMÁTICA]** (5.015 palavras)
- Capítulos: incerteza · rendição cognitiva · intenção clara · desenvolvimento guiado por especificação · Code Connect · *hyper tokens* e esquema · implantar expertise · FigJam como interface · orquestrar agentes · do sonho à realidade numa noite.

1. **Rendição cognitiva:** adotar o julgamento do LLM como seu, sem validar. **A IA acelera a execução, não a clareza.** O polimento enganava como sinal de cuidado: antes, chegar a alta fidelidade exigia decidir; agora, o resultado polido é feito de médias.
2. **Intenção clara na frente** ("imperativo da consideração"). O white paper de agentes do Google é citado: vibe coding barato gera atrito alto de manutenção; investir antes em APIs, camadas determinísticas e contexto estruturado.
3. **Design é especificação, e o design system é linguagem precisa:** valores crus → tokens (claro e escuro no mesmo nome) → componente ("Button primário"). **Contexto preciso faz o agente escrever mais do código total, com menos código e menos IA.** Contexto verboso (a tabela descrita como React + Tailwind em fonte 7) é a "enciclopédia do queijo" para pedir um sanduíche.
4. **Code Connect** (via MCP): para cada componente do Figma, o trecho de código **de produção** (o `<Table>` do projeto, com dados vindos da camada de dados), com rótulo de exemplo e handler stub para lembrar que é representação.
5. ***Hyper tokens*:** a camada entre token e componente; **fragmentos de estilo com nome** (como os estilos de texto do Figma, mas para forma, layout, superfície, movimento). Um **esquema único e tipado** (tokens DTCG + estruturas + receitas) **compila de forma determinística** biblioteca do Figma, ícones, CSS base, componentes (Svelte), Storybook, Code Connect, regras e skills [estudo em andamento na Figma].
6. **Skills implantam a expertise, não a substituem.** Editar markdown gerado por agente é como editar código minificado: mantenha uma **fonte de contexto** (ele usa um FigJam) e deixe **cada agente compilar a sua skill** a partir dela, com um "dever de casa" (gerar 3 Code Connects e comparar com o gabarito) antes de escrever a skill.
7. **FigJam como painel de controle de agentes:** o prompt fica numa seção; o agente divide o trabalho em planos para subagentes, escreve os planos no FigJam para revisão e devolve o progresso ali. Quando a sessão fica longa, ele grava o contexto no FigJam para outro agente continuar.

Citação: "AI accelerates execution, not clarity." (Jake, Figma)

#### R23 — Figma deep dive: Make | Config 2026
Figma (Laura e Brett, Design Advocacy) · 2026-06-26 · 29:33 · <https://www.youtube.com/watch?v=q_-udq6jXpw> · **[LEGENDA AUTOMÁTICA]** (5.557 palavras)
- Capítulos: o Make · design systems · diretrizes para IA · regras legíveis por máquina · montar e testar um *Make kit* · templates · automação · governança.

1. **Código de protótipo ≠ código de produção:** o protótipo quer velocidade e poucas dependências; mesmo assim pode usar o design system de produção como **pacote npm** (público ou no registro privado do Figma, que o LLM consegue gerar a partir da biblioteca).
2. **Biblioteca, *Make kit* e template:** o kit é a representação em código dos componentes **mais as diretrizes de uso**; o template é o ponto de partida pronto, que poupa tempo e créditos.
3. **Diretrizes em markdown, modulares**, porque o modelo lê "o primeiro e o último parágrafo, como a carta da companhia de energia". Fora fundações, componentes e layout, três arquivos-chave:
   - **guidelines** (a porta de entrada): o caráter do produto (densidade, superfícies, elevação) e **a ordem de leitura** dos outros arquivos;
   - **discovery**: onde achar componentes, código, histórias, documentação e ícones, e **como verificar**; isso evita componente, prop e ícone inventados;
   - **setup**: os imports de CSS, providers, tema e build exatos; sem eles, a renderização sai errada ou quebra.
4. **Converter as diretrizes humanas** (as do SAP Fiori) em diretrizes para máquina levou cerca de 42 minutos com um LLM, mais **skills que conferem se o markdown é fiel à fonte**. Depois, refinar com engenharia e produto.
5. **Testar o kit com uma tela realista**, não com "faça um botão", e rodar uma **skill de conformidade** que confere cada componente e dá nota (4,7 de 5 contra o limite de publicação de 3,8). Na ferramenta de inspeção, componente de verdade aparece com contorno roxo.
6. **Templates por página-padrão** (os *floor plans* do SAP), testados **só com prompt**, sem referência visual, para estressar o kit. Incluem uma **tela de boas-vindas** (o que é o template, o que pode mudar, que recursos há; ideia aprendida com a Atlassian) e um **painel de presets**: prompts prontos que trocam página-padrão ou tema num clique.
7. **Governança:** a documentação passa a incluir diretrizes e skills; atualizações no kit descem para os templates e arquivos que o usam; testar cedo e muito com o time.

### 1.7 IA que gera interface e imagem (Nano Banana, Stitch, Antigravity)

#### R24 — 5 Ways Nano Banana Pro Transforms Your UX/UI Design Workflow
Lukas Margerie · 2025-12-09 · 11:34 · <https://www.youtube.com/watch?v=jfS5gLypg3Y> · **[LEGENDA AUTOMÁTICA]** (2.401 palavras) + **[OBSERVADO: 30 quadros de 03:20–04:40]**, extraídos na VM do Colab com `vm.sh quadros`
- Capítulos: o que o Pro tem de especial · acesso pelo Google AI Studio · otimização de UX com anotação visual · maquetes · localização · acessibilidade · miniaturas em lote.

1. **Acesso "original":** Google AI Studio (playground), com chave de API e uso cobrado por requisição; o autor achou "mais caro que outras APIs, mas não muito" [NÃO CONFIRMADO: preço não conferido].
2. **Crítica de UX desenhada:** captura de tela + "desenhe por cima desta imagem e anote melhorias de UX". **Nos quadros de 4:04 a 4:17**, a tela original fica intacta, com **caixas e setas vermelhas e notas curtas** por cima: deixar o estado ativo visível, sidebar recolhível, simplificar cartões, explicar o controle de "temperatura" com tooltip. Numa página sazonal da Instacart: informação da loja, avaliações, opções de cor e tamanho.
3. **A anotação vira entrada do gerador de UI:** a imagem anotada vai para outra ferramenta (Magic Path), que aplica as melhorias na tela recriada.
4. **Maquete realista do produto em uso:** a captura colocada num monitor sobre mesa de madeira ou num tablet de capa reforçada, segurado por um operário de luvas sujas, sem alterar o design da tela.
5. **Localização:** "versão em japonês seguindo princípios de design japoneses" mantém estrutura e navegação e muda layout e ornamentos. Serve como **inspiração, não como regra cultural** [INFERÊNCIA].
6. **Acessibilidade apontada na imagem:** rótulo da busca, do ícone do carrinho e das setas do carrossel ("anterior", "próximo"). É o mesmo fluxo do item 2.
7. **Série consistente** (miniaturas de curso): editar uma base trocando só fundo, logo, texto e expressão.

#### R25 — JSON Workflow with Nano Banana Pro: The Best Way to Create AI Consistent Characters
AI Edge Mastery · 2025-12-28 · 2:56 · <https://www.youtube.com/watch?v=xYFpT-Cezfo> · **[LEGENDA]** (manual, 465 palavras)

1. **Prompt corrido mistura tudo** (personagem, roupa, cena, câmera), e o modelo muda o que não deveria.
2. **Prompt em JSON separa os papéis** e diz o que fica fixo e o que pode variar. Não é preciso para imagem única, mas é melhor para série e consistência.
3. Fluxo: um "Gem" do Gemini (assistente próprio, gratuito) converte uma descrição simples em JSON estruturado → JSON + **imagem de referência** (trava rosto, cabelo, olhos) → Nano Banana Pro.
4. Confirma o formato de pedido do kit (`04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md`) e o *lock* do Prompt-Lens: o que é fixo vem dito, e a mudança vem isolada.

#### R26 — Google just changed the future of UI/UX design... (Google Stitch)
Fireship (The Code Report) · 2026-03-19 · 4:50 · <https://www.youtube.com/watch?v=qaB5HF4ax9M> · **[LEGENDA AUTOMÁTICA]** (971 palavras; tom de humor; o fim é publicidade do Clerk)

1. **Stitch** (Google) é uma tela infinita de "vibe design": em vez de wireframe, descreve-se o produto, a sensação e o público, ou se passa captura ou URL de referência, e ele gera telas de app e site.
2. **As telas são componentes editáveis** (não imagem estática como a do Nano Banana), responsivas, viram **protótipo interativo** com fluxo simulado e exportam para o Figma.
3. **Conversa por voz** com o Gemini dentro do Stitch para iterar uma tela.
4. **`design.md`:** a partir de uma URL, o Stitch **extrai um design system** e o exporta em **markdown**, usável em outros projetos e por outros agentes (Claude, Codex) para manter a consistência.
5. Comentário do autor: as ferramentas de CSS utilitário perdem valor quando "monte um dashboard limpo" substitui as classes; a Tailwind demitiu boa parte do time no início de 2026 [NÃO CONFIRMADO].
6. Limite: **funcionalidade de verdade** (login, permissão, cobrança) não sai da ferramenta de design.

#### R27 — Google Stitch, is it any good?
Jesse Showalter · 2026-05-29 · 20:42 · <https://www.youtube.com/watch?v=r1sAC1zC3dQ> · **[LEGENDA AUTOMÁTICA]** (4.109 palavras; tem trecho patrocinado pelo Mobbin)

1. **Fluxo:** prompt → **plano** (home, coleção, produto, editorial) para aprovar → **guia de estilo** gerado primeiro (cores, tipografia, botões, como um *style tile*) → telas na tela infinita, consistentes com ele.
2. **Não é o Figma:** sem painel de camadas nem de propriedades. Edição por seleção, marcação, texto ou IA num trecho. Serve para **vencer a página em branco**.
3. **Responsivo de fábrica** (largura máxima, prévia em celular e tablet), mas **a tipografia não se adapta ao celular**: precisa ser pedida ou ajustada depois.
4. **Ações sobre a prancheta:** protótipo instantâneo (hover e animação funcionam, setas nem sempre), variações com "intensidade" (refinar, explorar, reimaginar) e eixos (layout, imagem, fonte, texto), **estados que faltam**, versão mobile e **mapa de calor preditivo** (feito por IA; ele mesmo duvida da precisão).
5. **Saídas:** AI Studio, Figma (cola com as camadas), .zip, **MCP**, Lovable. A ferramenta se assume como **começo**, não como fim do processo.
6. **Três usos que ele faria:**
   - conceitos rápidos;
   - **variações sobre um design já existente**, com captura + PRD + `design.md` escritos pelo Claude: chegou "bem perto" da tela real de um cliente, e então gerou layouts alternativos para levar ao cliente;
   - um **prompt muito detalhado** de terceiros, que deu um resultado "B− ou C+".
7. Tudo volta ao Figma para encaixar no design system de componentes do cliente.

#### R28 — Google Stitch + AntiGravity: Build AI Websites FREE (Full Workflow)
Eric Tech · 2026-02-24 · 24:38 · <https://www.youtube.com/watch?v=SK_sSNyJ758> · **[LEGENDA AUTOMÁTICA]** (5.753 palavras; trechos patrocinados pela TestSprite)
- Capítulos: o processo em 3 passos · usar o Stitch · inspiração · MCP do Stitch · skills do Stitch · avaliar a UI · melhorar o prompt · maquete pelo MCP · converter para React · resultado.

1. **Design primeiro, código depois** (ele chama de desenvolvimento guiado por especificação): avaliar a página atual → desenhar no Stitch → aprovar a maquete → converter em componentes.
2. **MCP do Stitch no Antigravity** (menu de servidores MCP; chave de API criada nas configurações do Stitch): o agente **manda ao Stitch** o contexto do projeto, as marcas e as diretrizes, e **traz de volta** o design aprovado para implementar. Funciona nos dois sentidos.
3. **Skills do Stitch** (`google-labs-code/stitch-skills`): extrair design system de um projeto (`design.md`), **converter a tela em componentes React**, manter estilo entre páginas, **melhorar o prompt** antes de mandar ao Stitch, adaptar ao shadcn/ui, Remotion para vídeo.
4. **Passo 1, avaliar:** uma skill própria ("arquiteto de landing page") confere hero (título, subtítulo, CTA, sinais de confiança), transformação, valor, prova social, CTA secundário e rodapé, e aponta lacunas. Comentários inline no documento do Antigravity permitem perguntar sobre um termo ("o que é *eyebrow*?").
5. **Passo 2, uma seção por vez:** gerar o prompt detalhado de **uma** seção (a de "problema → agitação") dá mais precisão que redesenhar a página inteira.
6. **Passo 3, implementar com plano:** a skill de React gera um plano de implementação, o agente executa e o resultado sai fiel à maquete (fontes, cores, imagens). Repetir seção a seção.
7. **Ciclo maior:** contexto e copy → Stitch → pesquisa de componentes → implementação → **agentes em paralelo revisando desktop, mobile e SEO** → analytics e A/B → volta ao começo.
8. [INFERÊNCIA] Os números de "prova social" da página de exemplo (por exemplo, "mais de 200 empresas") são do produto do autor; o fluxo não verifica se a prova é verdadeira. Esse é o ponto que o kit da base proíbe inventar.

#### R29 — Claude Code + Nano Banana 2 = Insane $10,000 Websites
Jack Roberts · 2026-03-11 · 22:48 · <https://www.youtube.com/watch?v=TZUTe7s11-I> · **[LEGENDA AUTOMÁTICA]** (6.081 palavras; tom de "fique rico"; recursos atrás de uma comunidade paga)
- Capítulos: identidade da marca · geração de assets · vídeo · construir o site · hospedagem e domínio · replicar sites · SEO e várias páginas.

1. **Fluxo em cinco passos:** extrair a identidade da marca (o *branding* do Firecrawl: cores, fontes, logos) → gerar assets com o Nano Banana 2 → vídeo de transição → site com uma skill → publicar (GitHub + Vercel pelo MCP, no Antigravity com Claude Code).
2. **"Scroll stopper":** duas imagens, a montada (a van fechada) e a **"explodida"** (a carga voando), geradas com a primeira como **referência** da segunda. Um modelo de vídeo interpola entre o primeiro e o último quadro, e a rolagem controla o vídeo.
3. **Dicas de geração:** 16:9, **pelo menos 2K** ("1K parece PowerPoint de criança"), **4 variações** para escolher, **fundo branco limpo, sem nada tocando as bordas** (para encaixar na página); a primeira tentativa ignorou o logo.
4. **Skills** para escrever o prompt das imagens e montar o site, mais uma skill de **auditoria de SEO** (nota, problemas por página, plano de ação). Páginas novas "no mesmo design", com título único, meta description, OG, canonical e JSON-LD.
5. **Antipadrões a não copiar** [INFERÊNCIA]:
   - **baixar o HTML de um site de terceiros** para "replicar a estrutura" (direitos e licença do código, METODO §17);
   - **usar a marca e o logo de uma empresa sem relação** para "vender o site" a ela;
   - vídeo de 7 s em autoplay como peça central, sem medir o LCP no celular nem oferecer reduced motion (veja R02, R03 e R10).
6. O que se aproveita: **par início/fim gerado com referência** para transições (com fallback estático), **fundo limpo sem tocar as bordas** e **variações** antes de escolher.

### 1.8 Toque e celular

#### R30 — Fitts's Law in Touchscreen UX (Why Mobile Design Rules Are Different)
Khushi Darbar · 2025-12-16 · 6:27 · <https://www.youtube.com/watch?v=XcyVnia0F_4> · **[LEGENDA AUTOMÁTICA]** (1.250 palavras; resume a pesquisa de Steven Hoober)

1. **A "zona do polegar"** (o arco verde confortável para uma mão) virou dogma, e o próprio Steven Hoober, que ajudou a criá-la, revisou a ideia com dados.
2. **Fitts no mouse:** perto e grande = rápido; as bordas e os cantos são "mágicos" porque o cursor para neles. **No toque isso se inverte.**
3. **Pesquisa de Hoober:** mais de **120 milhões de toques reais**. Menos da metade das pessoas segura o celular com uma mão só a cada momento; a pegada muda o tempo todo (aninhar e apontar com a outra mão, dois polegares, apoiado).
4. **O centro é a área mais tocada e mais precisa**; as pessoas rolam o item até o meio antes de tocar.
5. **Regra nova:** conteúdo e ações principais **no centro**; ações secundárias (abas, busca) **nas bordas**; **cantos** só para o que é raro (configurações).
6. O vídeo diz que o tamanho do dedo "não importa" para a precisão da tela capacitiva [NÃO CONFIRMADO, e contrário à base: a WCAG 2.5.8 pede alvo mínimo de 24 × 24 px, e a precisão menor nas bordas também pede alvos maiores lá; INFERÊNCIA a partir do próprio argumento do vídeo].

---

## 2. Síntese por tema

### 2.1 Escrita e landing page
- **A palavra é material de design**, organizada como o design system: voz e tom → termos e verbos → padrões de conteúdo (R01). Isso confirma o glossário e a rubrica de erro que um produto real já aplicou.
- **O título diz o trabalho, não a visão**, e a imagem do produto confirma; com IA, ela vira o motivo para trocar, não o título (R02, R03). Benefício no título e o "o que é" no subtítulo (R04).
- **Uma frase igual em todo lugar:** título da página, meta description, JSON-LD, `llms.txt` e cabeçalho. Buscadores e IA montam a descrição a partir dessas fontes (R02, R03).
- **Primeira dobra:** benefício, o que é, prova, botão, o que tira o medo, imagem (R04). Prova **verificável** (fonte, nome, foto), nunca logo repetido (R04).
- **Preço:** "a partir de" no autosserviço; duração do teste dita; faixas simples com um destaque; anual por padrão com o desconto escrito; **definir a unidade no ponto da decisão**; colunas na primeira dobra com fonte legível (R05).

### 2.2 Pesquisa, teste e IA na avaliação
- **Achado que não muda decisão é teatro** (R06). O achado se entrega como decisão, evidência e próximo passo.
- **SEQ depois de cada tarefa e SUS no fim** do teste (R07).
- **A IA que "avalia UX" acerta de 20% a 70%,** e não dá para separar os acertos dos erros (R08). A arquitetura que chegou a 95% é **o LLM só classifica o padrão e regras escritas por gente julgam**, com observabilidade para um humano ver o erro na hora (R08). [INFERÊNCIA] É o desenho certo para o agente de otimização desta base (`06_agente/`).

### 2.3 Acessibilidade na prática
- **Avaliar com pouco tempo é escolher bem:** para quê, para quem (o relatório muda), amostra por template, componente e jornada, ciclos curtos (R09).
- **Acessibilidade e Core Web Vitals quebram juntos:** carrossel, animação ao rolar, modal tardio, `div` no lugar de `button`, imagem de fundo no hero, embed sem fachada (R10, R17).
- **Testes de 1 minuto para qualquer pessoa:** título, `alt` pelo contexto, cabeçalhos em ordem, contraste em todas as larguras, zoom de 200%, teclado, rótulo visível, pausa no que se move, legenda (R11).

### 2.4 CSS de interação
- **Anchor positioning** substitui o JS de tooltip, popover e menu: `position-area`, fallbacks, `anchor-scope`, várias âncoras (R12, R13). **Ainda "limitado" no Baseline** [MEDIDO: webstatus.dev, 2026-10-24]: só como melhoria, com posição de reserva.
- **Select customizável** (`appearance: base-select`, `<selectedcontent>`) cai no `<select>` nativo sem suporte (R14, R15). Também "limitado" (sem Firefox).
- **CSS de 2025** (R15): comandos declarativos (Baseline recente desde 2025-12), `sibling-index()` e `sibling-count()` (Baseline recente desde **2026-08-18**), carrossel e scroll spy só com CSS, `if()`, `@function`, `corner-shape` (todos "limitados").

### 2.5 Desempenho percebido
- **Rápido é o que parece rápido:** spinner só depois de 300 ms; espera longa ocupada com progresso que muda; cache com tempo de validade; dado inicial vindo da lista; atualização otimista com reversão (R16).
- **Medir o que não se engana:** comportamento e resultado, além do laboratório. Viés de sobrevivência (quem a lentidão expulsa não aparece). Pico e fim da jornada. Reconhecer a demora (R17).
- **Lista gerada por IA chega item por item** (NDJSON), nunca bloqueada até o fim (R18).

### 2.6 Design systems na era dos agentes
- **Tokens DTCG estáveis** (out./2025) e importação e exportação nativas no Figma; multimarca por **herança com sobrescrita** (R19).
- **O sistema é o palco, não o porteiro:** poucos princípios explícitos, ofício visível, quem experimenta fora é sinal (R20).
- **O padrão tem de se impor sozinho:** do documento (ignorável) ao lint, à **catraca** e ao bloqueio do PR (inevitável). Agentes contornam o que é só aviso (R21).
- **Contexto preciso faz o agente escrever melhor e menos:** Code Connect, tokens, fragmentos de estilo nomeados; skills compiladas de uma fonte mantida por gente (R22).
- **Diretrizes para máquina em três arquivos-chave:** guidelines (caráter e ordem de leitura), discovery (onde achar e como verificar) e setup (imports exatos), mais uma **skill de conformidade com nota** antes de publicar (R23).

### 2.7 IA que gera interface e imagem
- **Gerar rascunho é barato; decidir continua sendo nosso:** "a IA acelera a execução, não a clareza" (R22); o Stitch serve para começar e variar, não para terminar (R26, R27).
- **`design.md`** virou o formato de troca entre ferramentas de design por IA (Stitch, Claude, Codex) (R26, R27). Ele não substitui tokens e componentes de verdade [INFERÊNCIA].
- **Uma seção por vez, com plano e skill de conversão** dá mais fidelidade que "redesenhe a página" (R28).
- **Nano Banana:** crítica de UX anotada sobre a captura (R24, observado), maquete realista do produto em uso (R24), **pedido em JSON + referência** para manter a consistência (R25), par início/fim para transição (R29).
- **Antipadrões** que os próprios vídeos mostram: copiar o HTML de site de terceiros e usar marca alheia (R29); prova social de exemplo sem verificação (R28).

### 2.8 Toque
- **A "zona do polegar" foi revista pelo próprio autor:** a pegada muda o tempo todo e o centro é o ponto mais preciso. Principal no centro, secundário nas bordas, raro nos cantos (R30). O tamanho do alvo continua importando (WCAG 2.5.8), ao contrário do que o vídeo sugere.

### 2.9 Onde o Nano Banana e o Antigravity entram, tema por tema
> Pedido do humano: para tudo o que foi estudado, como usar o Nano Banana (no Antigravity) para gerar vetores, imagens e
> componentes. O kit está em [`04_recursos/toolkits/geracao-de-imagens/`](../../04_recursos/toolkits/geracao-de-imagens/README.md).

| Tema | O que gerar | Como (kit) | O que não gerar |
|---|---|---|---|
| Escrita e landing (R01–R05) | variações de **direção de arte** do hero (3–4) antes do código; recorte 16:9 e 4:5 do mesmo hero; fundo de OG | `MODELOS_DE_PROMPT.md` §1, §1-bis, §3; `imagem_para_web.sh` | título, preço e CTA dentro da imagem; "logos de clientes" |
| Pesquisa e avaliação (R06–R08) | **crítica de UX anotada** sobre a captura (caixas e setas), como **lista de hipóteses** para revisar | prompt "draw over this screenshot and annotate…" (R24) com a captura a 375 px e a 1440 px | aplicar a crítica direto: é julgamento de IA sem precisão medida (R08) |
| Acessibilidade (R09–R11) | anotação de problemas visuais (contraste de texto sobre imagem, rótulos que faltam) como **triagem** | idem, e depois o axe e o teclado decidem | "versão acessível" gerada: acessibilidade é código, não imagem |
| CSS de interação (R12–R15) | diagramas explicativos curtos (posição da âncora, grade 3×3 do `position-area`) para documentação | `MODELOS_DE_PROMPT.md` §6, depois refeito em SVG | demonstrações: o CSS real é a demonstração |
| Desempenho percebido (R16–R18) | ilustração leve de espera longa (estado "processando") **vetorizada** | §2 + `vetorizar.py` + SVGO | vídeo ou imagem pesada na primeira dobra (R02, R03, R10) |
| Design systems (R19–R23) | **ícones de rascunho** para vetorizar e redesenhar à mão; ilustrações de estado vazio no estilo do sistema | §2-bis + `vetorizar.py --cores 2`, `currentColor` | conjunto oficial de ícones gerado por IA (consistência, R21) |
| IA que gera UI (R24–R29) | maquetes de direção com a captura atual e os tokens como referência; série consistente com a capa como referência de estilo | §4 + bloco de marca (§0) + `agente_gerenciado.py` ou workflow `/gerar-asset` no Antigravity | entregar a maquete como especificação; marca de terceiros (R29) |
| Toque (R30) | — | — | — |

---

## 3. Checklist (complementa os docs 18, 21, 24, 26 e 28)

**Escrita e landing**
- [ ] A mesma frase do "o que é" aparece no `<title>`, na meta description, no JSON-LD, no `llms.txt` e no cabeçalho (R02, R03).
- [ ] O título da landing diz o trabalho que o produto faz; a imagem confirma (R02, R03).
- [ ] Unidade ou termo ambíguo tem a explicação **ao lado**, no ponto da decisão, não só no FAQ (R05).

**Pesquisa e IA**
- [ ] Todo achado registrado diz a decisão em jogo, a evidência e o próximo passo (R06).
- [ ] Teste de usabilidade: SEQ (1–7) depois de cada tarefa, SUS no fim (R07).
- [ ] Ferramenta de IA que "avalia UX" só entra com taxa de acerto documentada; a saída é hipótese, não correção (R08).

**Acessibilidade e desempenho**
- [ ] A amostra da avaliação tem um exemplo de cada template, de cada componente interativo e de cada jornada crítica (R09).
- [ ] Nada de carrossel automático, animação ao rolar, modal tardio ou embed sem fachada na primeira dobra (R10).
- [ ] As 9 checagens rápidas do W3C passam em toda tela nova (R11).
- [ ] Spinner só depois de 300 ms; espera acima de 10 s com texto de progresso; demora reconhecida (R16, R17).

**CSS de interação**
- [ ] Anchor positioning, select customizável, `popover="hint"` e `closedby` só como melhoria, com o comportamento de reserva testado sem eles (R12–R15) [MEDIDO: Baseline "limitado" em 2026-10-24].

**Design system e agentes**
- [ ] Padrão descontinuado tem contagem com catraca (só pode cair) e bloqueio no CI (R21).
- [ ] Há diretrizes para agentes em três arquivos (caráter, onde achar, setup) e uma checagem de conformidade (R22, R23).
- [ ] Imagem gerada: pedido JSON registrado, SynthID anotado, AVIF/WebP com `srcset`, `alt` pela função (kit de imagens §5–§6).

**Toque**
- [ ] A ação principal fica no centro do fluxo; cantos só para o raro; alvos com pelo menos 24 × 24 px (R30, WCAG 2.5.8).

---

## 4. Lições gerais para qualidade contínua, agentes de design e telas de espera (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico e abria com o
> inventário do que o produto já tinha, o backlog e uma contagem feita no código dele ("74 ocorrências de
> 'inválid…/incorret…'", [MEDIDO] só naquele repositório). O MANIFESTO §3 proíbe estudo "para um cliente". Ficam as
> recomendações, com os vídeos-fonte (R02–R30), escritas para qualquer produto com sistema de design, QA em CI e
> agentes de design. A contagem do produto foi trocada pelo método (contar por padrão proibido, guardar o número).
> Antes/depois no MD de execução da frente F.

### (a) Ferramentas e rotinas
1. **Catraca de padrões no CI** (R21): um script de QA conta, por padrão, as ocorrências que o sistema de design proíbe e guarda os números num JSON versionado. Se algum número **subir**, o PR falha; se cair, o arquivo é atualizado no mesmo PR. Primeiros padrões:
   - "inválid…/incorret…" em mensagens de erro (contar com `grep -c` e registrar o número inicial de cada produto);
   - `type="number"` em campo de código;
   - cor literal fora do arquivo de tokens;
   - `outline: none` fora dos utilitários.

   Vale para pessoas **e** agentes, que contornam aviso mas não contornam teste.
2. **Avaliação por IA no formato "classifica, não julga"** (R08), para quando um agente revisar telas:
   - o agente só **descreve o padrão** que vê ("erro abaixo do campo", "três primários na tela");
   - a decisão de certo ou errado vem do **sistema de design escrito**;
   - antes de confiar, medir a taxa de acerto do agente em 10 telas já revisadas por gente.
3. **SEQ e SUS na sessão manual de acessibilidade e usabilidade** (R07), complementando a matriz de tarefas do doc 24 (a)1: depois de cada tarefa (entrar com 2FA, criar um registro, ver uma lista, enviar documento) a pessoa dá a nota de 1 a 7; no fim, o SUS. Os números entram no MD da frente.
4. **Amostra fixa para avaliar em ciclos** (R09): cada ciclo de QA cobre **um template de cada tipo** (lista, detalhe, formulário, painel, página pública) e **os componentes interativos** (gaveta de filtros, menu `<details>` do celular, confirmação de envio, sumário da página), em vez de "todas as telas" de uma vez.

### (b) Componentes e padrões
1. **"Enviando…" só depois de 300 ms** (R16): o script de envio único mostra "Enviando…" no clique. Com um `setTimeout` de 300 ms (limpo quando a resposta chega), o envio rápido não pisca. O envio único continua igual.
2. **Espera longa com progresso que muda** (R16, R17), para importações em lote: em vez de um indicador fixo, a página de status mostra a etapa atual ("lendo o arquivo", "conferindo 120 de 480 linhas") e, passado o tempo esperado, "está demorando mais que o normal; você pode sair, avisamos por e-mail".
3. **Explicação no ponto da decisão** (R05) para os termos que o sistema de design já definiu: onde "cota", "parcela da comissão" ou "repasse" aparecem num formulário ou numa coluna, uma dica curta em `<details>` (sem JS) ou o texto de ajuda do campo, e não só o glossário à parte.
4. **Uma frase única do que o programa ou produto é** (R02, R03), igual no `<title>`, na meta description, no JSON-LD e no `llms.txt` das páginas públicas, conferida por um rastreador de SEO (crawl) no CI.

### (c) Regras para um sistema de design
1. **Regra que importa é inevitável** (R21): toda proibição nova do sistema de design nasce com o jeito de ser checada (lint, teste, catraca do (a)1); documento sozinho é sugestão.
2. **"Zona do polegar" revista** (R30): a regra dos botões empilhados em largura total abaixo de 640 px continua (alvo grande, ordem clara), mas o motivo passa a ser **alvo grande e ordem de leitura**, não o arco do polegar. A ação principal fica onde a pessoa já está lendo; ação rara (excluir, configurar) longe dos cantos de toque fácil.
3. **Atualização otimista só no reversível e sem dinheiro** (R16): marcar como lido, arquivar com "Desfazer" (doc 23 (c)6); nunca em aprovar, pagar, enviar documento ou qualquer coisa que a API possa recusar por regra.
4. **IA na revisão de telas: hipótese, nunca correção** (R08, R24): sugestão de agente ou de imagem anotada vira item da lista de melhorias com "fonte: IA, não verificado" até alguém conferir no sistema de design e na tela.
5. **Tokens no formato DTCG quando houver arquivo no Figma** (R19): a especificação ficou estável (out./2025) e o Figma importa e exporta nela. Atualiza o doc 22 (b)8 (Style Dictionary só quando e-mail ou PDF precisarem): o gatilho agora também é "um arquivo de design ou ferramenta de IA precisar dos tokens".
6. **Política de Baseline reconferida** [MEDIDO: webstatus.dev, 2026-10-24]: `sibling-index()`/`sibling-count()` entram como "recente" (desde 2026-08-18). Anchor positioning, select customizável, `popover="hint"`, `closedby`, `text-box`, `corner-shape` e `if()` continuam "limitados": a regra atual vale.

### (d) Branches de rascunho com agentes de design e geração de imagem
1. **Kit de contexto para agentes de design** (R22, R23, R26–R28), uma pasta de arquitetura para agentes com:
   - `guidelines.md`: caráter do produto (densidade, superfícies, cores base, um primário por tela) e a ordem de leitura;
   - `discovery.md`: onde está cada componente, a vitrine e os tokens, e **como verificar**;
   - `setup.md`: imports, CSP sem `style`, sem JS obrigatório.

   É o que permite rodar uma branch de rascunho em uma ferramenta de agente (Antigravity, Stitch, Make) **dentro do sistema**, com a skill de conformidade do (d)3. Os três arquivos são **gerados a partir do sistema de design**, não escritos de novo (o sistema continua a fonte).
2. **Assets que valem gerar** (kit `04_recursos/toolkits/geracao-de-imagens/`):
   - **ilustrações de estado vazio por tipo** (doc 27 (b)1), no estilo linear dos ícones atuais, **vetorizadas** e com `currentColor`;
   - **variações de direção** para um painel, antes de decidir os gráficos;
   - **fundo** da imagem de compartilhamento das páginas públicas, com o texto e a marca oficiais por cima, montados por um script de kit de marca (favicon e OG).

   **Nunca:** logo (o arquivo oficial é obrigatório), foto de "parceiro" ou de "cliente", número ou texto de produto na imagem.
3. **Skill de conformidade antes de aceitar uma branch de assets ou de rascunho** (R23): confere se cada elemento usa componente da biblioteca e token da camada 2, dá nota e só aceita acima do limite combinado. O resultado volta ao agente de código, que integra, mede LCP e contraste e registra no MD.
4. **Crítica anotada como triagem semanal** (R24 + (c)4): captura a 375 px e 1440 px de uma tela por semana → o Nano Banana Pro anota → alguém filtra pelo sistema de design → o que sobra vira item da lista de melhorias.

### As 5 recomendações mais fortes
1. **(a)1 Catraca no CI**, começando pelas mensagens com "inválido/incorreto": barato, vale para agentes, sustenta a validação por campo.
2. **(d)1 Kit de contexto para agentes**, gerado do sistema de design: condição para qualquer branch de rascunho sair "no sistema".
3. **(b)1 + (b)2 "Enviando…" com 300 ms e espera longa com progresso**: percepção de velocidade sem mudar a API.
4. **(a)2 + (c)4 IA que classifica e não julga**, com a saída tratada como hipótese.
5. **(c)2 Zona do polegar revista**: corrige o motivo de uma regra comum.

**Ordem sugerida:**
1. (a)1 e (c)1, num PR de QA.
2. (b)1, (c)2 e (c)6, que são pequenos.
3. (d)1 e (d)3, antes da primeira branch de rascunho com agente.
4. (a)3 e (a)4 na próxima sessão manual de QA.
5. (b)2 junto de uma importação em lote; (b)3 e (b)4 na revisão de textos; (d)2 e (d)4 quando houver branch de assets.

Conceitos que generalizam estas lições: [64 — decisão registrada e medição](../../03_conhecimento/design/conceitos/64-decisao-registrada-e-medicao.md), [46 — sistema de design](../../03_conhecimento/design/conceitos/46-sistema-de-design.md), [35 — resposta à interação](../../03_conhecimento/design/conceitos/35-resposta-a-interacao.md), [29 — estados e retorno](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md), [48 — imagem, ilustração e iconografia](../../03_conhecimento/design/conceitos/48-imagem-ilustracao-e-iconografia.md), [33 — toque e modos de entrada](../../03_conhecimento/design/conceitos/33-toque-e-modos-de-entrada.md).

---
## 5. Método desta rodada: computação terceirizada (o que deu certo, o que falhou, o que virou regra)

| Etapa | Onde rodou | Resultado [MEDIDO] |
|---|---|---|
| Busca de candidatos (24 consultas, ~130 IDs novos com data e duração) | VM `v31` (CPU) | ok, em segundo plano, enquanto o kit de imagens era escrito |
| Legendas + metadados dos 30 | VM `v31` | **18 ok**; do 19.º em diante, tudo falhou: bloqueio do YouTube ao IP da VM |
| Legendas dos 12 restantes | VM `v31b` (nova, outro IP) | **12 de 12 ok** |
| 30 quadros de 03:20–04:40 (R24) | VM `v31b` | trecho de 80 s em 480p, mosaico 6×5 com o instante; nenhum vídeo no disco local |
| Teste do `vetorizar.py` | VM `v31` | SVG de 5 caminhos a partir de uma ilustração plana |
| `imagem_para_web.sh` e `recortar_fundo.sh` | local (ffmpeg 9.0.1) | AVIF de 14, 38 e 66 KB; saída RGBA |
| Legenda pela rota local, pelo navegador do app e pelo youtube-transcript.io | — | bloqueada, 429 e pedido de login, respectivamente |
| DownSub (site) | navegador do app | **funciona sem login** (lista manual, automática e traduções); fica como reserva manual |

**Consertos na raiz, viraram regra** (memória do Prompt-Lens "corrigir na raiz e formalizar"):
- `vm_legendas.py` **não marca como pronto o que falhou**: grava `<id>.sem_legenda.txt`, tenta de novo na rodada seguinte e **para no 2.º bloqueio seguido**, com a instrução de trocar de VM. Pausa de 4 a 8 s.
- `imagem_para_web.sh` limpa o `\r` do `ffprobe` do Windows.
- `README` do toolkit com a tabela de rotas e as regras herdadas do Prompt-Lens (tudo por arquivo, o que demora roda destacado, `stdin` desligado, uma sessão por frente, trazer antes de parar).

**Integração com a sessão 7B** (rodada 7, em paralelo): o melhor das pastas `04_recursos/toolkits/nano-banana-antigravity/` e `04_recursos/ferramentas/yt-legendas/` foi absorvido em `04_recursos/toolkits/geracao-de-imagens/` e `04_recursos/toolkits/estudo-de-videos/`: negativo em núcleo + cauda, bloco de marca, direção de arte, ícone para vetor, `_status.tsv` e a divisão de trabalho Claude Code × Antigravity. Combinado com o orquestrador, a 7B apaga as pastas dela.

---

## 6. Limites
- **Legenda automática** (22 de 30) troca nomes próprios ("Kig" por Kaelig, "Lucas" por Lukas): os nomes foram conferidos na descrição quando havia; o resto vai como ouvido.
- **Quadros só num vídeo** (R24). Nos outros, a transcrição bastou para o aprendizado: falas sobre código, design system e método. Os vídeos de ferramenta (Stitch, Make) ganhariam com quadros dos passos de interface, mas a descrição falada foi suficiente para as fichas.
- **Rotas não testadas** [NÃO TESTADO]: `asr` (faster-whisper na VM; os 30 tinham legenda), `gerar_imagem.py` e `agente_gerenciado.py` (sem `GEMINI_API_KEY` nesta máquina). Passo manual do humano para liberá-las: criar a chave no Google AI Studio e guardá-la como variável de ambiente ou no Colab Secrets, nunca no chat nem no Git.
- **Antigravity:** onde a IDE salva as imagens e a cota do Nano Banana não são documentados; as pastas de regra e de workflow (`.agents/`) vêm de fontes de terceiros [NÃO CONFIRMADO].
- **Vídeos com publicidade ou tom comercial** (R26, R27, R28, R29) foram usados pelo método que mostram; as promessas de ganho não foram verificadas.
- **Temas pedidos pelo PLANO e cobertos de leve:** formulário multietapa (os candidatos eram tutoriais de código sem pesquisa); mobile (só R30).
- **Produto real:** nada alterado nem testado; números por `grep` no código dele (identidade omitida).

## 7. Fontes (acessadas em 2026-10-24)
- **Vídeos:** os 30 da §0; metadados, descrição, capítulos e legenda pela VM do Colab (`youtube-transcript-api` 1.2.4, `yt-dlp` 2026.8.19); quadros do R24 pelo `vm_quadros.py`.
- **Modelo de terceirização:** `C:\dev\VELUNA\tools\colab\README.md`, `VM_COMO_USAR_NO_METODO.md`, `colab-vm.sh`, `traz_texto.sh`; memórias do projeto Prompt-Lens (`corrigir-na-raiz-e-formalizar`, `prompt-lens-quem-executa-o-treino`). Só leitura.
- **Método de prompt (só leitura):** Prompt-Lens `00_bases/Anatomia_de_prompt.md`, `Gen_Method_4.0.md` §3, §7, §10, `Geradores.md`, `Checklist_de_revisao.md`.
- **Sites de transcrição e de quadros:** youtube-transcript.io e downsub.com (no navegador do app); descript.com/blog/article/transcript-of-youtube-videos, tubepilot.ai/tools/youtube-video-frame-by-frame, youtubedownload.minitool.com/news/extract-frames-from-youtube-video.html (via WebFetch).
- **Nano Banana e Antigravity:** ai.google.dev/gemini-api/docs/image-generation; antigravity.google/blog/nano-banana-pro; github.com/google-gemini/cookbook `quickstarts/Get_started_managed_agents.ipynb` (link do humano); fontes de terceiros sobre `.agents/rules` e workflows.
- **Baseline:** api.webstatus.dev/v1/features (anchor-positioning, customizable-select, popover-hint, interestfor, scroll-markers, dialog-closedby, invoker-commands, sibling-count, text-box, corner-shape, if).
- **Versões no PyPI:** `google-genai` (2.29.0, de 2026-10-07) e `vtracer` (0.6.15).
- **Produto real, só leitura:** sistema de design, README de QA, grep de "inválido/incorreto" e de iframes (caminhos omitidos).
- **Para não repetir:** `04_recursos/links/videos-ux.md` (111 IDs), notas da sessão 7B (IDs do doc 30), docs 22–28 (listas de aplicação).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Espaço negativo e figura/fundo](../../03_conhecimento/design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Contraste](../../03_conhecimento/design/conceitos/07-contraste.md) — Design gráfico
- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../../03_conhecimento/design/conceitos/11-gestalt.md) — Design gráfico
- [Ritmo e repetição](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md) — Design gráfico
- [Hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md) — Design gráfico
- [Processo de design e brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Primeira dobra e herói](../../03_conhecimento/design/conceitos/19-primeira-dobra-e-heroi.md) — Layout e composição de página
- [Estrutura e sequência de seções](../../03_conhecimento/design/conceitos/20-estrutura-e-sequencia-de-secoes.md) — Layout e composição de página
- [Carga cognitiva e decisão](../../03_conhecimento/design/conceitos/24-carga-cognitiva-e-decisao.md) — UX design
- [Estados e retorno (vazio, carregando, sucesso, parcial)](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md) — UX design
- [Toque e modos de entrada (dedo, mouse, teclado, voz)](../../03_conhecimento/design/conceitos/33-toque-e-modos-de-entrada.md) — UX design
- [Velocidade de carga e orçamento de peso (LCP)](../../03_conhecimento/design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Resposta à interação (INP) e desempenho percebido](../../03_conhecimento/design/conceitos/35-resposta-a-interacao.md) — Qualidade e performance de front-end
- [Estabilidade visual (CLS)](../../03_conhecimento/design/conceitos/36-estabilidade-visual.md) — Qualidade e performance de front-end
- [Melhoria progressiva (sem JS obrigatório)](../../03_conhecimento/design/conceitos/38-melhoria-progressiva.md) — Qualidade e performance de front-end
- [Acessibilidade: semântica, estrutura e nomes](../../03_conhecimento/design/conceitos/39-semantica-e-nomes.md) — Qualidade e performance de front-end
- [Acessibilidade: teclado e foco](../../03_conhecimento/design/conceitos/40-teclado-e-foco.md) — Qualidade e performance de front-end
- [Encontrabilidade: SEO técnico e superfície para agentes](../../03_conhecimento/design/conceitos/43-encontrabilidade.md) — Qualidade e performance de front-end
- [Voz e tom](../../03_conhecimento/design/conceitos/45-voz-e-tom.md) — Branding
- [Sistema de design: do brandbook aos tokens](../../03_conhecimento/design/conceitos/46-sistema-de-design.md) — Branding
- [Consistência e arquitetura de marca](../../03_conhecimento/design/conceitos/47-consistencia-e-arquitetura-de-marca.md) — Branding
- [Título que diz o trabalho](../../03_conhecimento/design/conceitos/49-titulo-que-diz-o-trabalho.md) — Copywriting aplicado
- [Especificidade: número, data, custo](../../03_conhecimento/design/conceitos/50-especificidade.md) — Copywriting aplicado
- [Microcopy de ação e rótulo](../../03_conhecimento/design/conceitos/51-microcopy-de-acao.md) — Copywriting aplicado
- [Mensagens de erro e de sistema](../../03_conhecimento/design/conceitos/52-mensagens-de-erro-e-sistema.md) — Copywriting aplicado
- [Objeção e resposta](../../03_conhecimento/design/conceitos/53-objecao-e-resposta.md) — Copywriting aplicado
- [Texto escaneável e legível](../../03_conhecimento/design/conceitos/54-texto-escaneavel.md) — Copywriting aplicado
- [Ordem do argumento](../../03_conhecimento/design/conceitos/55-ordem-do-argumento.md) — Conversão e posicionamento
- [Chamada para ação](../../03_conhecimento/design/conceitos/56-chamada-para-acao.md) — Conversão e posicionamento
- [Prova e confiança](../../03_conhecimento/design/conceitos/57-prova-e-confianca.md) — Conversão e posicionamento
- [Preço e ancoragem](../../03_conhecimento/design/conceitos/58-preco-e-ancoragem.md) — Conversão e posicionamento
- [Coerência de destino (anúncio → página)](../../03_conhecimento/design/conceitos/60-coerencia-de-destino.md) — Conversão e posicionamento
- [Pesquisa e teste com usuários](../../03_conhecimento/design/conceitos/63-pesquisa-e-teste-com-usuarios.md) — Processo (transversal)
- [Decisão registrada e medição (os pares do treino)](../../03_conhecimento/design/conceitos/64-decisao-registrada-e-medicao.md) — Processo (transversal)
<!-- indice:fim -->
