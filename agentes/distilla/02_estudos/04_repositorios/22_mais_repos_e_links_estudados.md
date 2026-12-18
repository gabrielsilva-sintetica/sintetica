# 22 — Mais repositórios e links: ferramentas de agente, e-mail, PDF, upload, datas, texto rico e referências de acessibilidade

> Estudo de 2026-10-23, terceira rodada (depois dos docs 17 e 20). Nada aqui repete os docs 15 §1.8 e 16–21; ficaram de fora o que a base já tem: Lighthouse CI (doc 14 §8, doc 11), pa11y (doc 14 §9.3), Every Layout (doc 10 §4) e os MCPs já testados no doc 19 (next-devtools, Playwright, context7, shadcn).
>
> O foco é o que falta a uma equipe que mantém back-office em Next 16 + React 19.3 + Tailwind 4, sem JS obrigatório e com CSP estrita. O estudo tem três partes:
> - **10 repositórios**, clonados raso (sparse) em `05_terceiros/repos_ref/` e medidos com o script de grep do doc 17;
> - **10 links** de referência;
> - uma **varredura de MCPs**, cada um com aperto de mão por `04_recursos/ferramentas/mcp-aperto-de-mao.mjs` numa versão com ≥ 2 semanas de publicação (régua do doc 19 §1).
>
> A seção 6, **"Lições gerais para back-office…"**, termina em três listas: (a) MCPs/CLIs, (b) componentes e pacotes, (c) regras para o sistema de design.
>
> Marcas: **[LIDO]** = lido no código ou na doc oficial (com arquivo); **[MEDIDO]** = rodado/contado por mim nesta data; **[ESTIMADO]** = ordem de grandeza; **[NÃO CONFIRMADO]** = não verifiquei; **[INFERÊNCIA]** = conclusão minha.

| Clone | Commit | Data do commit | Licença | Versão |
|---|---|---|---|---|
| `05_terceiros/repos_ref/chrome-devtools-mcp` (sparse: `src`, `docs`, `skills`) | `ada7963` | 2026-10-23 | Apache-2.0 | repo 1.12.0; testado 1.10.1 |
| `05_terceiros/repos_ref/storybook` (sparse: addons `a11y` e `mcp`, `lib/mcp`, `frameworks/nextjs-vite`) | `d394f94` | 2026-10-23 | MIT | main 11.0.0-alpha.8; npm estável 10.6.3 |
| `05_terceiros/repos_ref/style-dictionary` (sparse: `lib`, `docs`) | `745264a` | 2026-10-16 | Apache-2.0 | 5.7.0 |
| `05_terceiros/repos_ref/mjml` (sparse: `packages`) | `40ddfbb` | 2026-10-23 | MIT | 5.4.1 |
| `05_terceiros/repos_ref/react-email` (sparse: render, ui, editor, react-email, skills) | `e0561e1` | 2026-10-16 | MIT | 6.11.3 |
| `05_terceiros/repos_ref/uppy` (sparse: core, dashboard, tus, xhr-upload, react, form, drag-drop, locales) | `234a7a7` | 2026-10-23 | MIT | core 6.3.0 |
| `05_terceiros/repos_ref/typst` (sparse: `typst`, `typst-pdf`, `typst-html`, `typst-cli`) | `64c5e8c` | 2026-10-22 | Apache-2.0 | 0.15.1 |
| `05_terceiros/repos_ref/react-day-picker` (sparse: pacote principal) | `a3a3cd2` | 2026-10-21 | MIT | 10.0.2 |
| `05_terceiros/repos_ref/dompurify` (sparse: `src`) | `f75a84f` | 2026-10-23 | Apache-2.0 ou MPL-2.0 | npm 3.4.17 |
| `05_terceiros/repos_ref/tiptap` (sparse: core, react, starter-kit, html, static-renderer, markdown) | `b1f54b4` | 2026-10-23 | MIT | 3.30.3 (npm 3.32.0) |

## 0. Resumo

### 0.1 Repositórios (10)
| # | Item | Para quê | Canal | Next 16 · React 19.3 | Sem JS / CSP [MEDIDO] | Para um produto com área logada |
|---|---|---|---|---|---|---|
| 2.1 | chrome-devtools-mcp | o agente usa o DevTools: traces de desempenho, console, rede, heap, Lighthouse | MCP stdio | qualquer app | ferramenta de dev | **instalar** (com flags de privacidade) |
| 2.2 | Storybook (+ a11y, + MCP) | catálogo de componentes, testes e docs para agentes | npm; MCP HTTP em `/mcp` | `@storybook/nextjs-vite` aceita Next 15/16 | ferramenta de dev | não (a vitrine cumpre o papel) |
| 2.3 | Style Dictionary | tokens em JSON (DTCG) → CSS, JS, JSON etc. | npm/CLI | Node ≥ 22 | gera arquivos | quando houver 2º consumidor de tokens |
| 2.4 | MJML (+ `mrml` em Rust) | e-mail responsivo e compatível | npm/CLI; crate `mrml` | — | e-mail não tem CSP de página | **e-mail HTML na API Rust** |
| 2.5 | react-email | e-mail em componentes React | npm | React 18/19 | renderiza no Node | não (a API é Rust) |
| 2.6 | Uppy (+ tus) | upload retomável com interface | npm | React via `@uppy/react` | melhora um `<form>` existente; Dashboard mexe em `style` | só para arquivo grande |
| 2.7 | Typst | PDF a partir de texto marcado, em Rust | crate/CLI | — | gera arquivo | comprovante em PDF, quando o HTML imprimível não bastar |
| 2.8 | react-day-picker 10 | calendário e intervalo de datas | npm | peer React ≥ 16.8; sem `'use client'` | precisa de JS; `style` só com a prop `styles` | não (date nativo); só em tela com JS |
| 2.9 | DOMPurify (+ `ammonia` em Rust) | sanitizar HTML | npm; crate `ammonia` | — | no servidor exige jsdom | sanitizar **na API** com `ammonia` |
| 2.10 | Tiptap 3 | editor de texto rico (ProseMirror) | npm | React 17–19 | precisa de JS; render estático sem editor | só se o admin precisar de texto rico |

