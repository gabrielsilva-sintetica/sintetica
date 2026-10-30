# features/edwin — o gravador de bordo

Página `/edwin` (seção Painel), Edwin flutuante e atalhos "Gravar com o Edwin". Visão geral e caminho de um pedido: `docs/integracoes/edwin.md`.

| Arquivo | O que faz |
|---|---|
| `api.ts` | Tipos, mapeadores puros (`mapearPedido`, `paradaDoPedido`, `agruparBlocos`, `duracao`, `linkDoEdwin`) e chamadas a `/api/edwin/*`. |
| `gravador.ts` | `useGravadorLongo`: microfone, partes de 20 s subindo direto no Storage (fila com nova tentativa), tela acesa, nível do microfone, limite de 1 h. `mimeDoGravador` escolhe webm (Chrome e Android) ou mp4 (Safari e iPhone). |
| `EdwinPagina.tsx` | A página: captura (contexto com `Seletor`, título, texto, anexos do Chat, gravador), viagens (rota da cápsula) e o pedido aberto (resumo, transcrição, blocos para escolher e iniciar). |
| `EdwinMarca.tsx` | A marca do Edwin (um "E" de barras de onda entre arcos de som, em cobre), que dança com o nível do microfone. |
| `EdwinFlutuante.tsx` | O botão flutuante acima do Vega e o `BotaoDoEdwin` (atalho usado em `clientes/ClienteDetalhe.tsx`, `clientes/NegocioSheet.tsx` e `chat/ChatReal.tsx`). |
| `edwin.module.css` | Estilo: cobre derivado do `--warm`, só tokens, movimento com `--easing-fluid`, sem animação com `prefers-reduced-motion`. |

Testes: `apps/painel/tests/unit/edwin.test.ts`.
