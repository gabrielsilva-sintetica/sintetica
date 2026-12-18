# Áurea Custódia / Real Olímpico (AureaCustodiaMVP)

Ficha de contexto gerada em 2026-10-20 por leitura somente-leitura de `C:\dev\AureaCustodiaMVP`. Última atividade no repositório: 2026-10-14. Nenhuma credencial ou dado pessoal foi copiado (só nomes de variáveis).

## Resumo

- Plataforma da **AUREA CUSTODIA LTDA** (CNPJ 68.071.452/0001-06), nome fantasia **Real Olímpico**: custódia física de moedas comemorativas olímpicas (cofre, recibo digital), marketplace de negociação entre clientes e, no futuro, crédito com garantia.
- Nasceu como MVP de teste com 7 contas de sócios; **já opera com gente real e dinheiro real** (cobranças por Pix/cartão no Mercado Pago, saques, faturas de custódia, cerca de 127 moedas no cofre). Ver contradição em "Riscos".
- Código: Next.js 15 + React 19 + TypeScript strict, Supabase (Postgres/Auth), Vercel. Repositório com 274 commits, o primeiro em 2026-08-15. Domínio oficial `realolimpico.com.br` no ar desde 2026-09-20.
- Cresceu em frentes paralelas de agentes (A: login/landing/termos, B: banco/pagamentos, C: admin/logística, E: estação de análise) e depois em ciclos curtos de correção de produção.

## Status (hoje: 2026-10-20)

**Feito**
- Port do monolito HTML para Next (encerrado em 2026-08-28); mercado multi-ativo (Bandeira Olímpica e Direitos Humanos), um livro de ordens por tipo.
- Fundação Supabase em tabelas, ledger append-only com hash encadeado, DRE sem alíquota em código, relatórios `/api/relatorios/*` (2026-09).
- Supabase Auth + Google OAuth, landing, termos/privacidade versionados com aceite (RA-03 pago em 2026-09-13).
- Mercado Pago (Checkout Pro, Pix, webhook HMAC, idempotência) ligado; RA-01 (guardar dinheiro de terceiros) assumido pelo Gabriel em 2026-09-11.
- Painel `/admin` com papéis e permissões (RBAC, migration 020), central de resultados, bancada web, configuração de taxas e catálogo, atendimento por WhatsApp (provedor Evolution, por interface plugável).
- Domínio oficial publicado em 2026-09-20; marca "Real Olímpico" adotada em 2026-09-20.
- Regras de custódia mensal por moeda (R$ 2,00/mês, ciclo no aniversário da aceitação, 2026-10-02), faturas por lote e caixas do cofre com capacidade e tipo (2026-10-05).
- 2026-10-12: moeda só se negocia com a custódia paga (`custodiaImpedeNegociar`).
- 2026-10-14: saque aprovado só pela equipe (fila `/admin/saques`, permissão `saques.pagar`), furo de segurança fechado (funções de saque estavam em arquivo de conta de cliente), integração de Payouts do Mercado Pago construída e **desligada**.
- Landing fase 2 (simulador, comparativo, FAQ), tutorial guiado, moedas em vetor/foto real (2026-10-01/02).
- Aproximadamente 838+ testes verdes em 2026-09-18 (Vitest); 39 arquivos de migration (001 a 041, com lacuna 027-029).

**Em andamento / aguardando decisão**
- Ligar o saque automático por Pix: depende de gerar par de chaves (Ed25519), entregar a chave pública ao Mercado Pago e definir prazo/tarifa com eles (`docs/ASSINATURA_MERCADO_PAGO_SAQUE_AUTOMATICO.md`, 2026-10-14, "para decidir com o sócio").
- Saque do cliente Sidnei (R$ 196,00 reservado, líquido R$ 191,00) estava parado em 2026-10-14; precisa ser pago manualmente ou pelo fluxo novo. Não há confirmação no repositório de que foi pago.
- Próximas cobranças de custódia previstas: 2026-10-21 (Rogério, lote RO-ENV-0003), 2026-10-23 (Rozâne, Peggê), 2026-10-24 e 2026-10-28.

**Pendente (ver "Riscos e pendências")**: credenciais de produção do Mercado Pago (B-7, o índice de pendências de 2026-09-18 ainda a lista como aberta, pode estar defasado), `CRON_SECRET` (N-01) e `AUREA_RELATORIOS_TOKEN` (N-02) na Vercel, WhatsApp, decisão sobre juros do parcelamento (B-8), seguro, backup testado, regime tributário.

## Negócio e pessoas

