# Conceito — Organização de Estoques

```
Família:     Execução (conceito, não produto de cliente)
Gerado em:   16/09/2026
Repo alvo (passo 2):  conceito-estoque
Módulo:      src/modules/estoque
```

---

## 1. O conceito em uma frase

Toda unidade física ou lógica que se guarda, se move e se conta
precisa ter **lugar, quantidade, movimento e responsável** — e
dois agentes não podem inventar um segundo jeito de contar no
mesmo repo.

---

## 2. O que este conceito não é

- Não é e-commerce.
- Não é o conferidor de NF da Track n Field.
- Não é WMS de operador logístico completo no nascimento.
- Não é financeiro. Custo médio, se existir um dia, é dado que
  o financeiro **consome por contrato**, não uma tabela escondida
  dentro de estoque que o financeiro query-a direto.

---

## 3. Entidades mínimas do domínio

| Entidade | Papel | Não é |
|---|---|---|
| Item | O que se conta (SKU interno do conceito) | Produto de catálogo de marketing |
| Local | Onde se conta (depósito, prateleira, box) | Endereço fiscal da empresa |
| Saldo | Quantidade do item num local | Histórico |
| Movimento | Entrada, saída, ajuste, transferência | Pedido de venda |
| Responsável | Quem mandou o movimento | Usuário de marketing |

Invariantes do conceito (valem no packet deste repo):

1. Saldo não se edita na mão no banco. Saldo é soma de movimentos
   (ou projeção materializada atualizada só por movimento).
2. Transferência é dois movimentos no mesmo packet, ou um
   movimento composto com aceite que prova os dois lados.
3. Ajuste exige motivo escrito. Ajuste sem motivo é violação.
4. Item sem local não tem saldo. "Quantidade total" é soma por
   locais, declarada como visão, não como fonte.
5. Movimento não some. Estorno é movimento inverso.

---

## 4. Árvore do módulo

```
src/modules/estoque/
  PASTA.md
  domain/
    item.ts
    local.ts
    saldo.ts
    movimento.ts
  application/
    registrar-entrada.ts
    registrar-saida.ts
    transferir.ts
    ajustar.ts
    consultar-saldo.ts
  infra/
    repo.ts
    migrations.md          ← aponta para db/migrations
  ui/
    lista-saldos.tsx
    form-movimento.tsx
```

`PASTA.md` lista conexões: quem publica (contratos de saldo e
movimento) e quem é proibido de importar (UI de admin não fala
com `infra/repo.ts`).

---

## 5. Contratos que este conceito publica

Em `shared/contracts` quando outro módulo existir:

- `SaldoConsultavel` (item, local, quantidade, quando)
- `MovimentoRegistrado` (id, tipo, item, de, para, qty, quando)
- eventos: `estoque.movimento.registrado`

Admin e financeiro, no futuro, consomem isto. Não a tabela.

---

## 6. Env típicas (nomes, sem valor)

| Nome | Para quê | Pode mudar sem packet? |
|---|---|---|
| `DATABASE_URL` | persistência | não |
| `ESTOQUE_LOCAL_PADRAO` | local inicial do seed | não em produção |

Detalhe no ENVIRONMENT_TABLE do repo, no passo 2.

---

## 7. Frentes / packets típicos da primeira entrega

| Packet sugerido | Aceite mínimo |
|---|---|
| nascimento do repo | árvore Next + crate Rust + docs de ritual + PASTA.md |
| `feat/estoque-item-local` | criar item e local; listar |
| `feat/estoque-movimento` | entrada e saída alteram saldo consultável |
| `feat/estoque-transferencia` | A diminui, B aumenta, mesma qty |
| `feat/estoque-ajuste-com-motivo` | ajuste sem motivo é recusado |

Polish, importador de planilha, código de barras: depois do merge
destes.

---

## 8. O que um agente está proibido de fazer neste conceito

- Criar `quantidade` em três tabelas "para ficar mais fácil".
- Apagar movimento para "corrigir".
- Ler o banco do financeiro para saber se pode sair estoque
  (isso é regra de outro conceito, packet conjunto no futuro).
- Aplicar invariante de NF / F360 / VP$.

---

## 9. Teste de pronto do conceito (quando o repo existir)

Há um item, dois locais, uma transferência, um ajuste com motivo,
e o saldo bate. O MD da pasta descreve isso sem o agente abrir
o SQL.
