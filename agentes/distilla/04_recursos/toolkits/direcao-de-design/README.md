# Toolkit — direção de design (brief, espinha de tokens e revisão por conceito)

> Sobe para: [04_recursos/toolkits/](../README.md).

```
criado em:  2026-10-24, rodada 7 (docs 33 e 34)
para quê:   antes de codar uma tela, fixar propósito, princípios e tokens em arquivo; depois, revisar o resultado
            pelos 17 conceitos de design gráfico de 03_conhecimento/design/ — o mesmo processo para pessoa, Claude Code ou Antigravity
herda de:   padrão `.ui-craft/` do SmoothUI (brief.md + tokens.md; MIT) e taxonomia do components.build (copiada nos
            skills do Kokonut UI); reescritos em PT-BR e ligados à malha 03_conhecimento/design/ deste repositório
estado:     modelos e skill [ESCRITOS]; skill [NÃO TESTADA] num projeto real ainda
```

## O que tem aqui

| Arquivo | Para quê | Conceitos |
|---|---|---|
| [brief-de-design.md](brief-de-design.md) | modelo de brief: propósito, usuário, **princípios em ordem de desempate**, métrica, fora de escopo, direção visual datada | [16](../../../03_conhecimento/design/conceitos/16-processo-e-brief.md), [17](../../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md) |
| [espinha-de-tokens.md](espinha-de-tokens.md) | auditoria por camada (neutros, marca, semântica, espaço, raio, tipo, sombra, movimento, z-index) + decisões | [02](../../../03_conhecimento/design/conceitos/02-cor.md), [05](../../../03_conhecimento/design/conceitos/05-tipografia.md), [10](../../../03_conhecimento/design/conceitos/10-escala-e-proporcao.md), [46](../../../03_conhecimento/design/conceitos/46-sistema-de-design.md) |
| [taxonomia-de-componentes.md](taxonomia-de-componentes.md) | primitivo → componente → padrão → bloco → página → template, com exemplos do repositório | [46](../../../03_conhecimento/design/conceitos/46-sistema-de-design.md) |
| [skills/revisao-de-design/SKILL.md](skills/revisao-de-design/SKILL.md) | skill de agente: revisa uma tela ou PR pelos conceitos, com detector e checklist, e devolve "achado → conceito → correção" | todos |

## Como usar

1. **Antes de codar**: copie `brief-de-design.md` e `espinha-de-tokens.md` para `docs/design/` (ou `.ui-craft/`) do
   projeto e preencha. O brief é lido por qualquer agente antes de mexer na interface.
2. **Durante**: cada decisão visual cita um princípio do brief ou um conceito de `03_conhecimento/design/`.
3. **Depois**: rode a skill de revisão.
   - Claude Code: copie `skills/revisao-de-design/` para `.claude/skills/` do projeto.
   - Antigravity: copie para `.agents/skills/` do projeto (pasta de skills do workspace; o antigo `.agent/` ainda é
     lido, segundo a doc do Antigravity).
   - Outros (Cursor, Codex): o `SKILL.md` é Markdown com cabeçalho `name/description`; aponte nas regras do editor.

## Por que este formato
- **Princípios ordenados** resolvem conflitos que listas de adjetivos ("moderno, clean") não resolvem. O SmoothUI dá o
  exemplo de desempate por escrito [LIDO: doc 33].
- **Espinha de tokens por camada** mostra onde o sistema tem lacuna (no SmoothUI: escala de tipo sem papéis e movimento
  sem tokens) — é auditoria, não só lista de variáveis.
- **Revisão por conceito** transforma gosto em critério verificável, que é o que o Butterick chama de régua utilitária.
