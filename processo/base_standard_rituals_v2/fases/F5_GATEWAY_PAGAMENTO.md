# F5 — Gateway de pagamento (painel + keys + webhook)

```
Fase:        F5
Quem:        agente local + navegador. Grok não clica no banco.
Quando:      F1 tem feature de cobrar (checkout, assinatura, Pix).
Não é:       nascimento F3. Não é F4 (domínio) — mas webhook
             de produção precisa da URL oficial (F4) ou da
             URL Vercel.
Ler ANTES:   DOC_UNIVERSAL_DADOS.txt · MUDANCAS_INFRA · F1
UI:          18/09/2026
```

Dinheiro real = humano no KYC / 2FA / SMS. Agente para, descreve
a tela, espera. Não inventa CPF, selfie nem conta bancária.

---

## A. Precisa ou não

| Situação | Esta fase |
|---|---|
| HTML / Next sem “pagar” | **não roda** |
| Só lista preço, pagamento fora (WhatsApp) | não |
| Checkout, Pix, boleto, cartão, assinatura no app | sim |
| Qual gateway | o que o F1 / humano nomeou. **Um** no MVP |

Não abrir Stripe “e já Mercado Pago e Asaas”. Um provedor.

Padrão BR se o F1 não nomeou: perguntar **uma** vez
(Stripe / Mercado Pago / Asaas). Sem resposta = parar.

---

## B. Abrir o turno

1. Txt: acrescentar se faltar

```
gateway=stripe|mercadopago|asaas|nenhum
gateway_modo=test|live
STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
MP_PUBLIC_KEY=
MP_ACCESS_TOKEN=
MP_WEBHOOK_SECRET=
ASAAS_API_KEY=
ASAAS_WEBHOOK_TOKEN=
ASAAS_BASE_URL=https://api-sandbox.asaas.com/v3
```

2. MUDANCAS_INFRA “F5 inicio” + print depois das keys
   (sem colar a secret no MD — só “key criada, nome X”).
3. Marcar o bloco: **S** Stripe · **M** Mercado Pago · **A** Asaas.
4. Rota de webhook deste repo (criar se o código ainda não tem):

```
https://DOMINIO_OU_VERCEL/api/webhooks/GATEWAY
```

Local: não registrar URL `localhost` no painel live.
Teste local Stripe = CLI `stripe listen` (seção S.6).

---

## C. O que é humano obrigatório (todos os gateways)

| Passo | Quem | Se o agente tentar sozinho |
|---|---|---|
| Criar conta com CPF/CNPJ | humano | parar |
| Enviar documento / selfie / prova de endereço | humano | parar |
| SMS / app 2FA / Token App Asaas | humano digita | esperar |
| Ativar credencial **live** / produção | humano confirma “vamos receber dinheiro de verdade” | não ligar live |
| Conta bancária para saque | humano | não preencher chute |
| Primeiro pagamento live (cartão real) | humano + reembolso na hora se for teste | cartão de teste no modo test |

Modo **test/sandbox** o agente pode ir até key + webhook +
produto de R$ 1. Live = packet próprio depois do KYC verde.

---

## S — Stripe

Dashboard: `https://dashboard.stripe.com`

### S.1 Entrar

1. Chrome → URL. **Sign in**.
2. Email/senha do txt (`stripe_email` / criar campo se vazio).
3. 2FA (SMS ou app): humano.
4. Confirmar canto superior direito: seletor **Test mode**
   (interruptor). **Ligado** nesta sessão padrão.
   Live mode só com o humano falando “live”.

### S.2 Conta / KYC (humano)

Se o Dashboard pedir “Verify your business” / Activate payments:

1. Começar o fluxo. Preencher **só** o que o humano ditar
   (nome legal, CNPJ, endereço, banco).
2. Upload de documento: o humano escolhe o arquivo na janela
   do SO. Agente não inventa JPG.
3. Esperar status. Sem `charges enabled` no live, não copiar
   `sk_live_`. Test mode funciona sem KYC completo.

### S.3 API keys

Caminho 2026:

1. Atalho: `https://dashboard.stripe.com/test/apikeys`
   (live: tirar `test/` **depois** do humano autorizar).
