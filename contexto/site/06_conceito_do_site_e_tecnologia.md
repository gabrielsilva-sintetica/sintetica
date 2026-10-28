# Conceito do site, tecnologia e mapa promessa → repositório → lacunas

> Fontes: site no ar (2026-10-27), código em `C:\dev\sintetica_site` (`main`, ponta `0604962` de 2026-10-25; 56 commits; primeiro em 2026-07-22; remoto `github.com/sinteticabr/site`; autores `sinteticabr` 51 e `SINTETICA Solutions` 5), e os MDs de `contexto/projetos/`. Nenhum segredo foi copiado; só nomes de variáveis.

## 1. Conceito do site
- **O site é a vitrine de "Automation Studio"**: uma narrativa de rolagem em 7 dobras numeradas (Intro → Manifesto → Escopo → Ecossistema → Agente → Mídia → Conexão), com uma faixa de prova logo depois do hero. Cada dobra empurra para uma página de produto (`/sistemas`, `/zombee`) ou para o contato.
- **Funil real do site** (sem formulário de lead geral, sem e-mail visível): home → página de produto → botão de WhatsApp de **Gabriel** (Zombee e Sistemas) ou **Bruno** (proposta de site) → conversa humana. O único formulário é o briefing de `/seu-site-novo`.
- **Duas famílias de página:** (1) institucional/produto, com cabeçalho, rodapé, cursor e intro; (2) **landings independentes** (`/seu-site-novo`, `/drarosana`) com identidade própria, controladas por `lib/routes.ts` (`STANDALONE_PREFIXES`).
- **Demonstração por simulação:** em vez de screenshots estáticas, o site recria telas dos sistemas entregues ("dados de demonstração") e roda conversas de WhatsApp roteirizadas (nomes fictícios, falas derivadas dos prompts reais dos agentes).
- **Marca visível = "SINTETICA Solutions / Automation Studio"**; as marcas Veluna, Prompt-Lens, Finder e Máquina de Vendas **não** aparecem. O site vende resultados (agente, sistema, mídia), não o stack interno.
- **O site não usa o próprio produto:** vende "atendimento e vendas 24/7" e não tem agente, chat ou captura de lead no próprio site; o primeiro contato depende de WhatsApp pessoal dos diretores.

## 2. Tecnologia
| Item | Estado no código (2026-10-27) |
|---|---|
| Framework | Next.js `^15.1.0` (App Router), React `^19`, TypeScript; Server Components por padrão; `output` estático por página |
| Dependências de runtime | só `next`, `react`, `react-dom`, `nodemailer`; **sem Tailwind, sem biblioteca de UI/animação** |
| Fontes | `next/font/google`: **Archivo** (eixo de largura) e **JetBrains Mono** (o MD `sintetica-site.md` diz "sem webfonts": está desatualizado) |
| CSS | `app/globals.css` (tokens em `@layer`), `styles/ui.css` (689 linhas), `styles/home.css` (2.770), `styles/real-screens.css` (1.045), `styles/pages.css` (1.340) + CSS por rota (`seu-site-novo.css`, `drarosana.css`) |
| Componentes | `components/sections/*` (home), `sections/zombee/*`, `sections/sistemas/*`, `sections/seu-site-novo/*`, `components/v2/*` (canvas, órbita do agente, chat simulado, telas dos sistemas, carrossel de reels, sequência de quadros), `components/ui/*` (header, footer, cursor, intro, magnético), `components/seo/JsonLd.tsx` |
| Conteúdo | Hardcoded em TSX/TS (`lib/zombee-chats.ts`, `lib/markdownAgent.ts`, `lib/routes.ts`); sem CMS, sem banco |
| Mídia | Vídeos `.webm/.mp4` e posters `.webp/.avif` em `public/v2/` (hero, núcleo do agente, lente, campo de luz, 7 reels em `public/v2/creatives/`), capturas reais em `public/cases/` (IOCUS e Real Olímpico), ícones SVG em `public/v2/icons/` |
| Hospedagem | Vercel (`Server: Vercel`, `gru1`); apex 308 → `www`; redirecionamento HTTPS/www ficou na Vercel (comentário no middleware: fazer no código gerou loop) |
| Segurança | HSTS preload, CSP (`'unsafe-inline'` em script e estilo; `https://vercel.live` liberado), `X-Frame-Options: DENY`, COOP/COEP/CORP; middleware em todas as rotas exceto estáticos |
| Acessibilidade/performance | link "Pular para o conteúdo", `prefers-reduced-motion`, zoom livre (WCAG 1.4.4/1.4.10), falha segura do reveal em 4 s; commit de 2026-10-25 "rodada de melhorias com benchmarking (prova social, desempenho e acessibilidade)". Não medimos Core Web Vitals: o selo "SCORE 100/100" do site **não foi verificado** |
| Variáveis de ambiente (só nomes) | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FB_APP_ID`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `BRIEFING_RECIPIENTS`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL` |

