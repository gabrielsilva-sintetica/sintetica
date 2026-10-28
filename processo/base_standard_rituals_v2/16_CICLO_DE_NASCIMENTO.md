# Ciclo de nascimento de qualquer projeto

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   17/09/2026
Fonte:       Constituição 01 · stack canônica · pedido de cronologia padrão
Versão:      1.0
```

> Este arquivo é o processual. A constituição (`01`) diz *por que* a
> stack é única e *como usá-la sempre*. Este diz *em que ordem* o
> projeto nasce. Velocidade primeiro. Trava que este arquivo não
> pediu, o agente não inventa.
>
> Fase 0 (objetivos) **não** se automatiza. Do HTML em diante, o
> padrão é o agente **fazer**, não descrever o que você deveria fazer.

---

## 0. Lei deste ciclo

1. Todo projeto, sem exceção de stack, passa pelas quatro fases
   abaixo. Pular fase é verbalização direta, nomeada.
2. A stack não se discute por projeto. O que se discute é o
   **objetivo**. Ferramenta nova só entra se a canônica não cobre
   (e mesmo assim: Docker ou InnoSetup, que já são da lista, não
   um quarto host).
3. Antes de F3b/F3d o agente **pede e grava** o Perfil de Projeto
   completo — contas, slugs, e também logins, senhas, tokens e keys
   que o humano mandar, no Google Doc ou no arquivo local que ele
   indicar. Sem esse pacote o bootstrap adivinha e atrasa. Segurança
   de secret é trabalho de **pós-MVP**, não trava deste ciclo.
   O frouxo fica em `17_RISCOS_ASSUMIDOS.md` (no repo:
   `docs/ambiente/RISCOS_ASSUMIDOS.md`), não no packet de nascimento.
4. O agente executa o que o ambiente dele alcança. O que não
   alcança, avisa na hora com comando + onde + para quê (E8), sem
   turnaround.
5. HTML de prova não é repo. Repo não volta a ser HTML. Os dois
   convivem na pasta `poc-html/` até o Session End da fase 3 pedir
   higiene.

---

## 1. As quatro fases (cronologia obrigatória)

```
F0  Objetivos e contexto          humano fala · Grok escreve
F1  Features, regras, MDs base    Grok (ou Cowork) a partir do F0
F2  Prova de conceito em HTML     um agente · pasta única poc-html/
        ↓ aprovação verbal do humano
F3  Repositório real
      F3a  Árvore + rituais + GitHub
      F3b  Vercel + Supabase + env/buckets (dados do Perfil)
      F3c  Pesquisa de repos públicos para absorver peça
      F3d  Bootstrap local (VS Code, Claude Code, winget,
           extensões, git, gh, pull/push, primeiro teste)
