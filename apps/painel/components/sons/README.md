# `components/sons/` — som da plataforma

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | Para quê |
|---|---|
| `SonsDaPlataforma.tsx` | efeitos (`lib/sons.ts`) ligados à plataforma inteira: clique, troca de tela, diálogo, aviso, pedidos das telas. Montado no layout raiz. Dentro do desenho da galáxia (`data-sem-som`) o clique genérico fica quieto: a galáxia tem os efeitos dela |
| `Trilha.tsx` | `TrilhaDaPlataforma` (no layout do painel): a área pela rota (`areaDaRota`, mapa abaixo) e a liberação do áudio no primeiro gesto; `ControleDaTrilha` (no cabeçalho): faixa tocando, liga e desliga, próxima, volume e equalizador de 5 barras; a pílula se tinge com a cor da área (`data-area` → `--cor-da-area`) e o nome acende a cada faixa nova |
| `trilha.module.css` | a pílula do controle no cabeçalho em SVG + CSS (sem imagem), equalizador de 5 barras por `--batida` e tingimento por `--cor-da-area` |

## Trilha por área (31/10/2026)
`lib/trilha-areas.ts` liga rota → área → famílias de estilo (a família da faixa é o começo do id: `spider-a` → `spider`). A primeira família é a própria da área, as seguintes são parentes. Ao mudar de área, se a faixa tocando não é de uma família da nova área, entra outra em transição de 3,5 s; dentro da mesma área a faixa segue. A escolha pesa a família própria mais, cai para qualquer faixa livre se as da área tocaram há menos de 4 horas (janela `JANELA_SEM_REPETIR_MS`, o pedido era 2 h) e só repete a mais antiga se acabar tudo.

| Área | Rotas | Famílias (própria primeiro) | Vibe |
|---|---|---|---|
| galaxia | `/` | galaxia, nebulosa, viagem | espaço amplo; o tema da galáxia é uma das faixas |
| universo | `/universo` | universo, nebulosa, hiperespaco, galaxia | pad profundo com quinta aberta |
| spider | `/spider` | spider, estacao, carga | metal frio, fios de vidro |
| comercial | `/clientes*` | comercial, bossa, cidade, cantina | groove quente |
| comando | `/comando` | comando, ponte, hiperespaco | pulso de ponte de nave |
| vega | `/vega` | vega, nebulosa, viagem | câmara etérea, harpa e vidro |
| conversa | `/chat`, `/edwin` | conversa, bossa, hangar | violão, marimba, íntimo |
| frota | `/agentes`, `/workers` | frota, fliperama, hangar | oficina de robôs, piano de brinquedo |
| servidor | `/vms`, `/conexoes`, `/colab` | servidor, estacao, vapor | IDM suave de data center |
| turno | `/tarefas`, `/execucoes` | turno, hiperespaco, fliperama | motorik, seguindo em frente |
| ledger | `/custos`, `/auditoria` | ledger, vapor, cantina | jazz noir de escritório de estação |
| arquivo | `/continuidade`, `/projetos` | arquivo, hangar, viagem | piano em fita, memória |
| geral | o resto | as 12 famílias antigas | repertório geral |

As faixas nascem em `scripts/pecas/musica_em_lote.py` (`FAMILIAS` antigas + `AREAS` novas, 4 variações excêntricas por família) e a lista fica em `lib/trilhas-geradas.json`.

## Vozes de bordo e o Universo
Ao chegar numa área nova toca o som de chegada dela e, logo depois, a voz do comandante com o nome da área (`lib/voz-gravada.ts`, frases em `lib/vozes-geradas.json`, geradas por `scripts/pecas/vozes_de_bordo.py` no Gemini TTS); a música abaixa enquanto a voz fala. A esteira usa os anúncios de fliperama gravados (cai na voz do navegador se faltar). Dentro de `/universo`, `TrilhaDaPlataforma` escuta `universo:viajar`: no início de uma travessia de portal o comandante diz "Atravessando o portal" ou "De volta à galáxia", e no fim a música passa para a área do ambiente de destino (galáxia ou Spider).

## Conexões
`lib/trilha.ts` (tocador com transição entre faixas), `lib/sons.ts` (efeitos sintetizados, inclusive os da galáxia: zoom, aproximar, atracar, nave partindo, carga entregue), `lib/ambiente-da-galaxia.ts` (zumbido das estações, oficina dos workers e ronco das rotas pela proximidade), faixas em `public/painel/som/`.
