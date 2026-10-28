# F3d — Bootstrap da máquina local (passo a passo de pessoa)

```
Fase:        F3d
Quem:        agente NA máquina do humano (Claude Code / Cowork / PC use)
Grok:        só despacha. Não marca aceite sem o relatório daqui.
Ler ANTES:   templates/DOC_UNIVERSAL_DADOS.txt + 18_DOC_UNIVERSAL_DADOS.md
SO default:  Windows 10/11
Tempo:       20–90 min na primeira máquina; 5–15 se já tem as ferramentas
```

Pare no primeiro erro que você não souber resolver. UAC, 2FA,
captcha, “é você mesmo?” = chamar o humano, descrever a tela,
esperar. Não inventar clique.

---

## A. Abrir o Doc universal (primeiro ato)

1. Se o humano deu **link do Drive**:
   - Abrir o navegador (Chrome ou Edge: ícone na barra de tarefas,
     ou tecla Windows, digitar `chrome` ou `edge`, Enter).
   - Colar o link na barra de endereço. Enter.
   - Esperar o Doc/arquivo carregar (2–10 s).
   - Se pedir login Google: usar `humano_email_principal` do próprio
     txt se já estiver aberto por outro caminho; senão pedir ao humano.
2. Se o humano deu **caminho local** (`pasta` + nome do txt):
   - Tecla Windows → digitar `bloco` → **Bloco de Notas**.
   - Arquivo → Abrir → colar o caminho na barra do diálogo → Enter.
   - Ou no Explorer: tecla Windows+E → colar o caminho na barra
     de endereço do Explorer → Enter → dois cliques no `.txt`.
3. Copiar para a sessão os campos que esta fase usa:
   `maquina_os`, `pasta_projetos`, `pasta_local`, `github_user`,
   `github_token` ou `github_senha`, `git_user_name`, `git_user_email`,
   `vercel_token` / email, `supabase_token` / email, keys do projeto
   se a F3b já rodou.
4. Não ler o txt em voz alta no chat se o humano não pediu. Usar.

---

## B. Abrir o terminal certo no Windows

**Por quê:** winget, git, npm e cargo só existem no terminal.

1. Tecla **Windows**.
2. Digitar `powershell`.
3. Clicar em **Windows PowerShell** ou **Terminal**.
   - Se aparecer “Executar como administrador”: **não** usar admin
     salvo o passo disser (só Build Tools / Docker).
4. A janela preta/azul abre. O prompt parece
   `PS C:\Users\<nome>`.
5. Teste:

```powershell
winget --version
```

**Esperado:** um número (`v1.7…` ou similar) em 1–5 s.

**Se der erro “winget não é reconhecido”:**
- Windows antigo ou App Installer ausente.
- Tecla Windows → `Microsoft Store` → procurar `App Installer` →
  Instalar / Atualizar.
- Fechar o PowerShell (X no canto) e abrir de novo.
- Se ainda falhar: parar e avisar. Não instalar Chocolatey.

**UAC** (janela “Deseja permitir que este aplicativo…”):
- Título: Controle de Conta de Usuário.
- Clicar **Sim** se o programa for winget / VS Code / Git / rustup.
- Clicar **Não** se o nome do programa for desconhecido.

---

## C. Instalar as ferramentas (uma de cada vez)

Depois de **cada** `winget install` grande: se o comando disser
que precisa reabrir o terminal, fechar com o X e repetir a
seção B. PATH só atualiza em terminal novo.

Em todos os winget abaixo, se aparecer texto no próprio terminal
`Do you agree to the terms?` e o `--accept-*` não cobriu:
digitar `Y` e Enter. Não ficar apertando Enter no vazio.

Tempo típico de cada install: 1–8 min. Barra ou percentual no
terminal = esperar. Não abrir segundo install no mesmo tempo.

### C1. Git

```powershell
winget install -e --id Git.Git --accept-package-agreements --accept-source-agreements
```

**O que é:** o programa que fala com o GitHub.
**Não clicar:** wizard antigo do Git se o winget já terminou
“Successfully installed”. Se um instalador gráfico abrir sozinho:
Next → Next → Next (defaults) → Install → Finish.

Erro comum: `Found an existing package` / already installed.
Isso é **sucesso**. Seguir.

### C2. GitHub CLI (`gh`)

