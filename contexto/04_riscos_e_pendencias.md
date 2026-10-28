# Riscos e pendências consolidados

> Compilado dos relatórios de leitura de 2026-10-20. Itens marcados **[não verificado]** vêm do relatório de um subagente e precisam de conferência antes de agir.

## 0. Decisões do Gabriel sobre risco (2026-10-27)
- **Tokens expostos:** serão trocados "eventualmente"; **risco aceito por ora** (projetos em andamento).
- **Repositórios públicos:** aceitável por enquanto, **exceto o da Áurea Custódia, que será fechado nesta semana** porque começam anúncios e cadastro de usuários externos.
- **Ponto que continua valendo mesmo assim (dito uma vez):** tornar o repositório da Áurea privado não remove o que já foi copiado ou forkado, e o histórico tem o registro RA-12 (senha de banco que vazou em chat e foi commitada em documento). Antes de abrir cadastro a usuários externos, **rotacionar essa senha** é a ação de menor custo.

## 1. Segurança e dados (tratar primeiro)
1. **Segredos expostos [não verificado se já foram trocados]:** token do GitHub na máquina de nuvem dos agentes Grok (`CONCLUSIVO_L16G` §6); token do Periskope visível em log/exports do Sim; senha de banco da Áurea que vazou em chat e foi commitada em documento (RA-12, rotação pendente); credenciais de produção do Oracle da Via Permuta em um chat do Grok.
2. **Repositórios públicos com conteúdo sensível:** `AureaCustodiaMVP` (público, com histórico de RA-12) e `maquina_de_vendas` (público). Revisar histórico antes de qualquer abertura.
3. **Dados pessoais no Finder:** o repositório versiona contatos pessoais de sócios (GitHub privado? **não verificado**). A posição do diretor sobre LGPD está registrada como opinião dele, não parecer jurídico.
4. **Zombee-Plataforma:** não foi achada validação de `CRM_INGESTION_TOKEN` nas rotas de ingestão **[não verificado]**; painel `/configuracoes` sem login.
5. **Veluna-Plataforma `/admin`** sem autenticação documentada.
6. **Áurea:** scripts `.cjs` de manutenção na raiz mexem direto em dados de produção; falha corrigida em 2026-10-14 (funções de saque da equipe estavam em arquivo de conta de cliente).
7. **Múltiplas contas `gh`:** `iocusapp` já foi a ativa e quebrou push; trocar de conta é decisão do Gabriel.

## 2. Operação de produção
- **Áurea (dinheiro real):** credenciais de produção do Mercado Pago na Vercel (B-7), decisão de juros do parcelamento (B-8), saque automático por Pix desligado (`MP_PAYOUTS_ATIVO`), saque de R$ 196,00 parado em 14/10 sem confirmação de pagamento, `CRON_SECRET` e `AUREA_RELATORIOS_TOKEN` na Vercel (sem o primeiro, crons dão 401), seguro do acervo, backup testado, pentest, ambientes de produção e homologação separados, regime tributário (contador), política LGPD, WhatsApp do atendimento. Documentos internos se contradizem (custódia R$ 2,00/mês no `CLAUDE.md` vs R$ 3,00/mês e anual em README/AGENTS; `PRE_LANCAMENTO` diz "sem cliente real").
- **IOCUS (produção):** conferir Pagar.me real (job não leu nenhuma taxa de 7 cobranças), `PARTIES_ONLINE_SALES_ENABLED` e revisão jurídica do cancelamento de festas, textos legais (CD-10), NFC em modo teste (aceita qualquer cartão), wallet e saída de crianças sem homologação, rota antiga e mock de festa ainda existem; não confirmado se B42–B44 estão em produção. Remote `fork` local aponta para placeholder; README e checklist do MVP1 desatualizados.

## 3. Projetos parados esperando o Gabriel
- **Zombee/DOIZ:** importar o DOIZ-SDR no Sim, colar token Periskope nos 3 blocos de envio, devolver CSV do primeiro teste; faltam desligar bot quando humano assume, aviso ao atendente, telemetria, áudio, filtro por região; pedir à DOIZ os pinos de mapa de dezenas de casas.
- **Zombee-Plataforma:** credenciais Periskope/UAZAPI, colar webhook no provedor, persistência (tudo em memória), login; regras R-005/R-006/R-008 não aparecem no código.
- **Veluna-Plataforma:** publicar o fluxo real no Sim Studio (hoje aponta para mock).
- **Máquina de Vendas:** decidir se converge com a Zombee-Plataforma; 9 trocas mock→real.
- **Prompt-Lens:** Test-Run_3 depende do diretor gerar nos geradores; Fase 2 do fluxo Sim Studio aguarda OK e chave de API do Sim; árvore de 12,3 MB (~3,7M tokens) não cabe em contexto; checklist com dois §8 contraditórios e ~20 folhas com prompt-padrão antigo; conector Higgsfield pendente de autorização; plano 5.0 só em 2 linhas.
- **Finder:** fechar etapas 9–10; contato de sócio (47 de 1.500 com celular/telefone/e-mail); confirmar vínculos das 1.202 empresas da expansão societária; achar site de ~2.800 empresas (Bing cai em anti-robô); consolidar 2ª rodada do Gemini; contrato de importação para Máquina de Vendas/Zombee; `gosom/google-maps-scraper` falhou; `00_job.md` diz 27 prédios e `predios.csv` tem 26.
- **Veluna (agente):** parado em ~90% desde 27/09; README cita `CONCLUSOES_DO_TREINO.md` e `platform/` que não existem; `MAPA_useful_Veluna` cobre 45 dos 178 logs.

## 4. Higiene do ambiente de desenvolvimento
- `C:\dev\VELUNA` está em branch antiga (398 commits atrás) com edições da L10/L12 sem commit e material só em disco (`multi_agent_continuity/` — o compêndio de contexto da conta —, `N17a11`, `X1a08`, `.agents/`). **Sem backup em Git.**
- Branches `double-agent/*` e `grok/*` ainda existem; `grok/l16g` tem 3 commits que a `main` não tem por hash (fechamento diz que foram absorvidos — não confirmado).
- Pastas vazias/descartáveis (ver `01_mapa_e_status.md`); `Standard Process`, `aprendizado_frontend`, `lote_rfb_2026-09` **sem Git**. `lote_rfb_2026-09` ocupa ~13 GB.
- Três versões de "constituição" de processo (Standard Ritual 1, v2, regras de eficiência da Áurea).

## 5. Lacunas de conhecimento sobre a própria empresa
- O PDF institucional da Sintetica tem **0 byte** (`SINTETICA_SOLUTIONS.pdf` no site; `Apresentação Institucional.pdf` no Desktop citado pelo repositório): serviços, preços, sócios e proposta comercial **não estão em lugar nenhum**.
- Os chats de IA originais **não foram versionados** (regra do monorepo). O que existe são 71 memórias da conta Claude e lições destiladas do Grok. Se a absorção que o Gabriel mencionou veio de outros chats, esse material ainda não chegou aqui.
