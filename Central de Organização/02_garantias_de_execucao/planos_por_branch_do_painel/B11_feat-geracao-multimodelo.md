# B11 — feat/geracao-multimodelo (GPT e Grok no fluxo de geração, ao lado da Gemini)

```
ID: B11           Onda: avulsa (depois do merge B; paralela à B12)     Ferramenta: **Claude Code (daqui)**, com o navegador do app logado no ChatGPT e no Grok
Branches: feat/geracao-multimodelo (Sintetica)  ·  docs/geracao-multimodelo (aprendizado_frontend; nome pela regra de branches de lá)
Worktrees: C:\dev\Sintetica-wt\geracao-multimodelo  ·  C:\dev\aprendizado_frontend-wt\geracao-multimodelo
ref_commit: ponta de origin/main de cada repositório no corte
Depende de: contrato 11 (na main)      Libera: as três faixas de geração em toda branch de ativo, no painel e no front-end
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`. É **uma frente só**: os dois worktrees são a mesma unidade de trabalho, com um MD de execução (no Sintetica).

## Por que esta branch existe
O Gabriel decidiu (2026-10-28) usar três famílias de gerador, cada uma na sua faixa (contrato 11 §1):
- **Gemini** (Nano Banana Pro, Omni ou Veo): 4K e animação complexa. **Já está no kit**: não refaça.
- **GPT** (GPT Image 2.5): peça elaborada e artística.
- **Grok** (Grok Imagine, imagem e vídeo): peça simples, em volume alto.

Esta branch põe o GPT e o Grok no **mesmo fluxo** em que a Gemini já está: kit, rotina de navegador, CLI, regras do Antigravity e rituais do front-end, mais o kit do lado do painel. Sempre na qualidade mais alta. A tabela "qual gerador para quê", as rotas e os números conhecidos estão no contrato 11. Esta branch **mede** o que lá está marcado como "medir" e devolve os números para o Gabriel atualizar o contrato.

## Ler (exatamente)
- **Da main do Sintetica:** `painel/contratos/11_geracao_de_midia_e_frontend.md` (inteiro), `09_identidade_visual_e_front.md` §5, `08_seguranca_acesso_e_segredos.md` (a varredura de segredos), `02_evento.schema.json` (campo `tool`); `agentes/grokbot/cli/README.md` (comandos `evento` e `progresso`); `a2a/referencia/02_guia_agente_conexoes_apis_mcps_clis.md` e `05_limites_custos_processamento_armazenamento.md` (só as partes de geração de imagem e vídeo).
- **Da B8, se existir:** a seção **T24 (teste do GPT e do Grok no navegador)** de `C:\dev\Sintetica-wt\painel-vega\docs\diario\execucoes\B8-painel-vega--MD_EXECUCAO.md`. O que ela já mediu não se mede de novo.
- **Do front-end** (`C:\dev\aprendizado_frontend`): `CLAUDE.md`, `RITUAIS.md`, `AGENTS.md` (como commitar), `DRIVE.md`, `instrucoes/rituais-eficiencia-e-branches.md`, `toolkits/README.md`, `toolkits/geracao-de-imagens/` inteiro (README, `MODELOS_DE_PROMPT.md`, os scripts e `antigravity/`), `toolkits/sistema-de-ilustracao/prompts/{objeto-3d-de-marca,serie-de-spots}.md`.
- **Documentação oficial** (só o que precisar, com a data no MD): `developers.openai.com/api/docs/guides/image-generation` e `docs.x.ai` (modelos `grok-imagine-image` e `grok-imagine-video`: rotas, parâmetros, tamanhos, duração).

## Touch
**Sintetica** (`C:\dev\Sintetica-wt\geracao-multimodelo`): `agentes/geracao/**` (novo) · `docs/integracoes/geracao-de-midia.md` (novo) · `docs/diario/execucoes/B11-geracao-multimodelo--MD_EXECUCAO.md` · `docs/ambiente/ENV_E_CHAVES.md` (só as linhas novas `OPENAI_API_KEY` e `XAI_API_KEY`, só os nomes) · `a2a/referencia/02_*.md` e `05_*.md` (só as linhas de geração de imagem e vídeo).
**Front-end** (`C:\dev\aprendizado_frontend-wt\geracao-multimodelo`): `toolkits/geracao-de-imagens/**` · `toolkits/README.md` (só a linha do kit) · `instrucoes/rituais-eficiencia-e-branches.md` (§1, §2, §5 e a regra da imagem gerada) · `RITUAIS.md` (só a linha "Ambiente" e a linha "Geração de imagem" da tabela) · o MD de execução de lá, se o `AGENTS.md` pedir um.
## Do not touch
`painel/contratos/` (se a medição desmentir o contrato 11, anote no MD e avise; quem muda é o Gabriel) · `apps/`, `packages/`, `services/`, `crates/`, `supabase/` e os outros `agentes/*` (o CLI `a2a` é da A7: use, não mude) · a coleção `componentes` no Supabase (é da B12) · no front-end: `toolkits/nano-banana-antigravity/` (os docs citam esses prompts por arquivo), os docs numerados, `design/`, `starter_kit/`, `topicos/` · os worktrees de outras branches.

