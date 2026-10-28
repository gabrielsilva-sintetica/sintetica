# Contexto histórico da Sintetica (parte 1 de N)

> Consolidação do **documento mestre `SINTETICA_Contextualizacao_Mestre_para_IAs.docx` (v0.1, 2026-06-19)**, cruzada com o que os repositórios mostram em outubro. O mestre está **desatualizado em pontos de sociedade e clientes** — onde divergir, vale `06_respostas_do_gabriel_2026-10-27.md`. Informações pessoais do Gabriel presentes no mestre foram deixadas de fora de propósito (este repositório pode ser público). **Ainda não li** os 31 PDFs de `Contexto GPT` (Holding/VERXA, Aplicações Prompt-Lens, SJV, Track n Field) nem a Concepção do Bruno: ver "Próximas leituras".

## Tese
- A Sintetica cria **sistemas inteligentes por trás da operação real** da empresa para transformar caos, repetição e informação perdida em venda, margem, previsibilidade e tempo recuperado.
- **Anti-SaaS e anti-agência rasa:** não vende mais uma plataforma para o cliente operar nem criativo/tráfego isolado. Constrói uma **camada de inteligência sobre WhatsApp, CRM, arquivos, sistemas financeiros e rotinas** que o cliente já usa.
- Entrada pequena (um agente SDR, uma automação de CRM, uma esteira de criativos, uma auditoria) que **revela gargalos** e se amplia **por evidência**. Cadeia inteira: anúncio → WhatsApp → atendimento → CRM → follow-up → proposta → cadastro → contrato → pagamento.
- Frases que sustentam o discurso: *"Let humans be human. A repetição é para as máquinas."* · *"Não vender ferramenta: vender resultado operacional visível."* · *"A solução não troca o fluxo; organiza o caos por trás dele."*
- Métricas de venda: **custo evitado** e **lucro recuperado**.

## Linhagem de nomes (evita confusão)
| Nome | Leitura correta |
|---|---|
| **Sintetica Solutions** | marca atual e guarda-chuva |
| **Veluna** | nome operacional anterior (cases e propostas antigas); hoje também o **superagente** do monorepo `veluna` |
| **VERXA** | tese/ecossistema anterior (automação, dados, capilaridade de renda): Veluna, Expon, Thar, FormaX, Mielina, BrainTune, Resonare, Bold Frame, Orvale, Cadillac House. Base estratégica, não marca atual |
| **Zombee / ZomBee** | agente de atendimento/venda; "não é chatbot raso de FAQ": conecta dados, processo, CRM e funil |
| **The Finder** | prospecção/OSINT; agora subagente da Veluna |
| **Prompt-Lens** | método de controle de prompts e mídia por IA; vira infraestrutura de marketing |
| **K2CON, BrainTune/Mielina, Resonare, Bold Frame etc.** | frentes de contexto do Gabriel, não o foco da Sintetica (K2CON hoje é cliente ativo — ver 06) |

## Cases e evidências citados
- **São José Viagens (case principal, ex-cliente):** cinco blocos — mídia em escala (8–10 campanhas/mês, TV analógica, mídia física, Instagram), treinamentos e otimização, consultoria organizacional, tecnologia (IAs de conteúdo, **bot SDR + closer 24h**, CRM automatizado, bots de satisfação/pós-venda) e expansão. Indicadores da proposta: **776 contatos, 613 leads tratados pelo chatbot, 40 vendas rastreadas, investimento R$ 2.734,70, retorno R$ 129.757,35, "ROI médio de 50"** — evidência comercial do case, não garantia universal.
- **Track n Field:** prova de inteligência financeira/documental. Implantação em 3 meses (bancos simplificados + bot WhatsApp + secretária conversacional → gestão de rotina, tarefas e XMLs → secretária executiva estável, central de uploads, reports). Conceito: **retorno sobre tempo**.
- **AEON:** modelo de **diagnóstico para operação complexa** (Comercial/CRM, Financeiro, Produção/Estoque, RH/Onboarding, Criativo/Marketing, "AEON Systems"). Mensagem: a equipe é boa, o sistema obriga pessoas boas a correr atrás de informação.
- **Laks + UAZAPI:** infraestrutura parceira para CRM, tarefas e WhatsApp (LeadSim, LaksTur citados). O papel atual de Adriano/Laks na sociedade **está em aberto** (o mestre o chama de sócio; o Gabriel hoje cita só ele e Bruno).

## Arquitetura operacional (camadas)
Entrada de dados (WhatsApp, Meta, formulários, planilhas, Drive, XMLs, CRM) → **Agentes** (Zombee, SDR, closer, financeiro, documental, mídia) → **Integração** (Laks, UAZAPI, APIs, endpoints) → **Organização** (campos de CRM, logs, relatórios) → **Execução** (follow-up, triagem, tarefas) → **Decisão** (ROI, custo evitado, divergências visíveis). Regra de ouro: tudo que puder virar **endpoint, evento, trigger, card, campo, tarefa ou log** caminha para automação.

## Linguagem comercial
- Dizer: *"camada inteligente que conecta atendimento, dados, vendas e operação"*, *"agente comercial treinado na lógica da empresa e conectado ao CRM"*, *"organizar o fluxo atual sem forçar a empresa a recomeçar"*.
- Evitar: "agência de IA", "chatbot", "ferramenta milagrosa", "plataforma disruptiva", "solução de IA genérica". Separar linguagem **interna** (mais agressiva) da **externa**.
- Palavras-chave: inteligência operacional, automação inteligente, camada de IA, processos conectados, dados úteis, custo evitado, lucro recuperado.

## Identidade visual
- Símbolo aprovado: **E de SINTETICA em três barras horizontais** (síntese, automação, inteligência). Alternativa explorada: monograma A+T+i.
- Paleta (aproximada): preto técnico `#080808`, off-white `#F4F3F0`, cinza `#CCC9C4`, lilás claro `#B7B0E5` (próximo do roxo `#B1AAE4` usado na Máquina de Vendas), areia `#F2EDE9`, dourado escuro `#4E3D29`. Tipografia fina, espaçada, limpa; evitar clichê de IA (neon, robôs, cérebros, circuitos).

## Regras de execução para IAs (extraídas do mestre; coincidem com as do Gabriel em 00)
Avisar se arquivo não foi lido/truncado; separar atual × legado × hipótese × material comercial; preservar nomes, datas, valores e métricas sem arredondar; **sem placeholders**; entregar a saída final na mesma resposta; não pedir confirmação de decisão óbvia; português do Brasil; **resumir sem diluir**; scripts simples que funcionam (receber dados da API → compilar → enviar a Sheets/relatório).

## Próximas leituras (ainda não feitas)
1. `Contexto GPT/Ideia inicial de Holding, IA, etc` (17 PDFs: Controle Central, VERXA, Autara, Expon, FormaX, OneShot).
2. `Contexto GPT/Aplicações Prompt-Lens`, `SJV aplicações`, `Track n Field Aplicações`.
3. `Concepção/Sintetica - Concepção de Bruno Sabino.pdf` e `Sintetica_Solutions_Base_Apresentacao.docx`.
4. `Identidade Visual`, `LinkedIn`, `Presentation`, `Scrapper` em `Documents\Sintetica`.
5. As 71 memórias da conta (`continuidade/multi_agent_continuity/06_MEMORIAS_DA_CONTA.md`) já estão neste repositório — transformar em conteúdo estruturado por agente.