### 0.2 Links (10)
| # | Link | O que é | Atualização | `llms.txt` | Leva para um produto com área logada |
|---|---|---|---|---|---|
| 1.1 | Inclusive Components | padrões acessíveis explicados (Heydon Pickering) | 2017–2018 (+ livro) | 404 | notificação: status × alerta; toggletip |
| 1.2 | The A11Y Project | checklist WCAG AA prática | © 2013–2024; Apache-2.0 | 404 | resumo de erros, texto alinhado à esquerda |
| 1.3 | Adrian Roselli | testes reais de tabelas e formulários | artigo de 2019, atualizado em 2026-05-21 | 404 | **evitar a validação nativa do navegador** |
| 1.4 | Sara Soueidan | foco, SVG e ícones acessíveis | 2021, atualizado em 2023-08-27 | 404 | foco por `outline` (sobrevive ao modo de alto contraste) |
| 1.5 | MDN Curriculum | currículo de front-end | 2025-10; grátis | 404 | trilha de formação da equipe |
| 1.6 | Smart Interface Design Patterns | padrões complexos (Vitaly Friedman) | curso pago + artigos | 3,1 KB | tabelas, filtros, estados "oculto × desabilitado × só leitura" |
| 1.7 | UI-Patterns | 196 padrões desde 2007 | conteúdo CC BY-NC-SA | 112 KB + `llms-full` | vocabulário de padrões |
| 1.8 | Deque University | cursos pagos + referências | assinatura | 404 | guias de leitor de tela; biblioteca ARIA |
| 1.9 | Open UI | pesquisa e especificação de controles HTML | select personalizável: 2026-01-22 | 404 | `appearance: base-select` só no Chromium |
| 1.10 | WebAIM Million | levantamento anual de falhas | 2026 | 404 | as 6 falhas mais comuns como checklist |

O link **web.dev/patterns** foi sugerido, mas responde **404** em 2026-10-23 (`/patterns`, `/patterns/` e `/patterns/components`) [MEDIDO]. A seção foi retirada e o WebAIM entrou no lugar.

### 0.3 Varredura de MCPs — aperto de mão [MEDIDO]
| Servidor (versão fixada, data) | Licença | Resposta | Ferramentas |
|---|---|---|---|
| `chrome-devtools-mcp@1.10.1` (2026-09-23) `--headless --isolated` | Apache-2.0 | `chrome_devtools 1.10.1` | **30**: `navigate_page`, `new_page`, `list_pages`, `select_page`, `close_page`, `click`, `fill`, `fill_form`, `hover`, `drag`, `press_key`, `type_text`, `upload_file`, `handle_dialog`, `wait_for`, `emulate`, `resize_page`, `take_snapshot`, `take_screenshot`, `evaluate_script`, `get_css_styles`, `list_console_messages`, `get_console_message`, `list_network_requests`, `get_network_request`, `performance_start_trace`, `performance_stop_trace`, `performance_analyze_insight`, `lighthouse_audit`, `take_heapsnapshot` |
| idem + `--no-usage-statistics --performance-crux=false` e env `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1` | — | igual | as mesmas 30 (as flags de privacidade não tiram ferramentas) |
| idem + `--slim` | — | igual | 3: `evaluate`, `navigate`, `screenshot` |
| `a11y-mcp@1.1.0` (2026-09-13) | MPL-2.0 | `a11y-accessibility 1.1.0` | 2: `audit_webpage`, `get_summary` (axe; repositório com 53 estrelas) |
| `lighthouse-mcp@0.1.17` (2026-09-13) | MIT | `lighthouse-mcp 0.1.17` | 2: `run_audit`, `get_performance_score` |
| `figma-developer-mcp@0.13.2` (2026-06-18) `--stdio`, com chave fictícia só para subir | MIT | `Figma MCP Server 0.13.2` | 2: `get_figma_data`, `download_figma_images` (precisa de token pessoal do Figma para funcionar de verdade) |
| Storybook MCP (`@storybook/addon-mcp` 10.6.1, 2026-09-29) | MIT | **sem aperto por stdio**: é HTTP, servido pelo próprio Storybook em `/mcp` [LIDO README] | pelo código: instruções para escrever story, prévia de stories, listar/ler documentação de componentes, rodar testes (com `addon-vitest`) [LIDO `addons/mcp/src/tools`, `lib/mcp/src/tools`] |
| MCP oficial do Figma | proprietário | **sem aperto**: servidor local do app Figma ou remoto, com login [NÃO CONFIRMADO nesta data] | — |

---

## 1. Links

### 1.1 Inclusive Components (inclusive-components.design)
- **O que é:** 11 artigos de Heydon Pickering, de 2017–2018: botões de alternância, menus e botões de menu, tooltips e toggletips, abas, seções recolhíveis, carrossel, tabelas de dados, notificações, cartões, seletor de tema e lista de tarefas. Há livro com versão "atualizada" [LIDO na página inicial].
- **Por que ainda vale:** o raciocínio por trás de cada padrão (o que o leitor de tela anuncia, quando usar região viva, quando um `<details>` basta) não envelheceu. As APIs citadas, sim: `popover` e `<dialog>` são de depois [INFERÊNCIA].
- **Quando aplicar:** o artigo de notificações separa aviso educado (`role="status"`) de alerta que interrompe (`role="alert"`); ver a regra (c)4.