## Invariantes
As do contrato 11 §4, mais:
- **Login é do Gabriel**, nos dois sites. Tela de login, verificação, termo ou plano: para e pede a ele. Banner de cookie: recusa o que não é essencial.
- **Download autorizado só do que a tarefa gerou**, no chatgpt.com e no grok.com.
- **Nada da conta no Git:** nem link de conversa, nem e-mail, nem captura com dado pessoal.
- **Conta e projeto de cada API** (OpenAI e xAI): pergunte uma vez ao Gabriel e registre só o nome em `docs/integracoes/geracao-de-midia.md`.
- **Custo:** toda chamada de API grava o `usage` (ou o custo) no descritor. Lote com custo estimado acima de US$ 5: diga o valor e espere o OK.
- **Sem falso 4K:** o tamanho registrado é o do arquivo.

## Tópicos
- **T1 Cortes e MD.** Os dois worktrees, com `fetch` antes. Os dois repositórios são da conta `gabrielsilva-sintetica`: use o token dela por comando, como manda a regra comum. MD de execução no Sintetica, com as duas listas de Touch.
- **T2 Medir os navegadores** (o que a T24 da B8 não tiver medido). Peça ao Gabriel o login no ChatGPT e no Grok, no navegador do app do Claude (um passo só). Para cada site, registre:
  - onde se gera e que opções de tamanho, proporção, qualidade e duração a interface mostra;
  - a mensagem de cota e o tempo por imagem e por vídeo;
  - **onde o download cai** (pasta e nome do arquivo);
  - tamanho real em px, formato, alfa quando se pede fundo transparente, metadado; no vídeo, resolução, duração, fps e áudio.

  Teste o download no Chrome do Gabriel (extensão Claude in Chrome) só se o navegador do app não salvar o arquivo. Para anexar referência, use a ferramenta de upload do navegador que tiver; se não houver, o Gabriel arrasta o arquivo (um passo).
- **T3 Rotina do navegador** em `toolkits/geracao-de-imagens/navegador.md`, uma seção por site (ChatGPT e Grok Imagine). É a fonte; o painel aponta para ela. Cobre:
  - o portão de decisão antes de gerar e a escolha da faixa (contrato 11 §1);
  - como os oito blocos viram um texto só, e como pedir tamanho, fundo e duração;
  - esperar o resultado final (não a prévia), baixar e renomear para `<nome>.<ext>`;
  - conferir tamanho, alfa e, no vídeo, duração (comando `ffprobe` pronto);
  - escrever o descritor e guardar o original fora do Git;
  - editar uma mudança por vez na mesma conversa;
  - **volume no Grok:** como pedir uma série (variações numeradas, mesmo bloco de estilo) e baixar em lote;
  - o que fazer quando a cota acaba (passar para o vizinho da faixa e registrar).

  Vale para quem tiver navegador logado: Claude Code (navegador do app ou Chrome), Antigravity (navegador dele) e Grok Bot.
- **T4 CLIs**, com a mesma cara do `gerar_imagem.py` (`--pedido`, `--saida`, `--previa`; chave só do ambiente):
  - `gerar_imagem_gpt.py`: modelo padrão `gpt-image-2.5-sunburst`, `quality` padrão `max`. Tamanho calculado a partir da proporção: o maior que respeita as regras (lados múltiplos de 16, nenhum lado acima de 3840, total até 8.294.400 px). Se um pedido acima de 2560×1440 falhar (é experimental), tenta **uma** vez com 2560 no lado maior e registra. Fundo transparente por parâmetro. Referências por `images.edit`;
  - `gerar_midia_grok.py`: imagem (`grok-imagine-image`) e vídeo (`grok-imagine-video`), com `n` para série e o modo lote da xAI quando valer a pena. Parâmetros conferidos na doc da xAI no dia;
  - os dois gravam `<nome>.<ext>` e `<nome>.json` no formato do descritor do contrato 11 §3, com `usage` ou custo;
  - o mesmo pedido JSON do kit, com campos opcionais `gerador`, `qualidade`, `fundo`, `formato` e `duracao`;
  - sem dependência se der (`urllib`). Se precisar de SDK: versão fixa, publicada há pelo menos duas semanas;
  - teste sem rede `test_geradores.py`: tamanho válido em cada proporção da lista do kit, `--previa` dos dois, recusa sem chave.
