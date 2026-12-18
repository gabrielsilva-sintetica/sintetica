# Índice mestre — Distilla

> **Leia este arquivo antes de qualquer outro.** Ele é o índice mestre do Distilla, o subagente de front-end do Vega. Diz o que existe em cada pasta, para que serve cada recurso, como cada método se aplica e onde estão os caminhos reais dos projetos. Cada pasta tem o próprio `INDICE.md`; todos estão listados na seção 11 e apontam de volta para cá.
>
> Esta é a **cópia reorganizada** (`agentes/distilla-reorganizacao/`). A original, `agentes/distilla/`, segue intacta.
> Data das reorganizações: 2026-12-17 (primeira etapa: documentos e índices, seção 10.1; segunda etapa: recursos agrupados por tema, seção 10.2). Números da cópia: 111.470 arquivos (os 111.378 da cópia inicial, mais 92 novos: 82 `INDICE.md`, este índice, `04_recursos/ferramentas/gerar-indices.mjs`, `01_metodo/METODO_PRINCIPAL.md` e os 7 modelos de `01_metodo/modelos/`) · 82 pastas com `INDICE.md` · 35 estudos · 36 guias · 64 conceitos de design em 8 famílias · 142 clones de referência · 1.514 ligações entre conceitos e recursos (conferidas pelo gerador de mapa de design, sem pendências).

---

## 0. Como usar este índice

1. **Entenda o Distilla** (seção 1): quem é, quando entra, o que não é.
2. **Confira o método principal** (seção 3.0) e, depois, os demais métodos e a ordem (seção 3): cada método tem o documento que o descreve.
3. **Escolha o seu caso** (seção 6): são casos reais, com os caminhos que se abrem em cada um.
4. **Abra o `INDICE.md` da pasta indicada** e só depois o arquivo. As tabelas de cada índice dizem o que cada arquivo é.

A ordem de leitura que os próprios documentos pedem é: [MANIFESTO.md](MANIFESTO.md) (o objetivo), [RITUAIS.md](RITUAIS.md) (obrigatório para todo agente) e [AGENTS.md](AGENTS.md) (como trabalhar aqui). O [CLAUDE.md](CLAUDE.md) aponta para os três.

---

## 1. O que é o Distilla

Resumo fiel de [DISTILLA.md](DISTILLA.md):

- **Quem é.** O subagente de front-end do **Vega**. O Vega conversa, decide e despacha; o Distilla cuida do front-end de tudo que o Vega cria: plataformas, apps, sites, painéis, componentes, peças gráficas, efeitos sonoros e trilhas.
- **Como entra.** O Vega chama a ferramenta `invocar_distilla` e passa o contexto da tarefa. Há três modos:

| Modo | Quando | O que entrega |
|---|---|---|
| `plano` | começo de qualquer front-end (tela, site, app, componente) | direção visual, componentes, ordem dos geradores, prompts no mini prompt-lens, prompt do Antigravity, critério de aceite |
| `polimento` (5 rodadas) | fim de **toda** execução de front-end, de qualquer agente | o que melhorar, rodada a rodada, componentes novos a gerar, reorganização e testes |
| `consulta` | dúvida pontual (qual padrão, qual lib, como deixar responsivo) | resposta curta, com a fonte desta pasta |

- **Onde roda.** Como agente próprio na mesma API do Claude que o Vega usa. O código do agente fica no painel, em `services/agente/src/distilla/`; o emblema, em `packages/vega/src/distilla/DistillaMarca.tsx` (segundo o DISTILLA.md, §1).
- **O que ele não é.** Não é repositório de produto. Nenhum estudo é feito "para" um cliente; os produtos leem daqui e escolhem (MANIFESTO.md, §3). A regra do projeto alvo vence: stack, CSP, branch e marca do próprio projeto (DISTILLA.md, §8).
- **Origem.** A pasta é o antigo repositório `aprendizado-frontend`, fundido no painel com o histórico em 2026-10-29 (README.md e DISTILLA.md, cabeçalho).

---

## 2. Mapa das pastas, por tema

| Pasta | Tema | O que tem | Índice |
|---|---|---|---|
| `01_metodo/` | **Método** | como pesquisar, orquestrar, retomar, instruções prontas, modelos dos entregáveis e registros de execução | [INDICE](01_metodo/INDICE.md) |
| `02_estudos/` | **Estudos** | 35 estudos numerados, em 7 temas: síntese, fundamentos, sites, repositórios, vídeos, componentes e rodadas 5 a 8 | [INDICE](02_estudos/INDICE.md) |
| `03_conhecimento/design/` | **Conhecimento: design** | 64 conceitos de design em 8 famílias, índice reverso (artefato → conceito) e grafo | [INDICE](03_conhecimento/design/INDICE.md) |
| `03_conhecimento/topicos/` | **Conhecimento: guias** | 36 guias práticos por assunto (receita, armadilhas, checklist) | [INDICE](03_conhecimento/topicos/INDICE.md) |
| `03_conhecimento/copy/` | **Conhecimento: copy** | copywriting e conversão em 8 pastas numeradas, mais ferramentas, conceitos e fontes | [INDICE](03_conhecimento/copy/INDICE.md) |
| `03_conhecimento/memorias/` | **Conhecimento: aplicações** | como este conhecimento já foi usado em projetos reais (estudo de caso, não regra) | [INDICE](03_conhecimento/memorias/INDICE.md) |
| `04_recursos/toolkits/` | **Recurso: kits** | 9 kits: geração de imagens, direção de design, estudo de vídeos, pesquisa na VM, ilustração, Nano Banana, remodelagem pela VPS, CLI e testes | [INDICE](04_recursos/toolkits/INDICE.md) |
| `04_recursos/starter_kit/` | **Recurso: partida** | dois kits de landing page testados: `vanilla` (sem framework) e `nextjs` | [INDICE](04_recursos/starter_kit/INDICE.md) |
| `04_recursos/ferramentas/` | **Recurso: scripts** | scripts de medição, auditoria, captura, geração de mapas e índices, clones e MCP | [INDICE](04_recursos/ferramentas/INDICE.md) |
| `04_recursos/mcp/` | **Recurso: MCP** | catálogo dos servidores MCP testados, com versão fixa, e um exemplo de configuração, `mcp.json.exemplo` | [INDICE](04_recursos/mcp/INDICE.md) |
| `04_recursos/cli/` | **Recurso: CLI** | linhas de comando testadas, com versão, comando que funcionou e armadilha | [INDICE](04_recursos/cli/INDICE.md) |
| `04_recursos/apis/` | **Recurso: APIs** | APIs abertas que o agente consulta para decidir com dado | [INDICE](04_recursos/apis/INDICE.md) |
| `04_recursos/links/` | **Recurso: links** | 13 arquivos de links por tema, com o status conferido | [INDICE](04_recursos/links/INDICE.md) |
| `05_terceiros/repos_ref/` | **Terceiros (Git fora)** | 142 clones de referência, por tema; cada um com o próprio `.git` e licença | [INDICE](05_terceiros/repos_ref/INDICE.md) |
| `05_terceiros/webstar_raw/` | **Terceiros (só local)** | código de um site estudado; não vai ao Git nem ao Drive | [INDICE](05_terceiros/webstar_raw/INDICE.md) |
| `06_agente/` | **Futuro** | especificação do agente de otimização de front-end e UX (rascunho v0) | [INDICE](06_agente/INDICE.md) |

Arquivos da raiz: este índice, [AGENTS.md](AGENTS.md), [CARTILHA.md](CARTILHA.md) (o essencial à mão, na base do agente), [CLAUDE.md](CLAUDE.md), [DISTILLA.md](DISTILLA.md) (porta de entrada do agente), [MANIFESTO.md](MANIFESTO.md), [README.md](README.md), [RITUAIS.md](RITUAIS.md), `.gitignore` e `.gitattributes`.

**Por que as pastas têm esses nomes.** Os seis grupos são numerados pelo papel: `01_metodo/` diz como trabalhar; `02_estudos/` diz o que foi estudado; `03_conhecimento/` é consultado para decidir; `04_recursos/` é executado ou copiado; `05_terceiros/` é material de terceiros, fora do Git; `06_agente/` é a especificação futura do agente. Cada grupo tem o seu índice: [01](01_metodo/INDICE.md), [02](02_estudos/INDICE.md), [03](03_conhecimento/INDICE.md), [04](04_recursos/INDICE.md), [05](05_terceiros/INDICE.md), [06](06_agente/INDICE.md). Na segunda etapa (seção 10.2), as pastas de conhecimento e recurso foram agrupadas por tema; os scripts, o `.gitignore` e os caminhos escritos nos documentos foram atualizados para os novos endereços.

---

## 3. Métodos: como trabalhar, onde está cada um, e um exemplo

### 3.0 Método principal: três fases, na ordem — [01_metodo/METODO_PRINCIPAL.md](01_metodo/METODO_PRINCIPAL.md)

Todos os outros métodos convergem nele. Os passos existem e devem ser seguidos. Pode-se pular de um para outro conforme a necessidade, mas um passo só é pulado se o Gabriel avisar explicitamente.

1. **Plano de Design:** brandbook (só se o projeto não tiver), benchmarking com 10 ou mais opções, plano de design para desktop e mobile, e o Plano de Mockups (GPT gera, Gemini critica, ciclo por página). Brandbook e plano de design esperam aprovação.
2. **Plano de Execução:** Plano de Execução FrontEnd (componentes, animações, MCPs, CLIs e repositórios, prompts na íntegra pelo Prompt-Lens) e um MD de execução por página, com rotina de leitura.
3. **Execução:** criação real de tudo com GPT, Gemini, Grok e os recursos do Distilla; teste em produção página a página; teste final; 5 rodadas de polimento, até o fim, sem parar.

- **Exemplo.** Projeto novo sem brandbook: faça o 1.1 e espere a aprovação; depois o benchmarking (1.2) com 10 ou mais sistemas, o plano de design (1.3) e os mockups por página (1.4). Só com o Plano de Mockups pronto gere o Plano de Execução FrontEnd (2.1).
- **Decisão.** O Gabriel escolheu **5 rodadas** de polimento (17/12/2026), igual ao [DISTILLA.md](DISTILLA.md) §4 e à seção 1 deste índice. A descrição original do método falava em 4.

**Onde está cada etapa.** Caminhos reais. Os modelos dos entregáveis estão em `01_metodo/modelos/`, cada um com exemplos reais no início. "Lacuna" quer dizer que o método pede algo que ainda não existe nesta pasta.

