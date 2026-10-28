# F4 — Publicação oficial: domínio, DNS, e-mail, Auth

```
Fase:        F4
Quem:        agente local + navegador. Grok não clica DNS.
Quando:      humano disse "publica no domínio"
Não é:       F0–F3d
Ler ANTES:   DOC_UNIVERSAL_DADOS.txt · MUDANCAS_INFRA
UI:          18/09/2026
```

2FA / captcha / Domain Protection = descrever a tela, humano resolve.

---

## A. Abrir o turno (obrigatório)

1. Abrir `DOC_UNIVERSAL_DADOS.txt`. Campos desta fase:
   `slug`, `vercel_team`, `vercel_project_name`, `VERCEL_PROJECT_URL`,
   `dominio=` (se ainda não existir no txt, PERGUNTAR uma vez),
   `dns_host=` (godaddy|hostgator|wix|cloudflare|registro.br|namecheap|outro),
   emails/senhas das contas, `supabase_project_ref`.
2. Se `dominio` ou `dns_host` vazios: **parar e perguntar**. Não adivinhar.
3. Bloco de Notas / Drive: acrescentar no txt, se faltar:
   ```
   dominio=
   dns_host=
   dominio_www_ou_apex=www
   resend_api_key=
   google_oauth_client_id=
   google_oauth_client_secret=
   ```
4. Abrir o repo no VS Code (`code .` na pasta_local).
5. Criar/abrir `docs/ambiente/MUDANCAS_INFRA.md` e colar:

```
## AAAA-MM-DD · F4 inicio
Autor: agente
Alvo: DNS | dominio Vercel | SMTP | OAuth
Onde:
Antes: (colar lista de records OU "print salvo em ...")
Depois: (preencher no fim)
Por que: humano pediu publicacao oficial
Como reverter: apagar so o record que esta sessao criou
```

6. Print da zona DNS atual (passo C) **antes** de Add Record.
7. Chrome ou Edge. Aba nova. Nao anonimo.

Se o F1 nao pediu dominio / e-mail proprio / Google: **nao abrir esta fase**.

---

## B. Decidir o que esta sessao faz (30 s)

Marcar internamente UM ou mais. O que nao estiver marcado nao se clica.

- [ ] D1 Dominio na Vercel + CNAME/A no DNS
- [ ] D2 Resend + records + SMTP Supabase
- [ ] D3 Google Auth (Cloud + provider Supabase)
- [ ] D4 Site URL / Redirect no Supabase (quase sempre junto com D1)

Padrao se o humano so disse "publica o site no dominio.com": **D1 + D4**.
Nao fazer D2/D3 "ja que estamos no painel".

---

## C. Descobrir quem manda no DNS (antes de editar)

1. Aba nova. Ir em `https://www.whatsmydns.net/#NS/DOMINIO` (trocar DOMINIO).
2. Anotar os NS (`ns*.cloudflare.com` = Cloudflare; `ns*.godaddy` = GoDaddy;
   `dns*.hostgator` / `ns*.hostgator` = HostGator; `ns*.wixdns` = Wix).
3. Comparar com `dns_host` do txt. Se divergir, o **NS vence**. Edita-se la.
4. Abrir o painel certo na secao E–I. Nao abrir os cinco.

---

## D. Vercel — adicionar o dominio (D1)

### D.1 Entrar

1. Barra: `https://vercel.com` Enter.
2. Se nao estiver logado: Log in com vercel_email/senha ou GitHub do txt.
3. Team switcher (canto superior esquerdo) = `vercel_team`.
4. Clicar o card do `vercel_project_name`.

### D.2 Tela Domains

1. Sidebar esquerda do **projeto**: **Settings**.
2. Dentro de Settings, item **Domains**.
3. Campo no topo ("Add Domain" / input). Clicar.
4. Digitar exatamente o host que o humano quer.
   - Site em www: `www.dominio.com` primeiro.
   - Apex (`dominio.com`) so se o humano pediu os dois.
5. Botao **Add**. Uma vez.
6. A linha do dominio aparece com estado Invalid / Pending.

