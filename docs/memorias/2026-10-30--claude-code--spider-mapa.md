# Mapa do Spider (30/10/2026, noite)

## 1. O que existe
`/spider` tem o **mapa ao vivo** (`apps/painel/features/spider/mapa/`, README lá): zoom 0,06× a 10×, empresas e projetos como clusters, todas as tarefas (`GET tasks`), a frota nos anéis da teia, estradas reais agente → projeto, aranhas reais e rádio. Dossiê de logs vem em `GET spider/teia?logs=1` (a Vercel dava 404 para `spider/logs` e `spider/dossie`).

## 2. De onde vem cada coisa (tudo real)
- Aranha = agente com atividade no dossiê de logs (eventos, execuções, mensagens) ou com tarefa em execução; o Spider (prata) vai ao alvo dos casos abertos, depois aos nós presos e aos que mais erram. Tamanho pela atividade, vermelho se preso, amarelo se há erro.
- Caminho = agente → centro do projeto → bolinha da tarefa (a em execução recebe duas de cada três visitas); sem tarefa, visita os vizinhos pelos fios da teia.
- Rádio = `lib/radio.ts` (rota de cada projeto ativo + Vega); cada fala vira um pulso entre as aranhas que falam, com som e balão.

## 3. Arte (Gemini Pro, gerada na sessão, 2048 px)
`aranha-topo`, `placa-empresa`, `placa-projeto` em `public/painel/spider/mapa/` (originais em `C:\dev\_painel_assets_originais\spider\mapa\`). Download do Gemini pelo botão "Download full size image" cai em `~\Downloads` com nome `.tmp` ou `Gemini_Generated_Image_*.jpg` (2048 px, JPEG).

## 4. Combinados com o Gabriel
- "Gera esses elementos todos AQUI" e "Usa os workers aqui": peças geradas na própria sessão, pelos Workers do navegador; nada de pedido à frota para isso.
- "O que for pra usar nossa estrutura de eficiência, eu aviso ou uso o VEGA": a sessão não abre conversa do Vega.

## 5. Como continuar
Conferir `/spider?v=N` depois de cada deploy (o service worker guarda página); ajustar tamanhos pelo uso; VPS (`srv2113244` já roda o Spider) segue como no `spider-vps`. Ligações: [[2026-10-30--claude-code--spider-vps]], [[2026-10-30--claude-code--spider-arte]].
