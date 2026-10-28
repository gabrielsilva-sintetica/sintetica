# F7 — Termos, pesquisa jurídica e assinatura eletrônica

```
Fase:        F7
Quem:        agente pesquisa + redige rascunho; humano/advogado
             aprova texto que vai ao ar; agente clica API
Quando:      F1 tem cadastro, venda, dado pessoal ou contrato
             entre partes
Não é:       F3. Não é “gerar lei”. Agente não é OAB.
Ler ANTES:   F0 (quem é o usuário) · F1 (o que cobra / guarda)
UI APIs:     18/09/2026
```

Rascunho no repo ≠ parecer jurídico. Produção com dinheiro
ou menor de idade = humano advogado nomeado no packet.

---

## A. Precisa ou não

| Situação | O que roda |
|---|---|
| HTML interno, sem conta | nada |
| Conta + e-mail / cookie | Termos de Uso + Privacidade **rascunho** |
| Venda ao consumidor BR | + CDC no rascunho; link no checkout |
| Dado pessoal (LGPD) | + base legal no texto; quem é controlador |
| Contrato assinado entre duas partes (B2B, NDA) | + gateway de assinatura (D4/Clicksign/…) |
| Só “aceito os termos” no signup | **não** precisa D4Sign |

Dois produtos diferentes:

1. **Página** `/termos` `/privacidade` — checkbox no cadastro.
2. **Envelope** assinado (PDF) — D4Sign etc.

Não abrir D4Sign para hospedar o texto do footer.

Um provedor de assinatura no MVP, se o F1 pediu.

---

## B. Pesquisa jurídica (agente executa assim)

Objetivo: **fontes**, não inventar cláusula.

### B.1 Fontes oficiais (abrir e anotar URL + data)

1. Constituição / leis federais: `https://www.planalto.gov.br/ccivil_03/`
2. CDC — Lei 8.078/1990 (se B2C).
3. Marco Civil — Lei 12.965/2014 (se site/app).
4. LGPD — Lei 13.709/2018.
5. Assinatura eletrônica — MP 2.200-2/2001 e Lei 14.063/2020
   (se for envelope com validade).
6. Se o nicho tiver lei própria (saúde, educação, financeiro):
   pesquisar o nome da lei + `site:planalto.gov.br`.
   Sem achar em 2 buscas: escrever **não verificado** no MD.

Não usar blog de escritório como fonte única. Pode citar
como “leitura”, não como base.

### B.2 O que copiar para o repo

Arquivo `docs/juridico/FONTES.md`:

```
Data da pesquisa:
Projeto / slug:
Fontes:
- URL — o que tira dali (uma frase)
Perguntas em aberto para o advogado:
-
O que o F1 faz com dado / dinheiro / menor:
-
```

Não colar lei inteira (copyright / ruído). Artigo + inciso.

### B.3 Rascunho dos textos

Pasta `docs/juridico/`:

- `TERMOS_DE_USO.md`
- `POLITICA_PRIVACIDADE.md`
- opcional `CONTRATO_MODELO.md` (só se envelope)

Estrutura mínima Termos: quem é o site, o que o usuário
pode/não pode, conta, pagamento (se F1), cancelamento,
limitação (sem prometer o que o F1 não entrega), foro.
Privacidade: controlador (razão social + e-mail), dados
coletados (lista do F1, não “todos”), finalidade, base
LGPD (execução de contrato / consentimento / legítimo
interesse — **uma** por finalidade), retenção, direitos
do titular, cookies, encomendas se F6.

Marcar no topo de cada arquivo:

```
STATUS: RASCUNHO · não publicado
Pendente: revisão humana
```

Publicar no Next (`app/termos/page.tsx`) **só** depois do
humano tirar o STATUS. Agente pode deixar a rota com o
rascunho atrás de flag `TERMOS_PUBLICADOS=false`.

### B.4 O que o agente não faz

- Afirmar “está adequado à LGPD”.
- Cláusula de renúncia a direito indisponível do CDC.
- Termo de menor sem responsável.
- Copiar termos da Áurea / de outro produto.

---

## C. Checkbox no app (sem API de assinatura)

1. Signup: checkbox desmarcado por padrão.
2. Link abre `/termos` e `/privacidade` em aba.
3. Gravar no banco: `accepted_at`, `termos_version`.
4. Mudou o texto = sobe `termos_version`. Não “reassina”
   todo mundo no D4Sign por causa de typo.

Isto resolve 90% dos MVPs.

---

## D. Gateway de assinatura — quando e qual

Pedir **uma** vez se o F1 não nomeou: Clicksign (sandbox
fácil) / D4Sign / Autentique / DocuSign (mais pesado, US).

Sandbox **não tem validade jurídica**. Token sandbox ≠ live.

Humano: criar a conta empresa, plano pago no live, 2FA.

---

## CS — Clicksign

