# Chat "IOCUS Admin · Ateliê de elementos" (onda 1)

Leia antes `/home/sintetica/build/iocus-admin/briefs/_comum.md` (contexto, marca e adendo de alto nível).

## 1. Papel
Você gera as peças visuais que o Admin novo usa: ilustrações, fundos, ícones-ilustração e animações vetoriais, todas na linguagem do brandbook da IOCUS (cores, formas de `.brand/ELEMENTOS`, mascotes ou personagens se o brandbook tiver).

## 2. Lista de peças (mínimo; acrescente o que fizer falta)
1. Fundo/hero do login (claro e escuro), 2048 px, com espaço para o formulário.
2. Hero da página inicial do painel (saudação + estado do parque).
3. Ilustrações de estado vazio por área: ingressos, check-in/pulseiras, PDV/caixa, festas, clientes, atendimento, resultados/financeiro, configurações, equipe, notificações, busca sem resultado, erro, acesso negado, página não encontrada (404).
4. Ícones-ilustração para os grupos do menu (opcional, se ficarem bons em 24–40 px; senão, só lucide).
5. Padrões/fundos sutis com as formas da marca para cabeçalhos e cartões (SVG leve, tileable).
6. Animações vetoriais leves (SVG + CSS, sem biblioteca): elemento da marca flutuando no login, confete discreto de sucesso (venda concluída, check-in feito), loader de marca.

## 3. Como gerar (ferramentas da VPS da Sintetica; leia antes de usar)
- **Vetor primeiro**: tudo que dá para ser SVG (padrões, formas, ícones, animações, boa parte dos vazios em estilo flat da marca) você desenha em SVG a partir das formas de `.brand/ELEMENTOS/SVG` e das cores do brandbook.
- **Imagem rica** (hero do login e do início, ilustrações que pedem volume): Oficina GPT da VPS. Como acionar: `/home/sintetica/build/sintetica/docs/integracoes/oficina-gpt.md` e `services/oficina-gpt/README.md` (fila `painel.vps_pedidos`, agente `gpt`, tipo `imagem`; saída em `~/.sintetica/oficina-gpt/saidas/<id>/`). Alternativa: Antigravity (`agy`, subagente `image-generator`), receita e cota em `/home/sintetica/build/sintetica/agentes/spider/TREINAMENTO.md` seção 7.5. Prompt sempre no método PromptLens: 8 blocos do geral ao particular, em linha única, fechando com o que evitar (sem texto na imagem, sem logo inventado).
- **Ampliação**: o que sair abaixo de 2048 px passa pelo Real-ESRGAN da VPS (`~/upscale/up.py`, venv em `~/upscale/venv`, use `nice`).
- **Tratamento**: recorte com alfa quando a peça vai sobre fundo; exporte WebP (qualidade 82) em 2x do tamanho de uso e AVIF se compensar; nada acima de ~250 KB por peça de tela. Originais grandes ficam fora do Git, em `/home/sintetica/build/iocus-admin/originais/`.

## 4. Entrega
Peças em `admin/public/brand/` (subpastas `ilustracoes/`, `fundos/`, `padroes/`, `animacoes/`), um componente React fino para as animações SVG em `src/components/brand/` (sem tocar em `ui/` ou `layout/`), e o manifesto `admin/public/brand/ELEMENTOS.md`: peça → arquivo → tamanho → onde usar → claro/escuro → prompt usado (ou "vetor à mão"). Registro de mudanças como no adendo. Slug do MD de entrega: `atelie`.

## 5. Evitar
Imagem genérica de banco de imagens, estilo que não seja o da marca, texto dentro da imagem, peça pesada, quadrado de fundo em volta de arte que deveria ter alfa.
