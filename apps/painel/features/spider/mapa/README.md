# `features/spider/mapa/` — o mapa do Spider

O mapa ao vivo da página `/spider`: zoom de 0,06× a 10×, empresas e projetos como clusters, **todas** as tarefas, a frota, várias aranhas reais e o rádio entre elas. Substitui a teia simples na página (a `TeiaViva` segue na janela da galáxia).

| Arquivo | O que faz |
|---|---|
| `MapaDoSpider.tsx` | o componente: canvas, câmera (mouse, toque, teclado), busca, camadas, filtro por situação, minimapa, inspetor, rádio e sons |
| `camera.ts` | conta pura da câmera: mundo ↔ tela, zoom sob o ponteiro, arrastar, enquadrar, voo suave |
| `mundo.ts` | onde cada coisa real mora: frota nos anéis da teia, empresa → projeto → tarefa (girassol), estradas agente → projeto, busca |
| `aranhas.ts` | quem vira aranha (atividade nos logs, tarefa em execução, o Spider) e por onde anda (agente → centro do projeto → tarefa) |
| `desenho.ts` | o desenho em canvas, em coordenadas de tela (texto sempre de 11 a 20 px), com nível de detalhe por zoom; pernas por cinemática inversa |
| `radio-mapa.ts` | cada fala de uma transmissão vira um pulso entre as aranhas que se falam |
| `useDadosDoMapa.ts` | `GET tasks` (30 s) e `GET clients` (2 min) |
| `useRadioDoMapa.ts` | transmissões dos projetos mais ativos e do Vega (`lib/radio.ts`), a cada 90 s |
| `mapa.module.css` | palco, controles sobre o canvas, inspetor, rádio e celular |

Dados: tudo real (teia, dossiê de logs, casos, tarefas, carteira, rádio do Grok). Peças de arte em `public/painel/spider/mapa/` (aranha-corpo, aranha-topo, placa-empresa, placa-projeto; geradas no Gemini Pro em 2048 px) e `public/painel/spider/teia/`. Sem a arte, o mapa desenha em código.
Sons: `spiderZoomEntra`, `spiderZoomSai`, `spiderRadio`, `spiderRadioFim`, `spiderEscolher`, `spiderPairar` (`lib/sons.ts`).
Testes: `tests/unit/spider-mapa.test.ts`.
