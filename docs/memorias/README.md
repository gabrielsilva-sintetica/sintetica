# docs/memorias — o que os agentes aprenderam sobre este projeto

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

> Regra R11 (`processo/01_REGRAS_DE_EXECUCAO.md`): ao fim de **toda** execução o agente salva aqui as memórias do projeto, para o próximo agente e o Vega continuarem sem perguntar. Nome: `AAAA-MM-DD--<agente>--<assunto>.md`. Modelo: `_MODELO.md`. Só nomes de variáveis, nunca valores.

## Índice (mais recente primeiro; uma linha por memória)
| Data | Agente | Assunto | Arquivo |
|---|---|---|---|
| 2026-11-01 | claude-code | Aviso do método do leitor nos agentes do painel (agents, manual de bordo, memória), com prova pelo Vega | `2026-11-01--claude-code--aviso-nos-agentes-do-painel.md` |
| 2026-11-01 | claude-code | Aviso do método (processo/08) dentro do executor, do Spider e da Oficina GPT | `2026-11-01--claude-code--aviso-do-metodo-nos-programas.md` |
| 2026-11-01 | claude-code | Mapa das conexões: fonte única e viva em docs/ambiente, na BASE do Vega e do Distilla, no Spider, `a2a conexoes mapa` e teste que exige entrada por conexão | `2026-11-01--claude-code--mapa-das-conexoes.md` |
| 2026-11-01 | claude-code | Guia do painel (`/guia`): tour de cada tela, visualizações, plataforma e "Em construção" em dados versionados, teste que exige explicação por tela do menu | `2026-11-01--claude-code--guia-do-painel.md` |
| 2026-10-31 | antigravity | Peças das partes do interior do Comercial (L2): 7 módulos orbitais com alfa (512 e 1024 px), descritores PromptLens em linha única e troca de `ICONE_DA_PARTE` por `PecaNoSvg` | `2026-10-31--antigravity--cgv-pecas-partes.md` |
| 2026-10-31 | claude-code | Vídeos grátis: Wan 2.2 na T4 do Colab pelo runner (fp16 4x mais rápido, codificador de texto fora do pipeline, loop por ping-pong), fundição animada, Drive por script, comparação com Omni e Grok | `2026-10-31--claude-code--videos-gratis-wan.md` |
| 2026-10-31 | claude-code | Controle da nova conta: 12 chats com nome novo, fila da VPS como segunda linha (≈60 pedidos integrados e testados lá), liberações do executor, Windows 0.1.6 | `2026-10-31--claude-code--controle-nova-conta-e-fila-vps.md` |
| 2026-10-31 | claude-code | Continuidade para a próxima conta: mapa dos chats, trabalho solto e retomada | `2026-10-31--claude-code--continuidade-proxima-conta.md` |
| 2026-10-30 | claude-code | Compilado de APIs de mídia e Recraft | `2026-10-30--claude-code--apis-de-midia-compilado.md` |
| 2026-10-30 | claude-code | Fila da VPS e executor | `fila-vps-e-executor.md` |
| 2026-10-31 | claude-code | Oficina GPT na VPS | `oficina-gpt-na-vps.md` |
| 2026-10-30 | claude-code | Cache da BASE entre conversas (lista de ferramentas fixa), Sonnet 5.5 alto no chat, Haiku para leituras e documentos, Opus só no complexo, Distilla pelo Diretor em várias frentes | `2026-10-30--claude-code--cache-e-modelos-do-vega.md` |
| 2026-10-30 | claude-code | Distilla: repositório de front-end fundido em `agentes/distilla`, agente na API do Claude com polimento 5x, máscara do Vega e cartão do subagente no chat, logo pelo link compartilhado do GPT, toolkits como pacote | `2026-10-30--claude-code--distilla.md` |
| 2026-10-30 | claude-code | Testes da frota: centrais escutam por rotina de 5 min, CLI 1.3.1 (cursor por bot), Privacy Mode do Cursor, Cloud Agents em incidente do Cursor, uma máquina só para a frota, Cobaia (grok-bot-1) fora do fluxo, nomes com hífen | `2026-10-30--claude-code--testes-da-frota.md` |
| 2026-10-29 | claude-code | Distilla (subagente de front-end do Vega): a fusão do `aprendizado-frontend` não foi feita, só a fase 1; vira a T14, último da fila do D1 | `2026-10-29--claude-code--distilla-fusao-pendente.md` |
| 2026-10-29 | claude-code | Voz do Vega (D2): microfone no Chat e no Vega flutuante, estado "ouvindo", leitura das respostas; API do Claude sem áudio, voz do navegador e Gemini gratuito de reserva | `2026-10-29--claude-code--vega-voz.md` |
| 2026-10-29 | claude-code | API Rust: rotas do Drive na porta do painel (`drive/files`, `drive/upload-url`); não compilado na VM | `2026-10-29--claude-code--painel-api-drive-rotas.md` |
| 2026-10-29 | claude-code | Frota do Grok: 4 bots centrais (Grok Machine, Task Giver, VEGA Chat, VEGA Retro), bots de tarefa, agentes por projeto e constelação, conversa do Vega focada em cada agente, avisos do VEGA Retro, Cursor Cloud (chave criada; falta trocar o Privacy Mode) | `2026-10-29--claude-code--frota-do-grok.md` |
| 2026-10-28 | antigravity | Seção Clientes (C2e): acabamento conjunto com Claude Code, ícones unificados, marca nos gráficos, proteção do selo e loop Veo | `2026-10-28--antigravity--clientes-front-acabamento-conjunto.md` |
| 2026-10-28 | claude-code | Seção Clientes: selos (ChatGPT), vazios (Grok) e ícones aplicados; prompts no método Prompt-Lens; C2c juntada | `2026-10-28--claude-code--clientes-pecas-gpt-grok.md` |
| 2026-10-28 | antigravity | Front da seção Clientes: gráficos em código e peças Gemini 4K e Veo aplicadas nas telas | `2026-10-28--antigravity--clientes-front-graficos-e-pecas.md` |
| 2026-10-28 | claude-code | Clientes e CRM no painel (C2): banco, dados, backend no Fly e interface na Vercel no ar; branches de front juntadas; melhorias na C2f | `2026-10-28--claude-code--clientes-crm.md` |
| 2026-10-28 | claude-code | Pesquisa e enriquecimento dos 12 clientes (C2g): pesquisa com fonte em produção e nos Docs "00 Contexto"; proposta de integrações | `2026-10-28--claude-code--clientes-pesquisa.md` |
| 2026-10-28 | claude-code | Drive: pastas das 12 empresas da Carteira e do CRM organizadas, com Doc de contexto e índice de arquivos (tabela de ids) | `2026-10-28--claude-code--drive-clientes.md` |
| 2026-10-28 | claude-code | Painel no ar: deploy, Vega com terminal e BASE, Supabase, travas removidas (R10) | `2026-10-28--claude-code--painel-no-ar-e-vega.md` |
| 2026-10-28 | claude-code | Chat do painel remodelado (site + Vega), rótulos da home, testes estáveis; Gabriel confere a tela sozinho | `2026-10-28--claude-code--remodelagem-do-chat.md` |
| 2026-10-28 | claude-code | Vega e linguagem do site em todas as telas; seções do menu; casca de altura fixa; diálogos acima do topo | `2026-10-28--claude-code--vega-em-todas-as-telas.md` |

