# Painel no ar, Vega com terminal e BASE, Supabase, travas removidas — memória do agente

- **Data:** 2026-10-28 · **Agente:** claude-code (sessão "Documentação de projetos Sintetica") · **Projeto/branch:** painel-a2a, `feat/painel-deploy` (B9, B10, C1)

## 1. Estado em uma tela
- **No ar:** backend no Fly (`sintetica-painel`, região `gru`, uma máquina com a API Rust na 8080 e o Vega/agente na 8081, volume `painel_work` em `/work`), interface na Vercel (projeto `sintetica-painel`, time `sintetica-solutions`, alias `sintetica-painel-olive.vercel.app`), banco no Supabase (`sintetica-painel`: 22 tabelas, 39 funções, buckets `evidencias-agentes`, `logs-agentes`, `artefatos-painel`, `continuidade-agentes`, 10 conexões cadastradas).
- **Vega** (agente do chat): três camadas (Haiku, Sonnet 5.5, Opus 5.5), 37 ferramentas, incluindo `terminal` (bash na nuvem com git, psql, curl, flyctl e a CLI `a2a`), Drive inteiro, repositório inteiro (qualquer repo, sem lista), coleções do Supabase. BASE cacheável de 32 arquivos (cerca de 130 mil tokens, cache de 1 hora): regras de processo, contratos, integrações, guia do banco, guia do painel e do Vega, acessos e índice do repositório.
- **Ligação das telas (B9):** BFF repassa SSE sem buffer; chat real; telas de Tarefas, Projetos, Agentes, Execuções, Colab, Continuidade, Conexões, Custos e home leem da API; dado de demonstração só com a chave; alerta de validade das chaves (faixa global, selo em Conexões, cartão na home).
- **Grok:** kit entregue (prompt de ativação, `LEIA_PRIMEIRO_GROK.md`, `.env.grok`); o CLI `a2a` foi testado em produção (registro, comandos, buckets, eventos).
- **Pendente na hora de escrever:** juntar `feat/painel-deploy` na `main` (outra sessão faz o merge de B8, B11 e B12), republicar backend e interface a partir da `main`.

## 2. Decisões e o porquê
- **Painel interno, só do Gabriel (decisão dele, 2026-10-28, repetida várias vezes):** nenhuma trava de segurança, filtro de segredo, confirmação, expiração, lista de repositórios, raiz do Drive ou regra de aceite. Virou a regra **R10** do processo. Por quê: travas criadas sem pedido impediam o sistema de funcionar.
- **Regras de aceite não existem como trava:** `acceptance` é dado opcional em packet, tarefa e contrato 04.
- **Colab é operado pelo Grok:** o Grok lê as execuções do Colab (ramo `logs/colab` e o que os runners/agentes recebem) e manda ao Supabase como dado (`a2a colab job upsert`, `a2a evento`); o Vega não conecta direto no Colab. A conexão `colab` na tela reflete esses dados.
- **Token do GitHub:** o fine-grained antigo expirava em 2026-11-27; foi trocado pelo token OAuth do `gh` da conta Sintetica (não expira, alcança `sintetica` e `aprendizado-frontend`). Nunca criar token com expiração.
- **Uma imagem, dois processos** no mesmo app do Fly (API + agente por `127.0.0.1`), com `flyctl` dentro, para o Vega publicar o próprio painel.
- **Memórias do agente viram MD do projeto (R11):** `docs/memorias/` a cada fim de execução.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Quebra de linha:** depois de `git merge`, scripts em `infra/` podem ficar com CRLF na cópia de trabalho e o contêiner falha com `exec: start-painel: not found`. Antes de todo deploy: `sed -i 's/\r$//' infra/start.sh infra/deploy.sh infra/Dockerfile infra/fly.toml .dockerignore` (a imagem também limpa o `start.sh`).
- **Arquivo de ambiente de produção** `~/.sintetica/painel-prod.env` é "sourceado" pelo shell: valor com espaço precisa de aspas (o token do Fly é `"FlyV1 ..."`). Os valores completos ficam em `C:\dev\Sintetica\ACESSOS_E_CHAVES.local.md` (gerado por `python infra/gerar-acessos.py`, fora do Git).
- **Deploy do backend:** `bash infra/deploy.sh` (volume, segredos por stdin, deploy remoto, uma máquina). O deploy **troca a máquina onde o Vega roda**: avisar antes. Interface: `bash infra/deploy-web.sh` (token da Vercel do mesmo arquivo).
- **Banco:** `npx supabase@2.121.0 db push --db-url "<pooler sessão, senha codificada>" --include-all`; consulta: `db query --db-url ...`. Usuário do painel: `flyctl ssh console -a sintetica-painel -C "env PAINEL_SENHA=... criar-usuario gabriel"`.
- **Python no Windows:** heredoc com acento via stdin pode falhar; gravar o script em arquivo UTF-8 e rodar `python -X utf8 -I arquivo.py`. Edição de arquivo com `\r\n` literal no TypeScript: usar a ferramenta de edição, não `sed`.
- **Checagem de conexões:** o código reconhece o serviço pelo apelido, pelo nome do segredo ou pelos endereços da própria API (um `*.fly.dev` é endereço comum). Fly usa `POST https://api.fly.io/graphql`.
- **Vercel:** o login por navegador foi autorizado pelo Gabriel; o token `vcp_...` (sem expiração) que ele criou está no arquivo de ambiente. Criar token pelo navegador do agente é bloqueado pelo ambiente: peça ao Gabriel.
- **Cache de prompt:** primeira chamada da hora grava ~130 mil tokens (cerca de US$ 1 no Opus); as seguintes leem (centavos). Mudar a BASE invalida o cache uma vez.
- **Sessões paralelas:** a `main` do checkout `C:\dev\Sintetica` estava com merge de outra sessão em andamento; não escrever nela. Trabalhar em `C:\dev\Sintetica-wt\<slug>` e empurrar branch.

## 4. Como continuar (próximos passos exatos)
1. `git fetch origin`; se a `main` avançou com B8, B11 e B12, `git merge origin/main` em `feat/painel-deploy`, resolver conflitos (BASE do agente, catálogo, docs), rodar `npm test` em `apps/painel` e `npm test -w @sintetica/agente`, empurrar para a `main`.
2. Normalizar quebras de linha e rodar `bash infra/deploy.sh` e `bash infra/deploy-web.sh`; checar `https://sintetica-painel.fly.dev/readyz`.
3. Rodar o teste de produção (login, chat pedindo leitura do repositório, `terminal`, Drive, cache lido na 2ª mensagem) e `python infra/gerar-acessos.py`.
4. Entregar ao Grok o prompt de ativação, o manual e o `.env.grok` atualizados; conferir `a2a comandos` e a tela Conexões.

## 5. Pendências e riscos
- Domínio próprio do painel: decisão do Gabriel (hoje `*.vercel.app`).
- Merge de B8 (acabamento visual), B11 e B12 na `main` pela outra sessão.

## 6. Ligações
`docs/ambiente/INFRAESTRUTURA.md`, `docs/ambiente/ENV_E_CHAVES.md`, `docs/ambiente/MUDANCAS_INFRA.md`, `infra/README.md`, `docs/integracoes/painel-ligacao-real.md`, `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md`, `processo/01_REGRAS_DE_EXECUCAO.md` (R10, R11).
