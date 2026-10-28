# Contexto mestre da Sintetica

> **Ponto de entrada único.** Resume e aponta para tudo que sabemos da empresa, dos projetos, do site, do histórico e da infraestrutura, para que nenhum agente precise de explicação nova. Consolidado em **2026-10-27** a partir de: respostas do Gabriel, leitura integral do site, leitura do histórico (`Documents\Sintetica`), 13 repositórios, o repositório K2CON e os documentos A2A.
> **Hierarquia quando duas fontes divergem:** (1) o que o Gabriel diz agora → (2) `06_respostas_do_gabriel_2026-10-27.md` → (3) este mestre → (4) `site/`, `historico/`, `projetos/` → (5) documentos antigos (o "Contextualização Mestre" de 19/06/2026 está **desatualizado** em sociedade e clientes). Quando algo é só alegação de relatório, está marcado **[não verificado]**.

## 1. Quem somos, em uma frase
**Sintetica Solutions** (Belo Horizonte/Nova Lima) cria **sistemas inteligentes por trás da operação real** do cliente, com IA e agentes, para transformar caos, repetição e informação perdida em venda, margem e tempo. Posicionamento: **anti-SaaS e anti-agência rasa**; entra por um problema pequeno (um agente, uma automação, uma esteira de criativos, uma auditoria) e cresce por evidência, atravessando a cadeia anúncio → WhatsApp → atendimento → CRM → proposta → contrato → pagamento. Site se apresenta como "Automation Studio"; ciclos de 3 meses "do MVP à operação real".

## 2. Pessoas e papéis
- **Sócios:** **Gabriel Silva** (Diretor Técnico no site; arquiteto de métodos, IA, mídia, automação, produto) e **Bruno Sabino** (Diretor Comercial; comercial, inovação, concepção da marca).
- **Colaboradores:** **Guilherme** (front-end do site e app) e **Anderson** (backend e pagamentos do IOCUS).
- **Parceiro (não sócio):** **Adriano**, dono da Laks (CRM, tarefas, API UAZAPI/WhatsApp). Materiais antigos o chamam de sócio; corrigido pelo Gabriel.
- **Pro Labore** é 100% do Gabriel; a empresa nasceu com contratos dele, começando pela São José Viagens. Entre os sócios vale um combinado informal que **não deve ser formalizado nem detalhado por escrito**.
- O Gabriel é "o diretor": não digita comandos de terminal; o agente propõe, ele confirma, o agente executa. Prefere resposta direta, completa, sem placeholders. Regras completas em `00_a_sintetica_em_uma_pagina.md` e `../processo/`.

## 3. Clientes, prospects e prova social (status em 2026-10-27)
| Nome | Papel | O que é / o que fazemos |
|---|---|---|
| **IOCUS** | ativo, **único com fluxo formal com a Sintetica** | Parque indoor (Buritis). Plataforma completa em produção (backend Rust/Axum no Fly, Supabase, admin Next.js, app Expo, NFC, Pagar.me); agente de WhatsApp. Repositório é do cliente (`iocusapp`); o nosso é fork |
| **Áurea Custódia / Real Olímpico** | ativo (do Gabriel; ele é sócio com 16%) | Marketplace e custódia de moedas olímpicas; em produção desde 2026-09-20, com dinheiro real; contrato de **Marketing** do Gabriel (Test-Run 3 do Prompt-Lens) |
| **Via Permuta** | ativo (do Gabriel) | Rede de permuta (~4.700 associados); agente Zombee de WhatsApp em produção |
| **K2CON** | ativo (do Gabriel), recém-iniciado | Consórcios. Portal de Parceiros "AutoCollection Clube" já em código (Rust + Next 16); escopo: parcerias, social selling, LPs, marketing, financeiro. `projetos/k2con.md` |
| **FENSOR** | ativo (do Gabriel) | Geração de criativos e gestão de tráfego |
| São José Viagens | **ex-cliente**, case do site | Primeiro cliente: mídia, criativos com IA, chatbot SDR/closer, CRM. Dados em §9 |
| BrainTune | **negócio do Gabriel**, não cliente | Aulas de piano para adultos |
| Track n Field | **histórico** | Piloto financeiro/documental; origem do ZomBee |
| AEON | **prospect** | Modelo de diagnóstico para operação complexa |
| Prospects em desenvolvimento | para fechar | DOIZ Life (catálogo de 702 casas + SDR de WhatsApp), Mercure Hotels, Piemonte Hotel, Grupo All Hands, Grupo Colabor, Grupo Azzas, FAENOL |
- **Publicamente** todos aparecem como clientes e prova social. O site cita São José Viagens, Via Permuta, Real Olímpico, IOCUS Park, K2CON e DOIZ (só nomes) e tem a landing `/drarosana` (cliente que não estava mapeado).

