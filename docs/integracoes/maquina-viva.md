# Máquina viva da galáxia: como foi criada, como funciona e como melhorar

> Galáxia viva, frente 5 (31/10/2026). Serviço: `services/maquina-viva/` (README com ciclo, comandos e variáveis). MD de execução: `docs/diario/execucoes/GVI-maquina-viva--MD_EXECUCAO.md`. Memória: `docs/memorias/2026-10-31--claude-code--maquina-viva-galaxia.md`. Contratos que ela encadeia: `niveis-de-detalhe.md` (pirâmide), `secoes-dos-projetos.md` (seções), `fabrica` em `scripts/pecas/fabrica.py` (frente 4).

## 1. O pedido (Gabriel, 31/10, palavras dele resumidas)
"Montar uma máquina viva dentro da VPS que cria os elementos novos à medida que novos projetos aparecem." Cada coisa nova (planeta, seção/estação, peças por nível de detalhe) é percebida por código, desenhada pela frota e publicada sem deploy; "não deixa de avisar pro nosso Supabase tudo que tá fazendo". Depois, em 31/10 à noite: revisar, limpar o que terminou (só nos logs), evitar acúmulo de chats e eventos de teste, usar o Cloud Cursor e o Origin para repositório e colocar as VMs do Colab no fluxo.

## 2. Como foi criada (ordem real, com os porquês)
1. **Levantamento da VPS** (`sintetica@187.41.108.43`): `painel-api`, `executor-vps` (fila `painel.vps_pedidos`), `executor-gpt` (Oficina GPT), Spider em `/opt/spider`, timers, Real-ESRGAN em `~/upscale`, Node 24, Python 3 com Pillow e numpy, 8 núcleos, 31 GB. Nada novo precisou ser instalado.
2. **Contratos antes do código.** A motor-lod publicou o contrato da pirâmide (bucket `galaxia-lod`, ladrilho 512, manifesto por corpo, `indice.json`); a frente 2, a tabela `painel.project_sections`; a frente 4, o `fabrica.py`. A máquina **encadeia** as três por subprocesso e RPC, sem reimplementar nenhuma: cada frente continua dona do seu código.
3. **Registro próprio** (`painel.galaxia_pecas`, migration `20261031200000`): estado, versão, dado real, brief, pedidos e níveis de cada corpo. A galáxia não lê esta tabela: lê o bucket. A tabela é a memória da máquina para saber o que já fez e quando refazer.
4. **O ciclo** (`src/ciclo.mjs`, timer de 20 min): percebe → compara → brief → fábrica → pirâmide → registro. Cada passo é um módulo pequeno e testável (`fontes`, `plano`, `brief`, `linha`, `frota`, `supabase`).
5. **Teste sem modelo (L7)** antes de qualquer IA: `maquina-viva teste-sem-modelo` passa uma seção de teste pela linha inteira com uma vista pronta no lugar do gerador, confere os 200 do bucket e apaga tudo que criou. Passou duas vezes na VPS (72 ladrilhos, z0..3).
6. **Frota e Spider**: a máquina é o agente `maquina-viva` (Indústria, `cloud_vm`, no Grok Machine); o Spider a audita (`checagens/maquina-viva.mjs`), vigia o timer e conhece a tarefa `pecas-da-galaxia` na capacidade.
7. **Mudanças de rumo durante a obra** (todas absorvidas): a seção deixou de ser estação orbital e virou **estrutura viva no chão do planeta** (família `terreno` da fábrica, recorte da textura do cliente em img2img, alfa de borda); a fábrica passou a gerar as 19 seções existentes por conta própria, então a máquina **pula** o que está na fila dela e cuida só do que for novo.

