"""Dados da seção Clientes (C2, T5): 5 clientes da Carteira e 7 prospects do CRM.

Gera SQL que só chama as funções da migration 20261028260000 e as de projeto/tarefa (upsert_project, upsert_task,
upsert_client, upsert_crm_deal, upsert_client_activity). Idempotente: slug e key fixos, rodar de novo só atualiza.

Uso:
  python supabase/scripts/clientes_crm_dados.py > /tmp/dados.sql
  psql "$PAINEL_DATABASE_URL" -v ON_ERROR_STOP=1 -f /tmp/dados.sql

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
    out.append("commit;")
    return "\n".join(out)


if __name__ == "__main__":
    import sys

    sys.stdout.reconfigure(encoding="utf-8")
    print(sql())