| Etapa do método | Onde encontrar | Situação |
|---|---|---|
| 1.1 Brandbook | tokens: [espinha-de-tokens.md](04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md); briefing: [brief-de-design.md](04_recursos/toolkits/direcao-de-design/brief-de-design.md) | modelo: [brandbook.md](01_metodo/modelos/brandbook.md) |
| 1.2 Benchmarking (10 ou mais) | conceito [62 — benchmarking e repertório](03_conhecimento/design/conceitos/62-benchmarking-e-repertorio.md); método de pesquisa: [METODO_DE_PESQUISA.md](01_metodo/METODO_DE_PESQUISA.md) | modelo: [benchmarking.md](01_metodo/modelos/benchmarking.md) |
| 1.3 Plano de Design (desktop e mobile) | conceitos: [modelo-de-conceito.md](03_conhecimento/design/modelo-de-conceito.md); componentes: [taxonomia-de-componentes.md](04_recursos/toolkits/direcao-de-design/taxonomia-de-componentes.md) | modelo: [plano-de-design.md](01_metodo/modelos/plano-de-design.md) |
| 1.4 Mockups (GPT), crítica (Gemini), Grok | geradores: [geracao-de-imagens/README.md](04_recursos/toolkits/geracao-de-imagens/README.md); prompts: [MODELOS_DE_PROMPT.md](04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md); mockups: [25-diagramas-svg-e-mockups.md](03_conhecimento/topicos/25-diagramas-svg-e-mockups.md) | modelo: [plano-de-mockups.md](01_metodo/modelos/plano-de-mockups.md) |
| 2.1 (a) e (b) componentes e animações | React de partida: [starter_kit/nextjs/components/](04_recursos/starter_kit/nextjs/components/); animações: [vanilla/css/motion.css](04_recursos/starter_kit/vanilla/css/motion.css) | disponível |
| 2.1 (c) componentes React de biblioteca | [índice dos clones](05_terceiros/repos_ref/INDICE.md), por tema e licença; clones: [react-bits](05_terceiros/repos_ref/react-bits/), [shadcn-ui](05_terceiros/repos_ref/shadcn-ui/), [magicui](05_terceiros/repos_ref/magicui/), [animate-ui](05_terceiros/repos_ref/animate-ui/), [heroui](05_terceiros/repos_ref/heroui/) | disponível (142 clones no disco) |
| 2.1 (c) MCPs e CLIs | MCPs: [catalogo.md](04_recursos/mcp/catalogo.md); CLIs: [cli/README.md](04_recursos/cli/README.md) | disponível |
| 2.1 (d) prompts na íntegra | mini (8 blocos): §3.5 deste índice; completo: [02_PROMPT_LENS.md](../../continuidade/multi_agent_continuity/02_PROMPT_LENS.md), na raiz da Sintetica | disponível |
| 2.1 Plano de Execução FrontEnd (documento) | modelo: [plano-de-execucao-frontend.md](01_metodo/modelos/plano-de-execucao-frontend.md) | disponível (modelo) |
| 2.2 MD de execução por página | modelo: [md-de-execucao-por-pagina.md](01_metodo/modelos/md-de-execucao-por-pagina.md) | disponível (modelo) |
| 3.1 Componentes, filtros e pop-ups | React de partida e clones (linhas acima) | disponível |
| 3.2 Teste página a página | auditoria de botões e campos, só leitura por grep, não clica: [auditoria-botoes-campos.py](04_recursos/ferramentas/auditoria-botoes-campos.py); testes de interação com Playwright (precisam do Playwright instalado; ver [exemplo-qa-comum.mjs](04_recursos/ferramentas/exemplo-qa-comum.mjs)): [exemplo-verificar-menu-details.mjs](04_recursos/ferramentas/exemplo-verificar-menu-details.mjs), [exemplo-verificar-gaveta-de-filtros.mjs](04_recursos/ferramentas/exemplo-verificar-gaveta-de-filtros.mjs); capturas: [capturar-telas.mjs](04_recursos/ferramentas/capturar-telas.mjs) | parcial: não há teste que percorra todas as páginas; relatório pós-teste: [relatorio-pos-teste.md](01_metodo/modelos/relatorio-pos-teste.md); botões que gravam dado: com dado de teste (decisão do Gabriel, em 17/12/2026) |
| 3.4 Polimento (5 rodadas) | lentes: [DISTILLA.md](DISTILLA.md) §4 | disponível |
| Identidade Visual | pasta do próprio projeto, fora desta pasta | **lacuna**: esta pasta não define a convenção |

### 3.1 Método de pesquisa — [01_metodo/METODO_DE_PESQUISA.md](01_metodo/METODO_DE_PESQUISA.md)
Como pesquisar e salvar cada tipo de item. Seções: repositórios (§5), links (§6), vídeos (§7), sites de grandes marcas (§8), apps (§9), MCPs e CLIs (§10), formato do doc (§12), integração (§14) e regras (§17).
- **Exemplo.** Você quer incluir um repositório novo. Siga §5; meça com `04_recursos/ferramentas/medir-repo.py`; se for biblioteca de componentes, rode `04_recursos/ferramentas/inventariar-biblioteca.py`; o clone entra em `05_terceiros/repos_ref/` e o manifesto é regenerado por `04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs`.

### 3.2 Rituais de sessão e eficiência — [RITUAIS.md](RITUAIS.md)
Abertura (§1), regras de eficiência E1 a E9 e aprendidas F1 a F12 (§2), ritual de estudo por tipo de item (§3), ritual da VM do Colab (§4), sessões paralelas (§5), fechamento (§6), o que não fazer (§7), o que fazer quando trava (§8) e teste de pronto (§9).
- **Exemplo.** Começar uma frente nova: no ato 1, criar o MD de execução em `01_metodo/docs/diario/execucoes/` (exemplo real: `36-orquestracao--MD_EXECUCAO.md`) com aceite, o que ler, o que tocar e o que não tocar (RITUAIS §1 e §2).

### 3.3 Polimento em cinco lentes — [DISTILLA.md](DISTILLA.md) §4
Cada rodada de polimento precisa achar algo a melhorar, ou dizer com evidência por que o foco já está no nível mais alto. Lentes, nesta ordem: 1 estrutura e hierarquia; 2 responsividade e toque (375, 768 e 1440 px); 3 componentes e peças; 4 movimento, som e estados; 5 acabamento (axe, contraste AA, foco, desempenho).
- **Exemplo.** Tela de painel nova: a rodada 2 mede 375, 768 e 1440 px com `04_recursos/ferramentas/capturar-telas.mjs` (1440×900 e 375×812) e depois confere a regra de toque em [03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md](03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md).

### 3.4 Os três geradores de imagem — [DISTILLA.md](DISTILLA.md) §5 e [04_recursos/toolkits/geracao-de-imagens/README.md](04_recursos/toolkits/geracao-de-imagens/README.md) §0
- **GPT** (ChatGPT, pelo navegador): faixa de altíssimo nível. Serve para a peça que define o desenho e a marca.
- **Antigravity** (Nano Banana, Omni): nível médio e transformação de peça em código (vetor, camadas, componentes, animação em código).
- **Grok Imagine** (pelo navegador): volume. Loops de 6 s, variações em lote, peças simples em série.
- **Ordem:** marca e brandbook → GPT (peça parada) → Grok e Antigravity em paralelo → tratamento por script → catálogo → tela → conferência.
- **Exemplo.** Loop de 6 segundos de uma peça: a imagem parada sai do GPT; o Grok faz o loop com primeiro quadro igual ao último, uma aba por peça (DISTILLA.md, §5).

### 3.5 Prompt-Lens — mini aqui, método completo fora
- **Aqui:** o mini prompt-lens de oito blocos, em [DISTILLA.md](DISTILLA.md) §6: (1) o que é a peça · (2) assunto · (3) composição · (4) cenário e objetos · (5) luz pelo comportamento · (6) tratamento com hex · (7) registro · (8) o que evitar. Tamanho, proporção, fundo e duração vão no fim. Modelos por tipo de peça: [04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md](04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md).
- **Fora desta pasta:** o método completo do Prompt-Lens está na Sintetica, em [02_PROMPT_LENS.md](../../continuidade/multi_agent_continuity/02_PROMPT_LENS.md). Leia-o quando for escrever um prompt de imagem ou um brief para outro chat.
- **Exemplo.** Peça de fundo para uma tela: escreva os oito blocos em linha única, com o bloco de marca fixo na série e uma mudança por vez entre variações.

### 3.6 Peças de altíssimo nível — [DISTILLA.md](DISTILLA.md) §10
Upscaling em duas etapas (imagem parada de 512 a 1024 px pelo `fonte_quadrada.py` do painel; ampliação no Gemini do navegador só quando o zoom exige, com conferência lado a lado); logo gravada no material da peça, nunca chapada; som como parte da peça; entrega com componente aplicado e conferido em desktop, tablet e celular.

### 3.7 Ensinar o Antigravity — [DISTILLA.md](DISTILLA.md) §7
Prompt que o Antigravity de cada projeto consegue executar sozinho, em seis partes: quem faz o quê agora → Base (branch e o que ler) → Tarefas numeradas → Peças (faixa e prompt-lens) → Onde não mexer → Feito quando. Exemplos reais citados no próprio DISTILLA: `docs/diario/execucoes/D1e-prompt-antigravity-vms-e-workers.md` e `D3b-prompt-antigravity-distilla.md` (do painel da Sintetica).

### 3.8 Formato de cada rodada — [DISTILLA.md](DISTILLA.md) §9
Campos da entrega de cada rodada: `foco`, `achados` (problema, evidência, fonte), `mudancas` (arquivo ou tela, o que muda, por quê), `componentes_novos` (nome, gerador, prompt, onde entra), `despachos` (para quem e em que ordem), `testes` (o que comprova) e `proxima_rodada`.

### 3.9 Conceito antes de peça — [03_conhecimento/design/README.md](03_conhecimento/design/README.md)
Todo recurso (estudo, guia, kit, script, clone, MCP) deve estar ligado a pelo menos um conceito do índice, e o conceito liga de volta (MANIFESTO.md, §6, item 1). Para saber qual conceito uma tela viola, use [03_conhecimento/design/indice-reverso.md](03_conhecimento/design/indice-reverso.md) ou o mapa [03_conhecimento/design/mapa.md](03_conhecimento/design/mapa.md).

### 3.10 Evidência — [AGENTS.md](AGENTS.md)
Marcas de evidência: `[LIDO]`, `[MEDIDO]`, `[OBSERVADO]`, `[TRANSCRIÇÃO OFICIAL]`, `[SEM TRANSCRIÇÃO: texto-base]`, `[ESTIMADO]`, `[NÃO CONFIRMADO]` e `[INFERÊNCIA]`. Toda fonte tem data de acesso. Afirmação sem medida é `[INFERÊNCIA]`.

### 3.11 Direitos e ética — [RITUAIS.md](RITUAIS.md) §3 e §7 · [AGENTS.md](AGENTS.md)
Resumo com palavras próprias; no máximo uma citação de menos de 15 palavras por fonte. Transcrição, vídeo baixado, código de site de terceiro e texto de livro não vão ao Git nem ao Drive (o `.gitignore` de `05_terceiros/webstar_raw/` diz a mesma coisa para o código do site estudado).

### 3.12 Integração e conferência (fechamento) — [RITUAIS.md](RITUAIS.md) §6
- `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` (zero pendências);
- `node 04_recursos/ferramentas/gerar-indices.mjs --conferir` (todo índice de pasta presente e em dia);
- `node 04_recursos/ferramentas/conferir-links.mjs 04_recursos/links/<arquivo>.md` (links novos);
- varredura de segredos e de arquivos maiores que 5 MB antes do commit.

### 3.13 Atualização da base do agente — [DISTILLA.md](DISTILLA.md) §12
A BASE do Distilla (método, CARTILHA, memórias, mapa, modelos e o índice gerado do repositório) fica em cache. A cada versão do painel, quem executa roda `npm run cache:atualizar` em `services/agente`.

### 3.14 Repositório de produto: leitura pelo Cloud Cursor — [DISTILLA.md](DISTILLA.md) §8
O que faltar do repositório do projeto se lê pelo Cloud Cursor (modo ler), como descreve o DISTILLA.md.

---

## 4. Skills, agentes e chats que usam esta pasta