## 3. Como funciona hoje
| Etapa | O que faz | Onde |
|---|---|---|
| Perceber | projetos (`list_projects`), seções (`varrer_secoes.py --buscar` no começo do ciclo + `list_project_sections`), catálogo estático, índice do bucket, registro da máquina | `fontes.mjs` |
| Comparar | cliente sem planeta → `pecas/planeta-<slug>`; projeto da Sintetica sem estação → `pecas/estacao-<slug>`; cada seção → `secoes/<projeto>--<seção>`. Já no índice sem passar pela máquina, ou na fila da fábrica: não refaz. Dado real mudou bastante (Jaccard < 0,55): refaz. Seção mais ativa primeiro (agente trabalhando, commits do mês) | `plano.mjs`, `ciclo.mjs` |
| Folga | mesma decisão do Spider (carga de 5 min por núcleo ≥ 1,5 ou memória ≥ 85 %): VPS com folga gera aqui; sem folga adia o ciclo (e registra o Colab livre, se houver) | `capacidade.mjs` |
| Ler o repositório | **Cursor pela CLI, via fila da VPS** (regras do Gabriel: repositório pelo Cursor, 31/10; Cursor só pela CLI, 01/11): pedido `cursor-leitura` em `painel.vps_pedidos` (motor `cursor` do `executor-vps`: `agent --mode ask`, cursor-2, depois cursor-1, depois Claude Code); a CLI lê o clone da VPS pelo caminho absoluto e devolve o que a seção faz de verdade, que entra no brief. Falhou ou sem clone, o brief segue com o dado do banco | `cursor.mjs` |
| Brief | **do dado real, nunca de um modelo por tipo** (método da fábrica, Gabriel 31/10): leitura do repositório pelo Cursor (CLI), resumo e porquê da seção, números do `contexto/projetos/<projeto>.md`; escala pelo tamanho (obra se planejada, região a maior do projeto, cidade com 150 arquivos ou mais, complexo); todo sujeito termina com o farol da Sintetica (pilar de luz violeta triangular, sem letras). Com `MAQUINA_BRIEF=fila`, a Distilla reescreve com o mesmo dado; a metáfora por tipo só entra sem dado nenhum. Os outros 7 blocos são da família na fábrica | `brief.mjs`, `plano.mjs` |
| Gerar | `fabrica.py novo` + `tudo --ate alfa` (vista na Oficina GPT, Real-ESRGAN 4096, detalhe por recorte, mescla, alfa) | `linha.mjs` |
| Publicar | `piramide.py cortar` + `publicar` (ladrilhos → manifesto → índice) | `linha.mjs` |
| Registrar e avisar | `galaxia_peca_gravar`; execução na frota por ciclo com corpo e por peça (projeto e `section_id`); pedidos de brief na fila | `ciclo.mjs`, `frota.mjs` |
| Arquivar | ao fim de cada ciclo, `painel.frota_arquivar_finalizados`: aposenta chats e bots finalizados há mais de 12 h; nada é apagado | `ciclo.mjs` |

## 4. Revisão do painel e da máquina (31/10, noite): o que achei
Medido na VPS e no banco, não de memória.

| # | Achado | Estado |
|---|---|---|
| 1 | **VPS sem folga: carga de 4,49 por núcleo** (4 ampliações do Real-ESRGAN ao mesmo tempo, a máquina viva e o lote da fábrica). O Spider já avisava (`capacidade_delegar`) | Corrigido nos dois lados: a fábrica passou o ESRGAN para `flock` (uma ampliação por vez) e a máquina só gera com folga (mesma decisão do Spider) |
| 2 | **Pool do Supabase em sessão cheio** (15; Supavisor 14, PostgREST 11, Storage 9): `psql` direto falhou com `EMAXCONNSESSION` e o Spider levou `statement timeout` em `spider_achar` | Aberto. Mitigação aplicada: a máquina só usa REST/RPC (pooler do PostgREST), nunca `psql` longo. Quem usa `psql` deve abrir sessão curta e fechar. Conferir o tamanho do pool ou migrar o Spider para RPC é decisão de infraestrutura (não mexi) |
| 3 | **Execução vazia a cada 20 min** na frota ("0 publicado"), criada pela própria máquina: acúmulo de evento sem trabalho | Corrigido: sem corpo a gerar, ou adiado por falta de folga, a máquina só grava o estado local; só emite evento quando há trabalho |
| 4 | **19 chats e bots finalizados** ainda na frota (chats de 30/10 já fechados, bots de tarefa e workers encerrados, a VM `grok-bot-vm-…` que sozinha gerava 42 repetições de `ritual_sem_md_de_execucao`) | Corrigido: arquivados (52 → 33 agentes ativos). Reversível: `frota_arquivar_finalizados({desfazer: [slug]})` |
| 5 | **Fila da VPS com 160 pedidos `gpt` esperando e 104 em erro** | 91 dos 104 foram cancelados de propósito pela fábrica quando o brief das seções mudou (o estado deles é `erro`, o texto diz cancelado); 10 foram o Chrome da Oficina fora do ar (`ECONNREFUSED 9223`) e 2, o ChatGPT deslogado. Os 160 são os recortes de detalhe da fábrica, trabalho real |
| 6 | **Duplicidade possível**: máquina e fábrica gerando as mesmas 19 seções | Corrigido: a máquina lê a fila da fábrica (`assets-src/galaxia/pecas-gvi.json`, campo `corpo`) e pula |
| 7 | **Prompt do papel por camada com numeração quebrada** (`papeis.ts`) apontado pelo auditor do Spider | Já corrigido na main; o caso some quando a VPS rodar a árvore nova (o `atualizar-repos` faz) |
| 8 | **Rotinas do CRM**: `crm-follow-up` atrasada (devia ter rodado 31/10 11:30) e `clientes-diario` destravada pela varredura | Fora do meu escopo; está nos casos do Spider |
| 9 | Checkout principal do Gabriel 366 commits atrás da `origin/main` | É a pasta local dele; só avisar |
| 10 | Quatro diretores `busy` sem log há ~1 h (Task Giver, Vega Chat, Vega Retro, Testes da frota) | Casos do Spider; podem ser status velho de bot de navegador |
| 11 | Cache frio recorrente (US$ 8,26 em 8 conversas) | Histórico dos testes de cache do Vega de 30/10; não é da máquina |

