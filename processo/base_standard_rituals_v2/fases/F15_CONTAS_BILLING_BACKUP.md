# F15 — Contas, billing, backup e higiene de time

```
Fase:        F15
Quando:      qualquer item abaixo aparecer; não é nascimento
Tarefas:     humanas no cartão / identidade; agente descreve
UI:          18/09/2026
```

Estas telas derrubam Maps, OAuth, WABA e o repo se o agente
clicar no lugar errado. Um item por sessão.

---

## 1. Google Cloud Billing

Sem isto: Maps (F11) e APIs pagas morrem.

1. console.cloud.google.com → menu Billing.
2. Link a billing account. Cartão = humano.
3. Budgets & alerts: e-mail se passar de R$ X.
4. Projeto do slug ligado a essa account (Billing →
   My projects).

Não criar segundo billing “de teste” no cartão pessoal
se o time já tem um.

---

## 2. Meta Business / verificação

WABA e Pixel de anúncio pedem Portfolio verificado.

1. business.facebook.com → Business settings.
2. Security Center / verificação da empresa (docs oficiais
   Meta). Humano envia documento.
3. Adicionar o app Developers no Portfolio.
4. System User para token permanente (não o token de 24 h
   do painel WhatsApp).

Agente não inventa Business Manager segundo.

---

## 3. Certificado A1 (apoio ao F9)

1. Autoridade certificadora que o humano já usa.
2. Arquivo .pfx para o CNPJ emissor.
3. Validade típica 12 meses. Lembrete no MUDANCAS_INFRA.
4. Cópia em cofre do humano. `secrets/fiscal/` local.

A3 USB = não usar nesta máquina.

---

## 4. Google Workspace / Microsoft 365 (caixa @dominio)

F4 não cria caixa. Se o humano quer `contato@dominio`:

- Workspace: admin.google.com → Account → Domains → MX
  que o assistente mostrar. **Isto mexe MX** — F4 lei:
  print da zona antes. Só se a caixa atual puder mudar.
- 365: admin.microsoft.com → mesmo cuidado de MX.

Não apontar MX para o Google “para ver”.

---

## 5. Backup Supabase

1. Dashboard projeto → Settings → Infrastructure /
   Database backups (plano que tiver PITR).
2. Plano Free: backup limitado. Não prometer PITR.
3. Dump manual se o humano pediu:
   `pg_dump` com connection string **local**, arquivo
   fora do git.
4. Restore = packet próprio. Não rodar restore em prod
   “para testar”.

---

## 6. Time errado (GitHub / Vercel / Supabase)

Repo nasceu na conta pessoal e deveria ser da org:

1. GitHub: Settings do repo → Transfer (humano confirma).
2. Vercel: projeto → Settings → Transfer to team.
3. Supabase: Transfer project (org).
4. Atualizar txt (`vercel_team`, `github_owner`).
5. Env e domínio não se copiam sozinhos — conferir F3b
   depois da transferência.

Não clonar um segundo projeto “e a gente apaga o velho”
sem o humano.

---

## 7. Banner de cookies (pós F7)

Se o F1 tem analytics (F10): aviso + recusa.
Não bloquear o Next inteiro. Consent mode Google = packet
se o humano pediu Ads.

---

## 8. Apple / Play taxas

F12. Renovar Membership Apple todo ano. Lembrete no
MUDANCAS_INFRA, não no código.

---

## Não

- Ligar billing Google e deixar alerta off.
- Transferir repo no meio de um deploy verde.
- Restore de dump em cima do projeto live.

Acceptance: o item pedido · print/MUDANCAS · humano no
cartão/identidade.
