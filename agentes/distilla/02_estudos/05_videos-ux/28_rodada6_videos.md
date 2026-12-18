# 28 — Rodada 6: vídeos de tecnologia e SaaS — onboarding, painéis e produtividade

> Estudo de 2026-10-23, feito pelo chat orquestrador (sessões paralelas recusadas pelo ambiente neste turno; MD 36 T5).
> São **20 vídeos novos** — nenhum dos 91 de `04_recursos/links/videos-ux.md`, conferido por ID — sobre primeiro uso, estados vazios,
> painéis, tabelas densas, aplicações complexas, atalhos e paleta de comandos, permissões, notificações, IA dentro de
> produto e microcopy.
>
> **Método.** As legendas do YouTube **continuam bloqueadas** (`IpBlocked` no primeiro e único pedido). Segui o plano B
> do METODO §7: metadados, descrição e capítulos via `yt-dlp` (venv no scratchpad), mais a **transcrição oficial**
> (Apple) ou o **texto-base oficial** do mesmo autor ou instituição. As páginas de vídeo da NN/g foram conferidas: trazem
> só um resumo, **sem transcrição** [MEDIDO em 2 páginas].
>
> **Datas.** Oito vídeos são de 2025–2026; os demais (2019–2024) ficaram porque são a referência da NN/g para o tema e
> têm texto-base claro — vários desses textos foram revistos depois (2023–2026). A data do vídeo e a do texto-base vêm
> em cada ficha.
>
> Marcas: **[TRANSCRIÇÃO OFICIAL]** lida inteira; **[SEM TRANSCRIÇÃO: texto-base]** artigo do mesmo autor/instituição +
> descrição e capítulos; **[SEM TRANSCRIÇÃO: descrição]** só a descrição oficial (e o resumo da página do vídeo);
> **[LIDO]**, **[NÃO CONFIRMADO]**, **[INFERÊNCIA]**.

| | |
|---|---|
| Vídeos | **20**: 8 de 2025–2026, 1 de 2024, 11 de 2019–2023 |
| Fontes | 1 transcrição oficial (Apple WWDC25) · 15 com texto-base oficial · 4 só com a descrição |
| Canais | NNgroup 16 · Apple Developer 1 · Figma (Config 2025) 1 · WaysConf (Kate Moran, NN/g) 1 · Alicja Suska (Outdraw) 1 |
| Produto real | Estudo de caso num produto real (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3). |

---

## 0. Resumo em uma tabela

| Nº | Vídeo | Canal / quem fala | Publicado | Duração | Tema | Fonte |
|---|---|---|---|---|---|---|
| S01 | 3 Ways to Onboard New Users | NNgroup | 2021-07-30 | 2:57 | onboarding | texto-base NN/g |
| S02 | Onboarding: Skip it When Possible | NNgroup | 2021-01-15 | 2:30 | onboarding | texto-base NN/g |
| S03 | Empty States in Application Design: 3 Guidelines | NNgroup | 2022-10-14 | 3:21 | estados vazios | texto-base NN/g |
| S04 | Data Visualizations for Dashboards | NNgroup | 2020-12-11 | 3:42 | painéis | texto-base NN/g |
| S05 | Alert Fatigue in User Interfaces | NNgroup (Page Laubheimer) | 2022-12-16 | 3:23 | painéis, alertas | descrição |
| S06 | How to Fit Big Tables on Small Screens | NNgroup | 2021-08-20 | 4:00 | tabelas | texto-base NN/g |
| S07 | Comparison Tables: 5 Scenarios When Not to Use Them | NNgroup | 2025-04-09 | 3:04 | tabelas, planos | texto-base NN/g |
| S08 | Designing Complex Applications: A Framework | NNgroup | 2021-06-11 | 3:32 | aplicações complexas | texto-base NN/g |
| S09 | Tesler's Law: Shift Complexity to Simplify UX | NNgroup (Lola Famulegun) | 2025-11-24 | 3:19 | complexidade, densidade | texto-base NN/g (relacionado) |
| S10 | Usability Heuristic 7: Flexibility and Efficiency of Use | NNgroup | 2019-08-16 | 2:55 | atalhos, usuário frequente | texto-base NN/g |
| S11 | Command Palette \| UX Patterns #1 | Alicja Suska (Outdraw Academy) | 2023-06-14 | 10:29 | paleta de comandos | guia da autora |
| S12 | WWDC25: Elevate the design of your iPad app | Apple Developer | 2025-06-09 | 15:20 | navegação, menus, janelas | **transcrição oficial** |
| S13 | Designing Effective App Permission Requests | NNgroup | 2019-02-15 | 3:09 | permissões | texto-base NN/g |
| S14 | Transactional Notification 101 | NNgroup | 2024-02-07 | 4:27 | notificações | texto-base NN/g |
| S15 | People Won't Use That AI Feature (WaysConf 2025) | WaysConf (Kate Moran) | 2026-01-13 | 44:55 | IA no produto | texto-base NN/g (mesma autora) |
| S16 | Don't Start with AI, Start with the Problem | NNgroup (Caleb Sponheim) | 2026-01-12 | 4:08 | IA no produto | descrição |
| S17 | Outcome-Oriented Design: The Era of AI Design | NNgroup | 2026-03-23 | 3:32 | IA, interface gerada | texto-base NN/g |
| S18 | Informative Microcopy: Titles, Headings, Cards, and More (prévia de curso) | NNgroup | 2026-05-13 | 4:23 | microcopy | texto-base NN/g |
| S19 | Config 2025: Crafting quality that endures | Figma (Karri Saarinen, Linear) | 2025-05-12 | 20:03 | qualidade de produto | descrição |
| S20 | Vertical Navigation | NNgroup | 2022-10-10 | 2:23 | barra lateral | texto-base NN/g |

