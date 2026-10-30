# components/frota — camadas da frota e Manual de Bordo

| Arquivo | O que faz |
|---|---|
| `ManualDeBordo.tsx` | `SeloDaCamada` (ícone na cor da camada e o nome da API), `IconeDaCamada`, `GavetaDoManual` (camadas e fichas homologadas e candidatas: para que, não usar, como chamar, conta, custo, limites) e `BotaoDoManual` |
| `manual-de-bordo.module.css` | estilos do selo, da gaveta e das fichas (cada camada pinta com `--cor-da-camada`) |

## Conexões
- Dados: `lib/camadas.ts` (`useManualDeBordo`: uma leitura de `GET /api/manual-de-bordo` a cada 5 min, dividida entre as telas; na demonstração não chama a API) e o campo `camada` de `GET fleet`, `GET compute` e do rádio.
- Usado em: galáxia (`features/agentes/frota/GalaxiaDaFrota.tsx`, legenda; `CartaoFlutuante.tsx`; `RadioDaGalaxia.tsx`), Agentes (`features/agentes/AgentManager.tsx`, vista "Por camada" em `FrotaPorProjeto.tsx`), VMs (`features/vms/VmsDashboard.tsx`) e Workers (`features/workers/WorkersDashboard.tsx`).
- Nomes da narrativa (Estações de comando, Cruzadores, Estaleiros, Drones...) vêm da API: o Gabriel pode trocá-los no banco (`painel.manual_de_bordo`) sem mexer na tela.
