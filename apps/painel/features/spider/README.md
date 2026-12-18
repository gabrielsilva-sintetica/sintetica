# `features/spider/` — a página do Spider (`/spider`)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

A tela do Especialista Spider: o retrato dele por estado, **a teia ao vivo**, os casos, o que ele lê dos logs dos Diretores, o fluxo em paralelo e as sondas da máquina. Menu: Painel › Spider (`packages/ui/src/lib/nav.ts`). Rota: `app/(painel)/spider/page.tsx`. Linguagem do site (`app/(painel)/home.module.css`).

| Arquivo | Para quê |
|---|---|
| `SpiderPagina.tsx` | a página: hero (retrato, estado, placar, botão "Rodar o ciclo agora") e as seções numeradas |
| `TeiaViva.tsx` + `teia-viva.module.css` | **o criativo da teia**: canvas com luz aditiva (seda decorativa, fios com cometas de luz, nós em joia com anel hexagonal, Sol com coroa), o Spider andando pelos fios por estado (patrulha, ronda no preso, solda com faíscas, dorme), cartão do nó, filtros por camada e lista para leitor de tela. Usa a arte dos Workers (`components/spider/pecas-da-teia.ts`) quando o arquivo existe; senão, desenha em código |
| `teia-viva.ts` | a geometria (pura, testada): anéis, curvas dos fios, toque, seda |
| `Casos.tsx` | os casos (`spider_casos`) em abas: abertos, com a IA, resolvidos; link para a conversa do Spider |
| `LogsEFluxo.tsx` | quem manda log, filas e latências, fluxo em paralelo, erros e pedidos repetidos, regras sem origem (R13) |
| `SondasEMaquina.tsx`, `Medidor.tsx` | as sondas dos serviços e os anéis de memória, disco e carga da máquina onde a aplicação roda |
| `api.ts`, `useSpider.ts`, `formatos.ts` | dados (`GET spider/casos`, `spider/logs`, `spider/teia`, `POST spider/ciclo`), atualização ao vivo e textos |
| `spider-pagina.module.css` | estilo da página |

## Conexões
Teia, logo animado, estação e janela da galáxia: `components/spider/`. Backend: `services/painel-api/src/rotas/frota.rs` (`spider/teia`, `spider/logs`) e `spider.rs` (casos, ciclo). Aplicação que alimenta os dados: `services/spider/`. Teste: `tests/unit/spider-pagina.test.ts`.