2. Ou Workbench / Developers → **API keys**.
3. **Publishable key** `pk_test_…` →
   `STRIPE_PUBLISHABLE_KEY` e `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
4. **Secret key** `sk_test_…`:
   - Reveal / Create secret key.
   - Stripe manda código no e-mail/SMS → humano.
   - Copiar **uma vez** → `STRIPE_SECRET_KEY`.
5. Não criar Restricted Key no MVP salvo o humano pedir.

### S.4 Produto e preço (só se o F1 tem plano/preço)

1. Product catalog → **Add product**.
2. Name = nome do plano do F1. Price = valor + BRL +
   one-off ou recurring.
3. Save. Copiar `price_…` para o txt `STRIPE_PRICE_ID=`.
4. Não criar 12 produtos “por via das dúvidas”.

### S.5 Webhook de produção / preview

1. Workbench → aba **Webhooks**  
   ou Developers → Webhooks.
2. **Create an event destination** / Add endpoint.
3. Listen to: **Your account** (não Connect, salvo marketplace).
4. Events — marcar só o que o código trata. Mínimo checkout:

   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`

   Se assinatura no F1, somar:

   - `customer.subscription.updated`
   - `customer.subscription.deleted`

   Não “Select all events”.
5. Destination = Webhook endpoint.
6. URL = `https://DOMINIO/api/webhooks/stripe`  
   (HTTPS. HTTP recusa.)
7. Add / Create.
8. Na página do endpoint: **Reveal** signing secret `whsec_…`
   → `STRIPE_WEBHOOK_SECRET`.
9. Vercel env (F3b método): as três keys. Redeploy se já
   havia deploy sem elas.

### S.6 Teste local (opcional)

Máquina com Stripe CLI (`stripe login` abre browser — humano
autoriza):

```
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

O terminal imprime outro `whsec_`. Esse vale **só** no listen.
Não misturar com o `whsec_` do Dashboard.

Cartão teste: `4242 4242 4242 4242` · validade futura · CVC
qualquer. Não usar cartão real no Test mode.

### S.7 Não clicar

Connect (marketplace) sem o F1 ser marketplace. Radar rules.
Payout schedule. Apagar a key que acabou de criar. Ligar Live
keys no `.env` de dev.

---

## M — Mercado Pago (BR: developers.mercadopago.com.br)

### M.1 Conta

1. `https://www.mercadopago.com.br` — login da conta que vai
   **receber** o dinheiro (não uma conta pessoal aleatória).
2. 2FA do MP se pedir — humano.

### M.2 Criar aplicação

1. `https://www.mercadopago.com.br/developers`
2. Canto: **Entrar** se precisar → **Suas integrações** /
   Your integrations.
3. **Criar aplicação** / Create application.
4. Nome = slug. Produto: Checkout Transparente ou Checkout Pro
   conforme F1 (se não souber: Checkout Pro = redireciona;
   Transparente = cartão na página).
5. Aceitar termos. Create.
6. Abrir a aplicação.

### M.3 Credenciais teste (agente pode)

Menu esquerda: **Testes / Test credentials**.

- Public Key `APP_USR-…` ou `TEST-…` → `MP_PUBLIC_KEY`
- Access Token → `MP_ACCESS_TOKEN` (prefixo `APP_USR` ou TEST)

Não precisa “ativar” teste. Já serve.

### M.4 Credenciais produção (humano)

Menu **Credenciais de produção**.

1. MP pede dados do negócio para **ativar**.
2. Humano preenche / confirma.
3. Só então copiar Public Key + Access Token **live** para o
   txt, em campos separados (`MP_PUBLIC_KEY_LIVE=`) — não
   sobrescrever o teste.
4. Client ID / Client Secret: só se o F1 for OAuth (vendedor
   conecta a conta dele). MVP cobrança na conta da loja = não.

### M.5 Webhook

Na aplicação: **Webhooks** / Notificações.

1. URL `https://DOMINIO/api/webhooks/mercadopago`
2. Tópicos: `payment` (e `merchant_order` se Checkout Pro).
3. Save. Se pedir secret / assinatura, gravar
   `MP_WEBHOOK_SECRET`.
4. Usuário teste: painel Developers → test users, se for
   simular comprador. Não pagar live sem D4/F4 estável.

### M.6 Pix / boleto

Habilitar no painel da **conta** Mercado Pago (Meios de
pagamento), não só na app. Conta não verificada = Pix some.
Humano completa KYC da conta MP.

---

## A — Asaas

