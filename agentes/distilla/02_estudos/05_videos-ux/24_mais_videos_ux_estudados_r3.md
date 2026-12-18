# 24 — Mais vídeos de UX estudados, rodada 3 (21 vídeos, 2024–2026)

> Estudo de 2026-10-23. É a terceira rodada de vídeos, depois do [doc 18](18_videos_ux_estudados.md) (30 vídeos) e do [doc 21](21_mais_videos_ux_estudados.md) (20 vídeos). Nenhum dos 50 se repete, conferido por ID.
>
> Foco nos temas que as rodadas anteriores cobriram pouco: escrita de interface, acessibilidade testada na prática, mensagens de erro e notificações, busca e filtros, autenticação com passkeys, desempenho percebido, densidade, gráficos acessíveis e design systems.
>
> **Método.** As legendas do YouTube **continuam bloqueadas** nesta rede (`IpBlocked` no primeiro pedido; não insisti). Segui o método de reserva do doc 21: descrição e capítulos via `yt-dlp`, mais a **transcrição oficial** ou o **texto-base oficial** do mesmo autor ou instituição, com a origem marcada em cada ficha. Esta rodada tem **4 transcrições oficiais** (WWDC25, site da Apple).
>
> Marcas:
> - **[TRANSCRIÇÃO OFICIAL]**: lida inteira;
> - **[SEM TRANSCRIÇÃO: texto-base]**: artigo, post ou ensaio indicado na descrição ou do mesmo autor, mais capítulos e descrição;
> - **[SEM TRANSCRIÇÃO: descrição]**: só a descrição detalhada do vídeo, sem texto-base público;
> - **[LIDO]**: lido no código ou na doc; **[NÃO CONFIRMADO]**: não verificado; **[INFERÊNCIA]**: conclusão minha.

| | |
|---|---|
| Vídeos | **21**: 18 de 2025–2026; 3 de 2024 (Y08 de 2024-12, Y10 de 2024-07 e Y21 de 2024-11), mantidos por cobrir erros, notificações e design system com texto-base claro |
| Fontes | 4 transcrições oficiais (Apple) · 15 com texto-base oficial · 2 só com a descrição detalhada (Baymard) |
| Canais | Apple Developer 4 · Baymard 6 · NN/g 6 · Chrome for Developers 2 · Figma (Config 2026, Schema 2025) 2 · GOTO/YOW! (Frank Elavsky) 1 |
| Produto real | Estudo de caso num produto real (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3). |

---

## 0. Resumo em uma tabela

| Nº | Vídeo | Canal / quem fala | Publicado | Duração | Tema | Fonte |
|---|---|---|---|---|---|---|
| Y01 | WWDC25: Make a big impact with small writing changes | Apple Developer (Liv Huntley, Jennifer Bush) | 2025-06-09 | 16:01 | escrita de interface | **transcrição oficial** |
| Y02 | 4 Things GenAI Needs for Better Content Design | NNgroup | 2026-01-19 | 6:31 | escrita, IA | texto-base NN/g |
| Y03 | We Still Need Long-Form Copy | NNgroup | 2026-08-31 | 6:45 | texto longo | texto-base NN/g |
| Y04 | How Clear Button Microcopy Can Boost User Confidence | Baymard Institute | 2025-03-18 | 3:43 | rótulos, etapas | descrição |
| Y05 | WWDC25: Principles of inclusive app design | Apple Developer | 2025-06-09 | 21:10 | inclusão | **transcrição oficial** |
| Y06 | WWDC25: Evaluate your app for Accessibility Nutrition Labels | Apple Developer | 2025-06-09 | 24:08 | testes de acessibilidade | **transcrição oficial** |
| Y07 | Test Keyboard Accessibility On Your Website | NNgroup | 2025-05-05 | 5:02 | teclado | texto-base NN/g |
| Y08 | Check Error-Message Quality with a Scoring Rubric | NNgroup | 2024-12-30 | 3:44 | erros | texto-base NN/g |
| Y09 | Why Generic Error Messages Drive Users Away | Baymard (Christian Holst) | 2025-01-23 | 3:35 | erros | texto-base Baymard |
| Y10 | The Smartwatch Notification Formula | NNgroup | 2024-07-24 | 3:30 | notificações | texto-base NN/g |
| Y11 | 5 Strategies to Improve "No Results" Pages | Baymard | 2025-01-23 | 3:29 | busca | texto-base Baymard |
| Y12 | How To Design The Filter Logic That Works the Way Users Expect | Baymard | 2025-01-28 | 3:17 | filtros | descrição |
| Y13 | Include Category Scope Suggestions in Autocomplete | Baymard | 2025-06-26 | 3:13 | busca | texto-base Baymard |
| Y14 | Modernize authentication with passkeys, digital credentials, and more (I/O 2026) | Chrome for Developers | 2026-05-21 | 21:29 | autenticação | texto-base Chrome |
| Y15 | Autodetect City and State Immediately After Zip Code is Provided | Baymard | 2025-06-17 | 3:34 | formulário de endereço | texto-base Baymard |
| Y16 | Performance debugging in DevTools (I/O 2025) | Chrome for Developers (Paul Irish) | 2025-05-22 | 10:55 | desempenho | 3 posts do Chrome |
| Y17 | Dense by design (Config 2026) | Figma (Matthew Ström-Awn) | 2026-07-01 | 22:23 | densidade | ensaio do autor |
| Y18 | From Uncharted Territory: Accessibility & Interactive Data Experiences (YOW! 2025) | GOTO Conferences (Frank Elavsky) | 2026-04-29 | 38:57 | gráficos acessíveis | Chartability (do autor) |
| Y19 | WWDC25: Design foundations from idea to interface | Apple Developer | 2025-06-09 | 19:06 | estrutura, navegação | **transcrição oficial** |
| Y20 | The future of design systems and AI (Schema by Figma 2025) | Figma (Matt Fichtner) | 2025-11-20 | 11:54 | design systems, IA | recap oficial da Figma (lido via resumo automático) |
| Y21 | Design Systems vs. Style Guides | NNgroup | 2024-11-25 | 2:01 | design systems | texto-base NN/g |

---

## 1. Fichas por vídeo

### 1.1 Escrita de interface e microcopy

#### Y01 — WWDC25: Make a big impact with small writing changes
Apple Developer · 2025-06-09 · 16:01 · <https://www.youtube.com/watch?v=iaafpzDJHS8> · **[TRANSCRIÇÃO OFICIAL]** (developer.apple.com/videos/play/wwdc2025/404, 2.554 palavras)