| Quem usa | Como usa | Atenção |
|---|---|---|
| Skill `distilla-leitura-integral` (fora desta pasta) | manda ler integralmente os documentos do método, o brandbook e o Prompt-Lens, com prova de leitura | **Desatualizada:** o texto manda ler "os 46 `.md` da raiz". Depois desta reorganização a raiz tem 7 `.md`; os documentos moveram-se (seção 10) |
| Skill `distilla-uso-correto-das-ferramentas` (fora desta pasta) | ensina a usar, no navegador, o ChatGPT (imagens), o Gemini (crítica) e o Grok (variação) | os textos-fonte estão em [01_metodo/instrucoes/uso-correto-das-ferramentas.md](01_metodo/instrucoes/uso-correto-das-ferramentas.md) e [01_metodo/instrucoes/DIRETRIZ_USO_DAS_FERRAMENTAS.md](01_metodo/instrucoes/DIRETRIZ_USO_DAS_FERRAMENTAS.md) |
| Agente Distilla na API (painel) | recebe a BASE montada desta pasta; busca com `buscar_conhecimento` e `ler_conhecimento` | a BASE é renovada pelo ritual de cache (seção 3.13) |
| Vega | chama `invocar_distilla` nos projetos com atribuição (coleção `distilla-atribuicoes`) | DISTILLA.md, §2 |
| Chats de projeto (ex.: polimento de um app) | leem este índice e escolhem o recurso | exemplos reais na seção 7 |

---

## 5. Recursos por tipo, e o que cada um é para

### 5.1 Estudos — [02_estudos/](02_estudos/INDICE.md)
35 estudos com evidência datada, em 7 temas (lista completa na seção 12). Cada estudo termina com lições e com a ligação ao conceito que realiza ou viola.

### 5.2 Guias práticos — [03_conhecimento/topicos/](03_conhecimento/topicos/INDICE.md)
Guias por problema, com receita, armadilhas e checklist. Agrupados:
- **Base de construção:** [01 stack e renderização](03_conhecimento/topicos/01-stack-e-renderizacao.md) · [02 design tokens](03_conhecimento/topicos/02-design-tokens.md) · [03 tipografia fluida](03_conhecimento/topicos/03-tipografia-fluida.md) · [04 layout](03_conhecimento/topicos/04-layout-container-grid-espacamento.md) · [05 responsividade](03_conhecimento/topicos/05-responsividade-breakpoints-container-queries.md) · [06 navegação e menu mobile](03_conhecimento/topicos/06-nav-header-menu-mobile.md).
- **Movimento:** [07 scroll reveal](03_conhecimento/topicos/07-scroll-reveal.md) · [08 scroll suave](03_conhecimento/topicos/08-scroll-suave-lenis.md) · [09 seções sticky](03_conhecimento/topicos/09-secoes-sticky-pinned-scroll-driven.md) · [10 canvas](03_conhecimento/topicos/10-canvas-fundo-reativo.md) · [11 hero em camadas](03_conhecimento/topicos/11-hero-aneis-orbitas-coreografia.md) · [12 globo WebGL](03_conhecimento/topicos/12-globo-webgl.md) · [13 transições de página](03_conhecimento/topicos/13-transicoes-de-pagina.md) · [14 animações CSS](03_conhecimento/topicos/14-animacoes-css-marquee-blur-reveal.md) · [15 reduced-motion](03_conhecimento/topicos/15-reduced-motion.md).
- **Qualidade:** [16 acessibilidade base](03_conhecimento/topicos/16-acessibilidade-base.md) · [17 performance e code-splitting](03_conhecimento/topicos/17-performance-carga-codesplitting.md) · [18 imagens, fontes e CLS](03_conhecimento/topicos/18-imagens-fontes-cls.md) · [19 terceiros e consentimento](03_conhecimento/topicos/19-terceiros-consent-analytics.md) · [20 SEO técnico](03_conhecimento/topicos/20-seo-metadata-jsonld-sitemap.md) · [21 tema e idioma](03_conhecimento/topicos/21-tema-claro-escuro-i18n.md) · [22 organização de CSS](03_conhecimento/topicos/22-organizacao-css.md) · [26 medição (Lighthouse, Web Vitals)](03_conhecimento/topicos/26-medicao-lighthouse-webvitals-orcamento.md).
- **Interação e formulários:** [23 formulários e upload](03_conhecimento/topicos/23-formularios-e-upload.md) · [24 anti-padrões de UX](03_conhecimento/topicos/24-anti-padroes-ux-preloader-cursor-zoom.md) · [35 ações, formulários e celular × desktop](03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md).
- **Bibliotecas e sistemas:** [27 libs versus CSS puro](03_conhecimento/topicos/27-libs-vs-css-puro.md) · [34 design system com shadcn e movimento](03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md) · [36 padrões de grandes marcas](03_conhecimento/topicos/36-padroes-de-grandes-marcas.md).
- **Entrega:** [28 receita de landing page](03_conhecimento/topicos/28-receita-nova-landing-page.md) · [29 checklist de QA final](03_conhecimento/topicos/29-checklist-qa-final.md) · [30 mapa de evidências e índice de todos](03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md) (o mapa "problema → guia" está aqui).
- **Casos específicos:** [25 diagramas SVG e mockups](03_conhecimento/topicos/25-diagramas-svg-e-mockups.md) · [31 padrões de UX em plataformas colecionáveis e trading](03_conhecimento/topicos/31-padroes-ux-plataformas-colecionaveis-e-trading.md) · [32 simulador de taxas](03_conhecimento/topicos/32-simulador-taxas-e-inspecao-numismatica.md) · [33 treinamento, links e métodos](03_conhecimento/topicos/33-treinamento-links-referencias-e-metodos.md). Os guias 31 e 32 tratam de plataformas de colecionáveis e de negociação de moedas; use-os para o padrão de interface, nunca como regra de negócio.

### 5.3 Conceitos de design — [03_conhecimento/design/](03_conhecimento/design/INDICE.md)
- **64 conceitos** em **8 famílias**: design gráfico (`grafico`), layout (`layout`), UX (`ux`), qualidade e performance (`qualidade`), marca (`marca`), copy (`copy`), conversão (`conversao`) e processo (`processo`).
- Cada conceito (arquivo `03_conhecimento/design/conceitos/NN-nome.md`) responde: o que é, quando importa, regras de decisão, como vira HTML/CSS/copy, que token e componente o carregam, como medir, como treinar e onde aplicar. A seção "Ligações" lista os tópicos, docs, clones, ferramentas, toolkits e MCPs que o conceito usa.
- **Exemplos de conceito:** `07-contraste`, `08-enfase-e-ponto-focal`, `09-movimento`, `11-gestalt`, `14-hierarquia`, `19-primeira-dobra-e-heroi`, `27-acoes-e-affordance`, `29-estados-e-retorno`, `33-toque-e-modos-de-entrada`.
- **Ferramentas do índice:** [README.md](03_conhecimento/design/README.md) (a tabela de conceitos) · [familias/](03_conhecimento/design/familias/INDICE.md) (um índice por família) · [indice-reverso.md](03_conhecimento/design/indice-reverso.md) (artefato → conceito) · [mapa.md](03_conhecimento/design/mapa.md) · [grafo.json](03_conhecimento/design/grafo.json) (dados do grafo) · [glossario.md](03_conhecimento/design/glossario.md) · [trilha-de-treino.md](03_conhecimento/design/trilha-de-treino.md) · [modelo-de-conceito.md](03_conhecimento/design/modelo-de-conceito.md) (o formato obrigatório).

### 5.4 Copy e conversão — [03_conhecimento/copy/](03_conhecimento/copy/INDICE.md)
Para qualquer texto de site, app ou plataforma: leia [03_conhecimento/copy/README.md](03_conhecimento/copy/README.md) e depois o índice da subpasta. Pastas: `01-fundamentos`, `02-estruturas-e-formulas`, `03-titulos-e-ganchos`, `04-historias-e-engenharia-social`, `05-oferta-e-objecoes`, `06-microcopy-e-interface`, `07-checklists-e-revisao`, `08-por-fonte`, e `04_recursos/ferramentas/`. Os grupos de conceitos 49 a 61 estão em [03_conhecimento/copy/CONCEITOS.md](03_conhecimento/copy/CONCEITOS.md); as fontes, com data e regra de direitos, em [03_conhecimento/copy/FONTES.md](03_conhecimento/copy/FONTES.md).

### 5.5 Kits — [04_recursos/toolkits/](04_recursos/toolkits/INDICE.md)
Cada kit tem README com como rodar. Resumo:

| Kit | Para quê | Arquivos de destaque |
|---|---|---|
| `geracao-de-imagens/` | gerar, baixar, tratar e vetorizar imagens | [README](04_recursos/toolkits/geracao-de-imagens/README.md), [navegador.md](04_recursos/toolkits/geracao-de-imagens/navegador.md), [MODELOS_DE_PROMPT.md](04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md), `gerar_imagem.py`, `baixar_gerado.sh`, `imagem_para_web.sh`, `recortar_fundo.sh`, `vetorizar.py`, `agente_gerenciado.py` |
| `direcao-de-design/` | brief e direção de design antes de desenhar | [brief-de-design.md](04_recursos/toolkits/direcao-de-design/brief-de-design.md), [espinha-de-tokens.md](04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md), [taxonomia-de-componentes.md](04_recursos/toolkits/direcao-de-design/taxonomia-de-componentes.md) |
| `estudo-de-videos/` | estudar um vídeo de UX sem guardar a transcrição | [README](04_recursos/toolkits/estudo-de-videos/README.md), `vm.sh`, `vm_legendas.py`, `vm_quadros.py`, `vm_busca.py` |
| `pesquisa-na-vm/` | medir sites, repositórios e links na VM do Colab | [README](04_recursos/toolkits/pesquisa-na-vm/README.md), `vm.sh`, `vm_medir.py`, `vm_links.py`, `vm_paginas.py`, `vm_alinhamento.py` |
| `sistema-de-ilustracao/` | ilustrações e mascotes em série | [README](04_recursos/toolkits/sistema-de-ilustracao/README.md), `auditar_svg.py`, [folha-de-mascote.md](04_recursos/toolkits/sistema-de-ilustracao/prompts/folha-de-mascote.md), [serie-de-spots.md](04_recursos/toolkits/sistema-de-ilustracao/prompts/serie-de-spots.md) |
| `nano-banana-antigravity/` | o que o Antigravity precisa para gerar com o Nano Banana | [README](04_recursos/toolkits/nano-banana-antigravity/README.md) |
| `remodelagem-pela-vps/` | remodelar uma tela pelo fluxo da VPS, com briefs e um exemplo de funcionalidade nova | [README do kit](04_recursos/toolkits/remodelagem-pela-vps/) (32 arquivos, com `briefs/`) |
| `bin/` | kit de comando: `npm run distilla:kit -- listar` mostra todos os kits | `distilla-kit.mjs`, `kits.mjs` |
| `test/` | testes dos kits (fundo limpo, kits) | `kits.test.mjs`, `fundo_limpo.test.mjs` |

