# 18 — Vídeos de UX estudados (30 vídeos, 2020–2026)

> Estudo de 2026-10-23. Trinta vídeos do YouTube sobre UX, layout, usabilidade, formulários, botões e ações, navegação, dashboards, tabelas, celular × desktop e acessibilidade. **As transcrições foram lidas inteiras** (baixadas num venv do scratchpad com `youtube-transcript-api` 1.2.4; busca e metadados com `yt-dlp` 2026.10.21) e **não foram guardadas nesta base**. Aqui ficam só resumos com palavras minhas, lições e no máximo uma citação curta por vídeo. Complementa o doc 16 (shadcn/ui) e o [tópico 34](../../03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md) no lado de *o que* construir; o doc 17 (sites e repositórios de UI) é de outra sessão.
>
> Marcas: **[LIDO]** = transcrição lida inteira (o status diz se a legenda é manual ou automática); **[ESTIMADO]** = ordem de grandeza; **[NÃO CONFIRMADO]** = dito no vídeo e não verificado por mim (sobretudo suporte de navegador, que muda rápido); **[INFERÊNCIA]** = conclusão minha; **[LIDO no código]** = conferido nos arquivos de um produto real (só leitura; identidade omitida).

| | |
|---|---|
| Vídeos | **30**: 28 publicados entre 2023 e 2026, 2 anteriores (V06 de 2021 e V07 de 2020), mantidos porque tratam exatamente de validação inline e `autocomplete` |
| Transcrição | **30/30 com transcrição**: 19 legendas manuais e 11 automáticas, todas em inglês. Nenhum [SEM TRANSCRIÇÃO] |
| Volume lido | ~77 mil palavras [MEDIDO com `wc -w` no scratchpad] |
| Canais | NN/g 16 · Baymard Institute 3 · Vitaly Friedman (Smashing) 3, em UX Salon, Build Stuff e axe-con · Chrome for Developers 2 · Una Kravets no CSS Day 2026 · Kevin Powell no SmashingConf NY 2024 · Pencil & Paper · Remix Conf · Kent C. Dodds no CityJS · Kole Jain |
| Seleção | buscas `yt-dlp "ytsearch8:…"` por canal e tema, mais os 120 envios mais recentes do canal NNgroup; datas e durações conferidas com `yt-dlp --print upload_date,duration_string` |

---

## 0. Resumo em uma tabela

| Nº | Vídeo | Canal / quem fala | Publicado | Duração | Tema | Legenda |
|---|---|---|---|---|---|---|
| V01 | Error Messages 101 | NNgroup | 2024-03-25 | 2:45 | formulários/erros | manual |
| V02 | How to Increase the Visibility of Error Messages | NNgroup | 2024-06-17 | 4:32 | formulários/erros | manual |
| V03 | How to Fix Form Errors Before They Happen | Baymard Institute (Christian Holst) | 2025-02-03 | 3:11 | validação inline | automática |
| V04 | The Case Against Multicolumn Form Designs | Baymard Institute | 2025-01-24 | 2:46 | layout de formulário | automática |
| V05 | Avoid "Apply" Buttons for Most Checkout Fields | Baymard Institute | 2025-04-28 | 3:40 | botões em formulário | automática |
| V06 | Inline Validation design best practices | UX Salon (Vitaly Friedman) | 2021-10-19 | 9:14 | validação inline | automática |
| V07 | Sign-up form best practices | Chrome for Developers (Sam Dutton) | 2020-12-16 | 13:31 | cadastro, `autocomplete` | manual |
| V08 | "Remixing Constraint Validation" (RemixConf 2023) | Remix (Edmund Hung) | 2023-05-15 | 5:39 | validação nativa + melhoria progressiva | automática |
| V09 | Input Controls: Design Patterns and Best Practices | NNgroup | 2026-05-27 | 3:25 | tipos de input | manual |
| V10 | Checkbox Design: 8 Guidelines | NNgroup | 2025-07-14 | 2:56 | checkbox | manual |
| V11 | Why Disabled Buttons Hurt UX (and How to Fix Them) | NNgroup | 2025-08-25 | 4:34 | botões | manual |
| V12 | Button States 101 | NNgroup | 2025-06-16 | 2:59 | botões/estados | manual |
| V13 | The 3-Step CTAs Formula for Conversion | NNgroup | 2026-08-03 | 6:13 | rótulo de botão | manual |
| V14 | Overflow Menu Icons | NNgroup | 2025-10-27 | 3:58 | ações secundárias | automática |
| V15 | Grids 101 | NNgroup | 2025-06-09 | 3:45 | layout | manual |
| V16 | Content Dispersion: The Downside of Mobile-first Design | NNgroup | 2024-12-16 | 3:55 | celular × desktop | manual |
| V17 | Hamburger Menu Icon Update | NNgroup | 2025-06-02 | 3:18 | navegação | manual |
| V18 | Smart Layout Patterns with Modern CSS (SmashingConf NY 2024) | Smashing Magazine (Kevin Powell) | 2024-12-12 | 47:51 | layout responsivo | manual |
| V19 | Modern UI Patterns (CSS Day 2026) | Web Conferences Amsterdam (Una Kravets) | 2026-06-30 | 53:40 | padrões modernos, plataforma | automática |
| V20 | Choosing Chart Types | NNgroup | 2023-06-28 | 4:48 | gráficos | manual |
| V21 | EVERYTHING you need to know to build a Dashboard UI in 8 minutes | Kole Jain | 2025-08-30 | 8:23 | dashboard | automática |
| V22 | Data Tables UX Analysis | Pencil & Paper | 2024-06-19 | 23:38 | tabelas | automática |
| V23 | Lessen Digital Misery with Complex Apps (podcast ep. 7) | NNgroup (Therese Fessenden e Page Laubheimer) | 2023-10-02 | 30:16 | apps complexos, dashboards | automática |
| V24 | Designing For Complex UIs | Build Stuff (Vitaly Friedman) | 2024-10-29 | 51:43 | enterprise, tabelas, a11y | manual |
| V25 | Status Trackers: 6 Guidelines | NNgroup | 2026-05-11 | 4:55 | feedback de processo | manual |
| V26 | Skeleton Screens vs. Progress Bars vs. Spinners | NNgroup | 2024-09-02 | 3:30 | estados de carregamento | manual |
| V27 | The 3 Sizes of UX Copy | NNgroup | 2026-06-08 | 5:02 | texto de interface | manual |
| V28 | Inclusive Design Patterns For 2025 (axe-con 2025) | Deque Systems (Vitaly Friedman) | 2025-11-17 | 49:07 | acessibilidade | manual |
| V29 | Bringing Back Progressive Enhancement | CITYJS CONFERENCE (Kent C. Dodds) | 2023-06-15 | 24:56 | sem-JS primeiro | automática |
| V30 | What's new in web UI (Google I/O 2025) | Chrome for Developers (Una Kravets) | 2025-05-22 | 48:55 | componentes nativos | manual |

---

## 1. Fichas por vídeo

Formato: canal · data de publicação · duração · link · status da transcrição. Depois, lições com minhas palavras e uma citação curta.

### 1.1 Formulários

#### V01 — Error Messages 101
NNgroup · 2024-03-25 · 2:45 · <https://www.youtube.com/watch?v=sReni_EeZUM> · **[LIDO]** legenda manual
1. Erro é inevitável, e a mensagem é o instrumento que tira a pessoa do impasse (heurística nº 9 de Nielsen).
2. A mensagem tem três papéis: avisar que falta um dado obrigatório; avisar que o dado não é aceito e dizer como corrigir (ex.: senha fora da regra); prevenir uma situação ruim que o sistema detectou.
3. O erro preventivo aparece **antes** do custo (pagar, enviar), não depois.
4. Mensagem de erro costuma ficar para o fim do projeto. Tratada como detalhe, ela confunde em vez de guiar.
5. [INFERÊNCIA] Toda regra de validação precisa de um texto escrito por alguém, não do genérico do sistema.

Citação: "Help users recognize, diagnose, and recover from errors." (heurística citada no vídeo)

#### V02 — How to Increase the Visibility of Error Messages
NNgroup · 2024-06-17 · 4:32 · <https://www.youtube.com/watch?v=uSPnunOsSEI> · **[LIDO]** legenda manual
1. Mensagem **junto do campo** que errou. Longe dele, a pessoa não a vê ou não sabe a que campo se refere.
2. Indicadores redundantes e acessíveis: texto em negrito, ícone e destaque do campo, nunca só a cor.
3. Peso visual proporcional ao impacto: aviso informativo (ex.: atraso de entrega) não usa o vermelho de erro.
4. Erro prematuro irrita e faz a pessoa se sentir menosprezada, como avisar "telefone curto" enquanto ela digita.
5. Exceção: em tarefa propensa a erro (senha com várias regras), mostrar durante a digitação quais regras já foram cumpridas.
6. Para decidir o momento, pergunte quão provável é errar e o que a pessoa já sabe (o próprio telefone ela sabe).

Citação: "like grading a test before the student even had a chance" (NN/g, sobre erro prematuro)

#### V03 — How to Fix Form Errors Before They Happen
Baymard Institute (Christian Holst) · 2025-02-03 · 3:11 · <https://www.youtube.com/watch?v=WSRubc7WpdA> · **[LIDO]** legenda automática
1. Erro descoberto só no envio obriga a parar e caçar o campo. Nos testes isso gerou atraso e abandono (diretriz Baymard nº 718).
2. Validação inline, ao sair do campo, melhorou de forma consistente a recuperação do erro.
3. Não validar cedo demais: validar assim que a pessoa clicou no campo de endereço irritou a usuária.
4. Regra de momento: a maioria dos campos valida no `blur`; campos de tamanho fixo (CEP, cartão, telefone) validam quando o comprimento esperado é atingido.
5. Validação positiva (um "ok" no campo certo) dá sensação de progresso e tranquiliza quem revisa tudo antes de enviar.
6. A mensagem tem de **sumir assim que o valor fica válido**. Erro que continua depois de corrigido confunde.

