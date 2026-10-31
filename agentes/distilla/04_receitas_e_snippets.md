# 04 — Receitas e snippets (reescritos por mim a partir do que o Web Star faz)

Os trechos abaixo são implementações **originais**, inspiradas nas técnicas observadas; não são cópia do
código de terceiros. Adaptados à stack do Sintetica (Next + CSS global, sem libs de UI).

## 1. Scroll suave com Lenis (respeitando reduced-motion)
```tsx
'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo-out
      touchMultiplier: 2,
      prevent: (el) => !!el.closest('[data-lenis-prevent], [role="dialog"]'),
    });
    let id = requestAnimationFrame(function raf(t) {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    });
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return null;
}
```
No CSS, trocar `html{scroll-behavior:smooth}` por `auto` quando Lenis estiver ativo (Lenis recomenda).

## 2. Campo de pontos reativo (canvas)
Ideia: cada ponto tem posição âncora e posição atual; perto do mouse é empurrado, depois volta.
```ts
type Dot = { ax: number; ay: number; x: number; y: number };
// por frame:
for (const d of dots) {
  const dx = mouse.x - d.ax, dy = mouse.y - d.ay, dist2 = dx*dx + dy*dy;
  if (dist2 < R*R && speed > 0.01) {
    const k = 1 - Math.sqrt(dist2) / R;             // 0..1
    const push = k * k * STRENGTH * speed;           // curva quadrática
    const a = Math.atan2(dy, dx);
    d.x += (d.ax - Math.cos(a) * push - d.x) * 0.15; // afasta
    d.y += (d.ay - Math.sin(a) * push - d.y) * 0.15;
  } else {
    d.x += (d.ax - d.x) * 0.1;                       // volta (easing)
    d.y += (d.ay - d.y) * 0.1;
  }
  ctx.moveTo(d.x + r, d.y); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
}
ctx.fill(); // UM fill para todos os pontos
```
Boas práticas: multiplicar o canvas por `devicePixelRatio`; **um único** `beginPath/fill` por frame;
`IntersectionObserver` + `visibilitychange` para pausar o `requestAnimationFrame`; `resize` com
debounce; não ligar o `mousemove` em `(pointer: coarse)`; `aria-hidden` no canvas.

## 3. Blur-reveal (CSS puro)
```css
@keyframes blur-reveal {
  from { opacity: 0; filter: blur(20px); transform: translateY(20px); }
  to   { opacity: 1; filter: blur(0);    transform: translateY(0); }
}
.blur-reveal { animation: blur-reveal 1s var(--easing-fluid) both; }
@media (prefers-reduced-motion: reduce) { .blur-reveal { animation: none; } }
```
Dica: depois do fim, `filter:none` evita camada de composição presa (`animationend` → remover classe).

## 4. Coreografia escalonada com variável CSS
```css
.stagger > * { transition: transform 1.15s var(--easing-fluid), opacity .9s var(--easing-fluid);
               transition-delay: calc(var(--i, 0) * 90ms + 140ms); }
```
```tsx
<ul className="stagger">{items.map((it, i) => <li style={{ ['--i' as string]: i }}>…</li>)}</ul>
```

## 5. Seção "pinned" (sticky) com progresso de scroll
> **Aviso (não testado):** `view()` num filho de `sticky` provavelmente não progride durante a fixação, porque o
> filho fica parado na tela. O correto é medir o **pai alto** (timeline nomeada no pai, ver
> `topicos/09-secoes-sticky-pinned-scroll-driven.md`). O snippet abaixo é ilustrativo e foi superado pelo guia 09.

Versão sem JS (Chrome/Edge/Safari recentes; checar `@supports (animation-timeline: view())`):
```css
.pin { height: 250vh; position: relative; }
.pin__stage { position: sticky; top: 0; height: 100vh; overflow: hidden; display: grid; place-items: center; }
@supports (animation-timeline: scroll()) {
  .pin__ring { animation: grow linear both; animation-timeline: view(); animation-range: entry 0% cover 60%; }
  @keyframes grow { from { transform: scale(.6); opacity: 0 } to { transform: scale(1); opacity: 1 } }
}
```
Versão com Framer Motion: `const {scrollYProgress} = useScroll({target: ref, offset:['start start','end start']})`
e `useTransform(scrollYProgress, [0,1], [0,-60])`.

## 6. `content-visibility` para seções abaixo da dobra
```css
.cv-auto { content-visibility: auto; contain-intrinsic-size: auto 600px; }
```
Sempre junto de `contain-intrinsic-size` para a barra de rolagem não "pular".

## 7. Tema sem flash
Script inline no `<body>` (antes do React): lê `localStorage`, adiciona `dark|light` ao `<html>` e
define `color-scheme`. No Next: `<script dangerouslySetInnerHTML>` no `layout.tsx` + `suppressHydrationWarning` no `<html>`.

## 8. Menu mobile com ícone de duas barras
Duas `<b>` de 1px posicionadas em `top:.15rem`/`.55rem`; com `aria-expanded="true"` ambas vão a
`top:.35rem` e giram ±45° (`transition .22s`). Alvo de toque `min-height:2.75rem`.

