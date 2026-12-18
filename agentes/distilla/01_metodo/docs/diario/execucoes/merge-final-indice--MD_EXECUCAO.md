# MD de execução — merge final do índice (frentes A, D, C, B, E, F)

> Sobe para: [execucoes/](README.md). Branch `merge/indice-final` (de `main` = `aff9ad7`), worktree `/workspace/af-merge`.
> Agente único de merge, commit e push (regra de Branches). Frentes: [A](indice-A-formato--MD_EXECUCAO.md) ·
> [D](indice-D-copy-conversao--MD_EXECUCAO.md) · [C](indice-C-ux--MD_EXECUCAO.md) · [B](indice-B-qualidade-layout--MD_EXECUCAO.md) ·
> [E](indice-E-marca-processo--MD_EXECUCAO.md) · [F](indice-F-ligacao-e-fechamento--MD_EXECUCAO.md). A frente A também deixou
> [SOMAR-NO-MERGE](indice-A-formato--SOMAR-NO-MERGE.md).

## Ordem aplicada
1. Backup de cada worktree em `/workspace/prompts/merge-backup/` (`<frente>.patch` com `git diff --binary HEAD` + `<frente>-untracked.tgz`).
2. A → D → C → B → E → F: `git apply --3way --index` do patch + extração dos não rastreados. D e C só tinham arquivos novos (patch vazio).
3. Itens "Para somar no merge final" (abaixo), geração com o gerador real (sem `--seco`) e conferências.

## Conflitos e como foram resolvidos
- **`04_recursos/ferramentas/README.md`** (A, B, E e F): único conflito do `apply` (E × A, linha do gerador). Mantidas as linhas de A
  (`gerar-mapa-de-design.mjs`, `medir-espacos-de-formulario.mjs`, `conferir-indices.mjs`), B (`medir-qualidade-layout.py`), E
  (`medir-assinatura-de-marca.py`) e as 7 `exemplo-*` de F no lugar das 5 `exemplo-k2con-*`. A linha antiga do gerador, da E, saiu
  (a da A é a mais nova). Nenhuma linha de outra frente foi descartada.
- Demais arquivos: sem conflito (F tocou só tópicos/docs/toolkits que A–E não alteraram).

## Somado (resumo dos itens)
- **Ligações e voltas cruzadas** nos YAML `conceitos:`/`docs:`/`repos:`/`ferramentas:` (itens 3–4 da F e as voltas listadas por B, C, D, E, localizadas pela chave). As
  voltas que o gerador `--estrito` ainda acusou como "vizinho sem volta" (38) foram fechadas acrescentando o vizinho no lado que faltava.
- **Gerador:** tópico 01 fora das exceções; `FONTE_NA_REGRA` com `Primer|Cloudscape|Google|MDN|Next.js|Astro|Ström-Awn|llmstxt` (item 3 da B).
- **`04_recursos/cli/README.md`:** "CSP real da K2CON" → "CSP real de um produto". Itens 4b da F (`sistema-de-ilustracao`, `~/.cache/qa-playwright`) já vinham no patch da F.
- **`docs/diario/execucoes/README.md`:** linhas de B, C, D, E, F e deste MD.
- **Gerados (regerados, não mesclados):** `03_conhecimento/design/mapa.md`, `indice-reverso.md`, `grafo.json`, `familias/`, `conceitos/README.md`, tabela do
  `03_conhecimento/design/README.md`, seções "Ligações" e os rodapés "Conceitos do índice" em tópicos e docs.

## Saídas dos testes (2026-10-28, estado final)
- `gerar-mapa-de-design.mjs --conferir --seco --estrito` → 64 conceitos, tópicos 36/36, docs 35/35, clones 142/142, 1513 ligações, **0 pendências, 0 lacunas**, 0 arquivos mudariam.
- `gerar-mapa-de-design.mjs --conferir --rodapes --seco` → o mesmo, 0 pendências, 0 lacunas, 0 mudariam.
- `conferir-indices.mjs --conferir` → 58 pastas, **0 falhas**.
- `node --check` em todos os `.mjs` de `04_recursos/ferramentas/` e `03_conhecimento/copy/ferramentas/`: ok. `py_compile` nos `.py`: ok.
- `rg -i "k2con|00627f7|d82ef2a|d646ff0|parceiros-api|feat/ux-parceiros|@k2con"` fora de `execucoes/`: só o nome do arquivo do doc 35 (links do README, índice reverso, grafo e "Docs:" gerados dos conceitos) e a errata do `03_conhecimento/topicos/30`.

## Não feito / pendências
- **Renomear `35_licoes_aplicacao_rodadas_5_6.md` depende de decisão do Gabriel** (o caminho é citado por A–F e pelos gerados).
- Itens de conteúdo opcionais não feitos, por não serem de arquivo de código: glossário, `03_conhecimento/design/fontes.md`, trilha de treino e `04_recursos/links/` (listas de D, C, B, E),
  erratas dos docs 25/26 e do tópico 30 (D, B, E) — ficam registrados nos MDs das frentes; clonar os repositórios ausentes em `05_terceiros/repos_ref/`
  (`node 04_recursos/ferramentas/clonar-repos-ref.mjs <nomes>`).
- Conceitos 06 e 17 seguem rascunho (auditoria 3 da A).
- Testes de backend/integração: não se aplicam (só docs e ferramentas locais).
