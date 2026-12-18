# components/frota — camadas da frota e Manual de Bordo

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
| `ManualDeBordo.tsx` | `SeloDaCamada` (ícone na cor da camada e o nome da API), `IconeDaCamada`, `GavetaDoManual` (camadas e fichas homologadas e candidatas: para que, não usar, como chamar, conta, custo, limites) e `BotaoDoManual` |
| `manual-de-bordo.module.css` | estilos do selo, da gaveta e das fichas (cada camada pinta com `--cor-da-camada`) |

## Conexões
- Dados: `lib/camadas.ts` (`useManualDeBordo`: uma leitura de `GET /api/manual-de-bordo` a cada 5 min, dividida entre as telas; na demonstração não chama a API) e o campo `camada` de `GET fleet`, `GET compute` e do rádio.
- Usado em: galáxia (`features/agentes/frota/GalaxiaDaFrota.tsx`, legenda; `CartaoFlutuante.tsx`; `RadioDaGalaxia.tsx`), Agentes (`features/agentes/AgentManager.tsx`, vista "Por camada" em `FrotaPorProjeto.tsx`), VMs (`features/vms/VmsDashboard.tsx`) e Workers (`features/workers/WorkersDashboard.tsx`).
- Nomes da narrativa (Estações de comando, Cruzadores, Estaleiros, Drones...) vêm da API: o Gabriel pode trocá-los no banco (`painel.manual_de_bordo`) sem mexer na tela.
