"""Dados da seção Clientes (C2, T5): 5 clientes da Carteira e 7 prospects do CRM.

Gera SQL que só chama as funções da migration 20261028260000 e as de projeto/tarefa (upsert_project, upsert_task,
upsert_client, upsert_crm_deal, upsert_client_activity). Idempotente: slug e key fixos, rodar de novo só atualiza.

Uso:
  python supabase/scripts/clientes_crm_dados.py > /tmp/dados.sql            # carga inteira (banco novo)
  python supabase/scripts/clientes_crm_dados.py pesquisa > /tmp/pesquisa.sql  # só a pesquisa C2g (banco em uso)
  python supabase/scripts/clientes_crm_dados.py campos > /tmp/campos.sql      # só os campos do cadastro C2h (banco em uso)
  python supabase/scripts/clientes_crm_dados.py mercado > /tmp/mercado.sql    # só a pesquisa de mercado C2i (banco em uso)
  psql "$PAINEL_DATABASE_URL" -v ON_ERROR_STOP=1 -f /tmp/dados.sql

O modo "pesquisa" só acrescenta campos de pesquisa e atividades novas: não mexe em etapa, temperatura, prioridade,
posição nem nas tarefas antigas, para não desfazer o que o Gabriel e o Vega mudaram em produção. O modo "campos" (C2h,
migration 20261030241500) grava o cadastro (razão social, CNPJ, cidade, porte, concorrentes, ferramentas, fontes), o
ticket de referência e quem decide, e põe em next_step_at o prazo da primeira tarefa comercial aberta (só onde está vazio).

Fontes: contexto/projetos/*.md, contexto/06_respostas_do_gabriel_2026-10-27.md, git log dos repositórios (lidos em
2026-10-28), pastas do Drive (ids no MD C2) e pesquisa na web com link em cada research_md. Nada de ticket inventado:
sem valor combinado, ticket fica vazio.
"""
import json
from datetime import date, timedelta

HOJE = "2026-10-28"
DRIVE = "https://drive.google.com/drive/folders/"


def j(v):
    return "$j$" + json.dumps(v, ensure_ascii=False) + "$j$::jsonb"


CARTEIRA = [
    {
        "slug": "iocus",
        "name": "IOCUS Park Indoor",
        "segment": "parque indoor · entretenimento",
        "website": "https://iocuspark.com.br",
        "drive_folder_id": "1LTdFfwjehsfZJZDeSeXtCXS4N-nemw8I",
        "repos": ["iocusapp/iocus"],
        "tags": ["produção", "app", "nfc", "pagamentos"],
        "summary": "Sistema completo do parque indoor do Buritis: ingressos, check-in com pulseira NFC, festas, "
        "restaurante, caixa, financeiro e notificações. Em produção (API no Fly, Admin e app); a Sintetica "
        "trabalha no repositório do cliente com fork próprio.",
        "context_md": """## Quem é
IOCUS Park Indoor (Buritis, Belo Horizonte): parque de diversão indoor com lotação de 350 visitantes simultâneos. Único cliente com fluxo formal para a Sintetica (repositório do cliente `iocusapp/iocus`, fork `gabrielsilva-sintetica/iocus`).

## O que existe em produção
- Backend Rust no Fly (`iocus-alpha`, `api.iocuspark.com.br`), Admin Next.js (PDV) e app Expo; 97 migrations Supabase.
- Ingressos e passes, QR de acesso, pulseira NFC (agente Windows com leitor ACR122U e Admin como PWA/APK), extensão de tempo cobrada, festas com reserva e pagamento, restaurante, caixa, financeiro/DRE, central de notificações (Resend), site institucional.
- Pagamentos: Pagar.me no Admin e no Financeiro (cobrança de festa, estorno, chargeback, taxa/líquido).

## Pessoas
- Gabriel (Sintetica) conduz; Anderson (backend e pagamentos) e Guilherme (front do site e app) colaboram.

## Fontes
- `contexto/projetos/iocus.md` (levantamento de 2026-10-20) e `git log` de `C:\\dev\\IOCUS_Park\\iocus` (803 commits; último 2026-10-20).
- Pasta do Drive: Doc "00 Contexto IOCUS (gerado pelo agente)".""",
        "scope_md": """## Escopo em vigor
- Evolução contínua da plataforma por branches numeradas (B-series), com deploy no Fly e migrations no Supabase.
- Frentes abertas: homologação do Pix/cartão reais, NFC offline e trava em MIFARE Classic 1K, carteira (wallet, B7, aguarda contrato do Anderson), textos legais (CD-10), totem com avatar (B27 pausada).""",
        "tasks": [
            ("iocus-b36-b40", "Receita real em Resultados/Financeiro/DRE, atendimento real e extensão de tempo cobrada (B36–B40)", "done", 2),
            ("iocus-pagarme-admin", "Pagar.me no Admin e no Financeiro: cobrança de festa, estorno, chargeback e taxa", "done", 2),
            ("iocus-b41-b44", "Cor da pulseira por horário, cor no voucher, endereço de cobrança no cartão e comprovante de festa em PDF (B41–B44)", "done", 2),
            ("iocus-reserva-festa-ux", "Nova reserva de festa: steps, cadastro rápido de cliente e cotação acima da capacidade dos salões", "done", 2),
            ("iocus-deploy-b41-b44", "Confirmar em produção o deploy das B42–B44 (só a migration de cores está no remoto)", "running", 1),
            ("iocus-pagarme-taxas", "Validar o Pagar.me real: o job payments_fee_sync achou 7 cobranças e não leu nenhuma taxa", "running", 1),
            ("iocus-nfc-mifare", "Travar a pulseira só em MIFARE Classic 1K (agente ainda em modo teste)", "backlog", 2),
            ("iocus-nfc-offline", "Homologar NFC offline e o protocolo de saída de crianças", "backlog", 2),
            ("iocus-wallet", "Carteira do cliente (wallet, B7): aguarda o contrato do Anderson", "blocked", 3),
            ("iocus-totem-mira", "Totem com avatar (Mira, B27): pausado", "backlog", 4),
        ],
    },
    {
        "slug": "aurea-custodia",
        "name": "Áurea Custódia",
        "segment": "custódia e negociação de moedas comemorativas",
        "website": "https://realolimpico.com.br",
        "drive_folder_id": "1eiz7KOZgni_7_eqbQKK62TkGd8vM6EMA",
        "repos": ["gabrielsilva-aureacustodia/AureaCustodiaMVP"],
        "tags": ["produção", "fintech", "marca Real Olímpico"],
        "summary": "Plataforma Real Olímpico: custódia física de moedas comemorativas olímpicas, marketplace entre clientes "
        "e cobranças reais por Pix e cartão. O Gabriel é sócio (16%) e cuida do marketing; a Sintetica toca a plataforma.",
        "context_md": """## Quem é
AUREA CUSTODIA LTDA, nome fantasia **Real Olímpico**: custódia física de moedas comemorativas olímpicas em cofre, recibo digital, marketplace de negociação entre clientes e, no futuro, crédito com garantia. O Gabriel é sócio com 16% e o contrato de marketing é dele.

## O que existe em produção
- Next.js 15 + Supabase + Vercel; domínio `realolimpico.com.br` desde 2026-09-20.
- Mercado Pago (Checkout Pro, Pix, webhook), ledger append-only com hash encadeado, DRE, painel `/admin` com papéis, atendimento por WhatsApp, custódia mensal por moeda (R$ 2,00/mês), faturas por lote, caixas do cofre, saques aprovados pela equipe.
- Outubro: brandbook do Real Olímpico aplicado na landing, na plataforma do cliente e no painel administrativo; controle financeiro; correção do cron de custódia (parou de cobrar em 21/10); logística com rastreio.

## Fontes
- `contexto/projetos/aurea-custodia.md` e `git log` de `C:\\dev\\AureaCustodiaMVP` (314 commits; último 2026-10-27).""",
        "scope_md": """## Escopo em vigor
- Operação e evolução da plataforma em produção (pagamentos, custódia, logística, painel administrativo).
- Marketing da marca Real Olímpico (contrato do Gabriel).
- Pendências conhecidas: rotação da senha de banco do registro RA-12; repositório a ser fechado (privado).""",
        "tasks": [
            ("aurea-brandbook", "Brandbook do Real Olímpico aplicado na landing, na plataforma do cliente e no painel administrativo", "done", 2),
            ("aurea-financeiro", "Controle financeiro no painel administrativo", "done", 2),
            ("aurea-cron-custodia", "Corrigir o cron de custódia que parou de cobrar em 21/10 (cobrança conta por conta)", "done", 1),
            ("aurea-rastreio", "Logística: botão de atualizar rastreio e fim do falso alarme de envio aberto", "done", 2),
            ("aurea-ra12", "Rotacionar a senha de banco do registro RA-12", "backlog", 1),
            ("aurea-repo-privado", "Fechar o repositório (privado)", "backlog", 2),
            ("aurea-payouts", "Ligar os Payouts do Mercado Pago (construídos e desligados)", "backlog", 3),
        ],
    },
    {
        "slug": "k2con",
        "name": "K2CON",
        "segment": "consultoria de consórcios multi-administradora",
        "website": None,
        "drive_folder_id": "1KI1cS2_Hbnh2AL2nu4c_TYk3qYNjnPhr",
        "repos": ["gabrielsilva-sintetica/k2con"],
        "tags": ["parceiros", "comissões", "rust", "next"],
        "summary": "Consultoria de consórcios (Nova Lima/MG). Primeiro sistema entregue: Portal de Parceiros "
        "\"AutoCollection Clube\" (Rust + Next.js 16). Próximas frentes: social selling, landing pages e automações, "
        "marketing e o administrativo-financeiro.",
        "context_md": """## Quem é
K2CON: consultoria de consórcios multi-administradora em Nova Lima/MG. Cliente do Gabriel; projeto iniciado em 2026-10.

## O que existe
- Monorepo Rust (axum) + Next.js 16 (`gabrielsilva-sintetica/k2con`, 39 commits até 2026-10-24) com Supabase, API no Fly e Vercel.
- **Portal de Parceiros "AutoCollection Clube"** entregue: design system `@k2con/ui` a partir do brandbook, jornada da comissão, menu por seções, cadastro do parceiro com logo e capas, conectores prontos (webhooks, fila de saída, LPs).
- Ferramentas do cliente: WordPress, RD Station, Piperun (webhook RD→Piperun), D4Sign, Drive, WhatsApp.

## Fontes
- `contexto/projetos/k2con.md`; Doc "Processos K2CON" no Drive; `git log` de `C:\\dev\\K2CON`.""",
        "scope_md": """## Frentes (Doc "Processos K2CON")
1. **Sistema de Parcerias:** comissões automáticas, painel do parceiro, criativos com IA, LPs, treinamentos, auditoria, papéis interno/externo. Tipos: Embaixador, Indicador, Parceiro Comercial, Covendedor.
2. **Social Selling:** recebimento de dados e documentos para análise de crédito.
3. **Landing Pages e Automações:** WordPress → RD Station → Piperun, taxonomia de códigos de parceiro, indicadores de vendidos e cancelados.
4. **Marketing:** notícias diárias, benchmarking semanal, capas de Reels, relatórios automáticos.
5. **Administrativo/financeiro:** cotas, contemplações e lances; DRE, comissões e parcelamentos, conciliação; conexão de WhatsApp (essencial).

Prioridades declaradas: estrutura de social selling e de benchmarking. Decisão de 2026-10-27: tirar o Fly da K2CON da conta da Sintetica quando o cliente tiver contas próprias.""",
        "tasks": [
            ("k2con-portal-b1-b5", "Portal de Parceiros: cadastro, comissões, conteúdos e conectores (B1–B5)", "done", 1),
            ("k2con-design-system", "Design system @k2con/ui e redesenho \"Cume\" do Portal de Parceiros", "done", 2),
            ("k2con-infra", "API no Fly, Vercel ligada ao GitHub e deploy automático (INFRA-006 a 009)", "done", 2),
            ("k2con-social-selling", "Estrutura de social selling (prioridade 1 do cliente)", "backlog", 1),
            ("k2con-benchmarking", "Estrutura de benchmarking semanal (prioridade 2 do cliente)", "backlog", 1),
            ("k2con-lps", "Landing pages ligadas a WordPress, RD Station e Piperun com taxonomia de códigos", "backlog", 2),
            ("k2con-cancelamento", "Definir a regra de cancelamento de cota e o efeito na comissão parcelada", "blocked", 2),
            ("k2con-fly", "Tirar o Fly da K2CON da conta da Sintetica sem derrubar o portal", "backlog", 3),
        ],
    },
    {
        "slug": "fensor",
        "name": "FENSOR",
        "segment": "marketing · criativos e tráfego pago",
        "website": None,
        "drive_folder_id": "14DxfW_oskUkWABOkGkRL8GhINXD4ai2U",
        "repos": [],
        "tags": ["criativos", "tráfego pago"],
        "summary": "Cliente do Gabriel para geração de criativos e gestão de tráfego pago. Material no Drive: "
        "onboarding, estratégia de marketing e a pasta de anúncios.",
        "context_md": """## Quem é
FENSOR: cliente do Gabriel para o serviço de **geração de criativos e gestão de tráfego** (resposta do Gabriel em 2026-10-27). O Gabriel é o contato e executa.

## Material no Drive
- "FENSOR OnBoarding" (Doc `1tNNvIJ_m0oRwynPSjUSORSaq1S1JXK5kr5h0B7KwO9E`)
- "Fensor | Estratégia MKT" (Doc `1FuUWKIGjrdCqSEifRL2nhm_U-gUlCosp39By58OUoN0`)
- Pasta de anúncios (ADs)

## Fontes
- `contexto/06_respostas_do_gabriel_2026-10-27.md`; pasta do Drive. O Vega completa este contexto lendo os Docs na rotina diária.""",
        "scope_md": "## Escopo\n- Geração de criativos (máquina de criativos da Sintetica).\n- Gestão de tráfego pago e relatório de resultado.\n- Contrato: R$ 2.000/mês por 12 meses (Doc \"00 Contexto FENSOR\" no Drive).",
        "deal": {"title": "Criativos e gestão de tráfego (contrato de 12 meses)", "ticket_cents": 200000, "ticket_kind": "monthly"},
        "tasks": [
            ("fensor-onboarding", "Onboarding do cliente (Doc FENSOR OnBoarding)", "done", 2),
            ("fensor-estrategia", "Estratégia de marketing (Doc Fensor | Estratégia MKT)", "done", 2),
            ("fensor-criativos", "Produção de criativos e anúncios (pasta ADs)", "running", 1),
            ("fensor-trafego", "Gestão de tráfego pago e relatório do mês", "running", 1),
        ],
    },
    {
        "slug": "via-permuta",
        "name": "Via Permuta",
        "segment": "rede de permuta multilateral",
        "website": None,
        "drive_folder_id": "1LWQ1s1gSt2AttzEhkLzCgPIzNZQr61-O",
        "repos": [],
        "tags": ["zombee", "whatsapp", "mvp"],
        "summary": "Rede de permuta com cerca de 4.700 associados. Agente Zombee de WhatsApp (MVP-4, modelo controlador "
        "de operação) em produção; escopo prático e planilhas do MVP no Drive.",
        "context_md": """## Quem é
Via Permuta: rede de permuta com cerca de 4.700 associados. Cliente do Gabriel.

## O que existe
- Agente Zombee de WhatsApp em produção (MVP-4): 23 guardas nomeadas, grupo + privado, idempotência; é o modelo "controlador de operação" do método Zombee (um evento dispara a cascata para várias pessoas e sistemas).
- No Drive: "Escopo Prático: ViaPermuta" (`12BQ2KtUTf_JFnIM05fWhHhKQauzLgjWsVpZUtwn4AG8`), planilhas do MVP e o termo de associação.

## Riscos
- Credenciais de produção do Oracle da Via Permuta apareceram num chat do Grok (`contexto/04_riscos_e_pendencias.md`): trocar.

## Fontes
- `contexto/00_a_sintetica_em_uma_pagina.md`, `contexto/projetos/zombee-agente.md`, pasta do Drive.""",
        "scope_md": "## Escopo\n- Agente de WhatsApp da operação (Zombee MVP-4).\n- MVP descrito no Doc \"Escopo Prático: ViaPermuta\".",
        "tasks": [
            ("via-permuta-mvp4", "Agente Zombee MVP-4 em produção (grupo + privado, 23 guardas)", "done", 1),
            ("via-permuta-escopo", "Revisar o escopo prático e as planilhas do MVP", "ready", 2),
            ("via-permuta-oracle", "Trocar as credenciais do Oracle que apareceram num chat do Grok", "backlog", 1),
        ],
    },
]