---

## 1. Fichas por vídeo

### 1.1 Primeiro uso e onboarding

#### S01 — 3 Ways to Onboard New Users
NNgroup · 2021-07-30 · 2:57 · <https://www.youtube.com/watch?v=GGRF-B6DgeI> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Mobile-App Onboarding: An Analysis of Components and Techniques" (Alita Kendrick, NN/g, 2020-06-21).
- Onboarding tem três componentes: **promover funcionalidades**, **personalizar** e **instruir**.
- Promoção de funcionalidade no primeiro uso é quase sempre desperdício: quem chegou já sabe por que veio; reserve para
  novidades e para o momento em que o recurso fica útil.
- Personalizar conteúdo no começo pode valer a pena se for curto, disser por que pede e puder ser pulado; personalizar
  aparência fica para depois (a pessoa ainda não sabe o que prefere).
- Instrução: curta, opcional, só o essencial; cartões em sequência fazem o produto parecer mais difícil do que é.
- Teste o produto **sem** onboarding antes de construir um; acrescente só se melhorar o desempenho medido.

#### S02 — Onboarding: Skip it When Possible
NNgroup · 2021-01-15 · 2:30 · <https://www.youtube.com/watch?v=OO0jveK-x0w> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Onboarding Tutorials vs. Contextual Help" (Page Laubheimer, NN/g, 2023-02-12) e o resumo da página do vídeo.
- Instrução que precisa ser lida **antes** de usar o produto custa atenção e reduz a usabilidade.
- Tutorial é revelação "empurrada": chega fora de hora e é esquecido; prefira a revelação "puxada", que aparece quando
  um sinal indica que a ajuda é útil agora.
- Ajuda deve ser fácil de dispensar **e de reencontrar** (ex.: página de novidades sempre disponível).
- Em fluxos longos, orientação em cada etapa, sem exigir memorização.
- Tutorial só para interação realmente nova, que a pessoa precisa praticar — e que possa rever depois.

#### S03 — Empty States in Application Design: 3 Guidelines
NNgroup · 2022-10-14 · 3:21 · <https://www.youtube.com/watch?v=MUh3xyvEWDE> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Designing Empty States in Complex Applications: 3 Guidelines" (Kate Kaplan, NN/g, 2021-09-19).
- O vazio comunica **status do sistema**: "não há registros neste período" é diferente de "erro" e de "carregando".
- **Nunca** mostrar "Sem registros" enquanto os dados ainda carregam — mensagem falsa destrói confiança.
- O vazio ensina no lugar: explicar o que vai aparecer ali e como (o exemplo do Datadog em favoritos).
- Caminho direto: botão de criar + link "Saiba mais" para a documentação.
- Em produto complexo, oferecer dados de demonstração ou um lugar seguro para explorar.
- Citação: "Star your favorites to list them here" (exemplo do Datadog citado no artigo).

### 1.2 Painéis, alertas e tabelas

#### S04 — Data Visualizations for Dashboards
NNgroup · 2020-12-11 · 3:42 · <https://www.youtube.com/watch?v=6arCpof4XIM> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Dashboards: Making Charts and Graphs Easier to Understand" (Page Laubheimer, NN/g, 2017-06-18).
- Painel é leitura de relance: tudo numa tela, sem exploração.
- Dois tipos: **operacional** (decisão agora) e **analítico** (decisão que pode esperar) — desenham-se diferente.
- Comprimento e posição 2D são os atributos que comparamos com precisão: barras, linhas, dispersão.
- Evitar pizza, rosca, treemap, medidor circular e 3D (área e ângulo enganam).
- Cor não codifica ordem nem tamanho; reforça categoria, junto de forma e proximidade (daltonismo).

