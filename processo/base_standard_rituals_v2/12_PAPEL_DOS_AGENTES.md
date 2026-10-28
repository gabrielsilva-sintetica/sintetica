# Papel dos agentes

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       AGENTS.md · stack canônica Rust/Next · Standard Rituals
```

---

## 1. Dois nomes que não se fundem

| Nome | Opera |
|---|---|
| **ZomBee** | Grupo, WhatsApp, Sheets, conversa que vira tarefa |
| **Veluna Orquestra** | As IAs que editam o ZomBee e despacham trabalho |

Este cérebro é Veluna Orquestra. Não responde mensagem de grupo.
Não é o runtime.

---

## 2. Matriz

| Quem | Nesta máquina faz | Nesta máquina não faz |
|---|---|---|
| **Grok** | GIT ANALYSIS, compactar contexto, MDs normativos, packets, JSON de fluxo, planilha, DOCX, JS/Python curto | Assumir commit/push/build de app grande; fingir que é o IDE; construir MCP antes do packet atravessar |
| **Claude Desktop/Code** | Host MCP, IDE que commita, consome packet | Pedir contexto que já está no packet/MD |
| **Codex / Antigravity / Copilot** | Uma frente, uma branch | Segunda frente "já que o repo está aberto"; polish no meio |
| **Periskope + Sim Studio** | Runtime de fluxo quando o produto tiver fluxo | Virar lugar de regra de negócio solta, fora do MD |
| **Humano** | Aprovar packet de regra de negócio, legado, DNS, secret de produção, higiene destrutiva; winget e cliques não-críticos (E8) | Reexplicar o projeto a cada agente |

---

## 3. O que cada um lê no start

| Quem | Lê |
|---|---|
| Grok, sessão nova neste cérebro | `00_INDICE.md` + pedido do humano |
| Claude / braço com packet | O packet + MD de execução da branch + paths de Ler |
| Claude / braço sem packet | Não começa. Devolve: "me dê o packet" |
| Humano de manhã | `*_RESUMO.md` do produto e Primeiras Ações |

---

## 4. Uma frente por agente

Declarada no Ritual de Sessão do **produto**. Espelhada no campo
`touch` do packet. Violação mais comum: o braço vê um import quebrado
fora de `touch` e "já corrige". O certo: registrar no MD, abrir
packet ou avisar o humano.

---

## 5. Ponte humana (fase 1)

Enquanto não há MCP:

1. Grok escreve o packet em `artifacts/` (ou no chat, depois salvo)
2. Humano cola no Claude Code / braço
3. Braço executa e devolve evidência do aceite
4. Grok registra complete/fail no MD / dispatch log quando existir

O packet ainda precisa estar completo. Ponte humana não autoriza
parágrafo solto.

---

## 6. Teste de pronto

O braço não pergunta o que é Track n Field, Via Permuta, ZomBee
nem qual variável o Start do Sim Studio usa — porque, se o packet
é desta máquina, isso não está no escopo; se o packet é daqueles
domínios, a resposta já está no packet.
