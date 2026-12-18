# K2CON

> Cliente do Gabriel (consultoria de consórcios multi-administradora, Nova Lima/MG). Projeto **recém-iniciado** (2026-10). Escopo vem do documento "Processos K2CON" (Google Docs, lido em 2026-10-27).
> **Atualização 2026-11-09:** o repositório `C:\dev\K2CON` (`gabrielsilva-sintetica/k2con`, privado, 66 commits) é monorepo Rust (axum) + Next.js 16. **Portal de Parceiros "AutoCollection Clube"** no ar em demonstração (Vercel `k2con-parceiros`, Fly `k2con-parceiros-api`, Supabase `k2con`), design system `@k2con/ui`, 4 rodadas de UX, paridade com a v1. **Cadeia de lead LP → RD Station → PipeRun provada ponta a ponta sem WordPress** (05–09/11): app `apps/lps` com a LP do Gustavo Brasil em produção (`k2con-lps.vercel.app/gustavo-brasil`, branch `claude/lps-gustavo-brasil-5357ea`, ainda não mesclada). Próximos: merge das duas branches, desempenho mobile da LP, webhook de saída do PipeRun (precisa de OK), fábrica de LPs com a API do Claude, Fase 2 de produção do portal (decisões de e-mail e domínio). **Ponto de entrada para agentes: `C:\dev\K2CON\docs\continuidade\00_LEIA_PRIMEIRO.md`; índice completo: `docs/continuidade/INDICE_DO_REPOSITORIO.md`.** Decisão do Gabriel de 27/10 sobre tirar o Fly da conta da Sintetica segue aberta. Detalhes de stack/infra: `../../a2a/02_referencia_stack_k2con_para_o_painel.md`.
> *(Histórico, 2026-10-27: repositório com 39 commits, primeiro sistema entregue = Portal de Parceiros; a pasta estava vazia em 2026-10-20 e o código chegou a partir de 2026-10-23.)*

## Resumo
- Quatro frentes: **Sistema de Parcerias**, **Social Selling**, **Landing Pages e Automações**, **Marketing**; mais uma lista de prioridades comerciais e administrativas.
- Prioridades de ataque declaradas: (1) **estrutura de social selling**, (2) **estrutura de benchmarking**; e a ordem geral: abordagem comercial → administrativo → sistema de marketing.
- Ferramentas já em uso no cliente: **WordPress** (site e plugin de formulário), **RD Station**, **Piperun** (CRM, com webhook RD→Piperun já criado), **D4Sign** (assinaturas, "provavelmente"), Drive (notas fiscais), WhatsApp.

## Escopo por frente
### Sistema de Parcerias (sistema comercial externo)
- Organização financeira e **cálculo automático de comissões**; **painel dos parceiros** (vendas, recebidos e indicações por parceiro).
- Seção de **criativos** para o parceiro, com IA alimentada pela identidade visual e dados dele; seção de **criação de landing pages**.
- Treinamentos em produtos; manuais, apoios comerciais e simulações; **auditoria de usuários**; **papéis e acessos** separados entre interno e externo; assinatura (D4Sign).
- Tipos de parceria: **Embaixador, Indicador, Parceiro Comercial e Covendedor**. LPs exclusivas após a entrada do parceiro: **AutoCollection** e **Imóveis**.

### Social Selling
- Fluxo automático de **recebimento de dados e documentos do cliente para análise de crédito**; análises automáticas de perfil.

### Landing Pages e Automações
- Conectar as LPs a **RD Station, Piperun e WordPress**. Tudo no site é fixo; muda só **logo do parceiro, foto principal e conexão do formulário**.
- Precisa-se definir uma **taxonomia de códigos** que conecte todas as plataformas. Links de parceiros seguem um padrão (muda só o texto final do endereço). Tags com o **código do parceiro** vão para o CRM.
- **Fluxo do lead:** formulário no WordPress (plugin salva) → RD Station (tags de origem/canal, produto, parceiro; distribuição automática aos colaboradores) → webhook do Piperun.
- Indicadores: quantos leads chegaram, **vendidos e cancelados**. Materiais e tabelas com logo do parceiro **e** da K2CON.
- **Pós-venda a desenhar** para a conexão com parceiros. **Lacuna:** não existe processo padrão para "cancelado" (cliente que cancelou a cota), o que afeta diretamente a comissão parcelada do parceiro.