Citação: "validate when users leave the field" (Baymard)

#### V04 — The Case Against Multicolumn Form Designs
Baymard Institute · 2025-01-24 · 2:46 · <https://www.youtube.com/watch?v=NeI9xEITpNA> · **[LIDO]** legenda automática
1. Formulário em várias colunas encurta a página, mas nos testes as pessoas erraram a ordem, pularam campos obrigatórios e preencheram campos desnecessários (diretriz nº 733).
2. Separadores e pistas visuais não resolvem: o olho precisa ir para baixo **e** para o lado.
3. Uma coluna conduz o olhar para baixo e reduz campos pulados e mal interpretados.
4. Exceção: campos conceitualmente ligados podem dividir a linha (nome/sobrenome, validade/CVV, cidade/UF).
5. Revisar o que foi preenchido também é mais fácil em uma coluna.

Citação: "users often misinterpret the field sequence" (Baymard)

#### V05 — Avoid "Apply" Buttons for Most Checkout Fields
Baymard Institute · 2025-04-28 · 3:40 · <https://www.youtube.com/watch?v=hqCnx8IAj5o> · **[LIDO]** legenda automática
1. Botões "Aplicar", "Salvar" ou "Adicionar" dentro de uma seção do formulário são ignorados: a pessoa acha que já salvou e vai direto ao botão final (diretriz nº 727).
2. O inverso também acontece: com o mesmo peso visual, o botão intermediário é tomado pela ação principal e gera hesitação.
3. **Um único botão primário por etapa**, que salva tudo o que foi preenchido.
4. Dados de subfluxos são salvos automaticamente, sem clique extra.
5. Exceção aceitável: cupom e desconto, onde a pessoa espera um "aplicar".

Citação: "users often failed to click apply or save buttons" (Baymard)

#### V06 — Inline Validation design best practices
UX Salon (Vitaly Friedman, ao vivo) · 2021-10-19 · 9:14 · <https://www.youtube.com/watch?v=n61G80FQLNQ> · **[LIDO]** legenda automática · anterior a 2023
1. Há três momentos de validar: prematuro (ao focar ou ao começar a digitar: nunca), imediato (durante a digitação, após um limiar de caracteres: difícil de acertar) e tardio (ao sair do campo).
2. Misturar os três no mesmo formulário pune duas vezes: o erro do campo anterior aparece quando a pessoa já está no seguinte.
3. Regra fina observada em teste:
   - erro inequívoco (dois "@") aparece na hora;
   - sucesso aparece só depois de sair do campo;
   - campo válido que é editado volta a validar só ao sair;
   - campo **inválido** que é editado valida durante a digitação, porque a pessoa está corrigindo.
4. Alternativa que ele testou: sem validação inline, só no envio, combinada com validação positiva. A experiência ficou mais calma e previsível do que ele esperava.
5. Validador agressivo trava quem tem o dado certo (endereço novo fora da base, número fiscal fora do padrão, e-mail Gmail recusado, campo opcional vazio que não passa) e isso vira abandono. Sempre deixe uma saída.
6. Extensões e bloqueadores podem impedir o script de validação de rodar, então o formulário precisa funcionar sem ele.
7. Teste a interface com e sem validação inline antes de decidir.

Citação: "it depends is always the right answer" (Vitaly Friedman)

#### V07 — Sign-up form best practices
Chrome for Developers (Sam Dutton) · 2020-12-16 · 13:31 · <https://www.youtube.com/watch?v=Ev2mCzJZLtY> · **[LIDO]** legenda manual · anterior a 2023
1. Não esconda funções atrás de uma conta sem necessidade. Cada dado guardado é uma "dívida de privacidade".
2. Deixe claro onde entrar (um botão "Entrar" explícito, não um ícone vago) e onde ficam os dados da conta e a troca de senha.
3. Peça um dado só quando a pessoa vê o benefício, e tire distrações do fluxo de cadastro.
4. Não duplique campos de contato ("confirme seu e-mail"). Com autopreenchimento isso não faz sentido; confirme por código enviado.
5. A tarefa nº 1 é marcar o HTML certo, como `autocomplete="new-password"` e `autocomplete="email"`, para o gerenciador de senhas preencher e sugerir senha forte.
6. Mostre o problema da senha inline logo depois de digitar, diga exatamente por que foi recusada e permita colar.
7. Não exija troca periódica de senha. Verifique senhas vazadas e peça nova autenticação em ações sensíveis.
8. Nome e endereço: nada de regex só com caracteres latinos (use Unicode); não exija nome de usuário sem necessidade.
9. Meça o funil do formulário: onde as pessoas abandonam e quantas clicam em "esqueci a senha".

Citação: "the best login is no login" (Sam Dutton)

#### V08 — "Remixing Constraint Validation" (RemixConf 2023)
Remix (Edmund Hung) · 2023-05-15 · 5:39 · <https://www.youtube.com/watch?v=Y7G6n3kZC9E> · **[LIDO]** legenda automática
1. A *constraint validation* do HTML (`required`, `type="email"`, `minlength`, `pattern`) já bloqueia envio inválido **sem JavaScript**, em todos os navegadores modernos.
2. Melhoria progressiva: com JS, coloque `novalidate` no form e use `reportValidity()` e o evento `invalid` para mostrar o erro do seu jeito. Sem JS, o navegador continua validando.
3. `setCustomValidity()` troca o texto genérico do navegador por uma mensagem própria.
4. O objeto `validity` diz qual regra falhou (`valueMissing`, `typeMismatch`, `tooShort`…), o que permite uma mensagem específica.
5. Regras que o HTML não cobre, como "senhas iguais", entram por `setCustomValidity`.
6. Não existe evento "ficou válido", então é preciso limpar o estado de erro antes de recalcular.
7. Os mesmos atributos podem alimentar a validação no servidor (uma fonte de verdade). Com JS desligado, o formulário continua funcionando.

Citação: "it's just the web" (Edmund Hung)

#### V09 — Input Controls: Design Patterns and Best Practices (prévia de curso)
NNgroup · 2026-05-27 · 3:25 · <https://www.youtube.com/watch?v=NyBFLH1AaBI> · **[LIDO]** legenda manual
1. Escolha o controle pelo dado coletado. O controle errado atrasa a pessoa ou a faz desistir.
2. Slider é ruim para um valor preciso que a pessoa já sabe (altura, idade, valor); um campo numérico é mais rápido.
3. Dropdown longo não facilita: acima de ~15 opções, use combobox com autocomplete (digitar para filtrar).
4. Calendário serve para datas próximas (agenda). Para datas distantes (nascimento) é péssimo, e três dropdowns de dia/mês/ano também.
5. Para data distante, use campo de texto com formato explícito e teclado numérico. Pode ser um campo com máscara que insere as barras ou três campos separados. Se houver risco de inverter dia e mês, mostre o mês por extenso ou use um select de 12 meses.
6. Bom controle é "invisível", não faz pensar.

Citação: "The best input control should feel invisible." (NN/g)

#### V10 — Checkbox Design: 8 Guidelines
NNgroup · 2025-07-14 · 2:56 · <https://www.youtube.com/watch?v=fQz4lYns21Q> · **[LIDO]** legenda manual
1. Checkbox é quadrada com marca de check. Círculo é rádio.
2. O rótulo inteiro é clicável (alvo de toque grande).
3. Rótulo afirmativo: "Quero receber…", não "Não me envie…".
4. Lista em ordem lógica (alfabética ou por categoria), com subtítulos se for longa e **sempre na vertical**.
5. Dê instruções quando ajudarem ("marque todas que se aplicam"). Diga os limites antes ("no máximo 3") e avise na hora quando forem ultrapassados.
6. Em hierarquia, o item pai controla os filhos e mostra estado indeterminado (um traço).
7. Consentimento, marketing e termos ficam **desmarcados por padrão** (opt-in explícito).

Citação: "Users shouldn't have to aim for a tiny box." (NN/g)

### 1.2 Botões, ações e hierarquia

#### V11 — Why Disabled Buttons Hurt UX (and How to Fix Them)
NNgroup · 2025-08-25 · 4:34 · <https://www.youtube.com/watch?v=uEjidraxhAw> · **[LIDO]** legenda manual
1. A WCAG não exige contraste mínimo em botão desabilitado, mas isso não o torna boa UX.
2. Os problemas do botão desabilitado:
   - engana: o rótulo convida ao clique e nada acontece;
   - o baixo contraste esconde um texto que dá contexto;
   - não diz por que está assim nem como resolver;
   - exige uma validação inline "perfeita", e quando ela falha a pessoa fica travada.
3. Uso legítimo: ação em processamento ou que deixou de estar disponível (ex.: depois de pedir o código SMS), para evitar pedido duplicado.
4. Quando usar, deixe-o focável pelo teclado e anunciado pelo leitor de tela, e **explique por que está desabilitado e como prosseguir**.
5. Nunca deixe um botão ativo parecer desabilitado: as pessoas leem cinza como inativo.
6. Padrão: deixar clicar e responder com erros claros.

Citação: "they are deceptive" (NN/g, sobre botões desabilitados)

