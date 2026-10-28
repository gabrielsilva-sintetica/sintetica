# Task Packet — unidade de troca

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       AGENTS.md · stack canônica Rust/Next · Standard Rituals
```

---

## 1. Quando existe packet

Sempre que:

- o trabalho vai para outra IA
- o trabalho é uma branch de produto
- o humano disse "manda para o Claude" / Codex / Copilot
- a sessão E vai durar mais de um tópico e pode transferir

Não existe packet para:

- pergunta pontual (tipo P)
- um MD normativo escrito pelo próprio Grok neste cérebro, a menos
  que o humano peça dispatch depois

Pedido "mandar para o Claude" **não** vira parágrafo solto.

---

## 2. Campos mínimos — sem um deles não despacha

```
id            MS-YYYYMMDD-NN          (Máquina de Softwares)
              MV-YYYYMMDD-NN          (só se o alvo for Máquina de Vendas)
project
assignee      claude-code | codex | copilot | grok | humano
branch
ref_commit
touch         lista de paths
do_not_touch  lista de paths + motivo curto
invariants    as que valem NESTE alvo
acceptance    opcional, só dado (texto livre ou lista; vazio vale)
budget_hint   o que não gastar token fazendo
corpo dual    FAÇA / NÃO FAÇA
```

`id` de Máquina de Vendas não se reutiliza aqui. Prefixo `MS-`.

---

## 3. Acceptance

Campo **opcional e só dado** (decisão do Gabriel, 2026-10-28): ajuda
quem executa a saber quando está pronto, mas nunca é condição para
nada. Pode ser um texto livre ou uma lista, ou faltar; vazio vale.
Nenhum código nem agente exige, inventa ou confere aceite antes de
despachar, mover ou concluir packet ou tarefa.

Ruim: "deixar o admin melhor".
Bom: "em `/admin/users`, filtrar por e-mail mostra só as linhas
cujo e-mail contém a string; typecheck da branch verde no fim;
MD da pasta `admin/` atualizado com o filtro".

`read`, `touch` e `do_not_touch` também são opcionais: ajudam,
nunca travam.

---

## 4. Corpo dual

### FAÇA

Passos numerados. Cada passo aponta arquivo. Cada passo cabe num
tópico do MD de execução.

### NÃO FAÇA

Lista explícita. Inclui sempre, salvo o humano tirar:

- não reler o repositório além de Ler/Touch
- não lintar cada arquivo
- não abrir branch de polish
- não tocar DNS / secret / pasta listada em do_not_touch
- não aplicar CD ou regra de negócio de outro domínio
- não commitar se o assignee não for o IDE

---

## 5. budget_hint

Frases típicas:

- "não clonar; o ZIP já está em X"
- "não rodar suíte até T5"
- "não ler `src/modules/billing` — fora de touch"
- "máximo um pedido de ferramenta de visão geral"

O braço que ignora budget_hint está violando E1/E2/E3 mesmo com
acceptance (se houver) verde.

---

## 6. Invariants no packet

Só as do **domínio-alvo**.

- Packet de Máquina de Softwares / repo conceitual: as de `14_INVARIANTES.md`.
- Packet que toca Track n Field: conferidor primeiro, Chat TF =
  `<start.input>`, NF não encontrada = alerta, F360 máx. 31 dias, etc.
- Packet que toca Via Permuta: Quero ≠ oferta, 1 BRL = 1 VP,
  comissão 8%+5%.
- Packet de Áurea: não se escreve daqui. Áurea não é este cérebro.

Misturar invariante de TF num repo conceitual de estoque é o erro
de domínio que o AGENTS.md existe para impedir.

---

## 7. Ciclo

```
Grok redige → humano aprova se mexer regra de negócio ou legado
           → assignee claim
           → MD de execução ato 1
           → tópicos
           → Session End
           → complete | fail  (evidência opcional)
```

Fase 1: sem server MCP. O "claim" é a outra IA dizendo que pegou,
ou o humano colando o packet no chat dela.

Não construir Veluna Control MCP antes de um packet atravessar
ponta a ponta sem a outra IA pedir contexto que já estava no arquivo.

---

## 8. Teste de pronto

Outra IA executa o packet sem perguntar o que é o projeto, qual
variável o Start usa, nem o que é ZomBee / Veluna / Track / Via
Permuta — porque o que ela precisa está no packet, e o que ela
não precisa não está.
