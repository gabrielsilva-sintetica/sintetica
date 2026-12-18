# Checklist de fim de rodada (orquestrador)

> Complementa o METODO §20. Rode na ordem, na branch `rodada-0R`, depois que as duas sessões disserem "Feito" no MD.

## Conferir as entregas
- [ ] Todo achado da rodada está ligado a um conceito do índice (`03_conhecimento/design/`, MANIFESTO §2); família nova criada se faltou.
- [ ] Doc menor (repos/links/sites/apps) e doc maior (vídeos) existem, no formato do METODO §12, com marcas e fontes datadas.
- [ ] Cotas: 10 repos · 10 links · 20 sites · 20 apps · 20 vídeos (ou o motivo escrito do que faltou e o substituto).
- [ ] Nada repetido: `node 04_recursos/ferramentas/gerar-lista-videos.mjs` (um ID em dois docs aparece com os dois) e grep dos
      sites/apps/links nos docs anteriores.
- [ ] Os dois MDs de execução fechados ("Sessões" com Feito / não feito / próximo ato).
- [ ] Varredura: nada > 5 MB fora do Drive; nenhum segredo (`git grep -nIE 'gho_|ghp_|github_pat_|AKIA|PRIVATE KEY'`);
      nenhuma transcrição nem código de site de terceiros.

## Integrar (só acréscimos — METODO §14)
- [ ] `README.md`: linhas dos dois docs na tabela; clones novos em "Material bruto"; guia novo em "Comece aqui".
- [ ] `03_conhecimento/topicos/30-…`: lista de docs, erratas, mapa problema → guia, tabela de confiança.
- [ ] `docs/diario/execucoes/README.md`: linhas dos dois MDs.
- [ ] Tópico-guia (`03_conhecimento/topicos/36-padroes-de-grandes-marcas.md` a partir da rodada 5): receita nova + padrões transversais.
- [ ] `05_terceiros/repos_ref/MANIFESTO.md`: `node 04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs`.
- [ ] `DRIVE.md`: linhas do inventário com as capturas listadas nos MDs das sessões.
- [ ] Catálogos: `04_recursos/mcp/catalogo.md` + `mcp.json.exemplo` (MCPs testados), `04_recursos/links/` (links, sites e apps novos; depois
      `node 04_recursos/ferramentas/conferir-links.mjs`), `04_recursos/cli/`, `04_recursos/apis/`, `04_recursos/toolkits/` (o que a rodada trouxe), `06_agente/` (o que muda na
      especificação).
- [ ] `PLANO_DE_RODADAS.md`: rodada em "Rodadas já feitas".

## Repassar e fechar
- [ ] Repasse a projetos de produto **só se o humano pedir** (o repositório é método geral; os chats dos projetos leem a base).
- [ ] Higiene (R12): medir o scratchpad e as pastas regeneráveis antes/depois; apagar transcrições, downloads, venvs,
      capturas já copiadas.
- [ ] `git add -A` → `git commit` único `docs: rodada R — <tema> (docs NN e NN+1)` → `git switch main` →
      `git merge --no-ff rodada-0R` → `git push` → `git status` limpo.
- [ ] MD 36 atualizado; mensagem ao humano começando pelo estado do Git, depois `Higiene: X GB → Y GB`, contagens, o que
      ficou de fora e o link do repositório.
