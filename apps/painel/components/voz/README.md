# `components/voz/` — a voz do Vega

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Pedido do Gabriel (2026-10-29): falar com o Vega por voz e ouvir as respostas, sem custo. A API do Claude não recebe nem gera áudio; o ouvido e a voz são do navegador, e o Gemini (camada gratuita) transcreve onde o navegador não reconhece fala.

| Arquivo | O que faz |
|---|---|
| `Voz.tsx` | `BotaoDoMicrofone` (toque liga e desliga; segurar fala enquanto segura; magenta com sonar no estado `ouvindo`), `OndaDeVoz` e `FaixaDoDitado` (nível real do microfone), `ErroDoDitado`, `BotaoOuvir` (lê uma resposta; vira "Parar"), `BotaoLerTudo` ("Voz": lê toda resposta que chegar) e os hooks `usePreferenciasDeVoz` e `useFalando` |
| `CartaoDaVoz.tsx` | Cartão "A voz do Vega" na página do Vega (aba Preferências): modo do microfone neste navegador, enviar ao parar de falar, ler as respostas, voz pt-BR no `Seletor` de `@painel/ui`, amostra e velocidade |
| `voz.module.css` | Estilos do microfone, da onda, do "Ouvir" e do "Voz" |

## Conexões
- Lógica: `lib/voz.ts` (preferências, vozes, fala) e `lib/use-ditado.ts` (microfone). Rota de transcrição: `app/api/voz/transcrever/route.ts` → `lib/bff/transcrever.ts` (`GEMINI_API_KEY`).
- Onde aparece: `features/chat/components/ChatComposer.tsx` (microfone e "Voz"), `features/chat/components/ChatMessageItem.tsx` ("Ouvir"), `features/chat/ChatReal.tsx` (lê a resposta ao fim do turno), `components/vega/VegaFlutuante.tsx` (tudo isso no Vega flutuante) e `app/(painel)/vega/vega-pagina.tsx` (`CartaoDaVoz`).
- Estado `ouvindo` do Vega: `packages/vega/src/tipos.ts`, `maquina.ts`, `estilos.tsx` (contrato 10). Sons `ouvir`/`ouvido`: `lib/sons.ts`.
- Testes: `tests/unit/voz.test.tsx`; estado no pacote: `packages/vega/test/logica.test.ts`.
