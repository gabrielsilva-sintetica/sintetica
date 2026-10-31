# UNI — Universo: a visão e o mapa dos chats

> Pedido do Gabriel (31/10/2026, madrugada), depois do mapa do Spider ir ao ar: "quero eventualmente chegar no ponto onde isso pareça um software/videogame; com transições incríveis entre páginas; transições incríveis entre ambientes criativos; e até mesmo uma página incrível no site, que é uma página que é só dos ambientes criativos todos num só, com transições de forma que quando eu vou dando zoom, movimentando o mapa ou clicando em certos elementos, eu vou viajando de uma visualização criativa pra outra, com conexões 100% lógicas e verdadeiras. E no final, assim como fizemos PWA, isso vai virar um programa de windows também instalável e eventualmente, substituiremos o PWA por um APK mesmo (com o mesmo botão de download) para as funções ficarem muito mais alto nível."

## 1. O que já existe (a base)
- **Galáxia** (`/`): constelações, planetas (clientes), estações (projetos da Sintetica), cinturão dos especialistas (o Spider é um deles), rádio, naves. Código em `apps/painel/features/agentes/frota/`. O chat [Galáxia: polimento máximo das constelações] (`local_985a7e4e-b713-415b-8fc3-eb9851859da5`) está levando a galáxia ao mesmo nível do mapa do Spider.
- **Mapa do Spider** (`/spider`): `apps/painel/features/spider/mapa/` (README lá). Câmera com zoom de 0,025× a 14×, empresas e projetos como clusters, todas as tarefas, aranhas reais, rádio, proximidade (o corpo no centro abre painel e rádio), teia de fundo em vetor, controles retráteis, sem texto fixo, arte com alfa.
- **Links entre as duas telas:** `/spider?foco=<slug>` (agente, projeto ou empresa) e `/?foco=<chave>` (planeta ou estação = slug do projeto).
- **PWA** instalável (botão "Instale o Painel A2A").
- Dados reais por trás de tudo: `teia`, dossiê de logs, casos, tarefas, carteira, rádio do Grok (`lib/radio.ts`).

## 2. O que o Gabriel quer (as quatro frentes)
1. **Universo:** uma página só com todos os ambientes criativos num mundo contínuo. Zoom, arrasto e clique levam de um ambiente a outro (galáxia ↔ mapa do Spider ↔ os próximos). Cada passagem tem de ser uma **conexão 100% lógica e verdadeira**: um planeta da galáxia é o mesmo projeto que o cluster do mapa; a estação do Spider na galáxia é a mesma que fica no fim da teia do mapa; um agente é o mesmo nó nos dois. Nada decorativo que não tenha um dado por trás.
2. **Sensação de software/videogame:** transições incríveis entre páginas e entre ambientes (hiperespaço, câmera que voa, elementos que viajam de uma tela à outra), HUD, som, carregamento com cara de jogo.
3. **Programa de Windows instalável**, como o PWA, com o mesmo botão de download.
4. **APK Android** que **substitui o PWA** (mesmo botão de download), para as funções ficarem de nível mais alto.

## 3. Os chats (um por frente; nome e descrição batem com o trabalho, R12)
| Chat | Dono de | Não mexe em |
|---|---|---|
| **Galáxia: polimento máximo das constelações** (já rodando) | `features/agentes/frota/*` e a página inicial | `features/spider/mapa/*` |
| **Universo: página única dos ambientes criativos** | o motor compartilhado (câmera, níveis de detalhe, portais), a rota `/universo`, o contrato de "ambiente" e de "portal" | o desenho interno de cada ambiente (só extrai o que for comum, sem quebrar) |
| **Transições: software e videogame entre páginas e ambientes** | a camada de transição do shell (entre rotas) e os efeitos/sons/HUD de viagem que o Universo usa | a lógica de dados dos ambientes |
| **App Windows: programa instalável do Painel** | empacotamento desktop (instalador, atualização, ícone, atalhos), o botão de download | o código das telas |
| **App Android: APK que substitui o PWA** | empacotamento Android (APK, assinatura de teste, distribuição), o botão de download | o código das telas |
Dependências: Universo e Transições conversam o tempo todo (o motor de câmera de um é o que o outro anima); Windows e Android dependem só de o painel estar estável no ar, e do contrato de "como o app carrega o painel" que o chat Windows escreve primeiro e o Android reutiliza. O Spider (este chat) continua dono do mapa e fez a estação do Spider no fim da teia (ver 5).

## 4. Combinados que valem para todos (do `CLAUDE.md` e das memórias)
- **Nunca criar regra, trava ou proibição que o Gabriel não falou (R13).** Achado técnico é fato, não proibição.
- **Sem texto fixo nas visualizações criativas:** nome, números, painel e rádio só no foco (mouse, clique ou aproximar o zoom). Chave "Nomes" desligada por padrão. Corpos espaçados, nenhuma peça com quadrado preto (arte com alfa de verdade).
- **Só dizer que está pronto com a tela publicada e conferida no ar** (1440 e 375, capturas). Publica-se com push na `main` (a Vercel publica; confira em `https://sintetica-painel-olive.vercel.app/?v=N`, o service worker guarda página). `git fetch` e `git merge origin/main` antes de empurrar.
- **Sem compra de nada** (plano, crédito, certificado, conta de loja paga). Se algo exigir pagamento, diga o que é e siga com a alternativa gratuita; o Gabriel decide.
- **Subagentes só com ordem expressa.** Peças de arte: gerar na própria sessão pelos Workers do navegador (Gemini Pro, Grok Imagine, ChatGPT; contas logadas; login caiu → `node agentes/grokbot/cli/bin/a2a.js acesso ler <nome>`), em 2048 px, com upscaling no Gemini Pro, alfa de verdade por `scripts/pecas/mapa_spider.py` como modelo.
- MD de execução em `docs/diario/execucoes/` (prefixo do chat), README em cada pasta nova, memória em `docs/memorias/` ao fim, e relatório final começando pelo estado do Git.
- Windows com Bash e PowerShell: heredocs com acento falham no Bash, use a ferramenta Write.

## 5. A estação do Spider no fim da teia (este chat, 31/10)
No mapa do Spider, no fim da teia, fica a **estação do Spider** (a mesma peça da galáxia, `public/painel/galaxia/estacao-spider.webp`): fios de luz saem dela para cada empresa e para a frota. Clicar nela abre as informações gerais do Spider (ronda da VPS, ciclo, casos), "Falar com a Spider" e "Viajar para a galáxia" (`/?foco=spider`, com a transição de hiperespaço). Esse é o primeiro **portal** real entre dois ambientes e o modelo para os outros.

## 6. Como os chats se falam
Cada chat deixa um MD de execução próprio e, quando terminar, um resumo curto na seção "Estado" do seu MD. Para combinar contrato com outro chat use `SendMessage` com o id da sessão (a lista está em "Linked sessions"). Contratos entre telas (links, `?foco=`, tipos de portal) vão para `docs/integracoes/universo.md` (o chat Universo cria e mantém).
