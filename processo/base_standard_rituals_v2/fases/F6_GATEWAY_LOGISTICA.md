# F6 — Gateway de logística (frete, etiqueta, rastreio)

```
Fase:        F6
Quem:        agente local + navegador
Quando:      F1 tem cotar frete, gerar etiqueta ou rastrear
Não é:       F3. Não é Correios “porque todo site BR tem”
Ler ANTES:   txt · MUDANCAS_INFRA · F1 (origem CEP, peso)
UI:          18/09/2026
```

Etiqueta de verdade gasta saldo / contrato. Sandbox primeiro.
Token Correios ≠ senha do Meu Correios.

---

## A. Precisa ou não

| Situação | Esta fase |
|---|---|
| Site sem entrega física | **não roda** |
| “Frete a combinar” / Retira na loja só | não |
| Só validar CEP | **ViaCEP / BrasilAPI** (seção Z). Sem contrato |
| Mostrar prazo/preço no checkout | sim — um provedor |
| Gerar etiqueta e postar | sim + contrato ou saldo Melhor Envio |
| Só rastrear código que o cliente cola | API pública limitada; melhor o provedor da etiqueta |

**Um** provedor no MVP.

Recomendação se o F1 não nomeou:

- Sem contrato Correios / sem CNPJ de embarcador → **Melhor Envio sandbox**
- Já tem contrato + cartão de postagem → **Correios CWS**
- Já é cliente Jadlog/Loggi com token da franquia → esse

Não ligar Correios + ME + Jadlog juntos.

---

## B. Turno

Txt — acrescentar:

```
logistica=melhorenvio|correios|jadlog|loggi|so_cep|nenhum
logistica_modo=sandbox|live
ME_CLIENT_ID=
ME_CLIENT_SECRET=
ME_ACCESS_TOKEN=
ME_REFRESH_TOKEN=
CORREIOS_USUARIO=
CORREIOS_CODIGO_ACESSO=
CORREIOS_CARTAO_POSTAGEM=
CORREIOS_CONTRATO=
CORREIOS_DR=
JADLOG_TOKEN=
JADLOG_CONTA=
LOGGI_CLIENT_ID=
LOGGI_CLIENT_SECRET=
```

MUDANCAS_INFRA “F6 inicio”.
Rota app: `/api/webhooks/logistica` só se o provedor mandar webhook
(ME/Loggi). Cotação é request-response, sem webhook.

---

## C. Humano obrigatório

| Passo | Quem |
|---|---|
| Contrato Correios / cartão de postagem | humano + agência |
| CNPJ no Meu Correios PJ | humano |
| Saldo real Melhor Envio / cartão | humano |
| Token Jadlog pela franquia | humano pede à unidade |
| client_id Loggi pelo comercial | humano |
| Primeira etiqueta live | humano confere destinatário |

Agente gera código de acesso CWS e app OAuth sandbox sozinho
depois que o login existe.

---

## Z — Só CEP (sem gateway)

Não abrir Correios.

Teste no browser ou no código:

```
https://viacep.com.br/ws/01310100/json/
https://brasilapi.com.br/api/cep/v2/01310100
```

Se voltar logradouro: basta para o form de endereço.
Gravar no CONTRATO: “CEP = ViaCEP; frete = a combinar / F6 depois”.
Parar a fase.

---

## ME — Melhor Envio (padrão sem contrato Correios)

Dois sites. Não misturar conta.

| | Sandbox | Produção |
|---|---|---|
| Cadastro / app | `https://sandbox.melhorenvio.com.br` | `https://melhorenvio.com.br` |
| API | `https://sandbox.melhorenvio.com.br` | `https://melhorenvio.com.br` |

Sandbox: saldo fictício R$ 10.000. Etiqueta **não** posta nos
Correios de verdade. Só Correios + Jadlog no sandbox.

### ME.1 Conta sandbox

1. Chrome → sandbox URL → **Cadastre-se** (fluxo simples).
2. E-mail do txt. Confirmar caixa se pedir.
3. Login.

### ME.2 App OAuth

1. Logado no sandbox → área de **Integrações** / **Aplicativos**
   (menu da conta).
2. **Novo aplicativo**.
3. Nome = slug. Redirect URI =
   `https://DOMINIO/api/integracoes/melhorenvio/callback`
   e `http://localhost:3000/api/integracoes/melhorenvio/callback`
4. Save. Copiar **Client ID** e **Client Secret** → txt.
5. Escopos: cotação, carrinho, etiquetas, rastreio, saldo.
   Não pedir “todos” se a lista deixar marcar.

### ME.3 Token (humano autoriza o app uma vez)

1. Montar a URL de authorize (docs ME):
   `{base}/oauth/authorize?client_id=ID&redirect_uri=URI&response_type=code&scope=...`
2. Abrir no Chrome logado na **mesma** conta sandbox.
3. Botão **Autorizar**.
4. O browser cai no redirect com `?code=`. Copiar o `code`.
5. Trocar por token (terminal na pasta do repo):

```
curl -X POST https://sandbox.melhorenvio.com.br/oauth/token ^
  -H "Accept: application/json" ^
  -H "User-Agent: SLUG (email@dominio)" ^
  -d "grant_type=authorization_code" ^
  -d "client_id=..." ^
  -d "client_secret=..." ^
  -d "redirect_uri=..." ^
  -d "code=..."
```

User-Agent **obrigatório** (nome + e-mail). Sem isso a API recusa.

6. Resposta: `access_token` (30 dias) + `refresh_token` (45 dias)
   → txt. Refresh depois; não gerar app novo.

Produção: repetir ME.1–3 no domínio **sem** sandbox, com
redirect HTTPS oficial. Token sandbox não vale em produção.

