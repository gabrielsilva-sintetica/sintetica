# public/painel/comercial — peças da carta comercial (Clientes → Comercial)

Peças da carta de navegação comercial (`features/clientes/comercial/`), no método de `docs/integracoes/pecas-visuais.md`
(GPT com a folha só da máscara → `fonte_quadrada.py --pasta comercial` → loop no Grok Imagine 720p com a fonte como
primeiro e último quadro → `alfa.sh` com a máscara do corpo). Catálogo: `components/pecas/catalogo.ts`.

| Arquivo | O que é |
|---|---|
| `portal-de-salto.webp` / `-loop.webm` | portal de salto de uma etapa do funil (640 px); o loop só toca quando há nave no trecho |
| `cargueiro.webp` / `-loop.webm` | cargueiro de um negócio (512 px); parado nas cópias, o loop toca só na nave escolhida |
| `parte-{proposta,contrato,contatos,reunioes,whatsapp,atividades,passo}.webp` (+ `-512.webp` e `-1024.webp`) | módulos orbitais das partes do interior do negócio (L2), com alfa real em 512 px e 1024 px, estilo das estações do porto (metal escuro, luz violeta e verde-água) |
| `fontes/*.jpg` | fontes quadradas 1080 px (fundo preto) que o Grok / Gemini carregam do domínio do painel |
| `edwin.webp` | drone gravador de bordo Edwin no L3 da equipe (512 px, alfa transparente) |
| `astronauta.webp` | comercial humano (astronauta sem rosto definido) no L3 da equipe (512 px, alfa transparente) |
| `fontes/*.jpg` | fontes quadradas 1080 px (fundo preto) que o Grok carrega do domínio do painel |

Originais fora do Git em `C:\dev\_painel_assets_originais\comercial\{gpt-original,grok}\`. Descritores em `assets-src/comercial/`.