### 1.2 The A11Y Project (a11yproject.com/checklist)
- **O que é:** checklist que aponta para critérios WCAG, mirando o nível AA, em 16 seções (Conteúdo, Código global, Teclado, Imagens, Títulos, Listas, Controles, Tabelas, Formulários, Mídia, Vídeo, Áudio, Aparência, Animação, Contraste, Celular e toque). Rodapé com © 2013–2024 e licença Apache-2.0 [LIDO].
- **Itens de formulário:**
  - todo campo com `label`;
  - `fieldset`/`legend` para grupos;
  - `autocomplete`;
  - **erros numa lista acima do formulário depois do envio, com links para cada campo** (o erro por campo do servidor, doc 20 §6 R1);
  - mensagem ligada ao campo;
  - estado que não depende só de cor.
- **Itens de conteúdo:** linguagem simples; texto de botão e link único e descritivo; **texto alinhado à esquerda** — nada de parágrafo centralizado ou justificado.
- **Use:** como roteiro de revisão manual que complementa o axe.

### 1.3 Adrian Roselli (adrianroselli.com)
- **O que é:** blog de testes práticos com leitores de tela e navegadores, conhecido pelas séries sobre tabelas e formulários [LIDO].
- **"Avoid Default Field Validation"** (2019-02-20, atualizado em 2026-05-21) [LIDO]:
  - a validação nativa (`required`, `pattern`) é anunciada como "inválida" ao focar, mas não diz o formato esperado nem quando o campo fica válido;
  - **`required` sozinho não basta**: diga "obrigatório" no texto do rótulo (WCAG 3.3.1/3.3.2);
  - explique o formato no rótulo ou na instrução;
  - o contorno vermelho padrão sozinho não conta como mensagem;
  - nas atualizações de 2022, os balões nativos não acompanhavam o zoom (bugs abertos em Chromium, Firefox e WebKit); o sumiço por tempo no Chromium foi corrigido em 2024.
- **Use:** como fonte para decidir **até onde confiar no navegador**. **Não use:** como dogma — a validação nativa continua sendo a única ajuda por campo enquanto não houver erro vindo do servidor (doc 20 §4).

### 1.4 Sara Soueidan (sarasoueidan.com)
- **"A guide to designing accessible, WCAG-conformant focus indicators"** (2021, atualizado em 2023-08-27) [LIDO]:
  - critérios: 2.4.7 (foco visível), 1.4.11 (3:1 contra as cores vizinhas), 2.4.11/2.4.12 (foco não encoberto) e 2.4.13 (aparência: área ≥ um perímetro de 2 px e 3:1 entre focado e não focado);
  - tracejado ou pontilhado precisa de mais espessura, e contorno interno também;
  - **`outline` sobrevive ao modo de cores forçadas (alto contraste do Windows); `box-shadow` e borda, não**;
  - indicador "universal": `outline` escuro + `box-shadow` claro;
  - `:focus-visible` para não mostrar o anel no clique.
- **Use:** para conferir o foco da marca (laranja + halo creme). **Não use:** um `box-shadow` como único indicador.

### 1.5 MDN Curriculum (developer.mozilla.org/en-US/curriculum)
- **O que é:** currículo grátis, para iniciantes e no próprio ritmo, em 3 partes e 20 módulos: Getting started (2); Core (9: padrões web, HTML semântico, CSS, layout, JS, **acessibilidade**, design para devs, controle de versão); Extensions (9: animação, Web APIs, desempenho, segurança, testes, frameworks, ferramentas). Atualizado em 2025-10 [LIDO].
- **Use:** como trilha de formação para quem entra na equipe. **Não use:** como referência de formulário (não há módulo próprio) [LIDO: ausência].

### 1.6 Smart Interface Design Patterns (Vitaly Friedman)
- **O que é:** curso pago com 100+ padrões e 40 módulos; `llms.txt` lista as áreas: navegação complexa, **tabelas e grades de dados**, gestão de colunas, **filtros, ordenação, construtores de consulta**, painéis, estados "**oculto × desabilitado × só leitura**", "cancelar × desfazer", botões de voltar e "X" [LIDO `llms.txt`]. Preço [NÃO CONFIRMADO].
- **Use:** como checklist de casos de borda de back-office. **Não use:** sem testar com quem usa (o próprio autor insiste nisso nos vídeos do doc 18).

### 1.7 UI-Patterns (ui-patterns.com)
- **O que é:** 196 padrões de interface e de design persuasivo, mantidos desde 2007 por Anders Toxboe. Cada um traz problema, uso, solução, justificativa e fontes; `llms.txt` (112 KB) + `llms-full.txt`. Conteúdo sob **CC BY-NC-SA 2.5 DK** [LIDO].
- **Use:** como vocabulário comum para nomear padrões em discussões. **Não use:** os padrões "persuasivos" (escassez, prova social) numa área logada de parceiros [INFERÊNCIA].

### 1.8 Deque University (dequeuniversity.com)
- **O que é:** cursos pagos por assinatura (web, documentos, mobile e preparação para as certificações IAAP CPACC e WAS); recursos de referência (checklist, **guias de atalhos de leitor de tela**, biblioteca de padrões ARIA, explicação das regras do axe); bolsa de um ano para pessoas com deficiência [LIDO]. Preços não publicados [LIDO: ausência].
- **Use:** os guias de leitor de tela no roteiro de teste com NVDA, num roteiro de teste de acessibilidade por tarefa.