```powershell
winget install -e --id GitHub.cli --accept-package-agreements --accept-source-agreements
```

### C3. Node.js LTS (traz `npm`)

```powershell
winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
```

**Por quê:** Next.js e `npm install`. Precisa **≥ 20.9**.
Reabrir o terminal depois deste.

### C4. Rustup (traz `rustc` e `cargo`)

```powershell
winget install -e --id Rustlang.Rustup --accept-package-agreements --accept-source-agreements
```

Às vezes abre `rustup-init.exe` em outra janela:

1. Texto pergunta o toolchain. **Enter** na opção padrão
   (1) `Proceed with installation (default)`.
2. Se perguntar se instala Visual C++ Build Tools: **Yes** /
   Enter no default que instala. Sem isso `cargo` não linka
   no Windows.
3. Esperar “Rust is installed now”. Fechar essa janela.
4. Reabrir o PowerShell.

### C5. Visual Studio Code

```powershell
winget install -e --id Microsoft.VisualStudioCode --accept-package-agreements --accept-source-agreements
```

Se abrir o instalador gráfico: marcar **Add to PATH** se a caixa
existir. Next → Install → Finish. Não abrir o Code ainda.

### C6. Docker — SÓ se `precisa_docker=sim` no txt

```powershell
winget install -e --id Docker.DockerDesktop --accept-package-agreements --accept-source-agreements
```

Reinicia o PC com frequência. Avisar o humano. Depois do reboot,
ícone da baleia na bandeja (canto inferior direito) precisa
ficar parado / “Docker Desktop is running” (30–90 s).

### C7. Conferir (terminal NOVO)

```powershell
git --version
gh --version
node --version
npm --version
rustc --version
cargo --version
code --version
```

Cada um imprime uma linha com número.

| Falhou | O que fazer |
|---|---|
| comando não reconhecido | fechar terminal, abrir de novo; se persistir, repetir o winget daquele id |
| `node` < 20.9 | `winget upgrade -e --id OpenJS.NodeJS.LTS` e reabrir |
| `rustc` ok, `cargo build` depois fala `link.exe` | seção C8 |
| `code` não reconhecido | logoff/login Windows ou reiniciar; PATH do VS Code |

### C8. Build Tools só se cargo reclamar de linker

Não instalar “por garantia”. Só se aparecer
`unable to find link.exe` ou `msvc`.

```powershell
winget install --id Microsoft.VisualStudio.2022.Community --source winget --force --override "--add Microsoft.VisualStudio.Component.VC.Tools.x86.x64 --add Microsoft.VisualStudio.Component.Windows11SDK.22621 --addProductLang En-us"
```

Isso abre o Visual Studio Installer (janela grande, 10–40 min).
Esperar “All installations are up to date” / Finish.
Reabrir o terminal. Não abrir o IDE Visual Studio (é outro
programa). O que importa é o compilador C++.

---

## D. Extensões do VS Code (ainda no PowerShell)

```powershell
code --install-extension rust-lang.rust-analyzer
code --install-extension esbenp.prettier-vscode
code --install-extension dbaeumer.vscode-eslint
code --install-extension supabase.supabase
```

Cada uma: 5–30 s, termina com `successfully installed`.

**Não instalar:** `rust-lang.rust` (extensão morta, briga com a
rust-analyzer).

Se `code` abrir uma janela do VS Code no meio: deixar. Não
fechar no meio do install.

---

## E. Identidade Git + login GitHub

```powershell
# So gravar global se ainda estiver vazio. Nao sobrescrever identidade de outro projeto.
git config --global user.name
git config --global user.email
# se alguma veio vazia:
git config --global user.name  "VALOR_de_git_user_name"
git config --global user.email "VALOR_de_git_user_email"
# editor: preferir neste repo
git config core.editor "code --wait"
```

Trocar os VALOR_ pelo txt. As aspas ficam.

```powershell
gh auth status
```

**Se já disser Logged in to github.com:** pular o login.

**Se falhar e o txt tiver `github_token`:**

```powershell
echo VALOR_do_token | gh auth login -h github.com -p https --with-token
```

No PowerShell moderno, se `echo` não pipar bem:

```powershell
$t = "VALOR_do_token"
$t | gh auth login -h github.com -p https --with-token
```

**Se só tiver senha / quiser browser:**