CRM = [
    {
        "slug": "all-hands",
        "name": "Grupo All Hands",
        "segment": "parceria comercial · carteira de 100 empresas",
        "drive_folder_id": "1_lOM75_mTiDWT_pwZw2BiOo60uEFqLBN",
        "contacts": [{"name": "Tiago Patrício", "role": "Grupo All Hands"}],
        "summary": "Parceria com o Tiago Patrício: o Grupo All Hands tem 100 clientes mapeados com dores a resolver "
        "em conjunto com a Sintetica.",
        "research_md": """## Pesquisa (2026-10-28)
- Busca pública por "Grupo All Hands" + Tiago Patrício não achou site nem registro da empresa; os resultados são homônimos sem relação. Fonte da relação: brief do Gabriel (2026-10-28).
- **A confirmar com o Tiago:** CNPJ, site, setor dos 100 clientes, modelo da parceria (indicação, revenda ou coentrega) e divisão de receita.

## Leitura do modelo
A parceria funciona como canal: cada um dos 100 clientes vira um diagnóstico curto (o "ponto de entrada pequeno" da Sintetica: um agente SDR, uma automação de CRM, uma esteira de criativos ou uma auditoria) e se amplia por evidência.""",
        "deal": {
            "title": "Parceria: 100 clientes mapeados com dores",
            "stage": "contacted", "temperature": "warm", "priority": 2,
            "pains_md": "- 100 clientes já mapeados, com dores levantadas, sem quem execute a solução.\n- Falta um modelo de parceria definido (indicação, revenda ou coentrega).",
            "offer_md": "- Diagnóstico padrão por cliente (formulário + conversa de 30 min) e proposta de entrada pequena.\n- Painel compartilhado da carteira da parceria (este CRM) com o andamento de cada empresa.",
            "next_step": "Primeira conversa com o Tiago para receber a lista dos 100 clientes e fechar o modelo da parceria",
            "source": "indicação / parceria",
        },
        "tasks": [("Receber do Tiago a lista dos 100 clientes com as dores", 3), ("Propor o modelo de parceria e a divisão de receita", 5)],
    },
    {
        "slug": "doiz",
        "name": "DOIZ Life",
        "segment": "aluguel de casas de luxo no Nordeste",
        "website": "https://doiz.life",
        "drive_folder_id": "1A8ThEux8qtlBqsUbGt19vYJyF4tGSVRL",
        "contacts": [],
        "summary": "Plataforma de aluguel de casas de luxo no Nordeste (234 casas: 231 parceiras e 3 exclusivas). A Sintetica "
        "treinou o catálogo (702/702) e montou o agente SDR de WhatsApp da Zombee, que aguarda o import no Sim Studio.",
        "research_md": """## Pesquisa e contexto (2026-10-28)
- Site `doiz.life`, Instagram `@doiz.life` (~17,6 mil seguidores em 09/10/2026): "O jeito inteligente & agradável de alugar uma casa de luxo no Nordeste".
- 234 casas: Preá-CE 76, Trancoso-BA 80, Arraial d'Ajuda-BA 37, Santo André-BA 14, Praia do Forte-BA 4, outras 23. Exclusivas: Botanik Preá, Vila Maya, Casa Life Maraú 516.
- Já feito pela Sintetica: base de conhecimento por casa (docs 01/02/03 + fotos, 702 de 702 IDs conferidos), índice de casas publicado no Drive (14/10) e o agente DOIZ-SDR v1 (20 blocos; 60 verificações de Function).
- Falta: import no Sim Studio, primeiro teste real, desligar o bot quando o humano assume, pinos exatos de dezenas de casas (pedir à DOIZ).
- Responsável do lado da DOIZ: **não identificado** nos documentos.

Fontes: `contexto/projetos/doiz-catalogo.md`, `contexto/projetos/zombee-agente.md`, pastas DOIZ no Drive.""",
        "deal": {
            "title": "Agente SDR de WhatsApp com o catálogo de 234 casas",
            "stage": "follow_up", "temperature": "warm", "priority": 2,
            "pains_md": "- Leads de WhatsApp pedem casa, data e preço; o atendimento humano não dá conta do volume.\n- Casas parceiras dependem de confirmação do proprietário.",
            "offer_md": "- Agente SDR (Zombee) que responde com o catálogo, qualifica e passa para o atendente na confirmação de data.\n- Índice de casas mantido pelo agente; integração futura com o CRM da Zombee.",
            "next_step": "Importar o DOIZ-SDR no Sim Studio e rodar o primeiro teste real com a DOIZ",
            "source": "cliente nomeado no site",
        },
        "tasks": [("Importar o DOIZ-SDR no Sim Studio e rodar o primeiro teste", 2), ("Pedir à DOIZ os pinos exatos das casas sem localização", 4)],
    },
    {
        "slug": "faenol",
        "name": "FAENOL",
        "segment": "gestão de convênios (saúde e educação)",
        "drive_folder_id": "1F7574lv3tW-c7z2cZo-vQsO7H14z2d2I",
        "contacts": [],
        "summary": "Proposta de gestão financeira com painéis de controle: projeção por convênio (Saúde e Educação), "
        "comprovantes do WhatsApp classificados, folha, contratos e demandas. Proposta e protótipo já entregues.",
        "research_md": """## Contexto lido (2026-10-28)
- Protótipo "Painel Integrado de Gestão" (artefato Claude) montado com dados reais das planilhas da FAENOL e dados simulados para completar o fluxo: metas, projeção de custos e projeção financeira trimestral por convênio (Saúde e Educação), classificação de comprovantes do WhatsApp com aprovação humana na conciliação, calculadora de folha (INSS, FGTS, PIS, provisões), contratos com alertas, demandas por subsetor e busca por tags.
- Dores observadas nas planilhas: pagamentos e solicitações chegam por WhatsApp sem rastreio; contratos sem formalização (21 de 29 regularizados); demandas em atraso (de 20 para 9); sem balancete mensal real; erro de fórmula na folha.
- Proposta comercial no Drive: `Proposta_Gestao_Financeira_Paineis_Controle_Sintetica.docx` (id `14w7uDHSYRi_Oph2AOgVEvG0EQ5qEVByP`). Valor da proposta (24/08): **R$ 3.500/mês, mínimo de 6 meses** (Doc "00 Contexto FAENOL" no Drive).

Fontes: [protótipo](https://claude.ai/code/artifact/4a03d37e-b42b-44bb-bfac-6b24027cfa9d), pasta CRM › FAENOL no Drive.""",
        "deal": {
            "title": "Gestão financeira e painéis de controle",
            "stage": "proposal", "temperature": "hot", "priority": 1,
            "ticket_cents": 350000, "ticket_kind": "monthly",
            "pains_md": "- Pagamentos e pedidos por WhatsApp sem rastreio.\n- Contratos sem formalização e demandas atrasadas.\n- Sem balancete mensal; erro de fórmula na folha.",
            "offer_md": "- Painel integrado: metas, projeção por convênio, conciliação de comprovantes do WhatsApp, folha, contratos e demandas.\n- Relatórios exportáveis.",
            "next_step": "Reunião de fechamento da proposta de gestão financeira",
            "source": "proposta enviada",
        },
        "tasks": [("Confirmar o valor e o prazo da proposta enviada", 2), ("Marcar a reunião de fechamento", 3)],
    },
    {
        "slug": "azzas",
        "name": "Grupo Azzas",
        "segment": "varejo de moda · Azzas 2154",
        "website": "https://ri.azzas2154.com.br",
        "drive_folder_id": "1OQ_KBPq3QGSWjp4OkULKCDeNhcHSAHJ8",
        "contacts": [],
        "summary": "Azzas 2154 (fusão Arezzo&Co + Grupo Soma; Farm, Animale, Hering, Reserva, Schutz e outras). Lead frio: "
        "CRM e agente conversacional para uma das lojas que usa o CRM Dito, com função integrada para as malas de "
        "roupa entregues aos clientes.",
        "research_md": """## Pesquisa (2026-10-28)
### A empresa
- **Azzas 2154** nasceu da fusão de Arezzo&Co e Grupo Soma (2024) e reúne cerca de 30 marcas (Arezzo, Schutz, Farm, Animale, Hering, Reserva, Maria Filó, NV…). Faturamento previsto na fusão: perto de R$ 12–13 bilhões por ano. [Bloomberg Línea](https://www.bloomberglinea.com.br/negocios/azzas-2154-vai-encerrar-marcas-alme-dzarm-reversa-e-simples-e-avalia-outras-tres/)
- Encerrou Alme, Dzarm, Reversa e Simples (cerca de R$ 411 milhões, ~3% do total). [Bloomberg Línea](https://www.bloomberglinea.com.br/negocios/azzas-2154-vai-encerrar-marcas-alme-dzarm-reversa-e-simples-e-avalia-outras-tres/)
- Em set/2026 os acionistas Alexandre Birman e Roberto Jatahy acordaram dividir a companhia de novo em Arezzo&Co e Soma (depende de aprovação). [Meio & Mensagem](https://www.meioemensagem.com.br/marketing/grupo-azzas-2154-sera-dividido-em-arezzoco-e-soma) — **atenção:** a loja-alvo pode mudar de lado na cisão.
- O CTO da Azzas disse em mai/2026 que IA no varejo é "escalar o que funciona", não experimentar mais. [Mercado & Consumo](https://mercadoeconsumo.com.br/04/05/2026/noticias-varejo/ia-no-varejo-nao-existe-bala-de-prata-o-jogo-e-escalar-o-que-funciona-diz-cto-da-azzas/amp/)

### O CRM Dito
- CRM de varejo omnichannel: une interações on e offline e mede campanha por marca, loja e vendedora. [TrustRadius](https://www.trustradius.com/products/dito-crm/details)
- Case **Animale** (2022): cada cliente ligada a uma loja e a uma vendedora preferida (frequência e gasto), carteira por vendedora e agenda digital de vendas que influenciou 46,9% da receita das lojas. [Case Dito Animale](https://blog.dito.com.br/wp-content/uploads/2022/01/Case-Dito-Animale.pdf)
- Case Dress To: carteiras segmentadas por vendedora e contato por ligação e WhatsApp. [Case Dito Dress To](https://blog.dito.com.br/wp-content/uploads/2021/05/Case-Dito-Dress-To.pdf)
- Não achei lista pública de integrações do Dito: confirmar API e webhooks com a loja.

### As malas de roupa
- Não há registro público do programa de malas (provador em casa) das marcas do grupo: é processo interno da loja. Levantar com a loja: quem monta a mala, prazo de devolução, como entra no estoque e no Dito, como a venda é registrada.

## Hipótese de entrada
Agente de WhatsApp da vendedora que lê a carteira do Dito, sugere a mala pelo histórico da cliente, controla envio e devolução e lança a venda; painel da mala (enviadas, em casa, devolvidas, convertidas).""",
        "deal": {
            "title": "CRM e agente conversacional com as malas de roupa",
            "stage": "inbound", "temperature": "cold", "priority": 3,
            "pains_md": "- Malas de roupa entregues às clientes sem controle integrado ao CRM.\n- Carteira das vendedoras no Dito sem agente que ajude no dia a dia.",
            "offer_md": "- Agente conversacional da vendedora integrado ao Dito.\n- Função de mala: montar, enviar, acompanhar devolução e registrar a venda.",
            "next_step": "Descobrir qual loja do grupo usa o Dito e quem decide sobre CRM ali",
            "source": "lead frio",
        },
        "tasks": [("Identificar a loja que usa o Dito e o decisor", 5), ("Levantar o processo atual das malas de roupa", 10)],
    },
    {
        "slug": "grupo-colabor",
        "name": "Grupo Colabor",
        "segment": "engenharia e segurança do trabalho · parceiros",
        "drive_folder_id": "1r5czzRE4O5CuxqQWfBfWo9niNpJ3tJfq",
        "contacts": [{"name": "Luciana Aquino", "role": "Grupo Colabor"}],
        "summary": "Painel de execuções e parceiros (tarefas e trabalhos de segurança) e agentes conversacionais com "
        "engenheiros parceiros e clientes. Contato: Luciana Aquino.",
        "research_md": """## Pesquisa (2026-10-28)
- A busca pública por "Grupo Colabor" (e com Luciana Aquino) não achou site nem registro da empresa. Fonte do escopo: brief do Gabriel (2026-10-28).
- **A confirmar com a Luciana:** CNPJ, site, quantos engenheiros parceiros e clientes, tipos de serviço de segurança (laudos, PGR, treinamentos NR), ferramentas atuais.

## Leitura do caso
Operação de serviços técnicos com rede de parceiros: o painel de execuções do tipo do painel A2A (tarefas, prazos, evidências, parceiro responsável) mais um agente de WhatsApp que conversa com engenheiros e clientes (agendamento, pendência de documento, entrega de laudo).""",
        "deal": {
            "title": "Painel de execuções e parceiros com agentes conversacionais",
            "stage": "contacted", "temperature": "warm", "priority": 2,
            "pains_md": "- Execuções de segurança espalhadas entre parceiros, sem painel único.\n- Comunicação com engenheiros e clientes manual.",
            "offer_md": "- Painel de execuções, parceiros e tarefas.\n- Agentes conversacionais com engenheiros parceiros e clientes.",
            "next_step": "Diagnóstico com a Luciana: serviços, parceiros, clientes e ferramentas atuais",
            "source": "contato direto",
        },
        "tasks": [("Marcar o diagnóstico com a Luciana Aquino", 3), ("Pesquisar os clientes atendidos pelo Grupo Colabor", 7)],
    },
    {
        "slug": "mercure-hotel",
        "name": "Mercure Hotel",
        "segment": "hotelaria · restaurante",
        "website": "https://all.accor.com/hotel/3575/index.pt-br.shtml",
        "drive_folder_id": "1ld0y0_b9ELwG21V7CTY4cZgeHMvgzlwg",
        "contacts": [],
        "summary": "Sistema de restaurante e estoque ligado ao financeiro, e agente conversacional para freelancers, "
        "colaboradores internos e externos e clientes.",
        "research_md": """## Pesquisa (2026-10-28)
- **Qual unidade:** a confirmar. Em BH há o **Mercure Belo Horizonte Lourdes** (Av. do Contorno, 7315; ~371–379 apartamentos; restaurante japonês UDON e bar) e o Mercure Savassi; em Nova Lima, o Mercure Apts Vila da Serra. [Accor](https://all.accor.com/hotel/3575/index.ko.shtml) · [Diário do Turismo](https://diariodoturismo.com.br/hotel-mercure-belo-horizonte-lourdes-completa-20-anos)
- O Mercure Lourdes teve disputa entre proprietários e a Accor sobre o contrato de gestão (até 2029); a Justiça manteve a operação em liminar (mar/2025). Status atual não confirmado. [Correio Braziliense](https://www.correiobraziliense.com.br/turismo/2025/03/7086442-modelo-franquia-pode-manter-bandeira-de-importante-hotel-em-belo-horizonte.html)
- Implicação: em hotel de bandeira Accor, sistemas centrais (PMS, reservas) são da rede; a oferta deve focar no que é da unidade (restaurante, estoque, financeiro local, comunicação com freelancers).""",
        "deal": {
            "title": "Restaurante, estoque e financeiro com agente para a equipe",
            "stage": "follow_up", "temperature": "warm", "priority": 2,
            "pains_md": "- Restaurante e estoque desligados do financeiro.\n- Escala e comunicação com freelancers e colaboradores manual.",
            "offer_md": "- Sistema de restaurante e estoque ligado ao financeiro.\n- Agente conversacional para freelancers, colaboradores internos e externos e clientes.",
            "next_step": "Retomar depois da visita e confirmar a unidade e os sistemas da rede que não podem ser trocados",
            "source": "contato direto",
        },
        "tasks": [("Confirmar a unidade do Mercure e o decisor local", 2), ("Mapear o que é sistema da Accor e o que é da unidade", 6)],
    },
    {
        "slug": "piemonte-hotel",
        "name": "Piemonte Hotel",
        "segment": "hotelaria · eventos",
        "drive_folder_id": "1zd-v41pMvZ8OcR5LMIbrFugwgBECyg1y",
        "contacts": [],
        "summary": "Hotel independente na Vila da Serra (Nova Lima). Escopo de tudo da Mercure e mais: sistema completo de "
        "hotel, restaurante integrado, financeiro e contábil e check-in.",
        "research_md": """## Pesquisa (2026-10-28)
- **Piemonte Hotel**, Rua Ministro Orozimbo Nonato, 488, Vila da Serra, Nova Lima/MG, perto do BH Shopping; 71–75 quartos, 4 salas de eventos (até 150 pessoas em auditório), estacionamento, sauna e academia; nota 8,1 no Trip.com (43 avaliações). [Trip.com](https://nz.trip.com/hotels/nova-lima-hotel-detail-3612988/piemonte-hotel) · [Meetings & Conventions](https://www.meetings-conventions.com/Meeting-Event-Venues/Belo-Horizonte-Brazil/Convention-Hotel/Piemonte-Hotel-p9453663)
- Reserva online pelo motor Omnibees (cadeia 3179, hotel 5826). [Omnibees](https://book.omnibees.com/chain/3179/hotel/5826?lang=en-US)
- Implicação: hotel independente, sem sistema de rede imposto; cabe o sistema completo (reservas integradas ao Omnibees, check-in, restaurante, eventos, financeiro e contábil). Fica a 10 minutos da Sintetica (Nova Lima).""",
        "deal": {
            "title": "Sistema completo do hotel: check-in, restaurante, financeiro e contábil",
            "stage": "contacted", "temperature": "hot", "priority": 1,
            "pains_md": "- Sistemas separados para hospedagem, restaurante e financeiro.\n- Check-in e contábil manuais.",
            "offer_md": "- Sistema completo do hotel com check-in, reservas (ligado ao Omnibees), eventos e restaurante integrado.\n- Financeiro e contábil; agente conversacional para equipe, freelancers e hóspedes.",
            "next_step": "Agendar a visita técnica ao hotel",
            "source": "contato direto",
        },
        "tasks": [("Agendar a visita técnica ao Piemonte", 2), ("Levantar o sistema atual de reservas e o uso do Omnibees", 5)],
    },
]


