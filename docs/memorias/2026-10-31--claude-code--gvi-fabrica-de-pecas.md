# Fábrica de peças 4K da galáxia viva — memória do agente

- **Data:** 2026-10-31 a 2026-11-01 · **Agente:** claude-code · **Projeto/branch:** painel-a2a / `claude/gvi-fabrica-de-pecas-d8b06c` (tudo na main)

## 1. Estado em uma tela
- `scripts/pecas/fabrica.py` é a linha de produção chamável por linha de comando (vista → base 4096 → recortes 3×3 com sobra → detalhe img2img guiado na Oficina GPT → mescla coesa → alfa → `piramide.py cortar` → bucket `galaxia-lod`). `fabrica_lote.sh` roda várias peças juntas; `fabrica_pedidos_gvi.py` e `secoes_com_dado_real.py` guardam os pedidos das frentes e os sujeitos reais das seções.
- Fila `assets-src/galaxia/pecas-gvi.json`: 93 itens, **74 publicados** e 19 `substituida` (estações soltas do primeiro brief). Bucket: 108 corpos, todos com manifesto e z0 acessíveis.
- Publicados: 19 seções no terreno (`secoes/<projeto>--<seção>`), 7 aranhas (`aranhas/<id>`), `pecas/estacao-spider-perto`, ações, camadas e as peças do catálogo ampliadas por ESRGAN. 14 peças de ação/camada estão no catálogo (`catalogo.ts`).
- Cópia viva na VPS: `~/fabrica-repo` (logs e etapas em `~/.sintetica/fabrica/<id>/`).

## 2. Decisões e o porquê
- Coesão por **frequência**: baixa frequência da vista ampliada, alta frequência do detalhe por ladrilho (o que se vê de longe é o que se encontra de perto).
- Seção = estrutura construída **no terreno** (família `terreno`: img2img do recorte da superfície do cliente, alfa `borda`), com o **dado real** do projeto e o farol da Sintetica (Gabriel, 31/10: "não é pra serem aleatórias e genéricas"; reprovou "bolinhas de projeto").
- Corpo = `<grupo>/<slug>` do contrato; liberei `aranhas` na regra de chave do cortador.
- Alfa `misto` com a silhueta tirada da **base ampliada** (limiar 20): o detalhe escurece as chapas e o alfa pelo pixel final deixa o casco translúcido.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- Oficina GPT: 3 abas no mesmo Chrome = ~3,4 imagens/min (antes ~0,8); reiniciá-la derruba os pedidos em andamento; com anexo, a gerada é a última imagem da pasta de saída. Priorizar = mudar `criado_em` dos pedidos próprios na fila; cancelar = marcar `erro` com o motivo.
- Consulta ao banco em laço apertado (dezenas de processos) derrubou o Supabase: esperar olhando a pasta de saída. Vista agora tenta de novo até 3 vezes.
- Gemini no navegador do app: Flash, 1024 px, sem anexo; imagem em `blob:` sai por canvas; em `lh3.googleusercontent.com`, abrir o endereço na aba (`=s0`) e ler o canvas lá.
- SSH: `pkill -f` com o texto do próprio comando derruba a sessão (usar script em `/tmp`); Python em segundo plano com `-u`; vigias por SSH precisam de `ServerAliveInterval`.
- Conferir na tela local sem login: `next dev` com cookie `sintetica_session`; a busca da galáxia lista planetas, seções e agentes (voo até a seção); em 375 usar a busca (a roda por evento sintético pula para o zoom máximo).
- Variáveis (nomes): `FABRICA_PASTA`, `FABRICA_FILA`, `FABRICA_UPSCALE`, `FABRICA_INTERVALO`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`.

## 4. Como continuar (próximos passos exatos)
1. Estado: `ssh … 'cd ~/fabrica-repo && python3 scripts/pecas/fabrica.py fila'`.
2. Peça nova: `fabrica.py novo --id … --corpo … [--familia terreno --projeto … --caixa … --escala …] --sujeito "…"` e `sh scripts/pecas/fabrica_lote.sh <id>`. Refazer: apagar `final.png` da pasta da peça (a versão sobe sozinha) ou trocar o sujeito e apagar a pasta.
3. Pedaço 4K por nó (z4 ou mais) ainda não existe: `piramide.py enxertar` com o recorte do nó ampliado.

## 5. Pendências e riscos
- Conferir na tela as peças de ação, de camada e as aranhas quando as frentes 3 (`agentes-em-acao`) e 6 (`spiders-na-galaxia`) trocarem o vetor.
- Cotas: a Oficina depende da conta Plus do ChatGPT; se a cota de imagens aparecer, o erro volta no pedido.
- A seção `k2con--k2con-api` tem metade do recorte sobre água; o cone de tinta do `nave-distilla-pintar` aparece escuro sobre fundo claro.

## 6. Ligações
`docs/diario/execucoes/GVI-fabrica-de-pecas--MD_EXECUCAO.md`, `docs/integracoes/niveis-de-detalhe.md`, `docs/integracoes/secoes-dos-projetos.md`, `[[oficina-gpt-na-vps]]`, `[[2026-10-31--claude-code--gvi-motor-lod]]`, `[[2026-10-31--claude-code--maquina-viva-galaxia]]`.
