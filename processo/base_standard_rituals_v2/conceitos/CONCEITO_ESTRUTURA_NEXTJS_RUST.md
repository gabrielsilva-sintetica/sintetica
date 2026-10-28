# Conceito — Estrutura Next.js + Rust (linguagem)

```
Família:     Execução (mapa de estrutura, não produto)
Gerado em:   16/09/2026
Serve para:  qualquer Repositório Conceitual da primeira leva
```

---

## 1. Stack canônica do conceito

- **Rust** — `crates/`, `Cargo.toml`, `cargo test` / `clippy` / `fmt`
- **Next.js** (App Router) + TypeScript/JavaScript + **npm**
- **Supabase** (Postgres, auth, storage) quando houver dado
- **Vercel** para o Next; **GitHub** para o repo
- **Docker** só se o alvo isolar runtime
- **InnoSetup** só se o alvo entregar `.exe` / driver Windows (`installer/`)
- Pasta `src/modules/<dominio>` como unidade de frente JS
- UI só fala com o próprio módulo, com `shared/contracts`, ou com
  binding explícito do crate (wasm / napi) documentado em PASTA.md
- Standard Rituals plantados em `docs/` no dia zero

Não faz parte do nascimento: Stripe ao vivo, filas, multi-tenant
real, design system completo, MCP, painel da Máquina de Vendas.

---

## 2. Árvore-esqueleto

Ver também `09_ORGANIZACAO_DE_REPOSITORIO.md`. Recorte que o
scaffold do passo 2 deve criar:

```
src/
  app/
    (public)/
    (app)/
      <dominio>/
        page.tsx
    api/
      <dominio>/
  modules/
    <dominio>/
      PASTA.md
      domain/          tipos, regras puras, sem fetch
      application/     casos de uso
      infra/           db, http, adapters
      ui/              componentes deste domínio
  shared/
    PASTA.md
    contracts/
    ui/
    lib/
crates/
  PASTA.md
  <bin-ou-lib>/
package.json
Cargo.toml
```

`app/` é fino. Regra de negócio gorda em `modules/<dominio>/domain`.
Se o agente começa a pôr regra em `page.tsx`, o MD da pasta `app`
precisa dizer que isso é violação.

---

## 3. Frentes típicas no scaffold

| Frente | Touch | Não toca |
|---|---|---|
| domínio JS | `src/modules/<dominio>/**`, rotas desse domínio | `shared/contracts` e `crates/` sem packet |
| crates Rust | `crates/<nome>/**`, `Cargo.toml` | UI Next sem binding documentado |
| contratos | `src/shared/contracts/**` | UI |
| ritual/docs | `docs/**` | código de produto, salvo MD de pasta |
| polish | depois do merge | tudo, antes do merge |

No repo de um só conceito, um agente por vez ainda assim respeita
a tabela: não misturar packet de UI com packet de migration se os
aceites forem distintos e árduos — E9.

---

## 4. Scripts que o Ritual do produto vai listar

O Ritual de Sessão do conceito declara, quando existirem:

- `npm run dev` / `build` / `typecheck` / `lint` / `test`
- `cargo test` / `cargo clippy` / `cargo fmt --check`
- `docker build` só se o repo tiver Dockerfile de propósito
- compilação InnoSetup só no packet que entrega instalador

Efficiency Rules mandam: esses comandos rodam no baseline (uma vez,
se o packet pedir) e no fim do tópico grande / da branch. Não a
cada arquivo. Não pular a ferramenta; não transformá-la em ritual
por parágrafo.

O scaffold não precisa ter suíte completa no dia zero. Precisa ter
o lugar onde a suíte vai viver (`tests/PASTA.md`).

---

## 5. App Router — regras para não explodir o isolamento

- Rota de um domínio não importa `modules/outro/infra`.
- Se admin precisa ver saldo, admin importa um **caso de uso
  publicado** em `shared/contracts` ou chama application do
  financeiro via interface, não via query interna do financeiro.
- Server action privilegiada é backend explícito: MD + packet.

---

## 6. O que o README do repo conceitual diz no parágrafo 1

```
Este repositório é o Conceito de <X>.
Não é cliente real. Não é Áurea, Track n Field, Via Permuta
nem Máquina de Vendas.
Stack: Rust + Next.js + Supabase + Vercel + GitHub + npm.
Rituais: docs no cérebro Veluna + docs/diario aqui.
Primeira ação de um agente: ler docs/conceitos/CONCEITO.md
e o packet da sessão. Não varrer src/.
```

---

## 7. Teste de pronto da estrutura

Dois packets concomitantes com `touch` disjunto conseguem ser
descritos sem cruzar pasta. Um terceiro packet de contrato é o
único que muda `shared/contracts`.