# ---------------------------------------------------------------- C2g: pesquisa e enriquecimento (2026-10-28)
# Só acrescenta: research_md, summary, context_md (menos na IOCUS, reescrita pelo Vega), pains_md, offer_md, next_step
# e atividades com chave nova. Não manda etapa, temperatura, prioridade, posição nem tarefas antigas (o que o Gabriel
# mexeu na tela fica). Ticket de referência só no texto, marcado como estimativa.
PESQUISA_DIA = "2026-10-28"

PESQUISA = {
    "all-hands": {
        "summary": "Allhands: comunidade de cerca de 100 empresários mineiros com negócios validados, fundada e liderada pelo "
        "Tiago Patrício (BH). Os \"100 clientes mapeados\" são os membros: canal de parceria para a Sintetica resolver as "
        "dores deles.",
        "context_md": """## Quem é
**Allhands** (allhands, @allhandshub): rede de apoio de empresários de Minas Gerais, com cerca de 100 membros, a maioria entre 25 e 40 anos, com negócio e produto validados e faturando. Fundador e CEO: **Tiago Patrício** (Belo Horizonte).

## Relação com a Sintetica
- Prospect "em desenvolvimento para fechar contrato" (Gabriel, 27/10). Pedido: resolver em parceria as dores dos 100 clientes mapeados pelo Tiago.
- Não há proposta, contrato nem ata no Drive (pasta CRM › ALL HANDS).

## Contatos
- Tiago Patrício: fundador e CEO da Allhands; contato da parceria.

## Fontes
- Doc "00 Contexto ALL HANDS", "Lista de prospects do Gabriel", "Máquina A2A - V1" (28/10).
- Pesquisa na web de 28/10 (aba Pesquisa).""",
        "research_md": """## Pesquisa (2026-10-28)
### A empresa
- **Allhands** é uma rede de apoio de empresários mineiros: cerca de **100 membros**, maioria de 25 a 40 anos; só entra quem tem negócio e produto validados e faturando. Os membros somam cerca de **R$ 10 bilhões/ano** de faturamento; meta de 1.000 membros até 2028, dobrar até o fim de 2026 e expandir para Florianópolis (2026), Curitiba e Goiânia; reuniões em Boston e Miami no 1º semestre de 2026. Em cinco casos, membros já investiram no negócio de outro. [Diário do Comércio, 08/10/2025](https://diariodocomercio.com.br/negocios/rede-apoio-allhands-expansao/)
- Encontros presenciais em BH com convidados (ex.: fundador da Queima Diária). [BH Em Pauta](https://bhempauta.com/matheus-beirao-participa-de-encontro-do-allhands-em-belo-horizonte/)

### A pessoa-chave (só informação profissional pública)
- **Tiago Patrício**: fundador e CEO da Allhands, Belo Horizonte; assina artigo de opinião sobre diversificação de negócios (tecnologia, novos canais e modelos híbridos como proteção). [LinkedIn](https://www.linkedin.com/in/tiago-patricio-372039163/) · [Diário do Comércio, 20/01/2026](https://diariodocomercio.com.br/opiniao/artigo/diversificacao-negocios-sobrevivencia-visao-futuro/)

### Leitura
- Os "100 clientes mapeados" batem com o número de membros da Allhands: a parceria é um **canal para empresários que já faturam**, com dores de crescimento (vendas, atendimento, gestão), exatamente o perfil das entradas pequenas da Sintetica.
- O discurso do Tiago (diversificar com tecnologia e novos canais) casa com agentes de WhatsApp, automação comercial e painéis de gestão.

### A confirmar com o Tiago
- Modelo: indicação, coentrega ou benefício para membros; divisão de receita; quem fala com cada membro.
- Lista dos membros com setor e dor; se há encontro mensal onde a Sintetica possa apresentar casos.""",
        "pains_md": "- Cerca de 100 empresários com dores de crescimento mapeadas, sem fornecedor de tecnologia de confiança dentro da rede.\n- A Allhands quer dobrar de tamanho e expandir para outras capitais: precisa de benefícios concretos para os membros.\n- Falta o modelo da parceria (indicação, coentrega ou benefício) e a divisão de receita.",
        "offer_md": "- **Benefício Sintetica para membros:** diagnóstico de 30 min por membro e uma entrada pequena (agente SDR de WhatsApp, automação de CRM, esteira de criativos ou painel de gestão).\n- **Apresentação num encontro da Allhands** com os casos IOCUS, FENSOR e Via Permuta (clientes do Gabriel).\n- **Painel da parceria** neste CRM: cada membro como lead com origem \"Allhands\".\n- **Ticket de referência (estimativa da Sintetica):** entradas de R$ 600 a R$ 3.500/mês por membro (faixa dos contratos atuais do Gabriel) e comissão de 10% a 20% para a Allhands por contrato fechado.",
        "next_step": "Conversa com o Tiago para fechar o modelo da parceria e marcar a apresentação da Sintetica num encontro da Allhands",
        "tasks": [("Preparar a apresentação de 15 min com 3 casos para um encontro da Allhands", 5),
                  ("Definir a oferta-padrão para membros (diagnóstico + entrada pequena) e a comissão", 7)],
    },
    "azzas": {
        "summary": "Azzas 2154 (Arezzo&Co + Soma; Farm, Animale, Hering, Reserva, Schutz e outras ~30 marcas). Em cisão: "
        "Cade aprovou em 14/10/2026 a separação em Arezzo&Co e Soma. Lead frio: agente da vendedora integrado ao CRM Dito "
        "com controle das malas (venda condicional).",
        "context_md": """## Quem é
**Azzas 2154** (AZZA3): grupo de moda listado na B3, da fusão de Arezzo&Co e Grupo Soma (2024): cerca de 34 marcas (Arezzo, Schutz, Anacapri, Farm, Animale, Hering, Reserva, Maria Filó, NV e outras) e mais de 2 mil lojas entre próprias e franquias. Em cisão: a separação em Arezzo&Co e Soma foi aprovada pelo Cade em 14/10/2026.

## Relação com a Sintetica
- Lead frio, "em desenvolvimento para fechar contrato" (Gabriel, 27/10).
- Pedido: CRM e agente conversacional para uma das lojas, que usa o **CRM Dito**; função integrada ao CRM e ao sistema da loja para as **malas de roupa** entregues às clientes (venda condicional).

## Contatos
- Nenhum registrado no Drive: falta saber a loja e o decisor.

## Fontes
- Doc "00 Contexto AZZAS", "Máquina A2A - V1" (28/10). Pesquisa na web de 28/10 (aba Pesquisa).""",
        "research_md": """## Pesquisa (2026-10-28)
### A empresa e as notícias
- **Cisão aprovada pelo Cade sem restrições em 14/10/2026**: a Azzas 2154 se divide em **Arezzo&Co** (bloco de Alexandre Birman) e **Soma** (bloco de Roberto Jatahy); a **Farm Rio** fica numa estrutura própria (57,4% Arezzo&Co, 42,6% Soma), com o Morgan Stanley avaliando alternativas. Ainda depende de aprovações societárias. [Economic News Brasil, 15/10/2026](https://economicnewsbrasil.com.br/2026/10/15/fim-fusao-arezzo-soma-azzas/) · [InvestNews](https://investnews.com.br/negocios/birman-e-jatahy-chegam-a-acordo-e-azzas-2154-sera-dividida/amp/) · [M&C Capital](https://mercadoeconsumo.com.br/03/09/2026/mc-capital/analise-quando-a-soma-vale-menos-que-as-partes-a-cisao-da-azzas-sera-positiva/)
- **2T26:** receita líquida de cerca de R$ 2,66 bilhões (−8,2%), lucro recorrente de R$ 106,5 milhões (−62,5%), Ebitda recorrente de R$ 379,6 milhões; sell-out (lojas próprias e e-commerce) de R$ 1,7 bilhão (−1,9%) e sell-in de R$ 1,1 bilhão (−13,6%). [Mercado & Consumo](https://mercadoeconsumo.com.br/13/08/2026/mc-capital/azzas-tem-lucro-liquido-recorrente-de-r-1065-mi-no-2t-queda-anual-de-625/) · [Acessa](https://www.acessa.com/economia/2026/08/336673-azzas-tem-lucro-liquido-recorrente-de-rs-1065-mi-no-2tri26-queda-anual-de-625.html)
- **Porte:** cerca de 34 marcas e mais de 2 mil lojas entre próprias e franquias; no 4T25, 37% da receita bruta veio de lojas próprias, 21% do e-commerce, 18% de multimarcas, 14% de franquias. [Nord Investimentos](https://www.nordinvestimentos.com.br/blog/azzas-2154-azza3-resultados-4t25/)
- Já tinha encerrado Alme, Dzarm, Reversa e Simples. [Bloomberg Línea](https://www.bloomberglinea.com.br/negocios/azzas-2154-vai-encerrar-marcas-alme-dzarm-reversa-e-simples-e-avalia-outras-tres/)
- O CTO disse em mai/2026 que IA no varejo é "escalar o que funciona". [Mercado & Consumo](https://mercadoeconsumo.com.br/04/05/2026/noticias-varejo/ia-no-varejo-nao-existe-bala-de-prata-o-jogo-e-escalar-o-que-funciona-diz-cto-da-azzas/amp/)

### O CRM Dito (ferramenta que a loja usa)
- CRM de varejo com pouco mais de 200 marcas; **Farm e Animale** (marcas do grupo) aparecem entre os clientes, ao lado de C&A, Chilli Beans e Track&Field. [B2B Stack](https://www.b2bstack.com.br/compare/dito-vs-hubspot-crm)
- **Case Animale:** cada cliente ligada a uma loja e a uma vendedora preferida; a agenda digital das vendedoras influenciou **46,9% da receita das lojas físicas** (dado do próprio Dito). [Case Dito Animale](https://blog.dito.com.br/wp-content/uploads/2022/01/Case-Dito-Animale.pdf)
- Integrações listadas: Linx, VTEX, TOTVS, Shopify, Tray e outras; **não há documentação pública da API**: pedir à loja o acesso e os webhooks. [Capterra](https://www.capterra.in/software/209476/dito-crm)
- O Dito publicou em 2026 o "Clienting Index" e um playbook de WhatsApp no varejo (RFM, IA para priorizar contatos). [ABC da Comunicação](https://www.abcdacomunicacao.com.br/?p=352654)

### As malas de roupa
- No varejo de moda o nome é **venda condicional** ("malinha", "bag delivery"): a cliente recebe peças em casa, prova e devolve o que não quer. [Jornal do Comércio](https://www.jornaldocomercio.com/especiais/comercio/2022/07/855314-rede-revisita-antigo-condicional-e-leva-loja-para-a-casa-do-cliente.html)
- Não há registro público do processo de malas das marcas do grupo: é processo da loja. O ponto fraco típico é o controle de peças fora da loja (estoque, prazo de devolução, conversão e comissão da vendedora).

### Leitura
- Com a cisão, a decisão de tecnologia pode mudar de mãos: descobrir de que lado fica a loja-alvo (Arezzo&Co, Soma ou Farm).
- Entrada realista: **piloto numa loja** que já usa o Dito, sem depender da TI corporativa.""",
        "pains_md": "- Malas (venda condicional) sem controle integrado: peças fora da loja, prazo de devolução, conversão e comissão da vendedora.\n- Carteira da vendedora no Dito sem agente que ajude no dia a dia (lembrar, sugerir peças, cobrar devolução).\n- Grupo em cisão e com vendas em queda no 2T26: decisões de TI travadas no corporativo.",
        "offer_md": "- **Agente da vendedora (WhatsApp):** lê a carteira e o histórico da cliente no Dito, sugere a mala, avisa a cliente e cobra a devolução.\n- **Módulo de malas:** montar, enviar, acompanhar (em casa, devolvida, convertida), baixar estoque e lançar a venda e a comissão.\n- **Painel da loja:** malas por vendedora, conversão e peças fora.\n- **Ticket de referência (estimativa da Sintetica):** piloto numa loja com implantação de R$ 8 a 15 mil e R$ 3 a 6 mil/mês; expansão por loja ou marca.",
        "next_step": "Descobrir qual loja usa o Dito, de que lado ela fica na cisão e quem decide sobre CRM ali",
        "tasks": [("Mapear quais marcas do grupo usam o Dito (Animale e Farm citadas) e de que lado ficam na cisão", 5),
                  ("Montar a demo do fluxo da mala (condicional) com o agente da vendedora", 14)],
    },
    "grupo-colabor": {
        "summary": "Grupo Colabor (Nova Lima/MG): treinamentos NR e consultoria em segurança do trabalho desde 2011, com o "
        "CTM Móvel (van que leva o treinamento à empresa), mais de 40 mil pessoas treinadas em MG, PA, ES, RJ e MA e "
        "associado ao IBRAM. Contato: Luciana Aquino. Proposta: painel de execuções e parceiros com agentes de WhatsApp.",
        "context_md": """## Quem é
**Grupo Colabor** (Grupo Colabor Consultoria e Treinamentos, Nova Lima/MG): treinamentos de segurança do trabalho (NR05 CIPA, NR10, NR33, NR35 e outras), consultoria de adequação às NRs e cultura de segurança. Diferencial declarado: **CTM Móvel**, uma van com carreta que leva o treinamento até a empresa. Atende MG, PA, ES, RJ e MA; associado ao IBRAM (mineração) desde out/2024.

## Relação com a Sintetica
- Prospect "em desenvolvimento para fechar contrato" (Gabriel, 27/10); no CRM interno do Gabriel está no "main pipe".
- Pedido: painel de execuções e parceiros (tarefas, trabalhos de segurança em andamento) com agentes conversacionais para engenheiros parceiros e clientes.
- Notas do roteiro "Fast Attack" (Drive), que batem com o perfil da empresa: foco em treinamentos normativos e de segurança, consultoria ISO, diagnóstico cultural; contrato que vale para todas as unidades do cliente; ciclo de revenda para unidades já treinadas; **MVP: site que marca treinamentos sozinho e pergunta a disponibilidade ao profissional qualificado por mensagem; reenvio de mensagens para clientes anteriores.**

## Contatos
- Luciana Aquino: contato no Grupo Colabor (cargo a confirmar).

## Fontes
- Doc "00 Contexto GRUPO COLABOR", "CRM SINTETICA", "Sintetica Fast Attack Comercial", "Máquina A2A - V1".
- Pesquisa na web de 28/10 (aba Pesquisa).""",
        "research_md": """## Pesquisa (2026-10-28)
### A empresa
- Site: treinamentos NR, consultoria em segurança do trabalho e "o único CTM Móvel do Brasil"; **mais de 40 mil pessoas treinadas** em MG, PA, ES, RJ e MA (dado da empresa). [grupocolabor.com.br](https://grupocolabor.com.br/) · [CTM Móvel](https://grupocolabor.com.br/diferenciais/ctm-movel) · [NR10](https://grupocolabor.com.br/treinamentos/nr10-eletricidade) · [NR05](https://grupocolabor.com.br/treinamentos/nr05-cipa)
- **Associou-se ao IBRAM** (Instituto Brasileiro de Mineração) em 22/10/2024; atua em cultura de segurança desde 2011, com treinamentos presenciais e online, consultoria de adequação a normas e gestão de SST. [IBRAM](https://ibram.org.br/noticia/grupo-colabor-associa-se-ao-ibram/)
- LinkedIn: 11 a 50 funcionários, sede em Nova Lima; especialidades incluem segurança do trabalho, manutenção elétrica e eficiência energética. [LinkedIn](https://www.linkedin.com/company/grupo-colabor) · Instagram [@grupocolabor](https://www.instagram.com/grupocolabor/)
- Há um CNPJ de nome parecido em Nova Lima (Colabor Consultoria e Treinamento Ltda, 18.191.419/0001-33): **confirmar com a Luciana se é a mesma empresa**. [Econodata](https://www.econodata.com.br/consulta-empresa/18191419000133-colabor-consultoria-e-treinamento-ltda)

### A pessoa-chave
- **Luciana Aquino**: não achei perfil profissional público ligado ao Grupo Colabor. Cargo e papel a confirmar na conversa.

### Mercado e concorrentes
- Em BH há consultorias de SST com treinamento NR (ex.: Provida, Integrar) e o SESI MG com 13 unidades. [Ohub](https://www.ohub.com.br/empresa/integrar-medicina-e-seguranca-do-trabalho-belo-horizonte-mg-172158)
- Plataformas de gestão de terceiros e documentação de SST (BMS Integra, Tertium Online, RSData) existem, mas atendem quem **contrata** o terceiro; a dor da Colabor é a de quem **presta**: agendar turma, alocar instrutor, emitir certificado e voltar ao cliente na reciclagem. Gestão de terceiros "ainda roda em planilha" segundo o setor. [Bem Paraná](https://www.bemparana.com.br/noticias/geral/gestao-de-terceiros-no-brasil-ainda-roda-em-planilha-e-virou-risco-de-governanca-diz-ceo-da-bms-tecnologia/) · [Tertium](https://www.b2bstack.com.br/product/tertium-online) · [RSData](https://www.rsdata.com.br/solucao-prestadores-de-servicos/)

### Leitura
- Clientes de mineração e indústria em vários estados, com **reciclagem obrigatória por NR** (prazo de validade do certificado): receita recorrente previsível se houver régua automática de reciclagem.
- O MVP anotado no Fast Attack (agendamento automático + mensagem ao instrutor qualificado + reenvio para clientes antigos) é a entrada natural.""",
        "pains_md": "- Agendamento de turmas e alocação de instrutores e engenheiros parceiros feitos à mão, por telefone e WhatsApp.\n- Sem painel único das execuções em andamento (turmas, laudos, adequações) por cliente e por parceiro.\n- Reciclagens vencendo sem aviso ao cliente: receita recorrente perdida.\n- Contratos multiunidade sem controle de quais unidades já foram treinadas.",
        "offer_md": "- **Site + agente de agendamento:** o cliente pede a turma, o agente consulta e confirma a disponibilidade do instrutor qualificado por WhatsApp e fecha a data.\n- **Painel de execuções e parceiros:** turmas, laudos e adequações por cliente, unidade e parceiro, com evidências e certificados.\n- **Régua de reciclagem:** aviso automático ao cliente antes do vencimento da NR, com reenvio para clientes antigos.\n- **Ticket de referência (estimativa da Sintetica):** implantação de R$ 10 a 20 mil e R$ 3 a 5 mil/mês (painel + agente), ou começar só pelo agente de agendamento.",
        "next_step": "Diagnóstico com a Luciana: como agendam turmas hoje, quantos instrutores parceiros, carteira de mineração e reciclagens",
        "tasks": [("Levar à Luciana a demo do agendamento de treinamento por WhatsApp (MVP do Fast Attack)", 7),
                  ("Confirmar o CNPJ e o cargo da Luciana; listar os clientes de mineração atendidos", 10)],
    },
    "mercure-hotel": {
        "summary": "Hotel da bandeira Mercure (Accor). Unidade a confirmar (em BH: Lourdes e Savassi; em Nova Lima: Apts Vila "
        "da Serra). A Accor padroniza PMS e eventos no OPERA Cloud; a oferta foca no que é da unidade: restaurante e "
        "estoque ligados ao financeiro e agente para freelancers, equipe e clientes.",
        "context_md": """## Quem é
Hotel da bandeira **Mercure** (Accor). A unidade não está registrada no Drive. Opções na região: Mercure Belo Horizonte Lourdes (Av. do Contorno, ~370 apartamentos, restaurante e bar), Mercure Savassi e Mercure Apts Vila da Serra (Nova Lima).

## Relação com a Sintetica
- Prospect "em desenvolvimento para fechar contrato" (Gabriel, 27/10).
- Pedido: sistema de restaurante e estoque com controle conectado ao financeiro; agente conversacional que resolve demandas dos freelancers, liga colaboradores internos e externos e fala com os clientes.

## Contatos
- Nenhum registrado no Drive.

## Fontes
- Doc "00 Contexto MERCURE HOTEL", "Máquina A2A - V1" (28/10). Pesquisa na web de 28/10 (aba Pesquisa).""",
        "research_md": """## Pesquisa (2026-10-28)
### Qual unidade
- A confirmar. **Mercure Belo Horizonte Lourdes**: ~371–379 apartamentos, restaurante e bar, 20 anos de operação. [Accor](https://all.accor.com/hotel/3575/index.pt-br.shtml) · [Diário do Turismo](https://diariodoturismo.com.br/hotel-mercure-belo-horizonte-lourdes-completa-20-anos)
- O Lourdes teve disputa entre proprietários e a Accor sobre o contrato de gestão (até 2029); a franquia foi discutida como saída (mar/2025). [Correio Braziliense](https://www.correiobraziliense.com.br/turismo/2025/03/7086442-modelo-franquia-pode-manter-bandeira-de-importante-hotel-em-belo-horizonte.html) Em fev/2026 ainda aparecia entre os hotéis Accor de BH. [Diário do Turismo](https://diariodoturismo.com.br/carnaval-2026-aquece-turismo-em-bh-e-hoteis-accor-oferecem-ate-20-de-desconto/) Status do contrato hoje: não confirmado.

### Sistemas da rede (o que não dá para trocar)
- A **Accor escolheu o Oracle OPERA Cloud** como PMS global (set/2025), mais o OPERA Cloud Sales and Event Management para vendas e eventos. [Oracle](https://www.oracle.com/br/news/announcement/oracle-hospitality-opera-cloud-selected-by-accor-for-global-pms-2025-09-04/) · [Diário do Turismo](https://diariodoturismo.com.br/accor-moderniza-operacoes-hoteleiras-com-opera-cloud-pms-da-oracle/)
- No Brasil, os hotéis da Accor passaram a usar infraestrutura em nuvem para a gestão fiscal, integrada ao modelo de cada município (parceira Inventti). [Mercado & Eventos](https://www.mercadoeeventos.com.br/?p=556398)
- A Atrio, maior franqueada da Accor no Brasil (80 unidades), relatou limitação de integração e custo alto com PMS antigos. [Oracle Brasil](https://blogs.oracle.com/oracle-brasil/atrio-amplia-investimentos-em-tecnologia-com-opera-cloud)

### Mercado de restaurante e estoque
- Sistemas de restaurante do mercado (Saipos, Consumer, Colibri, Desbravador Food) trazem PDV, ficha técnica, estoque por insumo e KDS; a ponte para o financeiro e o contábil costuma ser a lacuna. [Saipos](https://saipos.com/sistema/restaurante/o-que-e-pdv)

### Leitura
- Em hotel de bandeira, PMS, reservas, eventos e fiscal vêm da rede. O espaço da Sintetica é o que é **da unidade e fica entre sistemas**: ficha técnica e estoque do restaurante conversando com o financeiro, escala e pagamento de freelancers (eventos e banquetes) e comunicação interna. Hipótese a validar: o PDV do restaurante pode ser padrão da rede.""",
        "pains_md": "- Restaurante e estoque desligados do financeiro (custo por prato, perdas e compras sem visão).\n- Escala e convocação de freelancers de eventos por WhatsApp pessoal, sem registro de presença nem pagamento organizado.\n- Comunicação entre equipes internas, externas e clientes espalhada; sistemas da rede (OPERA Cloud) não cobrem isso.",
        "offer_md": "- **Restaurante e estoque ligados ao financeiro:** ficha técnica, baixa de insumo por venda, compras e custo por prato, sobre o PDV que o hotel já usa.\n- **Agente de freelancers e equipe (WhatsApp):** convoca para o evento, confirma presença, registra horas e manda para o financeiro.\n- **Agente de clientes:** dúvidas, pedidos e eventos, sem tocar no que é da rede.\n- **Ticket de referência (estimativa da Sintetica):** implantação de R$ 10 a 20 mil e R$ 3 a 6 mil/mês.",
        "next_step": "Confirmar a unidade e o decisor local e listar o que é sistema da Accor e o que é da unidade",
        "tasks": [("Levantar o PDV e o estoque do restaurante e como fecham no financeiro da unidade", 7),
                  ("Montar a demo do agente de convocação de freelancers por WhatsApp", 10)],
    },
    "piemonte-hotel": {
        "summary": "Hotel independente na Vila da Serra (Nova Lima), perto do BH Shopping: ~71–75 quartos, 4 salas de eventos "
        "(até 150 pessoas), reservas pelo motor Omnibees. Sem sistema de rede imposto: cabe o sistema completo (check-in, "
        "restaurante, eventos, financeiro e contábil) e o agente de WhatsApp.",
        "context_md": """## Quem é
**Piemonte Hotel**, Rua Ministro Orozimbo Nonato, 488, Vila da Serra, Nova Lima/MG, perto do BH Shopping e da área hospitalar. Hotel independente (sem bandeira de rede), com cerca de 71–75 quartos, 4 salas de eventos (até 150 pessoas), estacionamento, academia e sauna. Reservas online pelo motor Omnibees.

## Relação com a Sintetica
- Prospect "em desenvolvimento para fechar contrato" (Gabriel, 27/10).
- Pedido: tudo o que a Mercure precisa e mais: sistema completo de hotel, restaurante ligado ao resto do hotel, fluxo financeiro e contábil inteiro, check-in.
- Fica a poucos minutos da Sintetica (Nova Lima): visita técnica fácil.

## Contatos
- Nenhum registrado no Drive.

## Fontes
- Doc "00 Contexto PIEMONTE HOTEL", "Máquina A2A - V1" (28/10). Pesquisa na web de 28/10 (aba Pesquisa).""",
        "research_md": """## Pesquisa (2026-10-28)
### O hotel
- Endereço, 4 salas de eventos até 150 pessoas, estacionamento e Wi-Fi gratuitos, recepção 24 h; check-in 13 h–15 h e check-out 12 h (varia por site); café da manhã cobrado à parte; nota 8,1 no Trip.com (43 avaliações). [Omnibees](https://book.omnibees.com/chain/3179/hotel/5826?lang=en-US) · [Trip.com](https://nz.trip.com/hotels/nova-lima-hotel-detail-3612988/piemonte-hotel) · [Skyscanner](https://www.skyscanner.com.br/hoteis/brasil/nova-lima-hotels/piemonte-hotel/ht-47196916) · [Meetings & Conventions](https://www.meetings-conventions.com/Meeting-Event-Venues/Belo-Horizonte-Brazil/Convention-Hotel/Piemonte-Hotel-p9453663)

### Sistemas de hotel do mercado (PMS, PDV, estoque, contábil)
- **Omnibees** (já em uso no motor de reservas): distribuição, channel manager e motor; o Bee Connect liga a mais de 60 PMS, com integração de mão dupla. Sem API pública: pedir documentação. [Omnibees](https://omnibees.com/en/segmento/resorts-e-spas-3/) · [Mirai](https://mirai.com/blog/mirai-integrates-with-the-channel-manager-omnibees) · [Hotel Tech Report](https://hoteltechreport.com/pt/revenue-management/hotels-reservation-system/omnibees)
- **Desbravador** (BR, desde 1988, mais de 3,5 mil clientes): PMS do pequeno ao grande hotel e linha para bares e restaurantes. [Diário do Turismo](https://diariodoturismo.com.br/ameris-e-desbravador-selam-acordo-durante-equipotel-2022/) · Alternativas nacionais: Hospedin, Innmanager, Expertia. [B2B Stack](https://www.b2bstack.com.br/product/desbravador/alternativas)
- **Cloudbeds** (nuvem): planos Flex, One, Channel Manager e Enterprise; referência pública a partir de US$ 600/mês em comparativos. [Cloudbeds](https://www.cloudbeds.com/pt-br/pricing/) · [Hotel Tech Report](https://hoteltechreport.com/pt/compare/cloudbeds-myfrontdesk-vs-host-pms)
- **Asksuite** (SC): chatbot de reservas com IA para hotéis, no WhatsApp, site e e-mail; preço só sob demonstração. [Asksuite](https://novo.asksuite.com/br)
- Restaurante: PDV com ficha técnica e estoque (Saipos e similares). [Saipos](https://saipos.com/sistema/restaurante/o-que-e-pdv)
- WhatsApp: desde 01/10/2026 a Meta cobra também mensagens de serviço (R$ 0,035 depois de 1.000/mês por número). [ChatMaxima](https://chatmaxima.com/pt-br/whatsapp-api-pricing/brazil/)

### Leitura
- Hotel independente com eventos corporativos (perto do BH Shopping e de empresas da Vila da Serra): receita de eventos e restaurante pesa e costuma ficar fora do PMS.
- Duas rotas: (a) **PMS de mercado + camada da Sintetica** (integração restaurante, eventos, financeiro e contábil, agente); (b) sistema próprio completo. A (a) entra mais rápido e com menos risco; decidir depois de ver o PMS atual.""",
        "pains_md": "- Hospedagem, restaurante e eventos em sistemas separados; consumo do restaurante e de eventos não cai na conta do hóspede nem no financeiro sem retrabalho.\n- Check-in e fechamento contábil manuais.\n- Reservas do Omnibees sem ligação com o resto da operação.",
        "offer_md": "- **Fase 1:** diagnóstico e integração: reservas (Omnibees) + PMS + restaurante + financeiro, com painel do gestor.\n- **Fase 2:** check-in digital (pré-cadastro pelo WhatsApp), eventos (proposta, contrato, consumo) e contábil (exportação para o escritório).\n- **Agente de WhatsApp:** hóspedes (reserva, pré-check-in, pedidos), equipe e freelancers de eventos.\n- **Ticket de referência (estimativa da Sintetica):** implantação de R$ 20 a 40 mil e R$ 4 a 8 mil/mês, conforme a rota (PMS de mercado ou sistema próprio).",
        "next_step": "Visita técnica ao hotel: ver o PMS atual, o restaurante, os eventos e o fechamento contábil",
        "tasks": [("Preparar o roteiro da visita: check-in, restaurante, eventos, financeiro e contábil", 3),
                  ("Descobrir o PMS atual e como o restaurante emite nota", 5),
                  ("Esboçar a proposta em duas fases (integração sobre PMS de mercado ou sistema próprio)", 12)],
    },
    "faenol": {
        "summary": "FAENOL (Fundação de Atendimento Especializado de Nova Lima, desde 1983): reabilitação, educação e "
        "assistência a pessoas com deficiência, com mais de 3 mil atendimentos por mês. Proposta de gestão financeira e "
        "painéis (R$ 3.500/mês, mínimo de 6 meses) enviada em 24/08, protótipo apresentado em 08/09.",
        "context_md": """## Quem é
**FAENOL** — Fundação de Atendimento Especializado de Nova Lima (desde 1983), Rua Poços de Caldas, 285, Campo do Pires, Nova Lima/MG. Atendimento especializado gratuito em saúde, educação e assistência social para pessoas com deficiência física, auditiva e intelectual (fisioterapia, terapia ocupacional, fonoaudiologia, psicologia, odontologia e outras). Presta serviço ao poder público e presta contas ao Tribunal de Contas.

## Relação com a Sintetica
- Prospect em proposta: protótipo apresentado em 08/09/2026; proposta final ajustada de 24/08 (R$ 3.500/mês com nota, até 8 h semanais, prazo indeterminado com mínimo de 6 meses); minuta de contrato pronta (sede e representante em branco). No CRM interno do Gabriel está no "main pipe".
- Proposta em duas fases: (1) estruturar fluxos financeiros, tributários e gerenciais e os indicadores; (2) painéis executivos com relatórios automáticos para Diretoria e Conselho; mais leitura assistida de contratos e agente de WhatsApp (consultar painéis, enviar documentos, aprovar pagamentos com aprovação humana).

## Dores do briefing (jul/2026)
- "Caos processual", sem balancetes; 30 contratos mal formulados; software antigo pago sem uso; erros de cálculo de INSS; sem visão gerencial nem metas.

## Contatos
- Representante e diretoria não nomeados nos Docs. Do lado da Sintetica: Gabriel e Bruno.

## Fontes
- Doc "00 Contexto FAENOL" (briefing, propostas, minuta, relatório técnico), [protótipo](https://claude.ai/code/artifact/4a03d37e-b42b-44bb-bfac-6b24027cfa9d). Pesquisa na web de 28/10 (aba Pesquisa).""",
        "research_md": """## Pesquisa (2026-10-28)
### A instituição
- Fundação de Nova Lima com atendimento especializado gratuito em reabilitação física, auditiva e intelectual; LinkedIn indica 1983 como início. [LinkedIn](https://br.linkedin.com/company/faenolnovalima) · [Foursquare](https://pt.foursquare.com/v/funda%C3%A7%C3%A3o-de-atendimento-especializado-de-nova-lima--faenol/4f54c3c0e4b0b5893a935f3c)
- **Mais de 3 mil atendimentos por mês**, de recém-nascidos a maiores de 70 anos; equipe multidisciplinar (psiquiatria, neurologia, fisioterapia, TO, fono, pediatria, psicologia, odontologia, nutrição, serviço social); buscava habilitação federal como CER e Oficina Ortopédica (2017). [Prefeitura de Nova Lima](https://www.novalima.mg.gov.br/inicio/noticias/faenol_34_anos_de_dedicacao_a_nova_lima_e_regiao) · [Câmara de Nova Lima](https://cmnovalima.mg.gov.br/noticias/faenol-30-anos-trabalho-de-inclusao-dedicacao-e-amor/)
- **CNPJ a confirmar antes de assinar:** o Doc de contexto cita 64.269.898/0001-80; o cadastro público mostra 12.924.456/0001-27. [Empresas do Brasil](https://empresasdobrasil.com/en/empresa/faenol-12924456000127)

### Mercado e preço de referência
- BPO financeiro no Brasil: de R$ 800 a R$ 2.500/mês para pequenas, R$ 2.500 a R$ 7.000 para médio porte e acima de R$ 7.000 para operações complexas (nov/2025). A proposta de R$ 3.500/mês fica no meio da faixa de médio porte e inclui painéis e agente, o que BPO comum não entrega. [Santander](https://www.santander.com.br/blog/entenda-bpo-financeiro)
- Não achei fornecedor público focado em painel de convênios para fundações que prestam contas ao Tribunal de Contas: o protótipo é diferencial.

### Leitura
- A proposta está parada há mais de 60 dias (24/08) e o protótipo há 50 (08/09): o risco é esfriar. Um fato novo (painel com dado real do mês, ou a minuta já preenchida) ajuda a destravar.""",
        "pains_md": "- Pagamentos e pedidos chegam por WhatsApp sem rastreio.\n- 30 contratos mal formulados (21 de 29 regularizados no levantamento) e demandas em atraso.\n- Sem balancete mensal real; erro de cálculo de INSS na folha; software antigo pago sem uso.\n- Prestação de contas ao Tribunal de Contas e à Diretoria e Conselho sem painel.",
        "offer_md": "- **Fase 1:** estruturar fluxos financeiros, tributários e gerenciais e os indicadores por convênio (Saúde e Educação).\n- **Fase 2:** painéis executivos (desktop e celular) com relatórios automáticos para Diretoria e Conselho.\n- **Contratos:** leitura assistida, prazos, obrigações e reajustes.\n- **WhatsApp:** agente para consultar painéis, enviar comprovantes e aprovar pagamentos (aprovação humana sempre).\n- **Valor proposto:** R$ 3.500/mês com nota, até 8 h semanais, mínimo de 6 meses. Referência de mercado: BPO financeiro de médio porte de R$ 2.500 a R$ 7.000/mês (estimativa de mercado, Santander).",
        "next_step": "Ligar para a diretoria pedindo retorno da proposta e levar a minuta já preenchida para assinatura",
        "tasks": [("Ligar para a diretoria pedindo o retorno da proposta de 24/08", 2),
                  ("Confirmar o CNPJ e preencher sede e representante na minuta do contrato", 3)],
    },
    "doiz": {
        "summary": "DOIZ Life: aluguel de casas de luxo no Nordeste (234 casas: 231 parceiras e 3 exclusivas; Trancoso, Preá, "
        "Arraial, Santo André, Praia do Forte). Catálogo treinado (702/702) e agente SDR da Zombee pronto (v2 de 18/10), "
        "aguardando import no Sim Studio e proposta comercial.",
        "context_md": """## Quem é
**DOIZ Life** (doiz.life, @doiz.life, ~17,6 mil seguidores em 09/10/2026): aluguel de casas de luxo e de temporada no Nordeste. 234 casas no site: Preá-CE 76, Trancoso-BA 80, Arraial d'Ajuda-BA 37, Santo André-BA 14, Praia do Forte-BA 4, outras 23; 231 parceiras (dono particular) e 3 exclusivas (Botanik Preá, Vila Maya, Casa Life Maraú 516).

## Relação com a Sintetica
- Prospect em conversa morna (CRM interno de 01/10). Pedido do Gabriel: agente conversacional da Zombee.
- Feito: base de conhecimento por casa (702 de 702 ids conferidos em 12/10), índice de casas (14/10), agente DOIZ-SDR v1 (20 blocos, 60 verificações) e v2 de 18/10.
- Escopo do atendimento: data, valor e disponibilidade; casa parceira x casa DOIZ; links; leve venda; marcar ligação.
- Falta: importar a v2 no Sim Studio e o primeiro teste real; pinos de mapa de dezenas de casas (pedir à DOIZ); fotos da casa 513; **proposta comercial** (não há proposta nem contrato no Drive).

## Contatos
- Responsável na DOIZ: não identificado. Do lado da Sintetica, o Gabriel conduz.

## Fontes
- Doc "00 Contexto DOIZ", pasta 05 (BRIEFING, EXECUCAO, RETOMADA, fluxo v2), `contexto/projetos/doiz-catalogo.md` e `zombee-agente.md`.""",
        "research_md": """## Pesquisa (2026-10-28)
### O negócio e o mercado
- Ver contexto: 234 casas, 3 exclusivas, Nordeste. Fontes internas: `contexto/projetos/doiz-catalogo.md`, `contexto/projetos/zombee-agente.md`, pastas DOIZ no Drive.
- **Ticket do cliente final é alto:** em Trancoso, casa de 3 suítes com diária de R$ 3.520 na alta (Réveillon R$ 120 mil) e taxa de administração de 10%; casas de alto padrão chegam a R$ 500–600 mil em pacotes de Réveillon e R$ 35 mil por diária. [Wimóveis](https://www.wimoveis.com.br/propriedades/locacao-temporaria-altos-de-trancoso-disponivel-3023426070.html) · [Paraíba Business](https://paraibabusiness.com.br/trancoso-mantem-imoveis-de-luxo-valorizados-acima-da-inflacao/) · [Correio](https://www.correio24horas.com.br/minha-bahia/diarias-de-r-80-mil-o-que-tem-nas-casas-mais-caras-para-o-reveillon-na-bahia-1224)
- Corretores locais dizem que Trancoso quase não tem mais baixa temporada; a orla protegida pelo Iphan limita oferta nova. [Paraíba Business](https://paraibabusiness.com.br/trancoso-mantem-imoveis-de-luxo-valorizados-acima-da-inflacao/)
- Concorrência: anúncios diretos em portais (Imovelweb, Wimóveis), Airbnb e administradoras locais. A DOIZ vende curadoria e atendimento: resposta rápida no WhatsApp é a vantagem que o agente protege.

### Custos do canal
- WhatsApp API no Brasil: marketing R$ 0,3217 por mensagem; serviço R$ 0,035 depois de 1.000/mês por número desde 01/10/2026. [ChatMaxima](https://chatmaxima.com/pt-br/whatsapp-api-pricing/brazil/) · [Olhar Digital](https://olhardigital.com.br/2026/03/09/pro/meta-vai-cobrar-por-mensagens-enviadas-para-ias-no-whatsapp-entenda/)

### Leitura
- Uma única reserva de alta paga meses do agente: o argumento comercial é **não perder lead de Réveillon e Carnaval por demora**. Fechar a proposta antes de dezembro.""",
        "pains_md": "- Leads de WhatsApp pedem casa, data e preço; o atendimento humano não dá conta no pico (Réveillon, Carnaval).\n- Casas parceiras dependem de confirmação do dono: a resposta demora e o lead esfria.\n- Catálogo de 234 casas difícil de dominar por um atendente novo.",
        "offer_md": "- **Agente SDR (Zombee)** com o catálogo das 234 casas: responde, qualifica, separa casa parceira e casa DOIZ, envia links e passa ao atendente na confirmação de data.\n- **Índice de casas mantido pelo agente** e integração futura com o CRM da Zombee.\n- **Ticket de referência (estimativa da Sintetica):** implantação de R$ 3 a 6 mil (o treinamento do catálogo já está feito) e R$ 1.000 a 2.500/mês, mais o custo do WhatsApp; referência interna: agente conversacional da FENSOR a R$ 600/mês na proposta de 13/08.",
        "next_step": "Importar o DOIZ-SDR v2 no Sim Studio, rodar o teste real e levar a proposta comercial antes da alta temporada",
        "tasks": [("Montar a proposta comercial da DOIZ (não há proposta no Drive)", 5),
                  ("Descobrir quem decide na DOIZ (sócio ou gerente de reservas)", 3)],
    },
    # ------------------------------------------------ Carteira: mercado, expansão e riscos
    "iocus": {
        "research_md": """## Pesquisa (2026-10-28)
### O parque
- Site público: Av. Professor Mário Werneck, 460, Estoril (Buritis), BH; dois pavimentos e **17 atrações** (boliche, simulador de Fórmula 1, Arena Futebol VR, Arena Chão é Lava); festas para aniversários, empresas e escolas; gastronomia e parceiros. **"Inauguração e horários em breve"** em 28/10: a abertura prevista para 26/10 (ata de 15/09) não aparece como feita. [iocuspark.com.br](https://iocuspark.com.br) · Instagram @iocuspark
- Sem notícia pública de inauguração na imprensa até 28/10. [busca na web, 28/10]

### Mercado
- Associações do setor (Adibra, Sindepat) descrevem o segmento de parques e atrações em expansão em 2026, sem números de centros indoor; turismo nacional cresceu 5,8% em 2025 (R$ 228 bilhões). [ABC da Comunicação](https://www.abcdacomunicacao.com.br/associacao-brasileira-de-parques-e-atracoes-apresenta-tendencias-do-entretenimento-em-programacao-durante-a-celebra-show-2026/) · [Brasilturis](https://brasilturis.com.br/2026/03/19/sindepat-summit-2026-inscricoes-abertas/)

### Expansão (oportunidades para a Sintetica)
- **Lançamento:** campanha de abertura com criativos e tráfego (o serviço da FENSOR) e agente de WhatsApp vendendo ingresso e festa ligado à API do parque (hoje o agente grava em planilha).
- **Festas e empresas:** o CRM de festas já está no Admin; falta a régua de follow-up automática por WhatsApp e o pacote corporativo (escolas e empresas citadas no site).
- **Ciclo de 90 dias (ata de 05/10):** nota fiscal, eventos com micro CRM, restaurante por API, rastreamento de crianças, mídia e avatares; proposta de gamificação pedida ao Bruno.

### Riscos
- Data de inauguração indefinida no site: receita do parque (e o argumento do contrato mensal) depende da abertura.
- Valor mensal a confirmar (Financeiro Simplificado: R$ 4.000/mês) e escopo crescido sem contrato assinado no Drive (ata de 10/09: contrato mensal contínuo).
- Pagamentos reais (Pagar.me) não validados e deploy automático direto na produção.""",
        "tasks": [("Confirmar com o Mateus a data de inauguração (site ainda diz \"em breve\") e o plano de lançamento", 3),
                  ("Propor o pacote de lançamento: criativos, tráfego e agente de WhatsApp ligado à API do parque", 10)],
    },
    "aurea-custodia": {
        "context_md": """## Quem é
AUREA CUSTODIA LTDA (CNPJ 68.071.452/0001-06), nome fantasia **Real Olímpico**: custódia física de moedas comemorativas olímpicas em cofre, recibo digital, marketplace de negociação entre clientes e, no futuro, crédito com garantia. Domínio `realolimpico.com.br` desde 20/09/2026. Sem blockchain, NFT ou tokenização: o jurídico pede para evitar "token", "NFT", "cripto" e "investimento".

## Relação com a Sintetica
- Cliente do Gabriel: ele é sócio com 16%, sócio técnico (repositório e decisões de produto) e tem contrato de marketing (proposta de 14/09/2026). Fluxo financeiro não passa pela Sintetica.

## O que existe em produção
- Next.js 15 + Supabase + Vercel; Mercado Pago (Checkout Pro, Pix, webhook), ledger append-only com hash encadeado, DRE, painel `/admin` com papéis, atendimento por WhatsApp, custódia de R$ 2,00/mês por moeda, comissão de 0,5% + R$ 1,00 por lado, faturas por lote, caixas do cofre, saques aprovados pela equipe.
- Outubro: brandbook aplicado, controle financeiro, correção do cron de custódia, logística com rastreio.

## Pessoas
- Rogério Siqueira: sócio majoritário e decisor ("toda decisão precisa ser explicável ao Rogério").
- Peggê, Rozane, Alexandre: sócios minoritários. Advogado e contador sem nome no Drive.

## Em aberto
- Saque automático por Pix, regime tributário (Lucro Presumido ou Simples), seguro, backup testado, WhatsApp (Evolution) em produção; repositório a ser fechado (anúncios e cadastro externo começam nesta semana).

## Fontes
- `contexto/projetos/aurea-custodia.md`, Doc "00 Contexto ÁUREA CUSTÓDIA" (atas de 02/09, 02/10 e 16/10), `git log` de `C:\\dev\\AureaCustodiaMVP`.""",
        "research_md": """## Pesquisa (2026-10-28)
### Mercado das moedas olímpicas
- As moedas de R$ 1 dos Jogos Rio 2016 tiveram tiragem de cerca de **20 milhões** cada; o valor típico de mercado fica entre **R$ 5 e R$ 20**. A da **entrega da bandeira (2012)** teve só **2 milhões** e vale mais. [NSC Total](https://www.nsctotal.com.br/?p=7194533) · [BP Money](https://bpmoney.com.br/mercado/moeda-das-olimpiadas-de-2016-pode-valer-ate-r-250-veja-qual/)
- Faixas altas que circulam (vôlei até R$ 1.300, boxe até R$ 470) vêm de anúncios, não de vendas concluídas; erros de cunhagem (ex.: rúgbi) chegam a R$ 250 em catálogo. [Nord Investimentos](https://www.nordinvestimentos.com.br/blog/moedas-de-r-1-das-olimpiadas-mais-valiosas-atualmente/)
- Blogs de investimento recomendam tratar a coleção como hobby, não investimento: coerente com a orientação do jurídico.

### Expansão
- Comunicar o **preço de referência por moeda** com fonte (leilões concluídos) dentro da plataforma: dá confiança e combate o preço de anúncio inflado.
- Novos itens de colecionador (a landing já fala em "itens de colecionador e similares"): cédulas e moedas comemorativas de outras séries.
- Marketing (contrato do Gabriel): campanhas por moeda (Bandeira e Direitos Humanos), com conteúdo sobre tiragem e raridade.

### Riscos
- **Custódia de R$ 2,00/mês por moeda pesa** frente a moedas que valem R$ 5–20: cliente com moeda comum pode desistir; a oferta precisa mirar as moedas raras e os lotes.
- Linguagem: evitar "investimento" e "rentabilidade" nos anúncios que começam esta semana.
- Regime tributário e classificação contábil ainda em aberto (ata de 16/10).""",
        "tasks": [("Revisar os anúncios desta semana: preço de referência com fonte e sem a palavra \"investimento\"", 2),
                  ("Simular a custódia de R$ 2,00/mês contra o valor de mercado de cada moeda e levar ao Rogério", 7)],
    },
    "k2con": {
        "context_md": """## Quem é
K2CON: consultoria de consórcios multiadministradora em Nova Lima/MG. Produto de destaque: **AutoCollection**, consórcio para comprar carros de coleção. Cliente ativo do Gabriel; projeto iniciado em 2026-10. Fluxo financeiro não passa pela Sintetica.

## O que existe
- Monorepo Rust (axum) + Next.js 16 (`gabrielsilva-sintetica/k2con`) com Supabase, API no Fly e Vercel.
- **Portal de Parceiros "AutoCollection Clube"** entregue: design system `@k2con/ui`, jornada da comissão, cadastro do parceiro, conectores (webhooks, fila de saída, LPs).
- Ferramentas do cliente: WordPress, RD Station, Piperun (webhook RD→Piperun), D4Sign, Drive, WhatsApp.

## Pessoas
- O Gabriel já atuou no comercial da K2CON (jan–jun/2026). Decisores não nomeados nos Docs.

## Fontes
- `contexto/projetos/k2con.md`; Doc "Processos K2CON" e "00 Contexto K2CON" no Drive; `git log` de `C:\\dev\\K2CON`.""",
        "research_md": """## Pesquisa (2026-10-28)
### Mercado de consórcios (ABAC)
- 1º semestre de 2026: **2,82 milhões de adesões (+14,6%)** e **R$ 278,99 bilhões em negócios (+25,5%)**. [Estado de Minas](https://www.em.com.br/mundo-corporativo/2026/07/7468539-consorcio-cresce-146-nas-vendas-de-cotas-no-semestre.html) · [DGABC](https://www.dgabc.com.br/Noticia/4337927/consorcios-crescem-no-semestre-e-batem-recordes-no-pais)
- Jan–ago/2026: veículos leves com R$ 101,85 bilhões em créditos (+15,7%) e 1,36 milhão de cotas (+8,2%); imobiliário com R$ 231,90 bilhões (+36,3%) e 1,14 milhão de cotas (+39,9%). [Paraíba Business](https://paraibabusiness.com.br/consorcios-movimentam-r-3896-bilhoes-no-brasil-em-oito-meses/) · [Chaves na Mão](https://www.chavesnamao.com.br/blog/noticias-automotivas/consorcio-veiculos-leves/)
- 1º trimestre: R$ 129,16 bilhões (+22,6%). [Correio da Manhã](https://www.correiodamanha.com.br/economia/2026/04/amp/281522-negocios-com-consorcios-crescem-226-no-primeiro-trimestre-e-somam-rs-129-bilhoes.html)
- Corretores de seguro também passaram a vender consórcio (concorrência no canal de parceiros). [CQCS](https://cqcs.com.br/noticia/do-seguro-ao-consorcio-corretores-ampliam-negocios-e-fortalecem-relacionamento-com-clientes/)

### Expansão
- O mercado cresce rápido (imobiliário +36%): o **Portal de Parceiros** pode ganhar trilhas de parceiros de imóvel além de veículo.
- **Benchmarking semanal** (prioridade 2 do cliente) pode nascer com os números da ABAC e notícias do setor, gerados pelo Vega.
- **Social selling** (prioridade 1): agente de WhatsApp que recebe documentos para análise de crédito e alimenta o Piperun.

### Riscos
- Regra de cota cancelada e seu efeito na comissão parcelada ainda indefinida.
- API da K2CON na conta Fly da Sintetica (decisão de 27/10: mover quando o cliente tiver contas).
- Mais concorrência por parceiros (corretores de seguro vendendo consórcio).""",
        "tasks": [("Montar o primeiro benchmarking semanal com os números da ABAC (prioridade 2 do cliente)", 5),
                  ("Propor o agente de social selling que recebe documentos de crédito e alimenta o Piperun", 10)],
    },
    "fensor": {
        "context_md": """## Quem é
**FENSOR** (TECNOLOGIA E GESTÃO ESPORTIVA LTDA, CNPJ 32.397.957/0001-00, Alameda do Ingá 38, Vila da Serra, Nova Lima/MG): plataforma de gestão para escolas de futebol e outras escolas esportivas (cobrança automática, comunicação com pais e alunos, relatórios, retenção). App "Fensor" na App Store.

## Relação com a Sintetica
- Cliente ativo do Gabriel: **geração de criativos e gestão de tráfego** (Gabriel, 27/10). A Sintetica cuida da aquisição de clientes da FENSOR.
- Proposta de 13/08/2026: agente conversacional R$ 600/mês, tráfego e criativos R$ 2.000/mês, mais tokens; condição integrada de **R$ 2.000/mês** fixos, contrato de 12 meses com renovação automática. Mídia paga à parte (mínimo recomendado R$ 1.200/mês).

## Números do diagnóstico (ago/2026)
- 100 a 150 clientes; faturamento de R$ 60 a 70 mil/mês; tickets de R$ 149 e R$ 179; plano de R$ 249 com integrações financeiras.
- Agência anterior: R$ 1.164 investidos, 114 leads, R$ 10,20 por lead, 90% desqualificados; meta de 5 reuniões por dia, realidade de 5 por mês.

## Pessoas
- Nicole Faria: SDR, trata todos os leads. Daniel: ficou de gravar a demo da função de cobrança (ata de 09/10). Camila: tráfego na agência anterior.

## Estado
- Carrosséis 1 a 4 publicados (set–out/2026); peças UGC do Test-Run 3 (23/10). Ata de 09/10: leads qualificados que somem no agendamento; combinado contato diário, duas opções de horário, vídeos verticais de 30 s por função e vídeo sobre inadimplência.
- Estratégia: tráfego por subnicho (artes marciais, natação, esportes de bola; high ticket em ginástica e balé), cadência de SDR de 8 dias e de closer de 5 dias.

## Fontes
- Doc "00 Contexto FENSOR" (diagnóstico, proposta, contrato, estratégia, ata de 09/10, onboarding).""",
        "research_md": """## Pesquisa (2026-10-28)
### O produto no mercado
- App **Fensor** na App Store (fornecedor Tecnologia e Gestão Esportiva Ltda, desenvolvedor Daniel Favarini): planos de treino, calendário, pagamento de mensalidade, evolução do aluno, presença e mensagens entre treinadores, alunos e pais. [App Store](https://apps.apple.com/cz/app/fensor/id6451216991)
- **Case público:** a rede **Meninos da Vila – Santos Academy** (55 unidades, fundada em 2003) adotou o Fensor como sistema de gestão em 2023. [Máquina do Esporte](https://maquinadoesporte.com.br/futebol/rede-de-escolas-de-futebol-do-santos-passa-por-reestruturacao-e-ganha-nova-identidade-visual)

### Concorrência
- Apps de nicho como o **AppFUT** (cadastro com documentos, frequência, contratos digitais) e plataformas genéricas de cobrança recorrente (Vindi, FaturÁgil, Youpay para escolas). [AppFUT](https://apps.apple.com/app/id6760275063) · [B2B Stack](https://www.b2bstack.com.br/compare/gestao-escolar-vs-vindi) · [Gust](https://gust.com/companies/faturagil)
- Limites legais da cobrança de mensalidade (multa até 2%, juros até 1% ao mês): argumento para a cobrança automática do Fensor. [Mercado Pago](https://www.mercadopago.com.br/blog/planos-assinatura-escolas-reduzir-inadimplencia)

### Expansão
- **Agente conversacional** (R$ 600/mês na proposta) para o lead que some no agendamento: confirma horário sozinho e segue a cadência de 8 dias da Nicole.
- Usar o **case Meninos da Vila (Santos)** nos criativos de prova social.

### Riscos
- Lead barato e desqualificado (histórico da agência anterior): medir custo por reunião, não por lead.
- Mídia paga abaixo do mínimo recomendado (R$ 1.200/mês) limita o resultado.""",
        "tasks": [("Usar o case Meninos da Vila (Santos Academy, 55 unidades) num criativo de prova social", 5),
                  ("Oferecer o agente de agendamento para os leads que somem (cadência de 8 dias da Nicole)", 7)],
    },
    "via-permuta": {
        "context_md": """## Quem é
**Via Permuta** (VIA PERMUTA INTERMEDIACAO DE NEGOCIOS LTDA - ME, CNPJ 26.926.583/0001-70, Belo Horizonte): rede de empresas e profissionais que trocam produtos e serviços com moeda interna, o VP (1 real = 1 VP). Cliente ativo do Gabriel; fluxo financeiro não passa pela Sintetica.

## Números da rede (Escopo Prático)
- 4.700 associados ativos em grupos por franquia (o maior com 900 pessoas); cerca de 4.000 interações por mês e 80 mil transações por ano.
- Comissão de 8% sobre a venda e 5% sobre a compra; gateway Asaas. Oferta pública e oferta direcionada.

## O que existe
- Agente Zombee de WhatsApp (MVP-4): lê ofertas nos grupos (Periskope), reconhece o associado, classifica o produto, grava nas planilhas e conduz a compra no privado. Última versão: v13 (21/10/2026); falta importar no Sim e repetir o teste real da oferta direcionada.

## Pessoas
- Luiz: dono e decisor. Adriano: plataforma e bancos de dados da Via Permuta. CS de cada franquia recebem os dados das ofertas.

## Riscos
- Credenciais do Oracle apareceram num chat do Grok: trocar.

## Fontes
- Doc "00 Contexto VIA PERMUTA", `contexto/projetos/zombee-agente.md`, pasta 05 do Drive (v12, v13, README).""",
        "research_md": """## Pesquisa (2026-10-28)
### Mercado e concorrente
- O **Clube de Permuta** (BH, desde 2012, primeira rede multilateral em franquia segundo a IRTA em 2015) declara mais de R$ 460 milhões em negócios e 1.780 empresas (2025), franquia em Lisboa (fev/2025) e lançou franquia em São Paulo projetando R$ 200 milhões em 2026; em 2026 fala em mais de 2.000 associados e meio bilhão em negócios. [Portal do Franchising](https://www.portaldofranchising.com.br/noticias/clube-de-permuta-abre-1-franquia-na-europa/) · [Tribuna do Sertão](https://www.tribunadosertao.com.br/economia/2026/02/23/861536-permuta-multilateral-chega-a-sao-paulo-e-projeta-movimentar-r-200-milhoes-em-2026) · [Diário do Turismo](https://diariodoturismo.com.br/clube-de-permuta-leonardo-bortoletto-explica-como-funciona-o-modelo-que-movimenta-redes-empresariais-no-brasil/)
- Comparação: a Via Permuta tem **4.700 associados** (Escopo Prático), mais que o dobro do concorrente declarado. Automação do atendimento nos grupos é diferencial frente a uma rede que cresce por franquia.

### Expansão
- Trocar planilhas por endpoints da plataforma (GET e POST) com o Adriano: o agente passa a ler saldo e cadastro direto.
- **Painel de BI das ofertas** (cadastros e negociações cruzados todo dia) para o Luiz e os CS das franquias.
- Agente de prospecção de novos associados (o concorrente cresce por franquia; a Via Permuta pode crescer por automação).

### Riscos
- Oferta direcionada ainda sem teste real (v12 falhou; v13 corrige seis causas).
- Atraso de ~2 min nas mensagens de grupo do Periskope (API oficial não permite grupos).
- Sem proposta nem contrato da Via Permuta no Drive: escopo contratado atual a confirmar.
- Credenciais do Oracle expostas num chat do Grok.""",
        "tasks": [("Importar a v13 no Sim Studio e repetir o teste real da oferta direcionada", 2),
                  ("Propor ao Luiz o painel de BI das ofertas e a troca das planilhas por endpoints (com o Adriano)", 10)],
    },
}


