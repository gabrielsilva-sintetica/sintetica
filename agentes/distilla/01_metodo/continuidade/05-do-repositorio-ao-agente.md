# 05 — Do repositório ao agente de otimização de front-end/UX

> A especificação viva é [06_agente/especificacao.md](../../06_agente/especificacao.md). Este arquivo diz **o que já está pronto
> para o agente usar, o que falta e em que ordem construir**, para quem continuar de outro lugar.

## 1. O que o agente vai fazer (em uma frase)
Dado um site ou app (URL de ambiente de teste ou repositório), **auditar** telas em 375 px e desktop, **nomear cada
problema pelo conceito de design e pela regra do repositório**, propor a correção com custo e evidência, aplicar o que
for seguro numa branch e entregar relatório + backlog.

## 2. O que já existe e serve ao agente
| Capacidade | Peça pronta | Estado |
|---|---|---|
| Critério de design (o "porquê") | `03_conhecimento/design/` — 64 conceitos em 8 famílias + `grafo.json` | pronto; gerado e conferido |
| Critério de implementação (o "como") | `03_conhecimento/topicos/` 36 guias + checklist (tópico 29) | pronto |
| Evidência de mercado | docs 25–32 (100+ marcas e apps), tópico 36 | pronto |
| Detectar pilha e sinais de uma página | `04_recursos/ferramentas/detectar-pilha.js` | pronto (pistas por DOM; inferências marcadas) |
| Auditorias por grep | `04_recursos/ferramentas/auditoria-*.py`, `medir-repo.py` | pronto |
| Comportamento que o e2e não pega | `04_recursos/ferramentas/exemplo-verificar-*.mjs` e `exemplo-webkit-gaveta.mjs` (genéricos, configurados por JSON) | exemplos |
| Revisão por conceito | skill `04_recursos/toolkits/direcao-de-design/skills/revisao-de-design` | escrita, não testada |
| Brief e tokens do projeto auditado | `04_recursos/toolkits/direcao-de-design/brief-de-design.md`, `espinha-de-tokens.md` | modelos |
| Ver a tela, a11y, desempenho | `@playwright/mcp`, `chrome-devtools-mcp` (catálogo, aperto de mão feito) | pronto |
| Componentes de bibliotecas | MCPs shadcn, Nuxt UI (HTTP), Chakra, Flowbite (catálogo) | lidos; aperto de mão pendente |
| Imagem/maquete | `04_recursos/toolkits/geracao-de-imagens` + Antigravity | pós-processo testado; API sem chave |
| Computação pesada | VM do Colab (`04_recursos/toolkits/pesquisa-na-vm`, `estudo-de-videos`) | pronto |

## 3. O que falta (em ordem)
1. **Skill de auditoria completa** (`04_recursos/toolkits/auditoria-de-tela/SKILL.md`): passos do `06_agente/especificacao.md` §1 +
   critérios §5 + a skill de revisão por conceito + o detector — saída no formato §7 da especificação.
2. **`llms.txt` deste repositório** gerado (mapa curto: tópicos, conceitos, ferramentas, kits) — no padrão das
   bibliotecas do doc 33; pode sair do mesmo gerador da malha.
3. **MCP local de consulta** (opcional, depois do `llms.txt`): ferramentas `buscar_conceito`, `artefatos_do_conceito`,
   `conceitos_do_artefato`, `guia_do_problema` lendo `03_conhecimento/design/grafo.json` e o tópico 30. Testar com
   `04_recursos/ferramentas/mcp-aperto-de-mao.mjs`.
4. **Harness mínimo**: subir o app de teste, rodar axe + Playwright MCP + detector em 3 telas, gerar o relatório.
   Contas de teste só por variável de ambiente.
5. **Avaliação**: rodar o harness num projeto que já teve auditoria manual e comparar achados (taxa de acerto
   documentada — doc 31 R08: IA que avalia UX entra só com taxa medida; saída é hipótese).
6. **Empacotar** como plugin multiagente (o padrão da daisyUI: `plugin.json` no esquema agent-plugins.org +
   `.claude-plugin/`, `.agents/skills/` para Antigravity) — doc 33 §1.6.

## 4. Regras que o agente herda deste repositório
- Evidência e marca em cada achado; sem medida = hipótese.
- Acessibilidade, desempenho e "sem JS obrigatório / CSP estrita" como piso, não preferência.
- Nada de login real, compra ou contorno de antirrobô; audita o **próprio** ambiente de teste (doc 25: 15 de 34 sites de
  terceiros bloqueiam navegador automatizado).
- Imagem gerada só em branch `assets/*`, sem texto que precise ser lido.
- Computação pesada na VM; resultados em texto.
- Rituais do `RITUAIS.md` valem para o agente também (MD de execução, fechamento, "se travar").

## 5. Como medir se ficou bom
O agente está pronto quando, num projeto novo e sem conversa prévia: abre a sessão pelo `RITUAIS.md`, audita 3 telas,
produz ≥ 5 achados com conceito + regra + medida + correção, aplica 1–2 correções seguras numa branch com teste, e outro
agente consegue continuar pelo MD de execução.
