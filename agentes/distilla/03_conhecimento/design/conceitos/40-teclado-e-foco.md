---
id: teclado-e-foco
titulo: "Acessibilidade: teclado e foco"
familia: qualidade
grupo: acessibilidade
pergunta: "dá para fazer tudo só com o teclado, vendo sempre onde se está?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "WCAG 2.2, 2.4.11 Focus Not Obscured (Minimum), w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum — 2026-10-28"
  - "WCAG 2.2, 2.4.13 Focus Appearance, w3.org/WAI/WCAG22/Understanding/focus-appearance — 2026-10-28"
  - "GOV.UK Design System, Focus states, design-system.service.gov.uk/get-started/focus-states — 2026-10-28"
  - "tópico 16 (pular, :focus-visible, Esc) e tópico 06 (menu e cabeçalho) — 2026-10-01"
  - "doc 13 §1 (dialog nativo, inert, trap, restauração de foco; alertdialog sem Esc) — 2026-10-01"
  - "doc 24 Y07 (teste de teclado) — 2026-10-23"
  - "doc 31 R09 e R11 (teclado com zoom 200–300%; teclado em tudo) — 2026-10-24"
  - "tópico 36 passos 13 e 15 (pular para alvo existente; atalho de tecla única desligável) — 2026-10-23"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, 1º e 2º Tab (alvo, contorno) em 14 páginas, 1440 e 375 px — 2026-10-28"
medidas:
  - "1º Tab = pular para o conteúdo, visível, levando a um id existente | teclado, medir-qualidade-layout.py (foco_tab) | tópico 16"
  - "indicador de foco ≥ 2 px de contorno com contraste ≥ 3:1 entre focado e não focado | DevTools, verificador de contraste | WCAG 2.4.13"
  - "0 elementos focados totalmente cobertos por barra fixa | percorrer com Tab | WCAG 2.4.11"
  - "100% das ações alcançáveis e operáveis por teclado; Esc fecha o que abriu e o foco volta ao gatilho | teste manual | doc 13 §1"
topicos: [16, 06, 13, 36]
docs: [13, 24, 31]
repos: [focus-trap, a11y-dialog, aria-practices, cmdk]
vm: []
ferramentas: [medir-qualidade-layout.py]
toolkits: []
starter_kit: [vanilla]
links: [acessibilidade.md]
mcp: [@playwright/mcp]
conceitos: [semantica-e-nomes, estabilidade-visual, preferencias-do-usuario, melhoria-progressiva, toque-e-modos-de-entrada]
tensoes: []
---

# 40 — Acessibilidade: teclado e foco

## Em uma frase
Tudo o que o mouse faz, o teclado faz, na ordem em que a tela se lê; o foco é sempre visível, nunca fica escondido
atrás de uma barra fixa e volta para onde estava quando algo se fecha.

## Quando importa e quando não usar
- Sempre; pesa mais em menu, modal, gaveta, carrossel, abas, tabela com ação, paleta de comandos e formulário longo.
- Sinais: `outline: none` sem substituto; foco que some atrás do cabeçalho fixo ou do banner; modal que deixa o Tab fugir
  para a página de trás; Esc que não fecha; foco que vai para o topo ao fechar; atalho de uma tecla sem desligar.
- Teclado não é só "usuário de teclado": leitor de tela, acionador e voz chegam como teclado (doc 31 R11).

## O que a evidência diz
- [LIDO 2026-10-28: WCAG 2.4.11, AA] O componente focado não pode ficar **totalmente** escondido por conteúdo do autor
  (cabeçalho ou rodapé fixo, banner de cookies). Passa com `scroll-padding` (técnica C43), banner modal ou aviso que
  fecha ao perder o foco.
- [LIDO 2026-10-28: WCAG 2.4.13, AAA] Indicador com área ≥ a de um perímetro de 2 px do componente e contraste ≥ 3:1 entre
  o estado focado e o não focado; um contorno sólido de 2 px é o caminho mais simples. (2.4.7 Foco visível é AA.)
