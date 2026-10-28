# F3a — Árvore canônica + rituais + GitHub

```
Fase:        F3a
Quem:        Grok gera árvore neste workspace OU assignee local cria
             na pasta definitiva. Um lugar só.
Entrada:     F0–F2 aprovados · Perfil com github_owner/repo
Saída:       origin/main com Next + crate + docs + poc-html/
Refs oficiais (17/09/2026):
  https://cli.github.com/manual/gh_repo_create
  https://cli.github.com/manual/gh_auth_login
  https://nextjs.org/docs/app/api-reference/cli/create-next-app
  create-next-app latest = 16.3.5 (11/09/2026); Node >= 20.9
  https://learn.microsoft.com/en-us/windows/dev-environment/rust/setup
```

Não instalar Vercel/Supabase aqui. Não pesquisar repo alheio aqui.

---

## 1. Auth GitHub (se ainda não houver)

Preferir CLI. Dashboard só se o CLI falhar.

```powershell
gh auth status
```

Se falhar:

```powershell
# Opção A — browser
gh auth login -h github.com -p https -w

# Opção B — token do Perfil (RA-01)
echo <senha_ou_token_github> | gh auth login -h github.com -p https --with-token
```

Campos do fluxo interativo `gh auth login` (se cair nele):

1. `Where do you use GitHub?` → **GitHub.com**
2. `Preferred protocol` → **HTTPS**
3. `Authenticate Git with GitHub credentials?` → **Yes**
4. `How would you like to authenticate?` → **Login with a web browser**
   ou **Paste an authentication token**

Pronto quando `gh auth status` mostrar `Logged in to github.com`.

---

## 2. Scaffold Next.js (não-interativo)

Node 20.9+ (LTS via `OpenJS.NodeJS.LTS` na F3d). Se esta máquina
já tem Node, seguir.

**Não** rodar `create-next-app` sem flags — o prompt de 2026 pergunta
“recommended defaults / customize / reuse previous” e o agente
interativo erra.

Comando canônico desta máquina (npm, TS, App Router, src/, Tailwind,
ESLint, alias `@/*`):

```bash
npx create-next-app@latest . --ts --app --src-dir --tailwind --eslint --use-npm --import-alias "@/*" --yes
```

Se a pasta não estiver vazia (já tem `docs/` e `poc-html/`), **não**
rodar create-next-app em `.`. Duas saídas:

- Criar numa subpasta `_next_tmp`, mover `src/`, `app` internals,
  `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.*`,
  `eslint.config.*` para a raiz, apagar `_next_tmp`.
- Ou gerar o `package.json` + `src/app` à mão no mapa do `09`
  (mais lento; só se o create-next-app recusar pasta suja).

Defaults atuais do `create-next-app@latest` se `--yes`: TypeScript,
Tailwind, ESLint, App Router, Turbopack no `dev`, alias `@/*`,
`AGENTS.md` da Vercel. **Não apagar** o `AGENTS.md` do Next; **somar**
o nosso `AGENTS.md` da Máquina (ou um parágrafo no mesmo arquivo).

`package.json` scripts que o Ritual deste slug deve listar:

```
dev, build, start, lint
```

Typecheck: `npx tsc --noEmit` (Next 16 pode não ter script `typecheck`
pronto — criar se faltar).

---

## 3. Scaffold Rust

Na raiz do mesmo repo:

```bash
# workspace
```

`Cargo.toml` na raiz:

```toml
[workspace]
resolver = "2"
members = ["crates/core"]
```

```bash
mkdir -p crates/core/src
```

`crates/core/Cargo.toml`:

```toml
[package]
name = "core"
version = "0.1.0"
edition = "2021"

[dependencies]
```

`crates/core/src/lib.rs`:

```rust
pub fn ping() -> &'static str { "ok" }

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn ping_ok() { assert_eq!(ping(), "ok"); }
}
```

`crates/PASTA.md` explica o crate. Não precisa `cargo test` ainda
(E3) — baseline na F3d.

Windows: rustc MSVC precisa das C++ Build Tools. Isso é **F3d**,
não esta fase.

---

## 4. Docs e prova

Copiar para dentro do repo, se ainda estiverem só no workspace Grok:

```
docs/diario/          Padrão + Ritual DESTE slug (comandos reais)
docs/concepcao/       00–04
docs/ambiente/        ENVIRONMENT_TABLE + RISCOS_ASSUMIDOS + MUDANCAS_INFRA
poc-html/             congelada
```

Ritual de Sessão deste slug lista:

```
npm run dev
npx tsc --noEmit
npm run build          # só no fim da branch
cargo test --workspace # só no fim da branch / tópico
```

`.gitignore` mínimo (create-next-app já traz boa parte):

```
node_modules
.next
out
target
.env
.env.local
*.iss.bak
```

`.env.example` com **nomes** das env da tabela. `.env.local` pode
nascer aqui se o Perfil já tem valor (RA-02).

