# 10 — Glossário (nomes, siglas, marcas, ferramentas)

> Status: **ATUAL** / **LEGADO** / **HIPÓTESE**. Pessoas: só primeiro nome ou papel. Complementa o glossário do Mestre (`../07_contexto_historico.md`).

## Empresa, marcas e produtos
| Termo | Significado | Status |
|---|---|---|
| **SINTETICA / SINTETICA Solutions** | marca guarda-chuva; sem acento = oficial; "Solutions" = institucional; tagline "Automação Inteligente"; "Let humans be human." | ATUAL |
| **Zombee / ZomBee** | agente de atendimento/venda no WhatsApp (SDR, CLOSER, ATENDENTE, PÓS-VENDAS); mascote abelha; hoje método em `agents/zombee` | ATUAL |
| **Prompt-Lens** | método de prompts de mídia controlados (3.0 → 4.0); "parágrafo + JSON + avoid" | ATUAL |
| **The Finder** | prospecção/OSINT de leads B2B; subagente da Veluna | ATUAL |
| **Veluna** | nome operacional anterior; hoje superagente do monorepo `veluna` | ATUAL/LEGADO |
| **VERXA** | holding/ecossistema de 2025–1º sem/2026 | LEGADO |
| **Expon / Expon Mkt** | braço de aquisição/growth por equação `f(x)=αxT+β` | LEGADO |
| **Autara → Thar** | braço técnico (SaaS/APIs; dados, super agentes) | LEGADO |
| **FormaX** | braço de treinamento humano AI-first | LEGADO/HIPÓTESE |
| **BluPrint / Blueprint Method** | método de diagnóstico e redesenho operacional | LEGADO (IP) |
| **Prompta** | squad/produto de IA para marketing e vendas; nome "fraco" | LEGADO |
| **IRIS, β-Dot, β-Grid, PPOs, x-Quad, FunnelForge, α-Blast, MediaPilot, α-Rec, TrafficHub, Guider Publishing** | sub-marcas da Expon Mkt (jul/2025). Mapeamento conflitante entre fontes | LEGADO |
| **The Analyst, The Writer, The Generator, FluxTeach, New Devs Academy, ExMKT System** | produtos de Autara/FormaX | LEGADO |
| **Synthex** | tradutor de prompts da VERXA | LEGADO |
| **Mielina, BrainTune, Resonare, Pigmentare, Sintagma, Distilla, Axion Performance** | educação/música/arte (BrainTune hoje é negócio do Gabriel, 06) | CONGELADO |
| **Cadillac House** (Aronde, Belina/Berlina, Caprice, Floride, Imperial, Isabella) | eventos de luxo feminino | CONGELADO |
| **Bold Frame** (Fluara, Influxa, Hype-D, ByteFit, Fract) | economia criativa digital | CONGELADO |
| **Orvale / Mara Viana Semijoias** | varejo de luxo/semijoias | CONGELADO |
| **Máquina de Vendas** | plataforma de inteligência comercial (criativos + OSINT + CRM + Zombee); PoC | ATUAL (parado) |
| **Estrutura A2A / Task Packet** | contrato interno de entrega entre agentes; `acceptance` obrigatório | ATUAL |
| **Faenol** | painel SP&A/FP&A (11 subtelas); prospect | ATUAL/HIPÓTESE |
| **Real Olímpico / Áurea Custódia** | custódia e marketplace de moeda olímpica (Gabriel sócio 16%) | ATUAL |

## Clientes e parceiros (06)
**IOCUS** (ativo, formal) · **FENSOR** (criativos e tráfego) · **Via Permuta** (rede de permuta; moeda interna 1 R$ = 1 VP) · **K2CON** (consórcios/financeiro; recém-iniciado) · **Áurea** · **SJV** (ex-cliente; case) · **Track n Field / T&F** (histórico) · **AEON** (prospect) · **Laks** (parceiro; CRM LeadSim/LaksTur e UAZAPI) · prospects: DOIZ, Mercure, Piemonte, All Hands, Colabor, Azzas, FAENOL.

## Siglas e termos de método
- **SDR / Closer** — qualificação / fechamento. **ICP** — perfil de cliente ideal. **CTWA** — click-to-WhatsApp (anúncio Meta que abre conversa). **FB_Ads** — valor de `conversionSource`.
- **AaaS / Super SaaS** — agente/solução como serviço (hipótese). **AI-first / Result-driven** — desenho começa na IA e no resultado.
- **Custo evitado / lucro recuperado** — métricas de venda da tese.
- **LongForm (9 etapas), One-Shot (FAST), TGF** — métodos de 2025 (ver `11_...`). **Light Copy, Hard Reels, Tyson4D/American Copy, Dispositivos de Engenharia Social Stories 10x** — apostilas de copy usadas no SDR.
- **Lousa / Doc-Anexo / Doc Técnico** — canvas do ChatGPT, anexo de conferência e doc técnico do padrão FUTURE PROMPTERS. **Placeholder writing** — escrever "conteúdo preservado…" em vez do conteúdo (proibido).
- **Prompt-Lens segmentado / layout travado / Doc de Produção / Prompt-Mestre** — peças do processo 3.0 da SJV (`02_...`).
- **OSINT / IR / PIR / pivô / entity resolution / raw→parsed→normalized→enriched** — vocabulário do manual (`08_...`). **RPI / Nice / Viena / LPI** — INPI.
- **F360** — sistema financeiro/contábil usado por T&F; **parcela de título = "contas a pagar"**; **Rateio** — divisão da parcela por contas; **Liquidado / Liquidado e conciliado** — pago / pago e casado com banco; **NF-e / NFS-e / DANFE** — nota de produto / serviço / representação impressa.
- **Poltrona extra, apto Single/Duplo/Triplo/Quádruplo, 12x** — vocabulário de pacote rodoviário SJV.

## Ferramentas citadas
ChatGPT (projetos SINTETICA, FUTURE PROMPTERS, CONTROLE CENTRAL, PROMPT-LENS, SJV, Track n Field) · Claude (Code, Max 5x ×2) · Grok/Cursor · Gemini (Gem da SJV) · **Manus** (Finder 2025) · **Sim Studio / SIM AI** (fluxos de agentes; variável do chat `<start.input>`) · **UAZAPI**, **Periskope** · **LeadSim / LaksTur** (CRM) · **Kommo** (CRM da AEON) · **F360** · Google Sheets/Drive · SharePoint/OneDrive · Meta Ads · Make, n8n, ClickUp, Notion, Retool, Supabase/pgvector, FastAPI, DuckDB/Polars · Leonardo, Ideogram, PiAPI, DeepAI, Neuroflash, Midjourney, DALL-E, Sora, Higgsfield · Canva, TypDream · INPI, WIPO, RDAP/Registro.br.

## Cores de referência
SINTETICA: `#080808`, `#F4F3F0`, `#CCC9C4`, `#B7B0E5`/`#B1AAE4`, `#F2EDE9`, `#4E3D29` · SJV: `#304592`, `#5F7FB0`, `#ED8D10`, `#FFFFFF`, `#C1C6D4` · Veluna: `#401d75`, `#17c6cf`, `#12091F`, `#F7F4EF`, `#26104D`, `#23C8CF`, `#6F3FD6` · FENSOR: `#111111`, `#2EE59D` · Bold Frame: `#FF2CA0`, `#00C4F0` · Cadillac House: `#721E32`, `#EFE4DA`, `#A9A9A9`, `#1A1A1A` · Orvale: `#C8AD7F`, `#1C1C1C`, `#DCDCDC`, `#AD6433`, `#667C60`.