### 5.6 Scripts — [04_recursos/ferramentas/](04_recursos/ferramentas/INDICE.md)
Scripts pequenos, sem dependências próprias (usam Node e Python da máquina). Agrupados pelo que fazem:
- **Medir:** `medir-repo.py` (repositório por grep), `medir-qualidade-layout.py` (sinais de layout em páginas públicas), `medir-assinatura-de-marca.py`, `medir-espacos-de-formulario.mjs` (agrupamento por proximidade).
- **Auditar (só leitura):** `auditoria-botoes-campos.py` (botões primários e campos), `auditoria-tabelas-largas.py`, `conferir-links.mjs` (links das tabelas de `04_recursos/links/`), `conferir-indices.mjs` (padrão de índice dos conceitos).
- **Capturar e detectar:** `capturar-telas.mjs` (primeira dobra em 1440×900 e 375×812), `detectar-pilha.js` (cole no console; mostra a pilha e os componentes de uma página).
- **Exemplos de QA de comportamento:** `exemplo-qa-comum.mjs` e os `exemplo-verificar-*.mjs` (formulários, gaveta de filtros, menu, validação e movimento).
- **Gerar índices e mapas:** `gerar-mapa-de-design.mjs` (mapa e grafo dos conceitos, com rodapés), `gerar-indices.mjs` (um `INDICE.md` em cada pasta e as tabelas deste índice mestre), `gerar-manifesto-repos-ref.mjs` (manifesto dos clones), `gerar-lista-videos.mjs` (lista de vídeos estudados).
- **Clones e biblioteca:** `clonar-repos-ref.mjs` (reconstrói `05_terceiros/repos_ref/` a partir do manifesto), `inventariar-biblioteca.py` (inventário de biblioteca de componentes).
- **Outros:** `fichas-google-play.py` (ficha pública de apps), `mcp-aperto-de-mao.mjs` (confere um MCP pelo protocolo), `yt-legendas/` (legendas de vídeo).

### 5.7 MCP, CLI, APIs e links
- **MCP** ([04_recursos/mcp/](04_recursos/mcp/INDICE.md)): [catalogo.md](04_recursos/mcp/catalogo.md) com versão fixa e o uso testado de cada servidor; [mcp.json.exemplo](04_recursos/mcp/mcp.json.exemplo) para copiar a configuração.
- **CLI** ([04_recursos/cli/](04_recursos/cli/INDICE.md)): [README](04_recursos/cli/README.md), uma seção por CLI.
- **APIs** ([04_recursos/apis/](04_recursos/apis/INDICE.md)): [README](04_recursos/apis/README.md), uma seção por API, com endpoint, autenticação, limite e exemplo.
- **Links** ([04_recursos/links/](04_recursos/links/INDICE.md)), um arquivo por tema: [acessibilidade.md](04_recursos/links/acessibilidade.md) · [agentes-mcp-e-ferramentas.md](04_recursos/links/agentes-mcp-e-ferramentas.md) · [componentes.md](04_recursos/links/componentes.md) · [css-e-layout.md](04_recursos/links/css-e-layout.md) · [desempenho.md](04_recursos/links/desempenho.md) · [design-systems.md](04_recursos/links/design-systems.md) · [ecommerce-conversao.md](04_recursos/links/ecommerce-conversao.md) · [formularios-e-seguranca.md](04_recursos/links/formularios-e-seguranca.md) · [grandes-marcas.md](04_recursos/links/grandes-marcas.md) · [inspiracao-visual.md](04_recursos/links/inspiracao-visual.md) · [ux-pesquisa.md](04_recursos/links/ux-pesquisa.md) · [videos-ux.md](04_recursos/links/videos-ux.md) (gerado a partir dos estudos).

### 5.8 Kits de partida — [04_recursos/starter_kit/](04_recursos/starter_kit/INDICE.md)
Dois pontos de partida de landing page, prontos para copiar, seguindo a receita do [tópico 28](03_conhecimento/topicos/28-receita-nova-landing-page.md) e o piso do repositório (acessível, sem JS obrigatório, movimento reduzido, CSP estrita). `vanilla/` não usa framework; `nextjs/` é Next.js. Cada kit tem o seu relato de teste: [04_recursos/starter_kit/TESTADO.md](04_recursos/starter_kit/TESTADO.md) (vanilla) e [04_recursos/starter_kit/nextjs/TESTADO.md](04_recursos/starter_kit/nextjs/TESTADO.md).

### 5.9 Memórias e agente
- [03_conhecimento/memorias/APLICACOES.md](03_conhecimento/memorias/APLICACOES.md): como o conhecimento já foi usado em projetos reais, com o padrão que funcionou (rodadas curtas, repetidas). Os projetos aparecem como estudo de caso.
- [06_agente/especificacao.md](06_agente/especificacao.md): o que o futuro agente de otimização deve fazer (auditar uma tela, medir, decidir com conceito e evidência, iterar). Rascunho; nada foi construído como agente.

### 5.10 Clones de referência — [05_terceiros/repos_ref/](05_terceiros/repos_ref/INDICE.md)
142 clones rasos (e sparse, quando o repositório é grande) de repositórios de terceiros. Ficam **fora do Git**: cada um tem o próprio `.git` e a própria licença. Não recebem índice interno, de propósito: são códigos de terceiros, e a tabela de `05_terceiros/repos_ref/INDICE.md` descreve cada um (tema, licença, commit e onde foi citado).
- **Temas com exemplos:**
  - Acessibilidade: `a11y-dialog`, `focus-trap`, `aria-practices`, `axe-core-npm`.
  - Performance e QA: `lighthouse`, `web-vitals`, `size-limit`, `partytown`.
  - CSS e layout: `modern-css-reset`, `open-props`, `utopia-core-scss`, `tailwindcss`.
  - Componentes React: `shadcn-ui`, `react-bits`, `magicui`, `base-ui`, `ark-ui`, `react-spectrum`.
  - Animação: `motion`, `gsap`, `lenis`, `theatre`, `rive-wasm`.
  - Formulários e dados: `conform`, `tanstack-form`, `tanstack-table`, `nuqs`.
  - Segurança: `dompurify`, `csp-evaluator`, `helmet`, `simplewebauthn`.
- **Licença importa.** A coluna "Licença" de `05_terceiros/repos_ref/INDICE.md` diz o que cada um permite. Exemplos: `agent-skills` não tem licença (só estudo); `animate-ui` tem Commons Clause; `astroship` é AGPL-3.0. Não copie código de clone para um projeto sem conferir essa coluna.

### 5.11 Código de terceiro só local — [05_terceiros/webstar_raw/](05_terceiros/webstar_raw/INDICE.md)
Build do site estudado (web Star Studio). Só para estudo local; o `.gitignore` o exclui do Git e a regra é não redistribuir.

---

## 6. Casos de uso, com exemplos e caminhos