CAMPOS_DIA = "2026-10-30"

# Campos do cadastro (C2h, 2026-10-30), tirados da pesquisa já gravada (research_md, C2g de 28/10), dos Docs "00 Contexto"
# do Drive e dos MDs de contexto do repositório. Cada número traz a fonte; nada inventado: o que não apareceu fica vazio.
# CNPJ em dúvida: os candidatos com a fonte em `sources` e a dúvida em metadata.cnpj_duvida (quem decide é o Gabriel).
# Ticket de referência (estimativa da Sintetica, da oferta de 28/10) separado do ticket combinado; mensal quando há
# recorrência (a implantação continua no texto da oferta).
DOC = "Doc 00 Contexto (pasta do Drive)"
CAMPOS = {
    "iocus": {
        "legal_name": None, "city": "Belo Horizonte", "region": "Buritis (Estoril)",
        "size": {"units": {"value": "1 parque com 17 atrações; 350 visitantes simultâneos", "source": "https://iocuspark.com.br"}},
        "tools": ["Pagar.me", "Sim Studio", "Periskope", "Supabase", "Fly.io", "WhatsApp"],
        "sources": [{"label": "Site do parque", "url": "https://iocuspark.com.br"}],
    },
    "aurea-custodia": {
        "legal_name": "AUREA CUSTODIA LTDA", "cnpj": "68.071.452/0001-06",
        "tools": ["Mercado Pago", "Supabase", "Vercel", "Correios (CWS)", "NFS-e Nacional", "WhatsApp"],
        "sources": [{"label": "Real Olímpico (site)", "url": "https://realolimpico.com.br"},
                    {"label": "Moedas olímpicas: tiragem e valor (NSC Total)", "url": "https://www.nsctotal.com.br/?p=7194533"}],
    },
    "k2con": {
        "city": "Nova Lima",
        "tools": ["WordPress", "RD Station", "PipeRun", "D4Sign", "Google Drive", "WhatsApp"],
        "competitors": [{"name": "Corretores de seguro que vendem consórcio",
                         "url": "https://cqcs.com.br/noticia/do-seguro-ao-consorcio-corretores-ampliam-negocios-e-fortalecem-relacionamento-com-clientes/"}],
        "sources": [{"label": "ABAC: consórcios no 1º semestre (Estado de Minas)",
                     "url": "https://www.em.com.br/mundo-corporativo/2026/07/7468539-consorcio-cresce-146-nas-vendas-de-cotas-no-semestre.html"},
                    {"label": "Consórcios jan-ago/2026 (Paraíba Business)",
                     "url": "https://paraibabusiness.com.br/consorcios-movimentam-r-3896-bilhoes-no-brasil-em-oito-meses/"}],
    },
    "fensor": {
        "legal_name": "TECNOLOGIA E GESTÃO ESPORTIVA LTDA", "cnpj": "32.397.957/0001-00",
        "city": "Nova Lima", "region": "Vila da Serra",
        "size": {"units": {"value": "100 a 150 clientes (escolas esportivas)", "source": "Diagnóstico de ago/2026 (Drive FENSOR)"},
                 "revenue": {"value": "R$ 60 a 70 mil/mês", "source": "Diagnóstico de ago/2026 (Drive FENSOR)"}},
        "competitors": [{"name": "AppFUT", "url": "https://apps.apple.com/app/id6760275063"},
                        {"name": "Vindi", "url": "https://www.b2bstack.com.br/compare/gestao-escolar-vs-vindi"},
                        {"name": "FaturÁgil", "url": "https://gust.com/companies/faturagil"}],
        "sources": [{"label": "App Fensor (App Store)", "url": "https://apps.apple.com/cz/app/fensor/id6451216991"},
                    {"label": "Meninos da Vila adota o Fensor (Máquina do Esporte)",
                     "url": "https://maquinadoesporte.com.br/futebol/rede-de-escolas-de-futebol-do-santos-passa-por-reestruturacao-e-ganha-nova-identidade-visual"}],
    },
    "via-permuta": {
        "legal_name": "VIA PERMUTA INTERMEDIACAO DE NEGOCIOS LTDA - ME", "cnpj": "26.926.583/0001-70",
        "city": "Belo Horizonte",
        "size": {"units": {"value": "4.700 associados ativos; cerca de 80 mil transações por ano", "source": "Escopo Prático: ViaPermuta (Drive)"}},
        "tools": ["Asaas", "Periskope", "Sim Studio", "WhatsApp", "Planilhas Google"],
        "competitors": [{"name": "Clube de Permuta",
                         "url": "https://www.portaldofranchising.com.br/noticias/clube-de-permuta-abre-1-franquia-na-europa/"}],
        "sources": [{"label": "Clube de Permuta em SP (Tribuna do Sertão)",
                     "url": "https://www.tribunadosertao.com.br/economia/2026/02/23/861536-permuta-multilateral-chega-a-sao-paulo-e-projeta-movimentar-r-200-milhoes-em-2026"}],
    },
    "all-hands": {
        "legal_name": None, "city": "Belo Horizonte",
        "size": {"units": {"value": "cerca de 100 membros (empresários)", "source": "https://diariodocomercio.com.br/negocios/rede-apoio-allhands-expansao/"},
                 "revenue": {"value": "membros somam cerca de R$ 10 bilhões/ano", "source": "https://diariodocomercio.com.br/negocios/rede-apoio-allhands-expansao/"}},
        "sources": [{"label": "Allhands em expansão (Diário do Comércio)", "url": "https://diariodocomercio.com.br/negocios/rede-apoio-allhands-expansao/"},
                    {"label": "Tiago Patrício (LinkedIn)", "url": "https://www.linkedin.com/in/tiago-patricio-372039163/"}],
        "deal": {"decision_maker": "Tiago Patrício (fundador e CEO)", "ticket_kind": "monthly",
                 "ticket_ref_min_cents": 60000, "ticket_ref_max_cents": 350000},
    },
    "azzas": {
        "legal_name": "Azzas 2154 S.A.",
        "size": {"units": {"value": "cerca de 34 marcas e mais de 2 mil lojas (próprias e franquias)",
                           "source": "https://www.nordinvestimentos.com.br/blog/azzas-2154-azza3-resultados-4t25/"},
                 "revenue": {"value": "receita líquida de cerca de R$ 2,66 bilhões no 2T26",
                             "source": "https://mercadoeconsumo.com.br/13/08/2026/mc-capital/azzas-tem-lucro-liquido-recorrente-de-r-1065-mi-no-2t-queda-anual-de-625/"}},
        "tools": ["Dito"],
        "sources": [{"label": "Relações com investidores", "url": "https://ri.azzas2154.com.br"},
                    {"label": "Cisão aprovada pelo Cade (Economic News Brasil)", "url": "https://economicnewsbrasil.com.br/2026/10/15/fim-fusao-arezzo-soma-azzas/"},
                    {"label": "Dito × HubSpot: clientes do Dito (B2B Stack)", "url": "https://www.b2bstack.com.br/compare/dito-vs-hubspot-crm"}],
        "deal": {"decision_maker": "a confirmar: quem decide sobre CRM na loja-alvo", "ticket_kind": "monthly",
                 "ticket_ref_min_cents": 300000, "ticket_ref_max_cents": 600000},
    },
    "doiz": {
        "size": {"units": {"value": "234 casas (231 parceiras e 3 exclusivas) no Nordeste", "source": "https://doiz.life"}},
        "tools": ["WhatsApp", "Instagram"],
        "competitors": [{"name": "Airbnb", "url": "https://www.airbnb.com.br"},
                        {"name": "Wimóveis", "url": "https://www.wimoveis.com.br"},
                        {"name": "Administradoras locais de temporada"}],
        "sources": [{"label": "Site da DOIZ", "url": "https://doiz.life"},
                    {"label": "Trancoso: imóveis de luxo (Paraíba Business)", "url": "https://paraibabusiness.com.br/trancoso-mantem-imoveis-de-luxo-valorizados-acima-da-inflacao/"}],
        "deal": {"decision_maker": "a confirmar (nenhum contato da DOIZ nos MDs nem no Drive)", "ticket_kind": "monthly",
                 "ticket_ref_min_cents": 100000, "ticket_ref_max_cents": 250000},
    },
    "faenol": {
        "legal_name": "Fundação de Atendimento Especializado de Nova Lima",
        "cnpj": "64.269.898/0001-80 ou 12.924.456/0001-27",
        "cnpj_duvida": "O Doc 00 Contexto cita 64.269.898/0001-80; o cadastro público (Empresas do Brasil) mostra 12.924.456/0001-27. "
                       "Confirmar antes de assinar a minuta.",
        "city": "Nova Lima", "region": "Campo do Pires",
        "size": {"units": {"value": "1 sede; mais de 3 mil atendimentos por mês",
                           "source": "https://www.novalima.mg.gov.br/inicio/noticias/faenol_34_anos_de_dedicacao_a_nova_lima_e_regiao"}},
        "sources": [{"label": "CNPJ 64.269.898/0001-80: Doc 00 Contexto FAENOL",
                     "url": "https://docs.google.com/document/d/1qpywMznAG2KfuoP1q_BKmQY9orQ_wCk71eEZKDRL_2g"},
                    {"label": "CNPJ 12.924.456/0001-27: cadastro público (Empresas do Brasil)",
                     "url": "https://empresasdobrasil.com/en/empresa/faenol-12924456000127"},
                    {"label": "FAENOL 34 anos (Prefeitura de Nova Lima)",
                     "url": "https://www.novalima.mg.gov.br/inicio/noticias/faenol_34_anos_de_dedicacao_a_nova_lima_e_regiao"},
                    {"label": "LinkedIn", "url": "https://br.linkedin.com/company/faenolnovalima"}],
        "deal": {"decision_maker": "Diretoria da fundação (nome a confirmar)",
                 "ticket_ref_min_cents": 250000, "ticket_ref_max_cents": 700000},
    },
    "grupo-colabor": {
        "cnpj": "18.191.419/0001-33 (a confirmar)",
        "cnpj_duvida": "Só um CNPJ apareceu: 18.191.419/0001-33, de Colabor Consultoria e Treinamento Ltda (Econodata), nome "
                       "parecido com Grupo Colabor Consultoria e Treinamentos. O CNPJ do Grupo não apareceu no site, no Drive nem na "
                       "busca de 30/10. Confirmar com a Luciana se é a mesma empresa.",
        "city": "Nova Lima", "region": "Vila da Serra",
        "size": {"employees": {"value": "11 a 50", "source": "https://www.linkedin.com/company/grupo-colabor"},
                 "units": {"value": "atuação em MG, PA, ES, RJ e MA; mais de 40 mil pessoas treinadas", "source": "https://grupocolabor.com.br/"}},
        "competitors": [{"name": "Integrar Medicina e Segurança do Trabalho",
                         "url": "https://www.ohub.com.br/empresa/integrar-medicina-e-seguranca-do-trabalho-belo-horizonte-mg-172158"},
                        {"name": "Provida"}, {"name": "SESI MG"}],
        "sources": [{"label": "Site do Grupo Colabor", "url": "https://grupocolabor.com.br/"},
                    {"label": "CNPJ 18.191.419/0001-33: Colabor Consultoria e Treinamento Ltda (Econodata)",
                     "url": "https://www.econodata.com.br/consulta-empresa/18191419000133-colabor-consultoria-e-treinamento-ltda"},
                    {"label": "Associação ao IBRAM", "url": "https://ibram.org.br/noticia/grupo-colabor-associa-se-ao-ibram/"},
                    {"label": "LinkedIn", "url": "https://www.linkedin.com/company/grupo-colabor"}],
        "deal": {"decision_maker": "Luciana Aquino (cargo a confirmar)", "ticket_kind": "monthly",
                 "ticket_ref_min_cents": 300000, "ticket_ref_max_cents": 500000},
    },
    "mercure-hotel": {
        "city": "Belo Horizonte", "region": "Lourdes (unidade a confirmar)",
        "size": {"units": {"value": "cerca de 371 a 379 apartamentos (se for o Lourdes)", "source": "https://all.accor.com/hotel/3575/index.pt-br.shtml"}},
        "tools": ["Oracle OPERA Cloud", "Inventti (fiscal)"],
        "sources": [{"label": "Mercure BH Lourdes (Accor)", "url": "https://all.accor.com/hotel/3575/index.pt-br.shtml"},
                    {"label": "Accor escolhe o OPERA Cloud (Oracle)",
                     "url": "https://www.oracle.com/br/news/announcement/oracle-hospitality-opera-cloud-selected-by-accor-for-global-pms-2025-09-04/"}],
        "deal": {"decision_maker": "a confirmar (decisor local da unidade)", "ticket_kind": "monthly",
                 "ticket_ref_min_cents": 300000, "ticket_ref_max_cents": 600000},
    },
    "piemonte-hotel": {
        "city": "Nova Lima", "region": "Vila da Serra",
        "size": {"units": {"value": "71 a 75 quartos e 4 salas de eventos (até 150 pessoas)",
                           "source": "https://www.meetings-conventions.com/Meeting-Event-Venues/Belo-Horizonte-Brazil/Convention-Hotel/Piemonte-Hotel-p9453663"}},
        "tools": ["Omnibees"],
        "sources": [{"label": "Reservas (Omnibees)", "url": "https://book.omnibees.com/chain/3179/hotel/5826?lang=en-US"},
                    {"label": "Trip.com", "url": "https://nz.trip.com/hotels/nova-lima-hotel-detail-3612988/piemonte-hotel"}],
        "deal": {"decision_maker": "a confirmar (gestão do hotel)", "ticket_kind": "monthly",
                 "ticket_ref_min_cents": 400000, "ticket_ref_max_cents": 800000},
    },
}


