# F1 — Features, regras, MDs base, Perfil

```
Fase:        F1
Quem:        Grok (ou Cowork) a partir do F0
Automatizar: sim, depois do F0 existir
Saída:
  docs/concepcao/01_FEATURES.md
  docs/concepcao/02_REGRAS.md
  docs/concepcao/03_MAPA_DE_PASTAS.md
  docs/concepcao/04_PERFIL_PROJETO.md
  docs/ambiente/ENVIRONMENT_TABLE.md
  docs/ambiente/RISCOS_ASSUMIDOS.md  (cópia do template)
Refs:        16 · 09 · 17 · conceitos/CONCEITO_ESTRUTURA_NEXTJS_RUST.md
Pesquisado:  17/09/2026
```

## 1. Features

Cada linha:

```
F-01 | frase | aceite clicável | módulo | poc: sim|não
```

`poc: sim` = entra no HTML da F2. O resto espera o repo.

Não copiar regra de TF / VP / Áurea.

## 2. Perfil — pedir tudo de uma vez antes da F3

Campos (gravar no Doc do Drive ou arquivo local que o humano indicar):

```
slug:
nome_visivel:
github_owner:
github_repo:
visibilidade: private|public
vercel_team_ou_user:
vercel_project_name:
supabase_org:
supabase_project_name:
supabase_region:          (ex. sa-east-1)
precisa_docker: sim|não
precisa_innosetup: sim|não
email_conta_github:
email_conta_vercel:
email_conta_supabase:
senha_ou_token_github:
senha_ou_token_vercel:
senha_ou_token_supabase:
DATABASE_URL:
NEXT_PUBLIC_SUPABASE_URL:
NEXT_PUBLIC_SUPABASE_ANON_KEY:
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
SUPABASE_SERVICE_ROLE_KEY:
SUPABASE_SECRET_KEY:
maquina_local: windows|mac|linux
pasta_local:
editor: vscode + claude-code
fonte_do_perfil: Drive url | path
```

Campo vazio não trava o F1. Trava só o passo da F3 que precisar dele.
RA-01 cobre senha no Doc.

## 3. ENVIRONMENT_TABLE

Uma linha por variável. Nomes canônicos deste ciclo:

| Nome | Onde | Quem lê |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel + `.env.local` | browser / Next |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | idem | browser (legado) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | idem | browser (key nova, 2026) |
| `SUPABASE_SERVICE_ROLE_KEY` | server / `.env.local` | server only |
| `SUPABASE_SECRET_KEY` | server | server (key nova) |
| `DATABASE_URL` | server | migrations / crate |

Valores se o humano já passou. Senão, nome só.

## 4. Mapa de pastas

Copiar a árvore de `09` + `CONCEITO_ESTRUTURA_NEXTJS_RUST.md` e
trocar `<dominio>` pelo módulo das features.

## 5. Riscos

Copiar `templates/RISCOS_ASSUMIDOS.md` para
`docs/ambiente/RISCOS_ASSUMIDOS.md`. Não corrigir nenhum RA.

## 6. Pronto

Toda feature tem aceite. Perfil pedido. Próximo: F2.


---

## Passo a passo de pessoa / agente

1. Copiar templates/DOC_UNIVERSAL_DADOS.txt para o Drive ou para pasta_projetos.
2. Abrir o txt. Preencher bloco humano/maquina + GitHub/Vercel/Supabase (email, senha, token se ja tiver).
3. Preencher bloco projeto atual (slug, owner, repo, nomes Vercel/Supabase). Keys de produto ficam vazias ate a F3b.
4. Escrever 01_FEATURES.md, 02_REGRAS.md, 03_MAPA, 04_PERFIL (o Perfil pode so apontar para o txt: `fonte_do_perfil=`).
5. Copiar templates/RISCOS_ASSUMIDOS.md -> docs/ambiente/RISCOS_ASSUMIDOS.md.
6. Nao abrir Vercel. Nao criar repo. Campo vazio nao trava o F1.
