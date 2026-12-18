# Índice de `04_recursos/ferramentas/`

> [Índice mestre](../../INDICE_MESTRE.md) · [pasta acima](../INDICE.md)
> Gerado por `04_recursos/ferramentas/gerar-indices.mjs` em 2026-12-17. Nesta pasta: 26 arquivo(s) e 1 pasta(s). Total recursivo: 35 arquivo(s).

## O que é esta pasta

Scripts reutilizáveis: gerar o mapa de design, conferir links, auditorias de QA, capturas de tela, detecção de pilha, fichas de loja, manifesto dos clones e este gerador de índices.

## Subpastas

| Pasta | Arquivos (recursivo) | Índice |
|---|---:|---|
| [yt-legendas/](yt-legendas/INDICE.md) | 9 | [INDICE](yt-legendas/INDICE.md) |

## Arquivos desta pasta

| Arquivo | Tipo | Tamanho | O que é |
|---|---|---:|---|
| [auditoria-botoes-campos.py](auditoria-botoes-campos.py) | script Python | 2.3 KB | Auditoria de usabilidade por grep (só leitura): botões primários por tela, campos sem dica de teclado/autocomplete. |
| [auditoria-tabelas-largas.py](auditoria-tabelas-largas.py) | script Python | 1.4 KB | Tabelas largas e células com muitas ações (grep, só leitura): candidatas a "coluna secundária no celular" e a menu de ações. |
| [capturar-telas.mjs](capturar-telas.mjs) | script JS | 3.4 KB | Captura a primeira dobra de páginas públicas em desktop (1440×900) e celular (375×812) com o Chromium do Playwright, |
| [clonar-repos-ref.mjs](clonar-repos-ref.mjs) | script JS | 2.3 KB | Reconstrói 05_terceiros/repos_ref/ a partir de 05_terceiros/repos_ref/MANIFESTO.md: clone raso (e sparse quando o manifesto lista pastas), |
| [conferir-indices.mjs](conferir-indices.mjs) | script JS | 2.2 KB | Confere o padrão de índice em todas as pastas (03_conhecimento/design/modelo-de-conceito.md §Padrão de índice). |
| [conferir-links.mjs](conferir-links.mjs) | script JS | 3.1 KB | Confere as tabelas de 04_recursos/links/*.md: para cada linha com um link na 1ª coluna, faz um pedido HTTP (HEAD; GET quando o |
| [detectar-pilha.js](detectar-pilha.js) | script JS | 11.9 KB | Detector de pilha e componentes de alto nível de uma página (cole no console, rode num navegador de verdade ou |
| [exemplo-qa-comum.mjs](exemplo-qa-comum.mjs) | script JS | 2.1 KB | Apoio dos exemplos de QA de comportamento (exemplo-verificar-*.mjs): carrega a configuração, abre o navegador |
| [exemplo-verificar-envio-unico.mjs](exemplo-verificar-envio-unico.mjs) | script JS | 1.5 KB | EXEMPLO genérico: envio único — com o POST retido pela interceptação, dois cliques no botão geram UMA requisição e |
| [exemplo-verificar-gaveta-de-filtros.mjs](exemplo-verificar-gaveta-de-filtros.mjs) | script JS | 2.7 KB | EXEMPLO genérico: gaveta de filtros feita com <details>, em lista com filtros na URL. No desktop o resumo some e o |
| [exemplo-verificar-listas-e-formularios.mjs](exemplo-verificar-listas-e-formularios.mjs) | script JS | 3.2 KB | EXEMPLO genérico: listas e formulários — chips de filtro (cada um remove só o seu parâmetro), vazio com motivo e |
| [exemplo-verificar-menu-details.mjs](exemplo-verificar-menu-details.mjs) | script JS | 2.2 KB | EXEMPLO genérico: seções de uma barra lateral e o menu do celular feitos com <details> continuam abrindo e mostrando |
| [exemplo-verificar-validacao-e-movimento.mjs](exemplo-verificar-validacao-e-movimento.mjs) | script JS | 2.6 KB | EXEMPLO genérico: `:user-invalid` (aviso escondido antes e durante a digitação, visível ao sair do campo, some ao |
| [exemplo-webkit-gaveta.mjs](exemplo-webkit-gaveta.mjs) | script JS | 1.5 KB | EXEMPLO genérico: a mesma gaveta de filtros (<details>) no WebKit, o motor do Safari, a 1440 e a 375 px — suporte a |
| [fichas-google-play.py](fichas-google-play.py) | script Python | 2.2 KB | Ficha pública de apps na Google Play (METODO §9.5): instalações, nota, avaliações, atualização, anúncio/compra. |
| [gerar-indices.mjs](gerar-indices.mjs) | script JS | 23.9 KB | gerar-indices.mjs — gera um INDICE.md em cada pasta da Distilla (menos dentro dos clones de 05_terceiros/repos_ref/, que são de terceiros) |
| [gerar-lista-videos.mjs](gerar-lista-videos.mjs) | script JS | 2.7 KB | Gera 04_recursos/links/videos-ux.md: todos os vídeos do YouTube estudados nos docs numerados, com título (o cabeçalho da ficha |
| [gerar-manifesto-repos-ref.mjs](gerar-manifesto-repos-ref.mjs) | script JS | 6.7 KB | Gera 05_terceiros/repos_ref/MANIFESTO.md: uma linha por clone de 05_terceiros/repos_ref/ com URL, commit, data, pastas do sparse, |
| [gerar-mapa-de-design.mjs](gerar-mapa-de-design.mjs) | script JS | 26.7 KB | Gera o índice de conceitos a partir do cabeçalho YAML de 03_conhecimento/design/conceitos/*.md (ver 03_conhecimento/design/README.md e |
| [inventariar-biblioteca.py](inventariar-biblioteca.py) | script Python | 5.3 KB | Inventário de bibliotecas de componentes (METODO §5, complemento do medir-repo.py): o que cada repositório entrega |
| [mcp-aperto-de-mao.mjs](mcp-aperto-de-mao.mjs) | script JS | 1.6 KB | Aperto de mão MCP por stdio: initialize + tools/list; imprime os nomes das ferramentas e encerra. |
| [medir-assinatura-de-marca.py](medir-assinatura-de-marca.py) | script Python | 9.8 KB | medir-assinatura-de-marca.py — mede a ASSINATURA VISUAL e a CONSISTÊNCIA de uma página pública de marca: |
| [medir-espacos-de-formulario.mjs](medir-espacos-de-formulario.mjs) | script JS | 3.4 KB | Mede o agrupamento por proximidade (Gestalt) num formulário público: distância rótulo→campo (dentro do grupo) e |
| [medir-qualidade-layout.py](medir-qualidade-layout.py) | script Python | 16.4 KB | medir-qualidade-layout.py — mede, em páginas públicas, os sinais dos conceitos de layout (19–23) e de qualidade (34–43) |
| [medir-repo.py](medir-repo.py) | script Python | 3.6 KB | Medição por grep de um repositório de front-end (METODO §5): o mesmo critério em todas as rodadas. |
| [README.md](README.md) | documento | 9.7 KB | 04_recursos/ferramentas/ |

