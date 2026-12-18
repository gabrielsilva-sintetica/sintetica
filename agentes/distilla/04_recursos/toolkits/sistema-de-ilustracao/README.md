# Sistema de ilustração e ícones — da referência observada ao conjunto gerado (Nano Banana + SVG por código)

> Sobe para: [04_recursos/toolkits/](../README.md).

```
criado em:   2026-10-24, rodada 8 (doc 32), a pedido do humano: "para tudo que estudar, veja como você pode usar o
             Google Banana [...] para gerar vetores, imagens, componentes"
complementa: 04_recursos/toolkits/nano-banana-antigravity/ (prompts por tipo de peça) e 04_recursos/toolkits/geracao-de-imagens/ (API, vetorizar,
             imagem para a web, agente gerenciado). Este kit cuida do que eles não cobrem: CONJUNTO consistente
             (mascote, série de ilustrações, família de ícones) e a conferência do SVG antes de entrar no projeto.
herda de:    Prompt-Lens (C:\dev\VELUNA-wt-main\agents\prompt-lens\TREINO_PL4.0\PL_4.0_Applications\00_bases):
             Ficha_de_elenco.md (gabarito de 5 painéis; "o formato que funciona é o que existe em quantidade no mundo";
             invariante ENUMERADO) e Guia_de_identidade_com_cor_de_assinatura.md (uma cor de assinatura que atravessa
             as peças). Reescrito para assets de interface; não depende do Prompt-Lens.
estado:      auditar_svg.py [MEDIDO, local e na VM do Colab]: 1 SVG limpo passa e 1 com 5 defeitos sai com código 1;
             3 ícones Lucide (API do Iconify) passam como conjunto; Lucide + Tabler + Material Symbols é barrado por
             "estilos misturados" (traço × preenchido) — regra que nasceu desse teste. Prompts [NÃO TESTADOS: sem chave
             da API do Gemini nesta máquina; rodam no Antigravity com a conta do humano]
```

## 1. Quando usar

| Situação | Caminho |
|---|---|
| A marca terá **mascote** ou personagem recorrente (como o Duo do Duolingo ou o Freddie do Mailchimp, doc 32 §3) | `prompts/folha-de-mascote.md` → depois `prompts/serie-de-spots.md` com a folha como referência |
| O produto precisa de **5 a 20 ilustrações** no mesmo estilo (estado vazio, erro, onboarding, sucesso) | `prompts/serie-de-spots.md` |
| O produto precisa de **ícones próprios** que a biblioteca não tem | `prompts/familia-de-icones-svg.md` (o agente **escreve SVG**; o Nano Banana não gera vetor) |
| A marca usa **3D de argila/clay** (Wise, Headspace, apps de IA, doc 32 §3–§4) | `prompts/objeto-3d-de-marca.md` |
| Qualquer SVG vai entrar no projeto (gerado, vetorizado ou baixado) | `python -I auditar_svg.py <pasta> [--icone]` |

**Não use** para logotipo (arquivo oficial), ícone de interface comum (Lucide/Material Symbols resolvem, doc 32 §1),
pessoa real, marca de terceiro, ou para "copiar o estilo" de uma marca estudada: a referência entra como **análise**
(paleta, traço, forma, luz), nunca como imagem de estilo enviada ao gerador (direito de autor e marca).

## 2. O fluxo, com a computação no lugar certo

| Etapa | Onde | Como |
|---|---|---|
| 1. Observar a referência (formatos, SVG inline, `alt`, LCP, captura 1440/375) | **VM do Colab** | `04_recursos/toolkits/pesquisa-na-vm/vm.sh paginas` → `auditoria/<slug>-*.json` |
| 2. Escrever a **folha de estilo** (paleta como amostras, traço, forma, sombra, proporção, "nunca") | local (texto) | §3 abaixo |
| 3. Gerar a folha de mascote ou a 1.ª peça da série | **Antigravity** (Nano Banana Pro, 2K) ou API | `prompts/*.md` |
| 4. Gerar o resto da série com a 1.ª peça aprovada como **referência de estilo** (até 3 no Pro) | Antigravity | mesmo prompt, só o `[SLOT: cena]` muda |
| 5. Vetorizar o que for plano | **VM** ou local num venv | `04_recursos/toolkits/geracao-de-imagens/vetorizar.py` |
| 6. Conferir o SVG (CSP, a11y, conjunto) | local (só lê arquivo) | `auditar_svg.py` |
| 7. Exportar raster para a web (AVIF/WebP + `<picture>`) | local ou VM | `04_recursos/toolkits/geracao-de-imagens/imagem_para_web.sh` |

## 3. A folha de estilo (escreva antes de gerar a 1.ª peça)

```
PALETA (amostras, não nomes): fundo #...  ·  traço #...  ·  cor de assinatura #...  ·  apoio #... #...   (2–6 cores)
TRAÇO:    espessura relativa (ex.: 2/24 do lado), ponta arredondada|reta, contorno sim|não
FORMA:    geométrica|orgânica; cantos (raio); proporção de cabeça/corpo do personagem
SOMBRA:   nenhuma | chapada 1 tom | gradiente suave; direção da luz (ex.: de cima à esquerda)
TEXTURA:  nenhuma | grão leve | papel
NUNCA:    texto dentro da imagem, gradiente arco-íris, 3D realista, contorno preto pesado, sombra projetada longa, ...
ASSINATURA: a cor de assinatura aparece em TODA peça, sempre no mesmo papel (ex.: o objeto que a pessoa segura)
```

A "cor de assinatura" vem do Prompt-Lens: **uma** cor que atravessa as peças sempre no mesmo papel faz a série ser
reconhecida mesmo quando o assunto muda. O invariante vai **enumerado** no prompt (lista de itens), nunca como
"mantenha a consistência" (`Ficha_de_elenco.md` B7.3).

## 4. Regras de entrega na web (valem para uma área logada e para o kit de front-end)

- Ilustração que **informa** (estado vazio que explica o motivo) leva `alt` com a mensagem; a que **decora** leva
  `alt=""` ou `aria-hidden="true"`. O texto que importa fica **no HTML**, ao lado, nunca só na imagem.
- SVG inline sem `style=`, sem `<script>`, sem `on*` e sem `href` externo (CSP estrita); cores por `fill`/`stroke`
  ou `currentColor`; `id` único se houver vários na página. O `auditar_svg.py` barra tudo isso.
- Ícone: `viewBox` igual no conjunto, uma espessura de traço, `currentColor`, < 15 nós; botão só com ícone leva
  `aria-label` no botão (não no SVG).
- Raster: AVIF + WebP com `width`/`height`, `loading="lazy"` fora da primeira dobra e `fetchpriority="high"` só no LCP.
- Movimento (Lottie, 3D): só com `prefers-reduced-motion` respeitado e com imagem estática equivalente.

## 5. Arquivos

| Arquivo | Faz |
|---|---|
| `auditar_svg.py` | confere um SVG ou uma pasta: bloqueios de CSP e segurança, acessibilidade, regras de conjunto (`--icone`), `--json` |
| `prompts/folha-de-mascote.md` | gabarito de 5 painéis (adaptado da ficha de elenco do Prompt-Lens) para personagem de marca |
| `prompts/serie-de-spots.md` | série de ilustrações pequenas (vazio, erro, sucesso) com invariante enumerado |
| `prompts/familia-de-icones-svg.md` | pedido para o **agente escrever** SVG de ícones (não é Nano Banana) |
| `prompts/objeto-3d-de-marca.md` | objeto 3D "clay" para hero e destaque, com fundo sólido para recorte |
