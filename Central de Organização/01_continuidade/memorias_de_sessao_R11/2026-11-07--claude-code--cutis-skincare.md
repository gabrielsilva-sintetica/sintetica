# 2026-11-07 — Cútis Skincare: redesign do site produtoskincare (Claude Code)

**Repositório de trabalho:** `C:\dev\produtoskincare` (clone de https://github.com/NandoValle/produtoskincare, **fora** do repositório da Sintetica, como o Gabriel mandou). Branch local `cutis-identidade`, enviada ao repositório nosso `gabrielsilva-sintetica/cutis-skincare` (privado). Nada vai ao GitHub do Nando.

## Pedido
Estudar o método de front-end do Distilla e aplicar no site: redesign de altíssimo nível, nome e identidade novos, brandbook, animações, peças geradas no GPT e Gemini (ampliadas), sem mexer em funcionalidades, publicado na Vercel da Sintetica em produção.

## Direção definida com o Gabriel
- Luxo silencioso: Dior; relógio feminino pequeno e delicado; salto fino e mule. São referências de delicadeza, não assunto das fotos.
- Nome vindo da metáfora de pele: **Cútis** (latim *cutis*). Alternativas estudadas: Pellis, Éclat.
- Modelos brasileiras, pardas, 25 a 35 anos, roupas e acessórios coerentes (cetim, linho marfim, ouro fino).
- Cobrado três vezes: menos infantil, mais elegante, animações, sensualidade, delicadeza; "voltou tudo ao jeito de antes" → os modelos internos (blog, produtos, quiz, catálogo, páginas de pele/ingredientes/condições) foram redesenhados de verdade.
- Depois da primeira entrega: **"essa fonte está horrível, é só uma serifada genérica; estuda fontes de marcas muito caras femininas"** → troca de Cormorant Garamond + Manrope por **Bodoni Moda + Jost**.

## Entregue (tudo em `C:\dev\produtoskincare`)
- `cutis.css` + `cutis.js`: sistema completo (tokens claro/escuro, botões de dupla linha, cabeçalho/menu/rodapé, home, linguagem editorial das páginas internas, quiz, movimento: revelar, cortina de imagem, foto que respira, luz que segue o ponteiro, anéis, fio vertical, cursor em anel só com mouse, `prefers-reduced-motion`).
- Scripts idempotentes: `_scripts/cutis_aplicar.py` (cabeça, cabeçalho, rodapé, classes, emojis fora; PT/EN/ES), `home_gerar.py`, `marca_gerar.py` (logos vetoriais), `icones_gerar.js`, `imagens_gerar.py`, `seo.py` (OG novo 1200x630 e sitemap), `brandbook_gerar.py`. **Ordem importa:** `brandbook_gerar.py` recria `/marca/` do zero e o `cutis_aplicar.py` é quem liga o CSS; rodar `brandbook_gerar` → `cutis_aplicar` → `seo`. (Fora de ordem, a `/marca/` sai sem estilo.)
- Marca: `brand/*.svg`, ícones, manifest, `sw.js` (cache `cutis-20261107-tipografia`). Brandbook: `/marca/` (noindex, fora do sitemap) e `brand/BRANDBOOK.md`.
- `vercel.json` (cache e cabeçalhos).
- Testes: regras (43/43) e 7 testes de navegador passam; `mobile.js` foi adaptado ao desenho novo (seletores `.ct-*`, menu ≥12 px em caixa alta, altura do rodapé medida só na grade de links).

## Tipografia (Bodoni Moda + Jost)
- Bodoni Moda (didone de alto contraste, a linguagem de capa de revista e perfumaria) nos títulos e logotipo; Jost (geométrica leve da linhagem Futura) no texto e rótulos. Descartadas: Cormorant (genérica), Prata (pesada), Marcellus, Tenor Sans (o "Ú" saía errado), Bellefair.
- Os woff2 são variáveis, mas **recortados em opsz 6–56 e peso 400–500** com `fontTools.varLib.instancer` (precisa de `brotli`: `python -m pip install brotli`). Motivo: com `font-optical-sizing:auto` o título grande pedia opsz 96 e os fios finos sumiam em tela 1x (números, "$", serifas do logo, itálico de ênfase). Os `@font-face` limitam o peso (Bodoni 400–500, Jost 100–500), então o `font-weight:600/700` do CSS antigo das páginas renderiza em 500; `font-synthesis:none`.
- Números e preços usam `font-variation-settings:"opsz" 16–18` para ficarem legíveis. O logo sai do instance opsz 28 (`_scripts/fontes/*.ttf`, instâncias estáticas que não vão para a produção).
- Fontes antigas (`cormorant-*`, `manrope-*`) apagadas do repositório.

## Ampliação no Gemini Pro (feita)
- As seis peças (hero, ritual, costas, pele, frasco, seda) foram ampliadas no **Gemini Pro** (navegador embutido, modo Imagens, arquivo anexado, prompt PromptLens pedindo "mesma foto, resolução máxima, mesma proporção") e salvas em `_origens/gemini/<nome>.jpg`; `imagens_gerar.py` prioriza essa pasta e gera 1600/800/400 em WebP.
- **O Gemini muda a proporção** (4:5 virou 3:4; seda 3:2 virou 16:9). Como conferir: `escala.py` (casa pontos SIFT entre origem e resultado e mede a escala em x e y; razão sy/sx ≈ 1,000 = fiel) e `comparar.py` (testa se esticou ou reenquadrou). Quando esticou, redimensionei a altura para a proporção original (ritual 1792×2341). Na seda (textura sem pontos de referência) a correlação deu 0,995 de "reenquadrou" e não esticou, então ficou em 16:9 (`height="893"` na home).
- Gemini na interface: depois de remover o chip "Deep research" esperar 2–3 s antes de clicar; o download chega como `.tmp` primeiro (o arquivo já está completo; validar com PIL e copiar); primeira geração do frasco não renderizou após o painel fechar, refiz com ↻.
- Os originais ampliados (`_origens/`, ~22 MB) ficam só na máquina, não foram ao Git.

## Publicação
- Produção: https://cutis-skincare.vercel.app (projeto `cutis-skincare` no time Sintetica Solutions). Segunda publicação em 07/11/2026 (tipografia + fotos ampliadas). Pasta de publicação descartável: `C:\dev\_deploy\cutis-skincare` (montada por `staging.py`; **ele apaga a pasta inteira, inclusive `.vercel`**: guardar e restaurar `.vercel/project.json` ao redor dele). DNS não foi mexido; `produtoskincare.com.br` segue no GitHub Pages do Nando e é o canonical.
- Verificado na produção: 200 em `/`, `/provador/`, `/marca/`, fontes e imagens; `cormorant-500.woff` 404; sitemap com 86 URLs; `/marca/` com noindex; sw com o cache novo. Testes de navegador na produção: verificador, link e mobile passam.
- Commits em `cutis-identidade`: `8daf99d` (identidade) e `3123c07` (tipografia + fotos).
- **Código no repositório da Sintetica (08/11/2026):** https://github.com/gabrielsilva-sintetica/cutis-skincare, privado, `main` = `3123c07`. `origin` aponta para ele; o repositório do Nando virou `upstream` e **não recebe push** (o push direto nele deu 403 e, de qualquer forma, não era a intenção: clonamos para trabalhar no nosso). Usuário do Git no repositório: `gabrielsilva-sintetica`. A Vercel continua sendo publicada pela CLI a partir de `C:\dev\_deploy\cutis-skincare`, sem ligação com o GitHub.

## Lições técnicas
- IntersectionObserver não dispara em elemento recortado pelo próprio `clip-path`: observar o pai.
- `[hidden]` perde para `display:grid/flex` do autor: `.ct [hidden]{display:none!important}`.
- Atmosfera de página (brilho e anéis) sem rolagem lateral: `main` em largura total com `overflow-x:clip` e coluna de leitura no padding.
- Contraste: o texto suave sobre o brilho do topo ficava em 3,7:1; tokens escurecidos (suave 2 `#6b5b55`, acento `#7d4e41`).
- Chave da Vercel: ler só `VERCEL_TOKEN` do `~/.sintetica/painel-prod.env`; nunca exportar `VERCEL_PROJECT_ID`/`VERCEL_ORG_ID` do painel.
- Os testes `testes_navegador/*.js` recebem a URL base por **argumento** (`node verificador.js https://...`), não por variável de ambiente.
- A máquina tem pouca RAM: uma captura do Playwright por vez; o painel do navegador fecha e o Bash dá `fork: Resource temporarily unavailable` quando há várias abertas.

## Não feito / honesto
- Os prompts verbatim das primeiras gerações no GPT não foram recuperados; o brandbook traz o modelo PromptLens (8 blocos) e a descrição de cada peça.
- Pastas temporárias no Drive: `pecas-temp/cutis` (6 JPGs de origem).
- O domínio `produtoskincare.com.br` segue no GitHub Pages do Nando; a publicação da Vercel é paralela (canonical aponta para o domínio).
- A interface de usuário do Gemini é instável; se a ampliação precisar ser refeita, seguir o método acima.