## 4. O que a Sintetica de fato constrói (portfólio real)
| Produto | Para que serve | Estado |
|---|---|---|
| **Veluna** (monorepo `gabrielsilva-sintetica/veluna`) | **Superagente de marketing** (copy, hooks, funil, persona, benchmarking) que invoca subagentes; objetivo **MVD** (distribuição mínima viável: tudo que um agente aprende vira skill reutilizável) | núcleo v1.0 parado em ~90% desde 27/09; main ativa (1.758 commits) |
| ↳ **Prompt-Lens 4.0** | Traduz ideia/referência em **prompt de mídia executável** (imagem, vídeo, layout, deck); controle de identidade, câmera, cena | treino por lotes L8–L16G mesclado; 0 gerações provadas; Fase 2 do fluxo no Sim aguarda OK |
| ↳ **Finder** | Aquisição e expansão de **leads B2B** (dados abertos da Receita, rede societária, 3 canais: deep research → script → navegador) | método pronto; sem lista final; será subagente da Veluna |
| ↳ **Zombee** | **Agentes conversacionais operacionais** (não chatbot) no Sim Studio + WhatsApp (Periskope/UAZAPI) + Sheets; "a LLM interpreta, a Function decide" | método e skills prontos; DOIZ-SDR aguarda import no Sim |
| **Veluna-Plataforma** | `/chat` e `/admin` sobre o fluxo da Veluna no Sim Studio | funcional, fluxo real não publicado (mock) |
| **Zombee-Plataforma** | CRM Next.js ligado ao Zombee (Kanban, trava humana, SSE) | construído, em memória, sem login, parado desde 28/09 |
| **Máquina de Vendas** | Conceito/PoC de inteligência comercial ("roxo é a máquina, branco é uma pessoa") | PoC mockado; **Gabriel retoma em outro momento; não pensar em convergência com o CRM do Zombee agora** |
| **Site** | Vitrine em Next.js | redesign v2 em 25/10; 6 páginas |
| **Painel A2A** (este repositório) | Orquestração de agentes | **prioridade nº 1 agora** (§8) |
Detalhe por projeto em `projetos/*.md`. Quadro de status em `01_mapa_e_status.md`.

## 5. Marca, linguagem e site
- Site `sinteticasolutions.com.br`, 6 páginas: `/`, `/sistemas`, `/zombee`, `/seu-site-novo`, `/perguntas-frequentes`, `/drarosana`. **Sem preços.** Todo contato cai no WhatsApp dos diretores. Conteúdo integral em `site/` (índice em `site/00_INDICE_SITE.md`).
- Identidade: símbolo aprovado = **E em três barras horizontais** (síntese, automação, inteligência); paleta preto técnico/off-white com lilás (`#B7B0E5`/`#B1AAE4` nos materiais; o site usa `#a855f7`); fundo escuro; tipografia fina e espaçada. Evitar clichê de IA (neon, robôs, cérebros). `historico/06_identidade_visual.md`.
- Linguagem: dizer "camada inteligente que conecta atendimento, dados, vendas e operação", "agente comercial treinado e conectado ao CRM"; **evitar** "agência de IA", "chatbot", "ferramenta milagrosa". Frases-chave: *"Let humans be human. A repetição é para as máquinas."*, *"organizar o caos por trás do fluxo"*. `site/05_posicionamento_e_linguagem.md`.
- Promessas do site, com e sem lastro: §9.