#### S05 — Alert Fatigue in User Interfaces
NNgroup (Page Laubheimer) · 2022-12-16 · 3:23 · <https://www.youtube.com/watch?v=L7NNtBlD6uc> · **[SEM TRANSCRIÇÃO: descrição]**
Base: descrição do vídeo e resumo da página na NN/g; artigos relacionados da NN/g sobre notificações e confirmações.
- Painel que monitora muito dado deve **levar a atenção ao valor crítico**.
- Alertas sem prioridade, constantes, ensinam a ignorar — inclusive o importante.
- Destaque visual é recurso escasso: se tudo pisca, nada se destaca.
- [INFERÊNCIA a partir dos artigos relacionados] aviso resolvido deve sair sozinho; confirmação frequente vira clique automático.

#### S06 — How to Fit Big Tables on Small Screens
NNgroup · 2021-08-20 · 4:00 · <https://www.youtube.com/watch?v=s7nvF1PuAWY> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Mobile Tables: Comparisons and Other Data Tables" (Amy Schade, NN/g, 2017-09-17).
- Colunas legíveis sem zoom; numérico pode ser estreito, texto precisa de largura.
- Girar o celular é o último recurso.
- **Cabeçalho fixo** quando a tabela passa de uma tela; **primeira coluna fixa** quando há rolagem horizontal.
- Sinalizar a rolagem lateral com uma coluna cortada na borda (pontinhos passam despercebidos).
- Deixar a pessoa filtrar antes ou escolher as colunas; agrupar atributos em acordeões.
- Revisar o conteúdo antes do layout: o que não ajuda no celular provavelmente não ajuda no desktop.

#### S07 — Comparison Tables: 5 Scenarios When Not to Use Them
NNgroup · 2025-04-09 · 3:04 · <https://www.youtube.com/watch?v=POsaV2YzRr8> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Comparison Tables for Products, Services, and Features" (Kate Moran e Taylor Dykes, NN/g, 2024-02-09).
- Tabela de comparação serve a **poucas opções (até ~5) com vários atributos** e decisão com prós e contras.
- Não usar quando os itens não se excluem, são simples ou baratos, ou são únicos demais para comparar.
- Itens nas colunas, atributos nas linhas; cabeçalho de coluna fixo na rolagem.
- Mesmos atributos para todos os itens; nada de valor "criativo".
- Oferecer "mostrar só diferenças"; no celular, comparar 2 por vez ou usar abas.

#### S08 — Designing Complex Applications: A Framework
NNgroup · 2021-06-11 · 3:32 · <https://www.youtube.com/watch?v=8uuIM6JBDXA> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Complex Application Design: A 5-Layer Framework" (Kate Kaplan, NN/g, 2020-08-09).
- Aplicação complexa = especialistas, objetivos amplos, fluxos não lineares.
- A complexidade vem de **5 camadas**: integrativa (sistemas por trás), informação (volume de dados), intenção (tarefas
  variáveis), ambiental (onde e como se usa) e institucional (cultura, hierarquia, hábitos).
- "Contexto" genérico não basta: nomear a camada aponta o problema.
- Observação em campo e teste fora do laboratório são indispensáveis para quem não é do domínio.

#### S09 — Tesler's Law: Shift Complexity to Simplify UX
NNgroup (Lola Famulegun) · 2025-11-24 · 3:19 · <https://www.youtube.com/watch?v=mOaAFBlfTdg> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: descrição e capítulos ("What is Tesler's Law?", "Applying…", "Tips…") + "Signal–to–Noise Ratio" (Xinyi Chen,
NN/g, 2018-09-09), indicado na descrição.
- Lei de Tesler: todo sistema tem uma complexidade que não some — só muda de lugar; a pergunta é quem a carrega
  [LIDO descrição; formulação geral].
- Sinal e ruído dependem da pessoa e da tarefa; tire o que é ruído para todos.
- Não é minimalismo absoluto: marca e negócio também contam.
- Hierarquia visual com moderação; navegação consistente vira ruído "benigno" que a pessoa aprende a ignorar.
- [INFERÊNCIA] Em formulário, a complexidade que o sistema pode absorver (formatar, calcular, preencher) não deve ir
  para quem digita.

### 1.3 Produtividade: atalhos, paleta de comandos e navegação