## 9. Anel/órbita de entrada
Elemento `position:absolute; inset:0; transform:rotate(80deg)` → com `.is-ready` `rotate(0)`
(`transition: transform 2s var(--easing-fluid) 1.3s`). Nós posicionados em `%` com `translate:-50% -50%`,
para escalar com o container (`aspect-ratio:1`).

## 10. Consent antes de terceiros
Definir `gtag('consent','default',{analytics_storage:'denied', ad_storage:'denied', ...})` e injetar
GTM/gtag somente quando o usuário aceitar (guardar escolha versionada em `localStorage`).

## 11. Nível de detalhe que se abre dentro de um corpo (superfície do planeta)
Receita da galáxia (`features/agentes/frota/SuperficieDoPlaneta.tsx`): o corpo continua uma imagem; quando o diâmetro dele na tela
(`tamanho × pxPorUnidade`) passa de 380 px, uma segunda camada entra com opacidade `(d − 380) / (640 − 380)`, presa a 0 e 1.
A camada é uma textura plana recortada por `<clipPath><circle/></clipPath>`, com um `radialGradient` de luz (canto claro, borda
escura) e outro de "ar" na borda. A textura só entra no DOM quando a opacidade passa de 0, então só é baixada quando aparece.
Escolha da textura por `hash` da chave (estável, nada sorteado) ou por arquivo próprio do projeto. Textura para máscara redonda:
pedir ao gerador "flat top-down terrain map texture, NOT a globe" e proibir "globe, sphere"; senão sai um globo recortado.

## 12. Movimento que conta um dado real (naves das estações de serviço)
Receita da galáxia (`features/agentes/frota/useConexoesDosServicos.ts` e `SedeDaSintetica` em `GalaxiaDaFrota.tsx`): o hook
lê o estado de cada serviço (`GET connections`) a cada 60 s e a animação traduz o dado, sem sorteio: existe e não caiu = a nave
voa; ciclo = `min(30, 7 + latência_ms / 60)` s (resposta lenta = nave lenta); degradado ou caído = a doca acende vermelha;
sem verificação = porta fechada, nada se move. O `<title>` do corpo diz o porquê em texto ("Conexão ok · 39 ms"), então nada
de rótulo fixo no desenho. Corpos que têm doca ficam **parados** no anel (posição por índice, começando no alto, sentido horário):
órbita girando arrastaria doca e nave. Várias naves para o mesmo destino chegam num porto só, posto na média das direções de
origem, em vez de um porto por rota empilhado. `prefers-reduced-motion` para as naves (`parada`).

<!-- indice:inicio (gerado por ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## 12. Transição entre ambientes da mesma rota (dobra + View Transition)
Quando uma página hospeda vários mundos (o `/universo`: galáxia e mapa do Spider), a troca não navega, mas usa a mesma viagem das páginas. `viajar({de, para, foco, corpo, trocar})` de `lib/viagem`: o shell toca a dobra e os sons, leva o `corpo` (o portal, em px da janela) ao centro e, no cruzeiro, chama `trocar()`. `trocar` espera o destino ficar pronto (câmera já enquadrada no mesmo dado) e **devolve** uma função síncrona de corte; o shell corta dentro de `document.startViewTransition(cortar)`. O corte usa `flushSync`, porque a View Transition congela a tela enquanto a função roda e por isso nunca pode esperar uma animação. Depois, `declararDestino` diz onde o corpo pousa. O HUD sabe o ambiente de dentro por `hospedarAmbientes({atual, hospeda, ir})`. Código: `apps/painel/components/viagem/ViagemDoShell.tsx` (`passar`) e `apps/painel/features/universo/Universo.tsx` (`iniciarViagem`, `cortarPara`). Memória `docs/memorias/2026-10-31--claude-code--universo-motor.md`.

## 13. Zoom em níveis dentro de um corpo: anéis que cabem no quadro (carta comercial, memória `2026-10-31--claude-code--comercial-galaxia-viva.md`)
- Antes de fixar limiares de zoom, fazer a conta em pixels: raio do anel × largura do corpo × zoom relativo × escala padrão tem de ficar abaixo de meia altura do palco no nível em que o anel aparece. Na carta: partes a 0,62 da nave (L2, 4,4×), equipe a 0,42 (L3, 6,2×), zoom máximo 12×. Com a equipe a 1,0 e L3 em 9×, ela ficava fora da tela.
- O que dá lugar ao nível seguinte some de vez (`opacity: max(0, 1 - 1.6 * var(--n2))`), sem resto translúcido por cima do interior.
- Peça de interface ampliada em zoom alto (porta de doca, moldura) vira bloco chapado: preencher translúcido, contorno de luz e `stroke-width: calc(1px * var(--inv))` para manter o traço fino.
- Palco com corpos focáveis (`tabIndex`): `overflow: clip`, não só `hidden`; o foco num corpo grande rola o palco por dentro.
- Dica de uso no palco: animação que some depois de alguns segundos (`animation: some 0.9s 7s forwards` com `visibility: hidden`), para não deixar texto fixo.

## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([design/](design/README.md)):

- [Animação e transição](design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
