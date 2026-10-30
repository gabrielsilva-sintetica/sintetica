# Frente A do índice — o que somar nos arquivos gerais no merge final

> Sobe para: [execucoes/](README.md). Regra de 2026-10-27 (`REGRAS_DE_EXECUCAO.md` §Branches): a branch não edita
> arquivo geral da raiz; o agente do merge final aplica isto na `main`, junto com as outras frentes. Números abaixo são
> da última geração (2026-10-27, depois da auditoria): 19 conceitos (17 prontos, 2 rascunhos), 34/36 tópicos, 17/35 docs, 65/142 clones, 473 ligações, 0 pendências,
> 4 lacunas, 48 pastas com índice. Regere com as frentes B–F antes de escrever os números finais.

## MANIFESTO.md
- §2, tabela de famílias: linha "Design gráfico" → **18 conceitos prontos** (01–15, 17, 18). Nova linha:
  `| Processo (transversal) | brief, benchmarking, pesquisa com usuários, decisão registrada e medição | 1 pronto (16); 62–64 na frente E |`.
  Linha "Branding": acrescentar "46 — sistema de design (pronto, frente A)".
- §2, depois da tabela: "O formato de conceito e o padrão de índice estão em `design/modelo-de-conceito.md`."
- §5 item 4: comando de fechamento passa a ter também `node ferramentas/conferir-indices.mjs --conferir`.

## README.md (raiz) — índice geral (nível 0)
- Na tabela de pastas, ligar cada assunto ao seu índice: `topicos/README.md`, `starter_kit/README.md`, `docs/README.md`
  (novos) e `design/README.md` (agora "índice de conceitos, 8 famílias").
- Frase de topo: "Todo agente passa pelo índice antes de ler (geral → assunto → grupo); ver
  `design/modelo-de-conceito.md` §Padrão de índice."

## AGENTS.md
- Linha 3: errata — o repositório é de **design de sites, apps e plataformas** (MANIFESTO §1), não "da Sintetica".
- Ordem de leitura, item 7: "`design/README.md` — índice de conceitos em 8 famílias (19 conceitos em 2026-10-27);
  entre pela família ou pelo índice reverso".
- Tabela "Onde salvar": linha de conceito → `design/conceitos/NN-*.md` no formato de `design/modelo-de-conceito.md`;
  nova linha "Índice de pasta | `<pasta>/README.md` no padrão do modelo | quem cria ou muda a pasta".
- "Antes do commit": acrescentar `node ferramentas/conferir-indices.mjs --conferir`.

## RITUAIS.md
- §6 Fechamento, passo 2: acrescentar `node ferramentas/conferir-indices.mjs --conferir   # 0 falhas`.
- §2.2: nova regra F13 "**Índice antes de ler**: o agente entra por geral → assunto → grupo; leitura sem rumo é
  proibida (regra de Gabriel, 2026-10-27)".

## topicos/30-mapa-de-evidencias-e-indice.md
- Errata 2026-10-27: o conceito 09 "Movimento" ficou só com a direção do olhar; a animação passou para o **18 —
  Animação e transição**. A parte de design system do 12 passou para o **46 — Sistema de design** (família marca).
  Os rodapés dos tópicos **não** estão gravados na branch (auditoria 2): o agente do merge os gera (ver Notas).
- Linha para o novo índice da pasta: `topicos/README.md`.

## continuidade/
- `README.md` §1: linha "Malha de design" → "Índice de conceitos | 19 conceitos em 8 famílias (18 gráfico, 1 processo,
  1 marca… após B–E, 64), 34/36 tópicos, 468 ligações | design/". Linha nova "Índices de pasta | 48 pastas, 0 falhas |
  `ferramentas/conferir-indices.mjs`". §3 próximos atos: ato 0 em andamento (frente A feita; B a F a fazer).
- `04-design-indices-e-conexoes.md` §2: tabela de peças passa a incluir `familias/`, `conceitos/README.md`, a tabela
  gerada do `design/README.md` e a seção "Ligações (gerado)"; flags `--estrito` e `--seco`; clones conferidos contra o
  manifesto. §3 passo 4: "Conceito novo: número reservado da família, formato do modelo". §2: rodapé agora se chama
  "Conceitos do índice" e também vai nos docs.

