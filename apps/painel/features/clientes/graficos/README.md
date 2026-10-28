# apps/painel/features/clientes/graficos — gráficos e peças da seção Clientes

Gráficos em código (SVG e canvas puro, sem biblioteca pesada adicional) e componentes de renderização das peças Gemini:

| Arquivo | O que é | Onde é usado |
|---|---|---|
| `FunilEsteira.tsx` | Funil das 5 etapas da esteira comercial com quantidade, valor acumulado e taxa de conversão | `/clientes/crm` (`Crm.tsx`) |
| `DistribuicaoTemperatura.tsx` | Medidor segmentado proporcional por temperatura (quente, morno, frio) | `/clientes/crm` (`Crm.tsx`) |
| `TarefasPorDia.tsx` | Sparkline preenchida com gradiente lilás de tarefas concluídas por dia | `/clientes/[slug]` (`ClienteDetalhe.tsx`) e `/clientes` (`Carteira.tsx`) |
| `AnelProgresso.tsx` | Anel circular de progresso SVG com glow roxo | Cartão de cliente na Carteira (`Carteira.tsx`) |
| `RitmoVega.tsx` | Linha do tempo / barras empilhadas de ritmo de atividades (Vega vs equipe) | `/clientes/[slug]` (`ClienteDetalhe.tsx`) |
| `HeroiTextura.tsx` | Textura 4K com luz roxa e grade isométrica servida em AVIF/WebP | Herói de `/clientes/[slug]` (`ClienteDetalhe.tsx`) |
| `VegaLendoDrive.tsx` | Mini-loop Veo em vídeo (WebM/MP4) do Vega no estado "atualizando" | Botão "Atualizar com o Vega" em `Carteira.tsx` e `ClienteDetalhe.tsx` |
| `graficos.module.css` | Folha de estilos isolada dos gráficos (tokens do contrato 09) | Todos os componentes desta pasta |
| `index.ts` | Ponto de exportação de todos os componentes e funções puras de cálculo | Consumido pelas telas |

## Funções puras testadas
Todas as funções de cálculo matemático (`calcularFunil`, `calcularDistribuicaoTemperatura`, `calcularProgresso`, `calcularTarefasPorDia`, `calcularRitmoVega`) são exportadas e testadas unitariamente em `apps/painel/tests/unit/clientes-graficos.test.ts`.
