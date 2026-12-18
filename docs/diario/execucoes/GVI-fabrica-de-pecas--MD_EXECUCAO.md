# Galáxia viva 4: fábrica de peças 4K — MD de execução

Início 31/10/2026. Chat: [Galáxia viva 4](#local_b8243590-82c6-4fe9-832c-c3c2ce24c31b), worktree `gvi-fabrica-de-pecas-d8b06c`, branch `claude/gvi-fabrica-de-pecas-d8b06c`. Plano mestre: `GVI-galaxia-viva--MD_EXECUCAO.md`. Contrato da pirâmide: `docs/integracoes/niveis-de-detalhe.md` (motor-lod). Slugs das seções: `docs/integracoes/secoes-dos-projetos.md` (projetos-dos-planetas).

## Pedido (do plano mestre)
Peças de cada elemento em vários pedaços 4K **coesos** para o zoom total sem perder definição; usar toda IA possível ao mesmo tempo (Wan 2.2 no Colab, Oficina GPT da VPS, Gemini, ChatGPT, Grok, Antigravity); upscaling, sem emenda, com alfa; corte na pirâmide do contrato; ferramenta chamável pela máquina viva; publicar e conferir em 1440 e 375; registro no Supabase, Spider, Distilla e memória.

## O que foi feito
- [x] **Fila de peças** `assets-src/galaxia/pecas-gvi.json`: 23 peças, cada uma com corpo do contrato, níveis, brief PromptLens em blocos, gerador, estado, porquê.
  - Prioridade 1: estações dos projetos reais (slugs da frente 2): `secoes/k2con--sistema-de-parcerias`, `--social-selling`, `--landing-pages`, `--marketing`; `secoes/iocus--admin`, `--app`, `--site`, `--backend`, `--nfc-agent`.
  - Prioridade 2: ações do Distilla (`pecas/nave-distilla-pintar`, `nave-distilla-reconstruir`, `andaime-orbital`, `feixe-de-trabalho`) e camadas (`nave-gerente`, `nave-worker`, `industria-orbital`, `vm-modulo`).
  - Prioridade 3: corpos que borram (`pecas/planeta-k2con`, `planeta-iocus`, `estacao-vega`, `estacao-spider`, `superficies/k2con`, `superficies/iocus`), a partir do maior original guardado.
- [x] **Ferramenta** `scripts/pecas/fabrica.py` (+ `fabrica_lote.sh` para várias peças em paralelo). Técnica da coesão no 4K, gravada no próprio arquivo, no Spider (`TREINAMENTO.md`) e na Distilla (`04_receitas`):
  1. vista geral (Oficina GPT pela fila, ou arquivo de Worker do navegador);
  2. base no lado final (4096) por Lanczos;
  3. grade 3×3 de recortes quadrados com sobra de 160 px;
  4. cada recorte vai à Oficina GPT **anexado** com o brief de detalhe ("o mesmo recorte, quatro vezes o detalhe, nada muda de lugar") = img2img guiado;
  5. mescla: baixa frequência (forma, cor, luz) da vista ampliada + alta frequência do detalhe; ladrilho que se afasta da vista é recusado; bordas por rampa na sobra; recorte sem detalhe vai ao Real-ESRGAN só ele;
  6. alfa `misto` (casco opaco por rampa curta de luminância, brilho translúcido, fresta pequena opaca, vão grande vazio, o que toca a borda do quadro sai) conferido sobre magenta;
  7. corte pelo `scripts/pecas/piramide.py` do contrato, versão `AAAA-MM-DDf`;
  8. publicação no bucket `galaxia-lod` (ladrilhos → manifesto → índice).
- [x] **Geradores ao mesmo tempo**: Oficina GPT (13 vistas + ~200 ladrilhos, ~50 s cada); Gemini no navegador (4 vistas das ações e da gerente); pedido de loops ao [Estúdio Wan](#local_6487ac7f-aa47-4b42-9541-5e699340747c) (Wan 2.2 no Colab) com as vistas em `C:/dev/_painel_assets_originais/gvi/vistas/`; Real-ESRGAN na CPU da VPS para recortes sem detalhe.
- [x] **Interface com a máquina viva** combinada por mensagem: `fabrica.py novo --id --corpo --sujeito --porque` e `fabrica.py tudo <id>`; última linha de cada comando em JSON. Ela já chama a fábrica na VPS (`~/mv-teste`).
- [x] **Supabase**: `claude-code-gvi-fabrica-de-pecas` atualizado e workers registrados (`vps-fabrica-de-pecas-gvi`, `chatgpt-web-oficina-ladrilhos-4k`, `gemini-web-pecas-galaxia-viva`); pedidos da Oficina em `painel.vps_pedidos` com `ref.frente = gvi-fabrica` e `ref.peca`.

## Achados (fatos medidos)
- Oficina GPT: ~45–60 s por imagem; com anexo, a pasta de saída guarda o anexo como `imagem-1` e a gerada como a última (`imagem-2`).
- Real-ESRGAN x4 na CPU da VPS (8 núcleos, três ao mesmo tempo): 15–30 min de 1254 para 4096. Por isso a base vai por Lanczos quando há detalhe por ladrilho (a mescla só usa a baixa frequência dela).
- Gemini Flash no navegador: 1024 px; põe brilho de sol no canto mesmo com AVOID (o alfa tira o que toca a borda). A imagem às vezes vem de `lh3.googleusercontent.com` (canvas contaminado): abrir o endereço na aba e ler pelo canvas dali.
- Alfa por luminância pura deixa o casco grafite translúcido; por silhueta com inundação enche o miolo do andaime de preto. O modo `misto` resolve os dois, com a silhueta tirada da **base ampliada** (limiar 20 no máximo dos canais, borrado): na primeira peça publicada o detalhe escureceu as chapas e, com a silhueta pelo pixel final, o casco ficou translúcido (republicada na versão `g`).
- Dezenas de peças esperando juntas, cada uma perguntando ao banco por cada pedido a cada 20 s (~25 consultas/s), derrubaram o Supabase por tempo esgotado (57014, e o Storage com `DatabaseTimeout`). A espera agora olha a pasta de saída da Oficina e só pergunta quando ela aparece (ou a cada 10 min); o `fabrica_lote.sh` espaça o início das peças em 3 s.
- Vista que já vem com transparência (peça do catálogo) guarda o alfa original e a etapa alfa usa ele, ampliado.

## Pedidos das outras frentes (31/10, todos na linha)
- motor-lod: 25 peças do catálogo que paravam em 1024 px, por Real-ESRGAN x4 com o alfa original (`fabrica_pedidos_gvi.py`), uma ampliação por vez (`flock ~/.sintetica/upscale.lock`).
- projetos-dos-planetas: brief **trocado** (o Gabriel reprovou "bolinhas de projeto": tudo dentro do planeta). Cada seção é uma estrutura construída no terreno: família `terreno`, vista por img2img com o recorte (`vista_recorte`) de `hd/superficie-<projeto>.webp` anexado, alfa `borda` (some no chão nos 18% de fora). 19 peças `secao-<projeto>--<seção>`; as estações soltas do primeiro brief ficaram `substituida` e 92 pedidos delas foram cancelados na fila (marcados `erro` com o motivo, pois a fila não tem estado de cancelado). Prioritárias adiantadas na fila da Oficina por `~/fabrica-repo/prio.sh` (só pedidos da fábrica ainda na fila).
- agentes-em-acao: `acao-andaime`, `acao-drone-de-pintura`, `acao-feixe-de-pintura`, `acao-faiscas-de-fundicao`, `acao-guindaste-de-estaleiro`, `acao-anel-de-obra`.
- maquina-viva: usa `novo` + `tudo --ate alfa` com fila própria; família `planeta` criada a pedido.

- Primeira vista de seção (`secao-iocus--admin`, img2img do recorte): os mesmos domos, relevo e luz do recorte, com o centro de comando construído entre eles (coesa com o terreno).
- Celular: as peças da fábrica entram só pelo catálogo (`PecaVisual`) e pelo `CorpoEmNiveis`, que já levam `decoding="sync"` (correção 877c50d para o Chrome e o WebView do Android); `<image>` nova em código de galáxia precisa do mesmo `DECODIFICAR_NA_HORA`.

## Correção do Gabriel (31/10, noite)
"As construções tem que ter conexão com o projeto, com a empresa, etc, não é pra serem aleatórias e genéricas!" As 19 seções foram refeitas com o dado real (`scripts/pecas/secoes_com_dado_real.py`): o resumo da seção em `painel.project_sections` e `contexto/projetos/<projeto>.md` viram o sujeito (IOCUS: PDV, check-in de pulseira, pavilhão de festas, caixa, DRE; K2CON: clube de parceiros com os quatro tipos, casa de comissões, pátio de carros do AutoCollection Clube e a linha de imóveis; Real Olímpico: caixas de cofre, livro de ordens de compra e venda, Pix, expedição; Via Permuta: porto de trocas; Fensor: estúdios e funis de tráfego), mais um farol pequeno da Sintetica (pilar triangular violeta, sem letras). 24 pedidos antigos cancelados na fila. As outras duas partes do pedido foram para sessões próprias: `secao-abre-projeto` (clique abre o projeto sem tirar o zoom; painel de hover na identidade) e `agentes-visiveis` (workers e Distilla onde agiram, com o que mudou).

## Conferência na tela (31/10, noite; `next dev` local com a API do Fly, main com as sessões do clique e dos agentes)
- **4 seções prioritárias publicadas** com o dado real: `secoes/k2con--sistema-de-parcerias` (g), `iocus--app` (f), `iocus--site` (f), `iocus--admin` (g). As outras 15 seguem na linha.
- **1440:** a busca da galáxia lista as seções ("Admin · Seção · região · em IOCUS Park Indoor"); ir até o Admin abre o painel dele com o dado real ("Agora": a Distilla em commits de hoje; "Por último, há 5 min"), a câmera vai ao planeta e a seção entra no centro. Em ×412 o Admin carrega o nível 3 (12 ladrilhos, versão g): quiosques de caixa e saguão em detalhe nítido, com as naves da Distilla agindo sobre ele.
- **375:** a galáxia carrega com o planeta do IOCUS e a gaveta do projeto, sem rolagem lateral (largura 375). O console só mostra 401 da API do Fly (cookie de teste local), nenhum do bucket.
- **Não conferido:** zoom até o fim das seções em 375 (a emulação do navegador não deu o gesto de roda), e as peças de ação, as camadas e as aranhas (ainda na fila).

## Fechamento do lote (1/11, madrugada)
- **Linha concluída: 74 peças publicadas, 19 substituídas** (as estações soltas do primeiro brief). No `galaxia-lod`: 108 corpos, todos com manifesto e ladrilho z0 acessíveis (HTTP 200, conferido por curl). Entre eles: as 19 seções (`secoes/<projeto>--<seção>`, com o dado real e o farol da Sintetica), as 7 aranhas (`aranhas/<id>`, tira 0,42 x 1) e `pecas/estacao-spider-perto`, as ações (`acao-*`, `andaime-orbital`, `feixe-de-trabalho`, `nave-distilla-*`), as camadas (`nave-gerente`, `nave-worker`, `industria-orbital`, `vm-modulo`) e as peças do catálogo ampliadas por ESRGAN (planetas, estações, serviços).
- **14 peças de ação e de camada no catálogo** (`components/pecas/catalogo.ts`, parada 1024 e mini 256; main 86323f48): testes de peças 74/74 e typecheck na VPS sem erro em `components/pecas` nem na galáxia (o único ruído foi `lucide-react` em `packages/ui`, da junção do `node_modules` da VPS).
- **Conferência de imagem** em folhas de contato sobre magenta: passou. Defeito achado e refeito: o `feixe-de-trabalho` saiu com uma nave desenhada em volta; o pedido novo proíbe nave e estrutura e o feixe saiu só de luz.
- **Conferência na tela:** 1440 (Admin do IOCUS: busca por seção, painel com "Agora" e "Por último" reais, nível 3 em ×412 com as naves da Distilla agindo) e 375 (carrega, busca lista a seção, abre na gaveta, câmera sobre o terreno, sem rolagem lateral; em ×412 o Site carrega o nível que o tamanho dele pede). Ainda não conferi na tela as peças de ação, de camada e as aranhas: dependem de as frentes 3 e 6 trocarem o vetor.
- **Aprendizados do dia:** a Oficina GPT rodando 3 abas no mesmo Chrome subiu a vazão de ~0,8 para ~3,4 imagens/min (era o gargalo); reordenar a fila pelo `criado_em` (seções primeiro, prioridade 3 para o fim); reiniciar a Oficina derruba os pedidos em andamento, então a vista tenta de novo até 3 vezes; consulta ao banco em laço apertado derrubou o Supabase (agora olha a pasta de saída); alfa `misto` pela base ampliada; a família `aranha` recorta a tira por `proporcao`.

## Estado
- Linha rodando na VPS (`~/fabrica-repo`, logs em `~/.sintetica/fabrica/<id>.log`), 23 peças na etapa de detalhe.
- Pendente nesta frente: mescla, alfa, corte e envio ao bucket conforme os ladrilhos chegam; conferência na tela em 1440 e 375; push na main.

## Conexões
`scripts/pecas/fabrica.py`, `scripts/pecas/fabrica_lote.sh`, `scripts/pecas/piramide.py` (motor-lod), `assets-src/galaxia/pecas-gvi.json`, `scripts/frota/sessoes-galaxia-viva.json`, `services/oficina-gpt/`, `docs/integracoes/niveis-de-detalhe.md`, `docs/integracoes/secoes-dos-projetos.md`, `docs/integracoes/metodos-pecas-e-visualizacoes.md`, `agentes/spider/TREINAMENTO.md`, `agentes/distilla/04_receitas_e_snippets.md`, memória `docs/memorias/2026-10-31--claude-code--gvi-fabrica-de-pecas.md`.
