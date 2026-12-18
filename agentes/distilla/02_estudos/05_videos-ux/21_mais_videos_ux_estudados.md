# 21 — Mais vídeos de UX estudados (20 vídeos, 2025–2026)

> Estudo de 2026-10-23, segunda rodada depois do [doc 18](18_videos_ux_estudados.md), sem repetir nenhum dos 30 vídeos dele (conferido por ID). Foco nas lacunas que o doc 18 §5 deixou: plataforma web 2025–2026 (Chrome/I/O), sistemas de design de plataforma (Apple WWDC25, Material 3 Expressive), NN/g e Baymard recentes, UX de interfaces com IA, movimento e apps React/Next. Inclui a **reconferência de suporte de navegador** que o doc 18 marcou como pendente (§2).
>
> **Aviso de método.** Nesta rodada, o YouTube bloqueou as legendas:
> - a API de transcrição devolveu `IpBlocked`;
> - o `yt-dlp` recebeu HTTP 429, mesmo com runtime JS e impersonação de navegador;
> - no navegador embutido, o próprio player recebeu 429 no endpoint de legendas;
> - um serviço público de transcrição e um front-end Invidious também voltaram bloqueados.
>
> Não insisti, para não prolongar o bloqueio. Usei então o caminho de reserva previsto no pedido original: descrição e capítulos de cada vídeo, mais o **texto-base oficial** do mesmo autor ou instituição (artigo que o vídeo resume, post do Chrome, transcrição oficial da Apple). Cada ficha diz de onde veio o conteúdo. Nenhuma lição foi inventada a partir do título.
>
> Marcas:
> - **[TRANSCRIÇÃO OFICIAL]**: transcrição publicada pelo dono do vídeo, lida inteira;
> - **[SEM TRANSCRIÇÃO: texto-base]**: lições tiradas do texto oficial indicado na descrição ou do mesmo autor, mais capítulos e descrição;
> - **[LIDO]**: lido no código ou na doc;
> - **[MEDIDO]**: consultado ou contado por mim nesta data;
> - **[NÃO CONFIRMADO]**: dito na fonte e não verificado;
> - **[INFERÊNCIA]**: conclusão minha.

| | |
|---|---|
| Vídeos | **20**, todos publicados entre 2025-02 e 2026-10 |
| Fonte do conteúdo | 2 transcrições oficiais (Apple) · 18 sem transcrição no YouTube, com texto-base oficial, descrição e capítulos |
| Canais | Chrome for Developers 5 · NN/g 7 · Baymard 2 · Apple Developer 2 · Android Developers 1 · Vitaly Friedman (George Labs) 1 · Dive Club (Emily Campbell) 1 · Callstack (Aurora Scharff) 1 |
| Baseline | 34 recursos de CSS/HTML consultados na API do webstatus.dev em **2026-10-23** [MEDIDO] (§2) |
| Produto real | Estudo de caso num produto real (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3). Já inclui duas frentes de UX; as recomendações (§5) não repetem o que está feito |

---

## 0. Resumo em uma tabela

| Nº | Vídeo | Canal / quem fala | Publicado | Duração | Tema | Fonte do conteúdo |
|---|---|---|---|---|---|---|
| W01 | What's new in Web UI (Google I/O 2026) | Chrome for Developers (Una Kravets, Bramus Van Damme) | 2026-05-22 | 43:54 | plataforma, CSS novo | texto-base: recap I/O 2026 + 3 guias do Chrome + una.im |
| W02 | Top 3 premium web experiences updates from Google I/O 2026 | Chrome for Developers (Una Kravets) | 2026-06-22 | 2:35 | plataforma | texto-base: recap I/O 2026 + guia de VT por elemento |
| W03 | 95: Updates to View Transitions (The CSS Podcast) | Chrome for Developers (Una, Bramus) | 2026-10-06 | 17:45 | movimento | texto-base: "What's new in view transitions (2025 update)" |
| W04 | Web animations today and tomorrow (I/O 2025) | Chrome for Developers (Bramus) | 2025-05-22 | 19:22 | movimento | texto-base: 3 artigos indicados na descrição |
| W05 | Modern Web Guidance: Modal dialog transitions | Chrome for Developers | 2026-10-20 | 2:40 | modal, agentes | descrição + doc Modern Web Guidance |
| W06 | WWDC25: Meet Liquid Glass | Apple Developer | 2025-06-09 | 19:33 | sistema de plataforma | **transcrição oficial** (sessão 219) |
| W07 | WWDC25: Get to know the new design system | Apple Developer | 2025-06-09 | 18:14 | sistema de plataforma | **transcrição oficial** (sessão 356) |
| W08 | Build next-level UX with Material 3 Expressive | Android Developers | 2025-05-22 | 22:22 | sistema de plataforma | texto-base: "Better, Easier, Emotional UX" (design.google) |
| W09 | Buttons vs. Links | NNgroup | 2025-04-21 | 3:28 | ações | descrição + "Better Link Labels" (NN/g) |
| W10 | Card View vs. List View | NNgroup | 2025-04-14 | 4:32 | listas | descrição + "Cards: UI-Component Definition" (NN/g) |
| W11 | Inattentional Blindness in Interfaces | NNgroup (Megan Chan) | 2025-10-13 | 3:46 | atenção, feedback | capítulos + "Change Blindness…" (NN/g) |
| W12 | Are You Supporting Legacy Users? | NNgroup | 2026-09-28 | 3:20 | apps complexos | capítulos + "3 Complex-App User Types" (NN/g) |
| W13 | Fixing the Most Overlooked Mobile Filtering Issue | Baymard Institute | 2025-03-18 | 4:54 | filtros, celular | descrição + "Display 'Applied Filters' in an Overview" |
| W14 | Provide a Hover Delay of 300–500ms for Drop-Down Menus | Baymard Institute | 2025-06-16 | 3:02 | navegação | texto-base homônimo (Baymard) |
| W15 | GenUI: AI-Generated Interfaces | NNgroup | 2025-09-29 | 4:21 | IA | texto-base: "Generative UI and Outcome-Oriented Design" |
| W16 | Humanizing AI Does Not Help Your Users | NNgroup | 2025-11-03 | 3:37 | IA | texto-base: "The ELIZA Effect" |
| W17 | 47. Designing AI Experiences (podcast) | NNgroup (Caleb Sponheim) | 2025-02-21 | 39:39 | IA | capítulos + "AI Features Must Solve Real User Problems" |
| W18 | Design Patterns For AI Interfaces in 2026 | George Labs (Vitaly Friedman) | 2026-02-18 | 35:40 | IA | texto-base: artigo homônimo de Vitaly (Smashing, 2025-07) |
| W19 | Emily Campbell — AI UX Deep Dive | Dive Club | 2025-11-24 | 42:53 | IA | capítulos + catálogo Shape of AI (da própria autora) |
| W20 | Modern React Patterns: Concurrent Rendering, Actions & What's Next | Callstack (Aurora Scharff, RUC 2025) | 2025-09-10 | 26:31 | apps React/Next | capítulos + "Building Reusable Components with React 19 Actions" (da autora) |

---

## 1. Fichas por vídeo

### 1.1 Plataforma web e CSS novo (Chrome)