---

## 5. Git local + remoto

```bash
git init -b main
git add -A
git commit -m "chore: nascimento F3a <slug>"
```

Criar o remoto **a partir desta pasta** (oficial, 2026):

```bash
gh repo create <github_owner>/<github_repo> --private --source=. --remote=origin --push --description "<uma frase do F0>"
```

Trocar `--private` por `--public` se o Perfil mandar.

Flags que **não** usar neste passo: `--clone` (já estamos na pasta),
`--add-readme` (já temos README), `--gitignore` (já temos).

Se o repo remoto já existe:

```bash
git remote add origin https://github.com/<owner>/<repo>.git
git push -u origin main
```

Confirmar:

```bash
gh repo view --web
git status
```

Um commit só. E6.

---

## 6. Dashboard GitHub (só se o CLI falhar)

1. Logado em https://github.com
2. Canto superior direito **+** → **New repository**
3. Owner = `github_owner` do Perfil
4. Repository name = `github_repo`
5. Private / Public = Perfil
6. **Não** marcar Add README / gitignore / license (já temos)
7. Create repository
8. Na página vazia, copiar a URL HTTPS e `git remote add` + push

---

## 7. Pronto

- `origin/main` existe
- Next na raiz ou `src/app`
- `crates/core` compila na cabeça (teste na F3d)
- `poc-html/` dentro
- Ritual deste slug preenchido

Próximo: F3b. F3c só depois desta árvore existir.


---

## Passo a passo de pessoa (Windows)

Ler o DOC_UNIVERSAL_DADOS.txt antes. Se Node/Git/gh ainda nao existem, a F3d secao C vem ANTES desta fase na pratica — ou instale so Git+Node+gh aqui.

### 1. Pasta

1. Windows+E (Explorer).
2. Barra de endereco no topo: colar pasta_projetos do txt. Enter.
3. Clique direito no vazio -> Novo -> Pasta. Nome = slug. Enter.
4. Dois cliques na pasta. Esta e a raiz do repo. Nao criar "Nova pasta" dentro de novo.

### 2. Terminal nessa pasta

Na barra de endereco do Explorer, clicar, apagar o texto, escrever `powershell`, Enter. Abre PS ja no lugar. Alternativa: Shift+clique direito no vazio -> "Abrir no Terminal".

### 3. create-next-app SEM wizard

Se a pasta ja tem docs/ e poc-html/, create-next-app em `.` pode recusar. Entao:

    npx create-next-app@latest _next_tmp --ts --app --src-dir --tailwind --eslint --use-npm --import-alias "@/*" --yes

Esperar 1–4 min (baixa o pacote). Nao responder prompt: as flags matam o wizard. Se mesmo assim perguntar "Would you like to use the recommended Next.js defaults?" -> seta para Yes / recommended, Enter.

Mover o que o Next criou para a raiz (src, public, package.json, next.config.*, tsconfig.json, postcss*, eslint*, next-env.d.ts, AGENTS.md do Next). Apagar _next_tmp. Somar o AGENTS da Maquina, nao apagar o do Next.

Se a pasta estiver vazia, rodar o mesmo comando com `.` no lugar de `_next_tmp`.

Erro "directory not empty": usar _next_tmp. Erro Node version: F3d C3.

### 4. Crate Rust

Na mesma pasta, criar crates/core como o bloco Cargo.toml deste arquivo (secao 3). Nao abrir Visual Studio.

### 5. Docs + poc-html

Copiar docs/ e poc-html/ do workspace da Maquina / F2 para esta pasta. Conferir no Explorer que existem.

### 6. Git primeiro commit

    git init -b main
    git add -A
    git commit -m "chore: nascimento F3a slug"

Se git pede identity: git config --global com git_user_name e git_user_email do txt, commitar de novo.

### 7. Repo no GitHub pelo terminal

    gh auth status
(se falhar: mesmo login da F3d secao E)

    gh repo create OWNER/REPO --private --source=. --remote=origin --push --description "frase do F0"

OWNER/REPO = github_owner/github_repo. --public se o txt mandar.

Esperado: URL https://github.com/OWNER/REPO e branch main no remoto.

### 8. Repo pelo site se o gh falhar

1. Chrome -> https://github.com -> Sign in (github_email / github_senha). 2FA = humano.
2. Canto superior direito: icone **+** -> **New repository**.
3. Owner = github_owner. Repository name = github_repo.
4. Private (bolinha). Nao marcar Add README, gitignore, license.
5. Botao verde Create repository.
6. Tela vazia: copiar a URL HTTPS.
7. No PowerShell da pasta:

    git remote add origin URL
    git push -u origin main

Se pedir login Git no popup: token no lugar da senha (github_token), nao a senha da conta — GitHub recusa senha em git push.

### 9. Conferir

Chrome -> a URL do repo. Deve listar src, docs, poc-html, package.json, Cargo.toml. Se 404: owner errado ou ainda privado em outra conta.