#### V12 — Button States 101
NNgroup · 2025-06-16 · 2:59 · <https://www.youtube.com/watch?v=3xfagjg5iRA> · **[LIDO]** legenda manual
1. Cinco estados mínimos: habilitado, desabilitado, foco, hover e selecionado/ativo.
2. O foco é um contorno visível e grosso em volta do botão, o sinal que as pessoas esperam. Pode seguir a marca, mas tem de ser óbvio.
3. Só mudar a cor não distingue estados para quem tem baixa visão ou daltonismo.
4. Hover: cor um pouco mais escura e cursor de mão.
5. Ativo: uma variação sutil do hover.
6. Mudanças pequenas bastam, desde que sejam consistentes em todo o sistema.

Citação: "color change alone is not enough" (NN/g)

#### V13 — The 3-Step CTAs Formula for Conversion
NNgroup · 2026-08-03 · 6:13 · <https://www.youtube.com/watch?v=UR8jF5xqjnk> · **[LIDO]** legenda manual
1. O rótulo de botão é texto de UX crítico. Errar nele perde a pessoa "na linha de chegada".
2. Fórmula: **verbo de ação + expectativa clara do que acontece + valor para a pessoa**.
3. Começar pelo verbo (Baixar, Gerar, Enviar, Acessar) reduz atrito e diz exatamente o que fazer.
4. "Saiba mais" e "Começar" são vagos e levantam mais perguntas do que respondem.
5. Dizer o que acontece (baixar arquivo, ir para outra página, receber uma cotação) aumenta a confiança, principalmente quando o formulário pede um dado sensível.
6. O valor pode vir do contexto (o título acima, a alternativa ao lado), não só do rótulo.
7. Uma ação secundária menor ao lado da primária reforça a escolha (hierarquia por contraste).

Citação: "Every good CTA should start with a strong, actionable verb." (NN/g)

#### V14 — Overflow Menu Icons
NNgroup · 2025-10-27 · 3:58 · <https://www.youtube.com/watch?v=Lo_miuSgQv8> · **[LIDO]** legenda automática
1. O menu de três pontos (kebab vertical, meatball horizontal) guarda as ações de um item: editar, excluir, compartilhar.
2. O que ele custa:
   - pouca pista do que há dentro;
   - ações escondidas são pouco encontradas;
   - longe do item, o ícone é lido como "expandir conteúdo".
3. Use só para ações **secundárias**, nunca para a navegação principal.
4. Coloque-o junto do item que ele afeta, porque a proximidade importa.
5. Não esconda uma ou duas ações: se cabem na tela, mostre-as direto.
6. Ícone pequeno e de baixo contraste passa despercebido.

Citação: "Proximity matters with these." (NN/g)

### 1.3 Layout, navegação e celular × desktop

#### V15 — Grids 101
NNgroup · 2025-06-09 · 3:45 · <https://www.youtube.com/watch?v=Vl1VYQXElus> · **[LIDO]** legenda manual
1. Um grid tem colunas (onde fica o conteúdo, com largura em %), calhas (espaço entre colunas, maior no desktop) e margens laterais (sem conteúdo).
2. O número de colunas muda com a tela: ~4 no celular, ~12 no desktop.
3. Há três tipos:
   - **de colunas**: alinha o conteúdo na vertical;
   - **modular**: colunas e linhas repetíveis, para listagens e cartões;
   - **hierárquico**: o mais importante ocupa o maior bloco, como num jornal ou num painel.
4. Um grid dá ponto de referência consistente, o que acelera leitura e varredura.
5. Calhas e margens mudam por breakpoint.

Citação: "Content does not live in the margins of a grid." (NN/g)

#### V16 — Content Dispersion: The Downside of Mobile-first Design
NNgroup · 2024-12-16 · 3:55 · <https://www.youtube.com/watch?v=-3xbwQt4MGQ> · **[LIDO]** legenda manual
1. Mobile-first com minimalismo e imagens grandes funciona no celular. No desktop vira conteúdo esticado: imagens que cobrem a tela, texto enorme e espaço vazio demais. É a "dispersão de conteúdo".
2. Efeitos observados:
   - página longa e mais custo para achar algo;
   - mais carga de memória, porque o conteúdo relacionado se espalha por várias telas;
   - dificuldade de formar um modelo mental do que se lê.
3. Uma ou duas seções arejadas não fazem mal. O problema é a página inteira dispersa.
4. [INFERÊNCIA] Responsivo não é escalar: o breakpoint largo é um layout de verdade, com mais informação por tela.

Citação: "We call this phenomenon content dispersion." (NN/g)

#### V17 — Hamburger Menu Icon Update
NNgroup · 2025-06-02 · 3:18 · <https://www.youtube.com/watch?v=1au4Gff9cSo> · **[LIDO]** legenda manual
1. Dez anos depois, o ícone de três linhas é reconhecido como "menu principal" na maioria dos casos (pesquisa do livro *Digital Icons That Work*).
2. Esconder a navegação continua custando: ela é menos descoberta e exige um clique a mais.
3. Use o ícone padrão de três linhas, sem bordas nem enfeites. Variações com 2 ou 4 linhas confundem.
4. A posição esperada é o canto superior esquerdo.
5. Com espaço (desktop), mostre a navegação aberta.
6. Teste até os ícones "óbvios" com usuários.

Citação: "hiding navigation always comes at a cost" (NN/g)

#### V18 — Smart Layout Patterns with Modern CSS (SmashingConf New York 2024)
Smashing Magazine (Kevin Powell) · 2024-12-12 · 47:51 · <https://www.youtube.com/watch?v=Xx68hP3DGa8> · **[LIDO]** legenda manual
1. Layout intrínseco: `grid-template-columns: repeat(auto-fit, minmax(min(25ch, 100%), 1fr))` se adapta sem media query, e é o navegador quem decide a quebra.
2. Container query exige um contêiner declarado (`container-type: inline-size`), e um elemento não consulta o próprio tamanho.
3. O ganho real vem de comparar o contêiner com outra coisa: com o viewport (`@container (width > 70vw)`, ideia de Andy Bell) ou com unidades de texto (`@container (width > calc(30ch * 3))`, ideia de Miriam Suzanne).
4. Ponto de quebra em `ch` numa container query acompanha o tamanho de fonte, inclusive a preferência do usuário e o `clamp()`. Media query não enxerga a fonte do elemento.
5. Num grid `auto-fit` com coluna mínima de 25ch, `width > calc(25ch * 2 + 1rem)` significa "cabem duas colunas". O cartão destaque passa a ocupar 2 colunas sem número mágico (some os gaps).
6. Contêineres nomeados (`container-name`) limitam a regra ao contexto certo, sem classe modificadora.
7. Style queries (`@container style(--x: valor)`) ligam e desligam blocos de estilo por uma propriedade customizada herdada. Em 2024 ainda não estavam prontas para produção [NÃO CONFIRMADO em 2026-10].
8. Um contêiner cria novo bloco de contenção, então `position: fixed`/`sticky` dentro dele pode quebrar.
9. Prefira o nativo: aninhamento com `&` já existe em todos os navegadores, e o Sass fica para loops e maps.

Citação: "It's not your fault you have been using them wrong." (Kevin Powell, sobre container queries)

#### V19 — Modern UI Patterns (CSS Day 2026)
Web Conferences Amsterdam (Una Kravets, Chrome DevRel) · 2026-06-30 · 53:40 · <https://www.youtube.com/watch?v=8FSLsVAJj2w> · **[LIDO]** legenda automática
1. Com a IA escrevendo código, saber *o que* e *por que* construir pesa mais do que saber *como*. A qualidade de UX vira o diferencial.
2. A pesquisa de UX do Chrome resume a experiência "premium" em cinco princípios:
   - respeitar as preferências do usuário;
   - maximizar o conteúdo e reduzir ruído;
   - interações naturais;
   - navegação guiada;
   - adaptar ao formato do aparelho.
3. Preferências: `prefers-color-scheme`, `-contrast`, `-reduced-motion` e `-reduced-transparency`, mais `light-dark()`. `contrast-color()` já está em todos os navegadores estáveis segundo ela, mas só devolve preto ou branco [NÃO CONFIRMADO].
4. Ruído: banners fixos ("baixe o app") somados a barras de ação chegam a ocupar ~40% da tela do celular. A "hidey bar" (cabeçalho que some ao rolar para baixo e volta ao subir) sai com scroll-state queries, como melhoria progressiva (só no Chrome em 2026).
5. Camadas: o atributo `popover` dá de graça fechar ao clicar fora, tecla Esc e gestão de foco. Anchor positioning com `position-try` evita sair da tela. Tudo é declarativo.
6. Interest invokers (`interestfor`) abrem uma pré-visualização ao passar o mouse ou focar. Ainda estão em discussão e só no Chrome; atenção ao atraso padrão de 0,5 s e ao botão extra que aparece em telas de toque.
7. Animação com propósito: feedback de estado, animar a partir da origem, easing natural, escalonar entradas e view transitions (agora também escopadas a um elemento).
8. Navegação guiada: sumário com marcador da posição atual e indicadores de rolagem.
9. Adaptar ao toque: alvos mínimos, gestos de deslizar e teste no aparelho real, não só no DevTools.
10. Reduzir movimento não é zerar movimento: mantenha um feedback mínimo (opacidade), com animação mais curta num dashboard do que numa página narrativa.

Citação: "reduce motion doesn't mean no motion, it means reduced motion" (Una Kravets)

### 1.4 Dashboards, gráficos e tabelas