#### W01 — What's new in Web UI (Google I/O 2026)
Chrome for Developers (Una Kravets, Bramus Van Damme) · 2026-05-22 · 43:54 · <https://www.youtube.com/watch?v=uT7MVcCQ4rw> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: o recap "15 updates from Google I/O 2026" (2026-05-19), os guias de element-scoped view transitions (2026-03-27) e de scroll-triggered animations (2025-12-12), "Automated accessible text with contrast-color()" (una.im, 2026-03-12) e a doc Modern Web Guidance.
- Capítulos: preferências do usuário · interações naturais · navegação guiada · maximizar conteúdo e reduzir ruído · adaptar ao formato · HTML-in-canvas · Modern Web Guidance.

1. A palestra se organiza nos mesmos cinco princípios de "experiência premium" da fala de Una no CSS Day (doc 18 V19). Eles viraram a agenda oficial do Chrome para UI.
2. `contrast-color(cor)` devolve preto ou branco, o que der mais contraste pelo critério WCAG 2 de 4,5:1. Erra em tons médios. Baseline *newly* desde 2026-04-10 (§2).
3. **Transições por elemento** (`elemento.startViewTransition()`, Chrome 147): só aquela parte anima, o resto da página continua clicável e popovers não ficam cobertos. Por enquanto só no Chrome.
4. **Animações disparadas por rolagem** (`timeline-trigger` + `animation-trigger`, Chrome 145) substituem o IntersectionObserver em efeitos de "entrar ao aparecer". Só no Chrome.
5. Plataforma para agentes:
   - **WebMCP** expõe formulários e funções da página a agentes do navegador (origin trial no Chrome 149);
   - **Modern Web Guidance** é um pacote de *skills* para agentes de código que escreve CSS e HTML modernos respeitando um alvo de Baseline.
6. *Immediate UI mode*: o botão "Entrar" abre direto as senhas e passkeys salvas no navegador.
7. O *Baseline Checker* cruza o Google Analytics com o Baseline para escolher o alvo de compatibilidade pelo público real.

Citação (descrição oficial): "ship better user experiences with less code"

#### W02 — Top 3 premium web experiences updates from Google I/O 2026
Chrome for Developers (Una Kravets) · 2026-06-22 · 2:35 · <https://www.youtube.com/watch?v=_4tZy3yCmQw> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: HTML-in-Canvas · element-scoped view transitions · Immediate UI mode.
- Texto-base: recap I/O 2026 e o guia de transições por elemento.

1. **HTML-in-Canvas** (origin trial) põe elementos DOM reais dentro de um canvas WebGL/WebGPU. Busca, acessibilidade e tradução automática continuam funcionando, ao contrário de texto desenhado no canvas.
2. Transições por elemento rodam em paralelo, cada uma no seu pedaço da página, sem travar a interação.
3. Login unificado (senha e passkey) gerenciado pelo navegador.
4. [INFERÊNCIA] Tudo isso é Chrome-first. Em produto que precisa de Safari e Firefox, entra só como melhoria progressiva.

Citação (descrição): "create dynamic, high-fidelity web experiences"

#### W03 — 95: Updates to View Transitions (The CSS Podcast)
Chrome for Developers (Una Kravets, Bramus Van Damme) · publicado 2026-10-06 (episódio original de 2025-11-05) · 17:45 · <https://www.youtube.com/watch?v=_9wjJ1ddHs8> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "What's new in view transitions (2025 update)", de Bramus (2025-10-08), indicado na descrição.

1. As transições na mesma página (`document.startViewTransition()`, `view-transition-class`, `:active-view-transition`) viraram Baseline *newly* com o Firefox 144 (2025-10-14) [MEDIDO §2].
2. `view-transition-name: match-element` dá nome automático a cada elemento, o que permite animar listas grandes sem inventar cem nomes.
3. Grupos aninhados (Chrome 140) mantêm recorte e efeitos 3D durante a transição.
4. O React incorporou `<ViewTransition>` (canary em 2025-10).
5. Transições entre páginas (MPA, `@view-transition { navigation: auto }`) continuam **limited**: não há suporte no Firefox [MEDIDO §2].
6. `document.activeViewTransition` e `waitUntil()` permitem acompanhar e segurar a transição.

Citação (artigo-base): "A lot has changed since we shipped same-document view transitions in 2023."

#### W04 — Web animations today and tomorrow (Google I/O 2025)
Chrome for Developers (Bramus Van Damme) · 2025-05-22 · 19:22 · <https://www.youtube.com/watch?v=UcXWY057YuQ> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: animação e necessidades do usuário · entrada/saída · tempo e easing · animar até `height: auto` · animar `<details>` · scroll-driven · view transitions.
- Texto-base: "Four new CSS features for smooth entry and exit animations", "Animate to height: auto" (2024-09-17) e "More options for styling `<details>`" (2024-11-06).

1. Entrada e saída **sem JS**, com três peças (todas Baseline *newly* desde 2024-08):
   - `@starting-style` para o estado antes de aparecer;
   - `transition-behavior: allow-discrete` para poder transicionar `display`;
   - `overlay` para manter o elemento na camada superior enquanto some.
2. `dialog[open]` e `:popover-open` podem ser animados só com CSS. Declare `transition-behavior` **depois** do atalho `transition`, senão ele volta a `normal`.
3. `interpolate-size: allow-keywords` no `:root` anima até `height: auto`. É *limited* (só Chrome), mas funciona como melhoria: sem suporte, só não anima.
4. `<details>` agora aceita `display: flex/grid`, e `::details-content` estiliza o miolo (*newly* desde 2025-09-16). Para animar o fechamento, transicione `content-visibility` com `allow-discrete`.
5. O artigo-base lembra que todo código de animação precisa respeitar `prefers-reduced-motion`.

Citação (artigo-base): "Motion is a core part of any digital experience"

#### W05 — Modern Web Guidance in your AI workflow: Modal dialog transitions
Chrome for Developers · 2026-10-20 · 2:40 · <https://www.youtube.com/watch?v=WccuSkL7KOQ> · **[SEM TRANSCRIÇÃO: texto-base]**
- Fonte: descrição e a doc developer.chrome.com/docs/modern-web-guidance.

1. Modal se faz com `<dialog>`, que já vem na camada superior e dispensa `z-index` manual.
2. Entrada e saída animadas com `@starting-style` e `transition-behavior: allow-discrete`, **incluindo** a propriedade `overlay`, sempre respeitando reduced motion.
3. A instrução vai para o agente de código como *skill*, para ele não reinventar modais em JS.
   - Instalação para Claude Code: `claude plugin install modern-web-guidance@claude-plugins-official`, ou `npx skills add GoogleChrome/modern-web-guidance` [LIDO na doc].
4. A mesma doc lista outros casos que as skills cobrem: migrar tooltips para popover com anchor, montar uma CSP inicial e corrigir INP e LCP.

Citação (descrição): "without relying on complex JavaScript hacks"

### 1.2 Sistemas de design de plataforma (Apple, Google)