- [LIDO 2026-10-28: GOV.UK, Focus states] Foco amarelo com borda inferior preta grossa, desenhado para passar 1.4.11
  (3:1) sobre qualquer fundo do GOV.UK: o amarelo contrasta com fundo escuro, o preto com o claro.
- [LIDO 2026-10-01: doc 13 §1] Modal: `<dialog>.showModal()` (prende o foco e põe o resto inerte) ou `inert` no resto;
  Esc fecha (menos `alertdialog`); foco volta ao gatilho. Menu do tipo "revelar" é outra coisa: Esc fecha e o foco
  volta ao botão.
- [LIDO 2026-10-24: doc 31 R09, R11] Testar teclado também com zoom de 200–300% e em cada ponto de quebra; o menu do
  celular "quase sempre" quebra.
- [OBSERVADO 2026-10-23: tópico 36 passo 15] Atalho de tecla única só com opção de desligar (Jira; WCAG 2.1.4).

## Regras de decisão
- **1º Tab = "pular para o conteúdo"**, visível ao receber foco, levando a um `id` existente (tópico 16; tópico 36 passo 13).
- **Foco com contorno ≥ 2 px e contraste ≥ 3:1** entre focado e não focado (WCAG 2.4.13); offset 2–4 px (tópico 16).
  Nunca `outline: none` sem substituto.
- **Barra fixa → `scroll-padding-top/bottom` igual à altura dela**; 0 foco totalmente coberto (WCAG 2.4.11).
- **Modal = `<dialog>` + `showModal()`**; ao fechar, foco volta ao gatilho; Esc fecha, exceto `alertdialog` (doc 13 §1).
- **Ordem de Tab = ordem visual**: `tabindex` > 0 nunca; reordenar com CSS (`order`, grid) só se a ordem do DOM
  continuar fazendo sentido (tópico 16).
- **Atalho de 1 tecla só com opção de desligar ou remapear** (WCAG 2.1.4; tópico 36 passo 15).
- **Teste com teclado a 100%, 200% de zoom e a 375 px** antes de entregar (doc 31 R09).

## Como vira interface
```css
:focus-visible { outline: 2px solid var(--cor-foco); outline-offset: 3px; }
html { scroll-padding-top: var(--altura-cabecalho-fixo); }
.pular { position: fixed; top: -100%; } .pular:focus { top: 0; }
```
```html
<button commandfor="dlg" command="show-modal">Excluir pedido 123</button>
<dialog id="dlg"><form method="dialog">…<button>Cancelar</button></form></dialog>
```

## Tokens e componentes
- Tokens: `--cor-foco` (testada contra todos os fundos do tema, 3:1), `--largura-foco: 2px`, `--afastamento-foco: 3px`,
  `--altura-cabecalho-fixo`.
- Componentes: `Pular`, `Dialogo` (nativo), `Gaveta` (dialog lateral), `Menu` (`<details>` ou disclosure com Esc),
  `PaletaDeComandos` (anunciada por botão visível).