#### V20 — Choosing Chart Types
NNgroup · 2023-06-28 · 4:48 · <https://www.youtube.com/watch?v=V8Prszol_qQ> · **[LIDO]** legenda manual
1. Desenhe o gráfico como um produto: objetivo mais público.
2. Fique no básico: barras, linhas e dispersão. Bolha, mosaico e pizza exigem avaliar ângulo, área ou volume, o que dá mais trabalho.
3. Barras servem para comparar. Em barras pareadas, agrupe pela comparação que importa: se a mensagem é o efeito da mudança, ponha antes × depois lado a lado dentro de cada grupo.
4. Linha mostra tendência no tempo, com marcadores nos pontos onde houve coleta.
5. Dispersão mostra a relação entre duas variáveis.
6. Pergunta-guia: que comparação a pessoa precisa fazer? Ponha essas coisas lado a lado.

Citação: "What comparison do we want people to make?" (NN/g)

#### V21 — EVERYTHING you need to know to build a Dashboard UI in 8 minutes
Kole Jain · 2025-08-30 · 8:23 · <https://www.youtube.com/watch?v=B7k5rOgmOGY> · **[LIDO]** legenda automática · designer independente; é opinião de prática, não pesquisa
1. A sidebar é a espinha do produto:
   - navegação, perfil e busca;
   - itens com ícone reconhecível e título curto, agrupados por relevância;
   - Configurações e Ajuda (pouco usados) no rodapé;
   - estado ativo visível;
   - com muitos links, seções recolhíveis.
2. O painel faz uma coisa bem. O topo do conteúdo mostra o mais importante para aquele perfil, e o alto da página guarda as ações da página.
3. Dashboard tem tipografia menor e mais densa que uma landing page e segue o grid com mais rigor.
4. Pense o estado vazio da lista desde o início. Selecionar vários itens revela as ações em lote, no contexto.
5. Gráficos de linha e barra básicos, com linhas de grade e números ("todo mundo esquece"), um resumo e um seletor de período.
6. Escolha a camada pelo tamanho da tarefa:
   - popover para contexto simples que não bloqueia;
   - modal para tarefa ligada à página;
   - página nova para contexto grande, com voltar ou migalhas obrigatórios.
7. O toast confirma uma mudança feita fora da vista.
8. Todo dashboard se monta com quatro blocos: listas/tabelas, cartões, entradas de formulário e abas.
9. Uma tabela vira ferramenta quando permite buscar, filtrar e ordenar.

Citação: "Just do one thing well with your dashboard." (Kole Jain)

#### V22 — Data Tables UX Analysis (checklist)
Pencil & Paper (Kira) · 2024-06-19 · 23:38 · <https://www.youtube.com/watch?v=1UaPit26zjg> · **[LIDO]** legenda automática
1. Erros comuns em produto enterprise:
   - a mesma visão padrão para todos os perfis;
   - informação demais por padrão, que assusta até analista;
   - ações demais (ícones de mesmo peso) ou de menos;
   - nenhum controle de visualização (densidade, colunas).
2. Três tipos de tabela, para priorizar o esforço:
   - **orientada a ação**: fila de trabalho, verificar e executar;
   - **orientada a informação**: comparar, filtrar, achar;
   - **super-usuário**: as duas coisas.
3. A página em volta da tabela:
   - título claro mesmo para quem chega por link direto;
   - a ação mais importante evidente antes de qualquer interação;
   - visão padrão por perfil;
   - uma saída para quem está perdido.
4. Arquitetura da informação:
   - verbos universais (Exportar, Salvar, Remover, Arquivar);
   - cabeçalhos de coluna em linguagem humana, não o nome da coluna do banco;
   - siglas explicadas.
5. Dados:
   - pelo menos metade das colunas padrão relevantes ao perfil;
   - ordem que faça sentido e sem duplicidade;
   - valores longos tratados;
   - códigos gerados pelo sistema explicados.
6. Ações:
   - primária destacada e ligada ao propósito da página;
   - ação em lote e atalhos;
   - edição inline com sinal visível de que é editável e estados de erro e de concluído.
7. Visual:
   - teste de apertar os olhos: o mais importante é o mais visível?;
   - nada sobreposto;
   - linha em foco destacada;
   - ações visualmente distintas dos dados;
   - selos e ícones ajudam a varrer.
8. Achar informação:
   - filtrar, ordenar, buscar, mostrar e ocultar colunas;
   - **indicador visível do filtro aplicado**;
   - a visão se mantém ao voltar;
   - layout salvo.
9. Celular: densidade adaptada (alvos maiores) e foco nos casos de uso móveis. Se uma função ficou de fora, ofereça um caminho alternativo.
10. Desempenho também faz parte da UX da tabela.

Citação: "more is not better" (Pencil & Paper)

#### V23 — Lessen Digital Misery with Complex Apps (NN/g UX Podcast, ep. 7)
NNgroup (Therese Fessenden entrevista Page Laubheimer) · 2023-10-02 · 30:16 · <https://www.youtube.com/watch?v=9Msod5MrJbo> · **[LIDO]** legenda automática
1. Ninguém escolhe a ferramenta de trabalho, e quem a usa o dia inteiro paga cada fricção em cansaço. É onde UX rende mais.
2. Em app complexo, simplicidade não é esconder a complexidade do domínio, porque o especialista decide por nuances. É mostrar o "nível de zoom" certo para o momento e reduzir o que a pessoa precisa guardar de cabeça.
3. Lei de Tesler: há uma complexidade mínima que não some, só muda de lugar entre o sistema e a pessoa.
4. Dashboard não é depósito de métricas. Ele serve para **gerir atenção**, apontando o que pede decisão humana.
5. Ele cita a proposta de Nick Desbarats de vários limiares por métrica: crise, ruim acionável, neutro, bom acionável e extraordinário. Funciona melhor que um único corte entre bom e ruim.
6. Alerta demais cansa e afeta o bem-estar de quem recebe vermelho por um desvio irrelevante.
7. Redesenho de sistema legado:
   - mudar devagar, uma coisa por vez;
   - usuários no circuito;
   - permitir alternar entre a versão antiga e a nova por um tempo;
   - nunca trocar às vésperas de um prazo.
8. Muitos problemas que parecem de busca ou de IA são de arquitetura de informação: organize antes de automatizar.

Citação: "they are all about managing attention" (Page Laubheimer, sobre dashboards bem feitos)

#### V24 — Designing For Complex UIs
Build Stuff (Vitaly Friedman) · publicado 2024-10-29 (a gravação é do fim de 2023, segundo a própria fala) · 51:43 · <https://www.youtube.com/watch?v=QG4odhLSppc> · **[LIDO]** legenda manual
1. Em enterprise, o pior erro é simplificar demais. A densidade costuma ter motivo (o médico sem teclado precisa de tudo numa tela), então entenda o contexto antes de limpar.
2. Para mudar algo grande, entenda o organograma e fale a língua do negócio (receita, custo, clientes). Fazer amizade com vendas e suporte dá acesso a clientes.
3. Tabela: o eye-tracking mostra vaivém entre filtros e células, e as pessoas leem a tabela em fragmentos (2–3 linhas ou 2–3 colunas), quase nunca as 35 colunas.
4. Ofereça a escolha de colunas. Para "um atributo de todos os itens" e "todos os atributos de um item", use lista mais detalhe em vez de uma tabela larga.
5. Rolagem horizontal longa causa erro, porque a coluna de referência sai da vista.
6. No celular, não encolha a tabela; reorganize os dados:
   - cartões;
   - grupos de colunas em acordeão;
   - abas que trocam o grupo visível;
   - avanço coluna a coluna;
   - destaques no topo.
7. Acessibilidade virou obrigação legal na UE (European Accessibility Act), e começar pelo teclado sai muito mais barato. Arrastar e soltar precisa de alternativa por controle (WCAG 2.2).
8. Cor: nunca só vermelho e verde, que afetam cerca de 1% dos homens em cada tipo de daltonismo. Evite roxo/azul/vermelho e rosa/turquesa/cinza juntos.
9. Pessoas com 60 anos ou mais leem palavra por palavra, sentem o erro como falha pessoal e abandonam mais rápido. Movimentos finos (arrastar, redimensionar) são difíceis.
10. Discalculia (3–10% das pessoas, segundo ele): agrupe dígitos (cartão, telefone), use formatos de hora claros ("6h30", não "6,5 h") e cuidado com gráficos de números próximos. Pessoas autistas: evite parallax, contraste agressivo e falsa urgência, e escreva de forma literal.

Citação: "the worst thing you can do in the Enterprise world is oversimplify" (Vitaly Friedman)

### 1.5 Feedback, estados e texto

#### V25 — Status Trackers: 6 Guidelines for Discoverability and Clarity
NNgroup · 2026-05-11 · 4:55 · <https://www.youtube.com/watch?v=jiSNAXoaOh8> · **[LIDO]** legenda manual
1. Um rastreador de status mostra o andamento de um processo em ordem cronológica, consultável a qualquer hora. Mal feito, ele gera chamados de suporte.
2. Apresente-o logo ao concluir o processo (tela de confirmação, e-mail, SMS).
3. Deixe-o também dentro da conta, porque e-mails se perdem.
4. Avise antes quais dados serão pedidos para consultar (número do pedido etc.) e onde achá-los.
5. Erros específicos e diagnósticos: "ainda aguardando coleta, volte mais tarde" em vez de "não encontrado".
6. Permita ajustar o contato e as preferências de notificação.
7. Use linguagem simples, não os termos do sistema: "pré-envio criado" vira "criamos a etiqueta e aguardamos a coleta".

Citação: "Write for humans, not systems." (NN/g)

#### V26 — Skeleton Screens vs. Progress Bars vs. Spinners
NNgroup · 2024-09-02 · 3:30 · <https://www.youtube.com/watch?v=4GWqJEfzvmg> · **[LIDO]** legenda manual
1. **Skeleton** imita o layout e serve para carregar a página inteira em ~2 a 10 s. Reduz carga cognitiva e passa a sensação de espera menor.
2. **Spinner** serve para um módulo isolado (um cartão do painel) que espera menos de 10 s. Não diz quanto falta.
3. **Barra de progresso** serve para processos (upload, importação) e para qualquer espera acima de 10 s, porque mostra quanto falta.
4. [INFERÊNCIA] Abaixo de ~2 s, nenhum indicador de página inteira é necessário.
5. O objetivo é manter a pessoa informada durante a espera, não decorar.