```powershell
gh auth login -h github.com -p https -w
```

O que acontece:

1. Terminal mostra um código de um uso (`XXXX-XXXX`).
2. Abre o navegador em `https://github.com/login/device`.
3. Se não abrir: copiar a URL do terminal, colar no Chrome.
4. Tela GitHub:
   - Se não estiver logado: campo **Username or email** =
     `github_email` ou `github_user`; campo **Password** =
     `github_senha`; botão verde **Sign in**.
   - 2FA: app autenticador ou SMS. Humano digita. Esperar.
   - Tela **Device Activation**: colar o código → **Continue**
     → **Authorize github**.
5. Voltar no terminal. Deve aparecer `✓ Logged in`.
6. `gh auth status` de novo.

**Não clicar:** “Skip”, “Cancel”, autorizar app que não seja
GitHub CLI / `gh`.

---

## F. Login Vercel e Supabase (CLI)

Na pasta que for (ainda não precisa ser o repo):

```powershell
npm i -g vercel
npx --yes supabase --version
```

`npm i -g vercel` leva 20–60 s.

```powershell
vercel login
```

1. Pergunta o método: escolher **Continue with Email** ou
   **Continue with GitHub** — o que o txt tiver.
2. Browser abre `vercel.com/...`.
3. Email + senha do txt (`vercel_email`, `vercel_senha`) ou
   “Continue with GitHub” se a conta Vercel é a mesma do GitHub.
4. Botão **Log In** / **Continue**.
5. 2FA se pedir — humano.
6. Terminal: `Congratulations` / logged in.

```powershell
npx --yes supabase login
```

Abre browser `supabase.com`. Email/senha do txt ou GitHub.
Botão **Sign in**. Terminal confirma token salvo.

Se o txt tiver `vercel_token` / `supabase_token` e o login
interativo falhar: anotar e usar o token no passo de link
(`VERCEL_TOKEN` no ambiente da sessão). Não inventar flag.

---

## G. Chegar na pasta do repo

Campo `pasta_local` ou `pasta_projetos` + `slug`.

### Se a pasta JÁ existe (F3a foi nesta máquina)

```powershell
cd "CAMINHO_de_pasta_local"
git pull
```

### Se NÃO existe

```powershell
cd "CAMINHO_de_pasta_projetos"
gh repo clone github_owner/github_repo
cd github_repo
```

Explorer equivalente (se o agente for clicar):
Windows+E → barra de endereço → colar `pasta_projetos` → Enter.
Não criar pasta “Nova pasta” com outro nome.

**Erro `repository not found`:** F3a não criou o remoto ou o
owner está errado. Conferir `GITHUB_REPO_URL` no txt. Não criar
outro repo.

---

## H. Abrir o VS Code NESSA pasta

No PowerShell, já dentro da pasta do repo:

```powershell
code .
```

O ponto é a pasta atual. **Não** `code` sem ponto (abre janela
vazia Recent).

O que você deve ver em 5–15 s:

- Janela “Visual Studio Code”.
- Lado esquerdo: árvore com `src`, `docs`, `poc-html`,
  `package.json`, `crates`.
- Embaixo ou no meio: “Do you trust the authors…?” → clicar
  **Yes, I trust the authors**. Sem isso o terminal integrado
  e as extensões ficam limitados.

Como abrir na mão se `code .` falhar:

1. Ícone VS Code na Área de Trabalho / Menu Iniciar
   (Windows → digitar `Visual Studio Code` → Enter).
2. Menu **File** (Arquivo) → **Open Folder…**
   (`Ctrl+K` depois `Ctrl+O` em alguns layouts; o seguro é o menu).
3. Navegar até `pasta_local` → selecionar a pasta do repo
   (não um arquivo) → **Select Folder**.

Terminal dentro do VS Code (para os próximos comandos, pode
usar este):