1. O conselho que as redatoras de UX da Apple mais dão é simplificar. São quatro mudanças pequenas: tirar enchimento, evitar repetição, começar pelo porquê e manter uma lista de palavras.
2. **Enchimento.** Advérbios e adjetivos como "simplesmente", "rapidamente" e "fácil" presumem o contexto da pessoa (o "simplesmente digite a placa" para quem está num carro alugado). Fique só com os que mudam o sentido: "automaticamente", quando essa é a diferença do recurso.
3. Interjeições ("Ops", "Ih") e cortesias ("Desculpe", "Obrigado") em alertas soam insinceras e tiram o foco. Ponto de exclamação também é enchimento ("em 10 curtos minutos!").
4. **Repetição.** Quando título e corpo dizem a mesma coisa, junte: "Entrega atrasada 10 minutos".
5. **Comece pelo porquê.** "Para receber avisos da reserva, informe seu telefone": o benefício na frente, onde é visto. Serve para erros, notificações e dicas.
6. **Lista de palavras.** Uma tabela com três colunas: termo que usamos, termos que evitamos, definição. Rótulos de botão entram nela, porque o mesmo nome para a mesma ação ("Próximo") gera confiança.
7. Leia o texto em voz alta para achar enchimento.

Citação: "your app doesn't have a minimum word count" (Apple)

#### Y02 — 4 Things GenAI Needs for Better Content Design
NNgroup · 2026-01-19 · 6:31 · <https://www.youtube.com/watch?v=WfHBINzB0Ps> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: concisão · escaneabilidade · pirâmide invertida · linguagem acessível.
- Texto-base: "Product-Specific GenAI Needs to Write for the Web" (Taylor Dykes, NN/g, 2025-04-04).

1. No estudo da NN/g, a IA embutida em produtos (assistentes de loja, de financiamento) escreve pior para a web que as ferramentas gerais. O texto sai longo, sem formatação e com "fluff" de vendas.
2. **Concisão:** as pessoas leem cerca de 20% do texto de uma página. Os participantes pediram um resumo e um "quer saber mais?".
3. **Escaneabilidade:** listas com recuo de verdade, negrito no essencial e subtítulos.
4. **Pirâmide invertida:** a resposta primeiro e o detalhe depois. Uma pergunta de sim ou não merece "sim" ou "não" no topo.
5. **Linguagem acessível,** sem jargão.

Citação (artigo-base): "Brevity = Brilliance."

#### Y03 — We Still Need Long-Form Copy
NNgroup · 2026-08-31 · 6:45 · <https://www.youtube.com/watch?v=A1ZvsHddwZg> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: complexidade · confiança · SEO e AEO.
- Texto-base: "5 Formatting Techniques for Long-Form Content" (Wang, Chan, NN/g, 2023-11-17).

1. Texto longo continua necessário em três casos:
   - assunto complexo;
   - quando é preciso confiança (regras, dinheiro, políticas);
   - busca, tanto SEO quanto AEO (respostas de IA).
2. Antes de formatar, edite. Pergunte: é essencial? tem a granularidade certa? dá para condensar ou simplificar?
3. Estrutura: visão geral com links internos, blocos, divulgação progressiva (acordeão) e acesso direto às seções.
4. Cinco técnicas de formatação:
   - **resumo:** no início ajuda a decidir; por seção evita que a pessoa se perca; no fim quase ninguém vê;
   - **negrito e realce:** no máximo 30% do texto;
   - **listas curtas;**
   - **destaques (callouts);**
   - **imagens informativas,** não decorativas.

Citação (artigo-base): "Summaries should be concise and to the point."

#### Y04 — How Clear Button Microcopy Can Boost User Confidence And Decrease Checkout Abandonments
Baymard Institute · 2025-03-18 · 3:43 · <https://www.youtube.com/watch?v=MKDW40ecUBo> · **[SEM TRANSCRIÇÃO: descrição]**

1. Depois de digitar o cartão, um "Continuar" vago faz a pessoa temer ser cobrada sem revisar o pedido. Ela hesita ou abandona.
2. O rótulo do botão primário diz o que acontece: "Continuar para a revisão" e "Finalizar pedido" são coisas diferentes.
3. Uma frase de segurança junto do botão ajuda: "Seu cartão ainda não será cobrado".
4. Mostre as etapas do fluxo: onde a pessoa está e quantas faltam.

Citação (descrição): "Label primary buttons clearly – Tell users what will happen next."

### 1.2 Acessibilidade testada na prática

#### Y05 — WWDC25: Principles of inclusive app design
Apple Developer (Chris; Lisa, designer, que é legalmente cega) · 2025-06-09 · 21:10 · <https://www.youtube.com/watch?v=pD43DI-VA20> · **[TRANSCRIÇÃO OFICIAL]** (wwdc2025/316, 3.188 palavras)

1. Cerca de 1 em 7 pessoas tem alguma deficiência. Pense em cinco eixos (visão, audição, motor, fala, cognição) como **espectros**: alguém pode ter "alguma" visão.
2. A deficiência nasce da **lacuna de inclusão**: a distância entre o que a pessoa pode fazer e o que o ambiente espera dela (a escada sem elevador). A rampa de calçada beneficia todo mundo.
3. "Nada sobre nós sem nós": envolva pessoas com deficiência nas decisões.
4. Quatro práticas:
   - **vários sentidos:** legenda, áudio, leitura acompanhada com destaque;
   - **personalização:** tamanho, cor, fonte, densidade (o app do tempo que vai de denso a mínimo);
   - **APIs de acessibilidade:** os rótulos e ações para o VoiceOver também servem ao Switch Control e ao Voice Control;
   - **dívida de inclusão** registrada e planejada como dívida técnica.
5. Inclusão é um caminho contínuo, não uma entrega única.

Citação: "disability is just as much about the environment as it is about the body" (Apple)

#### Y06 — WWDC25: Evaluate your app for Accessibility Nutrition Labels
Apple Developer (James, engenheiro; Lisa, designer) · 2025-06-09 · 24:08 · <https://www.youtube.com/watch?v=wfTU7O7bJSU> · **[TRANSCRIÇÃO OFICIAL]** (wwdc2025/224, 3.698 palavras)

1. **O método:**
   - defina as **tarefas comuns**: o que justifica o app, mais primeiro uso, login, compra e configurações;
   - teste **cada tarefa com cada recurso** de acessibilidade, em todo aparelho suportado;
   - só declare suporte a um recurso se **todas** as tarefas comuns funcionarem com ele.
