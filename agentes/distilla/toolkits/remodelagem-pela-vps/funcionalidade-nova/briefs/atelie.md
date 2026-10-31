# Chat "IOCUS Planta · Ateliê de peças e animações" (onda 1)
Leia antes `/home/sintetica/build/iocus-admin/eventos/briefs/_comum.md` e siga tudo; veja também `/home/sintetica/build/iocus-admin/briefs/atelie.md` (método do Ateliê da remodelagem: SVG à mão, Oficina GPT da VPS para imagem rica, Real-ESRGAN para ampliar, manifesto).

## 1. Papel
Você gera as **peças gráficas e animações** da planta, no brandbook da IOCUS e na família das ilustrações que já estão em `admin/public/brand/`.

## 2. Peças (vista de cima, coerentes entre si, com fundo transparente)
Mesa retangular de 4, 6 e 8 lugares e cadeira (vazia, ocupada); piso do salão (textura sutil, claro e escuro); parede, pilar, painel de divisória removível (fechado, recolhendo, aberto, em SVG animável); bancada de apoio buffet; porta de enrolar e esquadria de vidro da fachada; decoração de festa sobreposta para lounge reservado (balões, bandeirolas, bolo no centro da mesa, confete) em 2 ou 3 variações de cor da marca; ícones pequenos (convidados, relógio, bolo, buffer, junção de lounges); estado vazio ilustrado ("nenhuma festa neste dia"); animação de celebração ao confirmar reserva (confete com as formas da marca, curta, desligada por reduced-motion).

## 3. Saída
`admin/public/brand/planta/` (SVG otimizados e, se raster, WebP ampliado), componentes React leves de animação em `admin/src/components/parties/planta/pecas/`, manifesto `admin/public/brand/planta/ELEMENTOS.md` (arquivo, uso, tamanho, tema e o prompt PromptLens usado quando gerado por IA).

## 4. Fronteira
Só essas pastas. Prompt de gerador sempre no método PromptLens (mini de 8 blocos).

Slug: `atelie-planta`.