### 1.9 Open UI (open-ui.org)
- **O que é:** grupo do W3C que pesquisa e propõe controles HTML personalizáveis; de lá saíram `popover` e *invoker commands* (doc 20 §0.3) [LIDO].
- **Select personalizável** (explicação atualizada em 2026-01-22) [LIDO]:
  - `appearance: base-select` no `<select>` e em `::picker(select)`;
  - `<button>` opcional com `<selectedcontent>` (cópia da opção escolhida);
  - `option::checkmark`, `select:open`;
  - o botão substituto sai da árvore de acessibilidade;
  - teclado ainda definido pelo Chromium;
  - **lançado só no Chromium**; nos outros navegadores fica o `<select>` normal.
- **Use:** como melhoria **visual** dentro de `@supports`, que cai no `<select>` nativo. **Não use:** para o B19 (lista longa com busca): o select personalizável não filtra.

### 1.10 WebAIM Million 2026 (webaim.org/projects/million)
- **Números de 2026** [LIDO]: 95,9% das páginas iniciais com falha WCAG detectável, 56,1 erros por página. As 6 mais comuns:
  - contraste baixo de texto: 83,9%;
  - imagem sem texto alternativo: 53,1%;
  - campo sem rótulo: 51%;
  - link vazio: 46,3%;
  - botão vazio: 30,6%;
  - idioma do documento ausente: 13,5%.
- **Use:** como as seis primeiras linhas de qualquer revisão. Botão e link "vazios" costumam ser **ícone sem nome acessível** [INFERÊNCIA].

---

## 2. Repositórios

### 2.1 chrome-devtools-mcp (`ChromeDevTools/chrome-devtools-mcp`)
- **O que é:** MCP oficial da equipe do Chrome DevTools. Dá ao agente um Chrome de verdade, com **trace de desempenho e análise de *insights*** (LCP, INP), console, rede, CSS calculado, heap e **auditoria Lighthouse embutida**. Apache-2.0; Node `^20.19 || ^22.12 || >=23` [LIDO `package.json`, `docs/tool-reference.md`].
- **Aperto de mão:** 30 ferramentas na 1.10.1; modo `--slim` com 3 (§0.3) [MEDIDO].
- **Privacidade** [LIDO `README.md`, `docs/configuration.md`]:
  - **coleta estatísticas de uso por padrão**: desligue com `--no-usage-statistics`, ou com as variáveis `CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS`/`CI`;
  - **manda as URLs dos traces para a API do CrUX** (dados de campo): desligue com `--performance-crux=false`;
  - checa atualização: desligue com `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS`;
  - `--isolated` usa um perfil temporário que é apagado no fim;
  - `--javascript-evaluation=false` desliga as ferramentas que rodam JS arbitrário.
- **Skills no repositório:** `a11y-debugging`, `debug-optimize-lcp`, `memory-leak-debugging`, `cookie-debugging`, `troubleshooting` e duas de uso. A `debug-optimize-lcp` não tem nenhuma referência de rede; a `a11y-debugging` só sugere ler a doc do web.dev em `.md.txt` [MEDIDO por grep].
- **Use:** quando o problema é desempenho (trace) ou erro que só aparece no console ou na rede de um navegador real. Complementa o Playwright MCP do doc 19, que é melhor para fluxo, tamanho de tela e WebKit. **Não use:** apontado para produção com dados reais, nem com as flags padrão de telemetria.

### 2.2 Storybook (`storybookjs/storybook`): addon a11y e MCP
- **O que é:** catálogo isolado de componentes. A main já é 11.0.0-alpha.8 e o npm estável é 10.6.3 [MEDIDO]. `@storybook/nextjs-vite` aceita Next 15/16, React 18/19 e Vite 6–8 [LIDO `package.json`]. O addon a11y usa `axe-core` ^4.2 [LIDO].
- **MCP:** o repositório separado `storybookjs/mcp` foi **arquivado** e o MCP passou para o monorepo [MEDIDO API do GitHub]. É um **addon que serve MCP por HTTP em `/mcp`** dentro do servidor do Storybook, com ferramentas para escrever stories, ver prévias, ler a documentação dos componentes e rodar testes (exige `addon-vitest`). Coleta telemetria como o resto do Storybook [LIDO `addons/mcp/README.md`, `src/telemetry.ts`].
- **Use:** num design system **sem** vitrine própria e com várias equipes consumindo. **Não use** quando o produto já tem vitrine própria: ela já mostra componentes, estados e contraste medido, e o axe roda nas telas reais. Seria uma segunda vitrine para manter [INFERÊNCIA].

### 2.3 Style Dictionary (`style-dictionary/style-dictionary`)
- **O que é:** transforma tokens em JSON (inclusive no formato **DTCG**, detectado sozinho) em vários formatos: `css/variables`, `scss/*`, `javascript/esm`, `typescript/module-declarations`, `json/flat`/`json/nested`, Android, iOS, Compose. Versão 5.7.0, Apache-2.0, **Node ≥ 22** [MEDIDO `lib/enums/formats.js`, `package.json`].
- **Sem formato pronto para Tailwind 4**, mas não faz falta: o `@theme inline` só lê variáveis CSS [INFERÊNCIA].
- **Use:** quando os mesmos tokens precisarem sair para **mais de um destino** — CSS do site, cores do e-mail e do PDF gerados na API Rust (via `json/flat`), Figma. **Não use:** só para gerar o `tokens.css` que hoje é escrito à mão e conferido na vitrine.