2. Os recursos avaliados: contraste suficiente (também com "aumentar contraste"), interface escura, texto maior (pelo menos 200%; Lisa usa 310%), não depender só de cor, movimento reduzido, controle por voz, VoiceOver, legendas e audiodescrição.
3. Texto maior sem sobreposição nem truncamento grave. Um campo que não cresce com a fonte é bug que impede declarar o suporte.
4. Movimento: os gatilhos de enjoo são zoom e deslize, piscar, animação que começa sozinha e parallax. Dá para **mudar** a animação em vez de removê-la.
5. **Controle por voz:** tudo que responde a toque precisa de nome acessível, porque o nome falado é o rótulo. Teste usando só comandos de voz.
6. **VoiceOver:** a pessoa navega pelo foco (desliza para o próximo, arrasta o dedo para entender o layout, rola por páginas). Nome e tipo do elemento dizem o que ele é e o que faz. O teste interno não substitui o teste com quem usa todo dia.
7. Seja preciso: não declare o que não se aplica (sem vídeo, sem legenda) e publique uma página de acessibilidade.

Citação: "Start by defining your common tasks." (Apple)

#### Y07 — Test Keyboard Accessibility On Your Website
NNgroup · 2025-05-05 · 5:02 · <https://www.youtube.com/watch?v=zhdHP9beK1U> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: importância · teclas · como testar · o que checar.
- Texto-base: "Keyboard-Only Navigation for Improved Accessibility" (McCloskey, NN/g, 2014).

1. **Teste de um minuto:** clique na barra de endereço, tire a mão do mouse e navegue só com Tab, Shift+Tab, Enter, Espaço, setas e Esc.
2. O que checar:
   - o foco está sempre visível;
   - todo elemento interativo é alcançável: campos, menus, botões, diálogos, controles de carrossel;
   - a ordem de tab segue o layout;
   - dá para sair de pop-ups;
   - o select deixa percorrer as opções sem escolher a primeira.
3. Remover o indicador de foco é "catastrófico". Se o padrão do navegador não agrada, redesenhe; não apague.
4. Ofereça "Pular para o conteúdo" quando houver muitos links antes do conteúdo.
5. O maior problema são widgets feitos de `<div>`. Link, botão e campo nativos resolvem.

Citação (artigo-base): "Removing the keyboard focus indicator is catastrophic for keyboard users."

### 1.3 Erros e notificações

#### Y08 — Check Error-Message Quality with a Scoring Rubric
NNgroup · 2024-12-30 · 3:44 · <https://www.youtube.com/watch?v=ulA4Mbm6cJs> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "Error-Message Guidelines" (Neusesser, Sunwall, NN/g, 2023).

1. Uma **rubrica de pontuação** avalia mensagens de erro de forma objetiva e envolve colegas, o que reduz o ceticismo. Tem três eixos: visibilidade, comunicação e eficiência.
2. **Visibilidade:** perto da origem; indicadores redundantes e acessíveis; peso conforme a gravidade; nunca prematura.
3. **Comunicação:**
   - linguagem humana, com códigos só para diagnóstico;
   - descrição precisa ("ocorreu um erro" não diz nada);
   - um conselho de como resolver;
   - tom positivo, **sem culpar** (evitar "inválido", "ilegal", "incorreto");
   - sem humor repetitivo.
4. **Eficiência:**
   - prevenir os erros prováveis;
   - **preservar o que foi digitado;**
   - oferecer a correção provável ("o CEP é de outra cidade", com um botão para a cidade certa);
   - ensinar como o sistema funciona, com link para mais.

Citação (artigo-base): "Don't use phrasing that blames users"

#### Y09 — Why Generic Error Messages Drive Users Away (And How To Fix It)
Baymard Institute (Christian Holst) · 2025-01-23 · 3:35 · <https://www.youtube.com/watch?v=0BG1lFryBCU> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "Improve Validation Errors with Adaptive Messages (98% Don't)" (Edward Scott, Baymard, 2023-12-14).

1. 98% dos sites usam mensagem genérica ("e-mail inválido"), **embora o back-end saiba qual regra falhou.**
2. A mensagem genérica passa o diagnóstico para a pessoa:
   - erros simples levaram até 5 minutos para resolver;
   - uma parte das pessoas trava e abandona;
   - outra "conserta" o campo errado, mexendo na senha quando o erro está no e-mail.
3. **Mensagens adaptativas** mudam conforme a sub-regra que falhou: "falta o @", "falta o domínio, como .com", "o número do cartão está incompleto".
4. Para priorizar, meça os erros mais frequentes e os que mais levam a abandono. Escreva de **4 a 7 mensagens** para cada campo complexo: e-mail, telefone, senha, documento e campos próprios do negócio.
5. No login, a mensagem específica ("senha incorreta") ajuda, mas exige limite de tentativas por minuto e por IP para não permitir varrer e-mails. Sem essa proteção, deixe o login e a recuperação de senha com mensagem genérica.

Citação (descrição): "adaptive error messages dynamically address specific user issues"

#### Y10 — The Smartwatch Notification Formula
NNgroup · 2024-07-24 · 3:30 · <https://www.youtube.com/watch?v=prLUYAl4O8g> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "Smartwatch interactions" (NN/g).

1. Uma notificação boa é **relevante para a pessoa, chega no momento certo, não se repete e informa o suficiente,** legível em 2 a 3 segundos.
2. Notificação genérica ou promocional é intrusiva. A repetitiva cansa, e o custo de desligá-la costuma ser alto demais: facilite desligar cada tipo no próprio aviso.
3. Permitir adiar ("lembrar em 15 minutos") dá autonomia.
4. Em e-mail lido no relógio ou no celular:
   - remetente curto e reconhecível;
   - assunto com a informação na frente;
   - primeiras palavras do corpo dizendo o valor da mensagem.

Citação (descrição): "personally relevant, appropriately timed, non-repetitive, and sufficiently informative"

### 1.4 Busca e filtros

#### Y11 — 5 Strategies to Improve "No Results" Pages and Retain Users
Baymard Institute · 2025-01-23 · 3:29 · <https://www.youtube.com/watch?v=1n4gu4B-AxU> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "5 Proven Strategies for Improving 'No Results' Pages" (Sonia Sousa, Baymard, atualizado em 2025-02-18).

1. "Sem resultados" não é o problema; o beco sem saída é. Cerca de 50% dos sites não oferecem caminho para continuar.
2. Dicas de busca ("verifique a ortografia") quase nunca são lidas e não resolvem sozinhas.
3. Cinco estratégias, de preferência combinadas:
   - consultas alternativas;
   - categorias relacionadas;
   - itens populares ou em destaque;
   - recomendações pelo histórico;
   - um canal de ajuda.

Citação (descrição): "turn search failures into opportunities"

#### Y12 — How To Design The Filter Logic That Works the Way Users Expect
Baymard Institute · 2025-01-28 · 3:17 · <https://www.youtube.com/watch?v=pkXDS_bZs1Y> · **[SEM TRANSCRIÇÃO: descrição]**