### Cronologia do repositório do site
- 2026-07-22: migração do site PHP legado para Next.js (App Router) — base atribuída a Guilherme.
- 2026-09-28: página `/zombee`. 2026-10-01: `/seu-site-novo` com upload e envio de briefing.
- 2026-10-07: landing `/drarosana` (primeiros commits do repositório sobre ela).
- 2026-10-20: endurecimento de segurança, SEO/GEO (Markdown para IA, IndexNow, JSON-LD). 2026-10-22: dados estruturados e `/perguntas-frequentes`.
- 2026-10-25: **redesign completo "site-v2"** (animações, exemplos reais, reels no carrossel, fluxo do Zombee, conversas da Via Permuta, convite aos diretores, "Resumir com IA").
- **Desatualizados** em `contexto/projetos/sintetica-site.md`: "34 commits / último 2026-10-01", "dark-mode only sem webfonts", "Narrativa: … Contato com cartões", e a lista de páginas (faltam `/drarosana` e `/perguntas-frequentes`). Os docs `_execucao/ARQUITETURA_FRONTEND_ANALISE.md` e `SINTETICA_SOLUTIONS-DS.md` refletem a versão **anterior** ao v2; a fonte de verdade é `app/globals.css`.

## 3. SEO, GEO e dados estruturados
- **Metadados:** título padrão "SINTETICA Solutions | Automation Studio", template "%s | SINTETICA Solutions"; palavras-chave (Automação Inteligente, Automation Studio, CRM, Auditoria Financeira, Agentes IA, Automação com IA, Sistemas Sob Medida); Open Graph e Twitter Card com `og-image.png?v=2` (1200×630); canonical por página; `robots index, follow`; `max-image-preview:large`.
- **JSON-LD:** `LocalBusiness` (inclui razão social, e-mail, coordenadas de BH, horário seg–sex 09–18, `priceRange $$$$`, redes), `WebSite`, `Service` com 3 ofertas (home), `FAQPage` e `BreadcrumbList` (FAQ), `BreadcrumbList` (`/zombee`, `/sistemas`). `/drarosana` só tem o JSON-LD da Sintetica, nenhum tipo médico.
- **GEO/IA:** `robots.txt` libera GPTBot, ClaudeBot, PerplexityBot, CCBot; rodapé com "Resumir com IA" (ChatGPT, Claude, Perplexity); resposta em Markdown a `Accept: text/markdown`; IndexNow (`indexnow.php` + chave em `public/`).
- **Sitemap:** 6 URLs, `lastmod` de 2026-10-20 (anterior ao redesign de 25/10). Sem `llms.txt`.