### D.3 Copiar o que a Vercel quer (nao inventar)

Na mesma linha / painel de instrucao:

- Se pedir **CNAME**: anotar Name (geralmente `www`) e Value
  (algo como `cname.vercel-dns-0.com` ou `xxxx.vercel-dns-017.com`).
  Colar no txt:
  `vercel_cname_name=` e `vercel_cname_value=`
- Se pedir **A**: anotar Name `@` e o IPv4 da **desta** tela.
  `vercel_a_name=@` `vercel_a_value=`
- Se oferecer "Use Vercel Nameservers" / Enable Vercel DNS:
  **nao clicar**. Continuar no DNS atual.

Deixar esta aba aberta. Vai colar no painel DNS.

### D.4 Nao clicar na Vercel

Remove, Redirect em cadeia, Buy Domain, Nameservers Edit,
segundo projeto com o mesmo dominio.

---

## E. GoDaddy — colar o record (se NS for GoDaddy)

1. Aba nova: `https://www.godaddy.com` → **Sign In** (canto direito).
   Usuario/senha do txt. 2FA = humano.
2. Menu da conta → **Domain Portfolio** (lista de dominios).
   Se cair no "Websites + Marketing", voltar e procurar **Domains**.
3. Clicar o **nome do dominio** (nao o botao "Build site").
4. Pagina Domain Settings. Aba ou link **DNS**.
   Variante: Additional Settings → **Manage DNS**.
5. Ver a tabela. Print / copiar as linhas A, CNAME, MX, TXT para o MD.
6. Botao **Add New Record** (ou Add).
7. Dropdown **Type**:
   - CNAME da Vercel: Type CNAME. Name = so o prefixo (`www`),
     sem `.dominio.com`. Value = `vercel_cname_value`. TTL 1 Hour / default.
   - A da Vercel: Type A. Name = `@`. Value = IPv4. TTL default.
   - TXT Resend: Type TXT. Name = o host do Resend (`send` ou
     `resend._domainkey` ou `_dmarc`). Value = colar inteiro.
8. **Save**. Se Domain Protection pedir codigo: humano.
9. Nao clicar Nameservers, Transfer, Delete record nos MX existentes.
10. Voltar na aba Vercel. Esperar 1–5 min. Refresh na linha Domains.
    Valid = seguir D4/Supabase. Ainda Invalid apos 30 min: conferir
    whatsmydns CNAME. Nao adicionar o mesmo CNAME de novo.

---

## F. HostGator / cPanel

1. `https://financeiro.hostgator.com.br` ou o portal que o humano
   usar → login txt.
2. Botao **cPanel** do dominio (nao so "Site Publisher").
3. No cPanel, campo Search no topo: digitar `Zone` → clicar
   **Zone Editor**.
4. Tabela de dominios. Conferir a linha certa. **Gerenciar** / Manage.
5. Print da lista.
6. **Adicionar Registro** ou `+ CNAME` / `+ A` / `+ TXT`.
7. Modal:
   - Tipo
   - Nome/Host = prefixo (`www`) ou `@` conforme a Vercel
   - Destino/Record = valor copiado
   - TTL default
8. Add / Save Record.
9. Nao Delete em `mail` nem MX.
10. Voltar Vercel, refresh.

Se o cPanel for de dominio temporario (`*.hostgatorsite.com`):
parar. Essa zona nao publica o dominio real.

---

## G. Wix

1. `https://manage.wix.com` → login.
2. Esquerda ou topo: **Domains**.
3. Ao lado do dominio: icone **…** / Domain Actions.
4. Ler o modo:
   - **Manage DNS Records** disponivel = DNS no Wix. Editar aqui.
   - Aviso "connected by pointing" = DNS **nao** e no Wix.
     Fechar Wix. Ir ao registrador (E/F/H/I).
5. Manage DNS Records.
6. Secao CNAME (Aliases) → **+ Add Record**.
   Host/Name = `www`. Points to = valor Vercel. Save.
