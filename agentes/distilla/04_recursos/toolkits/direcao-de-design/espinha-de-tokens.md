# Espinha de tokens — <produto>

> Modelo (04_recursos/toolkits/direcao-de-design). Ancorado no brief (`brief-de-design.md`). Criado em <AAAA-MM-DD>.
> Primeiro **audite** o que existe (camada por camada), depois registre **decisões**. Estende o sistema atual; não o
> substitui de uma vez.

## 1. Auditoria por camada
| Camada | Estado (✅ ok · ⚠️ existe mas mal usado · ❌ falta) | Onde mora | Conceito |
|---|---|---|---|
| Rampa de neutros (perceptualmente uniforme, AA) | | | [02](../../../03_conhecimento/design/conceitos/02-cor.md) |
| Cor de marca (+ variações de croma) | | | [02](../../../03_conhecimento/design/conceitos/02-cor.md) |
| Cores semânticas com par fundo/conteúdo (primary/…/error) | | | [02](../../../03_conhecimento/design/conceitos/02-cor.md), [07](../../../03_conhecimento/design/conceitos/07-contraste.md) |
| Espaçamento (escala **e** uso variado por contexto) | | | [03](../../../03_conhecimento/design/conceitos/03-espaco-negativo.md) |
| Raio (por tipo de elemento, não um só) | | | [01](../../../03_conhecimento/design/conceitos/01-elementos-de-forma.md) |
| Escala tipográfica por papel | | | [05](../../../03_conhecimento/design/conceitos/05-tipografia.md), [14](../../../03_conhecimento/design/conceitos/14-hierarquia.md) |
| Sombra / elevação | | | [03](../../../03_conhecimento/design/conceitos/03-espaco-negativo.md) |
| Movimento (duração e curva) | | | [18](../../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) |
| Z-index (camadas nomeadas) | | | [11](../../../03_conhecimento/design/conceitos/11-gestalt.md) |
| Container e grade | | | [15](../../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md) |

## 2. Escala tipográfica por papel
| Papel | Tamanho | Peso | Espaçamento | Uso |
|---|---|---|---|---|
| display-xl | | | | título do herói |
| display-lg | | | | títulos de seção |
| heading | | | | h1 de página |
| subheading | | | | h2 |
| title | | | | h3, título de cartão |
| body | | 400 | normal | parágrafo |
| label | | 500 | normal | rótulos de UI |
| eyebrow | | 600 | 0.05em, caixa-alta | sobretítulo (a **única** caixa-alta) |

## 3. Raio por elemento
| Token | px | Elemento |
|---|---|---|
| `--radius-sm` | | campos, badges |
| `--radius-md` | | botões |
| `--radius-lg` | | cartões |
| `--radius-xl` | | modais, painéis grandes |
| `--radius-full` | pílula | tags, avatares |

## 4. Movimento
```css
--duration-fast: .15s;   /* cor/opacidade, hover */
--duration-base: .25s;   /* entrada de componente */
--duration-slow: .4s;    /* transição de página / painel */
--ease-out: cubic-bezier(.2, .8, .2, 1);
@media (prefers-reduced-motion: reduce) { :root { --duration-fast: 0s; --duration-base: 0s; --duration-slow: 0s; } }
```

## 5. Decisões (datadas)
| Data | Decisão | Camada | Motivo (princípio do brief ou conceito) |
|---|---|---|---|
| | | | |