1. **Entre tipos de filtro diferentes, combine com E** (cor E material): a lista estreita.
2. **Dentro do mesmo tipo, combine as opções com OU** (vermelho OU verde): a lista amplia.
3. É o que as pessoas esperam. Inverter isso produz listas vazias ou absurdas.
4. [INFERÊNCIA] É a mesma convenção que plataformas como Shopify e WooCommerce documentam como padrão.

Citação (descrição): "narrowing results when combining filter types and broadening them when combining options"

#### Y13 — Include Category Scope Suggestions in Autocomplete When Relevant
Baymard Institute · 2025-06-26 · 3:13 · <https://www.youtube.com/watch?v=zhnCDC-vPSs> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "E-Commerce Sites Need Multiple of These 5 'Search Scope' Features" (Holst, Baymard).

1. O melhor momento para oferecer um escopo ("café em Eletros ou em Alimentos?") é enquanto a pessoa digita.
2. A sugestão de escopo precisa de um estilo diferente da sugestão de consulta.
3. O seletor manual de escopo fica abaixo do campo na hierarquia e perto dele, e **nunca vem com um escopo pré-selecionado**: isso causou abandono nos testes.
4. Na página de resultados, sugira escopos quase perfeitos. Redirecione direto só quando a correspondência for perfeita, e com uma forma de desfazer.

Citação (artigo-base): "A specific scope is never selected as the default value"

### 1.5 Formulários e autenticação

#### Y14 — Modernize authentication with passkeys, digital credentials, and more (Google I/O 2026)
Chrome for Developers (Natalia Markoborodova, Nina Satragno) · 2026-05-21 · 21:29 · <https://www.youtube.com/watch?v=xzMx2khmGJ4> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: o recap oficial "Modernize authentication with passkeys, digital credentials, and more" (Kitamura, Markoborodova, 2026-05-21).

1. Fricção no login derruba a conversão: cadastro bagunçado, o ciclo do "esqueci a senha", uma parede de botões de login. Senha e código de uso único são vulneráveis a phishing. O pixiv chegou a 99% de sucesso de login com passkeys [dado do fornecedor].
2. Criação de conta: federação como caminho principal e **"federar e depois promover"**, oferecendo passkey logo após o cadastro.
3. Formulário manual com `name`/`id` descritivos e `autocomplete` correto, inclusive na troca de senha.
4. Verificação de e-mail sem sair do app (Email Verification Protocol, experimental). A Digital Credentials API prova a idade sem entregar a data de nascimento.
5. Passkeys:
   - **autofill de passkey** no campo de usuário: `autocomplete="username webauthn"` + `mediation: 'conditional'`, uma ponte durante a transição;
   - *Immediate UI mode* (Chrome 149);
   - **criação automática** depois de um login com senha salva (a adidas teve 8% mais criações).
6. Página de gestão de passkeys (provedor, último uso, remover). Recuperação resiliente (e-mail verificado, federação) seguida de novo registro de passkey.

Citação (recap): "Every second of friction is an opportunity for a user to drop off."

#### Y15 — Autodetect City and State Immediately After Zip Code is Provided
Baymard Institute · 2025-06-17 · 3:34 · <https://www.youtube.com/watch?v=X5mdx5Hfk_8> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "Autodetect 'City' and 'State' Inputs Based on the User's Postal Code (28% of Mobile Sites Don't)" (Scott, Baymard, 2023-04-11).

1. Endereço digitado à mão gera muitos erros e cansaço, pior no celular. A busca completa de endereço é o melhor; o par **CEP → cidade e UF** é a alternativa.
2. Quatro detalhes:
   - cidade e UF aparecem **abaixo** do CEP; se surgirem acima, a pessoa não vê, porque o olhar segue para baixo;
   - sempre exista o preenchimento manual se a detecção falhar;
   - a detecção acontece logo após o último dígito;
   - o CEP vem pré-preenchido quando já é conhecido.
3. Também vale no desktop.

Citação (artigo-base): "it's important that 'City' and 'State' fields appear beneath the 'Zip' code field"

### 1.6 Desempenho e densidade

#### Y16 — Performance debugging in DevTools (Google I/O 2025)
Chrome for Developers (Paul Irish) · 2025-05-22 · 10:55 · <https://www.youtube.com/watch?v=BHqxD9qr6Gw> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: três posts indicados na descrição: "Monitor your local and real-user Core Web Vitals" (Viscomi, 2024-09-17), "Insights sidebar" (Kenny, 2025-04-02) e "More accurate DevTools performance debugging using real-world data" (Kenny, 2025-04-04).

1. O painel Performance mostra LCP, CLS e INP **locais ao vivo** (sem gravar) e, ao lado, os dados **reais** (CrUX, percentil 75 de 28 dias). Compare antes de otimizar o que ninguém sente.
2. **Calibração de CPU** (Chrome 134): gera presets de "celular de entrada" e "intermediário" para a sua máquina. O painel também sugere a rede dos usuários reais (Slow 4G).
3. **Log de interações** com alvo e latência de cada clique ou tecla, para reproduzir INP ruim.
4. A **barra de Insights** traz o Lighthouse para dentro do trace:
   - carregamento: LCP por fase, requisições que bloqueiam a renderização, terceiros, `font-display`, cadeias de dependência;
   - responsividade: INP por fase, tamanho do DOM, reflow forçado;
   - estabilidade: culpados do layout shift.
5. O throttling de CPU não simula a GPU: sombras e filtros pesados podem dobrar o tempo de uma interação num celular real.

Citação (post-base): "Always make sure to test on real mobile devices at some point."

#### Y17 — Dense by design (Config 2026)
Figma (Matthew Ström-Awn, mu.design) · 2026-07-01 · 22:23 · <https://www.youtube.com/watch?v=notTKhz8C2c> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: o desafio · definir densidade · visual × informação · razão informação/tinta · significado e Gestalt.
- Texto-base: o ensaio "UI Density" do autor (matthewstrom.com, 2024).

1. **Densidade visual** (quanta coisa se vê) é intuitiva e enganosa: agrupar os mesmos pontos muda a percepção.
2. **Densidade de informação** (Tufte, razão dados/tinta): mais informação útil e menos "tinta" que não informa, com um limite que depende do público.
3. **Densidade de design:** quantas decisões de Gestalt (proximidade, semelhança, figura e fundo) são de fato necessárias para comunicar.
4. **Densidade no tempo:**
   - menos de 100 ms parece instantâneo, e uma animação ali deixa a interface **mais lenta**;
   - de 100 ms a 1 s, precisa de uma pista visual;
   - de 1 a 10 s, um indicador indeterminado;
   - de 10 s a 1 min, uma barra com quanto falta;
   - acima de 1 minuto, deixe a pessoa sair e avise quando terminar.
