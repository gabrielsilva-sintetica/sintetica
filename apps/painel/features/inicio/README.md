# `features/inicio/` — página inicial (Galáxia)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

A página `/` (`app/(painel)/page.tsx`): a galáxia da frota ao vivo, o que está acontecendo agora (contado da frota real) e o placar de velocidade. O Centro de comando fica em `/comando`.

| Arquivo | Para quê |
|---|---|
| `velocidade.ts` | `GET metrics/speed?days=N` da painel-api: tipos, `mapearVelocidade`, `duracao` ("12 min", "3,4 h"), `useVelocidade` (a cada minuto e ao voltar o foco; `semRota` enquanto a rota não estiver publicada) |
| `PainelDeVelocidade.tsx` | o placar: entrega de tarefa (lead time p50 e p90), ciclo, execução de agente (p50 e quantas agora), packet até alguém pegar e até terminar, entrega de demanda, ritmo de entrega por dia e duração por ferramenta. Sem amostra, diz isso |
| `inicio.module.css` | herói, chips do "agora" e placar, no tema da galáxia; celular e tablet |

## Conexões
- Galáxia: `features/agentes/frota/GalaxiaDaFrota.tsx` com `useFrota`.
- Backend da velocidade: rota `metrics/speed` da `services/painel-api` (sessão de backend dos testes da frota), calculada de `painel.tasks`, `painel.runs`, `painel.packets` e `painel.demands`; o Grok registra e lê os mesmos tempos.