- **Sócios**: Gabriel Silva (técnico, dono do repositório e das decisões de produto; e-mail na equipe `gabriel@...`), **Rogério** (sócio não técnico, "toda decisão precisa ser explicável ao Rogério"; é também o maior depositante de moedas). Contas de sócios/equipe no seed: Rogério Siqueira, Gabriel Silva, Alex, Pegge, Rozane, Goturuba, Solares. Rozane, Peggê, Aliança e Sidnei aparecem como contas operando em produção. O papel exato de cada um não está documentado em um só lugar.
- Advogado revisou a minuta dos Termos de Uso (2026-09-09 e 09-13); contador ainda não definiu o regime tributário.
- **Taxas (padrão em `TAXAS_PADRAO`, editáveis em `/admin/configuracao`)**:
  - Comissão de negociação: 0,5% + R$ 1,00 por moeda, de **ambos os lados** (comprador e vendedor). Exemplo: negócio de R$ 200 -> comprador paga 202, vendedor recebe 198, Áurea retém 4.
  - Custódia: plano único mensal, **R$ 2,00 por moeda por mês**, sem prazo mínimo; ciclo de cada moeda conta do dia em que foi aceita; cartão é recorrente (Preapproval). Trava de negociação se a custódia não estiver paga; trava por débito entra 1 dia após o vencimento.
  - Saque: tarifa fixa R$ 5,00, prazo D+3 úteis, aprovação manual pela equipe.
  - Depósito: teto histórico de R$ 100.000 por operação (`DEPOSITO_MAX`).
- **Regras de produto**: dinheiro sempre em centavos inteiros; casamento preço-tempo por tipo de moeda; mediana de 24h por tipo como valor do recibo; só Bandeira Olímpica e Direitos Humanos são negociáveis (catálogo editável).
- **Regulatório e marca**: sem blockchain/NFT on-chain/tokenização (fora do enquadramento VASP, Res. BCB 519-521/2026 e IN RFB 1888/2019); rótulo "código simulado" no QR do recibo não sai; **sem anéis olímpicos** em arte de moeda (risco de PI do COB); razão social continua AUREA CUSTODIA LTDA em CNPJ/contrato/descritor de fatura; alternativa jurídica registrada: armazém geral (Decreto 1.102/1903). LGPD: política de retenção de vídeo/foto ainda inexistente. Contradição tributária aberta (Lucro Presumido 16,33% vs Simples com Fator R): **não codificar imposto até o contador definir**.
- Decisão estratégica de longo prazo: migrar para Java + Spring (padrão do setor bancário, due diligence do produto de crédito); `src/domain/` foi mantido puro para traduzir quase linha a linha.

## Stack e infraestrutura