### ME.4 O que o código chama (não clicar no painel)

Ordem real de etiqueta:

1. Cotar `POST /api/v2/me/shipment/calculate`
2. Inserir no carrinho
3. Checkout (paga o saldo)
4. `POST /api/v2/me/shipment/generate` (id da order)
5. Print / PDF
6. Rastreio pelo código que a etiqueta devolve

Webhook ME: se o F1 precisa status “postado/entregue” no pedido,
cadastrar URL no app. Senão, polling no rastreio.

Não comprar etiqueta live “para ver”.

---

## CO — Correios CWS (só com contrato)

SOAP antigo de preço/prazo **morreu**. Agora: REST + token.

Peças:

- Login **Meu Correios** (IdCorreios) PJ
- **Código de acesso à API** (não é a senha do site)
- **Cartão de postagem** (muitas vezes começa com `00`)
- **Contrato** + **DR** (superintendência, opcional mas ajuda)
- Token Bearer que **expira ~24 h** — o app renova

APIs públicas (CEP etc.) ≠ pré-postagem (contrato).

### CO.1 Meu Correios

1. `https://meucorreios.correios.com.br`
2. Entrar com usuario/senha do txt. Se não tem conta PJ:
   **Cadastrar** — humano com CNPJ do contrato.
3. 2FA se aparecer — humano.

### CO.2 CWS — código de acesso

1. `https://cws.correios.com.br` (homolog: `cwshom.correios.com.br`
   só se o contrato tiver homologação).
2. Entrar com o **mesmo** Meu Correios.
3. Menu ☰ → **Gestão de acesso a APIs** / Credenciais /
   código de acesso.
4. Pedir a senha do portal → humano.
5. **Gerar** ou **Regerar código de acesso**.
6. Copiar o código longo → `CORREIOS_CODIGO_ACESSO`.
   Isto **não** troca a senha do site.
7. Se o painel tiver “autorizar APIs por cartão”: marcar o
   cartão de postagem do contrato. Sem isso, token gera e
   preço/prazo ou pré-postagem 403.

### CO.3 Token (teste imediato)

Homolog: `https://apihom.correios.com.br/token/v1/autentica/cartaopostagem`  
Prod: `https://api.correios.com.br/token/v1/autentica/cartaopostagem`

Basic Auth: `usuarioMeuCorreios:codigoDeAcesso` em Base64.

Body JSON: `{ "numero": "CARTAO", "contrato": "CONTRATO", "dr": DR }`

Se voltar `token`: gravar expiração. App deve renovar. Não
guardar um Bearer eterno no txt como se fosse key Stripe.

Erro 401: código de acesso errado ou senha do site no lugar
do código. Erro de cartão: zeros à esquerda.

### CO.4 Usar

- Preço e prazo: API correspondente no catálogo CWS (com token).
- Rastreio: API SRO / rastreio do CWS com o mesmo token se
  autorizada no cartão.
- Etiqueta / pré-postagem: API privada. Sem contrato = não
  forçar. Aí o caminho é Melhor Envio.

Agência: postar a etiqueta gerada. Isso é operação humana.

---

## JA — Jadlog

Não existe self-serve de token no site público.

1. Humano fala com a **franquia** que atende o CNPJ.
2. Franquia pede à matriz: token + código cliente + conta
   corrente + código da franquia.
3. Agente grava no txt quando chegar.
4. Header `Authorization: Bearer TOKEN` nas rotas do
   Embarcador (cotação, pedido, tracking).
5. Docs: `https://integracoes.jadlog.com.br` + PDF API.

Enquanto o token não existe: **não** inventar scraper do
site de rastreio (quebra). Cotar via Melhor Envio se o F1
aceitar agregador.

---

## LO — Loggi

1. Humano pede `client_id` / `client_secret` no comercial /
   central de ajuda Loggi. Não aparece um “Generate” genérico.
2. Docs: `https://docs.api.loggi.com` — gerar token com essas
   credenciais.
3. Tracking API para status; webhook para tempo real
   (preferível a polling).
4. Lista de status (código 1 = etiqueta criada … entregue).
   `actionRequired` = o app deve avisar o lojista (CEP errado).

Sem credencial comercial = fora desta sessão.

---

## Outros (humano nomeou)

| Nome | O que o agente faz |
|---|---|
| Frenet / Intelipost / Mandaê | painel deles → API key → CONTRATO. Agregam várias. |
| Azul Cargo / LATAM Cargo | contrato B2B. Sem self-serve. |
| SuperFrete | similar ME; seguir o doc do painel se o F1 pediu |

---

## D. App depois do painel

`docs/integracoes/<provedor>/CONTRATO.md`:

- base URL sandbox vs live
- auth (Bearer / Basic)
- User-Agent se ME
- CEP origem (do F1)
- unidades: g e cm
- o que mostrar se a API cair (“frete a combinar”)
- etiqueta live: quem paga o saldo

Env Vercel: tokens = Secret. `NEXT_PUBLIC_` só se o browser
cota direto (melhor cotar no server).

Não commitar PDF de etiqueta.

---

## E. Não fazer

- Usar senha Meu Correios como código de API.
- Etiqueta sandbox impressa e levada à agência.
- Três cotações de APIs diferentes no mesmo checkout MVP.
- Polling Correios a cada 2 s (rate limit).
- Preencher peso 0 ou 1 g “para passar”.

---

## F. Acceptance

- [ ] F1 pedia logística ou só CEP (Z)
- [ ] Um provedor
- [ ] Sandbox/token no txt
- [ ] CONTRATO.md
- [ ] Live/contrato/franquia: humano ou fora da sessão
- [ ] MUDANCAS_INFRA
