# Máquina viva da galáxia (VPS) — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto/branch:** painel-a2a / `claude/gvi-maquina-viva-0feb59` (na main)

## 1. Estado em uma tela
- `services/maquina-viva/` está instalado na VPS como `maquina-viva.timer` (systemd de usuário `sintetica`, a cada 20 min; um ciclo por vez, `Type=oneshot`). Ele roda direto de `/srv/sintetica/sintetica`, que o `atualizar-repos.timer` mantém em dia.
- Ciclo: lê projetos (`list_projects`) e seções (`list_project_sections`, depois de rodar `scripts/galaxia/varrer_secoes.py` quando ele existe), compara com o catálogo estático, com o `galaxia-lod/indice.json` e com `painel.galaxia_pecas`, escreve o brief (código e Distilla pela fila, tipo `plano`), chama `scripts/pecas/fabrica.py` (`novo` + `tudo --ate alfa`), corta e publica com `scripts/pecas/piramide.py` e grava o registro. São 2 corpos por ciclo.
- O plano real de 31/10 tem 19 seções e 19 corpos `secoes/<projeto>--<secao>` a criar (K2CON Sistema de Parcerias, IOCUS Admin, App e Site…).
- O teste sem modelo (L7) passou: ampliação a 4096 pelo Real-ESRGAN, 72 ladrilhos z0..3 publicados, manifesto e índice conferidos com 200, e tudo apagado no fim (73 arquivos, a linha e a fila).
- Conceito novo (frente 2): seção = estrutura viva no chão do planeta, arte do recorte da textura do cliente. A máquina marca a seção com a família `terreno`; sem essa família na fábrica, as 19 seções ficam em `semFamilia` e nada é gerado. `terreno` já está ligado na VPS; as 19 seções existentes estão na fila da própria fábrica (a máquina as pula), então o ciclo só gera o que for novo.
- Spider: checagem `maquina-viva.mjs` (lê `~/.sintetica/maquina-viva/estado.json`), o timer em `servicos-da-vps.mjs`, a tarefa `pecas-da-galaxia` em `capacidade.mjs` e a entrada no playbook. Instalado em `/opt/spider`.

- Rodada 2: arquivamento automático de finalizados (`frota_arquivar_finalizados`, 52 → 33 agentes), leitura de repositório pelo Cursor (CLI) no brief, gate de capacidade pela decisão do Spider e documento completo em `docs/integracoes/maquina-viva.md` (com a revisão do painel).

- Rodada 3 (1/11): **teste real com IA concluído** (seção e planeta de teste pelo timer: Cursor (CLI), Distilla, Oficina GPT, Colab, corte, bucket, galaxia, e depois limpeza). `MAQUINA_COLAB=on` e `terreno` ligados na VPS; ampliação no Colab verificada de ponta a ponta (131 s a 889 s, contra ~6 min na CPU).

## 2. Decisões e o porquê
- A máquina encadeia as frentes 1, 2 e 4 por subprocesso e RPC em vez de reimplementar: cada frente continua dona do seu código.
- Dois manifestos. O da pirâmide (`galaxia-lod/<corpo>/manifesto.json` e `indice.json`) é o que a galáxia lê, sem deploy. O `painel.galaxia_pecas` é o registro da máquina: dado real, brief, pedidos, estado e versão. É ele que decide "refazer quando mudou bastante" (Jaccard abaixo de 0,55, em variável).
- Corpo que já está no índice sem ter passado pela máquina não é refeito.
- A fila da fábrica que a máquina usa fica em `~/.sintetica/maquina-viva/pecas-maquina.json`, fora do checkout do Git que o `atualizar-repos` puxa.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- `ingest_event` recusa evento de agente que não existe (`agente_desconhecido`): `upsert_hosted_agent` vem antes do primeiro evento (agora é automático em `frota.mjs`).
- O schema `painel` não é exposto pelo REST direto (403): só RPC, ou `psql "$PAINEL_DATABASE_URL"` na VPS.
- A migration foi aplicada por `psql -v ON_ERROR_STOP=1 -f` mais a linha em `supabase_migrations.schema_migrations`.
- O Real-ESRGAN na CPU com 4 ampliações ao mesmo tempo deixa a carga em 27 nos 8 núcleos; uma ampliação de 1024 para 4096 levou cerca de 6 min sob carga. Sugeri à fábrica um `flock` no `up.py`.
- `sync_with_base_branch` não funciona neste repositório (o origin tem credencial na URL): mesclar e dar push à mão (`git fetch; git merge origin/main; git push origin HEAD:main`, repetir se a main andou).
- O Python no Windows grava CRLF com `write_text`; o Git normaliza, mas é melhor passar `newline='\n'`.
- Variáveis (nomes): `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` (painel-prod.env); `MAQUINA_*` em `~/.sintetica/maquina-viva.env` (lista no README do serviço).

- Colab: construído (`src/colab.mjs`, Drive + `talk_to_agent` ao `colab-vm`); `fabrica.py tudo` pula a ampliação se `ampliada.png` já existe. Armadilhas: `pkill -f` com o padrão na própria linha de comando mata a sessão SSH; `cut` no fim de um pipe de monitor segura a saída; o pane do app tem 1024 de largura (1440 só emulado).
- A VPS vive no limite (carga 4,49 por núcleo medida): o gate adia; o pool de sessões do Supabase (15) é o gargalo a olhar.

- **Cursor só pela CLI (02/11):** a leitura do repositório vai por `cursor-leitura` na fila da VPS, nunca por `POST /v1/agents`; o clone de cliente é lido por caminho absoluto (testado, 17,8 s, cursor-2). A versão antiga (Cloud Agent pela API) foi trocada.

## 4. Como continuar (próximos passos exatos)
1. Ver o estado: `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43 'node /srv/sintetica/sintetica/services/maquina-viva/bin/maquina-viva.mjs status'` e `journalctl --user -u maquina-viva -n 50`.
2. Com a família `terreno` na fábrica e `MAQUINA_FAMILIAS=estacao,planeta,terreno`, o timer produz sozinho. Para forçar um corpo: `systemd-run --user --unit mv-um node .../bin/maquina-viva.mjs ciclo --so secoes/k2con--sistema-de-parcerias`.
3. A galáxia mostra o corpo `secoes/...` pelo `CorpoEmNiveis` (frente motor-lod) nas estações de seção (frentes projetos-dos-planetas e agentes-em-acao). Conferir em 1440 e 375.
4. Planeta novo de cliente (`pecas/planeta-<slug>`) só sai quando a fábrica tiver a família `planeta`: acrescentar `planeta` em `MAQUINA_FAMILIAS`.

## 5. Pendências e riscos
- Teste com IA em projeto real e conferência em 1440 e 375 não feitos: dependem da família `terreno` da fábrica (frente 4).
- O pool de sessões do Supabase (15) enche às vezes e o `psql` direto falha com EMAXCONNSESSION: usar a RPC pela REST.

## 6. Ligações
MD de execução `docs/diario/execucoes/GVI-maquina-viva--MD_EXECUCAO.md`; plano mestre `GVI-galaxia-viva--MD_EXECUCAO.md`; contrato `docs/integracoes/niveis-de-detalhe.md`; `[[fila-vps-e-executor]]`, `[[oficina-gpt-na-vps]]`; Spider `agentes/spider/TREINAMENTO.md` §7.6.