#### W06 — WWDC25: Meet Liquid Glass
Apple Developer · 2025-06-09 · 19:33 · <https://www.youtube.com/watch?v=IrGYUq1mklk> · **[TRANSCRIÇÃO OFICIAL]** (developer.apple.com/videos/play/wwdc2025/219/, 2.963 palavras)
1. Liquid Glass é um material que funciona como lente: separa a camada de controles da de conteúdo sem esconder o conteúdo. Aparece e some variando a lente, não com um fade.
2. Visual e movimento foram desenhados juntos. Os controles "acendem" e flexionam ao toque e ficam quietos em repouso.
3. O menu se abre a partir do botão que o chamou, o que deixa explícita a relação entre a origem e o conteúdo.
4. O material se adapta ao que está atrás: mais sombra sobre texto, tinta ajustada para legibilidade. Elementos pequenos alternam entre claro e escuro; os grandes não, porque a troca distrairia.
5. Usar **só na camada de navegação** que flutua sobre o conteúdo. Nunca em tabelas e listas, onde compete com o conteúdo e confunde a hierarquia. Nunca vidro sobre vidro.
6. Há duas variantes, que não se misturam: *Regular* (o padrão, adaptável) e *Clear* (só sobre mídia rica, com uma camada de escurecimento).
7. Cor com parcimônia: tingir só a ação primária. Se tudo é tingido, nada se destaca, e a cor da marca vai para a camada de conteúdo.
8. A acessibilidade vem embutida:
   - "Reduzir transparência" deixa o vidro fosco;
   - "Aumentar contraste" o torna preto ou branco com borda;
   - "Reduzir movimento" **diminui a intensidade** dos efeitos e tira a elasticidade.

Citação: "best reserved for the navigation layer that floats above the content" (Apple)

#### W07 — WWDC25: Get to know the new design system
Apple Developer · 2025-06-09 · 18:14 · <https://www.youtube.com/watch?v=DS2ildqCrB0> · **[TRANSCRIÇÃO OFICIAL]** (sessão 356, 2.626 palavras)
1. Três eixos: linguagem visual (coesão), estrutura (navegação e conteúdo) e continuidade entre aparelhos.
2. Tipografia mais forte e alinhada à esquerda em alertas e onboarding, para facilitar a leitura.
3. **Concentricidade:** raios e margens alinhados a um centro comum. São três tipos de forma:
   - fixa;
   - cápsula, com raio igual à metade da altura;
   - concêntrica, com raio igual ao do pai menos o padding.

   Cantos "beliscados" ou abertos demais em contêineres aninhados denunciam raio errado.
4. A cápsula serve para toque. No desktop denso, retângulos arredondados nos controles pequenos e cápsula só para a ação de destaque.
5. A folha de ações nasce do botão que a acionou. Tarefa que interrompe o fluxo pede escurecimento do fundo (modal); tarefa paralela não escurece.
6. Barras limpas, sem fundos e bordas extras: a hierarquia vem do layout e do agrupamento, não da decoração. Agrupe por função e frequência e não junte ícone e texto no mesmo grupo, porque parece um botão só.
7. A ação primária fica separada e tingida. Com a barra lotada, as secundárias vão para um menu "Mais". A ação específica de uma tela fica junto do conteúdo, não na barra persistente.
8. Quando o ícone é ambíguo (o lápis é editar ou anotar?), use texto. Em menus, o ícone aparece só no primeiro item de um grupo relacionado.
9. O mesmo componente mantém anatomia e comportamento em todas as telas (seleção, navegação, estado), mesmo quando a forma muda.

Citação: "hierarchy should be expressed through layout and grouping" (Apple)

#### W08 — Build next-level UX with Material 3 Expressive
Android Developers (Aneesha Kommineni, Connie Shi, Andrew Lu) · 2025-05-22 · 22:22 · <https://www.youtube.com/watch?v=6IsFP3gD28E> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: pesquisa e impacto · componentes · progresso e navegação · formas · física de movimento · cor · tipografia.
- Texto-base: "Better, Easier, Emotional UX: the research behind Material 3 Expressive" (design.google).

1. A base são 46 estudos com mais de 18 mil participantes (eye tracking, questionários, experimentos, usabilidade). Os dados são do próprio Google e não achei replicação independente [NÃO CONFIRMADO].
2. Cor, forma, tamanho, movimento e contenção servem para levar o olhar ao que importa. Os elementos-chave foram achados **até 4× mais rápido**: um botão Enviar maior, logo acima do teclado e em cor secundária.
3. Nas versões expressivas, pessoas com 45 anos ou mais acharam os elementos tão rápido quanto as mais jovens, graças a botões maiores e contenção de alto contraste.
4. A preferência é forte (até 87% entre 18 e 24 anos), mas uma minoria relevante prefere versões calmas. Comece pela necessidade de quem usa.
5. **O contexto manda.** O que serve a um player de música pode não servir a um banco. Fugir do padrão piorou a usabilidade: uma lista de músicas virou colagem, e ações de e-mail perderam o rótulo.
6. Funcionalidade vem antes do enfeite. Siga as normas de acessibilidade e itere com pesquisa.

Citação (artigo-base): "No amount of expressive design will beat basic functionality."

### 1.3 NN/g e Baymard 2025–2026

#### W09 — Buttons vs. Links: What's the Difference and Why Does it Matter?
NNgroup · 2025-04-21 · 3:28 · <https://www.youtube.com/watch?v=hb_QYE2itO4> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: diferença · por que importa · 3 conclusões.
- Fontes: descrição e "Better Link Labels: 4Ss" (Kate Moran), indicado em "Read more".

1. Botão executa uma ação; link leva a outro lugar. Use o elemento certo, `<button>` ou `<a href>`: teclado, leitor de tela e "abrir em nova aba" dependem disso.
2. O que parece botão age como botão, e o que parece link navega. O estilo precisa ser consistente.
3. O rótulo de link segue os 4 S:
   - **específico**: diz o que há do outro lado;
   - **sincero**: cumpre a promessa no clique, sem formulário surpresa;
   - **substancial**: faz sentido lido sozinho;
   - **sucinto**: sem palavras sobrando.
4. "Saiba mais" é o novo "clique aqui". As pessoas varrem a página e leem os links sem o texto em volta.
5. As primeiras palavras do rótulo carregam a informação.

Citação (descrição): "Buttons trigger actions, while links navigate between pages"

#### W10 — Card View vs. List View
NNgroup · 2025-04-14 · 4:32 · <https://www.youtube.com/watch?v=3Zl_ZWuMetQ> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: lista · cartão · conclusão.
- Texto-base: "Cards: UI-Component Definition" (Page Laubheimer, NN/g).

1. **Lista:** ordenável, compacta e com varredura previsível (o preço sempre no mesmo lugar). É melhor para **buscar e comparar** itens do mesmo tipo.
2. **Cartão:** agrupa informação **heterogênea** e funciona como resumo com link para o detalhe. Bom em painéis com tipos diferentes de conteúdo.
3. Cartões apagam a sensação de ordem, ocupam mais espaço e pioram a comparação: o eye-tracking mostra o olho indo e voltando entre eles.
4. O cartão inteiro clicável aumenta a área de toque (lei de Fitts). As ações secundárias dentro dele precisam ficar claras.
5. Borda e fundo agrupam mais forte que a proximidade (princípio da região comum).

Citação (descrição): "List view allows for easy sorting and is space efficient"

#### W11 — Inattentional Blindness in Interfaces
NNgroup (Megan Chan) · 2025-10-13 · 3:46 · <https://www.youtube.com/watch?v=JWJZowq-V4o> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: no mundo real · em interfaces · como projetar · como testar.
- Texto-base: "Change Blindness Causes People to Ignore What Designers Expect Them to See" (NN/g), listado junto deste vídeo no guia de psicologia da NN/g.