### 2.4 MJML (`mjmlio/mjml`) e `mrml` (MJML em Rust)
- **O que é:** linguagem de marcação de e-mail (`<mj-section>`, `<mj-column>`, `<mj-button>`…) que compila para o HTML de tabelas que os clientes de e-mail aceitam; 32 pacotes; `mjml` 5.4.1; MIT [MEDIDO].
- **Acessibilidade** [MEDIDO/LIDO]: 12 arquivos marcam as tabelas de layout com `role="presentation"`. **O `lang` padrão é `und`** (`mjml-core/src/index.js:632`): é preciso `<mjml lang="pt-BR">`. `mj-head-title` e `mj-head-preview` dão título e pré-visualização.
- **`mrml`:** porte do MJML para **Rust**, crate 6.0.1 (2026-04-25), MIT, ~2 milhões de downloads [MEDIDO crates.io]. Dá para renderizar o e-mail dentro da API Rust, sem Node.
- **Use:** para e-mail HTML transacional (convite, redefinição de senha, aviso de comissão) que funcione no Outlook e no Gmail. **Não use:** para mandar só HTML, sem a parte em texto puro.

### 2.5 react-email (`resend/react-email`)
- **O que é:** componentes React para e-mail + `@react-email/render` (2.1.1), CLI `email` com prévia (6.11.3) e um **editor visual de templates sobre o Tiptap** (`@react-email/editor` 1.7.14); MIT; peer React 18/19 [MEDIDO].
- **Use:** quando quem envia o e-mail roda Node (Server Action, rota do Next, worker JS). **Não use** quando a fila de e-mail vive numa API não-Node (ex.: Rust, com `lettre`) [LIDO num produto real, só leitura], e renderizar em Node obrigaria uma segunda pilha.

### 2.6 Uppy (`transloadit/uppy`) e o protocolo tus
- **O que é:** biblioteca modular de upload: `@uppy/core` 6.3.0, Dashboard, Drag & Drop, `@uppy/tus` (upload **retomável**), `@uppy/xhr-upload`, `@uppy/react`; MIT; tradução `pt_BR` pronta [MEDIDO].
- **Melhoria progressiva:** o `@uppy/form` lê um `<form>` existente e devolve o resultado para ele [LIDO README]. O formulário com `<input type="file">` continua funcionando sem JS.
- **CSP:** o Dashboard tem 20 ocorrências de `style`/`.style.` [MEDIDO]. Estilo aplicado por JS via CSSOM não é bloqueado por `style-src`, ao contrário de atributo no HTML do servidor [INFERÊNCIA a partir da especificação de CSP; testar no navegador com a CSP do produto].
- **Destino retomável:** o **Supabase Storage implementa tus**, em blocos de 6 MB fixos (`/storage/v1/upload/resumable`), com exemplos usando `tus-js-client` e `@uppy/tus` [LIDO doc do Supabase]. O `tus-js-client` 4.3.1 não publica versão desde 2025-01-16 [MEDIDO npm].
- **Limite da Vercel:** 4,5 MB por requisição em Functions, sem configuração que aumente; vale para Server Actions e Route Handlers [LIDO em busca nas páginas da Vercel]. Se vale para `rewrites` a um servidor externo: [NÃO CONFIRMADO].
- **Use:** para arquivos grandes (vídeo de treinamento, lote de documentos), enviados direto ao Storage com autorização curta emitida pela API. **Não use:** para os uploads pequenos de hoje: o `<form>` multipart para a API (limite `max_upload_mb` = 15 MB) já funciona sem JS [LIDO `config.rs`, só leitura].

### 2.7 Typst (`typst/typst`)
- **O que é:** sistema de composição de documentos em Rust, alternativa moderna ao LaTeX; crate/CLI 0.15.1, Apache-2.0, Rust ≥ 1.92 [MEDIDO `Cargo.toml`].
- **Acessibilidade e padrões** [LIDO `typst-pdf/src/format.rs`]: escreve **PDF marcado (tagged) por padrão** e aceita `--pdf-standard` com `1.4`–`2.0`, `a-1b` … `a-4e` (PDF/A, arquivamento) e **`ua-1`** (PDF/UA, acessibilidade). Desligar as marcas impede conformidade com PDF/UA e com os níveis acessíveis de PDF/A.
- **Use:** quando precisar **gerar o arquivo PDF no servidor** (anexo de e-mail, comprovante oficial, extrato mensal), com modelo versionado e dados da API. **Não use** antes de tentar o caminho sem dependência: uma página HTML imprimível com `@media print` (se o produto já tem regras de impressão) e "Salvar como PDF" do navegador [INFERÊNCIA]. Embutir o crate pede implementar o `World` da biblioteca; chamar a CLI é mais simples [NÃO CONFIRMADO o esforço].

### 2.8 react-day-picker 10 (`gpbl/react-day-picker`)
- **O que é:** calendário e seletor de datas e intervalos, base do `calendar` do shadcn; 10.0.2, MIT, peer React ≥ 16.8; dependências `date-fns` 4 e `@date-fns/tz`; locales `pt-BR` e `pt`; calendários budista, etíope, hebraico, hijri e persa em pacotes separados [MEDIDO].
- **Medido:** 202 arquivos, **0 `'use client'`** (no App Router, envolver num componente cliente); `style={…}` em 4 arquivos, mas sempre `styles?.[…]` ou a prop `style`. **Sem as props `style`/`styles`, nenhum atributo `style` é escrito** [LIDO `DayPicker.tsx` linhas 407–822; INFERÊNCIA de que `style={undefined}` não gera atributo].
- **Use:** num filtro de período em tela que já exige JS, com o date nativo por baixo como alternativa. **Não use:** no lugar do `<input type="date">` em formulário que precisa funcionar sem JS.

