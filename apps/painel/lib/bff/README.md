# lib/bff — proxy do Next.js para a painel-api

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | O que faz |
|---|---|
| `proxy.ts` | `proxyParaApi(request, caminho, opts)`: repassa para `${PAINEL_API_URL}/v1/painel/${caminho}` **como fluxo** (SSE sem buffer), cancela a API quando o navegador cancela, prazo de 20 s só até os cabeçalhos (120 s nas rotas de stream), erro de upstream sem JSON vira o envelope do contrato 06. Sem dependência do Next (testável com servidor HTTP falso) |
| `mock.ts` | respostas de demonstração (`X-Painel-Mock: 1`). Só é importado de forma dinâmica no ramo de demonstração das rotas |
| `transcrever.ts` | `transcreverAudio(audio, contentType, { chave })`: fallback do ditado do Vega. Manda o áudio ao Gemini (`gemini-flash-lite-latest`, depois `gemini-flash-latest` se o primeiro estiver cheio ou fora) e devolve `{ texto, modelo }`; sem chave 503, sem áudio 400, até 4 MB. Usado por `app/api/voz/transcrever/route.ts` |
| `fluxo.ts` | `encerrarNoPrazo(resposta, prazoMs)`: fecha o repasse do fluxo ao vivo aos 280 s (antes do limite de 300 s da Vercel, que registrava "Task timed out") e cancela a conexão com a API; o hub do navegador reconecta com `Last-Event-ID`. Usado em `app/api/stream/route.ts` |

## Conexões
- Usado por `app/api/[...path]/route.ts`, `app/api/stream/route.ts`, `app/api/auth/*`.
- Cookies: `sintetica_session` (sessão do BFF, vira `X-Painel-User-Session`) e `painel_session` (sessão da API, repassada como `Cookie`).
- Variáveis (só nomes): `PAINEL_API_URL`, `PAINEL_PROXY_KEY`, `PAINEL_MOCK`, `NEXT_PUBLIC_PAINEL_DEMO`, `GEMINI_API_KEY` (transcrição).
- Testes: `tests/unit/bff-proxy.test.ts`, `tests/unit/bff-rotas.test.ts`, `tests/unit/voz.test.tsx` (transcrição).