### Marketing
- Busca **diária** de notícias/temas; **benchmarking semanal** de formatos de post (geral e de nicho/concorrentes; engajamento; produtos de parceiros e concorrentes que vendem muito e os criativos que levaram à venda).
- Acelerar planejamento de conteúdo, pesquisa e criativo: **capa de Reels gerada automaticamente** após o vídeo; relatórios automáticos de Instagram e tráfego pago; apoio de SEO e copy; templates comerciais de apresentação; social selling automático.
- "Máquina de criativos" e "máquina de benchmarking" (nomes do documento).

### Administrativo / financeiro (prioridades de ataque)
- Sistema interno para colaboradores: treinamento; **unificação de dados de cotas, contemplações, lances e porcentagens**; simulações e análise de grupos; métricas comerciais.
- **Lances automáticos (marcado como risco).**
- Financeiro: DRE, contábil, **comissões pré-calculadas e parcelamentos**, conciliações bancárias, dashboard de metas/KPIs/orçamento.
- Fiscal: notas salvas no Drive (pagamento de colaboradores e serviços externos); emissão **por administradora, com valor cheio de comissões**. Vendas anteriores foram emitidas em outro CNPJ (e suas parcelas seguintes); **novas vendas serão emitidas no CNPJ da K2CON**.
- Lançamentos: regras de comissão e parcelamento; conexão do cliente no CRM com o lançamento no financeiro (dados de administradoras, cancelamento, reembolso); cadastro de novas regras das administradoras; **registro de vendas ligando CRM, administradoras, comissões e parcelas**; checagem de inadimplência nos sistemas das administradoras.
- **Conexão de WhatsApp (marcada como ESSENCIAL):** absorver lançamentos informais, dados de clientes e pagamentos; evitar inadimplência; reenviar informações e materiais.
- Relatórios de comissão e consolidados, planilhas de comissionamento e fluxo de caixa, acessos às administradoras.
- Transações: automatizar movimentos entre contas quando registrados.

## Conexões com outros projetos da Sintetica
- **Zombee** (agente conversacional e conexão de WhatsApp) · **Prompt-Lens / máquina de criativos** (criativos e capas) · **Finder / benchmarking** · **Zombee-Plataforma** e **Áurea** (padrões de CRM, painel de parceiros com papéis e auditoria, ledger/DRE e relatórios) · **aprendizado_frontend** (landing pages) · **Veluna** (copy e benchmarking). · LPs de parceiro usam o toolkit de geração (`agentes/geracao`, Colab Wan 2.2 / Real-ESRNet): jobs do Colab da K2CON devem usar `project` próprio (`k2con`), não `painel-a2a`.
- O "Sistema de Parcerias" (painel de parceiros + comissões + auditoria + papéis interno/externo) tem forte semelhança com o painel admin da Áurea (papéis, permissões, `audit_log`, ledger com hash encadeado) — candidato a reaproveitamento.

## Riscos e pendências
- Regra de **cancelamento de cota** e seu efeito na comissão parcelada não está definida.
- **Lances automáticos** e checagem de inadimplência em sistemas de administradoras: risco operacional/contratual; verificar permissão de acesso e termos de cada administradora.
- Dados financeiros e de crédito de clientes finais: **LGPD**; documentos para análise de crédito exigem controle de acesso e retenção.
- Dependência de acessos de terceiros (RD, Piperun, WordPress, administradoras).
- Papel exato do Gabriel e da Sintetica no contrato: cliente do Gabriel (ver `06_respostas_do_gabriel_2026-10-27.md`).

## Onde ler mais
- Google Docs "Processos K2CON": https://docs.google.com/document/d/1K7z-BSEVOM8dT2t3l0_Ssl2wQa3DSB5UKgflUFRF_2I/edit

## Decisão do Gabriel sobre infraestrutura (2026-10-27)
- O Fly da K2CON **era desnecessário nesta fase** (o Portal de Parceiros é demonstração simples). O Gabriel quer **tirá-lo da conta Fly da Sintetica** sem derrubar a plataforma de parceiros; quando o cliente existir de fato, terá **contas próprias, pagas por ele**. A revisão é feita **no chat do projeto K2CON**, não aqui. O painel A2A não depende disso.