- Menu **Terminal** → **New Terminal**.
- Ou `` Ctrl+` `` (aspas invertidas, tecla abaixo de Esc).
- Conferir que a linha de prompt termina na pasta do repo,
  não em `C:\Users\...`.

Não abrir um segundo VS Code na pasta home.

---

## I. Instalar dependências do projeto

No terminal **da pasta do repo**:

```powershell
npm install
```

**O que é:** baixa `node_modules`. Tempo 1–5 min na primeira
vez. Muitas linhas. Erro de verdade é vermelho no **final**
com `exit` ≠ 0, não um `warn` no meio.

```powershell
rustup component add rust-src
cargo test --workspace
```

`cargo test` a primeira vez baixa crates (1–3 min) e roda o
teste `ping` do `crates/core`. Tem que terminar
`test result: ok`.

**Se `npm install` falhar `EPERM` / arquivo travado:** fechar
outros `node`, antivírus isolando a pasta, rodar de novo.
**Se `npm` não existe:** seção C3 + terminal novo.
**Se `cargo` pede MSVC:** C8.

Não rodar `npm run lint` nem `npm run build` agora.

---

## J. Arquivo de ambiente local

Na raiz do repo deve existir `.env.example` (F3a).

### Se a F3b já linkou a Vercel

```powershell
npx vercel link --yes
```

Perguntas possíveis:

- Set up and deploy? → se perguntar deploy agora: **N** (já tem
  git connect). Link only.
- Which scope? → o `vercel_team` do txt. Setas ↑↓ + Enter.
- Link to existing project? → **Y** → escolher
  `vercel_project_name`.

```powershell
npx vercel env pull .env.local --environment=development --yes
```

Cria/sobrescreve `.env.local`. Abrir o arquivo no VS Code
(clique no Explorer esquerdo; arquivos que começam com ponto
às vezes ficam ocultos — no Explorer do Windows: Exibir →
Itens ocultos). Conferir que tem `NEXT_PUBLIC_SUPABASE_URL`.

### Se a F3b ainda não rodou

No VS Code: File → New File → salvar como `.env.local` na
**raiz** (mesmo nível que `package.json`). Copiar as linhas
do `.env.example` e colar os valores do txt.

Não commitar `.env.local`.

---

## K. Subir o Next e olhar o browser

```powershell
npm run dev
```

**Esperado em 10–40 s:**

```
Local: http://localhost:3000
```

(Next 16 / Turbopack pode dizer 3000 ou 3001 se 3000 estiver
ocupado. Usar a URL que **ele** imprimiu.)

1. Abrir Chrome/Edge.
2. Clicar na barra de endereço no topo.
3. Digitar a URL exatamente. Enter.
4. Página do Next (template ou a home deste slug). Não precisa
   ser bonita. Precisa **não** ser tela vermelha de env.

Deixar o terminal do `dev` rodando. Para parar depois:
clicar no terminal e `Ctrl+C` uma vez. Se pedir `Terminate
batch job (Y/N)?` → `Y` Enter.

**Porta ocupada:** a mensagem diz use 3001 ou “kill the other
process”. Usar a porta nova. Não matar processo aleatório.

**Tela vermelha `NEXT_PUBLIC_SUPABASE_URL is not defined`:**
voltar ao J. Parar o dev (`Ctrl+C`), corrigir `.env.local`,
subir de novo. Next só lê `.env.local` na subida.

---

## L. InnoSetup — só `precisa_innosetup=sim`

Não no web-only.

1. Browser → `https://jrsoftware.org/isinfo.php`
2. Download Inno Setup 6 → rodar o instalador → Next defaults.
3. Pasta `installer/` do repo fica para **depois** ter binário
   Rust. Não compilamos `.iss` no nascimento.

---

## M. Aviso único (copiar e mandar)

```
F3d ok.
Repo: (GITHUB_REPO_URL do txt)
Local: (pasta que o code . abriu)
Vercel: (VERCEL_PROJECT_URL ou "pendente F3b")
Supabase: (supabase_project_ref ou "pendente F3b")
code . aberto: sim|não
npm run dev: ok|erro (colar a linha)
cargo test: ok|erro
2FA/UAC que o humano resolveu: (lista ou nenhum)
Próximo: packet da primeira feature poc
```

Não corrigir RA. Não “já implementar o login”.

---

## N. Acceptance desta fase

- [ ] txt lido
- [ ] comandos da seção C7 imprimem versão
- [ ] `gh auth status` logado
- [ ] VS Code aberto **na pasta do repo**, Trust aceito
- [ ] extensões da seção D instaladas
- [ ] `npm install` saiu 0
- [ ] `cargo test --workspace` ok
- [ ] `.env.local` existe
- [ ] `npm run dev` + browser na URL local
- [ ] aviso único enviado
