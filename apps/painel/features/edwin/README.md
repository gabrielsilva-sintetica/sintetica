# features/edwin — o gravador de bordo

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Página `/edwin` (seção Painel), Edwin flutuante e atalhos "Gravar com o Edwin". Visão geral e caminho de um pedido: `docs/integracoes/edwin.md`.

| Arquivo | O que faz |
|---|---|
| `api.ts` | Tipos, mapeadores puros (`mapearPedido`, `paradaDoPedido`, `agruparBlocos`, `duracao`, `linkDoEdwin`) e chamadas a `/api/edwin/*`. |
| `gravador.ts` | `useGravadorLongo` (com `descartar`: para sem subir a última parte): microfone, partes de 20 s subindo direto no Storage (fila com nova tentativa), tela acesa, nível do microfone, limite de 1 h. `mimeDoGravador` escolhe webm (Chrome e Android) ou mp4 (Safari e iPhone). |
| `EdwinPagina.tsx` | A página: boletim do topo (o Edwin e os números reais das viagens), captura (deck, contexto com `Seletor`, título, texto, anexos do Chat), viagens (rota da cápsula com ícones) e o pedido aberto (resumo, transcrição, blocos com ícone para escolher e iniciar). |
| `EdwinMarca.tsx` | A marca: um robozinho-gravador de cobre e latão. Os olhos são carretes de fita que giram quando grava, a boca é um equalizador que sobe com o microfone, as orelhas são fones e a antena tem o LED de REC. |
| `EdwinDeck.tsx` | O painel de gravação: VU de agulha (zona de pico em vermelho), dois carretes (a fita passa do esquerdo para o direito até o limite de 1 h), o Edwin como botão de gravar, mostrador LCD do tempo e lâmpada de estado (REC, PAUSA, SUBINDO). Peças puras testadas: `anguloDoVU`, `raiosDaFita`, `lampadaDoDeck`. |
| `EdwinFlutuante.tsx` | O botão flutuante acima do Vega e o `BotaoDoEdwin` (atalho usado em `clientes/ClienteDetalhe.tsx`, `clientes/NegocioSheet.tsx` e `chat/ChatReal.tsx`). |
| `edwin.module.css` | A identidade: tokens próprios (`--edwin` cobre, `--edwin-claro` latão, `--edwin-fundo` couro, `--edwin-rec`), deck, boletim, rota com cápsula-cassete, blocos com faixa por quem executa (cobre = o painel faz na hora, roxo = o Vega delega). Movimento com `--easing-fluid`; tudo para com `prefers-reduced-motion`. |

Testes: `apps/painel/tests/unit/edwin.test.ts`.

Sons do Edwin em `apps/painel/lib/sons.ts`: `edwinRec` (a fita engata), `edwinParar`, `edwinFita` (a cápsula parte) e `edwinSelo` (blocos aprovados).