def _campos_stmts():
    out = []
    for slug, c in CAMPOS.items():
        cliente = {"slug": slug, "researched_at": PESQUISA_DIA + "T12:00:00-03:00", "created_by": "panel_agent"}
        for k in ("legal_name", "cnpj", "city", "region", "size", "tools", "competitors"):
            if c.get(k):
                cliente[k] = c[k]
        cliente["sources"] = c.get("sources", []) + [{"label": DOC, "url": DRIVE + _drive(slug)}]
        if c.get("cnpj_duvida"):
            cliente["metadata"] = {"cnpj_duvida": c["cnpj_duvida"]}
        out.append("select painel.upsert_client(" + j(cliente) + ");")
        if c.get("deal"):
            out.append("select painel.upsert_crm_deal(" + j({"client": slug, "slug": slug, **c["deal"]}) + ");")
    # next_step_at = prazo da primeira tarefa comercial aberta, só nos negócios abertos que ainda não têm data
    out.append(
        "select painel.upsert_crm_deal(jsonb_build_object('id', d.id, 'next_step_at', t.due)) "
        "from painel.crm_deals d cross join lateral (select min(a.due_at) due from painel.client_activities a "
        "where a.client_id = d.client_id and a.kind = 'task' and a.done_at is null and a.deleted_at is null) t "
        "where d.outcome = 'open' and d.archived_at is null and d.next_step_at is null and t.due is not null;"
    )
    for slug in CAMPOS:
        out.append(
            "select painel.upsert_client_activity(" + j({
                "client": slug, "key": "campos-c2h-" + slug, "kind": "research",
                "title": "Cadastro preenchido: razão social, CNPJ, cidade, porte, concorrentes, ferramentas e fontes",
                "body_md": "Campos tirados da pesquisa de " + PESQUISA_DIA + " e do Doc \"00 Contexto\", com a fonte em cada número"
                           + (". **CNPJ em dúvida:** " + CAMPOS[slug]["cnpj_duvida"] if CAMPOS[slug].get("cnpj_duvida") else "") + ".",
                "source_url": DRIVE + _drive(slug), "created_by": "panel_agent",
            }) + ");"
        )
    return out


