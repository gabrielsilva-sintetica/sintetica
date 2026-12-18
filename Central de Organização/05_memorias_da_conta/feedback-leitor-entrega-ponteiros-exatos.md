---
name: feedback-leitor-entrega-ponteiros-exatos
description: método do Gabriel (01/11): o leitor (CLI do Cursor/worker de navegador) lê repositório, banco e índices e entrega ao agente só o exato (arquivo, link, caminho, ferramentas, máquinas, regras); o agente repassa a mesma entrega enxuta aos Diretores/Gerentes, que fazem o processamento pesado
metadata:
  type: feedback
---

A leitura pesada (repositório, banco, Spider, índices) não vira "resumo": o leitor (CLI do Cursor, worker de navegador como DeepSeek/GPT/Grok) devolve ao agente o **material exato**: arquivo, link e caminho exatos, o índice do que mais precisa ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir. O agente (Vega) não lê em massa; repassa aos próximos Diretores/Gerentes só o que cada um precisa, já com esse mapa, e eles fazem o processamento pesado.

**Why:** cada token que entra no Vega é o mais caro; o Gabriel quer contexto máximo e exato para quem processa, e mínimo para quem decide. Dito em 01/11 com ênfase: "PRECISA REALMENTE SEGUIR ESSE MÉTODO". DeepSeek = worker de navegador (não API).

**How to apply:** ao desenhar ou auditar fluxos de leitura, conferir se o leitor devolve ponteiros exatos + ferramentas + regras e se o Vega os repassa adiante, em vez de ler arquivo ele mesmo. Relaciona-se com [[feedback-terceirizar-com-a-frota]] e [[feedback-nenhum-agente-abre-o-vega]].