## Notas para o agente do merge
- **Rodapés (auditoria 2, 2026-10-28):** a frente A **reverteu** os rodapés que tinha gravado nos 35 docs `NN_*.md` e
  nos 36 `topicos/*.md` (os 71 arquivos mudavam só no bloco gerado; conferido antes de reverter). Eles voltam ao estado de
  `aff9ad7`, ainda com o rodapé antigo `<!-- design:inicio … -->` nos tópicos. O agente do merge, depois de juntar
  todas as frentes, roda uma vez:
  `node ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes`
  O gerador troca o bloco antigo pelo novo `<!-- indice:inicio … -->` e **não grava bloco** em doc sem conceito (a frase
  "ainda sem conceito ligado" deixou de existir); tópico de exceção (01, 30) recebe "Fora do índice (motivo)".
- Os arquivos gerados (`design/mapa.md`, `indice-reverso.md`, `grafo.json`, `familias/`, `conceitos/README.md`, tabela do
  `design/README.md`, seções "Ligações", rodapés) devem ser **regerados** depois de juntar todas as frentes, nunca
  mesclados à mão.

## Inventário do que a frente A tocou fora de `design/` (auditoria de 2026-10-27)

### Índices de pasta (README) — escritos à mão, **mesclar** (não são regerados)
Alterados (só a linha "Sobe para:" no topo; em `execucoes/`, `yt-legendas/` e `starter_kit/nextjs/` também as linhas
de itens que faltavam; em `ferramentas/` também as linhas do gerador e do `conferir-indices.mjs`) — 19:
`agente/README.md` · `apis/README.md` · `cli/README.md` · `docs/diario/execucoes/README.md` · `ferramentas/README.md` ·
`ferramentas/yt-legendas/README.md` · `instrucoes/README.md` · `links/README.md` · `mcp/README.md` ·
`repos_ref/README.md` · `starter_kit/nextjs/README.md` · `starter_kit/vanilla/README.md` · `toolkits/README.md` ·
`toolkits/direcao-de-design/README.md` · `toolkits/estudo-de-videos/README.md` · `toolkits/geracao-de-imagens/README.md` ·
`toolkits/nano-banana-antigravity/README.md` · `toolkits/pesquisa-na-vm/README.md` · `toolkits/sistema-de-ilustracao/README.md`.

Novos — 23:
`docs/README.md` · `docs/diario/README.md` · `topicos/README.md` · `starter_kit/README.md` ·
`starter_kit/nextjs/app/README.md` · `starter_kit/nextjs/app/api/README.md` · `starter_kit/nextjs/app/api/contact/README.md` ·
`starter_kit/nextjs/components/README.md` · `starter_kit/nextjs/components/sections/README.md` ·
`starter_kit/nextjs/components/ui/README.md` · `starter_kit/nextjs/lib/README.md` · `starter_kit/nextjs/styles/README.md` ·
`starter_kit/vanilla/css/README.md` · `starter_kit/vanilla/js/README.md` · `toolkits/direcao-de-design/skills/README.md` ·
`toolkits/direcao-de-design/skills/revisao-de-design/README.md` · `toolkits/geracao-de-imagens/antigravity/README.md` e
as subpastas `rules/`, `skills/`, `skills/assets-web/`, `workflows/` · `toolkits/nano-banana-antigravity/prompts/README.md` ·
`toolkits/pesquisa-na-vm/agente/README.md` · `toolkits/sistema-de-ilustracao/prompts/README.md`.

### Outros arquivos fora de `design/` — escritos à mão, **mesclar**
`ferramentas/gerar-mapa-de-design.mjs` (reescrito) · `ferramentas/conferir-indices.mjs` (novo) ·
`ferramentas/medir-espacos-de-formulario.mjs` (novo, segunda passada da auditoria) ·
`toolkits/direcao-de-design/espinha-de-tokens.md` e `taxonomia-de-componentes.md` (links 09 → 18 e 12 → 46).

### Rodapés — **GERADOS SÓ NO MERGE** (a branch não os grava)
Bloco entre `<!-- indice:inicio … -->` e `<!-- indice:fim -->`, que substitui o antigo `<!-- design:inicio … -->`:
- **tópicos**: os 36 `topicos/NN-*.md` (34 com conceito; 01 e 30 com "Fora do índice");
- **docs**: só os `NN_*.md` que algum conceito liga (17 de 35 hoje; os outros ficam sem bloco).
Comando, uma vez, depois de juntar as frentes: `node ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes`.

### Gerados em `design/` — **REGERADOS NO MERGE**
`design/mapa.md` · `design/indice-reverso.md` · `design/grafo.json` · `design/familias/*.md` (9) ·
`design/conceitos/README.md` · a tabela entre `<!-- conceitos:inicio -->` e `<!-- conceitos:fim -->` do
`design/README.md` · a seção "Ligações (gerado)" de cada conceito.