def sql_campos():
    return "\n".join(["-- C2h (campos do cadastro) gerado por supabase/scripts/clientes_crm_dados.py em " + CAMPOS_DIA, "begin;",
                      *_campos_stmts(), "commit;"])


MERCADO_DIA = "2026-10-30"
MERCADO_TITULO = "## Mercado e oportunidades (pesquisa de 30/10/2026)"

# Pesquisa de mercado dos 7 prospects (C2i, 2026-10-30): fatos com fonte, leitura marcada como leitura. Vai como uma
# seção própria no fim de research_md (trocada a cada rodada, nunca duplicada), soma as fontes ao cadastro e abre uma
# tarefa comercial que sai da pesquisa.
WHATS = ("Desde 01/10/2026 a Meta cobra também a mensagem de serviço no Brasil: R$ 0,035 por mensagem entregue depois "
         "de 1.000 por mês por número; marketing custa cerca de R$ 0,32. [ChatMaxima](https://chatmaxima.com/pt-br/whatsapp-api-pricing/brazil/) "
         "· [Digisac](https://digisac.com.br/blog/preco-whatsapp-api-outubro-2026)")
FNRH = ("A **FNRH Digital** (ficha de hóspedes, gov.br/Serpro) é obrigatória em todo meio de hospedagem desde **20/04/2026**, "
        "depois de prorrogação de 60 dias; a adesão era baixa perto do prazo (no RJ, 13% dos regulares; em SP, 80% sem aderir). "
        "[Panrotas](https://www.panrotas.com.br/hotelaria/mercado/2026/04/ficha-nacional-de-registro-de-hospedes-fnrh-passa-a-ser-obrigatoria-no-brasil_227816.html) "
        "· [Jornal de Brasília](https://jornaldebrasilia.com.br/estilo-de-vida/turismo/rio-1-900-hoteis-ainda-nao-aderiram-a-ficha-nacional-de-hospedes-digital/)")