Painel publicado: último deploy `READY` em produção, `painel-api` no Fly e na VPS com `/healthz` 200.

## 5. Repositório pelo Cursor, só pela CLI (regras do Gabriel, 31/10 e 01/11)
A máquina cumpre a regra onde ela lê repositório: **a leitura do que a seção faz sai do Cursor**, não de arquivo puxado para dentro do contexto de um modelo. Na primeira versão (31/10) ela criava um Cloud Agent por `POST /v1/agents` (`cursor.mjs`, copiado do `cursor.ts` do Vega); em 02/11 isso foi **trocado**, porque o Gabriel decidiu em 01/11 que o Cursor vai só pela CLI `agent` (a API cobra saldo pré-pago zerado) e nunca por Cloud Agent. Agora `src/cursor.mjs` grava um pedido `cursor-leitura` na fila (`agente: edwin`, `repo: sintetica`, `ref.tipo = cursor-leitura`), o motor `cursor` do executor roda `agent --mode ask` e a resposta volta na `saida` do pedido. Os clones dos repositórios de cliente estão na VPS (`~/.sintetica/maquina-viva/repos`, mantidos pela varredura das seções) e o pedido leva o **caminho absoluto**; testado em 02/11 com a K2CON: `apps/parceiros` lido em **17,8 s pela cursor-2**, sem API, devolvendo telas, tamanho (~120 arquivos) e maturidade (v0.2). Uma leitura por corpo novo; o texto fica em `galaxia_pecas.descritor.leitura` (com `leituraPor: cursor-cli:<conta>:<id do pedido>`). O que ainda é código, não leitura: a varredura das pastas (`varrer_secoes.py`) conta arquivos e commits.

## 6. Colab no fluxo (construído em 31/10 à noite, com o Estúdio Wan)
**Como funciona:** com `MAQUINA_COLAB=on` (ligado na VPS), depois que a Oficina GPT entrega a vista, a máquina (`src/colab.mjs`) sobe `pecas-ampliacao/entrada/<id>.png` ao Drive do painel (`scripts/pecas/drive_subir.py`), pede ao `colab-vm` por `talk_to_agent` (`intent machine_job`, com o texto da receita) e espera `pecas-ampliacao/saida/<id>.png` (`drive_baixar.py`, a cada 30 s, até 20 min). Chegou, ela grava `ampliada.png` na pasta da peça e a fábrica **pula** a etapa de ampliar (o `tudo` pula etapa cujo arquivo existe). Não chegou no prazo, a fábrica amplia na CPU como sempre; falha do Drive ou do pedido cai igual. A receita do lado do Colab é `agentes/colab/receitas/ESRGAN.md` (Estúdio Wan): Real-ESRGAN x4plus na T4, **11,8 s e 13,3 s por peça de 1080 para 4096**, contra ~6 min na CPU da VPS; o script de rodada roda no computador do operador (Git Bash + WSL com o CLI colab), porque a VM não tem credencial do Drive.

**Verificado:** envio e descida pelo Drive **da VPS** (credenciais, `drive_subir.py` e `drive_baixar.py`, arquivo de teste na pasta `pecas-ampliacao/teste-vps`), a lógica inteira com fakes (volta no segundo olhar, falha do Drive, do pedido e prazo estourado) e o ESRGAN da T4 (pelo Estúdio Wan). **Não verificado:** o operador rodar o script a partir do pedido da máquina (depende do Grok ligado no computador do Gabriel); se ele não rodar, a queda para a CPU acontece depois de 20 min.

