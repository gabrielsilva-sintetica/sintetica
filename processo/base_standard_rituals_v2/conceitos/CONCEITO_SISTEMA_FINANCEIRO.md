# Conceito — Sistema Financeiro

```
Família:     Execução (conceito, não produto de cliente)
Gerado em:   16/09/2026
Repo alvo (passo 2):  conceito-financeiro
Módulo:      src/modules/financeiro
```

---

## 1. O conceito em uma frase

Toda quantia que entra, sai ou fica a receber/pagar tem **conta,
valor, vencimento, status e rastro** — e moeda não se mistura em
silêncio.

---

## 2. O que este conceito não é

- Não é o ledger da Áurea nem o mercado de moeda dela.
- Não é Via Permuta (1 BRL = 1 VP não mora aqui).
- Não é gateway. Gateway é integração em `docs/integracoes/` no
  dia em que existir, com CONTRATO.md.
- Não é estoque. Baixa de estoque não gera título sozinha sem
  packet que declare o contrato entre os dois módulos.

---

## 3. Entidades mínimas

| Entidade | Papel |
|---|---|
| Conta | Onde o dinheiro é pensado (caixa, banco, a receber) |
| Título | A receber ou a pagar, com vencimento |
| Lançamento | Movimento em conta |
| Categoria | Classificação gerencial |
| Moeda | Código explícito em todo valor |

Invariantes do conceito:

1. Valor sempre carrega moeda. Valor "nu" é bug.
2. Título não some. Cancelamento é status + lançamento inverso
   se já havia efeito em conta.
3. Saldo de conta é soma de lançamentos (ou projeção gerada só
   por lançamento).
4. Conciliar é casar lançamento com evidência externa, não
   editar valor antigo.
5. "Pago" sem lançamento na conta de destino é estado mentiroso.
6. Nenhuma taxa de câmbio inventada no código da UI.

Não copiar para cá: comissão 8%+5%, F360 31 dias, Quero ≠ oferta.

---

## 4. Árvore do módulo

```
src/modules/financeiro/
  PASTA.md
  domain/
    conta.ts
    titulo.ts
    lancamento.ts
    moeda.ts
  application/
    abrir-titulo.ts
    baixar-titulo.ts
    lancar.ts
    consultar-saldo.ts
  infra/
    repo.ts
  ui/
    lista-titulos.tsx
    extrato.tsx
```

---

## 5. Contratos publicados

- `SaldoDeConta`
- `TituloResumido` (id, tipo, valor+moeda, vencimento, status)
- evento `financeiro.titulo.baixado`

Estoque e admin consomem contrato, não tabela `lancamentos`.

---

## 6. Env típicas (nomes)

| Nome | Para quê | Pode mudar sem packet? |
|---|---|---|
| `DATABASE_URL` | persistência | não |
| `FINANCEIRO_MOEDA_PADRAO` | seed e fallback de UI | não em produção |
| `PAGAMENTO_PROVIDER_URL` | só quando a integração existir | não |

Provider real não nasce no scaffold. A linha na tabela pode
existir marcada "reservada, não usada".

---

## 7. Packets típicos da primeira entrega

| Packet | Aceite mínimo |
|---|---|
| nascimento | árvore Next + crate Rust + docs de ritual |
| `feat/fin-conta-lancamento` | lançar crédito e débito; saldo bate |
| `feat/fin-titulo-abrir-baixar` | abrir a receber, baixar gera lançamento |
| `feat/fin-moeda-explicita` | título sem moeda é recusado |

Relatório gerencial bonito, DRE, gateway: depois do merge.

---

## 8. Proibições

- Hardcodar `BRL` escondido em três componentes e `USD` num
  quarto.
- "Corrigir" lançamento antigo mudando a célula.
- Importar `modules/estoque/infra`.
- Ligar Stripe "só para ver" sem CONTRATO.md e sem E8 para as
  chaves (humano cola as chaves no painel; MD cita o nome).

---

## 9. Teste de pronto do conceito

Uma conta, um título a receber na moeda padrão, baixa total,
extrato com um lançamento, saldo da conta igual ao valor baixado.
MD da pasta descreve o caminho sem SQL.
