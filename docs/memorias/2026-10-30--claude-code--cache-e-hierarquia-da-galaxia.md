# Memória: cache do Vega e galáxia por hierarquia (2026-10-30, noite)

Chat do controle do painel (`feat/frota-galaxia`).

## 1. Cache do Vega (urgente, "É urgente a solução do cache das APIs")
- **Causa:** o deploy remontava a BASE dos MDs atuais; 38 deploys em 3 dias. Toda conversa nova depois de um deploy, ou de mais de 1 h parada, regravava ~190 mil tokens (US$ 1,50); isso foi 65% do gasto do dia. Além disso:
  - o renovador perdia o estado a cada reinício;
  - documentos anexados com citações invalidavam o cache do system.
- **Correção:**
  - BASE versionada e congelada em `services/agente/base`; o deploy usa `--manter-congelada`; só `npm run cache:atualizar` + commit muda a BASE;
  - renovador com estado em `/work/cache-do-vega.json`, retomada depois do deploy, `max_tokens: 0` e janela de 6 h;
  - anexos sem citações.
- **Testado:** o esforço não entra na chave do prefixo (medium, high, low e sem esforço leram o mesmo cache).
- **Medido no ar (Fly v40):** 1ª conversa nova US$ 1,61 (gravação única da BASE nova); 2ª, 8 s depois, leu 201 mil do cache por **US$ 0,04**.
- **Incidente:** a v39 (outra sessão) saiu de uma árvore sem o Manual de Bordo e derrubou `/manual-de-bordo`; a v40, da `main` com tudo junto, voltou. Avisei as sessões: deploy só da `main` atualizada.

## 2. Galáxia por hierarquia (pedido do Gabriel)
- **Diretores:** estações de batalha e de tarefa (como antes).
- **Gerentes:** Cruzador (peça nova) com a logo gravada na placa do flanco.
- **Workers:** drones (como antes).
- **Indústrias** (nome novo da camada `fabrica`): Estaleiro (código: Cursor Cloud, Codespaces, VMs) e Fundição (GPU: Colab, Kaggle, Lightning, Modal).
- **Especialistas** (Distilla, Veluna, Zombee, Prompt-Lens), fora da hierarquia:
  - ficam no cinturão do canto de cima à esquerda, oposto à sede, com feixe direto ao sol;
  - os candidatos aparecem tracejados, "em homologação";
  - Veluna e Distilla saíram das estações da sede.
- **Peças:** GPT + upscaling no Gemini Pro.
  - O Gemini só gera com a ferramenta "Create image" ligada (sem ela, dá erro).
  - O anexo vai pelo Drive (busca pelo nome no seletor).
  - O download cai sozinho em `Downloads`.
- **Logos dos candidatos** por provedor, em `LogoDoAgente`. A da Lightning AI é um glifo provisório.
- **Arsenal:** a seção de cada camada aparece direto em Workers e VMs.

## 3. Ouvinte da fila do Grok
O Grok Machine confirmou o ouvinte ligado (pid 754800, 12 entregas, mediana 97 s). Não há despertar local. O caminho é um **gatilho por webhook** em cada rotina "Ciclo A2A <slug>", e o ouvinte faz POST na URL. Isso depende do Gabriel: aceitar a mudança na rotina e copiar a URL e a chave do webhook (configuração permanente: perguntar antes).

## 4. Como continuar
- Conferir no ar, com o Gabriel logado: galáxia (cruzadores, estaleiro, fundição, cinturão dos especialistas), Agentes "Por camada", VMs e Workers com o arsenal, rádio com as cores e o chat sem subir a tela.
- Upscaling no Gemini Pro das peças antigas (sol, estações, satélite, worker, nave, carga, planetas, sede, serviços) e loops do Grok das peças novas.
- Webhooks das rotinas do Grok (com o OK do Gabriel).

## 5. Atualização dos 4 Diretores e webhooks (30/10, 21:05 UTC)
- **Diretores:** os 4 fecharam o checklist (comandos 106 a 109): main atual, CLI 1.10.0, método e prompt relidos, Manual de Bordo conferido, rotina com cron + webhook, registro atualizado, fila vazia. Os prompts 01 a 05 no repositório já pedem a CLI 1.10.0 e o webhook (`2c47e15`).
- **Webhooks no cofre (testados):** Grok Machine (11 s), Task Giver (10 s), VEGA Retro (11 s).
- **Faltam no cofre:** `webhook-ciclo-grok-vega-chat`, `-grok-bot-1`, `-painel-a2a-testes-frota`, `-aurea-custodia-balcao-correios`, `-aurea-custodia-polimento-front`. A rotina de cada um já tem o gatilho; a URL e a chave só aparecem no painel da rotina e não estão na máquina do Grok. O Gabriel cola no chat do controle e o controle descobre o dono disparando o webhook (`last_seen_at` do bot muda em ~10 s).
- **Ouvinte:** mediana de 24 h caiu para 49 s. A rede do box oscilou (falhas de TLS e fetch), resolvida com nova tentativa.
