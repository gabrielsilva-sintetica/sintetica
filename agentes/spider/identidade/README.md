# `identidade/` — identidade visual do Spider (proposta, nada publicado)

Aranha mecânica poderosa, metal frio com fios de luz. **Só vira tela depois de aprovada, aplicada e conferida no ar** (decisão do Gabriel). Contexto e decisões pendentes: `docs/integracoes/spider.md` §8 e §9.

| Arquivo | O que é |
|---|---|
| `spider-logo.svg` | o logo: tórax hexagonal com lentes, abdômen de placas com núcleo luminoso, oito pernas de três segmentos com juntas e o fio de luz saindo do abdômen. Cada perna é um `<g class="perna">` (animável por rotação em torno de `100 92`) |
| `tokens-spider.css` | tokens propostos: `--spider #aeb9ca` (prata-aço, identidade), `--spider-hi #eaf3ff` (fios, lentes), `--spider-lo #6b7789`, `--spider-solda #ffcf70` (faíscas), alerta com `--danger` do sistema |
| `prototipo-teia.html` | protótipo autônomo (abre no navegador, sem build): teia com os nós por camada, fios `comando`, `cria` e `conversa`, aranha animada, os quatro estados e os quatro sons. Aceita o JSON de `painel.spider_teia` colado na caixa "Desenhar com dados reais". Respeita `prefers-reduced-motion` |

## Estados
| Estado | Quando | Visual | Som |
|---|---|---|---|
| **tecendo** | varredura limpa (`estado: tecendo`) | aranha ronda perto do Sol; fios pulsam devagar | `spiderTece` ao entrar |
| **consertando** | um conserto por código está rodando | corre pelo fio até o nó preso, faíscas âmbar por 2 s, o nó volta ao normal | `spiderConserta` ao soldar, `spiderTece` ao terminar |
| **alerta** | `estado: alerta` (rotina travada) ou aviso que pede IA | pernas da frente erguidas, pulsos vermelhos nos fios, anel vermelho nos nós presos | `spiderAlerta` |
| **dormindo** | tela parada e sem achados | fios a 35%, ronda quase parada | nenhum |
`painel.spider_teia(horas)` devolve `estado` (`tecendo`, `atencao`, `alerta`); "consertando" é estado da interface enquanto o conserto roda.

## Sons (padrão de `apps/painel/lib/sons.ts`: onda quadrada de fliperama misturada com viagem espacial, Web Audio, volume base 0,07)
| Nome | Parâmetros (no protótipo) |
|---|---|
| `spiderTece` | quatro notas triangulares descendo (880, 784, 659, 523 Hz), 70 ms entre elas, 160 ms cada |
| `spiderConserta` | nove bipes quadrados agudos (1.800 a 2.600 Hz, 45 ms) mais ruído filtrado em passa-alta (3,5 kHz) por 450 ms |
| `spiderAlerta` | dois pings senoidais graves caindo (196→170 Hz e 165→140 Hz), 280 ms de intervalo |
| `spiderPairar` | servo baixo (110→150 Hz, dente de serra) e tique de vidro (2,6 kHz) ao passar o mouse num nó |
Ao aplicar: acrescentar os quatro nomes ao tipo `SomDaPlataforma` e as funções em `sons.ts`, ligados ao mudo e ao volume já existentes.

## Para aplicar (depois da aprovação)
1. Tokens em `packages/ui/src/styles/tokens.css`; logo como componente em `apps/painel/components/spider/` (ou `packages/ui`).
2. Componente de teia na galáxia (`apps/painel/features/agentes/frota/`), lendo `painel.spider_teia` pela painel-api (rota nova), estação do Spider no cinturão dos Especialistas com fios a todos os corpos.
3. Conferir no ar com o login do Gabriel e capturas.