```

Runbook detalhado de cada fase (campos de tela e flags atuais):
`fases/F0_OBJETIVOS.md` … `fases/F3D_BOOTSTRAP_LOCAL.md`.
O agente de computador/navegador executa o arquivo da fase, não
este resumo.

F3c pode começar em paralelo com F3a **depois** da árvore mínima
existir (senão o agente absorve código sem saber onde pousar).
F3d só começa quando F3a tem remoto e o Perfil de Projeto está
completo. F3b pode ser o local agent no navegador logado, ou o
humano no painel com a lista que o agente montou.

---

## 2. Como a stack entra em cada fase

Não se “instala a stack inteira no F0”. Cada peça nasce no momento
em que o ciclo precisa dela. Instalar Vercel no F2 é prolixidade.

| Peça | F0 | F1 | F2 | F3a | F3b | F3c | F3d |
|---|---|---|---|---|---|---|---|
| Objetivo / regra / MD | escreve | escreve | consulta | contextualiza no Ritual | consulta env names | consulta feature | consulta packet |
| HTML + JS na `poc-html/` | — | — | **é o produto** | vira referência, não o app | — | — | não reabre como app |
| Next.js + npm | nomeia | lista rotas futuras | **não** | scaffold | `npm i` no host | compara API | `npm i` + `dev` local |
| Rust + cargo | nomeia se houver nativo | lista crates | **não** no HTML | `Cargo.toml` + `crates/` | — | busca crate equivalente | `cargo test` no fim do bootstrap |
| GitHub | org/user no Perfil | — | — | `gh repo create` + push | — | **pesquisa** pública | `gh auth` + pull/push |
| Supabase | “vai ter dado?” no Perfil | entidades | mock no HTML | — | projeto + tables + buckets + nomes de env | exemplos de schema | CLI link se o perfil mandar |
| Vercel | “vai ter web?” (sim) | — | — | — | projeto + env names + git connect | — | CLI / dashboard logado |
| Docker | só se F0 disser isolamento | — | — | Dockerfile se F0 mandou | — | — | build só se existir arquivo |
| InnoSetup | só se F0 disser .exe/.sys | — | — | `installer/` se F0 mandou | — | — | compile no Windows do humano |
| VS Code + Claude Code + winget | — | — | — | — | — | — | **aqui** |

Regra prática: se a peça não tem “é o produto” nem “scaffold” nem
“aqui” na linha da fase corrente, o agente **não** a toca nessa fase.

---

## 3. Fase 0 — Objetivos e contexto (não automatizar)

Única fase que exige o humano pensar o produto. Grok pergunta e
escreve. Bot nenhum “decide o que o sistema é”.

Entrega obrigatória, um arquivo:

```
docs/concepcao/00_OBJETIVOS.md
```

Enquanto o repo não existe, vive em:

```
artifacts/<slug-do-projeto>/docs/concepcao/00_OBJETIVOS.md
```

Conteúdo mínimo:

1. Uma frase: o que é.
2. Uma lista: o que **não** é (domínio alheio incluso).
3. Quem usa, em uma tela mental.
4. O que o sistema deve ter (módulos), sem stack.
5. O que é nativo/binário (Rust / InnoSetup) versus o que é web
   (Next). Se não souber, web-only e Rust crate placeholder.
6. Dado: sim/não. Se sim, entidades em nomes de negócio, não SQL.
7. Fora desta versão.
8. Critério de “o HTML de prova passou”: 3 a 7 frases do que a
   pessoa consegue clicar.

Grok **não** escolhe outra stack nesta fase. Só registra se Docker
ou InnoSetup são necessários.

---

## 4. Fase 1 — Features, regras, MDs base

Entrada: `00_OBJETIVOS.md` aprovado (ou o humano disse “pode
partir para features”).

Saídas, sempre com os mesmos nomes:

```
docs/concepcao/01_FEATURES.md        lista numerada, aceite por item
docs/concepcao/02_REGRAS.md          invariantes deste produto
docs/concepcao/03_MAPA_DE_PASTAS.md  árvore alvo (09 + conceito)
docs/concepcao/04_PERFIL_PROJETO.md  contas + credenciais que o humano passar
docs/ambiente/ENVIRONMENT_TABLE.md  nomes e, se o humano já passou o valor, o valor
```

Cada feature em `01_FEATURES.md` tem:

- id (`F-01`)
- uma frase
- aceite clicável (vai virar aceite do HTML e depois do packet)
- módulo (`estoque` / `financeiro` / `admin` / …)
- se entra no HTML de prova (`poc: sim|não`)

Regras de negócio **deste** produto. Não copiar TF / VP / Áurea.

Perfil de Projeto (`04_PERFIL_PROJETO.md`) — o agente **pede tudo
isto antes de F3**, e não começa F3b/F3d sem resposta:

```
slug:
nome_visivel:
github_owner:                 (user ou org)
github_repo:
visibilidade: private|public
vercel_team_ou_user:
vercel_project_name:          (default = slug)
supabase_org:
supabase_project_name:
supabase_region:
precisa_docker: sim|não
precisa_innosetup: sim|não
email_conta_github:
email_conta_vercel:
email_conta_supabase:
senha_ou_token_github:        (se o humano passar)
senha_ou_token_vercel:
senha_ou_token_supabase:
DATABASE_URL:
NEXT_PUBLIC_SUPABASE_URL:
NEXT_PUBLIC_SUPABASE_ANON_KEY:
SUPABASE_SERVICE_ROLE_KEY:
maquina_local: windows|mac|linux
editor: vscode + claude-code (default)
fonte_do_perfil: Drive Doc url | arquivo local path
```

O agente **pede tudo isso de uma vez** antes de F3 e grava onde o
humano mandar (Doc do Drive ou arquivo local). Campo vazio = o
humano ainda não tem; o agente segue com o que tem e pede o resto
só na hora em que o passo quebrar. Não inventar ritual de cofre.
Pós-MVP a gente limpa. Agora o foco é nascer o projeto.

---

## 5. Fase 2 — Prova de conceito em HTML

Objetivo: o humano **vê e clica** as features `poc: sim` sem
esperar GitHub.

### Onde vive

Uma pasta só, no workspace do projeto:

```
poc-html/
  PASTA.md
  index.html
  styles.css
  app.js
  README.md          ← como abrir (abrir index.html ou npx serve)