## Arquivos desta pasta
- `README.md` (este índice) · `_MODELO.md` (modelo) · as memórias datadas.

## Conexões
Fechamento de sessão: `processo/04_RITUAL_DE_SESSAO.md` (passo 8). Continuidade: `continuidade/` e a tela Continuidade do painel. Como o Vega usa: `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` (seção 7).
- `2026-10-30--claude-code--galaxia-pagina-inicial.md`: galáxia como página inicial, narrativa real (estações dos bots, workers, naves no sentido dos dados), velocidade, VMs e Workers em paralelo.
- `2026-10-30--claude-code--whatsapp-comercial.md`: WhatsApp dos sócios (C3): importação por cliente/projeto, ingestão ao vivo pronta (Periskope, Zombee), métricas comerciais, Vega falando do comercial; armadilhas do deploy e do lote SQL.
- `2026-10-30--claude-code--comercial-carta-de-navegacao.md`: Clientes → Comercial (carta de navegação comercial com portais, porto e cargueiros), importação de WhatsApp no cliente e no projeto, conversa por voz com o Vega; armadilhas do GPT, do Grok e do contrato entre sessões.
- `2026-10-30--claude-code--clientes-campos.md`: campos novos do cadastro de clientes (C2h): razão social, CNPJ com dúvida anotada, cidade, porte com fonte, concorrentes, ferramentas, fontes, ticket de referência e quem decide; filtros por cidade e ferramenta; carimbo de migration ocupado e `run_local.sh` consertado.
- `2026-10-30--claude-code--propostas-e-contratos.md`: método de propostas facilitadas e contratos, inventário de tudo o que já foi proposto, modelos novos (marca d'água de quatro traços, fontes embutidas, Google Doc) e rascunhos de DOIZ, FAENOL, Piemonte e All Hands; armadilhas do LibreOffice, do Google Docs e dos índices do Drive.
- `2026-10-30--claude-code--crm-agentico.md`: CRM agêntico (C2i): radar do CRM, seis ações do Vega por negócio (só rascunha), rotinas crm-follow-up e crm-noticias, pesquisa de mercado dos 7 prospects, sons e animações; armadilhas do db push e do verifica.sql.
- `2026-10-30--claude-code--edwin.md`: Edwin, o gravador de bordo (página /edwin, gravação longa, Diretor e Workers transcrevendo, blocos de ação); no ar e conferido em 30/10; identidade própria (cobre e latão); falta testar com áudio real.
- `2026-10-30--claude-code--metodo-de-eficiencia-e-spider.md`: método de eficiência (código antes de IA), check-up medido do custo, cache, rotinas e delegação, índice do Drive, pré-checagem das rotinas, varredura de saúde sem IA, e o Spider (candidato a Especialista: spec, espaço, identidade, teia em SQL); falta aplicar migrations e fazer o deploy
- `2026-10-30--claude-code--receita-brasilapi.md`: Receita Federal por código (BrasilAPI) dentro de Clientes e CRM: consulta ao gravar CNPJ e semanal, ficha, e a regra de que o Vega delega e nunca pesquisa sozinho
- `2026-10-30--claude-code--central-de-comando.md`: Central de Comando (`/comando`): hierarquia por camada, eficiência e velocidade (custo e cache do Vega, latência por Diretor, fila, rotinas, cotas), tarefas recorrentes por código e Grok Machine (`central_amostrar`, `a2a central`, nota do dia); lê `saude_varredura` e `spider_teia` sem recriá-las.
- `2026-10-30--claude-code--spider-arte.md`: Spider com identidade de altíssimo nível (hero e estação do GPT com upscaling no Gemini Pro, loops do Grok, teia, estação e fios na galáxia, janela da teia, sons, rota `spider/teia`); fluxo do Grok em 1:1 e armadilhas do navegador oculto.
- `2026-10-30--claude-code--spider-vps.md`: Spider homologado e aplicação executável 24 h para a VPS (sondas, ronda de logs, pedido de logs aos Diretores, revisão diária com o agente de API Claude); migration 340000 e rota `spider/conversa` no ar e conferidas; falta instalar na VPS (IP/SSH).
- `2026-10-31--claude-code--spider-auditor.md`: Spider auditor constante na VPS (prompts, custo, caça a bugs, modo conserto com claude -p em branch spider/*, registro das execuções); migration 365000 a aplicar
- `2026-10-31--claude-code--spider-unificado-e-capacidade.md`: /opt/spider unificado (auditor + capacidade) na main e na VPS, delegação ao Colab pelo Grok, agendador do Fly desligado e o da VPS ligado, migration 20261031010000 (ruído dos rituais) a aplicar
- `2026-10-30--claude-code--spider-mapa.md`: mapa ao vivo da página /spider (zoom, clusters por empresa e projeto, todas as tarefas, aranhas reais pelas estradas, rádio com som); arte gerada no Gemini Pro da própria sessão.
- `2026-10-31--claude-code--trilha-e-animacoes.md`: trilha por área (mapa rota → família em `lib/trilha-areas.ts`, 12 famílias novas no Lyria, janela de 4 h), pílula tingida por área e bloco de animações em `packages/ui`; armadilhas de worktree (`@painel`, `launch.json`).
- `2026-10-31--claude-code--atualizacao-dos-bots-centrais.md`: atualização estrutural enviada aos 4 Grok Bots centrais (ATUALIZACAO_2026-10-31.md, CLI 1.14.0) e como conferir as respostas
- `2026-10-31--claude-code--app-windows.md`: programa de Windows (Electron) do painel, instalador e atualização automática por GitHub Releases, botão "Baixar para Windows", build pela VPS via Spider (`construir-app`, capacidade das máquinas) e pendências.
- `2026-10-31--claude-code--galaxia-zoom-maximo.md`: galáxia com zoom até 400x, cinco superfícies próprias por projeto (Gemini Pro e ChatGPT), versão hd e close-up em ladrilho no zoom máximo; armadilhas de SVG em escala grande (pattern, will-change, drop-shadow, foreignObject).
- `2026-10-31--antigravity--android-cartao-arte.md`: peça do ícone do cartão "Baixar APK" (128 e 256 px em WebP e PNG com alfa real, máscara do Vega no squircle de vidro obsidiana) gerada pelo subagente de imagem e aplicada só no ramo Android do `PwaDoPainel.tsx`, conferida em 375 e 768 px.
- `2026-10-31--claude-code--repositorio-pelo-cloud-cursor.md`: regra do Gabriel (31/10) de repositório pelo Cloud Cursor e pelo Origin gravada em métodos, prompts, Vega, Distilla, Edwin e Spider; `repo_pelo_cursor` com contas cursor-2 e cursor-1; chave da cursor-2 pendente com o Gabriel.
- `2026-11-03--claude-code--dois-mds-base-e-pacote-do-worker.md`: 2 MDs base por projeto (`contexto/projetos/<slug>/`), pacote de pedido ao Worker (2 MDs + 2 a 4 parágrafos + retorno arquivo/texto/índice) montado por código no executor da VPS; 18 MDs de 9 projetos; teste real com o Worker GPT medido em tokens
- `2026-11-02--claude-code--vega-edwin-gerenciados-no-painel.md`: seletor "Quem responde" no chat e no flutuante (Vega ou VEGA gerenciado da Claude Platform), sessão por conversa com orçamento, Atlas na camada 1, uso em `llm_usage` (conta vega), frota com VEGA e Edwin gerenciados; testes reais e custos; painel-api da VPS recompilada (estava em 01/11 15:42).
- `atlas-mcp-e-edwin-gerenciado.md`: Atlas (camada 1) = o agente do painel (services/agente, todas as ferramentas, Haiku 5.5 alto) servido por MCP no Fly `sintetica-atlas`; VEGA gerenciado v4 com o MCP e o Edwin no time; Edwin gerenciado; testes reais e custos (02/11).
- `distilla-gerenciada.md`: Distilla como agente gerenciado (Sonnet 5.5 alto) com o repositório montado na sessão, publicação e conferência pela fila da VPS (`scripts/distilla/`), no time do VEGA v7 e no seletor do chat; custo por fio do time em `llm_usage`; testes reais e custos (03/11).
- `2026-11-02--claude-code--tudo-rastreado-vps-atlas-grok.md`: Atlas ligado às ferramentas da VPS pela fila (agente atlas, tipo comando), uso com o motor de verdade e `atlas:*`, VPS/serviços/timers/Atlas na frota com batimento de 2 min, família VPS em /vms; máquina do Grok parada desde 01/11 (ouvinte sem rede ao Supabase), precisa do Gabriel.
