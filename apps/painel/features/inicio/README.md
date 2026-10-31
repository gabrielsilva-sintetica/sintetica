# `features/inicio/` — página inicial (Galáxia)

A página `/` (`app/(painel)/page.tsx`): a galáxia da frota ao vivo, o que está acontecendo agora (contado da frota real) e o placar de velocidade. O Centro de comando fica em `/comando`.

| Arquivo | Para quê |
|---|---|
| `velocidade.ts` | `GET metrics/speed?days=N` da painel-api: tipos, `mapearVelocidade`, `duracao` ("12 min", "3,4 h"), `useVelocidade` (a cada minuto e ao voltar o foco; `semRota` enquanto a rota não estiver publicada) |
| `PainelDeVelocidade.tsx` | o placar: entrega de tarefa (lead time p50 e p90), ciclo, execução de agente (p50 e quantas agora), packet até alguém pegar e até terminar, entrega de demanda, ritmo de entrega por dia e duração por ferramenta. Sem amostra, diz isso |
| `inicio.module.css` | herói, chips do "agora" e placar, no tema da galáxia; celular e tablet |

## Conexões
- Galáxia: `features/agentes/frota/GalaxiaDaFrota.tsx` com `useFrota`.
- Backend da velocidade: rota `metrics/speed` da `services/painel-api` (sessão de backend dos testes da frota), calculada de `painel.tasks`, `painel.runs`, `painel.packets` e `painel.demands`; o Grok registra e lê os mesmos tempos.
