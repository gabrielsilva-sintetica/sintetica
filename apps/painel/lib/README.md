# `apps/painel/lib/` — base compartilhada das telas

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo / pasta | Para quê |
|---|---|
| `http.ts` | Cliente HTTP único das telas: fala só com o BFF (`/api/...`); erro vira `ApiError`, nunca dado de exemplo |
| `api-client.ts` | Tipos do centro de comando e do fluxo ao vivo (`StreamEventPayload`) |
| `api-dados.ts` | Buscas e mapas compartilhados pelos hooks das telas (agentes, projetos, execuções e tarefas) |
| `valores.ts` | Leitura defensiva de JSON da API (`texto`, `numero`, `linhas`, `escolher`…): ausente vira neutro, nunca inventado |
| `use-resource.ts` | Estado de uma busca (carregando, erro com "Tentar de novo", dados; `refresh` sem piscar) |
| `stream-hub.ts` | Uma conexão SSE (`/api/stream`) compartilhada por todas as telas, com dedupe e reconexão com recuo |
| `use-live-stream.ts` | Hook que assina o `stream-hub` (eventos e reconexão) |
| `vega-ao-vivo.ts` | Converte o evento do fluxo ao vivo no evento do Vega (contrato 02) |
| `use-agora.ts` | Hora atual só no navegador (evita erro de hidratação em textos com "há 5 min") |
| `auth.ts` | Nome do cookie e leitura da sessão usados pelo middleware |
| `demo.ts`, `use-demo.ts`, `mock-flag.ts`, `mock-data.ts` | Modo de demonstração: chave única, hooks, marca de resposta de exemplo e dados de exemplo (só no ramo de demonstração) |
| `nav.ts` | Reexporta a navegação de `packages/ui/src/lib/nav.ts` (fonte única) |
| `foco-do-vega.ts` | O que está aberto na tela (`useFocoDoVega` nas telas, `useFocoAtual` no Vega flutuante) e `montarMensagemComContexto` / `textoVisivel` (a mensagem leva tela e card; o Chat mostra só o pedido) |
| `sons.ts` | Sons da plataforma (videogame + espaço, Web Audio sem arquivo), ligados por padrão com mudo guardado no aparelho; `tocarSom`, `pedirSom`, `definirSons`. `ouvir`/`ouvido` abrem e fecham o microfone do Vega |
| `trilha.ts`, `trilha-areas.ts`, `trilhas-geradas.json` | Trilha da plataforma: tocador com transição entre faixas, janela sem repetir (4 h), histórico no aparelho; `trilha-areas.ts` liga rota → área → famílias de estilo (tabela em `components/sons/README.md`); `trilhas-geradas.json` é a lista das faixas do Storage |
| `radio.ts` | Rádio da galáxia: falas curtas e humanas que o Grok grava no banco, do corpo (`GET radio/{slug}`) e da nave (`GET radio/rota/{projeto}`), com cache até o próximo boletim; sem a rota, o dado real encurtado por `humanizar` (`transmissaoDoDado`, `transmissaoDaRota`). `tocarTransmissao`: áudio da rota pela cadeia de rádio, ou a voz do navegador na língua do texto (`escolherLingua`: pt, inglês com `texto_en`, senão fala de droide), squelch e chiado; a trilha abaixa com `trilha().abafar` |
| `voz.ts` | Voz do Vega (D2): preferências no aparelho (ler tudo, enviar ao parar, voz, velocidade), vozes pt-BR em ordem (`ordenarVozes`), markdown para fala (`textoParaFala`, `trechosDaFala`) e a boca única do painel (`falar`, `pararDeFalar`, `aoMudarFala`) com `speechSynthesis` |
| `use-ditado.ts` | Ditado para o Vega: `useDitado` (SpeechRecognition pt-BR do Chrome/Edge; fora dele, `MediaRecorder` + `/api/voz/transcrever`), níveis da onda ao vivo, estado `ouvindo` do Vega e os sons do microfone |
| `bff/` | Repasse do BFF para a `painel-api` (`proxy.ts`, `fluxo.ts`, `mock.ts`). Ver `bff/README.md` |
| `pwa/` | Regras e guarda do evento de instalação do PWA. Ver `pwa/README.md` |