- Peças: [tópico 16](../../topicos/16-acessibilidade-base.md), [tópico 06](../../topicos/06-nav-header-menu-mobile.md),
  [tópico 13](../../topicos/13-transicoes-de-pagina.md) (foco ao trocar de página); `04_recursos/ferramentas/medir-qualidade-layout.py`
  (1º e 2º Tab em lote); MCP `@playwright/mcp` (percorrer com Tab num navegador controlado); referências **não clonadas
  nesta máquina**: [focus-trap](https://github.com/focus-trap/focus-trap), [a11y-dialog](https://github.com/KittyGiraudel/a11y-dialog),
  [aria-practices](https://github.com/w3c/aria-practices) (padrões de teclado por widget),
  [cmdk](https://github.com/pacocoursey/cmdk) (paleta de comandos).

## Piso técnico
- Controles nativos: foco e teclado de graça; `div` clicável não.
- `<dialog>` e `popover` gerenciam foco e fundo sem biblioteca e funcionam com CSP estrita.
- Transição de foco respeita movimento reduzido ([41](41-preferencias-do-usuario.md)).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] Primeiro e segundo Tab na página inicial:

| Marca | 1º Tab | Indicador medido |
|---|---|---|
| GitHub | "Skip to content" → `#main-content` | contorno 2 px |
| Shopify | "Pular para o conteúdo" → `#main` | contorno 3 px |
| Linear | "Skip to content" → `#skip-nav` | contorno 1 px (abaixo dos 2 px do 2.4.13) |
| Vercel | "Skip to content" | sombra (sem contorno) no pular; 2 px no logo |
| Stripe | logo | contorno 3 px |
| Apple | logo | contorno 2 px |
| GOV.UK | "Accept additional cookies" (banner antes do pular, por desenho) | contorno 3 px + sombra |
| Figma | "Ir para o conteúdo principal" → `#main` | contorno 2 px tracejado |
| IBM | "Skip to content" → `#main-content` | nenhum contorno nem sombra medidos |
| Mercado Livre | "Pular para o conteúdo" (1440 px); no celular, a faixa "Abrir app" vem antes | sombra |
| Notion | troca de idioma | contorno 2 px |
| Nubank | logo | contorno 1 px (padrão do navegador) |

- Leitura: 7 de 12 começam pelo "pular" (no desktop); a IBM não mostra indicador medível no 1º Tab (risco para 2.4.7);
  Linear e Nubank usam 1 px (passam 2.4.7, ficam abaixo do 2.4.13).
- [LIDO 2026-10-28: GOV.UK, Focus states] O amarelo + preto do GOV.UK é a referência de foco que passa em qualquer fundo.
- [OBSERVADO 2026-10-23: tópico 36 passo 13] Slack aponta o "pular" para um alvo vazio; só 9 de 20 sites de tecnologia
  funcionam.

## Como medir
1. Tab do início ao fim a 1440 e 375 px e com zoom 200%: ordem, foco visível, nada escondido, Esc e retorno do foco.
2. Contraste do indicador contra o fundo e entre os estados (verificador de contraste); espessura ≥ 2 px.
3. Em lote: `medir-qualidade-layout.py` (`foco_tab`); automação com `@playwright/mcp` pressionando Tab.

## Treino
1. Faça a gravação do percurso com Tab de um site real e liste cada parada errada (ordem, invisível, coberta).
2. Corrija um cabeçalho fixo que cobre o foco só com `scroll-padding-top`.
3. Troque um modal com JS próprio por `<dialog>` e prove: foco preso, Esc fecha, foco volta ao botão.

## Tensões e erros comuns
- Marca × foco: anel de foco "feio" removido pelo design; troque por um anel da marca com 3:1, não por nada.
- Banner fixo × foco (ver [36](36-estabilidade-visual.md)); carrossel com slides clonados focáveis.
- `tabindex="0"` em elemento não interativo; `aria-hidden` em elemento focável (tópico 16).

## Onde aplicar
- **Landing:** pular, menu por teclado, foco da marca.
- **Loja:** filtros, galeria e carrinho por teclado; gaveta como `<dialog>`.
- **SaaS/painel:** atalhos escritos ao lado da ação e desligáveis; foco preservado ao atualizar a tabela.
- **App web:** paleta de comandos anunciada por botão; foco gerido na troca de rota.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [16](../../topicos/16-acessibilidade-base.md) · [06](../../topicos/06-nav-header-menu-mobile.md) · [13](../../topicos/13-transicoes-de-pagina.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [13](../../../02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [focus-trap](https://github.com/focus-trap/focus-trap) · [a11y-dialog](https://github.com/KittyGiraudel/a11y-dialog) · [aria-practices](https://github.com/w3c/aria-practices) · [cmdk](https://github.com/pacocoursey/cmdk)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [acessibilidade.md](../../../04_recursos/links/acessibilidade.md)
- **MCPs:** [@playwright/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Acessibilidade: semântica, estrutura e nomes](39-semantica-e-nomes.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md)
- **Quem aponta para cá:** [Toque e modos de entrada](33-toque-e-modos-de-entrada.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Acessibilidade: semântica, estrutura e nomes](39-semantica-e-nomes.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md)
<!-- ligacoes:fim -->
