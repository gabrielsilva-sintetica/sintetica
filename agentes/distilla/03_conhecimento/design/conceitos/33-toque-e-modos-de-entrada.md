---
id: toque-e-modos-de-entrada
titulo: "Toque e modos de entrada (dedo, mouse, teclado, voz)"
familia: ux
grupo: entrada
pergunta: "cada controle funciona bem com o dedo, o mouse, o teclado e a voz — no tamanho, no lugar e no gesto?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "W3C, WCAG 2.2 Understanding 2.5.8 Target Size (Minimum) (24×24 CSS px ou espaçamento com círculo de 24 px), w3.org/WAI/WCAG22/Understanding/target-size-minimum — 2026-10-28"
  - "Apple HIG, Accessibility (versão JSON: controle padrão 44×44 pt e mínimo 28×28 pt no iOS; ~12 pt de folga com borda, ~24 pt sem) — 2026-10-28"
  - "Google, Android Accessibility Help: Touch target size (48×48 dp ≈ 9 mm; ≥ 8 dp entre alvos), support.google.com/accessibility/android/answer/7101858 — 2026-10-28"
  - "S. Hoober, How Do Users Really Hold Mobile Devices? (UXmatters, 2013-02-18; 1.333 observações; 49% uma mão, 36% aninhado, 15% duas mãos) — 2026-10-28"
  - "MDN, @media pointer (coarse, fine, none; any-pointer), developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer — 2026-10-28"
  - "NN/g, P. Laubheimer, Breadcrumbs (alvo de toque ≥ 1 cm) — 2026-10-28"
  - "doc 31 R30 (Fitts no toque; centro é a área mais precisa; pesquisa de Hoober) — 2026-10-24"
  - "doc 21 W14 (hover com atraso 300–500 ms) e doc 24 Y06–Y07 (voz, VoiceOver, teclado) — 2026-10-23"
  - "doc 18 V10 (rótulo inteiro clicável), V19 (testar no aparelho real), V24 (arrastar precisa de alternativa) — 2026-10-23"
  - "tópico 35 passo 4 (alvo ≥ 44 px no celular, touch-action) e tópico 24 (zoom travado) — 2026-10-23"
medidas:
  - "alvos ≥ 24×24 CSS px ou com espaçamento equivalente (AA); controles principais no toque ≥ 44×44 | DevTools (box model) ou axe | WCAG 2.5.8, Apple HIG"
  - "≥ 8 px entre alvos de toque vizinhos | DevTools | Android Accessibility Help"
  - "0 ações só por hover ou só por gesto (arrastar, deslizar) sem alternativa por clique | teste manual | WCAG 2.5.7, 2.5.1"
  - "zoom não travado: viewport sem user-scalable=no; texto a 200% sem perda | DevTools + aparelho | tópico 24, WCAG 1.4.4"
  - "teste de teclado de 1 minuto: 100% alcançável com foco visível | teclado | doc 24 Y07"
topicos: [35, 24, 16, 06]
docs: [18, 21, 24, 31]
repos: [aria-practices, react-spectrum]
vm: []
ferramentas: []
toolkits: []
starter_kit: [nextjs, vanilla]
links: [acessibilidade.md, css-e-layout.md]
mcp: [chrome-devtools-mcp]
conceitos: [acoes-e-affordance, formularios, gestalt, densidade, teclado-e-foco]
tensoes: []
---

# 33 — Toque e modos de entrada

## Em uma frase
A mesma interface é usada com dedo impreciso, mouse fino, teclado, voz e leitor de tela: alvos grandes e afastados no
toque, nada que só funcione passando o mouse ou fazendo um gesto, e as ações principais onde a mão alcança e acerta.

## Quando importa e quando não usar
- Importa em todo site e app usado no celular (quase todos), em painéis com tabela e ícones pequenos, em mapas,
  carrosséis e listas com arrastar.
- Sinais: ícones de 16 px colados; toque que pega o vizinho; menu que só abre com hover; reordenar só arrastando; zoom
  bloqueado; carrossel só por deslizar; campo que dá zoom automático no iOS.
- O **tamanho visual** não precisa crescer: a área clicável pode ser maior que o desenho. Em desktop denso com mouse,
  alvos menores são aceitáveis (Apple: mínimo de 20×20 pt no macOS) — desde que o toque também seja atendido.

## O que a evidência diz
- [LIDO 2026-10-28: WCAG 2.2, 2.5.8] Nível AA: alvo de ponteiro ≥ 24×24 CSS px; alvo menor passa se um círculo de 24 px
  centrado nele não cruza outro alvo nem o círculo de outro; exceções: controle equivalente na página, alvo dentro de
  texto, controle do navegador sem estilo, essencial. Para controles importantes, considerar o 2.5.5 (reforçado).