| | Sandbox | Produção |
|---|---|---|
| App | `https://sandbox.clicksign.com` | `https://app.clicksign.com` |
| API | `https://sandbox.clicksign.com/api/v3` | produção no doc atual |
| Token | outro | outro |

### CS.1 Conta sandbox

1. Abrir sandbox.clicksign.com → Criar conta.
2. E-mail txt. Confirmar caixa.
3. Login. 2FA se pedir — humano.

### CS.2 Access token

Só **administrador**.

1. Ícone/conta → **Configurações**.
2. Aba **API**.
3. **Gerar access token**.
4. Descrição = slug. Gerar.
5. Copiar → `CLICKSIGN_ACCESS_TOKEN`.
6. Mesma tela: **Adicionar Webhook** →
   `https://DOMINIO/api/webhooks/clicksign`
7. Copiar HMAC secret → `CLICKSIGN_WEBHOOK_SECRET`.
   Header que chega: `x-clicksign-signature`.

### CS.3 Uso no código

`Authorization: Bearer TOKEN`

Fluxo API 3: criar documento/envelope → signatários
(nome, e-mail, CPF se o F1 exigir) → disparar.

Eventos úteis no webhook: documento finalizado / recusado.
Não assinar “select all”.

Sandbox: documento **sem** valor legal e sem cobrança.
Teste com e-mail do humano.

---

## D4 — D4Sign

Bases:

- Sandbox: `https://sandbox.d4sign.com.br/api/v1`
- Live: `https://secure.d4sign.com.br/api/v1`

Toda URL leva query `tokenAPI=` e `cryptKey=`.

### D.1 Conta

1. `https://secure.d4sign.com.br` (ou o signup atual).
2. Login txt. 2FA humano.

### D.2 Keys

1. Menu da conta → **Opções da conta** / Dev(API).
2. Gerar / revelar **tokenAPI** e **cryptKey**.
3. Copiar os dois. Sem cryptKey a API falha.
4. Webhook 2.0: mesma área → **Webhook** →
   **Ativar Webhook 2.0** se a conta ainda estiver em 1.0.
5. URL do app: `https://DOMINIO/api/webhooks/d4sign`

Webhook 1.0 no documento: `POST /documents/{UUID}/webhooks`
body `{ "url": "..." }`. Disparo em form-data.
`type_post` 1 = finalizado.

### D.3 Cofre

Documentos moram em **safe** (cofre). Listar
`GET /safes?tokenAPI=&cryptKey=` e gravar o UUID do cofre
deste projeto no txt `D4SIGN_SAFE_UUID`. Não criar 10 cofres.

Upload + signatários = packet de feature, não este MD
implementar o PDF.

---

## AU — Autentique

1. `https://www.autentique.com.br` → login.
2. Conta → **API Keys** (docs.autentique.com.br).
3. Gerar token → `AUTENTIQUE_TOKEN`.
4. API GraphQL. Criar documento = mutation + upload
   multipart. Plano free = cota baixa; sandbox de
   documento de teste não gasta crédito (ver doc sandbox).
5. Webhook no painel da conta se existir; senão polling
   do status. Não inventar endpoint.

---

## DS — DocuSign (só se o F1 for gringo / já tem conta)

Mais pesado. Não é o padrão BR desta máquina.

1. Developer account: `https://developers.docusign.com`
2. Settings → **Apps and Keys** → Integration Key no **demo**.
3. JWT Grant (server): gerar RSA 2048, colar public key no
   app, consent URL uma vez no browser
   (`account-d.docusign.com/oauth/auth` scopes
   `signature impersonation`). Humano clica Allow.
4. Live = processo **Go Live** da DocuSign (humano).
   Key demo não vai para `account.docusign.com` sozinha.
5. Header velho `X-DocuSign-Authentication` = morto. Só OAuth.

---

## E. Ligar texto + assinatura

- Termos do site: versão no git + checkbox. Sem envelope.
- Contrato de prestação / NDA / proposta: PDF gerado pelo
  app ou modelo no provedor → envelope → webhook
  `signed` grava no pedido/cliente.
- Não mandar o HTML dos Termos para 4 mil users no D4Sign
  a cada deploy.

`docs/integracoes/<provedor>/CONTRATO.md`: base URL,
auth, evento que fecha o negócio, o que fazer se o
signatário recusar.

Env: tokens = Secret na Vercel. Sandbox no `.env.local`.

---

## F. Não fazer

- Publicar rascunho como se fosse parecer.
- Token live no `npm run dev`.
- Assinar com o e-mail do agente.
- Misturar Clicksign v1.9 e v3 no mesmo código.
- Prometer ICP-Brasil se o plano do provedor é só
  eletrônica simples.

---

## G. Acceptance

- [ ] FONTES.md com URL e data
- [ ] Rascunhos com STATUS
- [ ] Humano autorizou publicar **ou** flag off
- [ ] Se F1 pedia envelope: um provedor sandbox + token no txt
- [ ] Webhook URL HTTPS ou “não se aplica”
- [ ] MUDANCAS_INFRA