5. **Densidade de valor** é o valor entregue dividido pelo tempo e pelo espaço. Um formulário em etapas ocupa mais tela e tempo, mas pode valer mais (menos erro, mais envios).
6. O Bloomberg Terminal domina pela velocidade, não por apertar coisas na tela.

Citação (ensaio): "the value a user gets from the interface divided by the time and space"

### 1.7 Gráficos e dashboards acessíveis

#### Y18 — From Uncharted Territory: Accessibility & Interactive Data Experiences (YOW! 2025)
GOTO Conferences (Frank Elavsky, Carnegie Mellon) · publicado 2026-04-29 · 38:57 · <https://www.youtube.com/watch?v=uDrlUF-KXeY> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: por que acessibilidade · o que é deficiência · como fazer · perceptível · não só cor · operável · compreensível.
- Texto-base: o workbook **Chartability** (repositório `Chartability/POUR-CAF`), do próprio autor.

1. Chartability tem 50 heurísticas em sete princípios: Perceptível, Operável, Compreensível e Robusto, mais Comprometedor, Assistivo e Flexível. 14 são críticas. As frases são negativas de propósito: a ferramenta acha falhas, não "aprova".
2. Auditoria rápida em cinco passos:
   - visual: contraste, daltonismo, cor sozinha, tamanho do texto;
   - teclado;
   - leitor de tela;
   - cognitivo: leitura até o 9º ano e um título que diz a conclusão;
   - flexibilidade: zoom e estilos do usuário.
3. **Contraste baixo é a falha crítica mais comum** (88% das auditorias), inclusive o das barras e linhas contra o fundo.
4. Falhas críticas:
   - conteúdo só visual; texto pequeno; risco de convulsão;
   - interação só com mouse; sem instruções de interação; controles que atropelam o leitor de tela;
   - sem título ou resumo; sem explicação de como ler; nível de leitura alto;
   - **sem tabela;** densidade inadequada; navegação tediosa; estilos do usuário ignorados.
5. O título diz a mensagem ("O lançamento do produto X foi um sucesso"), não um rótulo ("Gráfico de cadastros").
6. Elemento interativo tem parada de tab; elemento não interativo não tem. O foco precisa de 4,5:1.

Citação (workbook): "a good audit finds evidence of risk and failure"

### 1.8 Estrutura e design systems

#### Y19 — WWDC25: Design foundations from idea to interface
Apple Developer (Majo, Design Evangelism) · 2025-06-09 · 19:06 · <https://www.youtube.com/watch?v=dGcqqA3Sl-o> · **[TRANSCRIÇÃO OFICIAL]** (wwdc2025/359, 3.220 palavras)

1. Toda tela responde de cara a três perguntas: **onde estou, o que posso fazer, para onde posso ir.** Se a resposta demora, a pessoa hesita ou desiste.
2. **Arquitetura de informação:**
   - liste tudo o que o app faz;
   - imagine quando e onde ele é usado;
   - corte o não essencial, renomeie o obscuro e agrupe o que anda junto.
3. A navegação principal só leva o essencial: cada aba é uma decisão a mais. **Aba é para navegar, não para agir** (o "Adicionar" saiu da barra e foi para a tela onde se usa). Rótulos diretos com ícones familiares.
4. A barra superior tem o **nome da tela**, não um menu nem a marca, mais as ações daquela tela e o voltar.
5. **Divulgação progressiva:** poucos itens e "ver todos". A tela seguinte mantém o mesmo arranjo.
6. Lista é melhor que grade quando há texto longo e poucos itens. Coleção serve para muitas imagens.
7. Agrupar reduz a sobrecarga de escolha: por tempo (recentes), por progresso (rascunhos, em andamento) e por padrão (relacionados).
8. Hierarquia visual:
   - o teste de apertar os olhos;
   - estilos de texto do sistema, uma escala pronta que acompanha o texto maior;
   - cores semânticas, nomeadas pelo papel e não pela aparência;
   - uma cor de destaque usada com parcimônia.

Citação: "Where can I go from here?" (Apple)

#### Y20 — The future of design systems and AI (Schema by Figma 2025)
Figma (Matt Fichtner) · 2025-11-20 · 11:54 · <https://www.youtube.com/watch?v=N2NwII5mAU4> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: impacto da IA no design · contexto espalhado · ligar design e código · integração com serviços vivos.
- Texto-base: o recap oficial "Schema 2025: Design systems for a new era" (Paige Costello, Figma, 2025-10-28). **Lido por um resumo automático da página,** que só carrega com JS [NÃO CONFIRMADO palavra por palavra].

1. Produto, design e engenharia se misturam, e mais gente e mais IA constroem interface. O design system vira um sistema vivo e **o contexto de que a IA precisa.**
2. O problema é o contexto espalhado. A solução passa por nomes compartilhados entre design e código, pelo mapeamento de componente para arquivo (Code Connect) e pela sintaxe das variáveis no código.
3. Diretrizes explícitas para as ferramentas de IA seguirem o sistema (o MCP do Figma com "guidelines").
4. Recursos anunciados:
   - variáveis no formato DTCG 1.0, para importar e exportar;
   - coleções estendidas para multimarca;
   - "slots" nos componentes;
   - um linter que sugere o token no lugar de um valor cru.
5. Qualidade se garante definindo o padrão que os contribuidores (pessoas e IA) seguem, não restringindo quem desenha.

Citação (título do recap): "Design systems for a new era"

#### Y21 — Design Systems vs. Style Guides
NNgroup · 2024-11-25 · 2:01 · <https://www.youtube.com/watch?v=5BgKwkpJQdE> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: o artigo homônimo (NN/g, 2024-05-24).

1. Design system é o conjunto completo de padrões para gerir design em escala. Guia de estilo é um documento específico (visual, conteúdo, marca). A relação é de pai e filho.
2. O repositório do sistema reúne:
   - guias de estilo;
   - a biblioteca de componentes, com todos os **estados** (habilitado, hover, foco, desabilitado) e o código;
   - a biblioteca de padrões, com grupos de componentes como o cabeçalho de página;
   - os recursos: arquivo de design, logos, fontes, ícones.
3. Precisa de manutenção contínua e de um dono.
4. O ganho é uma linguagem comum entre times e menos duplicação.

Citação (artigo-base): "Design systems require continuous maintenance and oversight"

---

## 2. Síntese por tema

### 2.1 Escrita de interface
- **Menos palavras, na ordem certa.** Tire o enchimento e a repetição, comece pelo porquê e mantenha uma lista de termos (Y01). Pirâmide invertida, resumo e "quer saber mais?" (Y02).
- **Texto longo tem lugar:** regras, dinheiro e confiança. Mas com resumo no topo, sumário, negrito em no máximo 30% e destaques (Y03).
- **Rótulo diz o que acontece depois,** e uma frase de segurança tira o medo em passos que mexem com dinheiro (Y04). Isso continua o doc 18 V13 e o doc 21 W09.
- **O texto gerado por IA segue as mesmas regras da web** (Y02).