Citação: "nobody likes to wait" (NN/g)

#### V27 — The 3 Sizes of UX Copy
NNgroup · 2026-06-08 · 5:02 · <https://www.youtube.com/watch?v=MBrngFrbEAs> · **[LIDO]** legenda manual
1. Três tamanhos de texto:
   - **longo**: 3 parágrafos ou mais (artigos, políticas, ajuda);
   - **curto**: 2–3 parágrafos com uma ideia (resumos, onboarding);
   - **microcopy**: rótulos de botão e link, títulos, erros, dicas.
2. O texto longo raramente é lido inteiro: torne-o escaneável ou corte.
3. Se um rótulo resolve, não escreva um parágrafo. Se a pessoa precisa de profundidade para decidir, não a deixe sem ela.
4. Microcopy é o texto mais abundante da interface e só faz sentido junto do elemento a que se refere.
5. Um vocabulário comum na equipe torna a escrita intencional.

Citação: "If a button label would work, don't write a paragraph." (NN/g)

### 1.6 Acessibilidade e plataforma

#### V28 — Inclusive Design Patterns For 2025 (axe-con 2025)
Deque Systems (Vitaly Friedman) · 2025-11-17 (palestra do axe-con 2025) · 49:07 · <https://www.youtube.com/watch?v=3LhGYUTYwiY> · **[LIDO]** legenda manual
1. Estar conforme não é ser acessível: teste a usabilidade da acessibilidade, não só o checklist.
2. "Usuário médio" não existe. Para convencer o negócio, funciona melhor falar em **design inclusivo**, entendido como desencontro entre pessoa e interface e não como condição de saúde. Ajuda a matriz de limitação permanente, temporária e situacional (Microsoft, Booking.com).
3. Cor:
   - ~300 milhões de pessoas têm fraqueza ou cegueira de cor;
   - nunca use só cor;
   - azul é o matiz mais seguro, e duas cores bem diferentes em luminosidade funcionam;
   - evite vermelho/verde/marrom, roxo/azul e paletas só de pastéis;
   - em gráficos, use formas e texturas e ofereça a visão em tabela (Carbon).
4. Movimento:
   - respeite a física: rolagem vertical não move conteúdo na horizontal;
   - evite parallax e peça consentimento para efeitos;
   - dê controles por elemento e um "pular para o fim";
   - respeite `prefers-reduced-motion`.
5. Geração Z: muitos só usam celular, deixam legenda ligada e confiam em avaliação verificada. Responda às dúvidas (prazo, taxas, devolução) onde elas surgem, não num FAQ.
6. Pop-up de newsletter rende e-mail descartável. Peça o dado no contexto e explique o benefício.
7. Pessoas com 60 anos ou mais:
   - não são um grupo só: pense em faixas de 5 anos;
   - precisam de clareza, não de simplificação condescendente;
   - aos 60 é preciso ~3× mais luz para ler, então corpo ≥ 16 px, contraste AA no mínimo e linguagem simples;
   - mensagem que some (toast no canto) passa despercebida.
8. **Erro acima do campo**, não abaixo, segundo testes dele: abaixo, o teclado virtual, o autocomplete e o autofill do navegador e as dicas cobrem a mensagem justamente enquanto a pessoa corrige.
9. O que as pessoas sempre quiseram:
   - rápido e acessível, texto grande, checkbox e rádio grandes;
   - campo que parece campo, foco visível e tab previsível;
   - erro útil e dados que não se perdem ao recarregar;
   - desfazer e cancelar fáceis, e um botão Voltar que funciona.
10. Ele defende contraste de 4,5:1 até em botão desabilitado, indo além da WCAG.

Citação: "average users don't exist" (Vitaly Friedman)

#### V29 — Bringing Back Progressive Enhancement (CityJS London 2023)
CITYJS CONFERENCE (Kent C. Dodds) · 2023-06-15 · 24:56 · <https://www.youtube.com/watch?v=HlQxQsVvxT0> · **[LIDO]** legenda automática
1. Melhoria progressiva: uma base que funciona, que o aparelho melhora. O JS **melhora** a experiência, não a **habilita**.
2. Exemplo: em rede lenta, a busca do YouTube só funcionava depois de ~1,7 MB de JS, quando um `<form action="/results">` faria o mesmo sem JS.
3. Tudo pode ser formulário: até o checkbox de uma tarefa é um form com `input type="hidden"` (id e próximo estado) e um botão de envio. Vários botões com `name`/`value` no mesmo form distinguem ações (concluir × excluir).
4. O modelo mental de app multipágina (envia o form e recebe uma página nova com dados frescos) elimina a gerência de estado de aplicação, fonte de boa parte dos bugs.
5. Ao chamar `preventDefault` você perde o feedback nativo (o indicador de carregamento do navegador). Se o JS assume, tem de devolver algo melhor: estado pendente no próprio item e controles desabilitados durante o envio.
6. UI otimista (mostrar o resultado antes da resposta) com rollback automático quando os dados do servidor são revalidados.
7. Mesmo um app atrás de login sofre com rede lenta, por exemplo o executivo que acessa de um evento. Base sem JS importa também em B2B.
8. Melhoria progressiva é questão de acessibilidade e simplifica o desenvolvimento.

Citação: "it does not enable the experience, it enhances the experience" (Kent C. Dodds, sobre JavaScript)

#### V30 — What's new in web UI (Google I/O 2025)
Chrome for Developers (Una Kravets) · 2025-05-22 · 48:55 · <https://www.youtube.com/watch?v=VTCIStB6y8s> · **[LIDO]** legenda manual
1. O foco do Chrome é tornar declarativos três padrões difíceis: select estilizável, carrossel e hover card.
2. `popover` com `popovertarget`, segundo ela Baseline em 2025, entrega sem JS:
   - camada superior, sem briga de `z-index`;
   - fechar ao clicar fora;
   - gestão de foco, devolvendo o foco ao botão.

   Ainda é preciso escolher o elemento e o ARIA certos (menu, tooltip, dialog).
3. Quando a camada bloqueia a página e exige ação, use `<dialog>` modal:
   - `closedby="any"` fecha com clique fora e Esc;
   - command invokers (`command="show-modal"` ou `close`, com `commandfor`) abrem e fecham **sem JS**;
   - há polyfill. Suporte fora do Chrome [NÃO CONFIRMADO em 2026-10].
4. Anchor positioning (Interop 2025): `position-area` e fallbacks `flip-block`/`flip-inline` para não sair da tela, com âncora implícita entre o popover e o botão.
5. `<select>` estilizável (`appearance: base-select`, `::picker(select)`, `<selectedcontent>`) mantém acessibilidade, teclado, autopreenchimento e envio nativos. Num navegador sem suporte, vira o select comum: melhoria progressiva.
6. Carrossel em CSS: `scroll-snap`, `::scroll-button()` (com estado desabilitado e rótulo acessível), `::scroll-marker` e `:target-current`. Google Search e Elementor relatam cortes de 60–75% do script do carrossel e de 165 KB de JS [NÃO CONFIRMADO].
7. Scroll-state queries (`stuck`, `snapped`, `scrollable`) permitem um cabeçalho que muda quando fixa, o indicador "há mais para rolar" e o botão "voltar ao topo".
8. `attr()` tipado lê `data-*` como número ou cor no CSS. [INFERÊNCIA] Serve de alternativa ao atributo `style` para barras e notas preenchidas, sob CSP sem `'unsafe-inline'`.
9. Interest invokers com `popover="hint"` (não fecha outros popovers) servem para hover cards, ainda experimentais.

Citação: "see how much JavaScript you can get rid of" (Una Kravets)

---

## 2. Síntese por tema

### 2.1 Layout
- **Grid primeiro.** Colunas, calhas e margens que mudam por breakpoint (V15). Um grid **hierárquico** (o mais importante no maior bloco) serve de modelo para o painel (V15, V21).
- **Layout intrínseco antes de breakpoints.** `auto-fit` + `minmax(min(Nch,100%),1fr)` e container queries em `ch`, que acompanham o tamanho de fonte da pessoa (V18).
- **Densidade conforme o contexto.** O desktop não é o celular ampliado: dispersão de conteúdo atrapalha a leitura (V16). O dashboard pede tipografia menor e grid mais rígido (V21). Em enterprise, simplificar demais é pior do que a densidade (V23, V24).
- **Reduzir ruído.** Barras fixas e banners comem a tela (V19). Na área logada, cada elemento fixo precisa se justificar.
- **Teste de apertar os olhos.** O que deve ser mais visível é o mais visível? (V22)
- **Tensão:** minimalismo (V16 critica o excesso) × densidade (V24 defende quando o trabalho pede). [INFERÊNCIA] Em telas de trabalho, densidade com hierarquia clara; nas páginas públicas, arejado mas não disperso.

### 2.2 Hierarquia de botões e ações
- **Um primário por etapa ou tela**, sem "Aplicar" intermediário (V05). A ação principal fica evidente antes de qualquer interação (V22), e a secundária é visualmente menor (V13).
- **Rótulo = verbo + o que acontece + valor** (V13), com verbos universais (Exportar, Arquivar, Aprovar; V22). Nada de "Saiba mais", "Começar" ou "OK".
- **Estados completos:** habilitado, hover, foco (contorno grosso), ativo e desabilitado, **nunca só por cor** (V12).
- **Botão desabilitado é exceção:** só para "processando" ou envio duplicado, e sempre explicando o porquê (V11). Botão ativo nunca parece desabilitado (V11). Vitaly pede contraste 4,5:1 até no desabilitado (V28), indo além da WCAG.
- **Menu "⋯" só para ações secundárias**, colado ao item, e nunca para esconder uma ou duas ações (V14). Ações em lote aparecem ao selecionar (V21, V22).
- **Ações distintas dos dados** na tabela (V22).

