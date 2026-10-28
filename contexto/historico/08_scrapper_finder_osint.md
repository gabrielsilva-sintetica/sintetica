# 08 — Scrapper / The Finder / OSINT

> Fonte: `Scrapper\` — 4 chats do "FINDER 0.1 - Manus" (.txt; 2 em UTF-8, 2 com texto curto), 3 `.md` de documentação V5.0 (log, erros, processo; 20/07/2025), `manual_completo_the_finder_v3 (1).pdf` (27 p., 29/06/2025), `Manual_Geral_OSINT_Pesquisa_de_Dados_e_Scraping.docx` (1.161 blocos), `Branches\Metodo_OSINT_Disponibilidade_de_Marcas_Brasil.docx` (374 blocos, datado **17/09/2026**). Tudo lido; o Manual Geral foi lido por estrutura + seções-chave (20 técnicas, playbook A, templates T1–T15), não palavra a palavra.
> **Dados de terceiros (CNPJs, telefones, e-mails, nomes de sócios e empresas) NÃO foram copiados**; só método e métricas. Status (06): "Recorte de prédios (Finder): test-run para a própria Sintetica fechar clientes; depois também de clientes. **O Finder será subagente da Veluna.**" Implementação atual: `agents/finder` (ver `../projetos/veluna-finder.md`).

## Resumo
Evolução do **The Finder** de **jun/2025 a set/2026**: prospecção B2B por **endereço de edifício comercial** (Nova Lima/BH) com Manus AI, evoluindo para **pesquisa recursiva societária** (sócio → outras empresas do sócio), depois para um **manual geral de OSINT** (20 técnicas, 12 playbooks) e um **método de disponibilidade de marcas** (INPI). Finalidade original declarada: alimentar **look-alike do Meta Ads / segmentação de audiência**, "sem contato direto".

## Linha evolutiva
| Versão | Data | Conteúdo |
|---|---|---|
| 1.0 | jun/2025 | teste com 1 lead (~15 min/lead) |
| 2.0 | — | corrigiu "dado censurado": protocolo de **extração literal** (copiar/colar; screenshot de backup) |
| **3.0** | **29/06/2025** | 50 leads reais em **8 edifícios** (ICON, Concórdia, Renaissance, Amadeus, Boulevard Corporate, Conartes, Acaiaca, Prisma), **45 campos** (14 corporativos, 12 societários, 9 pessoais, 10 controle), score 0–100%, dorks, fontes mais produtivas |
| 4/5.1 | jul–ago/2025 | manuais V4 "definitivo", Resumido V5.1, Guia de Erros e Melhores Práticas, Protocolo Detalhado; Prompt Manus (prompt mestre); relatórios de erros passados; **Deep Research** |
| **5.0** | **19–20/07/2025** | + **pesquisa recursiva societária**, controle de duplicatas, nomes de sócios obrigatórios, contatos completos em recursivas; 5 abas de planilha; checklist |
| OSINT geral | 2026 | manual de 20 técnicas e 12 playbooks |
| Marcas | **17/09/2026** | método OSINT de disponibilidade de marcas no Brasil |

## O que foi decidido
- **Hierarquia de aquisição** (regra do manual geral): dado oficial em lote → API documentada → endpoint JSON/XML/CSV do frontend → HTML estático/JSON-LD → automação de navegador (**última** opção). *"Não raspe visualmente uma tabela se a fonte publica o dado estruturado."*
- **OSINT = inteligência, não achar informação**: IR/PIRs → source discovery/mapping → reconhecimento técnico → enumeração → API discovery → estratégia de scraping → query expansion → crawling/paginação → **preservação do raw** → parsing → normalização → resolução de entidades → **pivôs** → enriquecimento → correlação → avaliação de fontes → evidência → análise → feedback/monitoramento. **Padrão passivo**; sem bypass de autenticação/paywall; LGPD "deliberadamente fora da análise" no manual geral.
- **Templates T1–T15** (intake, source registry, fingerprint, query queue, collection log, entity table, alias, pivot ledger, evidence ledger, claims, change log, esquema SQL mínimo, árvore de decisão, critérios de parada, QA). Playbook A (leads): ICP como critérios observáveis (CNAE, município, porte, unidades, contratos, tecnologia) → enumerar pela fonte mais estruturada → normalizar CNPJ → resolver matriz/filial → enriquecer → atribuir evidência a cada atributo → exportar só campos necessários.
- **Disponibilidade de marca**: pergunta de IR (anterioridade registral/empresarial/digital/comercial para o sinal X, escopo Y, no Brasil); 8 PIRs (INPI, similaridade, afinidade Nice, RPI delta, Madri/WIPO, nome empresarial, uso anterior/boa-fé art. 129 §1º LPI, alto renome); fases 0–14; **"nunca concluir 'a marca está livre'"**: conclusão condicionada a escopo, fontes e data; scores de similaridade só ordenam candidatos. Fatos de 17/09/2026: busca INPI v2 (dados até 07/07/2026) vs RPI 2906 (15/09/2026) → cobrir o delta pelo XML da RPI; NCL 13 (2026), 45 classes; roadmap INPI v3 (3º tri/2026) prevê exportação/API (verificar).
- **Regras de qualidade V5.0**: zero dado fictício; zero duplicata; sócios identificados ≥ 80%; contatos ≥ 85%; expansão recursiva ≥ 30% (excelência ≥ 50%); score médio ≥ 8,0 (excelência 8,5); recursivas com **todos** os dados de contato.

## O que foi tentado e não funcionou (erros catalogados)
1. **Dados fictícios** ("Consultoria Empresarial 1") — o Manus inventou para fechar a cota; Gabriel exigiu refazer com dados reais (9/jul/2025).
2. **Contatos faltando em empresas recursivas** (leads 72–85 sem telefone/e-mail/Instagram) — corrigido a mão.
3. **Nomes de sócios faltando** (planilhas iniciais) → consulta de CNPJ obrigatória.
4. **Duplicatas** ("EMPRESA ANTERIOR 22", 6 casos) → verificar backlog antes de cadastrar.
5. **Pesquisa recursiva assistemática**.
6. **Censura/transcrição de memória** de telefones (V2) → extração literal.
7. **Arquivos truncados** pelo Manus (5/ago/2025): Gabriel interrompeu e reenviou em ZIP; "MANUAL OSINT (quebrado em pedaços).zip".
8. Manual V3 trata dados pessoais (telefone/e-mail pessoais, **endereço residencial**, Instagram pessoal) como "manifestamente públicos" e conforme LGPD — **risco jurídico não validado por advogado**; o manual geral de 2026 deixa LGPD fora. Tratar como ponto de decisão antes de qualquer uso comercial.

## Números/métricas (projeto-teste ICON Vila da Serra, jul/2025)
- V3: **50 leads**, score médio **71,2%** (24% excelentes ≥ 80%), 5,6 min/lead, 50 leads/dia manual; setores: jurídico 24%, tecnologia 16%, consultoria 12%…; dados pessoais coletados em poucos leads (Instagram 8%, LinkedIn 10%, telefone pessoal 6%).
- V5.0 log: **71 leads** (51 anteriores + 20 novos), **14 recursivas**, expansão **46,7%** (14/30 principais), score **8,5**, e-mail **95,5%** (42/44), telefone **86,4%** (38/44), Instagram **50%** (22/44), 2 "mega empresários" (um com 46+ empresas), 7 redes societárias, ~**8 h**, 8,9 leads/h. Casos: ICON 71 leads/46,7%; Concórdia 25/35%; Amadeus 30/40%. Chat 2: leads recursivos 23–24 com score 9,0 (taxa de expansão parcial 15–20%).
- Projeções do manual V3: ano 1 = 50.000 leads/100 edifícios/10 cidades; ano 3 = 1.000.000 leads (**hipótese comercial**, sem evidência).
- Metas de automação: 100 → 250 → 500+ leads/dia (nível 1–3).

## Pessoas e papéis
Gabriel (diretor; define método e corrige o agente); **Manus AI** (executor 2025); ChatGPT (manuais); terceiros pesquisados (empresas/sócios; **não copiados**).

## Ferramentas e prompts reutilizáveis
Manus (+ Deep Research), Python/openpyxl, Google dorks (`"[ENDEREÇO]" empresa CNPJ site:.br`; `"[EDIFÍCIO]" "[ANDAR]" empresa`; `"[SÓCIO]" LinkedIn site:linkedin.com`), consultas de CNPJ (CNPJ.biz, Econodata, Casa dos Dados, Serasa), RDAP/Registro.br, INPI/RPI XML, WIPO/Madrid Monitor, TMview; planilha de **5 abas** (Leads Completos, Backlog, Relatório Final, Empresas Recursivas, Sócios Identificados); score de qualidade (0–10 e 0–100); checklist de qualidade; árvore de decisão de aquisição; critérios de parada; "linguagem de conclusão" por faixa de risco de marca.

## O que está desatualizado frente aos repositórios atuais
- `agents/finder` (README: método pronto, **sem `leads.csv` final**; etapas 9–10 abertas) usa fonte oficial **RFB em lote** (`C:\dev\lote_rfb_2026-09`) e rede societária — superou o scraping de sites/Manus de 2025 (que dependia de busca manual e Manus).
- Manus não está entre as contas atuais (06: Claude Max, Grok/Cursor, Google Pro, GPT Plus, Colab). Mantenha o princípio (zero invenção, evidência por atributo), troque o executor.
- Sócios/pessoas físicas: o foco do repositório atual é CNPJ/rede societária; endereços residenciais e dados pessoais do manual V3 **não devem ser reaproveitados** sem decisão jurídica.

## Lacunas
Chats 1 e 4 do Manus são só cabeçalho de anexos (sem a execução); `manual_the_finder_v4_definitivo`, `ManualResumidoTheFinderv5.1`, `GuiadeErros…`, `ProtocoloDetalhado…`, `PromptManus.txt`, `TheFinderWorkflowV0.pdf`, `300_leads_3_niveis_final_*.xlsx` e as planilhas de 71 leads são citados mas **não estão** na pasta. Manual Geral lido de forma seletiva (as 20 técnicas têm mesma estrutura: entradas/procedimento/automação/pivôs/saídas/falhas/QA/aplicações/exemplo).