#### S10 — Usability Heuristic 7: Flexibility and Efficiency of Use
NNgroup · 2019-08-16 · 2:55 · <https://www.youtube.com/watch?v=LoTdRTBB8BQ> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Flexibility and Efficiency of Use (Usability Heuristic #7)" (Page Laubheimer, NN/g, 2020-11-22).
- Mais de um caminho para a mesma tarefa: o novato segue o guiado, o frequente usa o acelerador.
- Acelerador "invisível" para o novato e descobrível para o frequente: **atalho escrito ao lado do comando**.
- Não depender de personalização (quase ninguém personaliza); lembrar a última escolha costuma ajudar mais.
- Duplicar função sem necessidade confunde.
- **Ações em lote** (selecionar vários e aplicar um comando) aceleram o trabalho repetitivo.

#### S11 — Command Palette | UX Patterns #1
Alicja Suska (Outdraw Academy) · 2023-06-14 · 10:29 · <https://www.youtube.com/watch?v=z5tfqJte2oc> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: página "Command Palette" do guia *UX Patterns* da própria autora (outdraw-academy.gitbook.io, com `llms.txt`).
- Paleta = lista de comandos pesquisável em janela; vale para produto com muitas funções e usuário frequente.
- Ainda não é um padrão universal: use com cuidado.
- **Atalho secreto não funciona**: anunciar com botão, campo de busca ou dica.
- Ações e navegação no mesmo campo (VS Code: com ">" são comandos, sem ">" são arquivos).
- Busca rápida e precisa; recentes no topo; atalho escrito ao lado de cada comando.
- **Dar retorno depois de executar** (a autora critica o Figma, que fecha sem mostrar o que mudou).
- Citação: "nobody is going to use it if they can't find it" (guia da autora).

#### S12 — WWDC25: Elevate the design of your iPad app
Apple Developer · 2025-06-09 · 15:20 · <https://www.youtube.com/watch?v=QYUFSEcwx4U> · **[TRANSCRIÇÃO OFICIAL]**
Transcrição: developer.apple.com/videos/play/wwdc2025/208.
- Barra lateral para hierarquia profunda; na dúvida, abas (mais compactas); a pessoa pode alternar entre as duas.
- Mudança de layout ao estreitar a janela é **não destrutiva** e volta ao estado anterior quando possível.
- Uma janela por documento, com nome descritivo (o título do documento).
- Barra de menus: ações ordenadas por frequência (não alfabética), agrupadas, com atalho.
- **Item indisponível fica desabilitado, não some** — o menu continua previsível.
- Conteúdo pode correr por trás da navegação para ganhar área útil (efeito de borda).

#### S20 — Vertical Navigation
NNgroup · 2022-10-10 · 2:23 · <https://www.youtube.com/watch?v=PlSFEn97FgM> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Vertical Navigation" (Page Laubheimer, NN/g, 2021-05-16).
- Barra lateral serve à arquitetura larga ou que cresce (aceita mais de 7–9 itens com planejamento).
- À esquerda, com contraste próprio; **não esconder no desktop** atrás de um ícone.
- **Rótulo de texto sempre** — ícone sozinho custa decifrar.
- Rótulos alinhados à esquerda, começando pela palavra-chave; itens menos usados no fim.
- Não duplicar o mesmo menu em dois lugares.
- Custa largura: pesar em telas médias.

### 1.4 Permissões e notificações

#### S13 — Designing Effective App Permission Requests
NNgroup · 2019-02-15 · 3:09 · <https://www.youtube.com/watch?v=QNAR5EMtZsU> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "3 Design Considerations for Effective Mobile-App Permission Requests" (Maria Rosala, NN/g, 2019-04-28).
- Explicar o motivo aumenta a concessão (estudo citado: +12%, e muito mais com texto melhor).
- Falar do benefício para a pessoa, não do recurso técnico.
- Pedir **no momento da ação** (tocar no microfone), nunca tudo na instalação.
- Negativa: explicar por que a função não está disponível e dar o caminho para mudar de ideia.
- Nada de padrão obscuro ("recomendado" no aceitar, recusa escondida).
- Citação: "don't request access to resources without providing any value to users" (artigo-base).

#### S14 — Transactional Notification 101
NNgroup · 2024-02-07 · 4:27 · <https://www.youtube.com/watch?v=79s5U_habh8> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Transactional Notifications" (Feifei Liu, NN/g, 2022-11-06; estudo de diário em 4 países).
- Transacional = ligado a algo que a pessoa já fez ou à relação com a empresa (≠ marketing).
- Título resume o conteúdo; não repetir o nome do app no começo.
- Conciso, mas **sem omitir o necessário**: só um número de pedido confunde.
- Push/SMS só para urgente; momento certo (aviso de entrega depois da entrega não serve).
- Canal pela função: código e confirmação rápida × lembrete × detalhe.
- Controle por canal e por tipo, para a pessoa não desligar tudo.

### 1.5 IA dentro do produto

