# F0 — Objetivos e contexto

```
Fase:        F0
Quem:        Humano decide · Grok escreve
Automatizar: não
Entrada:     conversa
Saída:       docs/concepcao/00_OBJETIVOS.md
Refs:        16_CICLO_DE_NASCIMENTO.md · 01_METODOLOGIA_RUST.md
Pesquisado:  17/09/2026
```

## 1. O que esta fase é

O humano diz o que o sistema é. Grok pergunta o que faltar e grava
um arquivo. Ninguém instala Next, Rust, Vercel ou Supabase aqui.

## 2. Perguntas que o Grok faz (de uma vez)

1. Uma frase: o que é.
2. O que **não** é.
3. Quem usa (papéis).
4. Módulos / o que deve ter nesta versão.
5. Tem dado persistido? (sim → Supabase no F3b)
6. Tem binário/driver Windows? (sim → InnoSetup + crate)
7. Precisa isolar runtime? (sim → Docker)
8. Aceite do HTML de prova: 3 a 7 cliques que “passou”.
9. Fora desta versão.

Não perguntar stack alternativa. Não perguntar “prefere Firebase”.

## 3. Arquivo de saída — esqueleto

```markdown
# Objetivos — <slug>
Uma frase:
Não é:
Quem usa:
Deve ter:
Dado persistido: sim|não
Nativo/InnoSetup: sim|não
Docker: sim|não
Aceite do HTML:
Fora desta versão:
```

## 4. Pronto

Humano reconhece o produto no arquivo. Próximo: F1.


---

## Passo a passo

1. Humano fala o produto em uma frase.
2. Grok faz as 9 perguntas deste arquivo de uma vez, no chat. Nao abrir terminal.
3. Gravar docs/concepcao/00_OBJETIVOS.md (no workspace da Maquina se o repo ainda nao existe).
4. Humano confirma. F1.