### 2.9 DOMPurify (`cure53/DOMPurify`) e `ammonia` (Rust)
- **O que é:** sanitizador de HTML/SVG/MathML da Cure53; npm 3.4.17; dupla licença MPL-2.0 ou Apache-2.0; suporta **Trusted Types** (`RETURN_TRUSTED_TYPE`, `TRUSTED_TYPES_POLICY`) e é testado em Chromium, Firefox e WebKit [MEDIDO/LIDO]. No servidor, **exige um DOM (jsdom)**, recomendado pelo próprio README [LIDO].
- **`ammonia`:** sanitizador de HTML por lista de permissões em **Rust**; crate 4.2.4 (2026-10-17), Apache-2.0, ~19 milhões de downloads [MEDIDO crates.io]. É a peça certa quando o HTML é salvo e servido por uma API Rust [INFERÊNCIA].
- **Use:** sanitizar **no servidor, antes de gravar ou antes de servir**, todo HTML que vier de usuário, de editor rico ou de integração. **Não use:** sanitizar só no navegador e confiar.

### 2.10 Tiptap 3 (`ueberdosis/tiptap`)
- **O que é:** editor rico sem interface própria sobre ProseMirror; núcleo MIT (há extensões pagas na nuvem da Tiptap); `@tiptap/core` 3.30.3 no repositório (npm 3.32.0); `@tiptap/react` com peer React 17–19 [MEDIDO].
- **Medido:** o core tem 253 arquivos e 0 `style={`; o adaptador React tem 2 com `'use client'` e 2 com `style={`.
- **Servidor** [LIDO READMEs]:
  - `@tiptap/static-renderer` gera HTML ou React a partir do JSON do documento **sem instanciar o editor** (só roda o `renderHTML` de cada extensão);
  - `@tiptap/markdown` converte de e para Markdown;
  - `@tiptap/html` pede `happy-dom`.
- **Use:** quando a gestão precisar formatar texto (descrição de material, treinamento, comunicado), guardando JSON ou Markdown e renderizando no servidor, com sanitização. **Não use:** sem uma alternativa sem JS para quem edita (um `<textarea>` com Markdown basta).

---

## 3. Padrões transversais [INFERÊNCIA, salvo marca]
1. **Ferramenta de agente vem com telemetria ligada:** chrome-devtools-mcp (estatísticas de uso + URLs para o CrUX) e Storybook. A versão fixa do doc 19 não basta: é preciso **ler as flags de privacidade** antes de pôr no `.mcp.json` [LIDO].
2. **MCP de terceiros pequeno raramente vale:** a11y-mcp (2 ferramentas, 53 estrelas) e lighthouse-mcp (2) cobrem o que o chrome-devtools-mcp (`lighthouse_audit`) e o axe por script já fazem [MEDIDO].
3. **Backend em Rust muda as escolhas:** para e-mail, `mrml` em vez de react-email; para sanitizar, `ammonia` em vez de DOMPurify + jsdom; para PDF, Typst — tudo sem acrescentar Node à API [MEDIDO crates.io].
4. **"Funciona sem JS" tem três graus:**
   - **nativo** (date, file, select, `<details>`);
   - **melhoria de um elemento nativo** (`@uppy/form`, o combo box do USWDS do doc 20, select personalizável);
   - **só com JS** (react-day-picker, Tiptap).
   Escolha o grau mais baixo que resolve.
5. **A validação nativa divide as referências:** Roselli e GOV.UK (doc 20) mandam evitar os balões; um produto real acabou de adotar `:user-invalid`. As duas coisas convivem: **com `novalidate`, o `:user-invalid` continua marcando o campo** depois de uma tentativa de envio [MEDIDO, Chrome 155 headless] — só o balão e o bloqueio somem.
6. **Limites de corpo de requisição definem a arquitetura de upload:** 4,5 MB na Vercel (Functions/Server Actions) e 1 MB por padrão em Server Actions do Next (`serverActions.bodySizeLimit`) [LIDO Vercel; o padrão do Next é NÃO CONFIRMADO nesta data]. Upload nunca passa por Server Action.

## 4. Erratas, nuances e confirmações (2026-10-23)
- **Doc 20 §6 R1 (Server Action intermediária para erro por campo):** vale para formulários **sem arquivo**. Formulário com `<input type="file">` deve continuar postando direto para a API (multipart), por causa dos 4,5 MB da Vercel e do limite padrão de corpo das Server Actions (§3 item 6).
- **Doc 20 §4 (doc 14 §1.5 × GOV.UK sobre validação nativa):** reforçado por Roselli (balões falham com tecnologia assistiva; `required` exige "obrigatório" no texto). Novo dado: `novalidate` **não** desliga o `:user-invalid` no Chrome 155 [MEDIDO].
- **Doc 19 §1 ("Não instalados" / Lighthouse):** o chrome-devtools-mcp traz `lighthouse_audit` embutido, então "rodar Lighthouse pelo agente" não precisa de MCP próprio.
- **web.dev/patterns:** a seção não existe mais (404) [MEDIDO]; links antigos para ela, se houver na base, estão quebrados.
- Nenhuma contradição encontrada com os docs 15 §1.8, 16, 17, 18 e 21.

