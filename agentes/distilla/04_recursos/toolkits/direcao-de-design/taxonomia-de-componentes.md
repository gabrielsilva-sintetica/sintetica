# Taxonomia de componentes — do primitivo ao template

> Vocabulário comum para pessoas e agentes. Baseado na especificação aberta do components.build (distribuída como skill
> `building-components` no Kokonut UI, MIT) [LIDO: doc 33], com exemplos deste repositório. Conceito-mãe:
> [46 — sistema de design](../../../03_conhecimento/design/conceitos/46-sistema-de-design.md).

| Nível | O que é | Expectativas | Exemplos no repositório |
|---|---|---|---|
| **Primitivo** | comportamento e acessibilidade **sem estilo** (foco, teclado, ARIA, portal, medida) | sem estilo; uma responsabilidade; a11y completa do papel; muda pouco | `05_terceiros/repos_ref/base-ui`, `05_terceiros/repos_ref/react-spectrum` (React Aria), `05_terceiros/repos_ref/ark-ui`, Radix (dentro de `shadcn-ui`) |
| **Componente** | unidade reutilizável **com estilo** sobre primitivos | API clara (controlado e não controlado); estilo padrão sobrescrevível por classe/token/slot; teclado e leitor de tela herdados; composição (children/slots) | `05_terceiros/repos_ref/shadcn-ui`, `05_terceiros/repos_ref/heroui`, Intent UI e Nuxt UI (doc 33) |
| **Padrão** | composição que resolve um problema de UX | descreve comportamento, a11y, mapa de teclado e **modos de falha** | confirmar ação destrutiva, validação inline ([tópico 23](../../../03_conhecimento/topicos/23-formularios-e-upload.md)), busca com sugestão, UI otimista |
| **Bloco** | composição opinativa e pronta para um caso concreto | troca generalidade por velocidade; conteúdo de exemplo | tabela de preços, herói, rodapé (`05_terceiros/repos_ref/kibo-ui`, `05_terceiros/repos_ref/reui`, shadcnblocks, Tailark — doc 17) |
| **Página** | blocos montados para uma rota | — | templates de landing (doc 15) |
| **Template** | projeto inicial completo | — | `05_terceiros/repos_ref/saas-starter`, `05_terceiros/repos_ref/next-saas-stripe-starter`, `04_recursos/starter_kit/` |
| **Utilitário** | função ou hook sem UI (`cn`, `useMediaQuery`) | — | `tailwind-merge`, `class-variance-authority` |

## Princípios (do mesmo documento, em palavras próprias)
1. **Composição antes de herança** — componentes que se encaixam por props, slots e filhos.
2. **Acessível por padrão** — HTML semântico, ARIA só quando precisa, teclado e foco resolvidos.
3. **Personalizável** — tokens, classes e variáveis; nada de estilo travado.
4. **Leve** — sem dependência grande para um caso raro; virtualização opcional.
5. **Transparente** — código legível e do projeto (modelo "copiar e colar" do registry).
6. **Documentado** — propósito, props, exemplo, notas de acessibilidade.

## Como usar com a malha de design
- Ao escolher componente, pergunte **qual relação de Gestalt** você quer (ver tabela de sobreposições em
  [11 — Gestalt](../../../03_conhecimento/design/conceitos/11-gestalt.md)) e **qual nível de ênfase** ele carrega
  ([08](../../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md)).
- Componente de vitrine (efeito animado) entra como **bloco**, nunca como primitivo: precisa passar por tokens e por
  movimento reduzido ([18](../../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md)).