- **Front/back**: Next.js 15 (App Router), React 19, TS strict, Server Actions como único caminho de mutação (`mutateState`), `server-only`. Deps principais: `@supabase/ssr`, `@supabase/supabase-js`, `pg`, `jspdf`, `xlsx` (vendorizado).
- **Banco**: Supabase Postgres, schema `aurea.*` (nada em `public`, RLS), transação com `SELECT ... FOR UPDATE`; ledger e trilha de auditoria derivados do diff. Antes houve store plugável (memória/Redis/Postgres), hoje só Postgres é o caminho real.
- **Auth**: Supabase Auth (e-mail + Google OAuth PKCE); sessão por cookie httpOnly assinado (`SESSION_SECRET`).
- **Hospedagem**: Vercel (região gru1), crons diários: `/api/cron/faturamento` 08:00 UTC e `/api/cron/shipping` 09:00 UTC. Domínios `realolimpico.com.br` (+ `aurea-custodia-mvp.vercel.app` ainda no ar). E-mail do domínio na HostGator.
- **Pagamentos**: Mercado Pago (Checkout Pro, Pix, cartão recorrente, webhook com HMAC, Payouts para saque, desligado por padrão com `MP_PAYOUTS_ATIVO`).
- **E-mail transacional**: Resend (SPF/DKIM/DMARC em `aureacustodia.com.br`).
- **WhatsApp**: Evolution API (não oficial, QR code) via `src/lib/mensageria/`; ainda não ligado em produção.
- **Logística**: Correios (rastreio em lote por cron, PAC/SEDEX, nunca carta comum, declarar "moeda colecionável"), Melhor Envio mencionado.
- **Outros**: CoinGecko (cotações BTC/ETH/USDT para comparações), Google Sheets/Excel via relatórios por token, Supabase Storage (balde privado `analises` para vídeos).
- **Estação de análise**: app Electron portátil (`estacao/`, `.exe` ~96 MB, não assinado, RA-20) para a bancada.
- **Variáveis de ambiente (só nomes)**: `SESSION_SECRET`, `POSTGRES_URL`/`DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`, `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `MP_SANDBOX`, `MP_PAYOUTS_ATIVO`, `NEXT_PUBLIC_APP_URL`, `AUREA_SITE_URL`, `AUREA_ADMIN_EMAILS`, `AUREA_ESTACAO_TOKEN`, `AUREA_RELATORIOS_TOKEN`, `AUREA_STORE_KEY`, `AUREA_SIGNUP_ENABLED`, `CRON_SECRET`, variáveis da Evolution (quatro, nomes em `docs/cowork/04_WHATSAPP_EVOLUTION.md`).
- **CI**: GitHub Actions (lint -> typecheck -> test -> build). Remotes: `origin` em `gabrielsilva-aureacustodia/AureaCustodiaMVP` (repositório **público de propósito**) e `fork` em `gabrielsilva-sintetica/AureaCustodiaMVP`.

## Estrutura do repositório

Raiz `C:\dev\AureaCustodiaMVP` (a raiz do repo é a raiz do projeto Next):
- `src/domain/` regra de negócio pura (types, constants, fees, market, custody, ciclo-custodia, bloqueio-por-debito, ledger, dre, hash, statement, seed, admin/*). Superfície protegida: `constants.ts`, `fees.ts`, `market.ts`, `types.ts`.
- `src/server/` só servidor: `actions/` (e `actions/admin/`), `db/` (+ `migrations/` 001-041), `store/`, `state.ts`, `session*.ts`, `auth/`, `admin/`, `payments/`, `saques/`, `custodia/`, `estacao/`, `relatorios/`, `config/`, `taxas/`, `documentos/`, `mercado/`, `shipping/`.
- `src/app/` rotas: landing `/`, `/entrar`, `/cadastrar`, `(app)` autenticado (`/inicio`, `/mercado`, `/vender`, `/envios`, `/recibos`, `/graficos`, `/conta`, `/compras`), `(admin)` com `/admin/*`, `/painel` (entrada da equipe), `/termos`, `/privacidade`, `/taxas`, `/suporte`, `api/` (state, webhooks, cron, estacao, relatorios).
- `src/components/`, `src/lib/` (payments, shipping, email, mensageria, pdf, export, xlsx), `src/styles/` (CSS global por área, `responsive.css` por último).
- `estacao/` app Electron da bancada (+ `CONTRATO.md` das rotas `/api/estacao/*`).
- `docs/` (muita coisa): `diario/` (rituais, Critical Debugs, comparação de versões, entradas até 015 de 2026-09-11), `cowork/` (roteiros para o Claude Cowork operar painéis), `execucao*/`, `finalizacoes/`, `publish_docs/`, `referencia/`, `prompts/`, `privado/` (ignorada pelo git).
- Raiz também tem `RISCOS_ASSUMIDOS.md` (1.293 linhas, índice RA-01 a RA-58), `vendor/`, `scripts/` (db-migrate, db-check) e vários `.cjs` de manutenção de dados de produção (limpar-*, renumerar-acervo, corrigir-peso-dos-laudos, mover-moedas-para-as-caixas-certas etc.): scripts one-shot que mexem em produção, não são código de aplicação.

## Como funciona

1. Cliente cadastra-se (e-mail/Google), aceita termos versionados e, no cadastro completo, passa a poder enviar moedas.
2. **Envio para custódia**: cliente cria protocolo `RO-ENV-xxxx`, envia pelos Correios (PAC/SEDEX); cron acompanha o rastreio.
3. **Análise física** na bancada (app Electron ou `/admin/bancada` web): vídeo, peso, veredito; fechamento gera o recibo `RO-xxxxxx` com hash SHA-256 encadeado (fórmula única compartilhada com a trilha), aloca a moeda numa caixa do cofre (por tipo e capacidade) e começa a custódia.
4. **Cobrança**: faturas de custódia por lote, emitidas pelo cron diário no aniversário de cada moeda; pagamento por Pix/cartão (Mercado Pago) com webhook idempotente, ou com saldo.
5. **Mercado**: anúncios de venda (lotes de um só tipo), ofertas de compra pré-pagas (criadas pelo pagamento), compra direta; motor preço-tempo por tipo; comissão nos dois lados congelada no `Trade`.
6. **Saque**: cliente pede, valor sai do saldo, equipe aprova e paga (manual hoje; Pix automático desligado), recusa estorna via ledger.
7. **Retirada física** de moeda com expedição pelo painel (`logistica.expedir`).
8. **Backoffice**: `/admin` com permissões por área, ficha do usuário, ajuste de saldo (vira lançamento `ajuste`), CS por WhatsApp, resultados financeiros/DRE, configuração viva (taxas, catálogo, prazos), exportações para Excel/Sheets.
9. Auditoria: tudo grava `audit_log` (`admin.<área>.<verbo>`) e ledger append-only; mudanças de dados em produção são registradas em documentos como `docs/CORRECOES_DE_PRODUCAO_2026-10-05.md`.

## Conexões com outros projetos da Sintetica

- **IOCUS**: ligação **explícita**. O painel administrativo foi desenhado a partir do documento de transferência da IOCUS (`docs/referencia/TRANSFERENCIA_ARQUITETURA_ADMIN.md`, `docs/PLANO_EXECUCAO_ADMIN.md`): camadas Página/Hook/Wrapper/API adaptadas para Server Actions, princípio "a recusa real acontece no servidor". O `PADRAO_OPERACIONAL_DIARIO.md` diz ser copiável para IOCUS "e qualquer projeto futuro".
- **Veluna, Zombee, Máquina de Vendas, Standard Process**: nenhuma menção no repositório. Sem dependência de código ou dado. Possíveis pontos de contato (inferência, não documentado): reaproveitamento do método de trabalho (ritual de sessão, RA, diário) e do padrão de admin/RBAC; quem tocar nesses projetos pode consultar este repo como referência de ledger, Mercado Pago e Supabase.
- Gabriel Silva é a pessoa comum: o repo tem remote `fork` em organização `gabrielsilva-sintetica`, indicando que o trabalho passa pela conta da Sintetica.

## Ativos reutilizáveis

- **Camada Mercado Pago** (`src/lib/payments/`, `src/server/payments/`): Checkout Pro, Pix, webhook com HMAC, idempotência em tabela, conciliação, Preapproval (cartão recorrente), Payouts com assinatura Ed25519.
- **Ledger append-only com hash SHA-256 encadeado + DRE sem alíquota em código** (`src/domain/ledger.ts`, `hash.ts`, `dre.ts`, migration 003).
- **RBAC de painel** (`src/domain/admin/permissoes.ts`, migration 020) com permissões conferidas página a página e auditoria por ação.
- **Mensageria WhatsApp por interface** (`src/lib/mensageria/`) com Evolution.
- **Faturamento por ciclo individual** (`ciclo-custodia.ts`, `cobranca-de-entrada.ts`).
- **Configuração viva** (`src/server/config/`, `aurea.config_historico`): taxas e parâmetros editáveis com histórico e versionamento de documentos legais.
- **Documentos legais versionados com aceite encadeado**.
- **Relatórios por API** para Excel/Google Sheets (`docs/API_RELATORIOS.md`, `docs/INTEGRACAO_GOOGLE_SHEETS.md`).
- **Roteiros Cowork** (`docs/cowork/`) para tarefas de painel externo, e o método de documentação (diário append-only, RISCOS_ASSUMIDOS, Regras de eficiência de sessão v1.1, Critical Debugs).
- Lições de processo: frentes paralelas exigem olhar branches vivas antes de numerar migrations; `git push` e `db:migrate` são um passo só (código primeiro).

## Riscos e pendências

**Pendências principais**
1. Credenciais de produção do Mercado Pago na Vercel (B-7) e verificação de que o recebimento real está ligado; decidir juros do parcelamento (B-8).
2. Saque automático: chave pública ao Mercado Pago, prazo/tarifa, ativar `MP_PAYOUTS_ATIVO`; e quitar o saque parado do Sidnei.
3. `CRON_SECRET` (N-01) e `AUREA_RELATORIOS_TOKEN` (N-02) na Vercel; sem o primeiro, os crons de faturamento/rastreio respondem 401 (confirmar se já estão ativos, pois o faturamento de 2026-10-01 rodou).
4. Seguro do acervo (apólice, alerta de teto, certificado), pentest, backup com restauração testada, ambientes separados produção/homologação.
5. Regime tributário (contador) e política de retenção LGPD (vídeo/foto, etiqueta com endereço no quadro).
6. Atendimento por WhatsApp (P-C2-02) e número em `/suporte`.

**Riscos registrados (RISCOS_ASSUMIDOS)**: RA-02 senhas em texto puro só na contingência do seed (sessão do Supabase já cobre o fluxo real); RA-05 hash do recibo é de custódia mas o QR segue "simulado"; RA-12 senha do banco já vazou em chat e foi commitada em documento (rotacionar); RA-40/48 e-mails da equipe fixos no código como `dev`; RA-42 WhatsApp não oficial pode banir o número; RA-46 taxa mudada no painel vale na hora; RA-57 documentos legais ainda dizem "Áurea"; RA-58 saque automático nasce desligado; RA-04 `src/server/` com cobertura de teste parcial; RA-45/46/48 sem dono desde cancelamento das branches E5/E6.

**Superfície protegida**: mudar números de negócio ou regra de casamento exige decisão dos sócios.

## Onde ler mais

- `C:\dev\AureaCustodiaMVP\CLAUDE.md` (fonte única das regras, a mais atualizada) e `C:\dev\AureaCustodiaMVP\AGENTS.md`
- `C:\dev\AureaCustodiaMVP\README.md` (histórico do port; trechos de preço e persistência desatualizados)
- `C:\dev\AureaCustodiaMVP\RISCOS_ASSUMIDOS.md` (índice nas primeiras ~70 linhas)
- `C:\dev\AureaCustodiaMVP\docs\PENDENCIAS_ABERTAS.md` (último conferido em 2026-09-18)
- `C:\dev\AureaCustodiaMVP\docs\PRE_LANCAMENTO_CLIENTES_REAIS.md` (blocos 1 a 3 de pré-lançamento)
- `C:\dev\AureaCustodiaMVP\docs\CATALOGO_DE_FEATURES.md` (2026-09-01) e `C:\dev\AureaCustodiaMVP\docs\ARQUITETURA_O_QUE_FALTA.md` (2026-09-03)
- `C:\dev\AureaCustodiaMVP\docs\ALTERACOES_2026-10-14_SAQUES_E_PERMISSOES.md`, `SAQUE_PIX_MERCADO_PAGO.md`, `ASSINATURA_MERCADO_PAGO_SAQUE_AUTOMATICO.md`
- `C:\dev\AureaCustodiaMVP\docs\CORRECOES_DE_PRODUCAO_2026-10-05.md`
- `C:\dev\AureaCustodiaMVP\docs\diario\CRITICAL_DEBUGS.md`, `VERSION_COMPARISON_DAILY.md`, `RITUAL_DE_SESSAO.md`
- `C:\dev\AureaCustodiaMVP\docs\cowork\README.md` e `05_DOMINIO_REALOLIMPICO.md`
- `C:\dev\AureaCustodiaMVP\docs\PLANO_EXECUCAO_ADMIN.md`, `C:\dev\AureaCustodiaMVP\src\app\(admin)\README.md`
- `C:\dev\AureaCustodiaMVP\estacao\README.md` e `CONTRATO.md`
- `C:\dev\AureaCustodiaMVP\docs\Regras_eficiencia_de_sessao_v1.1.md`
- `C:\dev\AureaCustodiaMVP\docs\privado\` (ignorada pelo git; contém material sensível, não abrir para copiar valores)

## Nota de confiabilidade

Vários documentos têm datas diferentes e se contradizem: `AGENTS.md` ainda cita custódia de R$ 3,00 mensal/R$ 24,00 anual, o README cita faixas anuais R$ 5/15/25/30/60 e senhas em texto puro, e `PRE_LANCAMENTO_CLIENTES_REAIS.md` diz "não há cliente real". O `CLAUDE.md` (atualizado até 2026-10-14) e `docs/ALTERACOES_*` e `CORRECOES_*` de outubro refletem o estado real. Em dúvida, vale o CLAUDE.md.

## Atualização de 2026-11-09 (leitura do repositório na main 2b48b04)

A ficha acima é de 2026-10-20. Desde então: polimento estético publicado (25/10) e polimento 2 + tutorial do admin + check-up (30/10, PRs #13 a #17); NFS-e Nacional e controle contábil (22–23/10, migrations 044–046); Correios CWS e balcão (22–30/10); Atendimento ao cliente (31/10, migration 048, `/atendimento` e `/admin/casos`); custódia numa regra só (03/11, `custodia-da-moeda.ts`, sem plano por mês nem cobrança no dia 1º); origem do depósito (migration 049); PWA instalável (05/11). Migrations vão até a 049, riscos até RA-60, última contagem de testes 159 arquivos / 1.496 testes (31/10).

**Ponto de entrada para o Vega e para chats novos:** `C:\dev\AureaCustodiaMVP\docs\INDICE_VEGA.md` (mapa completo, regras vigentes, pendências), `docs/diario/LEIA_PRIMEIRO_AGENTE.md` (ritual) e `docs/diario/execucoes/ESTADO-GERAL-2026-11-09--MD_EXECUCAO.md` (RETOMADA). Memória: `docs/memorias/2026-11-09--claude-code--organizacao-e-estado-do-projeto.md` na própria Áurea.