1. Com a atenção presa na tarefa, a pessoa não vê o que está à vista (cegueira por desatenção). Mudanças que acontecem logo depois de a página recarregar também passam batido (cegueira à mudança).
2. **A vítima clássica é a mensagem de erro que aparece no alto depois do envio:** a tela "pisca" e 99% dela continua igual.
3. Indicadores de progresso pequenos e menus nas bordas da tela somem do radar.
4. Filtro aplicado sem indicação visível: a pessoa não percebe que a lista encolheu.
5. Antídotos:
   - evitar recarregar a página quando possível;
   - dar ênfase proporcional (contraste, tamanho, espaço; o teste de apertar os olhos);
   - pôr o elemento novo onde o olhar já está;
   - usar uma animação curta para explicar a mudança.
6. Para testar, observe se a pessoa percebe o elemento durante uma tarefa real, em vez de perguntar.

Citação (artigo-base): "close to the point where the users' eyes are already focused"

#### W12 — Are You Supporting Legacy Users?
NNgroup · 2026-09-28 · 3:20 · <https://www.youtube.com/watch?v=tnZtSbJR0_E> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: explicar mudanças · manter padrões familiares · dar controle · desafios.
- Texto-base: "Supporting 'Power Users' Isn't Enough: 3 Complex-App User Types" (Kate Kaplan, 2025-06-27).

1. Em app complexo há três perfis, não dois:
   - **Legacy:** usa há anos sem ganhar eficiência, conhece poucas funções e tem seus próprios atalhos (favoritos, anotações);
   - **Legend:** especialista, que usa atalhos e pede personalização;
   - **Learner:** domina o assunto, mas é novo no sistema.
2. O perfil Legacy não teme a mudança; **teme perder produtividade**.
3. Para o Legacy:
   - nada de mudança grande e súbita;
   - avisar antes e com clareza;
   - manter a visão antiga por um período e oferecer um ambiente de teste;
   - envolvê-lo nos testes;
   - tornar descobríveis os atalhos que economizam tempo.
4. Para o Legend: não supor lealdade, oferecer recursos avançados sem piorar o básico e não deixar o pedido dele dominar o roadmap.
5. Para o Learner: ajuda dentro da tela, dicas na hora, mensagem de erro com o próximo passo e um lugar seguro para explorar. Treinamento não compensa usabilidade ruim.

Citação (artigo-base): "what they often fear is loss of productivity, not change itself"

#### W13 — Fixing the Most Overlooked Mobile Filtering Issue
Baymard Institute · 2025-03-18 · 4:54 · <https://www.youtube.com/watch?v=JY3tK5qW6WE> · **[SEM TRANSCRIÇÃO: texto-base]**
- Fontes: a descrição detalhada e "Display 'Applied Filters' in an Overview (28% Don't)" (Kathryn Reeves, atualizado em 2026-05-13).

1. Quando os filtros aplicados só aparecem dentro do painel de filtros, a pessoa precisa reabrir o painel para conferir ou tirar um. No celular, é pior.
2. Sem essa visão, ela esquece o que filtrou e conclui que "o site não tem". Bastava tirar um filtro.
3. Solução: uma **visão geral dos filtros aplicados** acima da lista, com cada filtro removível sozinho e um "limpar tudo".
4. No celular, a faixa pode rolar na horizontal (com sinal de que há mais) ou empilhar. Cuidado para os filtros empilhados **não empurrarem a lista para fora da tela**.
5. Os filtros aplicados funcionam como título e migalhas: dão o contexto da lista.
6. 28% dos sites do benchmark não mostram essa visão.

Citação (artigo-base): "users who overlooked even a single applied filter were likely to misinterpret"

#### W14 — Provide a Hover Delay of 300–500ms for Hover-Based Drop-Down Menus
Baymard Institute · 2025-06-16 · 3:02 · <https://www.youtube.com/watch?v=zwqYuiQLn-w> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: o artigo homônimo (Edward Scott).

1. O menu que abre ao passar o mouse ajuda a sondar categorias sem compromisso de clique, e 74% dos sites desktop do benchmark usam.
2. Abrir na hora gera o efeito "pisca-pisca": o menu abre sem querer, irrita, e algumas pessoas largam a navegação ou o site.
3. Um **atraso de 300–500 ms** elimina a maioria das aberturas acidentais sem parecer lento. 60% dos sites não fazem isso.
4. No movimento diagonal em direção ao submenu, as categorias vizinhas se ativam. Um algoritmo de trajetória do mouse resolve melhor.
5. Vale também para os menus de conta e ajuda no topo.

Citação (artigo-base): "a delay of 300–500 milliseconds will eliminate the majority of accidental triggering"

### 1.4 UX de interfaces com IA

#### W15 — GenUI: AI-Generated Interfaces
NNgroup · 2025-09-29 · 4:21 · <https://www.youtube.com/watch?v=4pbYHXAe7Tg> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "Generative UI and Outcome-Oriented Design" (Kate Moran, Sarah Gibbons, 2024-03-22).

1. GenUI é a interface gerada em tempo real pela IA para aquela pessoa naquele momento. É diferente de usar IA para desenhar ou programar, que beneficia o time e não quem usa.
2. Isso leva ao design orientado a resultado: o designer define objetivos e restrições (o que deve, pode e nunca deve aparecer), não cada componente.
3. Os riscos: alucinação e viés viram problemas de interface, o processamento é caro e a personalização exige muito dado pessoal.
4. Interface que muda o tempo todo destrói a familiaridade e a eficiência que vêm das convenções.
5. A pesquisa com usuários fica mais importante, não menos.

Citação (artigo-base): "Constantly changing UIs will cause usability problems."

#### W16 — Humanizing AI Does Not Help Your Users
NNgroup · 2025-11-03 · 3:37 · <https://www.youtube.com/watch?v=SgYj7gxhmtE> · **[SEM TRANSCRIÇÃO: texto-base]**
- Texto-base: "The ELIZA Effect: Why We Love AI" (Caleb Sponheim, 2023-10-06).

1. As pessoas atribuem traços humanos a sistemas que só devolvem as palavras delas (o efeito ELIZA, dos anos 1960).
2. Dar uma persona humana é truque, não avanço técnico, e pode atrapalhar a pessoa a tirar proveito do produto.
3. Primeiro decida o objetivo: vínculo emocional ou produtividade. Em ferramenta de trabalho, produtividade.
4. [INFERÊNCIA] Assistente sem persona, com rótulos claros do que faz e do que não faz.

Citação (artigo-base): "ELIZA was simply holding a mirror up to its users"

#### W17 — 47. Designing AI Experiences: What to Consider (NN/g UX Podcast)
NNgroup (Caleb Sponheim) · 2025-02-21 · 39:39 · <https://www.youtube.com/watch?v=fn_O6WjLgcs> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: raízes na neurociência · tendências · risco do hype · implementação bem-sucedida · métricas · papel do designer · segurança e ética · conselhos.
- Texto-base: "AI Features Must Solve Real User Problems" (Kate Moran, 2024-11-08), um dos artigos indicados na descrição.