## 4. Formulário de briefing (`/seu-site-novo` → `POST /api/briefing`)
- **Campos obrigatórios:** nome, e-mail (regex simples), WhatsApp, "referências ou detalhes"; **opcionais:** site atual, **um** arquivo (`.pdf .docx .doc .txt .ppt .pptx`, até 4,5 MB).
- **Fluxo:** valida → grava o arquivo em `public/uploads/briefings` (falha em ambiente serverless) ou em `os.tmpdir()/sintetica-briefings` (volátil) → monta e-mail HTML ("Novo Briefing Recebido • Landing Page /seu-site-novo", "Solicitação de Proposta em 72h") → **SMTP via nodemailer** → resposta JSON "Briefing enviado com sucesso! Entraremos em contato em até 72 horas." Se o envio com anexo falha, reenvia sem anexo.
- **Se o SMTP não estiver configurado, a rota apenas registra no log do servidor e ainda devolve sucesso ao visitante** — o lead pode ser perdido sem aviso.
- **Destinatários padrão** (quando `BRIEFING_RECIPIENTS` não existe): **dois endereços Gmail pessoais fixos no código** (e comentados no `.env.example`), não e-mail da Sintetica.
- **Riscos observados no código:** `tls: { rejectUnauthorized: false }`; sem rate limit, sem honeypot/captcha, sem consentimento LGPD nem página de privacidade, apesar do texto "100% protegidos por confidencialidade estrita"; os anexos são servidos publicamente por `/uploads/briefings/<arquivo>` (`Cache-Control: public`, nome com sufixo aleatório) e, em Vercel, o disco é efêmero; o arquivo pode ficar indisponível.
- **Reaproveitável:** o starter kit de `aprendizado_frontend` já tem rota de briefing com proteções mais fortes (segundo o MD do site); aplicar aqui.

## 5. Inconsistências internas do site (o que o site diz de si em dois lugares)
1. **Versões em Markdown para agentes de IA × página visível** (`lib/markdownAgent.ts`, atualizado em 2026-10-20):
   - `/drarosana`: o Markdown descreve "Médica especialista com abordagem integrativa e funcional", "Diagnóstico Preciso", **"Desinflamação e Remissão da Dor"**, **"Plano de Longevidade: reprogramação metabólica, suplementação de precisão"**, WhatsApp de clínica com **DDD 11** e localização **São Paulo - SP**. A página visível fala em lipedema, tratamento clínico, WhatsApp com **DDD 31** e **não** menciona longevidade, suplementação nem "remissão". Risco de publicidade médica e de informação contraditória indexada por IAs.
   - Home: o Markdown lista **4 frentes** incluindo "**Auditoria e Otimização de Processos**" e "Localização: Belo Horizonte / Brasil — **Atendimento Global**"; a tela mostra A–D com "Desafios diferentes" no lugar.
   - `/seu-site-novo`: o Markdown promete "**diagnóstico gratuito** do seu site atual"; a página não oferece diagnóstico nem gratuidade.
   - `/zombee`: o Markdown descreve a Via Permuta como "atendimento e suporte a membros… com respostas instantâneas e roteamento inteligente", diferente do case visível (compra, cadastro, contrato, CS/financeiro).
2. **Prazos:** "MVP funcional no primeiro mês" (Sistemas) × "Painel mínimo funcional em 1 mês" × "Entrega funcional em 3 meses" × "implementar em até 15 dias" (Zombee) × "3 a 5 dias" / "72H" / "até 5 dias" (site). Cada um se refere a um produto diferente, mas o site não explica a escala.
3. **Auditoria financeira:** promete "conferência automatizada de Notas Fiscais" e mostra um sistema que **emite** NFS-e.
4. **Lotação do IOCUS:** painel de demonstração "412 de 650"; capacidade real configurada no sistema: 350 simultâneos.
5. **Roxo da marca:** `#a855f7` (site) × `#B1AAE4` (`contexto/00` e Máquina de Vendas).
6. **Título da aba de `/seu-site-novo`** repete o sufixo da marca; `lastmod` do sitemap anterior ao redesign.

## 6. Mapa: promessa do site → o que existe nos repositórios
Legenda de lastro: **forte** (produção real comprovada), **parcial** (existe, mas menor/mais novo/diferente do prometido), **ausente** (nada encontrado).