7. Secao A → so se a Vercel pediu A no apex. Nao apagar A antigo
   antes de o humano aceitar sair do site Wix.
8. MX: Domain Actions → Edit MX Records. **Nao abrir** se D2/D1
   nao pediu e-mail.
9. Voltar Vercel.

---

## H. Cloudflare

1. `https://dash.cloudflare.com` → login.
2. Clicar a **zona** (dominio).
3. Sidebar **DNS** → **Records**.
4. Print da tabela.
5. **Add record**.
6. Type / Name / IPv4 address ou Target = valores da Vercel ou Resend.
7. TTL = Auto.
8. Proxy status (nuvem):
   - Record da Vercel: **DNS only** (nuvem cinza). Clicar a nuvem
     se estiver laranja ate ficar cinza.
   - TXT / MX: sem nuvem.
   - CNAME de verificacao Resend/Google: **DNS only**.
9. Save.
10. Nao Overview "Change nameservers". Nao Delete em massa.
11. Voltar Vercel.

---

## I. Registro.br / Namecheap / outro

**Registro.br**

1. `https://registro.br` → Acessar Conta.
2. Dominios → clicar o dominio.
3. Aba **DNS** ou "Editar zona".
4. Adicionar o tipo. Nome + valor. Salvar.
5. Se a zona for "DNS do Registro.br" padrao sem editor fino:
   o humano pode ter DNS em outro lugar (Cloudflare). Voltar ao C.

**Namecheap**

1. `https://ap.www.namecheap.com` → Domain List.
2. **Manage** na linha do dominio.
3. Aba **Advanced DNS**.
4. **Add New Record**. Type CNAME/A/TXT. Host. Value. Save All Changes.
5. Nao "Transfer DNS to Namecheap" se ja esta em Cloudflare.

**Hostinger / Google Domains / Squarespace:** Domains → DNS /
Custom records → Add. Mesma logica: um record, valor copiado.

---

## J. Conferir D1

