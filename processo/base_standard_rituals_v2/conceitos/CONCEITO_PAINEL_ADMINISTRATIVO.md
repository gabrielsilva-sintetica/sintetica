# Conceito — Painel Administrativo

```
Família:     Execução (conceito, não produto de cliente)
Gerado em:   16/09/2026
Repo alvo (passo 2):  conceito-admin
Módulo:      src/modules/admin
```

---

## 1. O conceito em uma frase

O painel é a **superfície privilegiada** que opera usuários, papéis
e configurações — e não é o lugar onde a regra de estoque ou de
financeiro é reimplementada.

---

## 2. O que este conceito não é

- Não é a Máquina de Vendas (Dashboard / Rede / Atendimento).
- Não é o CMS do site público.
- Não é o lugar de "script solto que conserta o banco".
- Não é Auth completo de mercado no nascimento; é o mínimo para
  haver um ator privilegiado e um ator comum distinguíveis.

---

## 3. Entidades mínimas

| Entidade | Papel |
|---|---|
| Ator | Quem entra |
| Papel | O que o ator pode (admin, operador, leitura) |
| Auditoria | O que o ator fez no painel |

Invariantes do conceito:

1. Ação privilegiada deixa rastro (quem, quando, o quê). Sem
   auditoria não é admin, é backdoor.
2. Admin não importa `infra` de outro módulo. Consome contrato.
3. Configuração que vira env de runtime não se "salva só no
   painel": entra na ENVIRONMENT_TABLE ou é dado de domínio
   com MD.
4. Destruir dado (apagar usuário, apagar título, zerar saldo)
   é packet próprio + confirmação humana no produto real.
   No conceito, a UI nem oferece destroy no nascimento.
5. Painel não é polish de outros módulos. Tela de saldo no
   admin **chama** `consultar-saldo` publicado, não copia a query.

---

## 4. Árvore do módulo

```
src/modules/admin/
  PASTA.md
  domain/
    ator.ts
    papel.ts
    auditoria.ts
  application/
    listar-atores.ts
    alterar-papel.ts
    registrar-auditoria.ts
  infra/
    repo.ts
    auth-adapter.ts
  ui/
    lista-atores.tsx
    shell.tsx
```

Rotas em `src/app/(app)/admin/**`. Shell não contém regra de
estoque/financeiro.

---

## 5. Contratos que este conceito consome (quando os outros existirem)

- `SaldoConsultavel` (estoque)
- `TituloResumido` (financeiro)

Contratos que publica:

- `AtorResumido`
- evento `admin.papel.alterado`

---

## 6. Env típicas (nomes)

| Nome | Para quê | Pode mudar sem packet? |
|---|---|---|
| `DATABASE_URL` | persistência | não |
| `AUTH_SECRET` | sessão | não; nunca no MD o valor |
| `ADMIN_BOOTSTRAP_EMAIL` | primeiro ator, só dev | não em produção |

`AUTH_SECRET` ausente é item de Critical Debugs do **próprio**
repo, quando houver leitura. Não se copia o CD-00 da Áurea
como texto; se copia o **hábito** de procurar secret ausente.

---

## 7. Packets típicos da primeira entrega

| Packet | Aceite mínimo |
|---|---|
| nascimento | árvore Next + crate Rust + docs de ritual + shell vazio |
| `feat/admin-atores-papeis` | listar atores; ver papel |
| `feat/admin-auditoria` | mudar papel gera linha de auditoria |
| `feat/admin-ler-contratos` | (só depois dos outros repos existirem, ou num repo unificado) tela lê saldo via contrato |

Nascimento do admin **pode** ocorrer isolado, com atores dummy.
A tela que mostra estoque/financeiro espera o contrato existir.
Não inventar o contrato no módulo admin.

---

## 8. Proibições

- Botão "rodar SQL".
- Duplicar formulário de movimento de estoque "porque o admin
  precisa de um atalho".
- Session secret no README.
- Aplicar CD da Áurea (SESSION_SECRET do outro projeto) como
  tarefa deste repo.

---

## 9. Ordem em relação aos outros conceitos

Preferência: Estoque e Financeiro nascem antes, Admin depois,
para o Admin ter o que administrar além de atores. Se o humano
pedir Admin primeiro, o aceite da primeira entrega é só atores +
auditoria + shell.

---

## 10. Teste de pronto do conceito

Dois atores, dois papéis, uma mudança de papel visível na
auditoria. Nenhuma query de estoque ou financeiro dentro de
`modules/admin/infra`.