- [LIDO 2026-10-28: Apple HIG, Accessibility] Tamanho padrão × mínimo: iOS/iPadOS 44×44 pt × 28×28 pt; macOS 28×28 ×
  20×20; visionOS 60×60 × 28×28; folga de ~12 pt em volta de controle com borda e ~24 pt em volta do que não tem.
- [LIDO 2026-10-28: Google, Android Accessibility Help] Alvo ≥ 48×48 dp (≈ 9 mm em qualquer tela), separado por ≥ 8 dp.
- [LIDO 2026-10-28: NN/g, Breadcrumbs] Alvo de toque com pelo menos 1 cm × 1 cm.
- [LIDO 2026-10-28: Hoober, UXmatters 2013-02-18] 1.333 observações (780 tocando a tela): 49% uma mão, 36% aninhado
  (segura com uma, aponta com a outra), 15% duas mãos — a pegada muda; não desenhe só para o polegar.
- [LIDO 2026-10-24: doc 31 R30] O centro da tela é a área mais tocada e precisa; ações principais no centro, secundárias
  nas bordas, cantos para o raro. O vídeo diz que o tamanho do dedo "não importa" [NÃO CONFIRMADO 2026-10-24: contraria
  WCAG e as plataformas].
- [LIDO 2026-10-28: MDN, pointer] `pointer: coarse` = dedo; `fine` = mouse; `none` = sem ponteiro; `any-pointer` para
  aparelhos híbridos (notebook com tela de toque).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 21 W14] Baymard: menu por hover precisa de atraso de 300–500 ms; no toque não há
  hover.
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 24 Y06] Apple: no controle por voz, o nome falado é o rótulo — tudo que responde a
  toque precisa de nome acessível; teste usando só voz.
- [LIDO 2026-10-23: doc 18 V24] Friedman: arrastar e soltar precisa de alternativa por controle (WCAG 2.2); movimentos
  finos são difíceis para quem tem 60 anos ou mais.
- [LIDO 2026-10-23: doc 18 V19] Una Kravets: testar no aparelho real, não só no DevTools.

## Regras de decisão
- **Mínimo AA:** todo alvo ≥ 24×24 CSS px ou com espaçamento equivalente (WCAG 2.5.8, [LIDO 2026-10-28]).
- **Toque (`pointer: coarse`):** controles principais ≥ 44×44 px (Apple HIG: 44×44 pt padrão no iOS) — 48 px se o
  público é Android-first (Android: 48×48 dp) [LIDO 2026-10-28].
- **Espaço entre alvos** ≥ 8 px (Android, [LIDO 2026-10-28]); controle sem borda pede mais folga (Apple HIG: ~24 pt).
- **Área > desenho:** ícone de 20 px dentro de botão de 44 px; rótulo inteiro clicável em checkbox e rádio (doc 18
  V10, NN/g).
- **Sem hover obrigatório:** 0 conteúdo ou ação só por hover; menu por hover com atraso de 300–500 ms e também por
  clique ([SEM TRANSCRIÇÃO 2026-10-23: doc 21 W14]; NN/g Menu-Design em [25](25-arquitetura-de-informacao-e-navegacao.md)).
- **Gesto tem alternativa:** arrastar → botões "subir/descer" ou menu (WCAG 2.5.7); deslizar → botões (WCAG 2.5.1).
- **Lugar:** ação principal no centro ou no fluxo do conteúdo; destrutivo longe da primária; nada crítico nos cantos
  [LIDO 2026-10-24: doc 31 R30] [INFERÊNCIA 2026-10-28: aplicação a web].
- **Zoom nunca travado:** sem `user-scalable=no`/`maximum-scale`; campos com `font-size` ≥ 16 px no celular para o iOS
  não dar zoom (tópico 24; WCAG 1.4.4).
- **Teclado e voz:** 100% alcançável por teclado com foco visível; nome acessível igual ao texto visível (WCAG 2.5.3).

## Como vira interface
```css
/* área de toque maior que o desenho, só onde o ponteiro é grosso */
@media (pointer: coarse) {
  .icone-botao { min-inline-size: 44px; min-block-size: 44px; }
  .lista-acoes { gap: 8px; }
}
a, button, summary, label, input, select, textarea { touch-action: manipulation; } /* sem atraso de duplo toque */
@media (max-width: 767px) { input, select, textarea { font-size: 16px; } }          /* sem zoom automático no iOS */
```
- Viewport: `<meta name="viewport" content="width=device-width, initial-scale=1">` (sem travar zoom; tópico 24).
- Reordenar: botões "Mover para cima/baixo" ao lado do pegador de arrastar.
- Carrossel: botões anterior/próximo e `scroll-snap`; nada só por gesto.
- Hover como melhoria: `@media (hover: hover)` para pré-visualização; clique sempre funciona.