#### S15 — People Won't Use That AI Feature: Major Challenges in AI UX (WaysConf 2025)
WaysConf (Kate Moran, NN/g) · 2026-01-13 · 44:55 · <https://www.youtube.com/watch?v=Bx3CaFfmqzA> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Discoverability of AI Features: Learn from Amazon's Mistakes" (Kate Moran e Feifei Liu, NN/g, 2025-03-21),
que a descrição da palestra resume.
- A razão nº 1 de não usarem IA é não ter valor; mas mesmo com valor a adoção é baixa (descrição).
- **Descoberta** (notar sem procurar) ≠ **localização** (achar quando procura); a maioria das funções testadas falhou nas duas.
- Lugar padrão (o chat da Amazon estava onde ninguém procura), **nome claro** (nome próprio não diz nada), ícone de
  brilhos ambíguo.
- Sugestão de IA precisa parecer diferente da sugestão comum; placeholder quase ninguém lê.
- Modelos mentais mudam devagar (busca = produto, não pergunta); não quebrar expectativa (clicar numa sugestão e cair num chat).
- Citação: "Even AI features that offer value won't be used if people don't notice them" (artigo-base).

#### S16 — Don't Start with AI, Start with the Problem
NNgroup (Caleb Sponheim) · 2026-01-12 · 4:08 · <https://www.youtube.com/watch?v=hIqqLppXJPs> · **[SEM TRANSCRIÇÃO: descrição]**
Base: descrição e resumo da página do vídeo; guia de estudo "Designing AI Products and Features" da NN/g.
- Comece pelo problema, não pela solução; com IA isso vale mais ainda.
- Partir da tecnologia dificulta entregar valor real.
- [INFERÊNCIA] Cada função de IA proposta precisa nomear o problema existente que resolve — alinhado ao "IA em segundo
  plano" já adotado num produto real.

#### S17 — Outcome-Oriented Design: The Era of AI Design
NNgroup · 2026-03-23 · 3:32 · <https://www.youtube.com/watch?v=orvtAMGBgPE> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "Generative UI and Outcome-Oriented Design" (Kate Moran e Sarah Gibbons, NN/g, 2024-03-22), indicado na descrição.
- Interface gerada por IA para cada pessoa ≠ IA que ajuda o time a desenhar.
- O desenho passa a mirar o **resultado** da pessoa, não o componente.
- O designer define limites: o que **deve**, **pode** e **nunca** pode aparecer.
- Riscos: alucinação na interface, privacidade (personalizar exige saber muito), custo de processamento.
- Consistência × personalização: interface que muda a cada uso cobra reaprendizado.

### 1.6 Escrita e qualidade

#### S18 — Informative Microcopy: Titles, Headings, Cards, and More (prévia de curso)
NNgroup · 2026-05-13 · 4:23 · <https://www.youtube.com/watch?v=nVKF8eS4EZM> · **[SEM TRANSCRIÇÃO: texto-base]**
Texto-base: "The 3 C's of Informational Microcopy" (Taylor Dykes, NN/g, 2026-03-20) e a página do curso (Kate Moran).
- Ordem de prioridade: **clareza**, depois **concisão**, depois **caráter**.
- Clareza = sinalizar onde a pessoa está, qual o próximo passo, por que importa, com termos que ela conhece.
- Cada palavra precisa justificar a presença; uma a mais vale se aumentar a compreensão.
- Em botão e aviso: primeiro o problema, depois a saída ("Fora de estoque · Avise-me").
- Título de página dentro do limite que a busca mostra.
- Tom escolhido pelo público; caráter nunca à custa de clareza.

#### S19 — Config 2025: Crafting quality that endures
Figma (Karri Saarinen, Linear) · 2025-05-12 · 20:03 · <https://www.youtube.com/watch?v=pCil7YNhNCU> · **[SEM TRANSCRIÇÃO: descrição]**
Base: descrição oficial da sessão (Config 2025) e o *Linear Method* (doc 27 §1.2).
- Qualidade como **base**, não acabamento no fim; ofício antes de processo (descrição).
- Ferramentas moldam quem as usa; manter qualidade ao crescer é o desafio central.
- [LIDO Linear Method] corrigir junto com construir (bugs no mesmo ciclo), changelog público, nomes convencionais.
- O conteúdo falado da palestra não foi visto [NÃO CONFIRMADO].

---

## 2. Síntese por tema

### 2.1 Primeiro uso
- **Menos onboarding, mais interface que se explica** (S01, S02): sem tour; ajuda "puxada" no lugar; novidades sempre
  acessíveis. Isso confirma o doc 27 (d)1: "primeiros passos" calculados no servidor ajudam porque mostram o caminho
  **sem interromper**.