- **T5 Kit e método no front-end.**
  - README do kit: a tabela das três faixas (aponta para o contrato 11 e traz os números medidos), "Como escolher", as rotas em "Como rodar" e o estado testado ou não testado de cada script;
  - `MODELOS_DE_PROMPT.md`: como os oito blocos viram o texto de cada gerador (no navegador, tamanho, fundo e duração vão no texto; na API, como parâmetro) e um modelo de **série** para o Grok;
  - `antigravity/{rules,skills,workflows}`: a escolha da faixa no passo "gerar". O Antigravity continua sendo a rota da Gemini;
  - `rituais-eficiencia-e-branches.md` e `RITUAIS.md`: a branch `assets/*` pode rodar no **Claude Code com o navegador logado** (ChatGPT e Grok), não só no Antigravity. O resto da regra (branch própria, só os finais no Git, um `.json` por peça) não muda;
  - `toolkits/README.md`: a linha do kit.
- **T6 Painel.**
  - `agentes/geracao/README.md`: as três faixas na A2A. Rotas, quem dirige cada navegador, as contas, onde ficam os originais (`C:\dev\_painel_assets_originais\<frente>\` ou a pasta do projeto no Drive) e como o painel fica sabendo (`a2a progresso` ou `a2a evento`: `tool: "gpt"` para o GPT e `"antigravity"` para a Gemini; o contrato 02 não tem valor para o Grok Imagine, então o gerador vai no `summary`, e a falta fica anotada no MD para o Gabriel decidir). Aponta para a rotina e as CLIs do kit, sem copiar;
  - `docs/integracoes/geracao-de-midia.md`: as conexões (chatgpt.com, grok.com, api.openai.com, api.x.ai; a Gemini aponta para o kit), as variáveis, os limites medidos, o custo e as falhas conhecidas;
  - as linhas de geração em `a2a/referencia/02` e `05`.
- **T7 Prova de ponta a ponta** pelo navegador, com a marca da Sintetica (paleta `#000000`, `#B1AAE4`, `#a855f7`, `#c9a38a`, `#F4F3F0`), sem texto nem logo:
  - **GPT:** uma peça opaca 16:9 no maior tamanho que o site der e uma com fundo transparente 1:1 (por exemplo, `objeto-3d-de-marca.md`), com o alfa conferido;
  - **Grok:** uma série de 4 texturas simples 1:1 e um vídeo curto em loop (6 a 8 s);
  - tudo baixado, conferido, convertido (`imagem_para_web.sh`; vídeo em WebM VP9 + MP4 com pôster) e com descritor. Originais e derivados de teste ficam fora do Git (scratchpad ou Drive), com o caminho no MD;
  - com chave: uma chamada real de cada CLI, com o `usage` registrado. Sem chave: `--previa` e **NÃO TESTADO**, como ficou o script da Gemini.

## Aceite
| id | verificação |
|---|---|
| B11-1 | MD de execução com a medição dos dois sites: opções, cota, tempo, pasta do download, tamanho real, formato, alfa, metadado e, no vídeo, resolução, duração e áudio |
| B11-2 | `navegador.md` completo e seguido de verdade na prova T7 (passo a passo colado com o resultado de cada passo) |
| B11-3 | `test_geradores.py` verde, sem rede |
| B11-4 | Peças de prova do GPT e do Grok com tamanho real, alfa e duração conferidos por comando, derivados prontos e descritor no formato do contrato 11 §3 |
| B11-5 | Kit, workflow, skill, regra e rituais do front-end dizem a mesma coisa que o contrato 11: as três faixas, a ordem das rotas e o que nunca se gera |
| B11-6 | `agentes/geracao/README.md` e `docs/integracoes/geracao-de-midia.md` prontos; chaves só como nome; nenhum link ou dado da conta no Git |
| B11-7 | Cada CLI com chamada real e `usage` registrado, **ou** NÃO TESTADO declarado com o motivo |
| B11-8 | Lista "o contrato 11 diz X, a medição deu Y" no MD, para o Gabriel atualizar o contrato |
| B11-9 | Varredura de segredos nos dois worktrees: zero achados; nenhum arquivo acima de 5 MB no Git |

## Fechamento
Você não commita em nenhum dos dois repositórios.
- No Sintetica, o merge é do agente separado (`99_PROMPT_AGENTE_DE_MERGE.md`).
- No front-end, o commit único e o `merge --no-ff` seguem o `AGENTS.md` de lá (com `node ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes`), também por agente separado.

Deixe no MD a mensagem de commit sugerida para cada repositório.
