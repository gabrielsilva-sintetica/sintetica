# F8 — Banco, Open Finance e conciliação

```
Fase:        F8
Quem:        agente painel + código; titular da conta no 2FA
Quando:      F1 lê extrato, concilia, agrega contas de cliente
             ou emite Pix/boleto **na conta do produto**
Não é:       F5 (checkout Stripe/MP). Não é “virar banco”.
Ler ANTES:   F1 (de quem é a conta?) · 17_RISCOS
UI:          18/09/2026
```

Senha de internet banking **nunca** entra no nosso servidor.
Open Finance regulado = consentimento no app do **banco**.
Virar Instituição Receptora / ITP do BCB **não** é MVP.

---

## A. Precisa ou não

| O F1 quer | Caminho | Não fazer |
|---|---|---|
| Só receber pagamento de cliente | F5 | Open Finance |
| Importar OFX uma vez por mês | upload OFX (Z) | API de banco |
| Ver o **próprio** extrato Inter/Itaú no painel | API do banco PJ (I) | widget Pluggy |
| Cliente conecta **o banco dele** | agregador OF (P/B) | scraping |
| Emitir Pix/boleto da conta Inter do produto | Inter API (I) | misturar com Stripe |
| CNAB 240/400 retorno | arquivo (C) | Open Finance |
| Ser o banco do usuário (conta, PIX) | FitBank/Celcoin + jurídico | “depois a gente vê” |

Um caminho por produto no MVP.

Perguntar uma vez se o F1 não nomeou: **própria conta** vs
**conta do cliente**.

---

## B. Turno e txt

```
financa=ofx|inter|pluggy|belvo|contaazul|cnab|nenhum
PLUGGY_CLIENT_ID=
PLUGGY_CLIENT_SECRET=
BELVO_SECRET_ID=
BELVO_SECRET_PASSWORD=
INTER_CLIENT_ID=
INTER_CLIENT_SECRET=
INTER_CONTA=
INTER_CERT_PATH=
INTER_KEY_PATH=
CONTA_AZUL_CLIENT_ID=
CONTA_AZUL_CLIENT_SECRET=
```

Certificado Inter: pasta local `secrets/inter/` **fora do git**.
Caminho no txt, arquivo não no GitHub.

MUDANCAS_INFRA. Não logar saldo de cliente em Relatório.

---

## C. Humano obrigatório

- Login no banco / Pluggy dashboard / Belvo
- SMS / QR do Inter ao criar aplicação
- Consentimento Open Finance no app do banco (titular)
- Download único do ZIP Inter (.crt + .key)
- Contratar Pluggy/Belvo produção (trial tem prazo)
- Qualquer Pix live saindo da conta

Agente não digita senha bancária do cliente no widget
“para testar”.

---

## Z — OFX / CSV (sem API)

Quando o volume é baixo e o dono exporta o extrato.

1. Banco → Extrato → Download OFX ou CSV.
2. App: upload em `/financeiro/importar`.
3. Parser OFX (lib) → lançamentos. Idempotência por
   `fitid` / hash data+valor+descricao.
4. CONTRATO.md: “conciliação = arquivo, não tempo real”.

Não inventar login no banco para baixar OFX.

---

## C — CNAB (retorno de boleto)

Arquivo que o banco/ convênio devolve (240/400).

1. Humano pega o layout do convênio (não “CNAB genérico”).
2. Pasta `docs/integracoes/cnab/LAYOUT.md` com posição
   dos campos que o F1 usa (nosso número, valor, data).
3. Upload ou SFTP que o banco já tiver. Não abrir SFTP
   novo sem o humano.

Sem o PDF/layout do convênio: **não verificado** — parar.

---

## P — Pluggy (agregar conta de cliente · padrão BR)

Pluggy é ITP licenciada. O app consome a API. Não replica
o consentimento BCB em casa.

Docs: `https://docs.pluggy.ai`  
Dashboard: `https://dashboard.pluggy.ai`

### P.1 Conta

1. dashboard.pluggy.ai → Sign up (e-mail txt).
2. Trial ~15 dias comum. Produção = plano / vendas.
3. Environment **Development** nesta sessão.

### P.2 App

1. Applications → create Development.
2. Copiar `clientId` + `clientSecret`.
3. Customization: ligar só os conectores que o F1 citou
   (ex. Nubank, Inter). Não “todos os 130”.
4. Webhook URL `https://DOMINIO/api/webhooks/pluggy`
   (item created / updated / error).

### P.3 Tokens (código, não painel)

1. `clientId`+`clientSecret` → **apiKey** (~2 h).
2. apiKey → **connectToken** (~30 min) para o widget
   Pluggy Connect.
3. Usuário abre o widget no nosso front. Escolhe banco.
   Open Finance: redireciona ao **app do banco**. Volta
   com `itemId`.
4. Nosso server lê contas/transações **pela Pluggy**,
   com o `itemId`. Credencial do banco não passa por nós.

`clientUserId` recomendado: `nome | email | cpf`.

Atualizar o **mesmo** itemId. Não criar item novo a cada
refresh (estoura limite do banco).

Conector “Pluggy” (login/senha direto) vs “Open Finance”
(consentimento BCB): preferir OF quando o banco tiver.
Não guardar senha que o widget pediu.

---

## B — Belvo (mesmo problema, outro vendor)

1. `https://dashboard.belvo.com` (sandbox:
   `https://sandbox.belvo.com`).