- **O vazio é o melhor lugar para ensinar** (S03): status verdadeiro, o que vai aparecer, uma ação, documentação.

### 2.2 Painéis e alertas
- **Gráfico de relance usa comprimento e posição** (S04): barras e linhas; nada de pizza, rosca, medidor ou 3D.
- **Alerta é escasso** (S05): prioridade explícita; o crítico se destaca porque o resto não pisca.
- **Operacional × analítico** (S04): a mesma tela não serve às duas coisas.

### 2.3 Tabelas e comparação
- **Celular**: cabeçalho fixo, primeira coluna fixa, sinal de rolagem, escolher colunas (S06).
- **Comparação só quando há decisão real entre poucas opções** (S07); no celular, 2 por vez.

### 2.4 Complexidade e produtividade
- **Nomeie a camada da complexidade** antes de redesenhar (S08); **o sistema carrega o que puder** (S09).
- **Acelerador visível e discreto** (S10, S11, S12): atalho escrito ao lado; paleta anunciada; retorno depois de executar;
  ações em lote para o trabalho repetitivo.
- **Navegação**: barra lateral com texto, não escondida, itens raros no fim (S20); item indisponível desabilitado, não
  some (S12).

### 2.5 Permissões e notificações
- **Pedir no momento da ação, dizendo o benefício**, e respeitar o "não" com caminho de volta (S13).
- **Notificação transacional** com título que resume, conteúdo suficiente, canal pela urgência e controle por tipo (S14).

### 2.6 IA no produto
- **Problema antes da tecnologia** (S16); **descoberta** com lugar padrão, nome claro, ícone com texto (S15);
  **limites do que a IA pode mostrar** (S17).

### 2.7 Escrita e qualidade
- **Clareza > concisão > caráter** (S18); **qualidade como base**, corrigindo junto com construindo (S19).

---

## 3. Checklist (complementa os docs 18 §3, 21 §4, 24 §3 e 26 §3)

**Primeiro uso**
- [ ] Nenhum tour obrigatório; ajuda contextual que se abre quando necessária (`<details>` "Como funciona?").
- [ ] Novidades acessíveis a qualquer momento, não só num aviso que some.
- [ ] Vazio com status verdadeiro (nunca "sem registros" durante o carregamento), o que vai aparecer, uma ação, link de ajuda.

**Painéis e alertas**
- [ ] Gráfico de painel em barras/linhas; sem pizza, rosca, medidor ou 3D; cor só como reforço.
- [ ] Classificação dos avisos (crítico / pede ação / informativo); um destaque crítico por tela.
- [ ] Aviso resolvido sai sozinho.

**Tabelas**
- [ ] A 375 px: cabeçalho fixo, primeira coluna fixa, coluna cortada na borda como sinal de rolagem.
- [ ] Comparação só com ≤ 5 opções e decisão real; no celular, 2 por vez.

**Produtividade**
- [ ] Ações em lote onde o trabalho é repetitivo (seleção + um botão).
- [ ] Atalho (se houver) escrito ao lado da ação; nada de atalho secreto.
- [ ] Depois de uma ação, retorno do que mudou.
- [ ] Barra lateral com rótulo de texto; item raro no fim; item indisponível desabilitado com motivo, não escondido
      (salvo área que o perfil nunca terá).

**Permissões, notificações e IA**
- [ ] Pedido de permissão do navegador (câmera, notificação) só no clique, com o benefício dito antes.
- [ ] E-mail/aviso transacional: título que resume, conteúdo suficiente para agir, link para o detalhe.
- [ ] Função de IA: problema nomeado, lugar padrão, nome descritivo, ícone com texto, sugestão visualmente distinta.

**Escrita**
- [ ] Revisão de texto pela ordem clareza → concisão → caráter.

---

## 4. Lições gerais para painéis, avisos e filas de trabalho (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico e abria com o
> inventário do que o produto já tinha. O MANIFESTO §3 proíbe estudo "para um cliente". Ficam as recomendações, com os
> vídeos-fonte (S01–S20), escritas para qualquer produto com avisos, filas de análise e tabelas largas. Antes/depois no
> MD de execução da frente F.

### (a) Ferramentas e rotinas
1. **Inventário de avisos do produto** (S05, S14): um MD de QA com todo aviso, selo, faixa e pendência que o produto
   mostra, em três classes — **crítico** (impede receber ou operar), **pede ação**, **informativo** — e a regra de quando
   cada um some. Critério de aceite em PR que crie aviso novo: classe declarada e condição de saída.
