# Brief de design — Vega (Personagem, Voz e Interface)

> Modelo `toolkits/direcao-de-design/brief-de-design.md`. Superfície: Painel A2A — Personagem do Agente (`@painel/vega` e `/vega`). Criado em 2026-10-28.

## 1. Propósito
Dar rosto, voz e visualização transparente ao agente que comanda o ecossistema A2A da Sintetica, tornando tangível o fluxo real de trabalho autônomo entre ferramentas, com o refinamento visual do site oficial.

## 2. Usuário principal
Gabriel (Diretor Técnico) e Bruno (Diretor Comercial), monitorando execuções, delegando tarefas e aprovando ações no centro de comando, em desktop no escritório ou celular rápido. O agente Vega e subagentes interagem via eventos e ferramentas como usuários de primeira classe.

## 3. Princípios (ordem de desempate — o de cima vence)
1. **Verdade da marca antes do clichê de IA** — O rosto é o monograma oficial Sintetica (A+T+i) nascido das três barras; proibido robô, cérebro, circuito, neon descontrolado ou azul elétrico. A estrela nunca substitui o monograma.
2. **Caminho real dos dados antes de ilustração figurativa** — As conexões e nós do A2A refletem o trajeto exato (Vega ↔ API ↔ Supabase ↔ Grok Bot ↔ Ferramentas). Quem olha a tela entende para onde o dado foi e onde está o gargalo.
3. **Informação antes de brincadeira** — O status do sistema, erros e pedidos de decisão humana vêm primeiro, claros e acessíveis. A camada garra é uma homenagem interna leve, que se cala imediatamente em erros críticos ou modo sério.
4. **Desempenho e leveza de site de ponta** — Animações desenhadas à mão em SVG e Canvas 2D; 60 fps medidos; pausa automática fora de vista ou aba oculta; carga inicial do pacote ≤ 35 KB gz; sem bibliotecas pesadas de animação.
5. **Acessibilidade como piso** — Todo elemento visual decorativo possui `aria-hidden="true"` acompanhado de lista ou tabela com dados semânticos completos equivalentes. Teclado completo em abas e nós; movimento reduzido sem perda de sentido.

> Exemplo de desempate: se a animação do golpe da garra (P3) conflitar com o foco em um erro ou preferência de movimento reduzido (P5/P3), o golpe se recolhe para um lampejo estático e a informação de erro tem prioridade absoluta.

## 4. Métrica de sucesso
- 60 fps estáveis no núcleo, mapa e abertura em hardware mediano.
- 0 violações `serious` ou `critical` no teste axe em todas as abas.
- 0 px de transbordamento horizontal de 320 px a 1440 px.
- 100% de testes de lógica e integração verdes.

## 5. Fora de escopo
- Nada de material protegido por direitos da Capcom (sprites, áudios, músicas, fontes ou capturas do jogo Street Fighter).
- Nenhum logo ou SVG gerado por IA (toda geometria é código matemático puro baseado no `Emblem`).
- Não alterar regras contratuais sem consentimento explícito.

## 6. Direção visual (decisões duráveis)
- **Tom**: Brutalismo técnico refinado, editorial escuro contido, precisão cirúrgica de engenharia.
- **Cor de marca**: Fundo preto técnico `#000000` / `#0a0a0c`, Branco `#F4F3F0` (a pessoa), Lilás `#B1AAE4` (o Vega / a máquina), Bronze `--warm` `#c9a38a` (decisão humana), Vermelho `--danger` `#f87171` (erro).
- **Assinatura visual**: Monograma vivo de cinco traços (A+T+i), máscara minimalista de traço único com corte diagonal, assinatura V≡GΛ.
- **Tipografia**: Archivo (eixo de largura) para títulos e assinatura; JetBrains Mono para dados técnicos, latências, pulsos e falas de terminal.
- **Grade**: Contêiner fluido máximo 1520px, abas semânticas no topo, painéis de densidade ajustada.
- **Movimento**: Curvas `--easing-fluid` (`cubic-bezier(0.16, 1, 0.3, 1)`), transições de 200–600ms, respeito rigoroso a `prefers-reduced-motion`.

## 7. Registro de mudanças
| Data | Mudança | Motivo |
|---|---|---|
| 2026-10-28 | Criação inicial B8-2 | Alinhamento do Vega ao nível de design do site da Sintetica v2 |
