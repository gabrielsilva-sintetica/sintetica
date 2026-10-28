# Prompt da estrutura A2A enviado ao Grok (2026-10-27) + como o Gabriel quer cada peça

> Texto do Gabriel, preservado, mais os acréscimos que ele fez depois. É a descrição de **por que cada ferramenta existe** na estrutura. Complementa `referencia/06_ESTRUTURA_A2A_VELUNA_ORQUESTRA_TEST_RUN.md` (a pesquisa do Grok) e `00_LEIA_PRIMEIRO.md` (o meu entendimento).

## Estruturas trabalhando ao mesmo tempo, com seus objetivos

- **Google Drive** — armazém de arquivos **não temporários**, porém **não essenciais aos repositórios**, e de **grande volume** (mídias e arquivos de dados). Vale para arquivos analisados e criados que não são só de treinamento-e-exclusão, mas que não são parte fundacional do repositório: arquivos usados em execuções específicas de scripts, toolkits, APIs, softwares locais ou na nuvem; mídias para análise; mídias para envio a gerações de IA; bancos massivos carregados para usos esporádicos. **Os índices de localização ficam nos MDs dos repositórios**, e **APIs/CLIs são configuradas e instaladas dentro dos repositórios** para acessar e enviar arquivos do/para o Drive.
- **Fly.io** — executor constante, na nuvem, de processos de conexão de API, MCPs, CLIs, conexões entre agentes e envio de requisições e comandos entre sistemas, plataformas e painéis. É onde fica a **primeira versão do painel de controle A2A**:
  - ver todas as execuções de outros agentes;
  - conectar **API do Claude e do Grok** para dar comandos por chat no painel e mandar execuções a agentes;
  - salvar **rituais de sessão, eficiência de execução, regras de execução, métodos de branch e worktree, métodos de uso de VMs** e demais terceirizações de computação;
  - **visualização ao vivo** de processos em execução, terminados ou a fazer, de todos os agentes e contas conectadas, com **envio de comandos a qualquer agente**;
  - roda o tempo todo, sem pausa.
- **Grok Bot** (computador único) — **conexões fixas de contas em navegadores** (agentes de navegador); conexões fixas em contas do Claude e do Antigravity, com os programas instalados; haverá **doc padrão com os acessos**, para conectar no início de cada sessão e deixar executando sem parar (o agente do painel também pode enviar isso). O próprio Grok Bot executa funções, escreve código e monta arquivos enquanto os programas trabalham junto.
- **Cursor Cloud Agents** — scripts de scraping, pesquisas leves de alto volume, modificações de repositórios na nuvem, pesquisa de repositórios, toolkits, edição de frontend; **branches de agentes que trabalham num repositório**, para separar as worktrees do processamento da máquina local e **devolver o resultado já commitado no GitHub em forma de worktree** para ser mesclado por um agente principal.
- **VMs do Colab** — processamento pesado (às vezes GPU): mídia para treinamento, benchmarking de sites e redes sociais, bancos massivos. Podem ser conectadas a qualquer um dos caminhos acima.
- **Sim Studio** — agentes pré-treinados de vários passos, para economia de uso e agentes muito estruturados e focados (ex.: **Prompt-Lens**). Os fluxos completos serão interconectados e ligados às plataformas por **APIs e MCPs**.
- **Vercel** — publicar as **plataformas utilizáveis dos agentes** (ex.: o agente da Veluna, que contém o do Prompt-Lens e o do Finder). A plataforma usa **MCP e webhook dos fluxos do Sim Studio** para ativar os agentes (**os fluxos são os agentes em si**) e tem conexão com as ferramentas de terceirização de computação.

## Acréscimos do Gabriel (2026-10-27)
- **Supabase é o banco de dados principal** e conector importante. Não estava no prompt porque não é terceirização de computação, e sim storage. **Arquivos de banco de dados → Supabase; arquivos grandes de mídia → Drive** (via integração/CLI).
- **Kaggle:** extra opcional, só para coisas muito simples e leves; não é necessário.
- **Painel:** Next.js com **backend em Rust**; login e senha únicos (sem Google Auth nem e-mail por enquanto); **conta nova do Fly só da Sintetica** (o Gabriel cria e loga). Haverá um **agente dentro do painel**, usando a API desta conta do Claude. Ele vai passar mais detalhes de como quer o painel.

## Mapa resumido (quem faz o quê)
| Camada | Ferramenta | Faz | Não faz |
|---|---|---|---|
| Orquestração 24h + painel | **Fly.io** (Next.js + Rust) | conectar, despachar, observar | processamento pesado |
| Banco principal | **Supabase** | dados, estado, logs estruturados | mídia pesada |
| Arquivos pesados | **Drive** | mídia e datasets, com índice em MD | fundacionais do repo |
| Navegador/contas fixas | **Grok Bot** | sessões logadas, programas instalados | isolamento forte de segredos |
| Código/worktrees na nuvem | **Cursor Cloud Agents** | branches, scraping, toolkits | treino de modelo grande |
| Compute pesado | **Colab** | GPU, mídia, benchmarking | persistência |
| Agentes estruturados | **Sim Studio** | fluxos de passos fixos | — |
| Superfície | **Vercel** | plataformas dos agentes | — |
| Extra | Kaggle | tarefas leves e gratuitas | — |
