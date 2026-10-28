# F3c — Absorver repositórios públicos

```
Fase:        F3c
Quem:        Grok pesquisa · assignee local copia o recorte
Quando:      DEPOIS da F3a (árvore existe). Pode paralelo a F3b/F3d
             se touch não cruzar.
Refs:        GitHub search (web + gh + API)
Pesquisado:  17/09/2026
```

Não reescrever commodity. Não puxar outro framework.

**Padrao desta fase: PULAR.** So roda se o F1 listou uma peca
concreta para absorver. Pesquisa "por se acaso" nao e nascimento.
Nada absorvido = sucesso.

---

## 1. O que se absorve neste ciclo

| Precisa | Busca típica | Onde pousa |
|---|---|---|
| Cliente Supabase no Next App Router | `supabase next.js app router example official` | `src/shared/lib/supabase.ts` |
| Login e-mail / OAuth mínimo | repo oficial supabase examples | `src/modules/.../ui` + route handler |
| Upload storage | `supabase storage next.js` | pasta do módulo que manda arquivo |
| Server action pattern | exemplo Next 15/16 da Vercel | `src/app/.../actions.ts` |
| Crate auxiliar (uuid, serde, tokio) | crates.io, não monorepo aleatório | `crates/core/Cargo.toml` |

Não absorver: clone inteiro, dashboard admin de outro produto,
regra de negócio.

---

## 2. Como pesquisar (oficial / atual)

### 2.1 Web

```
https://github.com/search?q=<termos>&type=repositories
```

Filtros úteis na UI 2026: Language, Stars, Topics. Ordenar por
**Recently updated** depois de achar candidatos com estrela.

Busca dirigida, um termo por feature `F-0n`:

```
org:supabase next.js app router
org:vercel next.js example
supabase-js createBrowserClient createServerClient next
```

### 2.2 CLI

```bash
gh search repos "supabase next.js app router" --limit 10 --sort stars
gh search code "createBrowserClient" --language ts --filename client.ts --limit 10
```

### 2.3 Este cérebro

GitHub connector `search_repositories` / `search_code` com os
mesmos termos. Não clonar 10 repos.

---

## 3. Ficha do candidato (obrigatória no MD de execução)

```
url:
licença: MIT|Apache-2.0|outra
commit/tag olhado:
o que copiar (paths):
para qual touch nosso:
o que NÃO copiar:
estrelas / last push:   (foto, não critério único)
```

Licença incompatível (GPL em produto que o humano não quer GPL) =
descarta. Se incerto, uma linha para o humano — não trava o resto
das features.

---

## 4. Como copiar

1. Abrir o arquivo no GitHub (raw) ou `gh api`.
2. Copiar o **recorte** para o `touch` da F3a.
3. Ajustar import alias `@/` e nomes de env **deste** Perfil
   (`NEXT_PUBLIC_SUPABASE_URL`, etc.).
4. Uma linha no `PASTA.md` de destino: origem + licença.
5. Não commitar o clone do repo alheio como submodule no
   nascimento.

Packet próprio se o recorte for maior que um arquivo.

---

## 5. Referências estáveis para começar (verificar na hora)

Estas URLs mudam; o agente **abre e confere** a data. Não colar
código de memória.

- Next App Router + Supabase: docs atuais
  `https://supabase.com/docs/guides/auth/quickstarts`
  e o Connect dialog do próprio projeto (F3b) já gera snippet
  Next.js.
- `createBrowserClient` / `createServerClient`: pacote
  `@supabase/ssr` (não inventar client só com `@supabase/supabase-js`
  no App Router se o doc oficial mandar `@supabase/ssr`).
- Exemplos Vercel: `https://github.com/vercel/next.js/tree/canary/examples`

No nascimento, o Connect da F3b + um client gerado por nós costuma
bastar. F3c é para quando o F1 listou uma peça que já existe pronta.

## 6. Se não houver candidato óbvio

Seção no MD: `nada absorvido`. Isso é sucesso. Não “inspirar”
num monorepo de 400 stars.

## 7. Pronto

Cada recorte tem casa em `touch` ou a seção diz nada. RA-15
assume supply-chain não revisada a fundo.


---

## Passo a passo de pessoa

1. Abrir Chrome. Aba nova.
2. https://github.com/search Enter.
3. Campo "Search GitHub" no topo: colar UM termo da tabela deste arquivo (ex. `org:supabase next.js app router`). Enter.
4. Abaixo da busca: clicar **Repositories** (nao Code ainda).
5. A direita: Language TypeScript / Stars. Sort: Recently updated depois de achar 2–3 candidatos.
6. Abrir o candidato em aba nova. Ler README 30 s. Licenca no topo a direita (MIT / Apache). Last push no sidebar.
7. Nao clicar Fork, Star, Code -> Download ZIP para "usar o repo inteiro".
8. Entrar na pasta do arquivo util (blob). Botao Raw. Copiar o recorte. Colar no touch do NOSSO repo no VS Code.
9. Ajustar imports `@/` e nomes de env do txt. Uma linha no PASTA.md: url + licenca.
10. Se nao houver candidato obvio em 10 min: escrever "nada absorvido" no MD de execucao e parar.

Pelo terminal, na pasta qualquer:

    gh search repos "supabase next.js app router" --limit 10 --sort stars