### 2.3 Formulários
- **Uma coluna**; campos relacionados podem dividir a linha (V04). O rótulo da checkbox é clicável, afirmativo e em lista vertical; consentimento vem desmarcado (V10).
- **Controle certo para o dado** (V09):
  - campo numérico em vez de slider;
  - combobox com busca acima de ~15 opções;
  - data distante em campo de texto com formato visível;
  - calendário só para datas próximas.
- **HTML que o navegador entende:** `type`, `inputmode`, `autocomplete` (`email`, `tel`, `name`, `new-password`, `one-time-code`), sem campos duplicados, colar permitido e Unicode em nomes (V07).
- **Validação em camadas:**
  - constraint validation nativa (funciona sem JS);
  - mensagens próprias;
  - o servidor revalida com as mesmas regras (V08, V29).
- **Momento do erro** (V02, V03, V06):
  - nunca ao focar;
  - em geral no `blur`;
  - campos de tamanho fixo quando o comprimento esperado é atingido;
  - erro inequívoco na hora;
  - campo inválido sendo corrigido valida durante a digitação;
  - o erro some assim que corrigido;
  - o sucesso aparece discreto.

  Alternativa testada: validar só no envio, com validação positiva (V06).
- **Mensagem de erro** junto do campo, com indicadores redundantes e peso conforme a gravidade (V02). Diz a causa e como resolver (V01, V25). Nunca é só um toast (V21, V28).
- **Não travar quem está certo:** validador agressivo (endereço, documento fiscal, e-mail) causa abandono (V06).
- **Máscaras** (nenhum vídeo dedicado; síntese de V06, V09 e V24) [INFERÊNCIA]: aceite o formato livre (com ou sem pontuação) e normalize no servidor. Mostre o formato esperado como dica. Agrupe dígitos na exibição (V24). Máscara por JS só como melhoria, sem bloquear colar.
- **Tensão: onde fica o erro.** NN/g diz "perto do campo" (V02); Vitaly, com testes próprios, diz **acima** do campo, porque abaixo o teclado, o autofill e o autocomplete cobrem a mensagem (V28). O padrão do shadcn é abaixo. [INFERÊNCIA] Vale testar no celular (375 px) antes de mudar o sistema.

### 2.4 Celular × desktop
- **Mobile-first não é mobile-only.** O desktop pede mais informação por tela (V16). Com espaço, a navegação fica aberta; no celular, o hambúrguer padrão no canto superior esquerdo (V17).
- **Tabela no celular = reorganizar, não encolher.** Use cartões, grupos de colunas em acordeão, abas por grupo de colunas e lista mais detalhe (V24). Densidade adaptada e casos de uso móveis primeiro (V22).
- **Teclado certo** com `type` e `inputmode` (V09, V07). Alvos de toque grandes (V10, V19). Teste em aparelho real (V19).
- **Teclado virtual cobre o que está abaixo do campo** (V28). Isso conta para mensagens, dicas e listas de autocomplete.
- Parte do público usa **só o celular** (V28).

### 2.5 Dashboards e tabelas
- **Dashboard gerencia atenção.** Mostre primeiro o que pede decisão. Use vários limiares por métrica (crise, ruim, neutro, bom, extraordinário) e evite cansar com alertas (V23). Faça uma coisa bem, com o mais importante para o perfil no topo (V21).
- **Gráficos:** barras, linhas e dispersão, com grade, números, resumo e período (V20, V21). Agrupe pela comparação que importa (V20). Nunca dependa só de cor e ofereça a visão em tabela (V28).
- **Tabelas** (V22, V24):
  - classifique a tabela (ação, informação ou super-usuário) para priorizar;
  - colunas padrão por perfil e cabeçalhos humanos;
  - filtro aplicado visível, visão mantida ao voltar e escolha de colunas;
  - evite rolagem horizontal longa;
  - pense no teclado desde o início.
- **Redesenho de sistema em uso:** uma mudança por vez, com usuários no circuito e a versão antiga disponível por um tempo (V23).

### 2.6 Feedback e estados
- **Carregamento:** skeleton para a página (2–10 s), spinner para um módulo (< 10 s), barra de progresso para processos e esperas acima de 10 s (V26).
- **Processos longos ganham rastreador de status**, achável pela conta, com erros diagnósticos e linguagem humana (V25).
- **Envio:** o feedback nativo do navegador existe sem JS. Ao assumir com JS, mostre o estado pendente no próprio item e impeça o envio duplicado (V29, V11).
- **Toast só confirma.** Mensagens que somem ou aparecem no canto passam despercebidas (V28).
- **Estado vazio pensado desde o início** (V21). UI otimista é melhoria com JS e precisa de rollback (V21, V29).
- **Texto:** microcopy no lugar certo; texto longo, escaneável (V27).

### 2.7 Acessibilidade
- **Conformidade não basta:** teste com pessoas, inclusive com leitor de tela (V28).
- **Cor nunca sozinha.** Atenção às combinações problemáticas (vermelho/verde, roxo/azul) e às paletas de gráfico (V24, V28).
- **Foco grosso e visível; estados que não dependem de cor** (V12).
- **Movimento:** respeite a física da rolagem, sem parallax. Reduzir movimento não é zerar o feedback (V19, V28).
- **Pessoas com 60 anos ou mais e com discalculia:** corpo ≥ 16 px, contraste AA no mínimo, linguagem simples, dígitos agrupados e formatos de hora claros (V24, V28).
- **Arrastar e soltar precisa de alternativa por controle** (WCAG 2.2, V24). O EAA vale para quem atende a UE (V24) [INFERÊNCIA: no Brasil, a referência equivalente é a LBI, Lei 13.146/2015, mais o eMAG para o setor público].
- **Elementos nativos carregam acessibilidade:** `<select>`, `<dialog>`, `popover`, `<details>`, formulários. A melhoria progressiva é, ela mesma, acessibilidade (V29, V30).

---

## 3. Checklist de UX aplicável (genérico)

Use em revisão de tela. Cada item cita os vídeos de origem.

**Página e layout**
- [ ] Título da página diz onde estou, mesmo para quem chega por link direto (V22).
- [ ] Há um grid (colunas, calhas, margens), e o bloco maior é o mais importante (V15).
- [ ] O desktop tem densidade própria, sem herdar a dispersão do celular (V16).
- [ ] O layout é intrínseco ou usa container queries em `ch` onde der; sem número mágico de breakpoint (V18).
- [ ] Nenhuma barra ou banner fixo ocupa a tela sem necessidade (V19).

**Navegação**
- [ ] No desktop, a navegação fica visível; no celular, ícone ☰ padrão no canto superior esquerdo (V17).
- [ ] O item ativo é marcado e os itens pouco usados ficam no fim (V21).
- [ ] Telas de detalhe têm migalhas ou um "voltar" que funciona (V21, V28).

**Botões e ações**
- [ ] Um primário por tela ou etapa; nenhum "Aplicar" intermediário (V05).
- [ ] Rótulo começa com verbo e diz o resultado (V13).
- [ ] Todos os estados existem: hover, foco grosso, ativo e desabilitado; nenhum diferenciado só por cor (V12).
- [ ] Nenhum botão desabilitado sem explicação visível; desabilitar só durante o envio (V11).
- [ ] O menu "⋯" fica só com ações secundárias, junto do item; uma ou duas ações aparecem direto (V14).

**Formulários**
- [ ] Uma coluna, exceto campos relacionados (V04).
- [ ] O controle combina com o dado: número, combobox acima de 15 opções, data distante em texto (V09).
- [ ] `type`, `inputmode` e `autocomplete` corretos; colar permitido; sem campos de contato duplicados (V07).
- [ ] `required`, `minlength` e `pattern` permissivo funcionam sem JS; o servidor revalida (V08, V29).
- [ ] O formato esperado aparece como dica; formato livre é aceito e normalizado (V09, [INFERÊNCIA]).
- [ ] Checkbox de consentimento vem desmarcada; o rótulo é afirmativo e clicável (V10).

**Erros**
- [ ] O erro aparece no campo, com texto, ícone e borda, não só cor (V02).
- [ ] A mensagem diz a causa e como resolver, sem jargão do sistema (V01, V25).
- [ ] Não valida ao focar; valida no `blur` ou no envio; o erro some quando corrigido (V03, V06).
- [ ] Depois de um envio com erro, os valores digitados voltam preenchidos (exceto senha) (V28).
- [ ] O erro nunca está só num toast ou no topo da página (V21, V28).
- [ ] Existe saída para quem tem um dado válido que o validador não conhece (V06).

**Tabelas**
- [ ] Cabeçalhos em linguagem humana; siglas explicadas (V22).
- [ ] Colunas padrão relevantes ao perfil (V22).
- [ ] Filtros aplicados aparecem, com "limpar" e contagem; a visão se mantém ao voltar (V22).
- [ ] Ordenação indicada; ações distintas dos dados (V22).
- [ ] No celular, os dados são reorganizados (cartões com campos-chave e detalhe), sem tabela encolhida (V24).

**Dashboards e gráficos**
- [ ] O topo mostra o que pede ação; o que está em dia fica compacto (V21, V23).
- [ ] As métricas têm limiares com texto e ícone, não só cor (V23, V28).
- [ ] Gráficos de barra ou linha com grade, números e alternativa em tabela (V20, V28).

