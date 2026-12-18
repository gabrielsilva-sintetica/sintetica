# packages/vega — o agente Vega (`@painel/vega`)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

O rosto do agente do painel: símbolo, assinatura, estados, reações aos eventos ao vivo, camada garra (brincadeira interna), comandos secretos, som e presença na aba. A fonte de tudo é o contrato 10 (`painel/contratos/10_vega_personagem_e_voz.md`). Como as telas adotam: `docs/integracoes/painel-vega.md`.

## Arquivos
| Arquivo | O que é |
|---|---|
| `src/index.ts` | Tudo que as telas importam (som e segredos ficam fora: carregam sob demanda) |
| `src/tipos.ts` | Estados, modos e o recorte do evento do contrato 02 (17 tipos, 6 `progress.state`, `tool`) |
| `src/geometria.ts` | Geometria das barras e cores, num lugar só |
| `src/reacoes.ts` | Evento → reação (função pura) e a tabela para a página e o MD |
| `src/maquina.ts` | Máquina de estados: prioridade, prazo de cada sinal, permanência mínima |
| `src/piadas.ts` | Frases (nossas) e o orçamento de piada do contrato 10 |
| `src/preferencias.ts` | Máscara, som e ondas comemoradas no navegador (com `try/catch`) |
| `src/movimento.ts` | Movimento reduzido (reduce ou economia de dados) e pausa de loop fora da tela |
| `src/estilos.tsx` | CSS do Vega num `<style precedence>` (quem adota não importa CSS) |
| `src/VegaGlyph.tsx` | O símbolo (estrela ou garra) nos 8 estados |
| `src/VegaMarca.tsx` + `src/abertura-da-pagina.ts` | O rosto do Vega: abre como o monograma da Sintetica na primeira aparição de cada página e se transforma na máscara com o corte (`POSES_ROSTO`, `CONTORNO_DO_ROSTO` em `geometria-marca.ts`); `sintetica` deixa no monograma (marca da empresa) |
| `src/VegaWordmark.tsx` | A assinatura V≡GΛ em traço, com "· SINTETICA" opcional |
| `src/VegaRouting.tsx` | Ramos da estrela até a ferramenta |
| `src/contexto.tsx` | `VegaProvider` e `useVega()` |
| `src/componentes.tsx` | Avatar com menu, fala, garra caída, fila vazia, barra de vida, sequência, rodada |
| `src/sobreposicoes.tsx` | Golpe da garra e cena de onda integrada |
| `src/aba.ts` | Ícone da aba no estado e título com pendência |
| `src/som.ts` | Sons sintetizados (Web Audio), sob demanda |
| `src/segredos.ts` | Comandos secretos de carga e o voo do Barcelona, sob demanda |
| `test/` | Testes com `node --test` (lógica pura e varredura do pacote) |

## Conexões
- Consome os tokens do contrato 09 pelas variáveis CSS do `@painel/ui` (com valor de reserva), sem importar o pacote.
- Consumido por `apps/painel` (página `(painel)/vega` e, depois do merge B, as telas).
- O texto do contrato 10 também entra na BASE do agente (`services/agente/src/base-build.ts`).