## 6. Como trabalhamos (método)
- **Standard Process / "Máquina de Softwares"**: rituais de sessão, Task Packet, uma frente = uma branch = um agente, MD de execução, MD em toda pasta. Texto em `../processo/` (R1–R9, E1–E12, B1–B6, ritual) sobre `base_standard_rituals_v2/`.
- Núcleo: **ler MDs → logs → só então o repositório**; teste ao fim; **nenhum commit até o fim da execução** (exceto infra viva: commit + push imediato); branch não edita a raiz; **sem subagentes sem pedido expresso**; fechamento começa pelo Git.
- Regras operacionais dos agentes da conta, memórias e continuidade: `../continuidade/multi_agent_continuity/` (inclui as 71 memórias da conta Claude).
- Método técnico recorrente (ativo mais reutilizável): *a LLM interpreta, a Function decide*; fatos separados de persuasão (leitor × estrategista × redator); layout travado; documentos de entrada fixos; zero invenção. `historico/11_*` e `projetos/zombee-agente.md`.

## 7. Tecnologia e infraestrutura
- **Padrão de stack:** Next.js (App Router) + TypeScript no front; **Rust (axum)** no backend onde há regra de dinheiro/domínio (IOCUS, K2CON); **Supabase** (Postgres/Auth/Storage); **Vercel** (superfície); **Fly.io** (API/serviços constantes); **Drive** (mídia pesada, via CLI/integração, índices em MD); **Sim Studio** (fluxos = agentes); **Colab** (compute pesado, só pelo WSL/Linux); **Cursor Cloud Agents** e **Grok Bot** (execução e contas logadas). Matriz completa: `03_tecnologias_compartilhadas.md`.
- **Contas:** 2× Claude Code Max 5x; xAI Super (Grok + Cursor 15x); Google Pro; GPT Plus; Colab com 200 unidades (mais todo mês). GitHub: `gabrielsilva-sintetica` (privados: `sintetica`, `veluna`, `veluna-plataforma`, `zombee-plataforma`, `k2con`; fork `iocus`), `sinteticabr` (site), `gabrielsilva-aureacustodia` (Áurea; será fechado), `iocusapp` (cliente). **Cuidado de conta errada:** a conta ativa do `gh` e o Vercel padrão são da Áurea; para Sintetica usar `GH_TOKEN` da conta Sintetica por comando e `vercel --global-config C:\Users\Gabriel\.vercel-sintetica`. Detalhe: `../a2a/02_referencia_stack_k2con_para_o_painel.md`.
- Tokens expostos (GitHub no Grok, Periskope, senha de banco da Áurea e segredos nos originais de chat): **risco aceito pelo Gabriel, a trocar eventualmente** (`04_riscos_e_pendencias.md`).

## 8. O painel A2A (prioridade)
- **Conceito "super otimização":** gastar token uma vez na absorção e só na execução recortada depois; unidade de troca = **Task Packet** com critério de aceite; compute pesado fora; agentes só orquestram.
- **Painel (Fly, sempre ligado):** ver execuções de todos os agentes ao vivo, conversar com Claude/Grok pelas APIs, mandar packets/comandos, guardar rituais, regras, métodos de branch/worktree e uso de VMs; depois, **um agente dentro do painel** usando a API desta conta do Claude.
- **Decisões:** Next.js + backend Rust; **Supabase** = banco; **Drive** = mídia; **login e senha únicos** (sem Google Auth nem e-mail por ora); **conta Fly nova só da Sintetica**; Kaggle é extra opcional. O Gabriel ainda vai descrever o painel antes de começarmos.
- Documentos: `../a2a/00_LEIA_PRIMEIRO.md`, `01_prompt_estrutura_a2a_enviado_ao_grok.md`, `02_referencia_stack_k2con_para_o_painel.md`, `referencia/`.

## 9. Evidências, promessas e lacunas
- **Case São José Viagens.** Repositórios/propostas: **776 contatos → 613 leads tratados → 40 vendas rastreadas; R$ 2.734,70 investidos → R$ 129.757,35 de retorno** (47,45× pela conta literal; o material divulga "50" ou "~48x"). **Site:** "60x ROI", "1200+ contatos", "100+ vendas", "R$ 5.000/mês", "dobro do faturamento com 30% do tráfego". **Os números do site não batem com os registros**; decidir qual vale antes de publicar de novo.
- **Cases fortes e verificáveis hoje:** Áurea/Real Olímpico e IOCUS (produção real), ambos descritos no site como "3 meses".
- **Promessas do site sem lastro nos repositórios [não verificado em detalhe]:** funções do agente Closer/Pós-venda/Tarefas/Auditoria; "implementar em até 15 dias" (DOIZ-SDR ainda sem import aceito); "CRM com movimentação automática de cards" em produção (só protótipos; o exemplo do site é o portal da K2CON); "conferência automatizada de NF" (a Áurea só emite NFS-e); "Core Web Vitals 100/100"; "3 a 5 dias, 100% garantido". Análise: `site/06_conceito_do_site_e_tecnologia.md`.
- **O site não mostra** Veluna, Prompt-Lens, Finder, Máquina de Vendas nem o painel A2A, nem a FENSOR.
- **Riscos do site [relatório do subagente, não verificado]:** briefing de site vai para endereços fixos no código e, sem SMTP, perde o lead e mostra sucesso; sem política de privacidade; `/drarosana` com texto de saúde (risco de publicidade médica) e diferenças entre o Markdown para IAs e a página visível.