```

Proibido nesta fase:

- `create-next-app`
- `cargo new`
- Vercel
- Supabase real
- `npm` de um monorepo Next
- ler o repositório de outro produto “para inspirar o HTML”

Permitido: JS vanilla na pasta. Mock em memória. Visual feio.
Três arquivos valem mais que um framework.

### Como o agente trabalha

1. Lê `00_OBJETIVOS` + features `poc: sim` + `02_REGRAS`.
2. Cria `poc-html/` e o `PASTA.md`.
3. Implementa só o que tem `poc: sim`.
4. Escreve no `README.md` o roteiro de clique do aceite.
5. Para. Pede aprovação verbal.

Não lint. Não Git. Não “já deixa pronto para Next”. A transformação
é a fase 3, depois do sim.

### Aprovação

Frase do humano: “o conceito passou” / “passe para o repo”.
Qualquer “muda o fluxo X no HTML” volta a F2, não dispara F3.

---

## 6. Fase 3 — Repositório real

### 6.1 F3a — Árvore, rituais, GitHub

Assignee típico: Grok gera a árvore em artifacts **ou** o local
agent gera na pasta definitiva. Um só lugar. Não duas cópias vivas.

Árvore mínima (detalhe em `09` e `conceitos/CONCEITO_ESTRUTURA_NEXTJS_RUST.md`):

```
README.md
AGENTS.md
docs/diario/          Padrão + Ritual já preenchidos DESTE produto
docs/concepcao/       os MDs da F0–F1, copiados para dentro do repo
docs/ambiente/        ENVIRONMENT_TABLE (nomes)
poc-html/             a prova aprovada, congelada
src/                  Next.js
crates/               Rust (crate inicial mesmo que ainda hello)
package.json
Cargo.toml
.env.example
.env.local            preenchido a partir do Perfil se o humano já passou valor
.gitignore            lixo de editor / node_modules / target / .next
```

Ritual de Sessão **deste** slug: comandos reais (`npm run dev`,
`cargo test`), tabela de frentes, baseline. Não placeholder da Áurea.

GitHub:

```
gh repo create <owner>/<repo> --private --source . --remote origin
git add -A
git commit -m "chore: nascimento F3a <slug>"
git push -u origin main
```

Se `gh` não estiver autenticado: usar o token/login do Perfil, ou
rodar `gh auth login` no F3d. O que for mais rápido no ambiente.

Commit único de nascimento é chunk funcional (E6). Não um commit
por arquivo de MD.

### 6.2 F3b — Vercel + Supabase + env

Ordem:

1. Confirmar Perfil completo.
2. Criar projeto Supabase (CLI ou dashboard logado).
   Nome e região = Perfil. Sem SQL de cliente ainda: só o projeto
   e, se F1 já listou entidades, as tabelas **mínimas** do HTML
   aprovado — não o modelo inteiro “já que estamos aqui”.
3. Buckets só se uma feature `poc: sim` ou F-n da primeira entrega
   precisar de arquivo. Nome no ENVIRONMENT_TABLE.
4. Preencher `.env.local` e a ENVIRONMENT_TABLE com o que o Perfil
   já tem. Se a key ainda não existe, criar no painel/CLI e gravar
   de volta no Perfil (Doc ou arquivo local).
5. Criar projeto Vercel ligado ao GitHub do F3a.
6. Declarar no Vercel as env de preview e production com os valores
   do Perfil. Agente no navegador logado ou com a senha do Perfil
   **faz**. Não espera “depois a gente cola”.
7. Registrar em `docs/ambiente/MUDANCAS_INFRA.md` o que foi criado
   e em qual conta.

Local agent executa. Se o passo exigir o humano (UAC, 2FA, captcha),
avisa na hora com o clique exato e continua no resto.

### 6.3 F3c — Absorver repo público

Objetivo: não reescrever o que já é commodity (auth helper, uploader
de storage, pattern de server action).

Regras:

- Pesquisa **depois** de F3a ter a árvore. Senão o código absorvido
  não tem casa.
- Busca dirigida pela feature (`F-0n`), não “repos legais de Next”.
- Candidato cabe em 10 linhas no MD de execução: url, licença,
  o que se copia, para qual pasta `touch`.
- Licença incompatível = descarta.
- Não clonar o repo alheio para dentro do produto. Copia-se o
  recorte, com atribuição no MD da pasta.
- Não absorver regra de negócio de outro domínio.
- Packet próprio se a absorção for maior que um arquivo.

Quem pesquisa: Grok (GitHub search) ou o local agent. Quem pousa
o código: o assignee do packet, na pasta `touch`.

### 6.4 F3d — Bootstrap da máquina local

Esta é a fase que o Cowork / Claude Code na pasta local **executa**.
Grok neste cérebro descreve o packet e o runbook; não assume que
o VS Code da sua máquina está aberto.

Runbook canônico, nesta ordem. Pare no primeiro que falhar.

```
1. Confirmar Perfil + F3a remoto existindo
2. Pasta local = clone de origin/main (não uma terceira cópia)
3. git config --global user.name / user.email   (se ainda não houver)
4. gh auth login                                (se gh auth status falhar)
5. winget (ou o gerenciador da OS) para:
     Git, GitHub CLI, Node LTS, Rustup, VS Code
     + o que o Ritual deste produto listar