**Falta (loops em Wan 2.2):** a receita existe (`agentes/colab/receitas/WAN.md`, fp16 na T4, 223 s por peça de 2 s a 480 px), mas o contrato da pirâmide só aceita ladrilhos WebP; vídeo por corpo precisa de contrato.

## 7. O que pode melhorar (em ordem de ganho)
1. Pool do Supabase e `statement timeout` do Spider (achado 2): é o risco que mais pode derrubar o resto.
2. Loops em Wan por corpo (contrato da pirâmide aceitar vídeo).
3. Corpo do tipo `planeta` e `estacao` já nascem pela máquina, mas todos os projetos de hoje têm peça no catálogo; o primeiro teste real com IA e a conferência em 1440 e 375 saem na primeira seção ou projeto novo.
4. Estado `cancelado` separado de `erro` em `painel.vps_pedidos`: hoje 91 cancelamentos de propósito estão com estado `erro` no banco (a tela `/vps` não foi aberta para conferir como aparecem).
5. Mais de uma peça por ciclo (hoje 2): só vale depois do item 2.

## 8. Como operar
```bash
# na VPS (usuário sintetica)
node /srv/sintetica/sintetica/services/maquina-viva/bin/maquina-viva.mjs plano     # o que falta
node /srv/sintetica/sintetica/services/maquina-viva/bin/maquina-viva.mjs ciclo --so secoes/<projeto>--<seção>
node /srv/sintetica/sintetica/services/maquina-viva/bin/maquina-viva.mjs limpar --seco   # o que seria arquivado
node /srv/sintetica/sintetica/services/maquina-viva/bin/maquina-viva.mjs teste-sem-modelo
journalctl --user -u maquina-viva -n 80
```
Desligar partes sem tirar a máquina do ar: `MAQUINA_LEITURA_CURSOR=off`, `MAQUINA_ARQUIVAR=off`, `MAQUINA_FAMILIAS` (quais famílias a fábrica pode gerar), `MAQUINA_BRIEF=codigo`.

## 9. Âncoras da cidade: doca e portão (1/11/2026, com a frente 3, agentes em ação)
Pedido do Gabriel: o Grok Bot estacionado na cidade da seção dele, com workers indo para a cidade e aranhas entrando, em proporção; e a máquina viva gerando as cidades já preparadas para isso.
- **A convenção** (`apps/painel/features/agentes/frota/acoes.ts`, `ANCORAS_DA_CIDADE`): em frações do diâmetro da cidade, a partir do centro, **pouso** a 45° (baixo à direita) e 30% de distância, clareira de 17% de largura; **portão** a 180° (esquerda) e 40%.
- **Na geração:** a família `terreno` da fábrica (`scripts/pecas/fabrica.py`, bloco `composicao` e `evitar`) pede à imagem a clareira de pouso vazia e o arco do portão aceso nesses lugares, sem prédio, guindaste nem nave sobre a clareira. Toda cidade nova da máquina passa por essa família, então já nasce assim. O brief que a Distilla reescreve (`brief.mjs`, `promptDoBrief`) avisa que esses dois lugares são livres.
- **No manifesto:** `origem.ancoras = "pouso:45:0.30:0.085;portao:180:0.40"` (só nas peças da família `terreno`).
- **No front:** a doca e o portão são desenhados em vetor nessas posições (`DocaDaCidade`), então a convenção vale mesmo para a arte antiga.
- **Refazer uma cidade já publicada:** `python3 scripts/pecas/refazer_cidade.py <id> --rodar` (na VPS, em `~/fabrica-repo`, com `nohup`): guarda a pasta de trabalho, zera a entrada na fila e gera de novo; a versão anterior fica publicada até a nova chegar. A máquina pula as peças que estão na fila da fábrica (as 19 de 31/10), então estas se refazem pela fábrica, não pelo ciclo.
- **Primeira refeita:** `secoes/k2con--landing-pages` (a obra de Landing Pages da K2CON, onde mora o bot "Testes de LP e fluxo"). A vista nova saiu com a clareira e o arco nas posições combinadas (conferido sobrepondo as âncoras na imagem); a anterior, feita antes da convenção, era um terreno sem nenhum dos dois.
- **Falta:** as outras 18 cidades seguem sem a clareira na arte (a doca em vetor cobre); refazer cada uma é decisão de custo da Oficina GPT (uma vista e 4 a 9 recortes por cidade).

