# A6 — assets/painel-identidade-4k

```
ID: A6            Onda: A (paralela)            Ferramenta: **Antigravity** (Nano Banana até 4K; conta Google, sem chave de API)
Branch: assets/painel-identidade-4k    Slug: painel-identidade-4k    ref_commit: ponta de `origin/main` no corte (onda A)
Depende de: contrato 09      Libera: A5/B1–B3 (consomem os arquivos finais)  ·  entra PRIMEIRO no merge da onda
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`. Esta é a branch de **ativos**: só arquivos finais e o registro de como foram feitos. Nenhum código de produto.

## Objetivo
Gerar a identidade visual em movimento e imagem do painel, em 4K, no nível do site v2: cena de entrada, núcleo do agente, texturas, ícones de agentes e estados, ilustrações de estado vazio e imagens de compartilhamento. Convertidos para web (SVG, AVIF/WebP, WebM/MP4) e leves.

## Ler (exatamente)
- `painel/contratos/09_identidade_visual_e_front.md` (§1 e §5)
- `C:\dev\aprendizado_frontend\instrucoes\rituais-eficiencia-e-branches.md` (§2 e §4) e, se existirem, `toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md` e `topicos/25-diagramas-svg-e-mockups.md`, `topicos/18-imagens-fontes-cls.md`
- Somente leitura: `C:\dev\sintetica_site\public\v2\` (listar para ver o estilo dos hero/núcleo/ícones já existentes), `C:\dev\sintetica_assets_src\imagem_para_web.py` e `render_core.py` (como o site converteu e renderizou)
- Marca oficial (não gerar logo): `C:\dev\sintetica_site\SINTETICA-BRANCO.ai`, `SINTETICA-PRETO.ai`

## Touch
`apps/painel/public/painel/**` · `assets-src/painel/**` (um `.json` por peça) · `docs/integracoes/assets-painel.md`.
## Do not touch
Qualquer código, `packages/ui`, `app/`, o site.

## Invariantes
- Paleta e atmosfera do contrato 09: preto profundo, roxo `#a855f7` com variações, vidro/grão sutil; sem estética genérica de "IA com cérebro azul".
- **Nenhum texto legível dentro de imagem ou vídeo** (o texto vai em HTML/SVG por cima). **Nenhum logo gerado**; nada de logo de terceiros reproduzido: os glifos dos agentes são símbolos genéricos nossos.
- Cada arquivo final ≤ 5 MB; originais 4K no Drive (pasta do painel) ou, até o Drive existir, em `C:\dev\_painel_assets_originais\` (fora do Git). Nada de pessoa real nem depoimento.
- Cada peça tem seu `.json` (modelo, data, proporção, tamanho, prompt, referências, derivados).
- Conversões pesadas em lote: na VM do Colab (sessão nomeada `assets-painel`); o computador local só confere e organiza.

## Peças
1. **Cena de entrada (login)**: malha de nós em síntese sobre preto, loop de 8–12 s, 16:9 (WebM e MP4 1080p ≤ 5 MB + poster AVIF/WebP; variante vertical 9:16 para celular).
2. **Núcleo do agente**: esfera/órbita luminosa com fundo transparente (WebM com alfa + fallback PNG/AVIF), 3 estados: parado, pensando, despachando.
3. **Texturas**: grão, ruído, gradientes de brilho, linhas de grade (WebP/AVIF), em 2 intensidades.
4. **Ícones SVG** (via bitmap preto e branco → vetorização → limpeza): 8 agentes (Grok Bot, Claude Code, Antigravity, GPT, Cursor, Colab, Sim Studio, agente do painel), 6 estados (online, ocupado, ocioso, limite atingido, erro, offline) e 6 ramos de roteamento. Traço único, 24/32/48 px.
5. **Estados vazios** (6 ilustrações SVG): sem tarefas, sem agentes online, sem eventos, sem conexões, erro, offline.
6. **Compartilhamento e abas**: `og-image` 1200×630 e conjunto de favicons a partir do **emblema oficial** (não gerado).
7. **Manifesto**: `apps/painel/public/painel/MANIFEST.md` com cada arquivo, tamanho, uso e `alt` sugerido.

## Tópicos
- **T1** Briefs por peça e referências (o que se parece com o site, o que muda no produto) no MD de execução; confirmar com o Gabriel o conjunto das peças 1 e 2 em baixa resolução antes de gastar 4K.
- **T2** Geração em 4K no Antigravity; escolha com critério (contraste, legibilidade em tamanho pequeno, consistência da série).
- **T3** Vetorização e limpeza dos ícones; conversão para os formatos web; medição de peso.
- **T4** Manifesto, `.json` por peça e conferência (tamanhos, formatos, sem texto, sem logo).

## Aceite
| id | verificação |
|---|---|
| A6-1 | Todos os arquivos finais ≤ 5 MB (comando que lista os maiores) |
| A6-2 | Cada peça tem `.json` e consta em `MANIFEST.md` (conferência por script) |
| A6-3 | Ícones SVG: sem `<image>` embutida, sem texto, otimizados (≤ 6 KB cada) |
| A6-4 | Vídeos em loop sem salto visível e poster presente; peso total da cena de entrada ≤ 2,5 MB no formato servido por padrão |
| A6-5 | Revisão visual no navegador sobre `#000` e `#111114`; contraste e legibilidade a 24 px (capturas no MD) |
| A6-6 | Originais 4K guardados fora do Git; caminho/ID registrado no MD |

## Orçamento
Cota do Antigravity da conta Google; avisar o Gabriel do consumo. Computação em lote no Colab.