Dois ambientes, duas chaves, duas URLs.

| | Sandbox | Produção |
|---|---|---|
| Painel | `https://sandbox.asaas.com` | `https://www.asaas.com` |
| API | `https://api-sandbox.asaas.com/v3` | `https://api.asaas.com/v3` |

Nunca mandar key sandbox para a URL de produção.

### A.1 Conta e KYC

1. Abrir o painel do **ambiente** desta sessão (sandbox primeiro).
2. Login. 2FA / Token App / SMS: humano.
3. Cadastro aprovado + atividade + faturamento preenchidos.
   Sem isso o botão Gerar chave recusa. Humano completa.

### A.2 API key (interface web; não existe no app)

1. Menu do **usuário** (avatar / nome, não o menu da empresa
   no meio).
2. **Integrações**.
3. Aba **Chaves API**.
4. **Gerar chave de API**.
5. Nome = slug (≤ 100). Expiração = vazio no MVP.
6. Avançar.
7. Pedir Token App ou SMS → **humano**.
8. **Gerar chave de API**.
9. Tela mostra a key **uma vez**. Copiar inteira →
   `ASAAS_API_KEY`. Perdeu = gera outra (máx. 10).
10. Header das requests: `access_token: KEY` (docs Asaas).

### A.3 Webhook no painel

1. Integrações → **Webhooks**.
2. Novo webhook.
3. URL pública HTTPS `https://DOMINIO/api/webhooks/asaas`
4. E-mail de falha = `humano_email`.
5. Eventos mínimos: `PAYMENT_RECEIVED`, `PAYMENT_CONFIRMED`,
   `PAYMENT_OVERDUE`. Não marcar a lista toda.
6. authToken: gerar string ≥ 32 no txt
   `ASAAS_WEBHOOK_TOKEN` e colar. Asaas manda no header
   `asaas-access-token`.
7. Save.

### A.4 Checkout (conceito para o código — não clicar produto extra)

O app cria checkout via `POST /v3/checkouts` com a key.
O agente **não** precisa criar cobrança manual no painel no
nascimento da integração. Teste: um checkout sandbox de
R$ 5, Pix, e conferir se o webhook chegou no log da Vercel
/ terminal.

Produção: key e URL diferentes + conta aprovada para Pix/boleto.

---

## P — Outros (só se o humano nomear)

| Gateway | Onde nasce a key | Humano |
|---|---|---|
| PayPal | developer.paypal.com → Apps → Client ID/Secret · sandbox vs live | conta Business |
| PagBank / PagSeguro | pagseguro.uol.com.br → Vendedor → Integrações / Token | token e-mail |
| Pagar.me / Stone | dashboard → API keys | KYC Stone |

Mesmo ritual: test first, um webhook, env na Vercel, não live
sem o humano.

---

## Q. O que vai no app (depois do painel)

Não é esta fase implementar o checkout inteiro se o packet
for só “ligar o gateway”. Mas o agente **grava**:

1. Nomes no `ENVIRONMENT_TABLE` e no txt.
2. Env na Vercel (Config vs Secret — keys secretas = Secret).
3. `.env.local` com valores **test**.
4. `docs/integracoes/<gateway>/CONTRATO.md`: base URL, auth
   (header), eventos de webhook, o que o user vê se falhar.
5. Rota `src/app/api/webhooks/<gateway>/route.ts` se o packet
   de feature já existir; senão o próximo packet.

Validar webhook: o provedor tem “Send test event”. Usar isso
antes de cartão real.

---

## R. Não fazer

- Misturar `sk_live` no `.env` de `npm run dev`.
- Registrar webhook `http://localhost` no painel live.
- Ativar produção MP/Asaas/Stripe no mesmo dia do HTML.
- Três gateways “para o cliente escolher” no MVP.
- Logar secret no Relatório.
- Reembolsar / estornar no painel sem o humano.

---

## S. Acceptance

- [ ] F1 pedia pagamento
- [ ] Um gateway, modo test
- [ ] Keys no txt (e Vercel se já houver projeto)
- [ ] Webhook URL HTTPS apontando para este app **ou** listen local documentado
- [ ] Eventos mínimos, não “all”
- [ ] Live / KYC: feito pelo humano **ou** explicitamente fora desta sessão
- [ ] MUDANCAS_INFRA depois
- [ ] Contrato MD do gateway
