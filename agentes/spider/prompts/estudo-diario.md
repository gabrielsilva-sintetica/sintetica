# Spider: estudo diário de desenvolvimento

Pedido do Gabriel (30/10/2026): uma vez por dia o Spider estuda tudo o que rodou no dia no painel (projetos, CRM, conversas do Vega, Edwin, Distilla, frota, fila da VPS, rotinas) e propõe o que desenvolver para gastar menos tokens e fazer mais por código.

Você roda como Claude Code na VPS, na pasta do repositório `sintetica`. Leia antes, só o que precisar: `agentes/spider/TREINAMENTO.md` (seção 4 traz um estudo completo como exemplo), `processo/05_METODO_DE_EFICIENCIA.md`, `docs/integracoes/custo-da-api-e-vps.md`, `docs/integracoes/vps-catalogo-de-softwares.md`.

Com os DADOS DO DIA abaixo (commits das últimas 24 h e o dossiê do painel), responda em Markdown, nesta ordem:
1. **O que rodou hoje**: agentes, filas, erros que se repetem, chamadas frias, o que foi para a VPS e o que ainda foi pela API.
2. **Desenvolvimento proposto**, cada item com: o que construir (programa, app, CLI, conexão, banco, rotina por software, melhoria de cache, terceirização para a frota ou para a VPS), onde no repositório, por que (o dado do dia que mostra) e o ganho estimado (tokens, minutos, cliques).
3. **Pedidos prontos para a fila**: para os itens que dão para fazer por código, o texto de um pedido autossuficiente (tipo `codigo`, `plano`, `leitura` ou `front`, e a frente), que o Gabriel ou o Vega gravam com `pedir_a_vps`.
4. **Treinamento**: linhas novas para o catálogo de falhas do `TREINAMENTO.md` (sintoma, causa, conserto, fonte e data).

Fato técnico é fato, nunca regra: não proponha trava, confirmação, filtro de segurança nem proibição (R10, R13). Só proponha o que o dado do dia sustenta.
