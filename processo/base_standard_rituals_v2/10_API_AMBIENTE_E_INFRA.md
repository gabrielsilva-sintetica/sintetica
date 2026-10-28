# API, ambiente e infra

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Regras de Execução · Efficiency E8
```

---

## 1. Princípio

Integração, variável e servidor não se "descobrem no código".
Se declaram em MD. Mudam com motivo escrito. DNS e dado de
servidor quase não mudam.

---

## 2. ENVIRONMENT_TABLE.md

Caminho: `docs/ambiente/ENVIRONMENT_TABLE.md`.

Uma linha por variável. Colunas mínimas em `04` §5.

Regras:

- `.env.example` e esta tabela não divergem em **nomes**. Se
  divergirem, a tabela vence como intenção; o exemplo vence como
  o que um clone encontra — e isso vira item de CD, não vitória
  silenciosa de um dos dois.
- Valor real nunca entra.
- Variável nova no mesmo tópico que o código que a lê.
- Variável de produção e de preview são linhas distintas se o
  significado diverge.

---

## 3. MUDANCAS_INFRA.md

Append-only.

```
## YYYY-MM-DDTHH:mm-03 · <id>
Autor:
Alvo: DNS | secret | projeto cloud | webhook | bucket | certificado | outro
Onde (provedor):
Antes (não-secreto):
Depois (não-secreto):
Por quê:
Como reverter:
Packet:
```

Editar entrada antiga é proibido. Correção é entrada nova.

---

## 4. Pasta `docs/integracoes/<nome>/`

Quatro arquivos do `04` §3. Se a integração é minúscula, um só
`CONTRATO.md` com as quatro seções — mas as quatro seções existem.

Contrato inclui:

- base URL por ambiente (nome da env var, não o valor se for secreto)
- auth
- idempotência
- timeout e retry
- o que o usuário final vê quando falha
- campos **não verificados**

---

## 5. Supabase / Postgres / equivalentes

Além da ENVIRONMENT_TABLE:

- cada tabela de negócio tem nota no MD do módulo dono (não um
  wiki solto)
- migration é código; o porquê da migration vai no MD de execução
  da branch e, se for estrutural, no Relatório de Modificações
- RLS / policy é backend explícito (`04` §4)
- drop, rename destrutivo e change de tipo em coluna viva exigem
  packet próprio e aprovação humana

---

## 6. DNS, cloud, Vercel

| Ação | Quem executa | Precisa registrar |
|---|---|---|
| Criar env de preview | Humano no painel, pedido pelo agente (E8) | ENVIRONMENT_TABLE + MUDANCAS_INFRA |
| Mudar DNS de produção | Humano, só com necessidade absoluta | MUDANCAS_INFRA antes e depois |
| Rotacionar secret | Humano | MUDANCAS_INFRA sem o valor |
| Adicionar domínio | Humano | MUDANCAS_INFRA |
| Ler se o build da Vercel quebrou | Agente, se tiver acesso; senão pede print/log | MD de execução |

O agente não simula um DNS com `/etc/hosts` "só para seguir" quando
o caminho certo é o humano criar o registro.

---

## 7. Falha clássica a recusar

"Vou hardcodar a URL agora e depois a gente vira env." Não. A env
nasce no mesmo tópico, mesmo que o valor de dev seja localhost.

---

## 8. Teste de pronto

Um agente lista todas as env que o módulo X lê sem abrir o módulo X,
só a tabela e o MD da pasta.
