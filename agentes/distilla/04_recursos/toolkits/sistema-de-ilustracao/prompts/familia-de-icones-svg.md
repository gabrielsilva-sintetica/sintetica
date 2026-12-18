# Família de ícones em SVG — pedido para o AGENTE (Antigravity, Claude ou Gemini) escrever código

> O Nano Banana não gera vetor. Ícone de interface sai melhor **escrito como SVG** por um agente de código, na grade da
> biblioteca já usada (Lucide: 24×24, traço 2, pontas e junções arredondadas). Use isto só para o que a biblioteca
> não tem (um ícone de domínio: "cota de consórcio", "comissão paga").

```
Escreva [SLOT: N] ícones SVG para [SLOT: domínio], um arquivo por ícone em [SLOT: pasta]/<nome>.svg.
Regras (todas obrigatórias):
- <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"> — sem width/height, sem style, sem id, sem <title>
  (o nome vai no botão ou no texto ao lado), sem <script>, sem cor fixa;
- área útil de 2 a 22 (margem de 2 px), formas simples, no máximo 6 elementos por ícone, sem texto;
- mesma linguagem visual de [SLOT: biblioteca de base, ex. Lucide]: cantos com raio 2, nada de preenchimento;
- para cada ícone, uma linha em icones.md: nome, significado, onde usar, e a palavra que deve ir ao lado.
Depois rode: python -I 04_recursos/toolkits/sistema-de-ilustracao/auditar_svg.py [SLOT: pasta] --icone  e corrija até sair 0.
```

**Por que assim:** o mesmo `viewBox`, uma espessura de traço e `currentColor` fazem os ícones herdarem a cor do texto,
do foco e do tema sem CSS extra, e passam numa CSP sem `'unsafe-inline'`.