2. Secret ID + Secret Password.
3. Server: `POST /api/token/` com scopes
   `read_institutions,write_links,read_consents,...`
   e `openfinance_feature: consent_link_creation`.
   Campo `purpose` em PT — texto de finalidade (BCB).
4. Abrir `https://widget.belvo.io/?access_token=...&locale=pt`
5. Precisa CPF/CNPJ + nome **antes** do widget.
6. Webhook → GET owners/accounts/transactions do `link`.
7. Gestão de consentimento: o usuário revoga no banco;
   o app tem que aceitar link morto.

Sandbox Belvo ≠ produção. Token de widget ~10 min.

---

## I — Banco Inter Empresas (conta **nossa**)

Portal: `https://developers.inter.co`  
Internet Banking PJ: conta Inter Empresas do produto.

Não é Open Finance de cliente. É a API da **nossa** conta
(extrato, Pix, boleto).

mTLS: toda request live leva certificado cliente.

### I.1 Criar aplicação (humano no IB)

1. Login Inter Empresas (QR / senha — humano).
2. Menu **Soluções para sua empresa** → **Integrações**
   / **Nova integração** / **Minhas aplicações**
   (rótulo varia; é a área de APIs).
3. Nome = slug. Marcar só o que o F1 precisa:
   `extrato.read` · cobrança · `pix.read` / `cob.write`.
   Não marcar pagamento de contas “por se acaso”.
4. SMS / 2FA — humano.
5. Status **Novo**: ⋮ → **Download chave e certificado**.
   **Uma vez.** ZIP → extrair
   `Inter_API_Certificado.crt` + `Inter_API_Chave.key`
   em `secrets/inter/` (gitignored).
6. Na ficha da app: copiar Client ID e Client Secret.
7. Certificado Inter dura ~**12 meses**. Renovar = nova
   geração + atualizar arquivos. Sem isso a conciliação
   cai sem aviso bonito.

Sandbox OAuth:
`https://cdpj-sandbox.partners.uatinter.co/oauth/v2/token`  
Prod:
`https://cdpj.partners.bancointer.com.br/oauth/v2/token`

Body `application/x-www-form-urlencoded`:
`client_id` `client_secret` `grant_type=client_credentials`
`scope=extrato.read cob.read ...` (espaço entre scopes).

Token ~60 min. Reusar. Header + mTLS com os dois arquivos.

Pix/boleto live = dinheiro saindo/entrando na conta PJ.
Teste sandbox primeiro. Não emitir boleto live de R$ 0,01
“para ver” sem o humano.

---

## Outros bancos PJ (mesmo espírito)

| Banco | O que o agente faz |
|---|---|
| Itaú Empresas / BB / Bradesco PJ | humano pede credencial no portal empresas. Sem self-serve igual Inter → **não verificado**, anotar no FONTES e parar |
| Stone / Pagar.me saldo | F5, não esta fase |
| Nubank PJ API pública estável | na dúvida: Pluggy no banco do cliente, não API Nubank direta |

Não scrape Nubank.

---

## CA — Conta Azul / Omie (ERP, não banco)

Quando o F1 “é o financeiro no Conta Azul” e o app só
espelha.

**Conta Azul** (`developers.contaazul.com`):

1. Portal desenvolvedor → App de Desenvolvimento
   (conta fictícia ~30 dias; **não há sandbox separado**).
2. Client ID / Secret na ficha do app.
3. OAuth Authorization Code. Redirect no nosso domínio.
4. Token: `POST https://api-v2.contaazul.com/oauth/token`
   Header `Authorization: Basic base64(id:secret)`.
5. Cada empresa Conta Azul autoriza de novo. Guardar
   refresh por tenant.

**Omie:** app no portal de dev Omie → app_key / app_secret.
Humano cria se o login não estiver no txt.

Não sincronizar os dois ERPs no MVP.

---

## BAAS (FitBank, Celcoin, Dock)

Conta de pagamento para o **usuário final**. Licença,
contrato, compliance. **Fora do nascimento e do F8 padrão.**

Se o humano nomear: packet próprio + jurídico. Agente não
abre conta BAAS “para já ter PIX”.

---

## D. Conciliação no app (depois do conector)

Regras de matching (gravar no CONTRATO):

1. Id do provedor (`itemId`, `txid`, `fitid`) = chave.
2. Valor + data ± 2 dias = sugestão, não match automático
   se houver dois iguais.
3. Status: importado / conciliado / divergente.
4. Webhook ou job a cada X horas. Sem polling a cada 10 s
   (limite OF / Inter).
5. Quem vê o extrato do cliente: só o tenant dono.

---

## E. Não fazer

- Pedir senha de banco no nosso form.
- Implementar DCR / receptor BCB no MVP.
- Mandar `.key` do Inter para o GitHub ou para o Relatório.
- Misturar Stripe (F5) com Inter Pix no mesmo botão sem
  o F1 dizer qual liquidação vale.
- Consentimento OF eterno. Máx. típico 12 meses; renovar
  com o usuário.
- Três agregadores.

---

## F. Acceptance

- [ ] F1 pedia dado bancário / conciliação
- [ ] Um caminho (Z, C, P, B, I ou CA)
- [ ] Nenhuma senha de banco no repo
- [ ] Cert Inter fora do git
- [ ] CONTRATO.md (auth, escopos, matching)
- [ ] Live Pix/boleto: humano ou fora da sessão
- [ ] MUDANCAS_INFRA