**Estados e feedback**
- [ ] Toda tela de dados tem os estados vazio, erro e carregando (V21, V26).
- [ ] O indicador combina com a espera: skeleton, spinner ou barra (V26).
- [ ] Processos longos têm rastreador de status com passos em linguagem humana (V25).
- [ ] O envio mostra pendência e impede o envio duplicado (V11, V29).

**Acessibilidade**
- [ ] Teclado do começo ao fim, com foco visível e ordem previsível (V12, V28).
- [ ] Contraste AA, corpo ≥ 16 px no conteúdo e sem combinações de cor problemáticas (V28).
- [ ] `prefers-reduced-motion` reduz o movimento sem tirar o feedback (V19, V28).
- [ ] Arrastar e soltar tem alternativa por botão (V24).
- [ ] Números legíveis: dígitos agrupados, datas DD/MM/AAAA, hora "6h30" (V24).
- [ ] Testado com leitor de tela, além do axe (V28).

---

## 4. Lições gerais para produtos com área logada, formulários POST e CSP estrita (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico; saíram o contexto lido no código dele (nomes de pacote, componentes, arquivos, linhas, cookies, contagens de telas e filtros) e o inventário "já alinhado". Ficam as recomendações priorizadas e os vídeos-fonte (V01–V30). Antes/depois no MD de execução da frente F.

**Perfil a que se aplicam** [LIDO num produto real, só leitura, 2026-10-23; dado do produto omitido]: Next 16 e React 19.3, com sistema de design em shadcn/Base UI e Tailwind 4. Restrições:
- formulários são **POST HTML puro** com CSRF;
- a navegação funciona **sem JavaScript**;
- a CSP não tem `'unsafe-inline'`, então nada de atributo `style`;
- `loading.tsx` e Suspense de streaming não são usados.

### 4.1 O que um produto assim já costuma ter alinhado (conferir antes de refazer)
- **Botões:** um primário por tela (V05).
- **Tabelas:** filtros, ordenação e paginação na URL, então a visão se mantém ao voltar (V22); tabela vira cartão no celular (V24); legenda nas tabelas.
- **Estados e feedback:** estados vazio, erro e carregando (V21, V26); toast nunca é o único canal (V28).
- **Navegação:** migalhas nas telas de detalhe e menu longo em seções recolhíveis por `<details>` (V21).
- **Painel:** separa "Pede ação agora" de "Em dia" (V23).
- **Confirmações:** confirmação em duas etapas sem JS para o que é sensível (V29).
- **Formulários:** campo que liga rótulo, descrição e erro com `aria-invalid`/`aria-describedby`; alvo de 44 px no celular; checkbox e select nativos; `autocomplete` correto em entrar, cadastro, 2FA (`autocomplete="one-time-code"` + `inputMode="numeric"`) e senha; consentimento desmarcado por padrão (V07, V10).

### 4.2 Recomendações priorizadas

Esforço [ESTIMADO]: P = horas, M = 1–3 dias, G = uma semana ou mais, incluindo a API.

| # | Prioridade | Recomendação | Onde (tipo de peça) | Vídeos | Esforço |
|---|---|---|---|---|---|
| 1 | **P0** | **Erros por campo vindos do servidor**, junto do campo, com resumo no topo e valores repostos | componente de campo, área de aviso (*flash*), API | V01–V03, V28 | M–G |
| 2 | **P0** | **Fim do botão desabilitado sem explicação** e regra no sistema de design | telas com botão condicionado a dado | V11 | P |
| 3 | **P0** | **Rótulos de botão = verbo + resultado**, com glossário de verbos | todas as telas; começar pela página pública de captação ("Enviar") | V13, V22, V27 | P–M |
| 4 | **P0** | **Filtros visíveis:** resumo dos ativos, "Limpar filtros" e contagem de resultados | telas com `form method="get"` e filtro de período | V22 | M |
| 5 | **P1** | **Validação nativa como base**, mensagens próprias, nada de máscara bloqueante | componente de campo e formulários de cadastro | V06, V07, V08, V09 | M |
| 6 | **P1** | **Tabela no celular por tarefa:** 3–4 campos-chave no cartão, o resto em `<details>` ou no detalhe; colunas por perfil | componente de tabela | V22, V24 | M |
| 7 | **P1** | **Painel com limiares** (crise, ruim, neutro, bom) em texto e ícone | painéis de usuário e de gestão, cartão de indicador | V20, V23 | M |
| 8 | **P1** | **Rastreador de status** da jornada (indicação → venda → comissão → pagamento) e do cadastro | telas de acompanhamento | V25 | M–G |
| 9 | **P1** | **Testar o erro acima do campo** no celular antes de mudar o componente de campo | componente de campo (a descrição/erro vem depois do controle) | V28 × V02 | P (teste) |
| 10 | **P1** | **Ações por linha:** 1–2 visíveis; 3 ou mais secundárias em `<details>` "Ações"; nunca esconder a principal | tabelas da área de gestão | V14, V22 | P–M |
| 11 | **P2** | **Popover e dialog declarativos** como próximos componentes sem JS, com fallback | biblioteca de UI (novo) | V19, V30 | M |
| 12 | **P2** | **Desktop denso, celular sem dispersão:** grade de KPIs intrínseca e container queries | grade de indicadores, layout de área | V15, V16, V18 | P–M |
| 13 | **P2** | **Processos longos** (importação, geração) com página de status, barra de progresso e botão "Atualizar" | telas de importação e relatório | V26, V25 | M |
| 14 | **P2** | **Acessibilidade além do axe:** leitor de tela, números legíveis, paleta de gráficos | vitrine de componentes, formatação, tokens de gráfico | V24, V28 | M |

#### Detalhes

**1 — Erros por campo vindos do servidor (P0).**
- *Padrão frequente* [LIDO no código de um produto real]: o wrapper de campo não recebe nem repassa `erro`; o retorno de validação chega por uma mensagem única (cookie de uso único com `{tipo, msg}`) mostrada no alto da página. A pessoa lê "algo deu errado" no topo e tem de caçar o campo, que é exatamente o que V02 e V03 mostram que falha.
- *Proposta* [INFERÊNCIA, sem JS e sem `style`]:
  1. A API devolve, no mesmo canal de uso único do flash, `campos: { nome: "mensagem" }` e os valores não sensíveis digitados. Nunca senha nem código.
  2. O wrapper de campo ganha a prop `erro` e a repassa ao campo da biblioteca, que já faz `aria-invalid` + `aria-describedby`.
  3. No topo do formulário, um `Alert` "Corrija 2 campos" com links `#id-do-campo`. Assim o resumo e o erro inline coexistem, e o redirect pode apontar para `#erros`.
  4. Os valores voltam preenchidos (V28: "dados que não se perdem").
- *Cuidado:* um cookie tem ~4 KB, então em formulários grandes guarde o retorno na sessão do servidor. Se a reposição de `nome`, `telefone` e `email` vier de `searchParams` num redirect de erro, **dado pessoal vai parar na URL** (histórico, logs, Referer). Prefira o canal de uso único. A origem desses parâmetros precisa ser conferida em cada produto [NÃO CONFIRMADO].

**2 — Botão desabilitado (P0).**
- *Padrão frequente* [LIDO no código de um produto real]: `<button disabled={!lista.length}>Criar (rascunho)</button>` aparece cinza e mudo.
- *Proposta:* manter o botão habilitado e mostrar, quando falta o pré-requisito, uma nota visível com link: "Cadastre a sigla de um produto em Marcas para criar landing pages". Se continuar desabilitado, explicar ao lado e ligar a explicação por `aria-describedby` (V11).
- *Regra para o sistema de design:* `disabled` só durante o envio ou para algo indisponível **com motivo escrito**.

**3 — Rótulos de botão (P0).**
- Fórmula verbo + resultado (V13). Exemplos:
  - na página pública de captação, "Enviar" vira "Quero ser contatado" ou "Enviar meu contato";
  - "Salvar" vira "Salvar cadastro";
  - "Filtrar" continua (é claro e secundário).
- Glossário de verbos no sistema de design: Aprovar, Rejeitar, Arquivar, Exportar CSV, Registrar venda, Enviar convite.
- Selos e status vindos da API ganham texto humano (V25: "escreva para humanos").

**4 — Filtros visíveis (P0).**
- *Padrão frequente* [MEDIDO num produto real, 2026-10-23; dado do produto omitido]: várias telas têm `form method="get"` próprio e um filtro de período compartilhado. Os filtros ficam na URL, o que é ótimo, mas não há "Limpar" nem resumo do filtro aplicado.
- *Proposta:*
  - uma linha acima da tabela: "Mostrando 23 vendas · Status: Pendente · Período: out/2026 · Limpar filtros", com o link para a URL sem parâmetros;
  - cada filtro removível por link (sem JS);
  - campo de filtro ativo destacado (V22).

**5 — Validação nativa como base (P1).**
- Atributos nativos funcionam sem JS e o servidor revalida (V08):
  - `type="email"` e `tel`;
  - `inputmode="numeric"` para CPF/CNPJ, CEP e telefone;
  - `autocomplete` em **todos** os formulários de dados pessoais, inclusive no cadastro e no beneficiário;
  - `required`;
  - `pattern` **permissivo**, que aceita com e sem pontuação.
- Formato esperado como `descricao` ("Ex.: 11 98765-4321"). O servidor normaliza: aceita com ou sem pontuação e não trava endereço ou número fora da base (V06).
- Se um dia houver JS de validação: `novalidate` + `setCustomValidity`, validação no `blur`, erro que some ao corrigir e nenhum erro ao focar (V03, V06, V08).
- Máscara só como melhoria, sem bloquear colar. Data distante em texto, `type="date"` só para vigências próximas (V09).

