# F3b — Vercel + Supabase (passo a passo de pessoa)

```
Fase:        F3b
Quem:        agente com navegador + txt
Ler ANTES:   DOC_UNIVERSAL_DADOS.txt
Ordem:       Supabase → gravar keys no txt → Vercel → env → infra MD
Tempo:       15–40 min
UI conferida: 17–18/09/2026
```

2FA / captcha / "Verify it's you" = parar, descrever a tela, humano resolve.

Um Supabase e um Vercel por slug. Nao criar projeto de teste.

---

## 0. Abrir o txt e o navegador

1. Abrir DOC_UNIVERSAL_DADOS.txt (ver 18_DOC_UNIVERSAL_DADOS.md).
2. Chrome ou Edge. Aba nova (Ctrl+T). Nao usar anonimo.

---

## 1. Supabase — entrar

1. Barra de endereco: https://supabase.com Enter.
2. Canto superior direito: botao Sign in. Clicar.
3. Continue with GitHub se a conta for a do GitHub, ou email + supabase_senha e Sign in.
4. 2FA = humano.
5. Esperar o Dashboard (2–8 s). Se ficar no site de marketing, clicar Dashboard no menu de cima.

Erro Invalid login: conferir o txt. Nao criar conta nova se supabase_org ja existe.

---

## 2. Supabase — criar o projeto

1. No topo, Organization = supabase_org. Se outra, clicar o nome e trocar.
2. Botao New project. Nao clicar New Organization.
3. Campos:
   - Project name = supabase_project_name
   - Database password = gerar e GRAVAR ja em DATABASE_PASSWORD= no txt
   - Region = supabase_region (Sao Paulo / sa-east-1 se existir). Nao muda depois.
   - Plan = Free salvo o txt mandar Pro
4. Create new project. Nao Cancel.
5. Spinner 1–3 min. Nao recarregar em loop. Nao criar segundo projeto.
6. Overview abre em /dashboard/project/REF. Copiar o REF para supabase_project_ref=.

---

## 3. Keys

### 3.1 Connect

1. Topo: botao Connect.
2. Framework: Next.js.
3. Project URL -> NEXT_PUBLIC_SUPABASE_URL= (https://REF.supabase.co).
4. Key publishable/anon -> linhas do txt.
5. Fechar o X.

### 3.2 Settings -> API Keys (tela 2026)

1. Esquerda: Project Settings (engrenagem).
2. Item API Keys. URL termina em /settings/api-keys.
   Nao procurar Settings -> API (pagina velha).
3. Legacy API keys: anon -> NEXT_PUBLIC_SUPABASE_ANON_KEY; service_role -> SUPABASE_SERVICE_ROLE_KEY (clicar o olho, copiar o JWT inteiro).
4. Publishable key / Secret keys: sb_publishable_... e secret -> PUBLISHABLE e SUPABASE_SECRET_KEY.
5. Create new API keys: SO se o Connect nao mostrou key nenhuma.
   Projeto novo ja nasce com key. Clicar gera key a mais sem precisa.
6. DATABASE_URL / URI: so gravar se o F1 pediu migration ou crate falando com Postgres.
   Nao e obrigatorio no nascimento web.

---

## 4. Tabela — SO se o F0/F1 disse dado persistido

Se o HTML era mock em memoria e o F0 marcou persistido=nao: pular esta secao.
Nao criar tabela "para ja deixar pronto".

1. Esquerda: Table Editor -> New table.
2. Name em minusculo do negocio do HTML.
3. Add column so para campo que o HTML aprovado ja usa.
4. RLS frouxo/desligado (RA-05). Create.
5. Nao clicar Delete project, Pause, New organization, Enable branching.

---

## 5. Bucket so se a feature mandar arquivo

Storage -> New bucket -> nome uploads ou o do txt -> Public ligado no MVP (RA-07) -> Create -> gravar NEXT_PUBLIC_STORAGE_BUCKET.

---

## 6–8. Vercel

1. Aba nova https://vercel.com -> Log in (GitHub ou vercel_email/senha).
2. Canto superior esquerdo: team switcher = vercel_team ANTES de criar.
3. Add New... -> Project (nao Domain, nao Team).
4. Import Git Repository. Se GitHub nao conectado: Adjust GitHub App Permissions / Connect GitHub -> Authorize Vercel -> Only select repositories -> marcar owner/repo -> Save. F5 na lista se nao aparecer (5–20 s).
5. Import no repo CERTO.

Configure Project:
- Project Name = vercel_project_name
- Framework Preset = Next.js
- Root Directory = .
- Install Command = npm install
- Deploy uma vez.

Build 1–4 min. URL *.vercel.app -> VERCEL_PROJECT_URL=. Se vermelho, ler a ultima linha (quase sempre env) e ir a secao 9 + Redeploy. Nao criar outro projeto.

---

## 9. Env na Vercel

1. Card do projeto -> sidebar Settings ou Environment Variables.
2. Key EXATA, Value sem aspas, Type Secret para service_role, Config para NEXT_PUBLIC_*, alvos Production + Preview + Development.
3. Enable access to System Environment Variables: deixar como estiver.
   Nao precisa ligar no nascimento.
4. Redeploy so se o deploy anterior falhou por env ou se as vars
   foram adicionadas DEPOIS do primeiro deploy. Deploy verde = nao
   mexer.

CLI se o browser travar, na pasta do repo:

    npx vercel link --yes
    printf %s VALOR | npx vercel env add NOME production --yes

Repetir preview e development. vercel env pull .env.local --environment=development --yes.

---

## 10. Fechar

Atualizar o txt. ENVIRONMENT_TABLE + linha em MUDANCAS_INFRA. F3d pode puxar env.