1. Tecnologia pela tecnologia falha, como aconteceu com o Flash: a IA tem de resolver um problema real.
2. Chat nem sempre é a resposta, e é pior quando toma o lugar de uma função útil (o campo de busca que virou chat).
3. A boa IA entra no modelo mental que já existe. A remoção de objetos com IA do Lightroom funciona como a ferramenta antiga.
4. Comunique valor, não jargão: "janela de 1 milhão de tokens" não diz nada a quem usa. Benefício primeiro, recurso depois.
5. Uma experiência ruim com IA faz a pessoa não tentar de novo. IA continua exigindo pesquisa e design.

Citação (artigo-base): "AI chat is not always the answer."

#### W18 — Design Patterns For AI Interfaces in 2026
George Labs (Vitaly Friedman) · 2026-02-18 · 35:40 · <https://www.youtube.com/watch?v=JU9z3RRzC_8> · **[SEM TRANSCRIÇÃO: texto-base]**
- O vídeo não tem capítulos nem descrição.
- Texto-base: artigo homônimo de Vitaly Friedman na Smashing Magazine (2025-07).

1. O chat está recuando: agentes trabalham em segundo plano e a pessoa orquestra. Chat é lento porque joga nela o peso de formular a intenção, e em testes a entrada levou 30–60 s.
2. São cinco áreas a desenhar:
   - **entrada:** expressar a intenção com pré-prompts, construtores de consulta, voz e presets;
   - **saída:** mostrar o resultado como tabela, mapa ou ranking, para evitar paralisia de escolha;
   - **refinamento:** controles comuns (sliders, botões) e ajustes só no trecho destacado;
   - **ações:** tarefas que a IA executa, como agendar, filtrar e exportar;
   - **integração:** onde o trabalho já acontece (Slack, Jira).
3. *AI-second* em vez de *AI-first*: comece pela necessidade e ponha IA só onde agrega, como o autopreenchimento do navegador.
4. Não deixe a pessoa sozinha diante de uma caixa de texto vazia.

Citação (artigo-base): "you might be way better off by being AI-second instead"

#### W19 — Emily Campbell — AI UX Deep Dive
Dive Club · 2025-11-24 · 42:53 · <https://www.youtube.com/watch?v=PEDzBT-jNmI> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: modelo para desenhar produtos de IA · catálogo de padrões · confiança em produtos agênticos · ética.
- Texto-base: o catálogo *Shape of AI* (shapeof.ai), da própria autora, licença CC BY-NC-SA.

1. O catálogo agrupa padrões em seis famílias:
   - **orientadores:** galeria de exemplos, sugestões, templates, perguntas de acompanhamento;
   - **entradas e ações:** ação inline, resumir, transformar, regenerar;
   - **ajustadores:** anexos, conectores, filtros, presets, parâmetros;
   - **governança:** plano antes de executar, citações, botão de pausa, estimativa de custo, verificação antes de agir, memória controlável;
   - **construtores de confiança:** aviso de limitações, consentimento, rótulo "feito por IA", rastro do pedido ao resultado;
   - **identificadores:** nome, ícone, cor.
2. Em produtos agênticos, mostre o plano e peça confirmação antes de ações com efeito, e deixe pausar e desfazer.
3. Marque com clareza o que foi gerado por IA.

Citação (catálogo): "show the steps it will take"

### 1.5 Apps React/Next

#### W20 — Modern React Patterns: Concurrent Rendering, Actions & What's Next
Callstack (Aurora Scharff, React Universe Conf 2025) · 2025-09-10 · 26:31 · <https://www.youtube.com/watch?v=I3AsmAWWGEs> · **[SEM TRANSCRIÇÃO: texto-base]**
- Capítulos: problemas de UX · transitions · UI otimista · integração com o router · actions customizadas · view transitions · `useDeferredValue`.
- Texto-base: "Building Reusable Components with React 19 Actions", da autora.

1. O problema típico: um filtro ligado à URL (um `<select>`) só mostra a escolha quando o `router.push` termina, e a pessoa acha que não funcionou.
2. `useTransition` dá o estado pendente da ação, para mostrar um indicador e `aria-busy`. Erros vão para o error boundary.
3. `useOptimistic` mostra o valor na hora e o reconcilia quando o servidor responde.
4. Em componentes reutilizáveis, exponha uma prop terminada em `Action` para o pai plugar a lógica. O nome avisa que ela roda dentro de uma transição.
5. `useActionState` com `<form action>` dá estado pendente e resultado no próprio formulário. A doc do Next 16 diz que formulários que chamam Server Actions são enviados mesmo sem JS (`01-getting-started/07-mutating-data.md`) [LIDO em `node_modules/next/dist/docs` de um produto real, só leitura].
6. View transitions integradas ao React animam mudanças de estado.

Citação (descrição): "Async operations don't have to mean flickering UIs"

---

## 2. Suporte de navegador reconferido (Baseline, webstatus.dev, 2026-10-23) [MEDIDO]

Fonte: a API pública `api.webstatus.dev/v1/features/<id>`, que é a base de dados do Baseline. *widely* = em todos os navegadores principais há 30 meses ou mais; *newly* = em todos, há menos tempo; *limited* = falta em algum.

| Recurso | Status | Desde | Chrome | Firefox | Safari | Comentário |
|---|---|---|---|---|---|---|
| `popover` | **newly** | 2025-01-27 | 116 | 125 | 17 (iOS 18.3) | o doc 18 (V30) dizia "Baseline em 2025": confirmado |
| `popover="hint"` | limited | — | 151 | 153 | — | não usar sem fallback |
| Invoker commands (`command`/`commandfor`) | **newly** | 2025-12-12 | 135 | 144 | 26.2 | o doc 18 V30 marcou "fora do Chrome [NÃO CONFIRMADO]": agora confirmado |
| Interest invokers (`interestfor`) | limited | — | 142 | — | — | só Chrome |
| `<dialog>` | widely | 2024-09-14 | 37 | 98 | 15.4 | — |
| `<dialog closedby>` | limited | — | 134 | 141 | — | **sem Safari**: não depender |
| `dialog.requestClose()` | newly | 2025-05-27 | 134 | 139 | 18.4 | — |
| Anchor positioning | limited | — | (não listado como completo) | — | 27 | o webstatus só lista o Safari 27 como completo. O Chrome implementa grande parte desde 2024, mas o recurso não aparece como completo nele [motivo NÃO CONFIRMADO] |
| `<select>` personalizável | limited | — | 135 | — | 27 | sem Firefox |
| `::details-content` | **newly** | 2025-09-16 | 131 | 143 | 18.4 | — |
| `<details name>` (sanfona exclusiva) | newly | 2024-09-03 | 120 | 130 | 17.2 | — |
| View transitions (mesma página) | **newly** | 2025-10-14 | 111 | 144 | 18 | — |
| View transitions entre páginas | limited | — | 126 | — | 18.2 | sem Firefox |
| View transitions por elemento | limited | — | 147 | — | — | só Chrome |
| `view-transition-class` | newly | 2025-10-14 | 125 | 144 | 18.2 | — |
| Container queries (tamanho) | widely | 2025-08-14 | 105 | 110 | 16 | — |
| Container style queries | **newly** | 2026-05-19 | 111 | 151 | 18 | o doc 18 V18 dizia "não pronto (2024)": mudou |
| Container scroll-state queries | limited | — | 133 | — | — | só Chrome |
| Scroll-driven animations | limited | — | 115 | — | 26 | sem Firefox |
| `::scroll-button` / scroll markers | limited | — | 135 | — | — | só Chrome |
| `contrast-color()` | **newly** | 2026-04-10 | 147 | 146 | 26 | só preto ou branco |
| `light-dark()` | newly | 2024-05-13 | 123 | 120 | 17.5 | — |
| `@starting-style` | newly | 2024-08-06 | 117 | 129 | 17.5 | — |
| `transition-behavior` | newly | 2024-08-06 | 117 | 129 | 17.4 | — |
| `field-sizing` | **newly** | 2026-06-16 | 123 | 152 | 26.2 | — |
| `attr()` tipado | limited | — | 133 | 155 | — | sem Safari |
| `sibling-index()` / `sibling-count()` | newly | 2026-08-18 | 138 | 154 | 26.2 | — |
| `interpolate-size` | limited | — | 129 | — | — | só Chrome |
| `text-box` | limited | — | 133 | — | 18.2 | sem Firefox |
| `:user-valid` / `:user-invalid` | **widely** | 2026-05-02 | 119 | 88 | 16.5 | pronto para uso |
| `prefers-reduced-motion` | widely | 2022-07-15 | 74 | 63 | 10.1 | — |
| `prefers-reduced-transparency` | limited | — | 119 | — | — | só Chrome |
| `linear()` (easing) | **widely** | 2026-06-11 | 113 | 112 | 17.2 | — |