**6 — Tabela no celular por tarefa (P1).**
- Um componente de tabela que transforma cada linha num cartão "rótulo: valor" com **todas** as colunas fica pesado em tabelas largas (movimentações, comissões, cadastros). Alternativa:
  - prop `primaria: true` nas 3–4 colunas que aparecem no cartão;
  - o resto num `<details><summary>Mais dados</summary>` (sem JS) ou no link para o detalhe (V24);
  - colunas padrão diferentes por perfil (V22);
  - cabeçalhos sem sigla de banco e códigos (`VND-…`) explicados na legenda (V22).

**7 — Painel com limiares (P1).**
- Para métricas como comissões vencidas, recebimentos atrasados e indicações paradas, defina com o negócio os cortes crise / ruim / neutro / bom.
- Mostre o estado em **texto e ícone** ("Atrasado há 12 dias"), não só pela cor do selo (V23, V28).
- Inclua a comparação ("+12% sobre setembro").
- Quando os gráficos forem instalados (Recharts via shadcn): só barra e linha, com valores rotulados e a tabela ao lado (V20, V28).

**8 — Rastreador de status (P1).**
- Quem indica quer saber "onde está minha comissão".
- Mostre uma linha do tempo por indicação: Recebida → Em atendimento → Venda confirmada pela administradora → Comissão calculada → Paga.
- Cada passo com data e frase humana. Erro diagnóstico do tipo "aguardando confirmação da administradora; costuma levar até 30 dias".
- O link do rastreador vai no e-mail de confirmação e na conta (V25).
- Faça com `<ol>` semântico e sem JS.

**9 — Erro acima do campo (P1, testar antes).**
- Vitaly (V28) mostrou que, abaixo do campo, o teclado virtual, o autofill e a lista de autocomplete cobrem o erro no celular. NN/g (V02) só exige proximidade.
- Teste no Playwright a 375 px e com uma pessoa usando o celular.
- Se confirmar, a mudança é uma só no componente de campo: o `FieldError` passa para logo depois do `FieldLabel` e antes do controle. A descrição pode continuar abaixo. [INFERÊNCIA]

**10 — Ações por linha (P1).**
- Nas tabelas de gestão, mostre como links ou botões as 1–2 ações mais usadas (ex.: "Analisar", "Aprovar").
- Com 3 ou mais secundárias, use `<details>` "Ações", sem JS, colado à linha (V14).
- Destrutivas continuam com confirmação em duas etapas. A ação principal nunca vai para dentro do menu.

**11 — Popover e dialog declarativos (P2).**
- `popover` + `popovertarget` e `<dialog>` com `command`/`commandfor` funcionam **sem script** e não precisam de `style`, então são compatíveis com a CSP (V30). [INFERÊNCIA; comportamento sem JS NÃO TESTADO por mim]
- Num navegador sem suporte a `popover`, o conteúdo aparece no fluxo da página, o que é um fallback aceitável para menus de ações [INFERÊNCIA]. Com `command`, o botão não faz nada; use-o só onde já existe confirmação em duas etapas como caminho de base.
- O `<select>` estilizável (`appearance: base-select`) cai no select nativo onde não há suporte. Pode entrar no campo de seleção como melhoria, desde que o visual de fallback seja aceitável (V30).
- Suporte fora do Chrome em 2026-10: [NÃO CONFIRMADO]. Confira no web.dev/Baseline antes.

**12 — Desktop denso e grades intrínsecas (P2).**
- Grades de indicadores e de cartões com `grid-cols-[repeat(auto-fit,minmax(min(16rem,100%),1fr))]` (arbitrary value do Tailwind, sem `style`).
- Variantes `@container` do Tailwind 4 para o cartão mudar de layout pelo espaço disponível (V18).
- No desktop, limitar a largura de leitura só nos textos (`max-w-prose`). Tabelas e painéis usam a largura (V16, V21).

**13 — Processos longos (P2).**
- Sem JS e sem streaming, uma importação ou relatório demorado vira uma página de status: "Processando 340 de 1.200 linhas" com `<progress>`, um botão "Atualizar" e o link para voltar depois (V25, V26).
- Evite recarregar a página automaticamente (`meta refresh`), por causa dos critérios de tempo da WCAG [INFERÊNCIA].

**14 — Acessibilidade além do axe (P2).**
- Com o axe já zerado nas telas principais, o próximo passo é:
  - um roteiro com leitor de tela (NVDA ou VoiceOver) nos 5 fluxos principais (V28);
  - dígitos agrupados na exibição de CPF/CNPJ e telefone (V24);
  - conferir as cores de gráfico (`--chart-1..5`) no Who Can Use antes de instalar os gráficos (V28);
  - garantir que toda situação tenha texto além da cor.

### 4.3 As 5 recomendações mais fortes
1. **Erro por campo vindo do servidor**, com resumo, links e valores repostos (#1). O erro só no aviso do topo é o padrão a evitar.
2. **Botões honestos:** nada de desabilitado sem motivo e rótulos com verbo + resultado (#2, #3).
3. **Filtros visíveis e removíveis** nas telas com filtro GET (#4), mais a tabela no celular por tarefa (#6).
4. **Painel que gerencia atenção** (limiares em texto e ícone) e **rastreador de status** da jornada até a comissão paga (#7, #8).
5. **Validação nativa e permissiva como base sem JS**, sem máscara bloqueante. Popover e dialog declarativos ficam como próximos componentes sem script (#5, #11).

Conceitos que generalizam estas lições: [28 — formulários](../../03_conhecimento/design/conceitos/28-formularios.md), [30 — erro e recuperação](../../03_conhecimento/design/conceitos/30-erro-e-recuperacao.md), [27 — ações e affordance](../../03_conhecimento/design/conceitos/27-acoes-e-affordance.md), [32 — busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md), [23 — dados densos](../../03_conhecimento/design/conceitos/23-dados-densos.md), [38 — melhoria progressiva](../../03_conhecimento/design/conceitos/38-melhoria-progressiva.md).

---

## 5. Limites deste estudo
- As transcrições automáticas (11) têm erros de reconhecimento. Li o contexto para interpretar, e as citações vêm de trechos legíveis.
- Os vídeos da NN/g têm 3–6 min e são resumos de artigos. Os artigos completos não foram lidos [NÃO CONFIRMADO o detalhe por trás de cada diretriz].
- O suporte de navegador citado nos vídeos do Chrome (V19, V30) e de Kevin Powell (V18) é o da data de cada vídeo e **não foi reconferido** em 2026-10.
- Canais da lista sugerida buscados e não incluídos:
  - Figma Config: a palestra de design systems de 2024 é sobre processo;
  - Steve Schoger / Refactoring UI: Laracon 2022;
  - Luke Wroblewski: palestras de 2014–2017;
  - Jon Yablonski: UX Salon de 2021;
  - Adam Argyle: workshop de 2021;
  - Josh W. Comeau e Vercel/Next.js Conf: nada encontrado sobre UX de formulários ou dashboards.

  Fica como lacuna para um próximo estudo.
- Nada foi testado num produto real. Os achados "[LIDO no código]" vêm de leitura e grep do código dele (2026-10-23), sem alterar nada; identidade omitida (MANIFESTO §3).

## 6. Fontes (acessadas em 2026-10-23)
- Os 30 vídeos da §0, com link, canal, data de publicação (`upload_date` do YouTube) e duração. As transcrições foram lidas no scratchpad da sessão e apagadas ao final.
- Ferramentas: `youtube-transcript-api` 1.2.4 e `yt-dlp` 2026.10.21, num venv do scratchpad (Python 3.14.7); nada instalado globalmente.
- Produto real, só leitura (2026-10-23): documento de sistema de design, componentes de campo, tabela e menu, e README do app (caminhos omitidos, MANIFESTO §3).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Tipografia](../../03_conhecimento/design/conceitos/05-tipografia.md) — Design gráfico
- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../../03_conhecimento/design/conceitos/11-gestalt.md) — Design gráfico
- [Processo de design e brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Carga cognitiva e decisão](../../03_conhecimento/design/conceitos/24-carga-cognitiva-e-decisao.md) — UX design
- [Arquitetura de informação e navegação](../../03_conhecimento/design/conceitos/25-arquitetura-de-informacao-e-navegacao.md) — UX design
- [Fluxo e tarefa](../../03_conhecimento/design/conceitos/26-fluxo-e-tarefa.md) — UX design
- [Ações e affordance (o que é clicável, o que faz, em que ordem)](../../03_conhecimento/design/conceitos/27-acoes-e-affordance.md) — UX design
- [Formulários (como pedir: campo, rótulo, ordem, validação)](../../03_conhecimento/design/conceitos/28-formularios.md) — UX design
- [Estados e retorno (vazio, carregando, sucesso, parcial)](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md) — UX design
- [Erro e recuperação (prevenir, mostrar, corrigir, desfazer)](../../03_conhecimento/design/conceitos/30-erro-e-recuperacao.md) — UX design
- [Primeiro uso (onboarding sem tour, ajuda puxada)](../../03_conhecimento/design/conceitos/31-primeiro-uso.md) — UX design
- [Busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md) — UX design
- [Toque e modos de entrada (dedo, mouse, teclado, voz)](../../03_conhecimento/design/conceitos/33-toque-e-modos-de-entrada.md) — UX design
- [Pesquisa e teste com usuários](../../03_conhecimento/design/conceitos/63-pesquisa-e-teste-com-usuarios.md) — Processo (transversal)
<!-- indice:fim -->