1. `https://www.whatsmydns.net/#CNAME/www.dominio.com` (ou #A no apex).
   Alguns quadrados verdes com o valor Vercel = bom. Todos falhando
   apos 2 h = valor errado, nao "espera mais um dia" sem conferir.
2. Aba Vercel Domains: estado Valid + certificado.
3. Chrome: `https://www.dominio.com` (ou o host). Cadeado.
   Se certificado pendente: esperar ate 1 h. Nao misturar http.
4. Gravar `dominio_oficial=` no txt.
5. Seguir L (Site URL) se D4 marcado.

---

## K. Resend + SMTP (so D2)

### K.1 Conta

1. `https://resend.com` → Sign in / Sign up com e-mail do txt.
2. Sidebar **API Keys** → Create se `resend_api_key` vazio.
   Nome = slug. Permissao Sending. Copiar **uma vez** para o txt.
3. Sidebar **Domains** → **Add Domain**.
4. Digitar `send.dominio.com` (subdominio). Nao o apex.
5. Add. Abre a pagina do dominio com aba **Records**.

### K.2 Copiar records

Para CADA linha da tabela Records:

1. Anotar Type, Name/Host, Value/Content, Priority se MX.
2. Ir ao painel DNS da secao E–I.
3. Add record com esses campos **exatos**.
4. Voltar Resend. Nao clicar Delete domain.

Erros comuns: aspas no TXT; Name com o dominio duas vezes
(`send.send.dominio.com`); proxy laranja no Cloudflare.

### K.3 Verify

No Resend, botao **Verify DNS Records** / esperar status Verified
(15 min tipico). Underline vermelho = aquela linha esta errada.
Corrigir so ela.

### K.4 Supabase SMTP

Opcao A — Integration:

1. Resend → **Integrations** → Supabase → Connect to Supabase.
2. Login Supabase se pedir.
3. Select Project = o `supabase_project_ref` deste slug.
4. Dominio verificado + Configure SMTP.

Opcao B — a mao:

1. `https://supabase.com/dashboard/project/REF`
2. Esquerda **Authentication**.
3. Notifications / **Email** → **SMTP Settings**.
4. Enable Custom SMTP = ligado.
5. Host `smtp.resend.com` · Port `465` · User `resend` ·
   Password = `resend_api_key` · Sender = `nao-responder@send.dominio.com`
   · Sender name = nome_visivel.
6. Save **uma** vez.

Teste: Authentication → Users → convidar o e-mail do humano.
Humano confirma se chegou. Se nao: Records do Resend, nao
desligar/ligar SMTP em loop.

---

## L. Supabase Site URL (D4, junto com D1)

1. Mesmo projeto Supabase.
2. Authentication → **URL Configuration** (Configuration).
3. Site URL: apagar `http://localhost:3000` como padrao de
   producao. Colocar `https://www.dominio.com` (mesmo host do D1).
4. Redirect URLs — **Add**:
   - `https://www.dominio.com/**`
   - `https://www.dominio.com/auth/callback`
   - `http://localhost:3000/**`
5. Save. Nao apagar localhost: quebra o F3d local.

---

## M. Google Auth (so D3)

### M.1 Cloud Console

1. `https://console.cloud.google.com`
2. Seletor de projeto no topo: **New Project**.
   Nome = slug. Create. Esperar 10–30 s. Selecionar o projeto novo.
3. Menu ☰ (tres tracos, canto superior esquerdo).
4. **Google Auth Platform**. Se nao aparecer: barra Search no topo
   → `Google Auth Platform` Enter.
5. Se "not configured" / Get Started:
   - App name = nome_visivel
   - User support email = humano_email
   - Audience = External
   - Contact = mesmo e-mail
   - Aceitar policy → Create / Continue
6. Menu Auth Platform → **Clients** → **Create client**.
7. Application type = **Web application**. Name = slug-web.
8. Authorized JavaScript origins → Add URI:
   - `http://localhost:3000`
   - `https://www.dominio.com`
9. Authorized redirect URIs → Add URI:
   - Primeiro pegar o callback: aba Supabase → Authentication →
     Sign In / Providers → **Google** → copiar **Callback URL**
     (`https://REF.supabase.co/auth/v1/callback`)
   - Colar nesse campo. Add.
10. Create. Modal com Client ID e Client Secret. Copiar para o txt.
    Se o secret so aparece uma vez, gravar agora.

Nao clicar Publish app / Verification no MVP. Audience External
+ Test users (Audience → Add users → e-mail do time).

### M.2 Provider no Supabase

1. Authentication → Sign In / Providers → **Google**.
2. Enable toggle.
3. Client IDs e Client Secret (colar do txt).
4. Save.
5. Teste: `npm run dev` → botao Google → conta teste.
   Erro `redirect_uri_mismatch`: o URI no Client nao e o callback
   Supabase. Corrigir no Cloud, nao no codigo.

---

## N. O que o agente fala se der errado

| Sintoma | Onde olhar | Nao fazer |
|---|---|---|
| Vercel Invalid Configuration | whatsmydns + Name/Value | segundo Add Domain |
| Site Wix no ar em vez do Next | ainda aponta A/CNAME pro Wix | apagar todos os A |
| E-mail parou | MX foi editado | "consertar" no chute; reverter o MX do print |
| Resend nao verifica | Name duplicado / proxy laranja | recriar o dominio no Resend de primeira |
| OAuth mismatch | Client redirect URI | criar segundo Client |
| Certificado pendente < 1 h | esperar | misturar www e apex |

---

## O. Fechar o turno

1. Completar "Depois" no MUDANCAS_INFRA (o que foi criado, nao o secret).
2. Atualizar o txt (`dominio_oficial`, keys novas).
3. Aviso unico:

```
F4 ok|parcial.
D1 dominio Vercel: Valid|Invalid|nao feito
DNS host usado:
Records criados nesta sessao: (lista tipo+nome)
D2 Resend: verified|nao feito
D3 Google: client criado|nao feito
D4 Site URL: sim|nao
MX antigo testado: sim|nao|nao se aplica
```

4. Parar. Nao "ja aponta o apex tambem".