### 2.2 Acessibilidade testada de verdade
- **Uma matriz de tarefas comuns por recursos de acessibilidade,** e só se declara suporte quando todas as tarefas passam (Y06).
- **Teclado primeiro** (Y07, Y18). O leitor de tela é testado à parte, porque passa onde o teclado falha e vice-versa (Y18).
- **Deficiência é contexto,** a lacuna entre a pessoa e o ambiente. Dívida de inclusão se registra; personalização e vários sentidos fecham a lacuna (Y05).
- Texto a 200% sem truncar; movimento que se **modifica** em vez de sumir (Y06). Isso confirma a regra de movimento reduzido já aplicada num produto real.

### 2.3 Erros e notificações
- **Mensagem adaptativa, por sub-regra.** O back-end já sabe o que falhou (Y09).
- **Uma rubrica objetiva** (visibilidade, comunicação, eficiência) para revisar mensagens, sem culpar e preservando o que foi digitado (Y08).
- **Notificação relevante, no momento certo, não repetitiva e informativa.** Assunto e remetente fazem o trabalho (Y10).

### 2.4 Busca e filtros
- **E entre tipos de filtro, OU dentro do tipo** (Y12).
- **"Sem resultados" nunca é beco sem saída:** alternativas, categorias, ajuda (Y11). Escopo sugerido enquanto se digita, nunca pré-selecionado (Y13).

### 2.5 Formulários e autenticação
- **Passkeys como ponte:** autofill condicional no campo de usuário, criação automática depois de um login com senha salva, página de gestão e recuperação que registra uma nova passkey (Y14).
- **Menos digitação:** CEP → cidade e UF, com os campos novos **abaixo** do CEP (Y15). Autopreenchimento correto em todo formulário (Y14).

### 2.6 Desempenho e densidade
- **Medir com o aparelho e a rede de quem usa,** com CPU calibrada e dados de campo ao lado do local (Y16).
- **Densidade é valor dividido por tempo e espaço.** Em tela de trabalho, rapidez pesa mais que apertar elementos. Abaixo de 100 ms, nada de animação. Faixas de espera claras: pista visual, indicador, barra, "avisamos quando terminar" (Y17). Isso reforça o doc 18 V26.

### 2.7 Gráficos e dashboards
- **As heurísticas críticas do Chartability são o piso:** contraste das marcas, nada só visual, título que diz a conclusão, tabela junto, teclado e instruções (Y18).

### 2.8 Estrutura e design systems
- **Onde estou, o que posso fazer, para onde vou** (Y19). Aba e menu servem para navegar; as ações ficam na tela.
- **O design system é o contexto da IA:** nomes compartilhados entre design e código, tokens exportáveis e diretrizes para agentes (Y20).
- **O sistema precisa de dono e de documentação dos estados de cada componente** (Y21).

---

## 3. Checklist (complementa os docs 18 §3 e 21 §4)

**Escrita**
- [ ] Nenhuma mensagem do sistema tem "simplesmente", "rapidamente", "apenas", "Ops", "Desculpe" ou exclamação sem motivo (Y01).
- [ ] Instruções e notificações começam pelo benefício ("Para receber…, faça…") (Y01).
- [ ] Os termos do produto estão numa lista (usamos | evitamos | definição), incluindo os rótulos de botão (Y01).
- [ ] Texto longo (termos, regras) tem resumo no topo, sumário e negrito em no máximo 30% (Y03).
- [ ] Passos com dinheiro têm uma frase de segurança junto do botão (Y04).

**Acessibilidade**
- [ ] Há uma matriz de tarefas comuns × recursos (teclado, leitor de tela, 200%, contraste, só cor, movimento reduzido) com resultado por tarefa (Y06).
- [ ] O teste de teclado de um minuto passa em toda tela nova (Y07).
- [ ] Existe um registro de "dívida de inclusão" (Y05).

**Erros e notificações**
- [ ] A mensagem de erro diz a sub-regra que falhou, sem "inválido" (Y08, Y09).
- [ ] O que foi digitado é preservado depois do erro (Y08).
- [ ] O e-mail tem o assunto com a informação primeiro, um remetente reconhecível e a primeira linha útil (Y10).
- [ ] Cada tipo de notificação pode ser desligado separadamente (Y10).

**Busca, filtros e formulários**
- [ ] Filtros de seleção múltipla: OU dentro do tipo, E entre tipos (Y12).
- [ ] "Sem resultados" oferece pelo menos dois caminhos (Y11).
- [ ] Nenhum escopo vem pré-selecionado (Y13).
- [ ] Endereço: CEP primeiro, cidade e UF abaixo, e a correção manual continua possível (Y15).

**Desempenho e gráficos**
- [ ] O orçamento de LCP e INP é medido com CPU "intermediária" calibrada e Slow 4G (Y16).
- [ ] Nenhuma animação em respostas abaixo de 100 ms; esperas acima de 10 s têm barra com quanto falta (Y17).
- [ ] Todo gráfico tem título com a conclusão, tabela, marcas com contraste e não depende de cor (Y18).

---

## 4. Lições gerais para produtos com área logada (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico e listava o
> estado de um produto específico (o que já existia, o que estava em ramo aguardando merge e o que foi lido no código
> dele). O MANIFESTO §3 proíbe estudo "para um cliente". As recomendações abaixo mantêm os fatos e as referências aos
> vídeos (Y01–Y21) e valem para qualquer produto com cadastro, painel e e-mails transacionais. O antes/depois está em
> `docs/diario/execucoes/indice-F-ligacao-e-fechamento--MD_EXECUCAO.md`.

### (a) Ferramentas e rotinas

1. **Matriz de acessibilidade por tarefa comum** (Y06, Y07, Y18). Um arquivo de QA com as tarefas mais comuns do produto nas linhas (entrar com 2FA; criar um registro; ver e filtrar uma lista; enviar documento; analisar e aprovar; registrar um recebimento).
   Nas colunas: teclado (teste de um minuto); NVDA e VoiceOver; zoom de 200% e reflow em 320 px; cores forçadas; movimento reduzido; nada só por cor.

   Cada célula fica passa, falha ou não se aplica, com data e o link do defeito. Uma tarefa só fica "acessível" quando todas as colunas passam. A matriz dá forma a um roteiro de leitor de tela e vira o registro da "dívida de inclusão" (Y05).