**Erratas ao doc 18 (2026-10-23):**
- **V30, invoker commands:** onde se lia "suporte fora do Chrome [NÃO CONFIRMADO]", leia Baseline *newly* desde 2025-12-12 (Firefox 144, Safari 26.2).
- **V30, `closedby`:** continua sem Safari.
- **V30, `<select>` personalizável:** continua sem Firefox.
- **V30, anchor positioning:** a previsão de "todos os navegadores até o fim de 2025" (Interop 2025) não se confirmou no webstatus em 2026-10.
- **V18, style queries:** viraram *newly* em 2026-05-19.
- **V19, `contrast-color()`:** "em todos os estáveis" vale desde 2026-04-10.

---

## 3. Síntese por tema

### 3.1 Plataforma: o que já dá para usar sem JavaScript
- **Seguro (widely ou newly):**
  - camadas: `<dialog>`, `popover` com `popovertarget` e *invoker commands* (`command="show-modal"`/`close`);
  - `<details>` com `name` e `::details-content`;
  - animação: `@starting-style`, `transition-behavior`, `linear()`;
  - formulários e estilo: `:user-invalid`, `field-sizing`, `light-dark()`, `contrast-color()`;
  - layout: container queries de tamanho e de estilo, `sibling-index()`.

  (W01, W03, W04, §2)
- **Só como melhoria, com `@supports` ou fallback:** anchor positioning, `<select>` personalizável, `closedby`, `interestfor`, `popover="hint"`, scroll-state, scroll-driven, `interpolate-size`, transições entre páginas e transições por elemento (§2).
- O Chrome agora empacota esse conhecimento como *skills* para agentes de código, com alvo Baseline: Modern Web Guidance (W01, W05).

### 3.2 Hierarquia de ações
- **Botão para ação, link para navegação,** com o elemento HTML certo e estilo coerente (W09).
- **Uma ação primária com destaque:** o tingimento só nela (W06) ou o tamanho e a posição ao alcance (W08, Enviar acima do teclado, achado 4× mais rápido). As secundárias vão para "Mais", e a ação específica da tela fica junto do conteúdo (W07).
- **A hierarquia vem do layout e do agrupamento, não da decoração** (W07). Não misture ícone e texto num mesmo grupo de botões (W07).
- **Rótulos de link** específicos, sinceros, substanciais e sucintos (W09).

### 3.3 Formulários e filtros
- **Filtros aplicados sempre visíveis e removíveis um a um,** acima da lista. No celular, sem empurrar a lista para fora da tela (W13, W11).
- **Feedback de erro onde o olho está.** Mensagem que aparece no topo depois de recarregar a página é a vítima clássica da cegueira à mudança (W11). Isso reforça o doc 18 V02/V03/V28.
- **Estado pendente e resultado no próprio formulário** (`useActionState`, `useTransition`) quando há JS, e o envio funciona sem JS via Server Functions (W20).
- **Menus por hover pedem atraso de 300–500 ms.** O melhor, em área logada, é abrir por clique (W14).

### 3.4 Celular × desktop
- **Toque:** formas mais generosas (cápsula), ação principal ao alcance, controles agrupados (W07, W08).
- **Desktop denso:** controles compactos e destaque reservado à ação principal (W07).
- **Continuidade:** o mesmo componente mantém anatomia e comportamento em qualquer tamanho (W07). Isso conversa com o doc 18 V16, sobre não esticar o layout do celular.

### 3.5 Listas, cartões e painéis
- **Itens do mesmo tipo vão em lista,** que se compara e ordena bem. **Cartões, para conteúdo heterogêneo** e entradas de detalhe (W10).
- **Não use material "de navegação" sobre o conteúdo,** porque compete com a tabela (W06).

### 3.6 Feedback, estados e movimento
- **Movimento explica a mudança,** porque uma animação curta combate a cegueira à mudança (W11), mas sempre com reduced motion. **Reduzir não é zerar:** a Apple diminui a intensidade e tira a elasticidade (W06), e o Chrome pede respeito ao reduce em todo código de animação (W04, W05). Isso se soma ao doc 18 V19.
- **Entrada e saída de camadas só com CSS:** `@starting-style`, `allow-discrete`, `overlay` (W04, W05).
- **Mudanças em sistema usado todo dia são graduais e anunciadas,** com a visão antiga disponível por um tempo (W12). Isso se soma ao doc 18 V23.

### 3.7 Acessibilidade
- **Preferências do sistema** (reduzir transparência e movimento, aumentar contraste) **viram modificadores do componente,** não exceções (W06).
- **Expressivo não vale mais que funcional.** Botões maiores e contenção de alto contraste ajudaram as pessoas de 45 anos ou mais (W08). Tirar rótulos de ações piorou a usabilidade (W08).
- **O HTML-in-Canvas existe justamente para não perder acessibilidade e busca** em interfaces gráficas (W02).

### 3.8 Interfaces com IA
- **Resolver um problema real,** em modo *AI-second*, encaixando no modelo mental que já existe (W17, W18).
- **Menos chat e mais controles:** presets, sliders, ações sobre um trecho, resultado em tabela ou mapa (W18).
- **Confiança e governança:**
  - mostrar o plano e confirmar antes de agir;
  - citar fontes;
  - permitir pausar e desfazer;
  - rotular o que foi gerado por IA;
  - não fingir humanidade.

  (W16, W19)
- **Interface gerada que muda sempre destrói a familiaridade.** Personalize dentro de restrições (W15).

---

## 4. Checklist de UX aplicável (complementa o doc 18 §3)

**Plataforma e compatibilidade**
- [ ] Recurso novo tem status Baseline conferido, com data (webstatus.dev). *Limited* entra só com `@supports` ou fallback (§2).
- [ ] Modal é `<dialog>` e menu flutuante é `popover`. Nada de `z-index` e foco manuais (W04, W05).
- [ ] Entrada e saída de camada com `@starting-style` + `transition-behavior: allow-discrete` + `overlay` (W04).

