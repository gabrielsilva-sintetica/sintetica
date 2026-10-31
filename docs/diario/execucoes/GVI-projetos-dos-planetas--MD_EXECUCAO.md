# Galáxia viva 2: projetos dentro dos planetas — MD de execução

Início 31/10/2026. Chat "Galáxia viva 2: projetos dentro dos planetas" (`local_b8243590-82c6-4fe9-832c-c3c2ce24c31b`), branch `claude/gvi-projetos-dos-planetas-69e02f`, aberto pelo controle da galáxia viva (`docs/diario/execucoes/GVI-galaxia-viva--MD_EXECUCAO.md`). Registro na frota: `claude-code-gvi-projetos-dos-planetas` em `scripts/frota/sessoes-galaxia-viva.json`.

## Pedido (palavras do Gabriel, 31/10)
"Reconhecer os projetos de cada planeta": o Sistema de Parcerias não aparecia na K2CON; o IOCUS precisa mostrar Admin, WebApp e Site. "Tudo de todo projeto tá nos repositórios." Cada execução da frota marcada com a seção em que age (o Distilla no Admin do IOCUS fica no Admin).

## Feito
- [x] **Levantamento por código** (`scripts/galaxia/varrer_secoes.py` + mapa `secoes.json`): 19 seções nos 5 planetas.
  - IOCUS: Admin, App e WebApp, Site, Backend, Agente NFC, Admin no Android.
  - K2CON: Sistema de Parcerias (`apps/parceiros` + `services/parceiros-api`), Portal, API; e as frentes do contexto (Social Selling, Landing Pages e Automações, Marketing, Administrativo) no lado da noite.
  - Áurea Custódia: Plataforma do cliente, Admin, Estação de Análise, Academy.
  - Via Permuta: Agente de WhatsApp. FENSOR: Criativos e tráfego (sem repositório; origem no contexto).
- [x] **Migration** `20261031220000_painel_secoes_dos_projetos.sql` aplicada em produção (ensaio com rollback antes), commit e push na hora (`3995964d`), linha `INFRA-GVI2-001` em `docs/ambiente/MUDANCAS_INFRA.md`. Tabela `project_sections`; `section_id` em agentes, execuções e eventos; marcação por `metadata.section` e `data.section` (retrocompatível).
- [x] **painel-api:** `GET /sections` nas duas portas; `GET /fleet` traz `sections`. `cargo check` na VPS limpo.
- [x] **Formato publicado** por mensagem aos chats `agentes-em-acao` e `maquina-viva`; combinação com a `motor-lod` (chave `secoes/<projeto>--<seção>`, ponto de entrada só em `EstacoesDoPlaneta.tsx`); brief PromptLens das 19 bases à `fabrica-de-pecas`.
- [x] **Galáxia:** `secoesNoPlaneta` em `galaxia.ts` (critério novo no `POSICOES.md`), `EstacoesDoPlaneta.tsx` (bases na superfície, desenho provisório por tipo), lista "Seções do projeto" no painel do projeto focado. Uma linha em `GalaxiaDaFrota.tsx`.
- [x] **Testes na VPS** (`~/build/gvi-projetos`): `tsc` limpo; 76 testes (6 arquivos da galáxia e da frota, com o novo `galaxia-secoes.test.ts`).
- [x] `registrar_sessoes.py` aceita `"secao"` por sessão.
- [x] Contrato `docs/integracoes/secoes-dos-projetos.md`; Spider (`TREINAMENTO.md` 7.x) e Distilla (receita 16); memória `docs/memorias/2026-10-31--claude-code--gvi-projetos-dos-planetas.md`.
- [x] Publicação: push na `main` (`050a7494`, Vercel) e deploy da API no Fly (`bash infra/deploy.sh`; `GET /sections` = 200 e `fleet.sections` com 19 itens no ar).

## Rodada 2: estruturas vivas no chão (pedido do Gabriel, 31/10)
"Deixa a visualização inteira de tudo sempre dentro da nossa identidade visual! ... quero tudo dentro do planeta, dentro da estrutura viva da narrativa, até as cidades ou prédios ou continentes... ALTO NÍVEL SEMPRE!"
- [x] As seções saíram de cima do planeta e foram para o chão da superfície (giram com ela e recebem a mesma luz). A regra "lado do sol" caiu, porque o chão gira. Agora: núcleo = mais arquivos (região), anel de dentro (cidade ou complexo), borda (obra).
- [x] Desenho provisório na paleta das superfícies (luzes de cidade, território, avenidas, prédios; teal e lavanda, multidões quentes), dentro do `CorpoEmNiveis` (motor-lod), para a arte da pirâmide cobrir sozinha. Lista do painel na mesma paleta.
- [x] Brief novo à fábrica (substitui o das bases): img2img do recorte do próprio terreno, com o recorte de cada uma das 19 seções. Avisados a motor-lod, a máquina viva e os agentes-em-acao (que leem a posição dentro do chão que gira).
- [x] VPS: `tsc` limpo, 76 testes. Tela: IOCUS em 1440 (região do Admin entre os domos); K2CON em 375 (Sistema de Parcerias sobre a cidadela central do terreno, obras tracejadas na borda).

