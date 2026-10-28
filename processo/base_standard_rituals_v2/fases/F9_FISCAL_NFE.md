# F9 — Fiscal: NF-e / NFS-e / NFC-e

```
Fase:        F9
Quando:      F1 emite documento fiscal
Não é:       F5 (cobrar) nem F8 (extrato)
Docs:        doc.focusnfe.com.br · docs.plugnotas.com.br
             atendimento.enotas.com.br
UI:          18/09/2026
```

Certificado **A1** (.pfx/.p12) do CNPJ emissor. A3 (token USB)
não automatiza. Senha do PFX = humano. Produção SEFAZ = nota
real — homologação primeiro.

---

## A. Precisa ou não

| F1 | Fase |
|---|---|
| Sem nota | não |
| Recibo simples sem valor fiscal | não |
| NFS-e de serviço / NF-e produto / NFC-e | sim |

Um provedor: Focus NFe · PlugNotas (Tecnospeed) · eNotas.
Perguntar uma vez.

MEI: NFS-e **Nacional** obrigatória. Simples: Ambiente Nacional
com calendário (previsão nov/2026). Conferir município em
planilha do emissor nacional.

---

## B. Humano

- Comprar/renovar A1 e-CNPJ
- Senha do PFX
- Inscrição municipal / estadual / CSC NFC-e
- Ligar produção (nota válida)

Agente sobe o PFX no painel do provedor, não no GitHub.

---

## C. Txt

```
fiscal=focus|plugnotas|enotas|nenhum
FOCUS_TOKEN_HOMOLOG=
FOCUS_TOKEN_PROD=
PLUGNOTAS_API_KEY=
ENOTAS_API_KEY=
CNPJ_EMITENTE=
```

PFX em `secrets/fiscal/` gitignored.

---

## FO — Focus NFe

Painel: `https://app-v2.focusnfe.com.br`  
Doc: `https://doc.focusnfe.com.br`  
Homolog API: `https://homologacao.focusnfe.com.br`  
Prod API: `https://api.focusnfe.com.br`

1. Cadastrar / login.
2. **Minhas empresas** → nova empresa (CNPJ, endereço, IM/IE).
3. Aba certificado → upload A1 + senha (humano cola).
4. Aba **Documentos Fiscais**: habilitar NFSe Nacional
   Homologação (e Produção só com o humano).
5. Token da empresa aparece no cadastro. Homolog ≠ prod.
6. Auth: HTTP Basic, usuário = token, **senha vazia**:
   `curl -u 'TOKEN:' https://homologacao.focusnfe.com.br/v2/empresas`
7. Webhook no painel da API (status autorizado / rejeitado).
8. Primeira nota: ambiente homolog. Natureza “TESTE” se a
   SEFAZ exigir. Não mandar CPF de cliente real sem o F1.

Referência da API no painel + `doc.focusnfe.com.br/reference`.

---

## PN — PlugNotas

App: `https://app2.plugnotas.com.br`  
Sandbox: `https://api.sandbox.plugnotas.com.br`  
Prod: `https://api.plugnotas.com.br`  
Header: `X-API-KEY`

1. Conta no app2. Token no portal.
2. Sandbox tem key de exemplo na collection Postman — **não**
   usar em prod.
3. `POST /certificado` multipart: arquivo + senha. Guardar ID.
4. `POST /empresa` com cpfCnpj + id do certificado.
5. Emitir no sandbox. Depois key de produção.

Doc Tecnospeed / Postman PlugNotas.

---

## EN — eNotas

1. Painel eNotas → Empresa.
2. Só A1 e-CNPJ do **mesmo** CNPJ. A3 recusado.
3. API key no painel da empresa.
4. Vincular município / serviço.

---

## D. App

Rota server-only. Webhook grava chave de acesso + PDF/XML
em bucket (não no git). Cancelamento = packet próprio.

CONTRATO.md: ambiente, token, CNPJ, município, o que fazer
se rejeitada (mostrar a mensagem da prefeitura/SEFAZ).

---

## E. Não

- Produção no primeiro teste.
- A3.
- PFX no GitHub.
- Um município “genérico” se a prefeitura não está no
  provedor (não verificado).

Acceptance: homolog ok · token no txt · PFX fora do git ·
produção só com humano.