**Ações**
- [ ] `<button>` executa e `<a href>` navega; nenhum link dispara ação (W09).
- [ ] Rótulo de link entendível sem o texto em volta; nada de "Saiba mais" (W09).
- [ ] Destaque de cor só na ação primária. As secundárias têm o mesmo peso entre si e o excesso vai para "Mais" (W06, W07).
- [ ] Nada de ícone e texto misturados no mesmo grupo de botões; ícone ambíguo leva texto (W07).

**Formulários, filtros e listas**
- [ ] Os filtros aplicados aparecem fora do painel de filtros, cada um removível, sem empurrar a lista para fora da primeira tela no celular (W13).
- [ ] Erro e mudança de estado aparecem onde o olho está, nunca só no topo depois de recarregar (W11).
- [ ] Itens do mesmo tipo em lista ou tabela; cartões só para conteúdo heterogêneo (W10).
- [ ] Nenhum menu que abre só por hover; se houver, atraso de 300–500 ms (W14).

**Movimento e acessibilidade**
- [ ] Sob reduced motion, sai o deslocamento e a elasticidade, mas fica um feedback curto (opacidade e cor) (W06, W04).
- [ ] Raios concêntricos em contêineres aninhados (raio interno = externo − padding) (W07).

**Mudanças**
- [ ] Mudança grande em tela de uso diário é anunciada, gradual, e as URLs antigas continuam funcionando (W12).

**IA (quando houver)**
- [ ] A função de IA resolve um problema nomeado e o valor é comunicado sem jargão (W17).
- [ ] Ação com efeito mostra o plano e pede confirmação; dá para pausar e desfazer (W19).
- [ ] O conteúdo gerado por IA é rotulado, e não há persona humana (W16, W19).

---

## 5. Lições gerais para produtos com área logada (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico; saíram o commit lido, os itens do backlog dele (B1…B19), as horas de merge, os caminhos e nomes internos de arquivos e componentes e o inventário "o que já está feito". Ficam as recomendações novas, a evidência e os vídeos-fonte (W01–W20). Antes/depois no MD de execução da frente F.

**Contexto de um produto real** [LIDO, só leitura, 2026-10-23; identidade omitida]. As restrições continuam:
- formulários POST HTML puro;
- navegação sem JS;
- CSP sem `'unsafe-inline'`, então nada de atributo `style`.

**O que um produto assim costuma já ter e não se repete aqui:** hierarquia de ações, rodapé com Cancelar, rótulos verbo + resultado, botão desabilitado com motivo; "Limpar filtros (N)", chips por filtro aplicado, gaveta de filtros `<details>`; dicas de teclado, envio único, erro e dica **entre o rótulo e o campo**, "(opcional)"; colunas secundárias em "Mais detalhes" no celular e 1ª coluna como cabeçalho da linha; vazio com motivo, jornada de status, selo com ícone; grades intrínsecas; regra para `popover`/`dialog` declarativos (*invoker commands* Baseline desde 2025-12).

### 5.1 Recomendações novas, priorizadas

Esforço [ESTIMADO]: P = horas, M = 1–3 dias.

| # | Prioridade | Recomendação | Onde (tipo de peça) | Por quê (vídeos) | Esforço |
|---|---|---|---|---|---|
| N1 | **P1** | **`:user-invalid` no design system:** borda e ícone de erro depois que a pessoa interage, e mensagem estática revelada por CSS. Validação no cliente **sem JS** | componentes de input, textarea, select nativo e campo | §2 (*widely* desde 2026-05-02); doc 18 V03/V06 (validar ao sair do campo, não ao focar); W11 | P |
| N2 | **P1** | **Gaveta de filtros fechada no celular quando há filtro:** se ela abre sozinha (`open={ativos > 0}`), empurra a lista para baixo, quando os chips (fora da gaveta) já dão o contexto | componente de gaveta de filtros | W13 (filtros empilhados empurram a lista; a visão geral basta); W11 | P |
| N3 | **P1** | **Mudança gradual e anunciada para quem vinha da versão anterior:** nota "O que mudou" depois de cada frente de UX. Num produto real, três frentes entraram no mesmo dia (2026-10-23) [LIDO `git log`]. Conferir se alguma URL ou favorito da versão anterior mudou e, se sim, redirecionar (checar se há `redirects` na configuração do Next). Próximas reorganizações em etapas | banner ou página de novidades; configuração do Next | W12; doc 18 V23 | P–M |
| N4 | **P1** | **Política de compatibilidade escrita:** *widely* livre; *newly* com caminho alternativo (a regra atual, ampliada a CSS); *limited* só com `@supports`. Tabela §2 no sistema de design, reconferida a cada trimestre | documento do sistema de design | §2; W01, W05 | P |
| N5 | **P2** | **Reduced motion "reduzir, não zerar":** trocar o zero global por uma regra que remove deslocamento, escala e rolagem suave, mas mantém transições curtas de opacidade e cor | CSS do tema | W06 (Apple reduz a intensidade), W04/W05; doc 18 V19 | P |
| N6 | **P2** | **Confirmação onde o olho está, sem JS:** depois de um POST que altera uma linha, o redirect volta com `#item-<id>` e a linha recebe destaque por `:target`, com o `scroll-margin-top` correspondente | listas com ação por linha | W11 (pôr o novo onde o olhar está; evitar só a mensagem no topo) | P–M |
| N7 | **P2** | **Barra de ações ao alcance no celular em formulários longos:** `sticky bottom-0` só em `max-sm`, com fundo e borda superior; testar com o teclado virtual aberto | utilitário de barra de ações | W08 (ação principal grande e perto do polegar: 4× mais rápido); W07 | P (+ teste) |
| N8 | **P2** | **Skill Modern Web Guidance para os agentes do repositório,** com o alvo Baseline da N4, para os agentes não reinventarem modal, tooltip e CSP em JS | configuração dos agentes (plugin ou `npx skills add`) | W01, W05 | P |
| N9 | **P3** | **Abrir e fechar `<details>`** (grupos do menu, gaveta, "Mais detalhes") **com `::details-content`, `@starting-style` e `allow-discrete`,** só sem reduced motion. `interpolate-size` como melhoria | CSS do tema | W04 | P |
| N10 | **P3** | **Regras do sistema de design para uma futura função de IA:** *AI-second*; sem persona; rótulo "gerado por IA"; plano e confirmação antes de agir; desfazer; nada de chat no lugar da busca ou dos filtros | documento do sistema de design (nova seção) | W15–W19 | P |
| N11 | **P3** | **Raio concêntrico como token:** cartão dentro de cartão usa `calc(var(--radius) - <padding>)`; cápsula só para ação de destaque no desktop | tokens | W07 | P |
| N12 | **P3** | **Regra "sem menu por hover"** na área logada (abrir tudo por clique); se um dia houver hover, atraso de 300–500 ms | documento do sistema de design | W14 | P |