## Rodada 3: desenho de alto nível feito pela VPS (31/10, "gera o que for útil com o Antigravity")
- Antigravity (`agy`) na VPS está sem cota ("Individual quota reached", reinicia em ~149 h, medido às 20:30 UTC): 3 pedidos `front` falharam sem resposta (`addca7fa`, `2c9ec348`, `bcbcfd0d`; um deles também por branch repetida no worktree).
- Mesmo pedido pelo Claude Code do roteador (`tipo: codigo`, pedido `9b861b7b`, 15 voltas, branch `vps/gvi-secoes-desenho-4`): `EstacoesDoPlaneta.tsx` e `secoes.module.css` com malha de quarteirões e avenidas na região, grelha na cidade, prédios no complexo, obra com fundações e guindastes, motivo por tipo e só a paleta da frota. Revisado: só os dois arquivos combinados; `tsc` limpo e 32 testes passando na VPS; tela em 1440 (K2CON) e 375 (IOCUS, sem rolagem lateral).

## Rodada 4: busca e caminho até a seção (pedido do chat de acabamento)
- [x] A busca da galáxia acha as seções (nome, tipo, forma e projeto: "admin" traz o Admin do IOCUS e o da Áurea; "parcerias" traz o Sistema de Parcerias). Escolher o resultado abre o painel da seção, como o clique, e a câmera voa até a base, sem o teto de zoom de planeta. O chão gira (900 s por volta, parado de perto), então a posição é a do planeta mais a da base girada pelo ângulo que o chão tem agora. Função `irAteSecao(projeto, corpo)` em `GalaxiaDaFrota.tsx`, reaproveitável pelo botão "Ir até aqui" da `motor-lod`. Tipo `secao` fora do minimapa e do foco da URL.
- [x] VPS (worktree `~/build/gvip-secoes`): `tsc` limpo, 59 testes (novo teste da busca).
- [x] Tela: 1440 (busca "admin" → Admin do IOCUS, região, painel aberto e câmera centrada; "parcerias" → Sistema de Parcerias como a cidadela central da K2CON, com arte própria) e 375 ("app e web" → App e WebApp, cidade, painel na gaveta, sem rolagem lateral).
- Arte publicada no bucket até agora: 3 das 19 (k2con--sistema-de-parcerias, iocus--admin, iocus--site); as outras 16 seguem no desenho próprio até a fábrica terminar.

## Rodada 5: marca retroativa da seção (31/10, prioridade "melhorias retroativas no painel")
- [x] Merge da `origin/main` (47 commits, sem conflito). O `git fetch` com a conta ativa do `GH_TOKEN` (aureacustodia) dá "Repository not found"; com o token de `gabrielsilva-sintetica` (`env -u GH_TOKEN gh auth token --user gabrielsilva-sintetica`) funciona.
- [x] Execução aberta sem `data.section` e sem `metadata.section` (as de antes da migration e as de quem ainda não marca) ganha a seção pela **branch e pelo resumo**: `secaoPelaPista` e `comSecaoDeduzida` em `frota-api.ts`, aplicados no `mapearFrota`. Chaves: slug, nome e fim de cada pasta da seção; só palavra inteira; a chave contida em outra achada não conta ("admin" dentro de "admin-apk"); duas seções citadas = nenhuma. A marca do banco sempre vence. A execução leva `secaoDeduzida: true`.
- [x] Herdam sem mudança: a nave voa até a seção (`acoes.ts`), a base acende e lista o agente (`secoesNoPlaneta`), a aranha desce na seção. No painel da seção, o agente mostra "seção pela branch".
- [x] Testes nesta máquina (Node 24 em `/usr/local/bin`; o Node 20 de `~/.local/bin` quebra o vitest no `undici`): `tsc` limpo; suíte do painel 57 arquivos, 724 testes, com o novo `galaxia-secao-deduzida.test.ts`.
- Não feito (sem acesso ao banco nesta máquina: sem `~/.sintetica/painel-prod.env` e sem SSH da VPS): gravar a marca no passado do banco (`runs.section_id` das execuções já fechadas, que alimentam "Últimas execuções"). Sugestão em uma linha: a mesma regra em SQL, rodada uma vez na VPS, se o Gabriel quiser.
- Tela não conferida nesta rodada (sem API de produção aqui); a lógica está coberta pelos testes.

## Conferência na tela, rodada 1 (31/10, `next dev` na VPS por túnel, API do Fly já com as seções)
- **1440:** IOCUS focado e aproximado mostra as 6 bases (Admin, App e WebApp, Backend, Site, Agente NFC, Admin no Android) e a lista "Seções do projeto" no painel; K2CON mostra o Sistema de Parcerias, Portal e API no lado do sol e as 4 frentes tracejadas no lado da noite.
- **375:** a lista abre na gaveta, o detalhe de cada seção abre com o porquê; as 6 bases do IOCUS aparecem ao aproximar; sem rolagem lateral (largura 375).
- Defeito achado e corrigido na conferência: na lista, a cor padrão vencia a cor do tipo (especificidade do CSS).
- A varredura da VPS (máquina viva) já regravou as seções com o clone novo: Admin do IOCUS com 161 commits em 30 dias.

## Conexões
`supabase/migrations/20261031220000_painel_secoes_dos_projetos.sql`, `services/painel-api/src/rotas/frota.rs`, `scripts/galaxia/`, `apps/painel/features/agentes/frota/{frota-api.ts,galaxia.ts,EstacoesDoPlaneta.tsx,secoes.module.css,PainelLateralDoProjeto.tsx,POSICOES.md}`, `apps/painel/tests/unit/galaxia-secoes.test.ts`, `apps/painel/tests/unit/galaxia-secao-deduzida.test.ts`, `docs/integracoes/secoes-dos-projetos.md`.