2. **Rotina de desempenho com CPU calibrada** (Y16): uma vez por ciclo, gravar no DevTools as três telas mais usadas com o preset "celular intermediário" calibrado e Slow 4G. Registrar LCP e INP, e o INP de digitar e enviar nos filtros GET. Complementa uma auditoria de Lighthouse sem throttling calibrado [INFERÊNCIA].
3. **Chartability como critério de aceite de painel gráfico**, aplicado antes de instalar qualquer gráfico. As 14 heurísticas críticas formam o checklist do PR (Y18).

### (b) Componentes e padrões

1. **E-mails transacionais com a informação primeiro** (Y10, Y01):
   - assunto começando pela ação ou fato, com a marca no fim ("Confirme seu novo e-mail — Marca", e não "Marca — confirme seu novo e-mail");
   - primeira linha do corpo dizendo o porquê ("Para continuar acessando, confirme…");
   - remetente fixo e reconhecível.

   É texto e não depende de framework de e-mail (MJML, doc 22 (b)1). Pode ir antes.
2. **Catálogo de mensagens adaptativas** (Y09, Y08). Quando a API devolver `campos: {nome: {codigo, mensagem}}`, fixar de 4 a 7 códigos por campo complexo, com o texto no front:
   - e-mail: falta o @, falta o domínio, espaço no meio;
   - telefone: faltam dígitos, DDD ausente;
   - documento fiscal (CPF/CNPJ no Brasil): dígito verificador, tamanho, letras no CNPJ alfanumérico;
   - senha: cada regra em falta;
   - valor monetário: formato, limite.

   No login, manter a mensagem genérica, a menos que a API tenha limite por IP e por minuto (verificar antes).
3. **"Em resumo" no topo de termos, privacidade, segurança e regras de comissão ou preço** (Y03). Um bloco de 3 a 5 tópicos com destaque visual antes do texto longo. O sumário da página ajuda a navegar; o resumo é o que costuma faltar [INFERÊNCIA: não auditei texto de nenhum produto linha a linha].
4. **Frase de segurança junto das ações com dinheiro ou efeito externo** (Y04). Por exemplo, ao registrar um recebimento ou aprovar um pagamento: "A outra parte só é avisada depois que você confirmar", "Nada é pago agora". Complementa a caixa de confirmação.
5. **Passkeys como melhoria progressiva na entrada** (Y14), com prioridade baixa porque dependem do servidor:
   - `autocomplete="username webauthn"` no campo de e-mail, inofensivo sem JS;
   - registro e login por WebAuthn no script, só como melhoria;
   - página "Segurança da conta" com as passkeys (nome do provedor, último uso, remover);
   - recuperação por e-mail verificado.

   Biblioteca de servidor (ex.: `webauthn-rs`, em Rust) **não conferida** quanto a versão e licença [NÃO CONFIRMADO]. O 2FA por app autenticador continua.
6. **Busca da área de gestão com escopo** (Y13, Y11), prioridade baixa: um campo único em `/admin/busca?q=…&em=…` (GET, sem JS), cobrindo as entidades principais, com o escopo **"Tudo" como padrão**. Quando não houver resultado, sugerir os outros escopos e a lista completa. Depende de uma rota no servidor.

### (c) Regras para um sistema de design

1. **Escrita (junto de um glossário de verbos):**
   - sem enchimento em mensagens do sistema ("simplesmente", "apenas", "rapidamente", "Ops", "Desculpe", exclamação);
   - instrução e notificação começam pelo benefício;
   - **glossário de substantivos** ao lado do de verbos, com três colunas: termo que usamos, termos que evitamos, definição. Por exemplo: indicação × lead × contato; comissão × repasse; cota × parcela (Y01).
2. **Rubrica de mensagem de erro no PR** (Y08): toda mensagem nova é avaliada em visibilidade, comunicação e eficiência. Proibido "inválido", "incorreto" e "ilegal". A mensagem diz como resolver e o que foi digitado é preservado.
3. **Notificações e e-mails** (Y10): só o que é relevante e no momento certo, sem repetir. Assunto com o fato na frente. Cada tipo de aviso pode ser desligado na conta, e o link para isso vai no próprio e-mail [INFERÊNCIA: depende de o produto ter preferências de notificação; NÃO CONFIRMADO em qualquer produto específico].
4. **Filtros de seleção múltipla** (Y12): OU dentro do tipo e E entre tipos, e a lógica aparece no resumo ("Situação: Pendente ou Aprovada · Produto: A").
5. **Busca** (Y11, Y13): nunca entregar uma lista vazia sem dois caminhos (tirar filtro ou escopo, ir para a lista completa, falar com o suporte). Nenhum escopo pré-selecionado.
6. **Endereço** (Y15): CEP primeiro, cidade e UF **abaixo**, com correção manual. Sem JS, o servidor preenche cidade e UF no retorno do envio e pede confirmação.
7. **Desempenho percebido** (Y17, Y16):
   - orçamento por tela de LCP abaixo de 2,5 s e INP abaixo de 200 ms, medido com o preset "intermediário" calibrado [INFERÊNCIA: são os limiares "bons" do Core Web Vitals];
   - nada de animação em respostas abaixo de 100 ms;
   - processos acima de 1 minuto (importação em lote) deixam a pessoa sair e avisam ao terminar.
8. **Densidade de valor** (Y17): telas de trabalho são julgadas por valor dividido por tempo e espaço, não pelo número de elementos. Ao redesenhar, comparar o tempo da tarefa antes e depois, não só a aparência.
9. **Três perguntas por tela na revisão de design** (Y19): onde estou (título da tela, não a marca), o que posso fazer (ações daquela tela) e para onde vou (migalhas, voltar). Menu e abas servem para navegar; ações nunca ficam no menu lateral.
10. **Conteúdo gerado por IA** (Y02): resposta primeiro, listas de verdade, negrito no essencial, sem tom de vendas, e "ver mais" em vez de um parágrafo longo.
11. **Gráficos** (Y18): título com a conclusão, tabela ao lado, contraste de 3:1 das marcas contra o fundo e 4,5:1 nos textos, padrão ou rótulo além da cor, e nenhuma interação só por mouse.
12. **Componentes documentados com todos os estados** (Y21): a vitrine mostra habilitado, hover, foco, desabilitado (com motivo), erro e carregando para cada componente, com um dono nomeado no README do pacote [INFERÊNCIA: a cobertura de estados de cada biblioteca precisa ser conferida].