## Tokens e componentes
- Tokens: `--alvo-min` (24 px), `--alvo-toque` (44 px), `--folga-alvos` (8 px); aplicados por `pointer: coarse`.
- Componentes: `BotaoIcone` (área ≥ alvo), `ItemDeLista` com área inteira tocável, `Reordenavel` com botões.
- Peças do repositório e para quê: [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passo 4 (alvo
  ≥ 44 px no celular, `touch-action`); [tópico 24](../../topicos/24-anti-padroes-ux-preloader-cursor-zoom.md) (zoom
  travado, cursor custom só com ponteiro fino); [tópico 16](../../topicos/16-acessibilidade-base.md) (teclado e foco);
  [tópico 06](../../topicos/06-nav-header-menu-mobile.md) (menu móvel); `04_recursos/starter_kit/nextjs` e `04_recursos/starter_kit/vanilla`;
  [aria-practices](https://github.com/w3c/aria-practices) (teclado por padrão de componente) e
  [react-spectrum](https://github.com/adobe/react-spectrum) (interações unificadas de toque, mouse e teclado) — no
  `05_terceiros/repos_ref/MANIFESTO.md`; não clonados nesta máquina.

## Piso técnico
- WCAG 2.5.8 (24 px, AA), 2.5.7 (arrastar com alternativa), 2.5.1 (gestos), 2.5.3 (rótulo no nome), 2.1.1 (teclado),
  1.4.4 (zoom 200%), 1.4.13 (conteúdo de hover dispensável e persistente).
- Tudo em CSS (media queries de ponteiro); sem JS para tamanho de alvo.

## Evidência de mercado
- [LIDO 2026-10-28: Apple HIG, Accessibility] **Apple**: 44×44 pt padrão e 28×28 pt mínimo no iOS; 12–24 pt de folga.
- [LIDO 2026-10-28: Google, Android Accessibility Help] **Google/Android**: 48×48 dp (≈ 9 mm) e ≥ 8 dp entre alvos.
- [LIDO 2026-10-28: WCAG 2.2, 2.5.8] **W3C**: 24×24 CSS px como piso AA, com a regra do círculo de 24 px.
- [LIDO 2026-10-28: Hoober 2013] Pegadas reais (49% / 36% / 15%) em 1.333 observações.
- [LIDO 2026-10-28: NN/g, Breadcrumbs] Migalhas apertadas no celular falham no toque (alvo ≥ 1 cm).

## Como medir
1. DevTools/`chrome-devtools-mcp` a 375 px: liste botões, links e ícones com caixa < 24×24 e sem folga; limiar 0. No
   celular, controles principais ≥ 44 px.
2. axe (regra de target size) e leitura do 2.5.8 nos casos de exceção.
3. Teste sem mouse (doc 24 Y07) e só com voz (Voice Control/Acesso por Voz): tudo alcançável e nomeado.
4. Aparelho real, uma mão e aninhado: toques errados em 5 tarefas; limiar 0 toques no vizinho destrutivo
   [INFERÊNCIA 2026-10-28].
5. Zoom: pinch e 200% — nada travado nem cortado.

## Treino
1. Audite uma barra de ícones de um painel a 375 px; entregue a lista de alvos < 24 px e a correção só com área
   (sem mudar o desenho).
2. Troque um "arrastar para reordenar" por pegador + botões; teste com teclado e voz.
3. Remova `user-scalable=no` de uma página e corrija o zoom automático dos campos no iOS.

## Tensões e erros comuns
- **Densidade × alvo:** painel denso para mouse com alvos de 24 px; com `pointer: coarse`, cresce (doc 24 Y17; família
  layout, frente B).
- **Zona do polegar como dogma:** a pegada muda; centro e fluxo valem mais (Hoober; doc 31 R30).
- Cursor custom que esconde o nativo (tópico 24); hover card sem foco.
- Testar só no DevTools: a precisão do dedo real não aparece (doc 18 V19).

## Onde aplicar
- **Landing:** CTA ≥ 44 px no celular; menu por toque.
- **Loja:** variantes (tamanho, cor) com alvos grandes e afastados; galeria com botões, não só deslizar.
- **SaaS/painel:** ícones de linha com área ≥ 24 px (≥ 44 no toque); reordenar com botões.
- **App:** ação principal no fluxo do conteúdo; destrutivo longe; voz e teclado testados.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [24](../../topicos/24-anti-padroes-ux-preloader-cursor-zoom.md) · [16](../../topicos/16-acessibilidade-base.md) · [06](../../topicos/06-nav-header-menu-mobile.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [aria-practices](https://github.com/w3c/aria-practices) · [react-spectrum](https://github.com/adobe/react-spectrum)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs) · [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [acessibilidade.md](../../../04_recursos/links/acessibilidade.md) · [css-e-layout.md](../../../04_recursos/links/css-e-layout.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Ações e affordance](27-acoes-e-affordance.md) · [Formulários](28-formularios.md) · [Gestalt](11-gestalt.md) · [Densidade de informação](21-densidade.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md)
- **Quem aponta para cá:** [Gestalt](11-gestalt.md) · [Densidade de informação](21-densidade.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Formulários](28-formularios.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md)
<!-- ligacoes:fim -->
