# 37 — geracao-multimodelo — MD de execução (lado do front-end)

```
RETOMADA
Estado: feita (2026-10-28), sem commit. É a mesma frente da branch B11 do painel A2A; o MD completo (aceite, evidências,
        decisões) está em C:\dev\Sintetica-wt\geracao-multimodelo\docs\diario\execucoes\B11-geracao-multimodelo--MD_EXECUCAO.md
Próximo ato: o orquestrador deste repositório faz o commit único e o merge --no-ff na main (AGENTS.md), depois de
             `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes`.
Branch: docs/geracao-multimodelo   Worktree: C:\dev\aprendizado_frontend-wt\geracao-multimodelo   ref_commit: fa721b9
```

## Touch (o que mudou aqui)
- `04_recursos/toolkits/geracao-de-imagens/README.md`: §0 "Qual gerador para quê", linha do navegador em "Como rodar", estado, Claude Code também gera.
- `04_recursos/toolkits/geracao-de-imagens/navegador.md` (novo): rotina do ChatGPT e do Grok Imagine, pós-processo, catálogo e a tabela medida (§6).
- `04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md`: §8 (GPT e Grok pelo navegador; objeto com fundo transparente; série; loop de vídeo).
- `04_recursos/toolkits/geracao-de-imagens/antigravity/{rules/assets-web.md, skills/assets-web/SKILL.md, workflows/gerar-asset.md}`: a escolha da faixa.
- `instrucoes/rituais-eficiencia-e-branches.md` (§1, regra de ouro, §5) e `RITUAIS.md` (Ambiente e a linha "Geração de imagem").
- `04_recursos/toolkits/README.md`: a linha do kit.
- `04_recursos/toolkits/geracao-de-imagens/imagem_para_web.sh`: **correção** — imagem com alfa sai com a trilha de alfa no AVIF (antes saía sem, com fundo preto). Testado com a esfera do GPT (cantos com alfa 0 depois de decodificar).
- `04_recursos/toolkits/geracao-de-imagens/baixar_gerado.sh` (novo): download sem clique do original do ChatGPT (pelo link público, escolhendo o PNG maior entre as versões da página) e do Grok (imagem pelo id, vídeo pela URL depois de compartilhado). Usado de verdade na B8-4: 4 sprites do GPT, 12 imagens e 2 vídeos do Grok.
- `imagem_para_web.sh`: aceita `alt` vazio (`""`, imagem decorativa), como o próprio uso já dizia.
- Este MD.

## Do not touch (respeitado)
`04_recursos/toolkits/nano-banana-antigravity/`, docs numerados, `03_conhecimento/design/`, `04_recursos/starter_kit/`, `03_conhecimento/topicos/`.

## Mensagem de commit sugerida
`docs: geração em três faixas (Gemini, GPT, Grok) — rotina de navegador, modelos §8, rituais e regras do Antigravity`