BH_OCUPACAO = ("Ocupação hoteleira de BH: cerca de 70% em média fora de pico (Abih-MG), acima de 90% só em 12 a 15 dias do ano; "
               "Carnaval 2026 com 83,5% na cidade (PBH). [Diário do Comércio](https://diariodocomercio.com.br/turismo/setor-hoteleiro-preve-avanco-de-4-na-taxa-de-ocupacao/) "
               "· [PBH](https://prefeitura.pbh.gov.br/noticias/carnaval-de-belo-horizonte-atinge-recordes-historicos-em-2026)")

MERCADO = {
    "all-hands": {
        "texto": [
            "Redes de empresários em MG: o **BNI** tem 1.671 integrantes em 29 cidades e diz ter movimentado mais de R$ 1 bilhão em negócios entre empresários mineiros em dez anos; em BH também há Startup Grind (105 membros) e rodadas como a Connecting BH. [Diário do Comércio](https://diariodocomercio.com.br/negocios/bni-amplia-presenca-minas-gerais/) · [Startup Grind BH](https://www.startupgrind.com/belo-horizonte)",
            WHATS,
            "**Leitura:** o BNI é a referência de modelo de indicação com retorno medido; a Allhands pode oferecer aos membros um benefício de IA (diagnóstico + agente) com a comissão por contrato já prevista na oferta. O pacote precisa embutir o custo de mensagem do WhatsApp.",
        ],
        "sources": [{"label": "BNI amplia presença em MG (Diário do Comércio)", "url": "https://diariodocomercio.com.br/negocios/bni-amplia-presenca-minas-gerais/"},
                    {"label": "Preço da API do WhatsApp desde 01/10/2026 (ChatMaxima)", "url": "https://chatmaxima.com/pt-br/whatsapp-api-pricing/brazil/"}],
        "competitors": [{"name": "BNI Minas Gerais", "url": "https://diariodocomercio.com.br/negocios/bni-amplia-presenca-minas-gerais/"},
                        {"name": "Startup Grind BH", "url": "https://www.startupgrind.com/belo-horizonte"}],
        "tarefa": ("Levar ao Tiago o modelo de indicação (benchmark BNI) com o custo de WhatsApp embutido no benefício", 5),
    },
    "azzas": {
        "texto": [
            "**Cisão:** anunciada em 02/09/2026, em duas etapas (cisão parcial e troca de ações), com a Farm Rio numa holding própria; depende da assembleia da Azzas e da listagem da Soma no Novo Mercado. A S&P cortou a nota nacional depois do anúncio. [Mercado & Consumo](https://mercadoeconsumo.com.br/02/09/2026/mc-capital/azzas-2154-anuncia-separacao-entre-arezzoco-e-soma/) · [Money Times](https://www.moneytimes.com.br/azzas-2154-azza3-sp-corta-nota-nacional-e-acende-sinal-amarelo-apos-anuncio-do-divorcio-lmrs/)",
            "**Varejo de moda no WhatsApp (2026):** a conversa começa no WhatsApp, passa pelo provador e continua depois da venda; a loja que demora a responder perde a venda; o WhatsApp deixou de ser barato para o varejo. [Mercado & Consumo, 15/09](https://mercadoeconsumo.com.br/15/09/2026/noticias/o-cliente-mudou-o-jeito-de-comprar-sua-loja-mudou-o-jeito-de-vender/) · [28/07](https://mercadoeconsumo.com.br/28/07/2026/artigos/a-loja-nao-fecha-quando-a-porta-baixa-como-vender-mais-pelo-whatsapp-no-varejo-fisico/) · [02/09](https://mercadoeconsumo.com.br/02/09/2026/artigos/o-whatsapp-deixou-de-ser-barato-e-o-varejo-brasileiro-ainda-nao-entendeu-o-que-isso-significa/)",
            "Não achei registro público de processo de venda condicional (malinha) nas marcas do grupo: segue como processo de loja.",
            "**Leitura:** enquanto a TI corporativa se reorganiza, a entrada é a loja: piloto do agente da vendedora e do módulo de malas numa unidade que já usa o Dito, com o custo de mensagem na conta do piloto.",
        ],
        "sources": [{"label": "Azzas anuncia separação (Mercado & Consumo)", "url": "https://mercadoeconsumo.com.br/02/09/2026/mc-capital/azzas-2154-anuncia-separacao-entre-arezzoco-e-soma/"},
                    {"label": "WhatsApp deixou de ser barato no varejo (Mercado & Consumo)", "url": "https://mercadoeconsumo.com.br/02/09/2026/artigos/o-whatsapp-deixou-de-ser-barato-e-o-varejo-brasileiro-ainda-nao-entendeu-o-que-isso-significa/"}],
        "tarefa": ("Montar o caso do piloto de malas numa loja com Dito, já com o custo de WhatsApp de 2026", 7),
    },
    "doiz": {
        "texto": [
            "O aluguel por temporada no Brasil cresceu cerca de 70% de 2023 a 2026 e o país está entre os 15 maiores mercados do segmento (Noctua Advisory) [metodologia não verificada]; a hospitalidade personalizada pesa no alto padrão. [Portal Tela, 03/06/2026](https://www.portaltela.com/noticias/economia/2026/06/03/mercado-de-aluguel-de-luxo-por-temporada-passa-por-redefinicao/)",
            "Trancoso: 83% das opções do Booking já indisponíveis para o Réveillon; diária de R$ 35 mil na alta numa villa; valorização acima da inflação. [Paraíba Business](https://paraibabusiness.com.br/trancoso-mantem-imoveis-de-luxo-valorizados-acima-da-inflacao/) · [Forbes, 10/2026](https://forbes.com.br/forbes-life/2026/10/de-olho-no-reveillon-aqui-estao-destinos-de-luxo-para-viver-a-virada/)",
            WHATS,
            "**Leitura:** a procura do Réveillon já está alta em outubro; o agente precisa estar no ar antes de dezembro para não perder lead por demora. O custo de mensagem é irrelevante perto de uma reserva.",
        ],
        "sources": [{"label": "Aluguel de luxo por temporada (Portal Tela)", "url": "https://www.portaltela.com/noticias/economia/2026/06/03/mercado-de-aluguel-de-luxo-por-temporada-passa-por-redefinicao/"},
                    {"label": "Destinos de luxo para o Réveillon (Forbes)", "url": "https://forbes.com.br/forbes-life/2026/10/de-olho-no-reveillon-aqui-estao-destinos-de-luxo-para-viver-a-virada/"}],
        "tarefa": ("Fechar a proposta da DOIZ com o argumento do Réveillon (procura já alta em outubro)", 4),
    },
    "faenol": {
        "texto": [
            "**MROSC** (Lei 13.019/2014, alterada pela 13.204/2015): a OSC omissa na prestação de contas de parceria anterior fica impedida de celebrar novas; o controle externo é do Tribunal de Contas. O governo federal publicou em maio/2026 a 2ª edição do manual \"Do Planejamento à Prestação de Contas\". [Manual MROSC](https://www.gov.br/secretariageral/pt-br/dialogos/parcerias/publicacoes/manual-mrosc-v2.pdf) · [Enap](https://repositorio.enap.gov.br:443/bitstream/1/7731/1/MROSC%205%20-%20Presta%c3%a7%c3%a3o%20de%20Contas.pdf) · [Migalhas](https://www.migalhas.com.br/depeso/430473/prestacao-de-contas-nas-parcerias-com-organizacoes-da-sociedade-civil)",
            "TCE-MG: há a Decisão Normativa 3/2023 nas compilações de normas; não confirmei se exige sistema próprio [não verificado]. Também a confirmar se a FAENOL se enquadra como OSC ou como fundação pública municipal.",
            "**Leitura:** o painel de convênios com trilha de prestação de contas protege a fundação do risco de impedimento; é um argumento novo para destravar a proposta parada desde 24/08.",
        ],
        "sources": [{"label": "Manual MROSC, 2ª edição (gov.br)", "url": "https://www.gov.br/secretariageral/pt-br/dialogos/parcerias/publicacoes/manual-mrosc-v2.pdf"}],
        "tarefa": ("Reenviar a proposta da FAENOL com o argumento da prestação de contas (MROSC e Tribunal de Contas)", 3),
    },
    "grupo-colabor": {
        "texto": [
            "**NR-1 e riscos psicossociais:** desde **26/05/2026** (Portaria MTE 765/2025) a empresa com empregados precisa mapear, avaliar e controlar fatores psicossociais (sobrecarga, pressão, assédio) no PGR; capacitação é ponto central da norma. Há fonte que fala em 90 dias de adiamento das multas [a confirmar]. [Mattos Filho](https://www.mattosfilho.com.br/unico/riscos-psicossociais-nr1/) · [Contábeis](https://www.contabeis.com.br/noticias/76079/empresas-tem-ate-26-de-maio-para-se-adequar-a-nova-nr-1/) · [AMDJUS](https://amdjus.com.br/nr-1-inicio-da-vigencia-adia-aplicacao-de-multas-por-90-dias/)",
            "**Leitura:** demanda nova e obrigatória em toda a carteira de mineração e indústria da Colabor: treinamento e consultoria de riscos psicossociais. O agente de agendamento pode abrir com uma régua \"NR-1 psicossocial\" para os clientes antigos, além da reciclagem das NRs técnicas.",
        ],
        "sources": [{"label": "Riscos psicossociais na NR-1 (Mattos Filho)", "url": "https://www.mattosfilho.com.br/unico/riscos-psicossociais-nr1/"},
                    {"label": "Prazo da nova NR-1 (Contábeis)", "url": "https://www.contabeis.com.br/noticias/76079/empresas-tem-ate-26-de-maio-para-se-adequar-a-nova-nr-1/"}],
        "tarefa": ("Levar à Luciana a régua NR-1 psicossocial para a carteira de clientes (agendamento automático)", 6),
    },
    "mercure-hotel": {
        "texto": [
            FNRH,
            BH_OCUPACAO,
            "Accor: o Mercure BH Lourdes seguia na campanha de Carnaval de fev/2026; o desfecho da disputa do contrato de gestão não apareceu em notícia; franquia responde por 80% dos novos contratos da rede. [Diário do Turismo](https://diariodoturismo.com.br/carnaval-2026-aquece-turismo-em-bh-e-hoteis-accor-oferecem-ate-20-de-desconto/) · [Correio Braziliense](https://www.correiobraziliense.com.br/turismo/2025/03/7086442-modelo-franquia-pode-manter-bandeira-de-importante-hotel-em-belo-horizonte.html)",
            "**Leitura:** em hotel de rede a FNRH e o PMS vêm da Accor; o espaço da Sintetica continua sendo restaurante, eventos e freelancers. Se a unidade passou a franquia, o decisor local tem mais autonomia: perguntar isso primeiro.",
        ],
        "sources": [{"label": "FNRH obrigatória (Panrotas)", "url": "https://www.panrotas.com.br/hotelaria/mercado/2026/04/ficha-nacional-de-registro-de-hospedes-fnrh-passa-a-ser-obrigatoria-no-brasil_227816.html"},
                    {"label": "Ocupação hoteleira de BH (Diário do Comércio)", "url": "https://diariodocomercio.com.br/turismo/setor-hoteleiro-preve-avanco-de-4-na-taxa-de-ocupacao/"}],
        "tarefa": ("Perguntar se o Mercure da conversa é gestão Accor ou franquia (muda quem decide)", 4),
    },
    "piemonte-hotel": {
        "texto": [
            FNRH,
            "Hotel pequeno pode usar de graça o sistema do Ministério do Turismo, com Cadastur ativo e um responsável pelo envio; a falta de envio gera auto de infração. [Seu Dinheiro](https://www.seudinheiro.com/2026/seu-negocio/hoteis-e-pousadas-serao-obrigados-a-adotar-ficha-digital-dos-hospedes-a-partir-deste-mes-veja-o-que-muda-e-como-se-adequar-cbcb/)",
            BH_OCUPACAO,
            "**Leitura:** pré-check-in pelo WhatsApp que já preenche a FNRH é uma entrada concreta e obrigatória; os eventos corporativos da Vila da Serra sustentam a ocupação fora dos picos.",
        ],
        "sources": [{"label": "FNRH obrigatória (Panrotas)", "url": "https://www.panrotas.com.br/hotelaria/mercado/2026/04/ficha-nacional-de-registro-de-hospedes-fnrh-passa-a-ser-obrigatoria-no-brasil_227816.html"},
                    {"label": "Como se adequar à FNRH (Seu Dinheiro)", "url": "https://www.seudinheiro.com/2026/seu-negocio/hoteis-e-pousadas-serao-obrigados-a-adotar-ficha-digital-dos-hospedes-a-partir-deste-mes-veja-o-que-muda-e-como-se-adequar-cbcb/"}],
        "tarefa": ("Na visita técnica, ver como o Piemonte envia a FNRH hoje e propor o pré-check-in pelo WhatsApp", 5),
    },
}