### 5.2 Evidência nova para recomendações já conhecidas
- **Erro por campo do servidor (P0):** W11 mostra por que o aviso no topo falha: a página recarrega, quase tudo fica igual e a mensagem nova some (cegueira à mudança). O desenho com Server Action + `useActionState` (doc 20 §6 R1) tem apoio em W20 e na doc do Next 16 lida em 2026-10-23, que diz que formulários com Server Actions são enviados mesmo sem JS. O teste sem JS e com CSRF continua sendo o critério de aceite.
- **`popover`/`dialog` declarativos (P2):** a tabela §2 confirma a regra de compatibilidade.
  - Pode entrar: `popover` (*newly* 2025-01) e *invoker commands* (*newly* 2025-12).
  - Fica de fora: `closedby` (sem Safari), `popover="hint"`, `interestfor`, anchor positioning e `<select>` personalizável, todos *limited*.
  - Primeiro uso candidato: o menu "Ações" por linha, com `<details>` como caminho alternativo. O `popover` fecha ao clicar fora e com Esc, o que o `<details>` não faz [INFERÊNCIA: testar no e2e sem JS e no WebKit].
- **Lista longa em `<select>` com busca:** o `<select>` personalizável segue *limited* (sem Firefox), então não resolve sozinho. A alternativa sem JS é `<input list>` + `<datalist>`, com a ressalva de que ela envia o texto e não o id: precisa de mapeamento no servidor [INFERÊNCIA; acessibilidade do `datalist` varia por navegador, NÃO TESTADO].
- **Painel:** W10 recomenda cartões para conteúdo heterogêneo, como os KPIs do painel, e listas para itens do mesmo tipo. W08 lembra que o destaque vem de tamanho, cor e posição, não de decoração.

### 5.3 As 5 recomendações mais fortes
1. **N1 — `:user-invalid` no design system:** validação visual no cliente sem uma linha de JS, *widely available* desde 2026-05.
2. **N2 — gaveta de filtros fechada no celular quando há chips:** a lista aparece na primeira tela e os chips dão o contexto (Baymard).
3. **N3 — mudança gradual e anunciada para quem vinha da versão anterior:** várias frentes de UX no mesmo dia pedem aviso do que mudou, URLs e favoritos antigos funcionando e as próximas mudanças em etapas (NN/g).
4. **Erro por campo do servidor com evidência nova:** o erro no topo depois do POST é o caso clássico de cegueira à mudança. Seguir o desenho Server Action + `useActionState`, que a doc do Next 16 dá como funcional sem JS.
5. **N4 + N5 — política de Baseline escrita e reduced motion que reduz em vez de zerar.**

Conceitos que generalizam estas lições: [28 — formulários](../../03_conhecimento/design/conceitos/28-formularios.md), [41 — preferências do usuário](../../03_conhecimento/design/conceitos/41-preferencias-do-usuario.md), [32 — busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md), [38 — melhoria progressiva](../../03_conhecimento/design/conceitos/38-melhoria-progressiva.md), [29 — estados e retorno](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md), [18 — animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md).

---

## 6. Limites deste estudo
- **Transcrições:** só as duas sessões da Apple foram lidas pela transcrição. As outras 18 fichas vêm do texto-base oficial do mesmo autor ou instituição, da descrição e dos capítulos, porque o YouTube bloqueou as legendas (429) durante toda a sessão. O conteúdo falado que não está no texto-base não foi visto [NÃO CONFIRMADO].
  - O vídeo pode ter detalhes ou exemplos diferentes do artigo. Os artigos-base de W10 (2016), W16 (2023) e W15 (2024) são anteriores aos vídeos de 2025; os vídeos os resumem, segundo a descrição.
- **Candidatos deixados de fora:** dois do Config 2025 (Jake Albaugh e Chad Bergman sobre design systems; Elliot Jay Stocks sobre tipografia) e o workshop da Vercel Ship 2025 ("Anatomy of a fast site") ficaram de fora por não ter texto-base oficial. Também saíram duas palestras do axe-con 2025 (Laura Kalbag, Melanie Sumner), cuja transcrição na Deque exige login. O Config segue como lacuna.
- **Baseline:** consultado numa data só. Recurso *newly* muda de status com o tempo.
- **Produto real:** nada foi alterado nem testado. Os achados [LIDO] vêm de leitura e grep do código dele (identidade omitida).

## 7. Fontes (acessadas em 2026-10-23)
- **Vídeos:** os 20 da §0, com link, canal, data de publicação (`upload_date` do YouTube via `yt-dlp`), duração, descrição e capítulos.
- **Transcrições oficiais:** developer.apple.com/videos/play/wwdc2025/219/ e /356/.
- **Textos-base:**
  - developer.chrome.com: `/blog/chrome-at-io26`, `/blog/view-transitions-in-2025`, `/blog/entry-exit-animations`, `/docs/css-ui/animate-to-height-auto`, `/blog/styling-details`, `/docs/css-ui/view-transitions/element-scoped-view-transitions`, `/blog/scroll-triggered-animations`, `/docs/modern-web-guidance`;
  - una.im/contrast-color;
  - design.google/library/expressive-material-design-google-research;
  - nngroup.com/articles: `generative-ui`, `eliza-effect-ai`, `complex-apps-users`, `cards-component`, `better-link-labels`, `ai-user-value`, `change-blindness`;
  - baymard.com/blog: `dropdown-menu-flickering-issue`, `how-to-design-applied-filters`;
  - smashingmagazine.com/2025/07/design-patterns-ai-interfaces/;
  - shapeof.ai;
  - aurorascharff.no/posts/building-reusable-components-with-react19-actions.
- **Baseline:** api.webstatus.dev/v1/features/{popover, popover-hint, anchor-positioning, customizable-select, details-content, details-name, dialog, dialog-closedby, requestclose, invoker-commands, interest-invokers, view-transitions, cross-document-view-transitions, view-transitions-element-scoped, view-transition-class, container-queries, container-style-queries, container-scroll-state-queries, scroll-driven-animations, scroll-buttons, scroll-markers, contrast-color, light-dark, starting-style, transition-behavior, field-sizing, attr, sibling-count, interpolate-size, text-box, user-pseudos, prefers-reduced-motion, prefers-reduced-transparency, linear-easing}.
- **Produto real, só leitura:** registros de melhorias das duas frentes de UX e o documento de sistema de design (caminhos omitidos, MANIFESTO §3).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../../03_conhecimento/design/conceitos/11-gestalt.md) — Design gráfico
- [Processo de design e brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Arquitetura de informação e navegação](../../03_conhecimento/design/conceitos/25-arquitetura-de-informacao-e-navegacao.md) — UX design
- [Ações e affordance (o que é clicável, o que faz, em que ordem)](../../03_conhecimento/design/conceitos/27-acoes-e-affordance.md) — UX design
- [Estados e retorno (vazio, carregando, sucesso, parcial)](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md) — UX design
- [Erro e recuperação (prevenir, mostrar, corrigir, desfazer)](../../03_conhecimento/design/conceitos/30-erro-e-recuperacao.md) — UX design
- [Primeiro uso (onboarding sem tour, ajuda puxada)](../../03_conhecimento/design/conceitos/31-primeiro-uso.md) — UX design
- [Busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md) — UX design
- [Toque e modos de entrada (dedo, mouse, teclado, voz)](../../03_conhecimento/design/conceitos/33-toque-e-modos-de-entrada.md) — UX design
- [Pesquisa e teste com usuários](../../03_conhecimento/design/conceitos/63-pesquisa-e-teste-com-usuarios.md) — Processo (transversal)
<!-- indice:fim -->
