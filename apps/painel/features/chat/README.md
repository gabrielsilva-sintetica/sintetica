# features/chat — chat do painel (B9: ligado à API de verdade)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

O chat fala com a `painel-api` pelo BFF (`/api/chat/*`). Sem API, mostra erro com "Tentar de novo"; **dado de exemplo só existe em `demo/`**, carregado por import dinâmico quando a chave de demonstração está ligada.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `ChatReal.tsx` | tela do chat real: liga `useChatReal` ao `ChatLayout` |
| `useChatReal.ts` | estado do chat: lista/criação de conversas, histórico, envio com SSE, aprovar/recusar, parar, retomada após queda |
| `ChatLayout.tsx` | as 3 colunas (conversas · mensagens + campo · "Trabalho dos agentes") e a gaveta de packet; usado pelo real e pela demonstração |
| `types.ts` | tipos da tela (mensagem, conversa, cartão, uso, atividade, aviso) |
| `lib/sse.ts` | leitor de SSE sobre `fetch` + `ReadableStream` (parser WHATWG; `EventSource` não faz POST) |
| `lib/eventos.ts` | eventos do contrato (`layer`, `text_delta`, `tool_call`, `tool_result`, `confirmation_request`, `usage`, `done`, `error`, mais `action` do clique) e o reducer puro do turno |
| `lib/turno.ts` | `executarTurno`: abre o SSE e classifica o fim (concluído, queda, abortado, falha HTTP); `servidorJaGravou` decide quando a retomada pode confiar no servidor |
| `lib/chat-api.ts` | chamadas a `/api/chat/*` (conversas, histórico, POST SSE de mensagem e de approve/reject) e `GET packets/{code}` para a gaveta |
| `lib/anexos.ts` | anexos e opções da mensagem: sobe o arquivo direto no Storage pela URL assinada (`POST /api/chat/anexos`, depois PUT com progresso), opções Web, Código e esforço (lembradas no navegador), leitura dos anexos gravados |
| `ChatComposer` · seletor "Quem responde" | Vega (padrão) ou VEGA gerenciado da Claude Platform; vai em `options.agente`, lembrado no navegador junto das outras opções; o Vega flutuante tem o mesmo seletor (`services/agente/src/gerenciado/README.md`) |
| `components/AnexosDoCampo.tsx` | hook `useAnexosDoCampo`, colar, arrastar e os chips com progresso; usado pelo `ChatComposer` e pelo Vega flutuante |
| `lib/safe-markdown.tsx` | markdown sem HTML bruto (texto de agente continua texto) |
| `components/` | peças visuais (`ConfirmationCard`, `ChatMessage*`, `ChatThreadList`, `AgentActivityPanel`, `ToolExecutionTimeline`, `UsageChip`, `ChatErrorState`, `ChatAviso`...) |
| `demo/` | **só demonstração**: `ChatDemo.tsx`, `demo-scenarios.ts` (conversas de exemplo), `roteiro-de-demonstracao.ts` (cenários roteirizados) |

## Conexões
- Anexos: `POST /api/chat/anexos` (URL assinada) e PUT direto no Storage do Supabase (bucket público `anexos-vega`, até 50 MB por arquivo, 20 por mensagem); o arquivo nunca passa pela Vercel.
- Lê: `/api/chat/threads`, `/api/chat/threads/{id}`, `POST /api/chat/threads/{id}/messages` (SSE), `POST /api/chat/actions/{id}/approve|reject` (SSE: evento `action` + continuação), `/api/packets/{code}`. Todas passam por `app/api/[...path]/route.ts` → `lib/bff/proxy.ts`.
- Usa: `lib/http.ts` (`ApiError`), `lib/use-demo.ts` (`useEmDemonstracao`), `lib/mock-flag.ts`.
- Testes: `tests/unit/chat-*.test.ts(x)` (parser, reducer, retomada) e `tests/e2e/chat-real.spec.ts` (pilha real).
- Variáveis (só nomes): nenhuma própria; `NEXT_PUBLIC_PAINEL_DEMO` liga a demonstração (ver `lib/demo.ts`).