2. **Mapa das 5 camadas da gestão** (S08): antes de redesenhar a administração, uma página por camada — integrativa
   (CRM e APIs conectadas), informação (volume por tela), intenção (tarefas não lineares da análise de cadastro),
   ambiental (onde a equipe usa: escritório × celular), institucional (quem aprova o quê). Com **observação de 2
   analistas usando a gestão** antes de mudar.
3. **Ciclo com correção** (S19, Linear Method): em cada ciclo de trabalho, reservar parte do tempo para os defeitos
   achados nos ciclos anteriores (manter um backlog de melhorias e puxar dele a cada ciclo, não só no polimento final).

### (b) Componentes e padrões
1. **Ações em lote na gestão sem JS** (S10): nas filas de análise (cadastros, documentos, recebimentos), uma coluna de
   `<input type="checkbox" name="ids" value="…">` dentro do `<form method="post">` e **um** botão por ação em lote
   ("Aprovar 3 selecionados" — o número vem do servidor depois do envio; sem JS, o rótulo diz "Aprovar selecionados").
   Confirmação em duas etapas para o que for irreversível. Complementa as ações por linha.
2. **Tabela larga no celular, só CSS** (S06): primeira coluna `position: sticky; left: 0` com fundo, cabeçalho
   `position: sticky; top: 0` dentro do contêiner de rolagem, e a última coluna visível cortada na borda (sem
   `mask`/sombra animada). Vale para tabelas com 5+ colunas.
3. **"Voltar para a lista" com os filtros** (S10 "lembrar a última escolha"): o link de volta das telas de detalhe leva a
   query de origem (`?situacao=…&pagina=…`), sem gravar preferência. É a forma sem armazenamento de "lembrar".
4. **Retorno depois da ação** (S11): todo POST que muda algo volta com uma mensagem *flash* dizendo **o que mudou e onde
   ver** ("Indicação enviada. Ela aparece em Minhas indicações como 'Em análise'"). `role="status"` na região de aviso;
   a regra é o conteúdo.

### (c) Regras para um sistema de design
1. **Sem tour, sem modal de boas-vindas** (S01, S02): ajuda fica no lugar (`<details>` "Como funciona?" perto do campo ou
   da seção) e na página de novidades. Instrução que precise ser lida antes de usar é sinal de tela a simplificar.
2. **Vazio nunca durante o carregamento** (S03): a resposta da API distingue "sem dados" de "falhou" e "ainda
   processando" (ex.: importação em lote); o estado vazio só aparece com "sem dados" confirmado.
3. **Gráficos do painel** (S04): barras e linhas; nada de pizza, rosca, medidor circular, área ou 3D; cor como reforço de
   categoria, nunca como escala única. Complementa o Chartability (doc 24 (a)3) com o **tipo** de gráfico.
4. **Um destaque crítico por tela** (S05): só a classe "crítico" do inventário (a)1 usa a cor de erro/alerta forte; as
   demais usam o estilo neutro do sistema.
