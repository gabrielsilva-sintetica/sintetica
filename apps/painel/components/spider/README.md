# `apps/painel/components/spider/` — o Spider na tela (teia, estação, logo animado)

Identidade em `agentes/spider/identidade/` (tokens `--spider*` já em `packages/ui/src/styles/tokens.css`); especificação em `docs/integracoes/spider.md`. Aplicado com a recomendação (camada **Especialista**, nome **Spider**, cor **prata-aço `#aeb9ca`**), que ainda espera o OK do Gabriel.

| Arquivo | Para quê |
|---|---|
| `spider-api.ts` | `GET /v1/painel/spider/teia` (`painel.spider_teia`): tipos `Teia`, `NoDaTeia`, `FioDaTeia`, `EstadoDoSpider` (tecendo, consertando, alerta, dormindo), `mapearTeia`, `buscarTeia`, `TEXTO_DO_ESTADO` |
| `useSpiderTeia.ts` | a teia ao vivo (30 s + canal `agent`/`run`); deriva o estado de tela (`consertando` por 8 s quando a contagem de presos cai entre duas leituras; `dormindo` após 5 min sem toque) e toca `spiderAlerta`, `spiderConserta` e `spiderTece` nas viradas |
| `SpiderLogo.tsx` | `SpiderLogo` (vetor, 16 px a hero, pernas, fio de luz, faíscas e núcleo por estado) e `CorpoDoSpider` (o desenho sem o `<svg>` de fora, usado na teia e na estação) |
| `JanelaDaTeia.tsx` | a janela larga que a estação abre: retrato do Spider por estado, resumo e a teia completa; Esc ou o fundo fecham |
| `HeroDoSpider.tsx` | o retrato (peça do GPT com upscaling no Gemini Pro; loop do Grok; loop de conserto com faíscas) por estado |
| `SpiderIcone.tsx` | o ícone de 16 a 32 px |
| `pecas-da-teia.ts` | os caminhos da arte feita pelos Workers (nós, fundo 4K, loop, banner em `public/painel/spider/teia/`); cada peça é opcional: sem o arquivo a teia desenha em código |
| `EstacaoDoSpider.tsx` | a estação no cinturão dos Especialistas (usa a peça `estacao-spider` do catálogo quando existe; sem ela, o vetor) e `FiosDaTeia` (um fio até cada corpo, vermelho onde há agente preso) |
| `spider.module.css` | estados, halo, fios, palco da teia; movimento reduzido respeitado |

## Conexões
Usado por `features/agentes/frota/GalaxiaDaFrota.tsx`; sons em `lib/sons.ts`; rota em `services/painel-api/src/rotas/frota.rs`; teste em `tests/unit/spider.test.tsx`.