## 10. Histórico em dez linhas (`historico/09_linha_do_tempo.md`)
1. 2025: tese **VERXA** (holding/ecossistema; Veluna, Expon, Thar, FormaX, Mielina, BrainTune, Resonare, Bold Frame, Orvale, Cadillac House) e método One-Shot/TGF de prompts.
2. 2026: **"poda"** — nome sem operação própria vira produto, não empresa; VERXA e satélites não existem como empresas nem repositórios.
3. Abr–jun/2026: São José Viagens (mídia + chatbot SDR no Sim Studio) e Track n Field (F360, notas fiscais).
4. Jun/2026: concepção da marca com o Bruno; documento "Contextualização Mestre" (19/06).
5. 20/09: monorepo Veluna nasce; 27/09 agente Veluna; 28/09 Plataformas na Vercel.
6. 15–19/10: compêndio de continuidade; branches L8–L16G mescladas na main.
7. 20/09–14/10: Áurea Custódia em produção com clientes reais.
8. 23–24/10: K2CON ganha código (Portal de Parceiros); 25/10: redesign v2 do site.
9. 27/10: documentos A2A; este repositório criado (privado).
10. Alerta do histórico: o **Finder V3 (2025) coletava endereço residencial e telefone pessoal** alegando LGPD sem validação jurídica; o Finder atual (Receita em lote + rede societária) é o caminho mais seguro.

## 11. Riscos principais (detalhe em `04_riscos_e_pendencias.md`)
Segredos em texto claro nos originais dos chats (CRM da Laks, API F360, Sim Studio) — **não mover os originais para repositório público**; Áurea com dinheiro real e documentos internos contraditórios (taxa de custódia); IOCUS com Pagar.me não conferido e NFC em modo teste; dados de leads/sócios no repositório do Finder; promessas do site sem lastro; conta errada de GitHub/Vercel na máquina; `C:\dev\VELUNA` com material só em disco (já copiado para `../continuidade/`).

## 12. Mapa dos MDs deste repositório
| Onde | O que tem |
|---|---|
| `contexto/00_a_sintetica_em_uma_pagina.md` | Empresa, clientes e regras de trabalho do Gabriel |
| `contexto/01`–`05` | Mapa/status, conexões, tecnologias, riscos, perguntas |
| `contexto/06_respostas_do_gabriel_2026-10-27.md` | **Fonte oficial** |
| `contexto/07_contexto_historico.md` | Resumo do documento mestre de junho |
| `contexto/historico/` (12 MDs) | Leitura integral de `Documents\Sintetica`: VERXA, Prompt-Lens/SJV, Track n Field, marca, identidade, LinkedIn, Finder/OSINT, linha do tempo, glossário |
| `contexto/site/` (7 MDs) | Site inteiro: páginas, ofertas, cases, equipe, linguagem, conceito e lacunas |
| `contexto/projetos/` (14 MDs) | Um MD por projeto, mais `k2con.md` |
| `contexto/_insumos/` | Memórias da conta e dados brutos sobre a empresa |
| `a2a/` · `processo/` · `continuidade/` | Painel A2A; regras de execução; compêndio da conta |

## 13. O que ainda falta saber
Descrição do painel (a vir do Gabriel) e conta Fly; contatos e status contratual de FENSOR/K2CON (adiado para o painel de clientes); preços e proposta comercial (inexistentes por escrito; o PDF institucional tem 0 byte); decisão sobre qual conjunto de números da São José Viagens é o oficial; push direto na `main` ou na branch da tarefa (R8).
