# 11 — FUTURE PROMPTERS: métodos técnicos (One-Shot, TGF, IAs de imagem, lições de ferramenta)

> Fonte: `FUTURE PROMPTERS - OneShot Resumo e Valor`, `Resumo Treinamento e Prompt`, `Testagem Fluxo IAs Generativas`, `Envio de arquivo ZIP`, `Organizar organograma Verxa`, `FORMAx | ID Visual` (PDFs de ChatGPT impressos em 19/06/2026; conteúdo de **jun–jul/2025**). Complementa `01_holding_verxa_e_teses.md`. Tudo aqui é **LEGADO/HIPÓTESE**: nada foi encontrado como software nos repositórios de outubro/2026.

## Resumo
Experimentos de 2025 para transformar "dados massivos → conteúdo/ativo vendável" e para desenhar a stack técnica do futuro "Treinamento Gigante de Fluxo (TGF)". Servem como histórico de repertório (n8n, Supabase/pgvector, Retool, FastAPI, RAG) que reaparece em 2026 no Sim Studio/Zombee.

## O que foi decidido / produzido
**One-Shot** (framework express, 26/06/2025): transformar dataset cru em ativo de conteúdo premium em até **24 h** (relatórios, artigos técnicos, infográficos "viralizáveis" que geram leads de ticket alto).
- **FAST Stack**: **F**etch (SEC 10-K, IBGE, Kaggle; Python `requests`, DuckDB) → **A**nalyze (Pandas/Polars, scikit-learn) → **S**toryboard (GPT-4o "Analyst-to-Copy") → **T**ransmit (Medium, LinkedIn, PDF gated; Canva API, Buffer, HubSpot).
- Mapeamento nas 9 etapas do LongForm (1 mapear demanda → 9 conferência), SLA total ~24 h (30 min a 4 h por etapa).
- KPIs: ≥ **5.000** views orgânicas, ≥ **300** downloads de PDF, ≤ **24 h** de execução, ≤ **US$ 15** de tokens. Boas práticas: snapshot `.parquet` com SHA-256, retry/backoff (tenacity), *cost guardrail* (abortar prompt > 2k tokens).
- Aplicação "For Dummies — **Vale do Sereno**" (27/06/2025): dados brutos do mercado imobiliário do Vale do Sereno + modelo de projeções financeiras com IA + análise de funis digitais → "GPS que aponta direto para o dinheiro" (onde investir, quanto ganhar, qual copy para cada perfil). Versão generalizada para "qualquer mercado conservador" (seguradoras, hospitais, advocacia). Arquivos citados: `VALE DO SERENO.zip`, `Modelo de Projeções Imo…zip`, `analise_completa_ia_eboo….pdf` (não presentes aqui).

**TGF — Arquitetura Operacional** (deep-dive em 8 docs): topologia **Retool (dashboard, SSO SAML, RBAC, `.yml` versionado em Git, `retoolctl push`) ↔ Supabase + pgvector (RLS, índice `ivfflat` lists=100) ↔ API FastAPI (JWT; `/generate_batch`, `/assets/{id}`, `/sync/hubspot`; rate-limit 60 req/min) ↔ n8n (Webhook → GPT-Enricher → Notion → Canva → Buffer → HubSpot; nós idempotentes, circuit breaker, `x-signature-sha256`) ↔ agentes GPT-4o/4o-mini com RAG (retriever cosseno ≤ 0,15; router com fallback se confiança < 0,25; memória Redis 3 h)**. Biblioteca de prompts: **Light Copy (empatia, BR01)** × **Hard Reels (numérico/perigo, PRD05)**; Literal Programming (Jupyter/Quarto + nbQA/ruff). Custos iniciais citados: Retool US$ 12/user, Supabase US$ 25/mês, OpenAI ~US$ 0,06/req, n8n OSS. Roadmap: Q3/2025 Agents SDK; Q4/2025 canary de prompts; Q1/2026 Responses API.
- **Revisão ativa**: após cada estudo, 5 perguntas de múltipla escolha, cronometradas (2 min), difíceis e no contexto de negócio (método da pasta "APRENDIZADO").

**IAs de imagem conectadas ao Make** (tabela comparativa, jul/2025): Leonardo.ai (free 150 créditos/dia; US$ 10–60/mês), Ideogram (texto dentro da imagem; free 10 créditos lentos/dia; US$ 7/16/48–60), **PiAPI (GPT-4o Image) ~US$ 0,02/imagem** e DALL-E-3 ~US$ 0,0006 via PiAPI, DeepAI (Pro US$ 4,99/mês), Neuroflash (€ 30/mês). Objetivo: gerar slides de carrossel com e sem texto.

## O que foi tentado e não funcionou
- **Documentos "resumidos demais"**: Gabriel rejeitou o deep-dive do TGF ("não entendi nada: não escreveu nem uma frase para cada conceito") → refeito em 8 docs separados e didáticos.
- **Acesso a arquivos**: o ChatGPT só lê o que foi anexado **no chat** (`/mnt/data`); "arquivos de projeto" ficam fora do alcance da execução. Extração de ZIP grande deu timeout repetido; o Gabriel instruiu **leitura parcial por blocos com log** (extrair → ler uma pasta → se falhar, uma subpasta/arquivo → registrar → repetir). Também o zip de treino (`TRAINING so far.zip`: Brainstorming e definição do negócio, CONTEÚDO, IMAGE GENERATION, METALINGUÍSTICA, The Guide 0.1 Beta) precisou ser renomeado por causa de encoding.
- O código de exemplo do pipeline One-Shot usava API de teste (Futurama) — **demo, não produção**.

## Números/métricas
Ver KPIs acima. Não há resultado real medido (nenhum post publicado, nenhum lead gerado) nos PDFs.

## Pessoas e papéis
Apenas Gabriel ("Richard" aparece como erro de nome do GPT na tabela de IAs — descartar).

## Ferramentas e prompts reutilizáveis
- Padrão "**Pacote = Manual estratégico + Anexo de Conferência + Documento Técnico (código)**".
- Procedimento de leitura de arquivo grande por blocos com log (útil para agentes atuais).
- Checklists de guardrail de custo e de proveniência de dados.

## O que está desatualizado
Stack inteira (GPT-4o, Retool, HubSpot, Buffer). Em 2026 a orquestração é **Sim Studio + Supabase + Next.js/Rust**; métodos de copy (Light Copy, Tyson4D) foram reaproveitados no SDR da SJV (`03_sao_jose_viagens.md`).

## Lacunas
Imagens de carrossel analisadas no chat de testagem não vieram; planilhas/zips citados ausentes.