## 5. Fontes (acessadas em 2026-10-23)
- **Repositórios** (commits na tabela do topo):
  - `chrome-devtools-mcp/{README.md, package.json, docs/{configuration,tool-reference,advanced-usage}.md, skills/*/SKILL.md, src/tools}`;
  - `storybook/code/{addons/a11y, addons/mcp/{README.md,src/tools,src/telemetry.ts}, lib/mcp/src/tools, frameworks/nextjs-vite}/package.json`;
  - `style-dictionary/{package.json, lib/enums/formats.js, lib/utils/combineJSON.js}`;
  - `mjml/packages/{mjml/package.json, mjml-core/src/index.js, mjml-body/src/index.js}`;
  - `react-email/packages/{react-email,render,ui,editor}`;
  - `uppy/packages/@uppy/{core,dashboard,tus,xhr-upload,react,form,drag-drop,locales}`;
  - `typst/{Cargo.toml, crates/typst-pdf/src/{format,convert}.rs}`;
  - `react-day-picker/packages/react-day-picker/{package.json, src/DayPicker.tsx, src/components, src/locale}`;
  - `dompurify/{src/purify.ts, README.md}`;
  - `tiptap/packages/{core,react,starter-kit,html,static-renderer,markdown}`.
- **Aperto de mão:** saída de `04_recursos/ferramentas/mcp-aperto-de-mao.mjs` nesta máquina (Windows 11, Node 24.19).
- **Dados:** registro npm (datas de versão e licença de 31 pacotes); crates.io (`mrml`, `ammonia`, `typst`, `lettre`, `minijinja`); API do GitHub (licença, último push, arquivados).
- **Links:**
  - `inclusive-components.design`;
  - `a11yproject.com/checklist`;
  - `adrianroselli.com/2019/02/avoid-default-field-validation.html`;
  - `sarasoueidan.com/blog/focus-indicators/`;
  - `developer.mozilla.org/en-US/curriculum/`;
  - `smart-interface-design-patterns.com/llms.txt`;
  - `ui-patterns.com/llms.txt`;
  - `dequeuniversity.com`;
  - `open-ui.org/components/customizable-select.explainer/`;
  - `webaim.org/projects/million/`;
  - `web.dev/patterns` (404).
- **Outros:** `supabase.com/docs/guides/storage/uploads/resumable-uploads.md`; busca sobre o limite de 4,5 MB da Vercel (páginas `vercel.com/kb/guide/how-to-bypass-vercel-body-size-limit-serverless-functions` e `vercel.com/docs/functions/limitations`).
- **Teste local:** `puppeteer-core` 24.10.0 instalado no scratchpad + Chrome do sistema (HeadlessChrome 155), script `scratchpad/scripts22/user-invalid.mjs`.
- **Estudo de caso num produto real** (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3).

---

## 6. Lições gerais para back-office com e-mail, PDF, upload e acessibilidade (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico; saíram o commit e os ramos do produto, o inventário "já existe", o backlog (B1…B22), a lista de MCPs já configurados e os nomes de arquivos, tabelas e componentes internos. Ficam as recomendações, as versões e a evidência. Antes/depois no MD de execução da frente F.

### (a) MCPs e CLIs a instalar
1. **chrome-devtools-mcp 1.10.1**, com as flags de privacidade. Serve para traces de desempenho (LCP/INP), console, rede e Lighthouse pelo agente; o aperto de mão respondeu com 30 ferramentas [MEDIDO]. Entrada para o `.mcp.json` (vai no patch de raiz, como no doc 19 §1):
   ```json
   "chrome-devtools": {
     "command": "npx",
     "args": ["-y", "chrome-devtools-mcp@1.10.1", "--headless", "--isolated",
              "--no-usage-statistics", "--performance-crux=false"],
     "env": { "CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS": "1" }
   }
   ```
   Usar só contra `localhost` ou preview, nunca contra produção com dados reais.
2. **Skill `debug-optimize-lcp`** do mesmo repositório (commit `ada7963`, sem nenhuma referência de rede) [MEDIDO], copiada para `.claude/skills/` depois de lida, como foi feito com a `web-design-guidelines` no doc 19 §2. A `a11y-debugging` pode ir junto se a menção ao web.dev (ler `.md.txt`) virar referência local.
3. **Não instalar, com motivo:**
   - `a11y-mcp` e `lighthouse-mcp` (2 ferramentas cada; já cobertos pelo axe dos scripts de QA e pelo `lighthouse_audit` acima);
   - Storybook MCP (exige Storybook; uma vitrine própria cumpre o papel);
   - `figma-developer-mcp` / MCP do Figma (só se o design passar a viver no Figma; pede token pessoal);
   - `--slim` (3 ferramentas, sem trace).