| Promessa pública | Onde está no site | Repositório / evidência | Estado | Lastro |
|---|---|---|---|---|
| Plataforma complexa de marketplace/trading/custódia em 3 meses | `/sistemas#real-olimpico` | `C:\dev\AureaCustodiaMVP` (Real Olímpico): 274 commits, 15/08 → 14/10; domínio no ar desde 20/09; Mercado Pago, Correios, Google, ledger, DRE, RBAC | Produção com dinheiro real | **forte** |
| Ticketeria, app, PDV, check-in, NFC próprio, lotação (3 meses) | `/sistemas#iocus-park` | `C:\dev\IOCUS_Park\iocus` (repo do cliente `iocusapp`): Rust/Axum, Next.js, Expo, `nfc-agent`; 784 commits desde 28/07 | Produção; NFC em modo teste; wallet e saída de crianças sem homologação | **forte** (com pendências não ditas) |
| Painel mínimo funcional em 1 mês | home, módulo 02 | Admin do IOCUS e `/admin` da Áurea | Plausível, não medido | **parcial** |
| CRM e funil: cards automáticos, histórico auditável, inteligência embutida | home, módulo 03 (K2CON) | `Zombee-Plataforma` (Kanban, motor R-001…R-010, trava humana; dados em memória, sem login, 28/09); `Maquina_de_Vendas` (mock, 12/09); `K2CON` (portal de parceiros novo, Rust + Next) | Nenhum é um "CRM de cards" em produção para cliente | **parcial** |
| Auditoria financeira: leitura documental, conciliação, NF automatizada | home, módulo 04 | Áurea: ledger, DRE, conciliação MP, NFS-e automática (23/10); Zombee: fluxo "Chat para Notas Fiscais" (conferência contra F360, de outro cliente) | Emissão é real; conferência de NF de terceiros é fluxo de método | **parcial** |
| Agente 24/7 com SDR, atendimento, agendamento, compras | `/zombee` | `agents/zombee` (VELUNA): método `METODO/00–07`, fluxos reescritos de São José, IOCUS e Via Permuta; Periskope/UAZAPI; Sim Studio | Agentes de produção existem; DOIZ-SDR pronto, **nada importado no Sim ainda** | **forte** para SDR/atendente/agendamento/compras |
| Closer, pós-vendas ("converte reciclados"), tarefas, auditoria como funções do agente | home, órbita de 8 funções | Zombee: R-002 do CRM cria tarefa de 30 min; "ganho/perdido" só com confirmação humana; sem fluxo de pós-venda nem de tarefas documentado | Planejado ou parcial | **ausente / parcial** |
| "Implementamos em até 15 dias" | `/zombee` convite | DOIZ-SDR v1 (20 blocos) e índice de 234 casas publicado em 14/10, mas nenhum JSON foi aceito pelo Sim até 20/10; os três agentes de produção são anteriores ao método e não têm prazo de implantação registrado | Sem execução registrada com o método novo | **parcial** |
| São José: 60x ROI, 1200+ contatos, 100+ vendas, R$5.000,00/mês, "dobro do faturamento com 30% do tráfego" | home e `/zombee` | `contexto/07`: 776 contatos, 613 leads, 40 vendas, R$ 2.734,70 → R$ 129.757,35, "ROI médio de 50"; casos da Veluna (14 peças) | Números do site **não encontrados** em lugar algum | **ausente** (lastro dos números) |
| Via Permuta: compras por grupo, cadastro com contrato pronto, dados para CS e financeiro, integrado com financeiro/estoque | `/zombee#via-permuta` | `_fontes/fluxos/via-permuta-mvp4-grupos.md` e `teste-contratos.md` (D4Sign); Google Sheets | Em produção; integração é com planilhas e CS | **forte** (agente) / **parcial** (integração com ERP/estoque) |
| Mídia IA "100% irreconhecível", Meta, estratégia | home dobra 06 | Veluna (copy), Prompt-Lens (produção), `useful_Veluna` (178 logs), caso São José com 14 peças medidas; reels no site | Método forte; geração real de peças pausada em outubro ("foque apenas nos prompts") | **forte** (método) / **parcial** (capacidade atual) |
| Site novo em 3–5 dias, Core Web Vitals 100/100 | `/seu-site-novo` | O próprio site e `/drarosana` (criada em 7 de outubro); `aprendizado_frontend` | Um caso real (Dra. Rosana), sem tempo medido | **parcial** |
| "Desafios diferentes: IA aplicada em projetos especiais" | home, escopo D | Finder (OSINT: 3.287 empresas em 26 prédios), Máquina de Vendas | Sem página nem promessa concreta | **ausente** (no site) |
| "Programamos de verdade, sem vibe-coding" | manifesto, FAQ | Repositórios com ritual de sessão, testes (Áurea ~838 testes verdes em 18/09; IOCUS ~869 + ~458 em 19/10), mas também grande trabalho assistido por IA | Verdadeiro em engenharia; o trabalho é assistido por agentes | **forte** (engenharia), tom a revisar |

