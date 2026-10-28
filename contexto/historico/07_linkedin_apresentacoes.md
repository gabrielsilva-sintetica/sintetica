# 07 — LinkedIn, apresentações e posicionamento público (set/2026)

> Fonte: `LinkedIn\00_DOSSIE_CONTEXTO.md` (log de leitura iniciado em **2026-09-25**, 272 linhas, lido integralmente), `Presentation\` (PDF de 10 páginas + 10 PNGs + 10 PNGs 4K "Enhanced", todos conferidos visualmente) e `repo\LEIA-ME.md`. O deck está detalhado em `06_identidade_visual.md`; aqui ficam **posicionamento, produtos, cases e configuração do perfil**.
> Dado sensível do Gabriel presente no dossiê (condição de saúde) e contatos pessoais **não foram copiados**.

## Resumo
O dossiê foi montado por um agente (fora do repositório VELUNA, "processo por fora do Finder") para estruturar o **perfil LinkedIn do Gabriel** com três públicos: (1) clientes da Sintetica, (2) recrutadores buscando especialista em IA e dados, (3) parceiros técnicos. Estado inicial (25/09/2026): título "P.O da empresa Grupo Classic" sem data de fim, "Sobre" vazio, 0 visualizações, "buscando emprego" visível só a recrutadores, Premium ativo (1 mês), identidade não verificada, só PT. **Sintetica = marca pessoal, sem CNPJ próprio** (dossiê).
O posicionamento consolidado confirma o deck: *"Tecnologia é meio. Resultado é o produto."*

## O que foi decidido (posicionamento)
- **Assinatura**: SINTETICA — Automação Inteligente / "Automation Studio"; tagline **"Let humans be human."**; manifesto "O natural tem limites. O sintético é projetado."; Instagram `@sintetica.solutions`; site sinteticasolutions.com.br (o currículo cita também `sintetica.org.br`: **divergência de domínio a resolver**).
- **3 "antis"**: Anti-SaaS, Anti-Coach, Anti-Método; "programamos de verdade, sem vibe-coding"; "soluções de aplicação imediata, sem mudar as rotinas existentes".
- **O que NÃO somos**: agência, agência de tráfego, social media, SaaS comum, software house, consultoria abstrata, empresa de chatbot, fábrica de dashboards, produtora de criativos isolada.
- **4 frentes**: A Aquisição Automática · B Criação de Mídia · C Organização e Conversão · D Informação e Auditoria.
- **Produtos**: (1) **ZomBee** (SDR, CLOSER, ATENDENTE, PÓS-VENDAS; "agente comercial operacional, nunca chatbot/FAQ"); (2) criativos e mídia de alta performance (estratégia, algoritmo, realismo, criatividade); (3) CRM e funil inteligente; (4) auditoria financeira e conciliação; (5) sob medida.
- **Estrutura**: Gabriel = fundador, sócio majoritário, **Diretor Técnico**; Bruno Sabino = **Diretor Comercial**; Adriano Bianchini (Laks) = parceiro técnico/comercial (CRM, integrações, UAZAPI). *(O dossiê chama Bruno de diretor e não de sócio; o 06 dá "sócios Gabriel e Bruno".)*
- **Cases** usados: SJV (principal), Track n Field, AEON (modelo de diagnóstico). Herança: *"SINTETICA é a evolução prática da tese VERXA/Veluna; em conflito vale SINTETICA."*
- **Tom**: premium, objetivo, técnico sem ser hermético; **evitar** "revolucionário", "disruptivo", "transformação digital", "IA de ponta". Frases da casa: "A repetição é para as máquinas." / "Humanos devem fazer o que humanos fazem melhor." / "Menos ferramenta. Mais sistema." / "O problema não é falta de esforço. É falta de sistema." / "Não criamos mais uma camada de complexidade. Removemos ruído."
- **Projetos próprios descritos**: Prompt-Lens (controla câmera, lente, luz, ambiente, personagem, ação, composição; sem placeholder, sem "ou"), The Finder (OSINT; "achar empresa com dor real, não volume de lista"), **Máquina de Vendas** (criativos IA + OSINT CNPJ/LinkedIn + CRM com cards movidos por API/MCP + ZomBee; telas: dashboard KPI, networking expandido, CRM/mensageria com score), **Estrutura A2A** (agentes: estratégico, comercial, documentação, mídia, dados, técnico, atendimento, branding, revisão; Task Packet com `acceptance` obrigatório; "sem acceptance não despacha"; topologia Veluna Orquestra · ZomBee · Claude Code · Codex/Copilot · Periskope + Sim Studio · humano aprova), **Aurea Custódia/Real Olímpico**, **IOCUS** (parque em Buritis; Rust/Axum, Next.js, Expo, Supabase auth, PWA; pulseiras NFC), **FAENOL** (painel integrado SP&A/FP&A, 11 subtelas), **FENSOR** (escolas esportivas; preto `#111111` + verde menta `#2EE59D`; carrosséis em Prompt-Lens).
- **Configurações aplicadas em 25/09/2026**: compartilhar atualizações **desativado** (religar antes do 1º post); URL → `/in/gabrielsilva-sintetica`; foto pública; setor "Atividades dos serviços de TI"; localidades de vaga SP, Brasil, EUA, BH (RS removido; limite 5); "buscando emprego" só para recrutadores (badge #OpenToWork contradiria a posição de dono). Campos deixados em branco de propósito: data de início e tipos de emprego.

## O que foi tentado e não funcionou
- Emular viewport 1440×900 no painel do navegador **quebrou o clique**; trabalhar no tamanho nativo (644 px). O typeahead do LinkedIn não dispara com `form_input` (só tecla real; truque: preencher e apagar 1 caractere).
- Setor deixou de aparecer no perfil (serve só para busca/recomendação).

## Números/métricas
Caso SJV recorte 11/abr–20/mai: **776 contatos, 613 leads atendidos pelo bot, 40 vendas rastreadas, ~R$ 2,7 mil em mídia, ~R$ 129,7 mil de retorno → "~48x" (calculado, confirmar)**; literal 47,45× (ver `03_...`). Pendência: poder citar o nome do cliente ou anonimizar ("agência de viagens"). Perfil: 0 visualizações/0 posts/0 aparições (25/09). Limite de 5 localidades. Verificação de identidade em 2 min (+60% visitas, segundo o LinkedIn).

## Pessoas e papéis
Gabriel, Bruno, Adriano (Laks); histórico profissional a coletar (Grupo Classic, CifraClub, Loyolla, School of Rock, UEMG etc.).

## Ferramentas e prompts reutilizáveis
Estrutura do dossiê (estado inicial → identidade → posicionamento → escopo → produtos → cases → pendências → configurações aplicadas → notas técnicas) é um bom **molde de "log de leitura"**; frases da casa e lista de "o que não somos" servem de guia de copy.

## O que está desatualizado
- Clientes: o dossiê lista SJV/T&F/AEON como cases; 06: SJV ex-cliente, T&F histórico, **AEON só prospect**; clientes ativos hoje = IOCUS (formal), FENSOR, Via Permuta, K2CON, Áurea.
- "Sintetica sem CNPJ próprio" × 06 (pró-labore do Gabriel; empresa nasceu dos contratos da SJV).
- Adriano como "parceiro" ✓ (06); Bruno "sócio" (06) × "Diretor Comercial" (dossiê/deck: compatíveis).
- A pasta `repo\` só tem o `LEIA-ME.md`: convenção de backups `<repositorio>-<AAAA-MM-DD>.bundle` (+ `…-arquivos.zip` sem `node_modules`) e primeiro previsto `aprendizado-frontend`; **nenhum backup presente** nesta pasta.

## Lacunas
Texto final do "Sobre"/posts não foi produzido no dossiê; decisão domínio, URL, foto/banner, histórico profissional, verificação de identidade pendentes. Dossiê cita leituras de projetos Claude/Grok (FAENOL, FENSOR, A2A) que **não** estão nesta pasta.