Cada caso mostra quando usar, por onde começar, os recursos que se abrem e a entrega esperada. Os caminhos são relativos a esta pasta, salvo quando começam com `C:\`.

### 6.1 Plano de front-end para uma tela nova (modo `plano`)
- **Quando.** Vai começar uma tela, um site ou um app.
- **Comece por** [DISTILLA.md](DISTILLA.md) §2 (o modo) e §6 (prompt-lens), depois o conceito da primeira dobra: [03_conhecimento/design/conceitos/19-primeira-dobra-e-heroi.md](03_conhecimento/design/conceitos/19-primeira-dobra-e-heroi.md).
- **Recursos.** Os conceitos da tela (`27-acoes-e-affordance`, `29-estados-e-retorno`, `33-toque-e-modos-de-entrada`), [03_conhecimento/topicos/28-receita-nova-landing-page.md](03_conhecimento/topicos/28-receita-nova-landing-page.md) para página pública e [03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md](03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md) para área logada.
- **Entrega.** Plano com direção, componentes, ordem dos geradores, prompts no mini prompt-lens e critério de aceite (DISTILLA.md §9).
- **Exemplo real.** Tela `/inicio` do painel de um cliente, no AureaCustodiaMVP: o plano de polimento está em `C:\dev\AureaCustodiaMVP\docs\polimento\2026-12-17--Melhorias_Paginas\` (roteiro, plano de execução, inventário de botões e prompts para o GPT).

### 6.2 Polimento de uma execução de front-end (modo `polimento`, 5 rodadas)
- **Quando.** Terminou uma tela ou uma frente de front-end. Esse polimento é obrigatório no fim de toda execução (DISTILLA.md §2).
- **Comece por** [DISTILLA.md](DISTILLA.md) §4 (as cinco lentes).
- **Recursos.** Rodada 1: conceitos de hierarquia (`14-hierarquia`) e tokens ([03_conhecimento/topicos/02-design-tokens.md](03_conhecimento/topicos/02-design-tokens.md)). Rodada 2: [03_conhecimento/topicos/05-responsividade-breakpoints-container-queries.md](03_conhecimento/topicos/05-responsividade-breakpoints-container-queries.md) e `capturar-telas.mjs` em 375, 768 e 1440. Rodada 4: [03_conhecimento/topicos/15-reduced-motion.md](03_conhecimento/topicos/15-reduced-motion.md). Rodada 5: [03_conhecimento/topicos/29-checklist-qa-final.md](03_conhecimento/topicos/29-checklist-qa-final.md) e `04_recursos/ferramentas/exemplo-verificar-*.mjs`.
- **Exemplo real.** Relatórios e telas de demandas do sistema IOCUS, em `C:\dev\IOCUS_Park\iocus` (chats "Polimento Distilla | …" de novembro de 2026).

### 6.3 Escolher um componente acessível (diálogo, foco, menu)
- **Comece por** [03_conhecimento/topicos/16-acessibilidade-base.md](03_conhecimento/topicos/16-acessibilidade-base.md) e [02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md](02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md).
- **Clones para ler.** [05_terceiros/repos_ref/a11y-dialog/](05_terceiros/repos_ref/a11y-dialog/) (diálogo), [05_terceiros/repos_ref/focus-trap/](05_terceiros/repos_ref/focus-trap/) (foco preso), [05_terceiros/repos_ref/aria-practices/](05_terceiros/repos_ref/aria-practices/) (padrões ARIA do W3C).
- **Medir.** `05_terceiros/repos_ref/axe-core-npm/` e `04_recursos/ferramentas/exemplo-verificar-menu-details.mjs`.
- **Entrega.** O componente escolhido, com o conceito que realiza e a medição.

### 6.4 Criar uma landing page do zero
- **Comece por** [03_conhecimento/topicos/28-receita-nova-landing-page.md](03_conhecimento/topicos/28-receita-nova-landing-page.md) (receita ponta a ponta).
- **Kit.** [04_recursos/starter_kit/nextjs/](04_recursos/starter_kit/nextjs/INDICE.md) ou [04_recursos/starter_kit/vanilla/](04_recursos/starter_kit/vanilla/INDICE.md), conforme a stack do projeto (tópico 01 decide o modo de renderização).
- **Conferir.** [03_conhecimento/topicos/29-checklist-qa-final.md](03_conhecimento/topicos/29-checklist-qa-final.md), [03_conhecimento/topicos/20-seo-metadata-jsonld-sitemap.md](03_conhecimento/topicos/20-seo-metadata-jsonld-sitemap.md) e o [tópico 17](03_conhecimento/topicos/17-performance-carga-codesplitting.md).

### 6.5 Medir a performance de uma página
- **Comece por** [03_conhecimento/topicos/26-medicao-lighthouse-webvitals-orcamento.md](03_conhecimento/topicos/26-medicao-lighthouse-webvitals-orcamento.md) (orçamento e leitura dos números).
- **Clones.** [05_terceiros/repos_ref/lighthouse/](05_terceiros/repos_ref/lighthouse/), [05_terceiros/repos_ref/web-vitals/](05_terceiros/repos_ref/web-vitals/), [05_terceiros/repos_ref/size-limit/](05_terceiros/repos_ref/size-limit/) (peso de JS no build).
- **Links e APIs.** [04_recursos/links/desempenho.md](04_recursos/links/desempenho.md) (suporte de navegador e medição) e [04_recursos/apis/README.md](04_recursos/apis/README.md) (métrica de campo).
- **Regra de medição.** Números medidos em navegador embutido são ordem de grandeza, não Lighthouse (coluna de confiança em [03_conhecimento/topicos/30](03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md)).

### 6.6 Gerar uma peça visual (imagem parada ou loop)
- **Comece por** [04_recursos/toolkits/geracao-de-imagens/README.md](04_recursos/toolkits/geracao-de-imagens/README.md) §0 (qual gerador para qual peça) e [MODELOS_DE_PROMPT.md](04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md) (um modelo por tipo de peça).
- **Passo a passo resumido.** Escreva o prompt nos oito blocos do mini prompt-lens (§3.5) → gere no gerador da faixa certa (§3.4) → baixe o original com `baixar_gerado.sh` → trate com `imagem_para_web.sh` e `recortar_fundo.sh` → vetorize o que virar ícone com `vetorizar.py` → confira a resolução máxima no arquivo.
- **Navegador.** A rotina de uso do ChatGPT, do Gemini e do Grok está em [04_recursos/toolkits/geracao-de-imagens/navegador.md](04_recursos/toolkits/geracao-de-imagens/navegador.md) (anexar, enviar, baixar o original).

### 6.7 Ícones vetoriais a partir de uma peça
- **Comece por** [04_recursos/toolkits/nano-banana-antigravity/README.md](04_recursos/toolkits/nano-banana-antigravity/README.md) (Antigravity com Nano Banana) e [04_recursos/toolkits/sistema-de-ilustracao/README.md](04_recursos/toolkits/sistema-de-ilustracao/README.md).
- **Conferir o SVG.** `04_recursos/toolkits/sistema-de-ilustracao/auditar_svg.py` confere o arquivo antes de entrar num projeto com CSP estrita e acessibilidade: bloqueia script, atributos `on*`, `style` inline e `href` externo; com `--icone`, aplica as regras de conjunto de ícones (mesmo viewBox, traço único, `currentColor`, poucos nós).

### 6.8 Escrever um texto de site ou landing
- **Comece por** [03_conhecimento/copy/README.md](03_conhecimento/copy/README.md) → o índice da subpasta certa: títulos e ganchos (`03-titulos-e-ganchos/`), oferta e objeções (`05-oferta-e-objecoes/`), microcopy (`06-microcopy-e-interface/`).
- **Conceitos.** `49` a `61` (copy e conversão), em [03_conhecimento/copy/CONCEITOS.md](03_conhecimento/copy/CONCEITOS.md).
- **Revisar.** `07-checklists-e-revisao/` antes de entregar.

### 6.9 Estudar um vídeo de UX (sem guardar transcrição)
- **Comece por** [04_recursos/toolkits/estudo-de-videos/README.md](04_recursos/toolkits/estudo-de-videos/README.md). Leve antes de pesado: metadados → legenda (na VM, se bloquear) → quadros só de um trecho → resumo próprio (regra do RITUAIS §2, F1).
- **Onde o resumo vai.** `02_estudos/05_videos-ux/` (o estudo) e [04_recursos/links/videos-ux.md](04_recursos/links/videos-ux.md) (a lista de vídeos).

### 6.10 Escolher uma biblioteca de componentes
- **Comece por** [02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md](02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md) e [02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md](02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md).
- **Comparar.** [04_recursos/links/componentes.md](04_recursos/links/componentes.md) e [03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md](03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md).
- **Antes de usar.** Confira a licença em `05_terceiros/repos_ref/INDICE.md`, o tema de cada clone e `04_recursos/ferramentas/inventariar-biblioteca.py` (se for biblioteca de componentes).

### 6.11 Auditar um código de projeto (só leitura)
- **Recursos.** `04_recursos/ferramentas/auditoria-botoes-campos.py` (botões primários por tela e campos) e `04_recursos/ferramentas/auditoria-tabelas-largas.py` (tabelas com colunas demais e células com muitas ações). Os dois só leem: não alteram o projeto.
- **Exemplo.** Auditar as telas de `C:\dev\AureaCustodiaMVP\src` antes de polir: o resultado mostra quais telas têm mais de um botão primário.

### 6.12 Remodelar uma tela pela VPS
- **Comece por** [04_recursos/toolkits/remodelagem-pela-vps/](04_recursos/toolkits/remodelagem-pela-vps/) (README do kit, briefs e o exemplo de funcionalidade nova em `funcionalidade-nova/`).

### 6.13 Checar um MCP ou uma CLI antes de usar
- **MCP.** [04_recursos/mcp/catalogo.md](04_recursos/mcp/catalogo.md) diz o que cada um faz, a versão testada e a ressalva. `04_recursos/ferramentas/mcp-aperto-de-mao.mjs` lista as ferramentas do servidor pelo protocolo.
- **CLI.** [04_recursos/cli/README.md](04_recursos/cli/README.md) diz o comando que funcionou e a armadilha.
- **Regra de versão.** Versão com pelo menos duas semanas e flags de coleta desligadas (AGENTS.md, Regras).

### 6.14 Pesquisar um repositório novo
- **Comece por** [01_metodo/METODO_DE_PESQUISA.md](01_metodo/METODO_DE_PESQUISA.md) §5. Mede com `04_recursos/ferramentas/medir-repo.py`, clona o repositório em `05_terceiros/repos_ref/<nome>` (raso, e sparse se for grande) e depois regenera o manifesto com `04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs`. Em outra máquina, `04_recursos/ferramentas/clonar-repos-ref.mjs` reconstrói a pasta a partir do manifesto.
- **Computação pesada.** Clonar e medir em lote vai para a VM do Colab (`04_recursos/toolkits/pesquisa-na-vm/`), não para a máquina local (RITUAIS §4).

### 6.15 Um projeto de cliente que recebe o método
- **O que vale.** O método e os conceitos são gerais. O projeto usa a própria marca e o próprio brandbook; a regra do projeto vence.
- **Exemplo real.** O polimento do Real Olímpico (AUREA CUSTODIA LTDA) usa `C:\dev\AureaCustodiaMVP\docs\marca\BRANDBOOK_REAL_OLIMPICO.md` como fonte de marca e `C:\dev\AureaCustodiaMVP\docs\polimento\LEITURA_DISTILLA.tsv` como prova de leitura do método.
- **Cuidado.** Nada de dado do cliente nesta pasta. Código de terceiro (`05_terceiros/repos_ref/`, `05_terceiros/webstar_raw/`) não entra em repositório de cliente (`.gitignore` e licença).

---

## 7. Nossos sistemas e onde o Distilla aparece

| Projeto | Caminho | O que há ali com relação ao Distilla |
|---|---|---|
| Sintetica (painel A2A) | `C:\dev\Sintetica` | agente em `services\agente\src\distilla`; emblema e Vega em `packages\vega\src\distilla`; ativos em `assets-src\distilla`; mini método e Prompt-Lens completo em `continuidade\multi_agent_continuity\02_PROMPT_LENS.md`; esta pasta em `agentes\distilla` (original) e `agentes\distilla-reorganizacao` (cópia) |
| Real Olímpico (AUREA CUSTODIA LTDA) | `C:\dev\AureaCustodiaMVP` | polimento de tela com o Distilla: `docs\polimento\` (README, `LEITURA_DISTILLA.tsv`, `MD_EXECUCAO_RODADA_DEZ2026.md`, pasta `2026-12-17--Melhorias_Paginas\`) e brandbook em `docs\marca\` |
| IOCUS | `C:\dev\IOCUS_Park\iocus` | chats de polimento com o Distilla (relatórios e telas de demandas, nov/2026) |
| Franco Leilões | `C:\dev\franco_leiloes` | pasta `docs\10_visualizacao\distilla` (existe; conteúdo não conferido nesta reorganização); chats "Franco Leilões \| Polimento \| Distilla e Execução" |
| K2CON | `C:\dev\K2CON` | landing pages em worktrees (`.claude\worktrees\`); a regra de não reutilizar `05_terceiros/webstar_raw/` e `05_terceiros/repos_ref/` em repositório de cliente vale aqui |
| VEGA | `C:\dev\VEGA` | Vega novo, em estudo; o Vega que chama o Distilla é o do painel (`packages\vega`) |
| aprendizado-frontend | `C:\dev\aprendizado_frontend` | repositório de origem do Distilla; foi fundido no painel em 2026-10-29 com o histórico. Mantém o `.git` próprio e não foi copiado para esta pasta |

---

## 8. Histórico: clones baixados pelo chat da Aurea

O chat **"Polimento | Plataforma + Admin | Distilla"** (pasta de trabalho `C:\dev\AureaCustodiaMVP`) baixou cópias dos repositórios listados no Distilla. Onde ele baixou:

- **Destino.** `C:\dev\Sintetica\agentes\distilla\repos_ref\`, a própria `05_terceiros/repos_ref/` da pasta original. Foram 142 clones, todos com `.git`. Os clones têm data de criação de 17/12/2026, entre 21:03 e 21:14, e saíram do `04_recursos/ferramentas/clonar-repos-ref.mjs` rodado a partir da pasta do Distilla.
- **Prova.** O log da clonagem está na pasta de trabalho desse chat: `C:\Users\Gabriel\AppData\Local\Temp\claude\s\620581498226\scratchpad\clonagem.log` (primeira rodada) e `retomada.log` (o clone de `shadcn-ui`, refeito porque a primeira tentativa falhou com o manifesto corrompido na coluna sparse).
- **Não estão na pasta do projeto.** Não encontrei clone dos repositórios do Distilla dentro de `C:\dev\AureaCustodiaMVP`. As pastas com `.git` lá são worktrees do próprio projeto (`.claude\worktrees\`), e os pacotes em `node_modules` (como `dompurify`, `sharp` e `vitest`) não têm `.git`: são dependências do projeto.
- **Como está organizado agora.** A cópia reorganizada (`agentes/distilla-reorganizacao/`) já traz os 142 clones em `05_terceiros/repos_ref/`, sem alteração. O índice de `05_terceiros/repos_ref/INDICE.md` organiza cada um por tema, licença e commit, e a seção 5.10 deste índice resume os temas.
- **Ponto de atenção.** O manifesto tem linhas de `shadcn-ui` com caminhos do Git Bash na coluna sparse (`C:/Program Files/Git/...`). Não edite à mão: regenere com `04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs` numa máquina sem essa conversão (o próprio chat registrou isso em `C:\dev\AureaCustodiaMVP\docs\polimento\2026-12-17--Melhorias_Paginas\00_RECURSOS_MCP_E_REPOSITORIOS.md`).

---

## 9. Como manter este índice

| Quando | Comando |
|---|---|
| Criou ou moveu uma pasta ou arquivo | `node 04_recursos/ferramentas/gerar-indices.mjs` (regenera os `INDICE.md` e as tabelas automáticas desta página) |
| Conferir se os índices estão em dia | `node 04_recursos/ferramentas/gerar-indices.mjs --conferir` |
| Conferir a estrutura dos índices (cada pasta cita os seus itens e sobe ao pai) | `node 04_recursos/ferramentas/conferir-indices.mjs` |
| Clonou ou atualizou clones em `05_terceiros/repos_ref/` | `node 04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs` (regenera o `MANIFESTO.md` a partir dos clones no disco) |
| Mudou algum estudo numerado de `02_estudos/` que cita vídeo | `node 04_recursos/ferramentas/gerar-lista-videos.mjs` (regenera `04_recursos/links/videos-ux.md`) |
| Mexeu em conceito ou docs numerados | `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` |
| Mexeu em links de uma tabela | `node 04_recursos/ferramentas/conferir-links.mjs 04_recursos/links/<arquivo>.md` |

O gerador de índices escreve só o que é automático: a descrição de cada arquivo (o título do documento ou o primeiro comentário do script) e a tabela de cada pasta. O texto que explica cada pasta, e a seção 6 deste índice, são escritos à mão. Quando uma pasta nova surgir, adicione a explicação dela em `FOLDER_TEXT` dentro de `04_recursos/ferramentas/gerar-indices.mjs` e a linha em §2.

---

## 10. O que mudou nesta reorganização

### 10.1 Primeira etapa: documentos e índices

Movimentos feitos na cópia (`agentes/distilla-reorganizacao/`); a original não foi alterada:

- **Para `01_metodo/`:** `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md`, `PROMPT_ORQUESTRADOR.md`, `DRIVE.md`, e as pastas `continuidade/`, `instrucoes/` e `docs/`.
- **Para `02_estudos/`:** os 35 documentos numerados, por tema (seção 12).
- **Ficaram na raiz:** [AGENTS.md](AGENTS.md), [CARTILHA.md](CARTILHA.md), [CLAUDE.md](CLAUDE.md), [DISTILLA.md](DISTILLA.md), [MANIFESTO.md](MANIFESTO.md), [README.md](README.md), [RITUAIS.md](RITUAIS.md) e este índice. Eles são a porta de entrada de qualquer agente.
- **Links.** Cada link relativo entre documentos foi reescrito para o novo endereço: 5.552 links internos conferidos, e só 1 quebrado, que já existia na original (um `url` de exemplo em `04_recursos/links/README.md`).
- **Gerador de mapa de design.** Quatro trechos de `04_recursos/ferramentas/gerar-mapa-de-design.mjs` passaram a achar os documentos em `02_estudos/` e a gravar o caminho novo nos rodapés e nas ligações. A conferência `--conferir --rodapes` voltou a passar: 35 de 35 documentos, 1.514 ligações, zero pendências.
- **Novo.** `04_recursos/ferramentas/gerar-indices.mjs` e os 78 `INDICE.md`.
- **Não mexido.** O conteúdo dos documentos (além dos links), os clones de `05_terceiros/repos_ref/` e o código de `05_terceiros/webstar_raw/`.

Tabela completa, antes → agora (gerada a partir do mapa de movimentos):

<!-- MOVIMENTOS:INI -->
| Antes (na Distilla original) | Agora (na cópia reorganizada) |
|---|---|
| `METODO_DE_PESQUISA.md` | `01_metodo/METODO_DE_PESQUISA.md` |
| `PLANO_DE_RODADAS.md` | `01_metodo/PLANO_DE_RODADAS.md` |
| `PROMPT_ORQUESTRADOR.md` | `01_metodo/PROMPT_ORQUESTRADOR.md` |
| `DRIVE.md` | `01_metodo/DRIVE.md` |
| `continuidade` | `01_metodo/continuidade` |
| `instrucoes` | `01_metodo/instrucoes` |
| `docs` | `01_metodo/docs` |
| `01_sintetica_arquitetura.md` | `02_estudos/01_sintese-e-comparativos/01_sintetica_arquitetura.md` |
| `03_comparativo.md` | `02_estudos/01_sintese-e-comparativos/03_comparativo.md` |
| `09_sintetica_aprofundado.md` | `02_estudos/01_sintese-e-comparativos/09_sintetica_aprofundado.md` |
| `35_licoes_aplicacao_rodadas_5_6.md` | `02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md` |
| `04_receitas_e_snippets.md` | `02_estudos/02_fundamentos-e-receitas/04_receitas_e_snippets.md` |
| `34_apostilas_design_grafico_e_malha.md` | `02_estudos/02_fundamentos-e-receitas/34_apostilas_design_grafico_e_malha.md` |
| `02_webstar_analise.md` | `02_estudos/03_sites-e-marcas/02_webstar_analise.md` |
| `06_webstar_runtime_medido.md` | `02_estudos/03_sites-e-marcas/06_webstar_runtime_medido.md` |
| `07_webstar_codigo_profundo.md` | `02_estudos/03_sites-e-marcas/07_webstar_codigo_profundo.md` |
| `12_webstar_chunks_lazy_resolvidos.md` | `02_estudos/03_sites-e-marcas/12_webstar_chunks_lazy_resolvidos.md` |
| `17_sites_e_repos_similares_estudados.md` | `02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md` |
| `20_mais_sites_e_repos_estudados.md` | `02_estudos/03_sites-e-marcas/20_mais_sites_e_repos_estudados.md` |
| `05_repositorios_referencia.md` | `02_estudos/04_repositorios/05_repositorios_referencia.md` |
| `08_repositorios_estudados.md` | `02_estudos/04_repositorios/08_repositorios_estudados.md` |
| `10_repos_design_responsivo_css.md` | `02_estudos/04_repositorios/10_repos_design_responsivo_css.md` |
| `11_repos_frontend_leve_performance.md` | `02_estudos/04_repositorios/11_repos_frontend_leve_performance.md` |
| `13_lacunas_repos_a11y_scroll_browsers.md` | `02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md` |
| `14_lacunas_repos_seguranca_seo_tooling.md` | `02_estudos/04_repositorios/14_lacunas_repos_seguranca_seo_tooling.md` |
| `22_mais_repos_e_links_estudados.md` | `02_estudos/04_repositorios/22_mais_repos_e_links_estudados.md` |
| `23_mais_repos_e_links_estudados_r4.md` | `02_estudos/04_repositorios/23_mais_repos_e_links_estudados_r4.md` |
| `18_videos_ux_estudados.md` | `02_estudos/05_videos-ux/18_videos_ux_estudados.md` |
| `21_mais_videos_ux_estudados.md` | `02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md` |
| `24_mais_videos_ux_estudados_r3.md` | `02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md` |
| `26_rodada5_videos.md` | `02_estudos/05_videos-ux/26_rodada5_videos.md` |
| `28_rodada6_videos.md` | `02_estudos/05_videos-ux/28_rodada6_videos.md` |
| `30_rodada7_videos.md` | `02_estudos/05_videos-ux/30_rodada7_videos.md` |
| `31_rodada8_videos.md` | `02_estudos/05_videos-ux/31_rodada8_videos.md` |
| `15_templates_landing_estudados.md` | `02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md` |
| `16_shadcn_reactbits_layers_estudados.md` | `02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md` |
| `19_mcps_clis_skills_testados.md` | `02_estudos/06_componentes-e-ferramentas/19_mcps_clis_skills_testados.md` |
| `33_bibliotecas_componentes_cli_mcp.md` | `02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md` |
| `25_rodada5_repos_links_sites_apps.md` | `02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md` |
| `27_rodada6_repos_links_sites_apps.md` | `02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md` |
| `29_rodada7_repos_links_sites_apps.md` | `02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md` |
| `32_rodada8_links_sites_apps.md` | `02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md` |
<!-- MOVIMENTOS:FIM -->

**Para atualizar fora desta pasta:** a skill `distilla-leitura-integral` ainda manda ler os 46 `.md` da raiz. Ela fica fora desta pasta; a leitura correta é: este índice, depois `01_metodo/`, depois `02_estudos/` conforme o caso.

### 10.2 Segunda etapa: agrupamento por tema

As pastas de conhecimento e de recurso que estavam na raiz foram para os seis grupos numerados. Movimentos feitos na cópia:

| Antes (primeira etapa) | Agora |
|---|---|
| `design/` | `03_conhecimento/design/` |
| `topicos/` | `03_conhecimento/topicos/` |
| `copy/` | `03_conhecimento/copy/` |
| `memorias/` | `03_conhecimento/memorias/` |
| `toolkits/` | `04_recursos/toolkits/` |
| `starter_kit/` | `04_recursos/starter_kit/` |
| `ferramentas/` | `04_recursos/ferramentas/` |
| `mcp/` | `04_recursos/mcp/` |
| `cli/` | `04_recursos/cli/` |
| `apis/` | `04_recursos/apis/` |
| `links/` | `04_recursos/links/` |
| `repos_ref/` | `05_terceiros/repos_ref/` |
| `webstar_raw/` | `05_terceiros/webstar_raw/` |
| `agente/` | `06_agente/` |

**O que mudou junto.**
- **Links e textos.** Na reescrita da segunda etapa, foram atualizados 1.570 links relativos e 2.867 caminhos escritos em texto (comandos, tabelas e crases) nos documentos.
- **Scripts.** `gerar-mapa-de-design.mjs`, `gerar-indices.mjs`, `conferir-indices.mjs`, `conferir-links.mjs`, `clonar-repos-ref.mjs` e `gerar-manifesto-repos-ref.mjs` leem os novos caminhos. `gerar-manifesto-repos-ref.mjs` e `gerar-lista-videos.mjs` passaram a achar os estudos em `02_estudos/<tema>/`. O `gerar-lista-videos.mjs` estava quebrado desde a primeira etapa, porque ainda lia a raiz. Os scripts de medição, captura e kits tiveram o caminho trocado em comentários e exemplos de uso. `kits.mjs`, `distilla-kit.mjs` e `kits.test.mjs` não mudaram: usam chaves lógicas (`ferramentas/nome`) que o próprio kit resolve, não caminhos.
- **`.gitignore`.** A regra dos clones (`repos_ref/*`) aponta agora para `05_terceiros/repos_ref/*`. Sem essa troca, os 142 clones (cerca de 3 GB) deixariam de ser ignorados. `webstar_raw/` não muda: a regra não tem barra e vale em qualquer pasta.
- **Índices.** Os seis grupos têm `INDICE.md`, e as pastas da cópia somam 82 índices.

**Conferido nesta etapa.**
- Checador de índices (`conferir-indices.mjs`): 82 pastas, 0 falhas.
- Mapa de design (`gerar-mapa-de-design.mjs --conferir --rodapes`): 64 conceitos, 36 de 36 tópicos, 35 de 35 documentos, 142 de 142 clones, 1.514 ligações, 0 pendências.
- Links internos: 6.894 conferidos, 1 quebrado, o mesmo que já existia na original (um `url` de exemplo em `04_recursos/links/README.md`).
- `gerar-lista-videos.mjs`, rodado na cópia: 171 vídeos, igual à lista da original.
- `gerar-manifesto-repos-ref.mjs`, rodado na cópia: o `MANIFESTO.md` regenerado difere do original em 103 linhas de clone, com commit e data. O original foi gerado em 24/10 e os clones em disco avançaram depois; em 4 clones conferidos, o commit é o mesmo nas duas pastas. O original não foi alterado; o `MANIFESTO.md` da cópia é o regenerado.
- Testes dos kits (`kits.test.mjs`): 2 de 2.
- Sintaxe dos scripts alterados (`.mjs`, `.js`, `.py`, `.sh`): válida. Só a sintaxe foi verificada nos que não rodaram.

**Não rodado nesta etapa.** `conferir-links.mjs` (faz pedidos HTTP a cada link), `clonar-repos-ref.mjs` (clona pela rede), os `medir-*` e a captura de telas (precisam de navegador ou da VM) e `inventariar-biblioteca.py` (precisa da VM do Colab). Estão corrigidos e sintaticamente válidos, mas não foram executados.

### 10.3 Método principal incorporado

O método de três fases que o Gabriel descreveu (Plano de Design, Plano de Execução, Execução) está em [01_metodo/METODO_PRINCIPAL.md](01_metodo/METODO_PRINCIPAL.md) e resumido na seção 3.0. Ele não altera os documentos de modo, o `DISTILLA.md` nem a base do agente, que continuam como estavam. Decisão: 5 rodadas de polimento, igual ao `DISTILLA.md` (§4). O Gabriel escolheu 5 em 17/12/2026; a descrição original do método falava em 4.

---

## 11. Índice de todas as pastas

Cada pasta abaixo tem um `INDICE.md` com o que ela é, as subpastas e uma linha por arquivo. Exceção: dentro dos clones de `05_terceiros/repos_ref/` não há índice interno (ver seção 5.10).

<!-- MAPA:INI -->
- [`01_metodo/`](01_metodo/INDICE.md) — 58 arquivo(s)
  - [`01_metodo/continuidade/`](01_metodo/continuidade/INDICE.md) — 6 arquivo(s)
  - [`01_metodo/docs/`](01_metodo/docs/INDICE.md) — 32 arquivo(s)
    - [`01_metodo/docs/diario/`](01_metodo/docs/diario/INDICE.md) — 31 arquivo(s)
      - [`01_metodo/docs/diario/execucoes/`](01_metodo/docs/diario/execucoes/INDICE.md) — 30 arquivo(s)
  - [`01_metodo/instrucoes/`](01_metodo/instrucoes/INDICE.md) — 8 arquivo(s)
  - [`01_metodo/modelos/`](01_metodo/modelos/INDICE.md) — 7 arquivo(s)
- [`02_estudos/`](02_estudos/INDICE.md) — 35 arquivo(s)
  - [`02_estudos/01_sintese-e-comparativos/`](02_estudos/01_sintese-e-comparativos/INDICE.md) — 4 arquivo(s)
  - [`02_estudos/02_fundamentos-e-receitas/`](02_estudos/02_fundamentos-e-receitas/INDICE.md) — 2 arquivo(s)
  - [`02_estudos/03_sites-e-marcas/`](02_estudos/03_sites-e-marcas/INDICE.md) — 6 arquivo(s)
  - [`02_estudos/04_repositorios/`](02_estudos/04_repositorios/INDICE.md) — 8 arquivo(s)
  - [`02_estudos/05_videos-ux/`](02_estudos/05_videos-ux/INDICE.md) — 7 arquivo(s)
  - [`02_estudos/06_componentes-e-ferramentas/`](02_estudos/06_componentes-e-ferramentas/INDICE.md) — 4 arquivo(s)
  - [`02_estudos/07_rodadas-5-a-8/`](02_estudos/07_rodadas-5-a-8/INDICE.md) — 4 arquivo(s)
- [`03_conhecimento/`](03_conhecimento/INDICE.md) — 158 arquivo(s)
  - [`03_conhecimento/copy/`](03_conhecimento/copy/INDICE.md) — 37 arquivo(s)
    - [`03_conhecimento/copy/01-fundamentos/`](03_conhecimento/copy/01-fundamentos/INDICE.md) — 5 arquivo(s)
    - [`03_conhecimento/copy/02-estruturas-e-formulas/`](03_conhecimento/copy/02-estruturas-e-formulas/INDICE.md) — 5 arquivo(s)
    - [`03_conhecimento/copy/03-titulos-e-ganchos/`](03_conhecimento/copy/03-titulos-e-ganchos/INDICE.md) — 3 arquivo(s)
    - [`03_conhecimento/copy/04-historias-e-engenharia-social/`](03_conhecimento/copy/04-historias-e-engenharia-social/INDICE.md) — 4 arquivo(s)
    - [`03_conhecimento/copy/05-oferta-e-objecoes/`](03_conhecimento/copy/05-oferta-e-objecoes/INDICE.md) — 3 arquivo(s)
    - [`03_conhecimento/copy/06-microcopy-e-interface/`](03_conhecimento/copy/06-microcopy-e-interface/INDICE.md) — 3 arquivo(s)
    - [`03_conhecimento/copy/07-checklists-e-revisao/`](03_conhecimento/copy/07-checklists-e-revisao/INDICE.md) — 4 arquivo(s)
    - [`03_conhecimento/copy/08-por-fonte/`](03_conhecimento/copy/08-por-fonte/INDICE.md) — 5 arquivo(s)
    - [`03_conhecimento/copy/ferramentas/`](03_conhecimento/copy/ferramentas/INDICE.md) — 2 arquivo(s)
  - [`03_conhecimento/design/`](03_conhecimento/design/INDICE.md) — 82 arquivo(s)
    - [`03_conhecimento/design/conceitos/`](03_conhecimento/design/conceitos/INDICE.md) — 65 arquivo(s)
    - [`03_conhecimento/design/familias/`](03_conhecimento/design/familias/INDICE.md) — 9 arquivo(s)
  - [`03_conhecimento/memorias/`](03_conhecimento/memorias/INDICE.md) — 2 arquivo(s)
  - [`03_conhecimento/topicos/`](03_conhecimento/topicos/INDICE.md) — 37 arquivo(s)
- [`04_recursos/`](04_recursos/INDICE.md) — 211 arquivo(s)
  - [`04_recursos/apis/`](04_recursos/apis/INDICE.md) — 1 arquivo(s)
  - [`04_recursos/cli/`](04_recursos/cli/INDICE.md) — 1 arquivo(s)
  - [`04_recursos/ferramentas/`](04_recursos/ferramentas/INDICE.md) — 35 arquivo(s)
    - [`04_recursos/ferramentas/yt-legendas/`](04_recursos/ferramentas/yt-legendas/INDICE.md) — 9 arquivo(s)
  - [`04_recursos/links/`](04_recursos/links/INDICE.md) — 13 arquivo(s)
  - [`04_recursos/mcp/`](04_recursos/mcp/INDICE.md) — 3 arquivo(s)
  - [`04_recursos/starter_kit/`](04_recursos/starter_kit/INDICE.md) — 65 arquivo(s)
    - [`04_recursos/starter_kit/nextjs/`](04_recursos/starter_kit/nextjs/INDICE.md) — 48 arquivo(s)
      - [`04_recursos/starter_kit/nextjs/app/`](04_recursos/starter_kit/nextjs/app/INDICE.md) — 12 arquivo(s)
        - [`04_recursos/starter_kit/nextjs/app/api/`](04_recursos/starter_kit/nextjs/app/api/INDICE.md) — 3 arquivo(s)
          - [`04_recursos/starter_kit/nextjs/app/api/contact/`](04_recursos/starter_kit/nextjs/app/api/contact/INDICE.md) — 2 arquivo(s)
      - [`04_recursos/starter_kit/nextjs/components/`](04_recursos/starter_kit/nextjs/components/INDICE.md) — 19 arquivo(s)
        - [`04_recursos/starter_kit/nextjs/components/sections/`](04_recursos/starter_kit/nextjs/components/sections/INDICE.md) — 8 arquivo(s)
        - [`04_recursos/starter_kit/nextjs/components/ui/`](04_recursos/starter_kit/nextjs/components/ui/INDICE.md) — 8 arquivo(s)
      - [`04_recursos/starter_kit/nextjs/lib/`](04_recursos/starter_kit/nextjs/lib/INDICE.md) — 5 arquivo(s)
      - [`04_recursos/starter_kit/nextjs/styles/`](04_recursos/starter_kit/nextjs/styles/INDICE.md) — 3 arquivo(s)
    - [`04_recursos/starter_kit/vanilla/`](04_recursos/starter_kit/vanilla/INDICE.md) — 15 arquivo(s)
      - [`04_recursos/starter_kit/vanilla/css/`](04_recursos/starter_kit/vanilla/css/INDICE.md) — 4 arquivo(s)
      - [`04_recursos/starter_kit/vanilla/js/`](04_recursos/starter_kit/vanilla/js/INDICE.md) — 9 arquivo(s)
  - [`04_recursos/toolkits/`](04_recursos/toolkits/INDICE.md) — 93 arquivo(s)
    - [`04_recursos/toolkits/bin/`](04_recursos/toolkits/bin/INDICE.md) — 2 arquivo(s)
    - [`04_recursos/toolkits/direcao-de-design/`](04_recursos/toolkits/direcao-de-design/INDICE.md) — 7 arquivo(s)
      - [`04_recursos/toolkits/direcao-de-design/skills/`](04_recursos/toolkits/direcao-de-design/skills/INDICE.md) — 3 arquivo(s)
        - [`04_recursos/toolkits/direcao-de-design/skills/revisao-de-design/`](04_recursos/toolkits/direcao-de-design/skills/revisao-de-design/INDICE.md) — 2 arquivo(s)
    - [`04_recursos/toolkits/estudo-de-videos/`](04_recursos/toolkits/estudo-de-videos/INDICE.md) — 5 arquivo(s)
    - [`04_recursos/toolkits/geracao-de-imagens/`](04_recursos/toolkits/geracao-de-imagens/INDICE.md) — 17 arquivo(s)
      - [`04_recursos/toolkits/geracao-de-imagens/antigravity/`](04_recursos/toolkits/geracao-de-imagens/antigravity/INDICE.md) — 8 arquivo(s)
        - [`04_recursos/toolkits/geracao-de-imagens/antigravity/rules/`](04_recursos/toolkits/geracao-de-imagens/antigravity/rules/INDICE.md) — 2 arquivo(s)
        - [`04_recursos/toolkits/geracao-de-imagens/antigravity/skills/`](04_recursos/toolkits/geracao-de-imagens/antigravity/skills/INDICE.md) — 3 arquivo(s)
          - [`04_recursos/toolkits/geracao-de-imagens/antigravity/skills/assets-web/`](04_recursos/toolkits/geracao-de-imagens/antigravity/skills/assets-web/INDICE.md) — 2 arquivo(s)
        - [`04_recursos/toolkits/geracao-de-imagens/antigravity/workflows/`](04_recursos/toolkits/geracao-de-imagens/antigravity/workflows/INDICE.md) — 2 arquivo(s)
    - [`04_recursos/toolkits/nano-banana-antigravity/`](04_recursos/toolkits/nano-banana-antigravity/INDICE.md) — 9 arquivo(s)
      - [`04_recursos/toolkits/nano-banana-antigravity/prompts/`](04_recursos/toolkits/nano-banana-antigravity/prompts/INDICE.md) — 8 arquivo(s)
    - [`04_recursos/toolkits/pesquisa-na-vm/`](04_recursos/toolkits/pesquisa-na-vm/INDICE.md) — 10 arquivo(s)
      - [`04_recursos/toolkits/pesquisa-na-vm/agente/`](04_recursos/toolkits/pesquisa-na-vm/agente/INDICE.md) — 2 arquivo(s)
      - [`04_recursos/toolkits/pesquisa-na-vm/medidas/`](04_recursos/toolkits/pesquisa-na-vm/medidas/INDICE.md) — 2 arquivo(s)
    - [`04_recursos/toolkits/remodelagem-pela-vps/`](04_recursos/toolkits/remodelagem-pela-vps/INDICE.md) — 32 arquivo(s)
      - [`04_recursos/toolkits/remodelagem-pela-vps/briefs/`](04_recursos/toolkits/remodelagem-pela-vps/briefs/INDICE.md) — 6 arquivo(s)
      - [`04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/`](04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/INDICE.md) — 24 arquivo(s)
        - [`04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/briefs/`](04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/briefs/INDICE.md) — 5 arquivo(s)
        - [`04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/eventos-6-paginas/`](04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/eventos-6-paginas/INDICE.md) — 16 arquivo(s)
          - [`04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/eventos-6-paginas/nfc/`](04_recursos/toolkits/remodelagem-pela-vps/funcionalidade-nova/eventos-6-paginas/nfc/INDICE.md) — 3 arquivo(s)
    - [`04_recursos/toolkits/sistema-de-ilustracao/`](04_recursos/toolkits/sistema-de-ilustracao/INDICE.md) — 7 arquivo(s)
      - [`04_recursos/toolkits/sistema-de-ilustracao/prompts/`](04_recursos/toolkits/sistema-de-ilustracao/prompts/INDICE.md) — 5 arquivo(s)
    - [`04_recursos/toolkits/test/`](04_recursos/toolkits/test/INDICE.md) — 2 arquivo(s)
- [`05_terceiros/`](05_terceiros/INDICE.md) — 24 arquivo(s)
  - [`05_terceiros/repos_ref/`](05_terceiros/repos_ref/INDICE.md) — 2 arquivo(s)
  - [`05_terceiros/webstar_raw/`](05_terceiros/webstar_raw/INDICE.md) — 22 arquivo(s)
    - [`05_terceiros/webstar_raw/assets/`](05_terceiros/webstar_raw/assets/INDICE.md) — 18 arquivo(s)
- [`06_agente/`](06_agente/INDICE.md) — 2 arquivo(s)
<!-- MAPA:FIM -->

---

## 12. Estudos numerados (02_estudos)

<!-- ESTUDOS:INI -->
| Nº | Título do estudo | Tema (pasta) | Arquivo |
|---|---|---|---|
| 01 | 01 — Arquitetura de front-end do site Sintetica (resumo aprendido) | [01_sintese-e-comparativos/](02_estudos/01_sintese-e-comparativos/INDICE.md) | [01_sintetica_arquitetura.md](02_estudos/01_sintese-e-comparativos/01_sintetica_arquitetura.md) |
| 03 | 03 — Comparativo: Sintetica x Web Star (versão aprofundada) | [01_sintese-e-comparativos/](02_estudos/01_sintese-e-comparativos/INDICE.md) | [03_comparativo.md](02_estudos/01_sintese-e-comparativos/03_comparativo.md) |
| 09 | 09 — Sintetica aprofundado (componentes, rotas, dívidas técnicas) | [01_sintese-e-comparativos/](02_estudos/01_sintese-e-comparativos/INDICE.md) | [09_sintetica_aprofundado.md](02_estudos/01_sintese-e-comparativos/09_sintetica_aprofundado.md) |
| 35 | 35 — Lições medidas ao aplicar as rodadas 5 e 6 num produto real (Next.js App Router + RSC + Vercel) | [01_sintese-e-comparativos/](02_estudos/01_sintese-e-comparativos/INDICE.md) | [35_licoes_aplicacao_rodadas_5_6.md](02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md) |
| 04 | 04 — Receitas e snippets (reescritos por mim a partir do que o Web Star faz) | [02_fundamentos-e-receitas/](02_estudos/02_fundamentos-e-receitas/INDICE.md) | [04_receitas_e_snippets.md](02_estudos/02_fundamentos-e-receitas/04_receitas_e_snippets.md) |
| 34 | 34 — Duas apostilas de design gráfico e a malha que liga design a código | [02_fundamentos-e-receitas/](02_estudos/02_fundamentos-e-receitas/INDICE.md) | [34_apostilas_design_grafico_e_malha.md](02_estudos/02_fundamentos-e-receitas/34_apostilas_design_grafico_e_malha.md) |
| 02 | 02 — Análise do site Web Star Studio (https://webstar.studio/pt) | [03_sites-e-marcas/](02_estudos/03_sites-e-marcas/INDICE.md) | [02_webstar_analise.md](02_estudos/03_sites-e-marcas/02_webstar_analise.md) |
| 06 | 06 - webstar.studio medido em navegador real | [03_sites-e-marcas/](02_estudos/03_sites-e-marcas/INDICE.md) | [06_webstar_runtime_medido.md](02_estudos/03_sites-e-marcas/06_webstar_runtime_medido.md) |
| 07 | 07 — Web Star Studio: código em profundidade (home `/pt`) | [03_sites-e-marcas/](02_estudos/03_sites-e-marcas/INDICE.md) | [07_webstar_codigo_profundo.md](02_estudos/03_sites-e-marcas/07_webstar_codigo_profundo.md) |
| 12 | 12 — Web Star: lacunas do doc 07 resolvidas (chunks lazy baixados e lidos) | [03_sites-e-marcas/](02_estudos/03_sites-e-marcas/INDICE.md) | [12_webstar_chunks_lazy_resolvidos.md](02_estudos/03_sites-e-marcas/12_webstar_chunks_lazy_resolvidos.md) |
| 17 | 17 — Sites e repositórios semelhantes a shadcn/ui, React Bits e GetLayers estudados | [03_sites-e-marcas/](02_estudos/03_sites-e-marcas/INDICE.md) | [17_sites_e_repos_similares_estudados.md](02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) |
| 20 | 20 — Mais sites e repositórios estudados: back-office, formulários, tabelas, filtros e painéis | [03_sites-e-marcas/](02_estudos/03_sites-e-marcas/INDICE.md) | [20_mais_sites_e_repos_estudados.md](02_estudos/03_sites-e-marcas/20_mais_sites_e_repos_estudados.md) |
| 05 | 05 — Repositórios e artigos de referência | [04_repositorios/](02_estudos/04_repositorios/INDICE.md) | [05_repositorios_referencia.md](02_estudos/04_repositorios/05_repositorios_referencia.md) |
| 08 | 08 — Repositórios estudados (código lido de verdade) | [04_repositorios/](02_estudos/04_repositorios/INDICE.md) | [08_repositorios_estudados.md](02_estudos/04_repositorios/08_repositorios_estudados.md) |
| 10 | 10 - Repositórios de design responsivo / CSS-first | [04_repositorios/](02_estudos/04_repositorios/INDICE.md) | [10_repos_design_responsivo_css.md](02_estudos/04_repositorios/10_repos_design_responsivo_css.md) |
| 11 | 11 — Repositórios de front-end leve, performante e funcional (estudo com código-fonte) | [04_repositorios/](02_estudos/04_repositorios/INDICE.md) | [11_repos_frontend_leve_performance.md](02_estudos/04_repositorios/11_repos_frontend_leve_performance.md) |
| 13 | 13 — Lacunas: a11y de menu/dialog, Lenis+GSAP/Motion, overflow clip, scroll-driven em sticky, reduced-motion, hover/pointer, vídeo, carrossel | [04_repositorios/](02_estudos/04_repositorios/INDICE.md) | [13_lacunas_repos_a11y_scroll_browsers.md](02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md) |
| 14 | 14 - Lacunas: segurança, SEO, tooling (estudo de repositórios) | [04_repositorios/](02_estudos/04_repositorios/INDICE.md) | [14_lacunas_repos_seguranca_seo_tooling.md](02_estudos/04_repositorios/14_lacunas_repos_seguranca_seo_tooling.md) |
| 22 | 22 — Mais repositórios e links: ferramentas de agente, e-mail, PDF, upload, datas, texto rico e referências de acessibilidade | [04_repositorios/](02_estudos/04_repositorios/INDICE.md) | [22_mais_repos_e_links_estudados.md](02_estudos/04_repositorios/22_mais_repos_e_links_estudados.md) |
| 23 | 23 — Mais repositórios e links (4ª rodada): testes, segurança, observabilidade, busca, flags e formulários | [04_repositorios/](02_estudos/04_repositorios/INDICE.md) | [23_mais_repos_e_links_estudados_r4.md](02_estudos/04_repositorios/23_mais_repos_e_links_estudados_r4.md) |
| 18 | 18 — Vídeos de UX estudados (30 vídeos, 2020–2026) | [05_videos-ux/](02_estudos/05_videos-ux/INDICE.md) | [18_videos_ux_estudados.md](02_estudos/05_videos-ux/18_videos_ux_estudados.md) |
| 21 | 21 — Mais vídeos de UX estudados (20 vídeos, 2025–2026) | [05_videos-ux/](02_estudos/05_videos-ux/INDICE.md) | [21_mais_videos_ux_estudados.md](02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) |
| 24 | 24 — Mais vídeos de UX estudados, rodada 3 (21 vídeos, 2024–2026) | [05_videos-ux/](02_estudos/05_videos-ux/INDICE.md) | [24_mais_videos_ux_estudados_r3.md](02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) |
| 26 | 26 — Rodada 5: vídeos de conversão, e-commerce e landing pages | [05_videos-ux/](02_estudos/05_videos-ux/INDICE.md) | [26_rodada5_videos.md](02_estudos/05_videos-ux/26_rodada5_videos.md) |
| 28 | 28 — Rodada 6: vídeos de tecnologia e SaaS — onboarding, painéis e produtividade | [05_videos-ux/](02_estudos/05_videos-ux/INDICE.md) | [28_rodada6_videos.md](02_estudos/05_videos-ux/28_rodada6_videos.md) |
| 30 | 30 — Rodada 7: vídeos de moda, arte e cultura — layout editorial, imagem e movimento | [05_videos-ux/](02_estudos/05_videos-ux/INDICE.md) | [30_rodada7_videos.md](02_estudos/05_videos-ux/30_rodada7_videos.md) |
| 31 | 31 — Rodada 8: 30 vídeos com legenda real (escrita, pesquisa, acessibilidade, CSS de interação, desempenho percebido, design systems e IA que gera interface) | [05_videos-ux/](02_estudos/05_videos-ux/INDICE.md) | [31_rodada8_videos.md](02_estudos/05_videos-ux/31_rodada8_videos.md) |
| 15 | 15 - Templates de landing page estudados (padrões, não código) | [06_componentes-e-ferramentas/](02_estudos/06_componentes-e-ferramentas/INDICE.md) | [15_templates_landing_estudados.md](02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) |
| 16 | 16 — shadcn/ui, React Bits e Layers (GetLayers) estudados | [06_componentes-e-ferramentas/](02_estudos/06_componentes-e-ferramentas/INDICE.md) | [16_shadcn_reactbits_layers_estudados.md](02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md) |
| 19 | 19 — MCPs, CLIs, skills e técnicas de QA testados para agentes de front-end | [06_componentes-e-ferramentas/](02_estudos/06_componentes-e-ferramentas/INDICE.md) | [19_mcps_clis_skills_testados.md](02_estudos/06_componentes-e-ferramentas/19_mcps_clis_skills_testados.md) |
| 33 | 33 — Dez bibliotecas de componentes como shadcn e React Bits: CLI, MCP, registry e pacote de contexto para agentes | [06_componentes-e-ferramentas/](02_estudos/06_componentes-e-ferramentas/INDICE.md) | [33_bibliotecas_componentes_cli_mcp.md](02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) |
| 25 | 25 — Rodada 5: Conversão, e-commerce e landing pages (repositórios, links, sites e apps) | [07_rodadas-5-a-8/](02_estudos/07_rodadas-5-a-8/INDICE.md) | [25_rodada5_repos_links_sites_apps.md](02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) |
| 27 | 27 — Rodada 6: Tecnologia e SaaS — onboarding, painéis e produtividade (repositórios, links, sites e apps) | [07_rodadas-5-a-8/](02_estudos/07_rodadas-5-a-8/INDICE.md) | [27_rodada6_repos_links_sites_apps.md](02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md) |
| 29 | 29 — Rodada 7: Moda, arte e cultura — layout editorial, imagem e movimento (repositórios, links, sites e apps) | [07_rodadas-5-a-8/](02_estudos/07_rodadas-5-a-8/INDICE.md) | [29_rodada7_repos_links_sites_apps.md](02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) |
| 32 | 32 — Rodada 8: imagem, ilustração, ícone e vetor na web, e geração de assets (links, sites e apps) | [07_rodadas-5-a-8/](02_estudos/07_rodadas-5-a-8/INDICE.md) | [32_rodada8_links_sites_apps.md](02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md) |
<!-- ESTUDOS:FIM -->
