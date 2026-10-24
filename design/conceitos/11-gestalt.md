---
id: gestalt
titulo: "Gestalt (proximidade, similaridade, continuidade, fechamento, figura/fundo, simetria)"
familia: percepcao
fontes:
  - "bc: 3.3 Proximity and the Gestalt Theory of Visual Relationships (six principles)"
topicos: [06, 23, 35, 04]
docs: [18, 21, 24, 33, 31]
repos: [aria-practices, conform, tanstack-form, react-spectrum, base-ui]
vm: [nuxt/ui, chakra-ui/chakra-ui]
ferramentas: [auditoria-botoes-campos.py]
toolkits: []
conceitos: [espaco-negativo, alinhamento, ritmo-e-repeticao, elementos-de-forma, hierarquia]
---

# 11 — Gestalt

## Em uma frase
O cérebro agrupa sozinho o que está perto, o que se parece, o que segue uma linha e o que forma uma figura fechada;
a interface pode trabalhar a favor disso (de graça) ou contra (e aí precisa de bordas, rótulos e instruções).

## O que a apostila diz (palavras próprias) [LIDO: BCcampus §3.3]
Teoria dos anos 1920 (Wertheimer, Köhler, Koffka): a mente busca organizar o que vê. Seis princípios:
1. **Similaridade** — o que tem forma, cor, tamanho ou textura parecidos é lido como grupo.
2. **Continuidade** — o olho segue um caminho contínuo e continua além do fim do quadro.
3. **Fechamento** — a mente completa formas incompletas, se houver pista suficiente.
4. **Proximidade** — o que está perto parece relacionado, seja qual for a forma.
5. **Figura/fundo** — positivo e negativo lidos como dois planos (ver [03](03-espaco-negativo.md)).
6. **Simetria e ordem** — composição desordenada faz o leitor gastar esforço reordenando em vez de ler.

## Como vira web
| Princípio | Onde aparece na interface | Implementação |
|---|---|---|
| proximidade | rótulo colado ao **seu** campo, longe do campo anterior; título perto do conteúdo que abre | `gap` menor dentro do grupo que entre grupos; `fieldset` |
| similaridade | todos os links com o mesmo tratamento; ações do mesmo nível com a mesma variante | tokens e variantes de componente |
| continuidade | linha do tempo, passos de um assistente, carrossel que "vaza" um cartão na borda | `Stepper`, `scroll-snap`, cartão parcial visível |
| fechamento | ícones com traço aberto, logotipos, indicador de progresso circular | SVG |
| figura/fundo | modal sobre fundo escurecido; menu sobre a página | `<dialog>` + `::backdrop`, `popover` |
| simetria/ordem | grade estável, ordem previsível de ações (primária sempre no mesmo lado) | grid, convenção de layout |

## Tokens e componentes
- Seleção de componente pelo agrupamento que se quer: o guia do Nuxt UI escolhe entre `Modal` (bloqueia, foco),
  `Slideover` (painel lateral, menos interrupção), `Drawer` (folha de baixo no celular), `Popover` (preso ao gatilho,
  sem fundo) e `Tooltip` (só dica) — cada um é uma relação figura/fundo diferente [LIDO: doc 33].
- `RadioGroup` visível × `Select`: com poucas opções, ver todas juntas (proximidade + similaridade) ajuda a comparar.

## No repositório
- Formulários: [tópico 23](../../topicos/23-formularios-e-upload.md) e [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
  (`repos_ref/conform`, `repos_ref/tanstack-form`); navegação e menu: [tópico 06](../../topicos/06-nav-header-menu-mobile.md).
- Padrões de teclado e foco para cada relação figura/fundo: `repos_ref/aria-practices`, `repos_ref/react-spectrum`,
  `repos_ref/base-ui`.
- Vídeos de UX sobre agrupamento e formulários: docs 18, 21 e 24.

## Observado em sites [MEDIDO: doc 29]
- **Serpentine** e **MASP** marcam cada cartão (ou cada rede social) como h1: a similaridade visual existe, mas a
  estrutura diz "6 assuntos principais" — o agrupamento visual e o semântico divergem.
- **A24**: 22 `<header>` (um por cartão) — agrupamento explícito na marcação.

## Como medir
- Teste do borrão: desfoque o print (8–12 px). Os grupos ainda aparecem? Se não, o agrupamento dependia de texto.
- Medir `gap` entre rótulo e campo × entre campos: o primeiro deve ser claramente menor.

## Treino
1. Pegue um formulário com espaçamento uniforme e reorganize só os espaços (sem bordas) para formar grupos.
2. Desenhe o mesmo menu com e sem bordas entre itens; qual princípio está fazendo o trabalho?

## Tensões e erros comuns
- Borda em tudo para "agrupar": é usar plano onde bastava proximidade.
- Ações destrutivas perto da ação principal: proximidade sugere parentesco que não existe.

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Formulários da área logada: rótulo colado ao campo, grupos por `fieldset` e espaço; ação destrutiva afastada da primária;
painel lateral (`Slideover`) para detalhe sem perder o contexto da lista.