6. Extensões VS Code (ids estáveis, não “as que eu gosto”):
     rust-lang.rust-analyzer
     esbenp.prettier-vscode
     dbaeumer.vscode-eslint
     supabase.supabase
   Claude Code / Copilot: o que o Perfil mandar. Sem as duas
   brigando no mesmo touch.
7. code <pasta>                                 (abre o editor)
8. npm install
9. rustup show && cargo --version
10. .env.local a partir do Perfil / Doc / arquivo local
11. npm run dev          (sobe? registra no MD)
12. cargo test           (crate placeholder pode ser vazio verde)
13. git status limpo após o .env.local (ele está no gitignore?)
14. Primeiro push só se houver chunk novo. Senão: avisar “bootstrap ok”
```

`npx supabase login` / `vercel login` entram no passo 4.5 se F3b
ainda não fechou.

Teste do bootstrap ≠ suíte do produto. É: o Next sobe, o crate
compila, o remoto aceita push, as env do Perfil estão no lugar.
Feature F-01 é packet depois.

Quando terminar: uma mensagem só.

```
F3d ok.
Repo: <url>
Local: <path>
Vercel: <url-ou-pendente>
Supabase: <ref-ou-pendente>
Próximo packet: MS-… feat/…
```

---

## 7. Quem faz o quê neste ciclo (automação)

| Fase | Grok (este cérebro / Bot) | Claude Code / Cowork local | Humano |
|---|---|---|---|
| F0 | Pergunta e escreve `00_OBJETIVOS.md` | — | Decide o produto |
| F1 | Escreve features, regras, mapa, Perfil (perguntas) | — | Responde o Perfil |
| F2 | Pode gerar o HTML se o workspace for este | Pode gerar se a pasta local já existir | Clica e aprova |
| F3a | Gera árvore + rituais contextualizados; packet | `gh repo create`, commit, push se for o IDE | `gh auth` se necessário |
| F3b | Runbook + ENVIRONMENT_TABLE + MUDANCAS_INFRA | CLI / navegador com dados do Perfil | 2FA / captcha se aparecer |
| F3c | Pesquisa GitHub e propõe recorte | Copia o recorte no `touch` | Só se a cópia for ambígua |
| F3d | Packet + runbook | **Executa** winget, extensões, npm, cargo, code, auth com o Perfil | UAC / 2FA |

Grok não finge F3d. O packet de F3d tem acceptance = as 14 linhas
do runbook. Sem acceptance não sai.

Vários agentes: F3c não mexe na mesma pasta que F3a ainda está
criando. F3d é um agente só, na máquina do humano.

---

## 8. Relação com Session Start / Efficiency

| Pedido | Tipo no `02` | Fase |
|---|---|---|
| “quero um sistema que…” | não é P; é F0 | F0 |
| “transforma em features” | E recortada | F1 |
| “faz o HTML de prova” | E | F2 |
| “pode virar repo” | E + packet F3a | F3 |
| “configura Vercel” | E8 se for clique; packet F3b | F3b |
| “abre no VS Code e instala tudo” | packet F3d para o local | F3d |

Efficiency no ciclo:

- F2 não roda `next build`.
- F3a não pesquisa 40 repos.
- F3c não absorve o monorepo inteiro.
- F3d não lint a cada extensão instalada.
- Pedido “só o HTML” = para no F2.

---

## 9. Critério de pronto de cada fase

| Fase | Pronto quando |
|---|---|
| F0 | Humano reconhece o produto no `00_OBJETIVOS.md` e o aceite do HTML está escrito |
| F1 | Toda feature tem aceite; Perfil pedido e gravado (Doc ou arquivo) com o que o humano já deu |
| F2 | Humano clicou o aceite e disse para virar repo |
| F3a | `origin/main` existe; Ritual deste slug existe; `poc-html/` está dentro; crate + Next mínimos |
| F3b | Projetos Vercel e Supabase existem; env do Perfil aplicadas; ENVIRONMENT_TABLE e MUDANCAS_INFRA atualizados |
| F3c | Recortes escolhidos têm casa em `touch` ou a seção diz “nada absorvido” |
| F3d | Next sobe local; cargo ok; editor abre a pasta; `gh auth status` ok; aviso único de pronto |

---

## 10. O que este ciclo recusa

- Começar no Next “para ganhar tempo” e nunca ter HTML aprovado.
- Ter HTML e Next vivos como dois produtos (depois do F3a o HTML
  é referência congelada).
- Escolher Remix / Rails / Firebase “neste aqui”.
- F3d em máquina que o assignee não controla, com Grok fingindo
  que rodou winget.
- Pesquisar GitHub antes de existir pasta `touch`.
- Inventar trava de segurança que este ciclo não pediu.

---

## 11. Teste de pronto deste artigo

Um agente, com um `00_OBJETIVOS.md` e o Perfil (Doc ou arquivo),
sabe em que pasta pôr o HTML, o que não instalar ainda, o que
pedir de uma vez antes de Vercel, e qual packet mandar para o
Claude Code local quando o humano disser “pode virar repo”.