### (b) Componentes e pacotes a adotar
1. **E-mail HTML na API (quando ela não é Node): `mrml` 6.0.1 (crate) + templates MJML** com `<mjml lang="pt-BR">`, título e pré-visualização. A fila de e-mail passa a enviar **texto + HTML** (multipart/alternative; o `lettre` tem suporte [NÃO CONFIRMADO na versão usada]). Para prévia e validação em desenvolvimento, `npx mjml@5.4.1`. **Não** react-email (exigiria Node na API).
2. **Sanitização no servidor: `ammonia` 4.2.4 (crate)** em todo HTML que vier de usuário, integração ou editor, antes de gravar ou de servir. A regra vale para o primeiro texto rico que entrar; um `dangerouslySetInnerHTML` só com SVG gerado do ativo oficial é o caso aceitável [LIDO num produto real, só leitura].
3. **Comprovante e extrato:** primeiro a **página HTML imprimível** (`@media print` + botão "Imprimir ou salvar em PDF"); **Typst 0.15.1** só quando o PDF precisar ser gerado no servidor (anexo de e-mail, documento oficial), sempre com marcas e `--pdf-standard ua-1` [LIDO; NÃO TESTADO num produto].
4. **Upload grande (se e quando surgir):** `@uppy/core` + `@uppy/tus` + `@uppy/dashboard` 6.x com `pt_BR`, **direto para o Supabase Storage via tus**, com autorização curta emitida pela API, como **melhoria** do `<form>` multipart (`@uppy/form`). Antes, medir se um arquivo de 6 MB passa pelo rewrite `/api/*` no ambiente de deploy (o limite de 4,5 MB da Vercel em *rewrite* externo é [NÃO CONFIRMADO]).
5. **Datas:** manter `<input type="date">`; `react-day-picker` 10.0.2 (locale `pt-BR`) só se uma tela que já exige JS pedir seleção de intervalo, sem passar `styles`/`style` (assim não escreve atributo `style`).
6. **Texto rico (só se a gestão pedir):** Tiptap 3 no admin, guardando Markdown (`@tiptap/markdown`) ou JSON, renderizando no servidor (`@tiptap/static-renderer`) e sanitizando com `ammonia`; alternativa sem JS = `<textarea>` com Markdown.
7. **Ícones:** ficar com **Lucide** (`lucide-react` 1.61.0, ISC; sete versões entre 2026-10-09 e 2026-10-21). `@phosphor-icons/react` não publica desde 2025-05-22 [MEDIDO npm].
8. **Tokens:** Style Dictionary 5 **só** no dia em que e-mail ou PDF precisarem das cores da marca — um JSON DTCG gerando `tokens.css` (camada 1) e `tokens.json` para a API. Até lá, o `tokens.css` à mão continua sendo a fonte.
9. **Formatação:** continuar com `Intl` nativo; FormatJS/react-intl não se pagam num app só em pt-BR [INFERÊNCIA].

### (c) Aprendizados e regras para o sistema de design
1. **Validação nativa × `novalidate`:** quando o erro por campo vier do servidor, pôr `novalidate` nesses formulários. O `:user-invalid` continua funcionando (testado no Chrome 155) e somem só o balão do navegador e o bloqueio do envio. Enquanto não houver erro por campo do servidor, manter a validação nativa. Em todo caso, "obrigatório" escrito no rótulo, não só `required` (Roselli).
2. **Upload fora de Server Action:** formulário com arquivo posta direto na API (multipart), nunca por Server Action — limite de 4,5 MB na Vercel e limite padrão de corpo das Server Actions. Registrar essa exceção no desenho de erro por campo (doc 20 §6 R1).
3. **Limite de arquivo dito antes:** `accept` + texto "PDF ou imagem, até 15 MB" ao lado do campo (o limite vem de uma configuração do servidor), e o erro de tamanho no campo, não só no topo.
4. **`role="status"` para aviso de sucesso, `role="alert"` só para erro:** um componente de alerta que use sempre `role="alert"` interrompe o leitor de tela até para "Salvo". As variantes de sucesso e informação devem usar `role="status"` (Inclusive Components, "Notifications") [LIDO; INFERÊNCIA para qualquer produto específico].
5. **Foco continua em `outline`:** um foco como `outline: 3px solid var(--ring)` + halo por `box-shadow` já é o "indicador universal" da Soueidan, porque o `outline` sobrevive às cores forçadas. Regra: nunca trocar o `outline` por `box-shadow` sozinho; tracejado, só com espessura dobrada [LIDO num produto real, só leitura].
6. **Seis checagens do WebAIM Million 2026** em toda tela nova: contraste, texto alternativo, campo com rótulo, link e botão **com nome** (ícone sozinho sempre com `aria-label` ou texto escondido) e `lang` no documento.
7. **E-mail acessível:** `lang="pt-BR"`, título, parte em texto puro, botão como link com texto que diz a ação, nada de informação só em imagem, tabelas de layout com `role="presentation"` (o MJML já faz).
8. **PDF acessível:** marcado (tagged), com título e idioma nos metadados; PDF/UA-1 quando for documento oficial.
9. **Select personalizável** (`appearance: base-select`): permitido só dentro de `@supports`, para melhorar o visual, porque fora do Chromium fica o `<select>` nativo (Open UI). Não resolve lista longa com busca (não filtra).
10. **Ferramentas de agente com telemetria:** toda entrada nova no `.mcp.json` passa por três passos — versão com ≥ 2 semanas, aperto de mão e **leitura das flags de coleta de dados**, desligando o que mandar URL ou uso para fora.

**Ordem sugerida:**
1. (c)4 e (c)3 (pequenos, só front).
2. (a)1 (patch de raiz).
3. (c)1 e (c)2 junto com o erro por campo do servidor.
4. (b)1 e (b)2 numa frente da API: e-mail HTML e sanitização.
5. O resto quando a necessidade aparecer.

Conceitos que generalizam estas lições: [28 — formulários](../../03_conhecimento/design/conceitos/28-formularios.md), [39 — semântica e nomes](../../03_conhecimento/design/conceitos/39-semantica-e-nomes.md), [40 — teclado e foco](../../03_conhecimento/design/conceitos/40-teclado-e-foco.md), [42 — segurança e terceiros](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md), [46 — sistema de design](../../03_conhecimento/design/conceitos/46-sistema-de-design.md), [64 — decisão registrada e medição](../../03_conhecimento/design/conceitos/64-decisao-registrada-e-medicao.md).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Acessibilidade: semântica, estrutura e nomes](../../03_conhecimento/design/conceitos/39-semantica-e-nomes.md) — Qualidade e performance de front-end
- [Sistema de design: do brandbook aos tokens](../../03_conhecimento/design/conceitos/46-sistema-de-design.md) — Branding
<!-- indice:fim -->