def _mercado_stmts():
    out = []
    for slug, m in MERCADO.items():
        secao = MERCADO_TITULO + "\n" + "\n".join("- " + t for t in m["texto"])
        out.append(
            "select painel.upsert_client(jsonb_build_object("
            "'slug', c.slug, 'researched_at', 'now', 'created_by', 'panel_agent', "
            "'research_md', rtrim(regexp_replace(coalesce(c.research_md, ''), '\\n*" + MERCADO_TITULO.replace("(", "\\(").replace(")", "\\)") + ".*$', '')) || E'\\n\\n' || " + "$m$" + secao + "$m$" + ", "
            "'sources', c.sources || coalesce((select jsonb_agg(n) from jsonb_array_elements(" + j(m["sources"]) + ") n "
            "where not exists (select 1 from jsonb_array_elements(c.sources) o where o->>'url' = n->>'url')), '[]'::jsonb)"
            + (", 'competitors', c.competitors || coalesce((select jsonb_agg(n) from jsonb_array_elements(" + j(m["competitors"]) + ") n "
               "where not exists (select 1 from jsonb_array_elements(c.competitors) o where o->>'name' = n->>'name')), '[]'::jsonb)"
               if m.get("competitors") else "")
            + ")) from painel.clients c where c.slug = '" + slug + "';"
        )
        titulo, dias = m["tarefa"]
        out.append(
            "select painel.upsert_client_activity(" + j({
                "client": slug, "key": "tarefa-c2i-" + slug, "kind": "task", "title": titulo,
                "due_at": (date.fromisoformat(MERCADO_DIA) + timedelta(days=dias)).isoformat() + "T12:00:00-03:00",
                "created_by": "panel_agent",
            }) + ");"
        )
        out.append(
            "select painel.upsert_client_activity(" + j({
                "client": slug, "key": "mercado-c2i-" + slug, "kind": "research",
                "title": "Pesquisa de mercado: " + m["texto"][0].split(":")[0].replace("*", "")[:80],
                "body_md": "Seção \"Mercado e oportunidades (pesquisa de 30/10/2026)\" gravada na aba Pesquisa, com fonte em cada fato.",
                "created_by": "panel_agent",
            }) + ");"
        )
    return out


def sql_mercado():
    return "\n".join(["-- C2i (pesquisa de mercado) gerado por supabase/scripts/clientes_crm_dados.py em " + MERCADO_DIA, "begin;",
                      *_mercado_stmts(), "commit;"])


def _pesquisa_stmts():
    out = []
    for slug, p in PESQUISA.items():
        cliente = {"slug": slug, "research_md": p["research_md"], "created_by": "panel_agent"}
        for campo in ("summary", "context_md"):
            if campo in p:
                cliente[campo] = p[campo]
        out.append("select painel.upsert_client(" + j(cliente) + ");")
        if "offer_md" in p:
            out.append(
                "select painel.upsert_crm_deal(" + j({
                    "client": slug, "slug": slug, "pains_md": p["pains_md"], "offer_md": p["offer_md"],
                    "next_step": p["next_step"],
                }) + ");"
            )
        out.append(
            "select painel.upsert_client_activity(" + j({
                "client": slug, "key": "pesquisa-c2g-" + slug, "kind": "research",
                "title": "Pesquisa com fonte: empresa, mercado, " + ("oferta e ticket de referência" if "offer_md" in p else "expansão e riscos"),
                "body_md": "Pesquisa na web e leitura do Drive gravadas na aba Pesquisa e no Doc \"00 Contexto\" (seção \"Pesquisa (gerada pelo agente, " + PESQUISA_DIA + ")\").",
                "source_url": "https://drive.google.com/drive/folders/" + _drive(slug), "created_by": "panel_agent",
            }) + ");"
        )
        for i, (titulo, dias) in enumerate(p["tasks"]):
            prazo = (date.fromisoformat(PESQUISA_DIA) + timedelta(days=dias)).isoformat() + "T12:00:00-03:00"
            out.append(
                "select painel.upsert_client_activity(" + j({
                    "client": slug, "key": "tarefa-c2g-" + slug + "-" + str(i + 1), "kind": "task",
                    "title": titulo, "due_at": prazo, "created_by": "panel_agent",
                }) + ");"
            )
    return out


def _drive(slug):
    return next(c["drive_folder_id"] for c in CARTEIRA + CRM if c["slug"] == slug)


def sql_pesquisa():
    return "\n".join(["-- C2g (pesquisa) gerado por supabase/scripts/clientes_crm_dados.py em " + PESQUISA_DIA, "begin;",
                      *_pesquisa_stmts(), "commit;"])


def sql():
    out = ["-- Gerado por supabase/scripts/clientes_crm_dados.py em " + HOJE, "begin;"]
    for c in CARTEIRA:
        out.append(
            "select painel.upsert_project(" + j({
                "slug": c["slug"], "name": c["name"], "kind": "client", "status": "active",
                "summary": c["summary"], "drive_folder_id": c["drive_folder_id"],
                **({"repo_url": "https://github.com/" + c["repos"][0]} if c["repos"] else {}),
            }) + ");"
        )
        out.append(
            "select painel.upsert_client(" + j({
                "slug": c["slug"], "name": c["name"], "status": "active", "segment": c["segment"],
                "website": c["website"], "summary": c["summary"], "context_md": c["context_md"],
                "scope_md": c["scope_md"], "drive_folder_id": c["drive_folder_id"], "repos": c["repos"],
                "tags": c["tags"], "contacts": [{"name": "Gabriel Silva", "role": "Sintetica (responsável)"}],
                "projects": [c["slug"]], "created_by": "panel_agent",
            }) + ");"
        )
        for i, (slug, titulo, status, prio) in enumerate(c["tasks"]):
            out.append(
                "select painel.upsert_task(" + j({
                    "project": c["slug"], "slug": slug, "title": titulo, "status": status, "priority": prio,
                    "progress": 100 if status == "done" else (50 if status == "running" else 0),
                    "source": "manual",
                    "description_md": "Registrado na carga da Carteira (" + HOJE + ") a partir do contexto e do git log do cliente.",
                }) + ");"
            )
        if c.get("deal"):
            out.append(
                "select painel.upsert_crm_deal(" + j({
                    "client": c["slug"], "slug": c["slug"], "title": c["deal"]["title"], "stage": "closed",
                    "outcome": "won", "temperature": "hot", "priority": 2, "ticket_cents": c["deal"]["ticket_cents"],
                    "ticket_kind": c["deal"]["ticket_kind"], "owner": "Gabriel", "created_by": "panel_agent",
                }) + ");"
            )
        out.append(
            "select painel.upsert_client_activity(" + j({
                "client": c["slug"], "key": "carga-" + c["slug"], "kind": "drive", "title": "Contexto, escopo e tarefas carregados",
                "body_md": "Carga inicial da Carteira: contexto, escopo e " + str(len(c["tasks"])) + " tarefas lidas do repositório, dos MDs de contexto e do Drive.",
                "source_url": DRIVE + c["drive_folder_id"], "created_by": "panel_agent",
            }) + ");"
        )
    for p in CRM:
        out.append(
            "select painel.upsert_client(" + j({
                "slug": p["slug"], "name": p["name"], "status": "prospect", "segment": p["segment"],
                "website": p.get("website"), "summary": p["summary"], "research_md": p["research_md"],
                "drive_folder_id": p["drive_folder_id"], "contacts": p["contacts"], "tags": ["crm"],
                "created_by": "panel_agent",
            }) + ");"
        )
        d = p["deal"]
        out.append(
            "select painel.upsert_crm_deal(" + j({
                "client": p["slug"], "slug": p["slug"], "title": d["title"], "stage": d["stage"],
                "temperature": d["temperature"], "priority": d["priority"],
                "ticket_cents": d.get("ticket_cents"), "ticket_kind": d.get("ticket_kind", "one_off"),
                "pains_md": d["pains_md"], "offer_md": d["offer_md"], "next_step": d["next_step"],
                "source": d["source"], "owner": "Gabriel", "created_by": "panel_agent",
            }) + ");"
        )
        out.append(
            "select painel.upsert_client_activity(" + j({
                "client": p["slug"], "key": "pesquisa-" + p["slug"], "kind": "research", "title": "Pesquisa inicial com fonte",
                "body_md": "Pesquisa da empresa e do caso gravada na aba Pesquisa do cliente.",
                "source_url": DRIVE + p["drive_folder_id"], "created_by": "panel_agent",
            }) + ");"
        )
        for i, (titulo, dias) in enumerate(p["tasks"]):
            prazo = (date.fromisoformat(HOJE) + timedelta(days=dias)).isoformat() + "T12:00:00-03:00"
            out.append(
                "select painel.upsert_client_activity(" + j({
                    "client": p["slug"], "key": "tarefa-" + p["slug"] + "-" + str(i + 1), "kind": "task",
                    "title": titulo, "due_at": prazo, "created_by": "human",
                }) + ");"
            )
    out += _pesquisa_stmts()
    out += _campos_stmts()
    out += _mercado_stmts()
    out.append("commit;")
    return "\n".join(out)


if __name__ == "__main__":
    import sys

    sys.stdout.reconfigure(encoding="utf-8")
    modo = sys.argv[1:2]
    print(sql_pesquisa() if modo == ["pesquisa"] else sql_campos() if modo == ["campos"] else sql_mercado() if modo == ["mercado"] else sql())