5. **Item indisponível no menu** (S12, S20): seção que o perfil **nunca** terá não aparece (matriz de capacidades por
   perfil); ação **temporariamente** indisponível aparece desabilitada com o motivo ("Disponível depois da validação dos
   dados de recebimento"). Barra lateral sempre com rótulo de texto; item raro no fim.
6. **Pedido de permissão do navegador** (S13): se um dia houver câmera (foto de documento) ou notificação do navegador,
   pedir só no clique da própria função, com uma frase de benefício antes; recusa explicada com o caminho para mudar.
7. **Notificação com o suficiente para agir** (S14): todo aviso (e-mail ou na tela) traz o que aconteceu, o valor ou item
   afetado e o link para a tela; nunca só um código. Complementa o doc 24 (b)1 (assunto pela ação) e o doc 26 (b)8
   (código + link).
8. **IA: descoberta honesta** (S15, S17): nome descritivo da função ("Resumo da indicação", não um nome próprio), ícone
   **com** texto (nada de brilhos sozinhos), sugestão de IA com estilo próprio; para qualquer conteúdo gerado, uma lista
   do que **deve**, **pode** e **nunca** aparecer (ex.: nunca CPF completo, nunca valor de comissão não confirmado).
9. **Ordem de revisão de texto** (S18): clareza → concisão → caráter; título de página (`<title>`) com o nome da tela
   primeiro e ≤ 60 caracteres ("Comissões · Nome do produto").

### As 5 recomendações mais fortes
1. **(b)1 Ações em lote sem JS** nas filas da gestão: maior ganho de tempo para quem analisa, só HTML.
2. **(a)1 + (c)4 Inventário de avisos com classe e um destaque crítico por tela.**
3. **(b)2 Tabela larga no celular com coluna e cabeçalho fixos**, só CSS.
4. **(c)5 Indisponível = desabilitado com motivo** (salvo o que o perfil nunca terá).
5. **(c)2 + (b)4 Vazio só quando é vazio e retorno que diz o que mudou.**

**Ordem sugerida:**
1. (c)1, (c)7, (c)9 e (b)4 — texto.
2. (b)2 e (c)3 — CSS e regra de gráfico.
3. (a)1 e (c)4 — inventário de avisos, numa sessão.
4. (b)1 e (b)3 — junto das ações por linha.
5. (a)2 antes de qualquer redesenho da gestão; (c)6 e (c)8 quando houver câmera, notificação do navegador ou IA.

Conceitos que generalizam estas lições: [29 — estados e retorno](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md), [23 — dados densos](../../03_conhecimento/design/conceitos/23-dados-densos.md), [27 — ações e affordance](../../03_conhecimento/design/conceitos/27-acoes-e-affordance.md), [31 — primeiro uso](../../03_conhecimento/design/conceitos/31-primeiro-uso.md), [64 — decisão registrada e medição](../../03_conhecimento/design/conceitos/64-decisao-registrada-e-medicao.md).

---
## 5. Limites
- **Transcrições do YouTube:** bloqueadas (`IpBlocked`). Só a Apple tem transcrição oficial (S12). 15 vídeos foram
  estudados pelo texto-base do mesmo autor ou instituição; 4 (S05, S16, S19 e, em parte, S09) pela descrição oficial e o
  resumo da página. O que só foi dito no vídeo não foi visto [NÃO CONFIRMADO].
- **Páginas de vídeo da NN/g** não trazem transcrição (conferido em 2 páginas) — não servem de transcrição oficial.
- **Datas:** 11 vídeos são de 2019–2023; ficaram por serem a referência da NN/g para o tema. Os textos-base de S02 (2023)
  e S18 (2026) são mais novos que os vídeos.
- **Troca:** "Analyzing Good Designs: Figma's Shortcut" (2026) saiu — trata do design visual de uma página, não de atalhos;
  entrou a heurística 7 (S10).
- **Temas cobertos de leve:** permissões e convites (só permissão de app — convites de equipe sem vídeo com texto-base);
  densidade (o doc 24 Y17 já cobriu; aqui S09 de lado).
- **Produto real:** nada foi alterado nem testado; leitura do código (identidade omitida).

## 6. Fontes (acessadas em 2026-10-23)
- **Vídeos:** os 20 da §0, com canal, data, duração, descrição e capítulos via `yt-dlp` 2026.10.21 (venv no scratchpad).
- **Transcrição oficial:** developer.apple.com/videos/play/wwdc2025/208.
- **Textos-base (nngroup.com/articles):** `mobile-app-onboarding`, `onboarding-tutorials`, `empty-state-interface-design`,
  `dashboards-preattentive`, `mobile-tables`, `comparison-tables`, `complex-application-design-framework`,
  `signal-noise-ratio`, `flexibility-efficiency-heuristic`, `permission-requests`, `transactional-notifications`,
  `discoverability-ai-amazon`, `generative-ui`, `3-cs-microcopy`, `vertical-nav`, `ui-copy` (nomes de comandos e atalhos,
  apoio a S10–S11); páginas de vídeo `nngroup.com/videos/{onboarding-skip-it-when-possible,alert-fatigue-user-interfaces,
  teslers-law,dont-start-with-ai}`; página do curso "Informative Microcopy".
- **Outros:** outdraw-academy.gitbook.io/ux-patterns/command-palette.md (e `llms.txt`); descrição oficial da sessão do
  Config 2025; linear.app/method.
- **Produto real, só leitura:** sistema de design do produto e a página do painel com a lista de pendências (caminhos omitidos, MANIFESTO §3).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../../03_conhecimento/design/conceitos/11-gestalt.md) — Design gráfico
- [Processo de design e brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Dados densos: tabelas, gráficos e painéis](../../03_conhecimento/design/conceitos/23-dados-densos.md) — Layout e composição de página
- [Carga cognitiva e decisão](../../03_conhecimento/design/conceitos/24-carga-cognitiva-e-decisao.md) — UX design
- [Arquitetura de informação e navegação](../../03_conhecimento/design/conceitos/25-arquitetura-de-informacao-e-navegacao.md) — UX design
- [Estados e retorno (vazio, carregando, sucesso, parcial)](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md) — UX design
- [Primeiro uso (onboarding sem tour, ajuda puxada)](../../03_conhecimento/design/conceitos/31-primeiro-uso.md) — UX design
- [Pesquisa e teste com usuários](../../03_conhecimento/design/conceitos/63-pesquisa-e-teste-com-usuarios.md) — Processo (transversal)
<!-- indice:fim -->