## 7. Lacunas
### 7.1 Promessas sem produto (ou sem lastro verificável)
1. **Números do case São José Viagens** (60x, 1200+, 100+, R$5.000,00/mês, dobro com 30%): não aparecem em nenhum repositório nem MD; os registros indicam 776 contatos, 40 vendas e ROI ~50. Sem fonte, é o ponto mais exposto do site.
2. **Funções "Closer", "Pós-vendas" (reciclados), "Tarefas", "Auditoria"** do agente: sem fluxo de produção descrito nos repositórios.
3. **"Em até 15 dias"** para implantar o Zombee: o método novo ainda não teve import aceito no Sim Studio.
4. **CRM com movimentação automática de cards** em produção: só protótipos (Zombee-Plataforma em memória, Máquina de Vendas mock) e o portal do K2CON (comissões, não funil).
5. **Conferência automatizada de NF** como produto: só a emissão (Áurea) e um fluxo de método.
6. **Core Web Vitals 100/100** e **"3 a 5 dias, 100% garantido"**: não verificados.
7. **K2CON e DOIZ como "clientes"** na faixa de prova: K2CON com repositório de dois dias de commits (23–24/10) e DOIZ ainda prospect.
8. **Conteúdo médico divergente** em `/drarosana` (visível × Markdown para IA).

### 7.2 Produto ou cliente sem promessa no site
- **Veluna** (superagente de copy/funil/benchmarking), **Prompt-Lens** (método de produção de mídia por IA; 1.476 MD), **Finder** (listas B2B, OSINT, test-run com 3.287 empresas em 26 prédios; será subagente da Veluna) e **Máquina de Vendas** (inteligência comercial, Look Alike): invisíveis no site.
- **Zombee-Plataforma** (CRM próprio do agente) como produto: aparece só indiretamente como "CRM e funil".
- **Painel A2A / método multiagente / Standard Process**: nada no site.
- **FENSOR** (criativos + gestão de tráfego) e os prospects (Mercure Hotels, Piemonte Hotel, Grupo All Hands, Grupo Colabor, Grupo Azzas, FAENOL): sem aparição; **BrainTune** (aulas de piano para adultos 40+, caso de copy do Gabriel) e **Track n Field** (histórico) também não.
- **K2CON** tem escopo grande (parcerias, social selling, landing pages, marketing, financeiro) que o site reduz a um "CRM".
- **Áurea Custódia** aparece só como Real Olímpico; o contrato de **marketing** da Áurea (Test-Run 3 do Prompt-Lens) não está refletido.

### 7.3 Dívidas de governança do site
- Sem política de privacidade/termos; formulário sem consentimento; destinatários do briefing em Gmail pessoal; SMTP em produção não confirmado.
- Nomes de clientes e imóveis (DOIZ, K2CON, Via Permuta, IOCUS, Real Olímpico) usados em prova pública **sem registro de autorização** no repositório de contexto.
- Dados de contato dos diretores publicados em texto e em JSON-LD.

## 8. Perguntas abertas ao Gabriel (registradas aqui; nada foi perguntado)
1. De onde vêm 60x, 1200+, 100+, R$5.000,00/mês e "dobro com 30%"? Há planilha ou relatório?
2. Dra. Rosana Amato: cliente de quem, com qual contrato, e quem escreveu a versão Markdown (longevidade, suplementação)? A página médica pode seguir no domínio da Sintetica?
3. K2CON e DOIZ podem ficar na faixa de clientes? Existe autorização?
4. O site deve incluir FENSOR e "Áurea Custódia" como clientes, e se manter ou não a linguagem "Entregamos…" para projetos em que o Gabriel é sócio?
5. O SMTP do briefing está ligado na Vercel e quem recebe? Substituir os e-mails padrão por um endereço da Sintetica?
6. Roxo oficial: `#a855f7` ou `#B1AAE4`?
7. Quer que o site passe a usar o próprio Zombee como SDR do contato?