### As 5 recomendações mais fortes
1. **(b)1 E-mails com a informação primeiro:** assunto que começa pela marca esconde a ação; é texto puro e barato.
2. **(c)1 Escrita sem enchimento + glossário de substantivos,** completando o de verbos.
3. **(b)2 + (c)2 Mensagens de erro adaptativas por código e rubrica no PR,** preparando a validação de campos fiscais (CNPJ com letras).
4. **(a)1 Matriz de tarefas comuns × recursos de acessibilidade,** que dá forma ao roteiro de leitor de tela e à dívida de inclusão.
5. **(a)2 + (c)7 Desempenho medido com CPU calibrada e orçamento de LCP/INP por tela.**

**Ordem sugerida:**
1. (b)1, (c)1 e (c)2, que são só texto.
2. (a)1 numa sessão manual.
3. (a)2 e (c)7 no próximo ciclo de QA.
4. (b)2 junto da validação de campos.
5. O resto quando surgir a necessidade (gráficos, busca, endereço, passkeys).

Conceitos que generalizam estas lições: [28 — formulários](../../03_conhecimento/design/conceitos/28-formularios.md), [30 — erro e recuperação](../../03_conhecimento/design/conceitos/30-erro-e-recuperacao.md), [52 — mensagens de erro e de sistema](../../03_conhecimento/design/conceitos/52-mensagens-de-erro-e-sistema.md), [34 — velocidade de carga](../../03_conhecimento/design/conceitos/34-velocidade-de-carga.md), [39 — semântica e nomes](../../03_conhecimento/design/conceitos/39-semantica-e-nomes.md), [32 — busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md).

---
## 5. Limites
- **Transcrições do YouTube:** continuaram bloqueadas, e só a Apple publica transcrição oficial. Os outros 17 vídeos foram estudados pelo texto-base do mesmo autor ou instituição. Y04 e Y12 só pela descrição detalhada, porque o artigo da Baymard é pago ou não foi achado. O que só foi dito no vídeo não foi visto [NÃO CONFIRMADO].
- **Texto-base antigo:** os de Y07 (2014), Y10, Y15, Y09 e Y11 (2023–2025) são anteriores aos vídeos; os vídeos os resumem, segundo a descrição.
- **Y20:** o recap da Figma foi lido por um resumo automático da página (WebFetch), porque o HTML só carrega com JS.
- **Temas pedidos e não cobertos:**
  - **onboarding:** nenhum vídeo 2025–2026 com texto-base foi achado; Y19 e Y14 tocam no primeiro uso;
  - **Into Design Systems e Clarity:** nenhum vídeo encontrado;
  - **Config 2026:** outras palestras (Notion, Mercury, Norbert Health) ficaram de fora por não ter texto;
  - **agentes além do chat:** só Y02 e Y20; o doc 21 W18 e W19 já cobriram.
- **Produto real:** nada foi alterado nem testado. Os achados [LIDO] vêm de grep e leitura do código dele (identidade omitida).

## 6. Fontes (acessadas em 2026-10-23)
- **Vídeos:** os 21 da §0, com link, canal, data de publicação, duração, descrição e capítulos (via `yt-dlp`).
- **Transcrições oficiais:** developer.apple.com/videos/play/wwdc2025/404, /316, /224 e /359.
- **Textos-base:**
  - nngroup.com/articles: `keyboard-accessibility`, `error-message-guidelines`, `genai-write-for-the-web`, `formatting-long-form-content`, `design-systems-vs-style-guides`, `smartwatch-interactions`;
  - baymard.com: `/premium/blog/adaptive-validation-error-messages`, `/blog/no-results-page`, `/blog/zip-code-auto-detection`, `/blog/search-scope`, `/research-articles/autocomplete-design`;
  - developer.chrome.com/blog: `io26-web-identity`, `devtools-realtime-cwv`, `devtools-insights-sidebar`, `devtools-grounded-real-world`;
  - matthewstrom.com/writing/ui-density/;
  - github.com/Chartability/POUR-CAF;
  - figma.com/blog/schema-2025-design-systems-recap/ (via WebFetch).
- **Busca de apoio:** a convenção E/OU de filtros na documentação de Shopify e WooCommerce (Y12) e o artigo de busca com escopo da NN/g (Y13).
- **Produto real, só leitura:** documento de sistema de design, registros de melhorias, componente de layout, assuntos de e-mail e grep por CEP, WebAuthn/passkey e busca global (caminhos omitidos, MANIFESTO §3).
- **Doc 22 §6,** para não repetir as recomendações da outra sessão.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../../03_conhecimento/design/conceitos/11-gestalt.md) — Design gráfico
- [Processo de design e brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Densidade de informação](../../03_conhecimento/design/conceitos/21-densidade.md) — Layout e composição de página
- [Dados densos: tabelas, gráficos e painéis](../../03_conhecimento/design/conceitos/23-dados-densos.md) — Layout e composição de página
- [Carga cognitiva e decisão](../../03_conhecimento/design/conceitos/24-carga-cognitiva-e-decisao.md) — UX design
- [Arquitetura de informação e navegação](../../03_conhecimento/design/conceitos/25-arquitetura-de-informacao-e-navegacao.md) — UX design
- [Fluxo e tarefa](../../03_conhecimento/design/conceitos/26-fluxo-e-tarefa.md) — UX design
- [Formulários (como pedir: campo, rótulo, ordem, validação)](../../03_conhecimento/design/conceitos/28-formularios.md) — UX design
- [Erro e recuperação (prevenir, mostrar, corrigir, desfazer)](../../03_conhecimento/design/conceitos/30-erro-e-recuperacao.md) — UX design
- [Busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md) — UX design
- [Toque e modos de entrada (dedo, mouse, teclado, voz)](../../03_conhecimento/design/conceitos/33-toque-e-modos-de-entrada.md) — UX design
- [Resposta à interação (INP) e desempenho percebido](../../03_conhecimento/design/conceitos/35-resposta-a-interacao.md) — Qualidade e performance de front-end
- [Acessibilidade: teclado e foco](../../03_conhecimento/design/conceitos/40-teclado-e-foco.md) — Qualidade e performance de front-end
- [Voz e tom](../../03_conhecimento/design/conceitos/45-voz-e-tom.md) — Branding
- [Título que diz o trabalho](../../03_conhecimento/design/conceitos/49-titulo-que-diz-o-trabalho.md) — Copywriting aplicado
- [Microcopy de ação e rótulo](../../03_conhecimento/design/conceitos/51-microcopy-de-acao.md) — Copywriting aplicado
- [Mensagens de erro e de sistema](../../03_conhecimento/design/conceitos/52-mensagens-de-erro-e-sistema.md) — Copywriting aplicado
- [Texto escaneável e legível](../../03_conhecimento/design/conceitos/54-texto-escaneavel.md) — Copywriting aplicado
- [Pesquisa e teste com usuários](../../03_conhecimento/design/conceitos/63-pesquisa-e-teste-com-usuarios.md) — Processo (transversal)
<!-- indice:fim -->
