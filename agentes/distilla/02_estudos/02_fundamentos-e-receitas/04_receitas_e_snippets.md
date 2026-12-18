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
> `03_conhecimento/topicos/09-secoes-sticky-pinned-scroll-driven.md`). O snippet abaixo é ilustrativo e foi superado pelo guia 09.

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
Receita da galáxia (`features/agentes/frota/SuperficieDoPlaneta.tsx`), três degraus pelo diâmetro do corpo na tela
(`tamanho × pxPorUnidade`):
1. de 380 a 640 px a peça do corpo se apaga e entra a superfície: textura plana recortada por `<clipPath><circle/>`, com um
   `radialGradient` de luz e outro de "ar" na borda; a textura só entra no DOM quando aparece;
2. de 1000 px troca para a versão de 2048 px (`hd/`);
3. no zoom máximo entram camadas em ladrilho (detail map): o close-up do projeto, sem emenda, só no corpo sob o centro da tela.
Armadilhas medidas: `<pattern>` borra sob escala grande (use `<image>` soltos, só os que tocam o círculo, com 1% de sobra);
`will-change: transform` fixo borra o zoom fundo (ligue só enquanto a câmera mexe); filtro herdado (`drop-shadow`) em cada
ladrilho cria emendas e pesa; vídeo em `foreignObject` é pintado por cima: troque por imagem parada e apague.
Textura para máscara redonda: "flat top-down terrain map texture, NOT a globe" e proibir "globe, sphere". Ladrilho sem emenda:
a imagem sobre ela mesma deslocada meio lado, com o peso da original indo a zero nas bordas (`scripts/pecas/superficies.py`).

## 12. Transição entre ambientes da mesma rota (dobra + View Transition)
Quando uma página hospeda vários mundos (o `/universo`: galáxia e mapa do Spider), a troca não navega, mas usa a mesma viagem das páginas. `viajar({de, para, foco, corpo, trocar})` de `lib/viagem`: o shell toca a dobra e os sons, leva o `corpo` (o portal, em px da janela) ao centro e, no cruzeiro, chama `trocar()`. `trocar` espera o destino ficar pronto (câmera já enquadrada no mesmo dado) e **devolve** uma função síncrona de corte; o shell corta dentro de `document.startViewTransition(cortar)`. O corte usa `flushSync`, porque a View Transition congela a tela enquanto a função roda e por isso nunca pode esperar uma animação. Depois, `declararDestino` diz onde o corpo pousa. O HUD sabe o ambiente de dentro por `hospedarAmbientes({atual, hospeda, ir})`. Código: `apps/painel/components/viagem/ViagemDoShell.tsx` (`passar`) e `apps/painel/features/universo/Universo.tsx` (`iniciarViagem`, `cortarPara`). Memória `docs/memorias/2026-10-31--claude-code--universo-motor.md`.

## 13. Zoom em níveis dentro de um corpo: anéis que cabem no quadro (carta comercial, memória `2026-10-31--claude-code--comercial-galaxia-viva.md`)
- Antes de fixar limiares de zoom, fazer a conta em pixels: raio do anel × largura do corpo × zoom relativo × escala padrão tem de ficar abaixo de meia altura do palco no nível em que o anel aparece. Na carta: partes a 0,62 da nave (L2, 4,4×), equipe a 0,42 (L3, 6,2×), zoom máximo 12×. Com a equipe a 1,0 e L3 em 9×, ela ficava fora da tela.
- O que dá lugar ao nível seguinte some de vez (`opacity: max(0, 1 - 1.6 * var(--n2))`), sem resto translúcido por cima do interior.
- Peça de interface ampliada em zoom alto (porta de doca, moldura) vira bloco chapado: preencher translúcido, contorno de luz e `stroke-width: calc(1px * var(--inv))` para manter o traço fino.
- Palco com corpos focáveis (`tabIndex`): `overflow: clip`, não só `hidden`; o foco num corpo grande rola o palco por dentro.
- Dica de uso no palco: animação que some depois de alguns segundos (`animation: some 0.9s 7s forwards` com `visibility: hidden`), para não deixar texto fixo.

## 14. Receitas das frentes de front-end de 29 a 31/10 (pedido do Gabriel, 31/10: "tudo que funcionar, salve no Spider e/ou na Distilla")

Cada linha cita a memória em `docs/memorias/`. O que é método de fila, banco, deploy e ferramenta do Spider está em `agentes/spider/TREINAMENTO.md` §7.6 em diante.

| Tema | Passo · Como | Falha conhecida | Memória |
|---|---|---|---|
| Ícone pequeno de peça | desenhar o SVG à mão com as coordenadas de `docs/marca/vega-monograma.svg` e `vega-mascara.svg` (`IconeDaPeca.tsx`), não reduzir o raster | abaixo de 28 px o raster vira borrão | `2026-10-29--antigravity--galaxia-rodada-2.md` |
| Céu em camadas com paralaxe | 3 WebP 2048² emendáveis (ruído com coordenadas `(x+dx) % 2048`, períodos inteiros), `translate3d` por camada (fatores 0,15 · 0,35 · 0,70), pôster estático em `prefers-reduced-motion` | ruído sem período inteiro deixa emenda visível no `background-repeat` | `2026-10-29--antigravity--galaxia-rodada-2.md` |
| Loop de vídeo sobre fundo escuro | fundo preto `#000` + `mix-blend-mode: screen` em vez de canal alfa; ffmpeg MP4 `-c:v libx264 -pix_fmt yuv420p -b:v 300k -crf 32 -an -movflags +faststart`, WebM `-c:v libvpx-vp9 -b:v 300k -crf 42 -an`; pausa com `IntersectionObserver`; pôster `webp` | VP9 com alfa não toca no Safari e, dentro de SVG no celular, trava a tela: no toque, peça parada | `2026-10-29--antigravity--galaxia.md`, `2026-10-30--claude-code--galaxia-pagina-inicial.md` |
| Seletor de teste em SVG | `aria-label`/`role` (`[aria-label^="Planeta "]`), nunca `class*=` de CSS Module | classe minificada no build de produção | `2026-10-29--antigravity--galaxia.md` |
| Variável pública em captura de produção | `NEXT_PUBLIC_*` entra no bundle no `next build`: definir antes do build, não no `next start` | mock não liga | `2026-10-29--antigravity--galaxia.md` |
| Peça do GPT com a marca e loop do Grok | original do GPT pelo `naturalWidth` (a prévia dá 640 px); vídeo do Grok por `fetch` na página; casco sólido (alfa = maior entre corpo e brilho); loop 720p (máximo com primeiro e último quadro); publicar a fonte antes porque o Grok só carrega imagem do domínio do painel | alfa só pelo brilho deixa o metal escuro translúcido | `2026-10-29--claude-code--galaxia-pecas-e-loops.md` |
| Juntar trabalho do Antigravity | procurar dado inventado (frota de reserva com projetos fictícios) e fundo opaco sobre o céu do GPT | ele preenche com exemplo | `2026-10-29--claude-code--galaxia-pecas-e-loops.md` |
| Galáxia: tudo posicionado por dado real | cada corpo carrega `porque` (cartão, painel, `<title>`); critérios em `apps/painel/features/agentes/frota/POSICOES.md`; teste `galaxia-posicoes.test.ts`; ordenar por tarefas em aberto, não por `created_at`; giro das luas pelo tipo, não pelo estado | ordenar por data não separa clientes importados no mesmo dia; estado no giro faz a lua pular | `2026-10-30--claude-code--galaxia-posicoes.md` |
| Doca de naves com sinal de estado e pulso de verificação | `DocaDeNaves.tsx` + `galaxia.module.css`: 3 estados por cor da paleta de `packages/ui` e por forma geométrica sem texto fixo (`ok` `#34d399` barra contínua + farol duplo, `degraded` `#ffcf70` barra tracejada + losango, `down` `#f87171` porta trancada + trava em `X`); raio mínimo em px de tela (`1 / nivel.pxPorUnidade`) garante leitura em 375 px mesmo no modo `longe`; pulso curto (`850 ms`) quando `verificadoEm` muda, desligado em `prefers-reduced-motion` | no modo `longe` (375 px visão geral), `w * 0.18` com `opacity: 0.25` fica sub-pixel (< 1 px) e invisível sem piso por `pxPorUnidade` | `2026-10-31--antigravity--galaxia-doca-estado.md` |
| Galáxia: tráfego e interação | nave só onde há tráfego, no sentido dos dados; arraste em unidades do desenho; roda com ouvinte não passivo; limiar de arraste 5 px engole o toque (o dedo treme 5 a 10 px) | rota apagada é mais honesta que nave decorativa | `2026-10-30--claude-code--galaxia-pagina-inicial.md` |
| Ver a galáxia com dado real sem login | `GET /v1/painel/{fleet,clients}` aceita `Authorization: Bearer $PAINEL_INTERNAL_KEY` (leitura); espelho local em Node serve ao `next dev` via `PAINEL_API_URL`; se o Fly der 502, JSON capturado | worktree sem `node_modules` quebra 2 testes do `SubagenteCard` (ambiente) | `2026-10-30--claude-code--galaxia-posicoes.md` |
| Conferir tela no ar | service worker segura o build velho: `registration.update()` e recarregar; primeira captura após recarregar pode vir vazia (animação de entrada); aba em segundo plano pausa `requestAnimationFrame` (contadores ficam em "0", não é defeito) | — | `2026-10-30--claude-code--galaxia-pagina-inicial.md` |
| Logo de várias cores no planeta | `marca_do_projeto.py` vira disco: separar partes em níveis com fenda; conferir PNG branco compondo sobre fundo escuro | visualizador mostra branco sobre branco | `2026-10-30--claude-code--galaxia-pagina-inicial.md`, `2026-10-30--vega-retro--logos-veluna-fensor-via-permuta.md` |
| Logo oficial de cliente | símbolo, não o nome escrito; Wix: tirar `/v1/fill/...` da URL do `static.wixstatic.com`; SVG: `cairosvg` a 1024 px em venv (`python3 -m venv … && pip install cairosvg pillow`); modo `alfa` para silhueta | `pip` no sistema é bloqueado (PEP 668); site responde 406 ao `curl` sem User-Agent de navegador; homônimo na web não é o cliente | `2026-10-30--vega-retro--logos-veluna-fensor-via-permuta.md` |
| Galáxia: câmera e zoom até 400x | câmera em ref com `transform` direto no `<g>`; variável `--inv` (1 / px por unidade) mantém fonte e contorno; `camera.ts` do mapa do Spider reaproveitado; espaço do mundo em `ESPACO` | ver §11 (pattern borra, will-change fixo borra, filtro herdado cria emenda) | `2026-10-31--claude-code--galaxia-polimento.md`, `2026-10-31--claude-code--galaxia-zoom-maximo.md` |
| Rocha escura com alfa | alfa por silhueta (inundação a partir do canto no fundo preto), não por luminância | luminância deixa o basalto translúcido | `2026-10-31--claude-code--galaxia-polimento.md` |
| "Quadrado preto" no `next dev` de worktree | `--spider-a12` indefinido: o `@painel/ui` resolve pelo checkout principal; na Vercel os tokens vêm do código publicado | não é defeito da peça | `2026-10-31--claude-code--galaxia-polimento.md` |
| Teste local sem login | API falsa + `next dev` com `PAINEL_API_URL` + cookie `sintetica_session` = base64url de `{userId,email,role,createdAt,expiresAt}` | — | `2026-10-31--claude-code--galaxia-polimento.md` |
| Superfícies por projeto | descritor `assets-src/galaxia/superficies.json` com o porquê; versão `hd/` 2048 px; ladrilho `perto/` só no planeta sob o centro; ChatGPT em até 5 abas paralelas quando a cota do Gemini Pro acaba | cota de imagem do Gemini Pro acabou depois de 4 peças | `2026-10-31--claude-code--galaxia-zoom-maximo.md` |
| Páginas de lista da frota (VMs, Workers) | classificar só por campos reais de `AgenteDaFrota` (`surface`, `kind`, `provider`, `external_ref`); filtros `.s-segmento` com `aria-pressed`, sem `<select>`; estado vazio com SVG + descritor Prompt-Lens em `assets-src/illustrations/` | `StatTile` usa `title`/`subtitle`; rótulo repetido pede `getAllByText`; página nova exige atualizar a lista de `sem-mock-fora-da-demonstracao.test.ts` | `2026-10-30--antigravity--vms-e-workers.md` |
| Estação do Spider e teia | peça do GPT + upscaling no Gemini Pro + loop do Grok; fios da teia vermelhos onde há agente preso; estado `consertando` nasce na queda da contagem de presos entre duas leituras (8 s); teia completa em janela larga (gaveta de 340 px não cabe os nomes) | rota de backend nova pede `bash infra/deploy.sh` antes de a tela mostrar o estado real | `2026-10-30--claude-code--spider-arte.md` |
| Grok Imagine vídeo 1:1 | definir a proporção na home `/imagine` (pílula "2:3" → `[role=menuitemradio]` "1:1"); `input[type=file]` nº 2 com `change` (primeiro quadro, arquivo novo); "Adicionar último quadro" com `HTMLInputElement.prototype.click` interceptado; enviar com `button[aria-label="submeter"]` | na página do post sai 784×1168 (2:3); último quadro antes do texto desliga o enviar | `2026-10-30--claude-code--spider-arte.md`, `2026-10-30--claude-code--comercial-carta-de-navegacao.md` |
| Gemini Pro: upscaling e download | Drive pelo "+" → "Add from Drive" (dois cliques; duplo clique anexa, Enter envia); entrega 2048²; "Download full size image" cai em `~/Downloads` como `.tmp` (JPEG completo): copiar e apagar o `.tmp` | `.tmp` esquecido trava o próximo download; envio precisa da aba em primeiro plano (`tabs_select`); só gera com "Create image" ligada | `2026-10-30--claude-code--spider-arte.md`, `2026-10-30--claude-code--cache-e-hierarquia-da-galaxia.md`, `2026-10-31--claude-code--galaxia-polimento.md` |
| Painel de navegador oculto | `tabs_select` antes; sem `await` de timer nem `img.decode()`; a espera vai em `computer wait` | script trava | `2026-10-30--claude-code--spider-arte.md` |
| Mapa ao vivo do Spider | aranha = agente com atividade no dossiê de logs ou tarefa em execução; caminho agente → centro do projeto → bolinha da tarefa; rádio por `lib/radio.ts`; dossiê em `GET spider/teia?logs=1` | a Vercel dá 404 em `spider/logs` e `spider/dossie` | `2026-10-30--claude-code--spider-mapa.md` |
| Carta de navegação comercial | tamanho da nave = valor de 12 meses; brilho = último contato; alerta = passo ou tarefa vencida ou cliente esperando há mais de 1 dia; zip do WhatsApp aberto no navegador com `DecompressionStream('deflate-raw')`; conversa por voz com `useDitado({ fimPorSilencioMs })` | BFF lê corpo como texto e a Vercel corta em 4,5 MB; upload no ChatGPT falhou por `ERR_HTTP2_PING_FAILED`: tirar o anexo e anexar de novo | `2026-10-30--claude-code--comercial-carta-de-navegacao.md` |
| Oito peças finais da teia | entrega em bucket privado com originais, `manifest.json` e folha de contato; sem ampliação generativa quando já saiu 2048²: reduzir por Lanczos (Pillow) o que veio maior | MP4 do Grok vem com áudio AAC baixo e capa MJPEG; Storage grava o MP4 como `application/octet-stream` | `2026-10-30--pecas-da-teia-do-spider--pecas-da-teia.md` |
| Anexos no chat | arquivo nunca passa pelo BFF: URL assinada e envio direto ao Storage; até 20 por mensagem e 50 MB; com código ligado, a web usa as variantes básicas | Vercel corta em ~4,5 MB | `2026-10-30--claude-code--chat-do-vega-anexos.md` |
| Voz no chat | `SpeechRecognition` do navegador + `speechSynthesis`; reserva por gravação com Gemini gratuito; fala dividida em frases de até 220 caracteres; pedido neutro + `[sem fala]` no áudio sem voz | Chrome corta fala longa; Android com `continuous` repete frases; contexto no pedido faz o modelo leve inventar fala | `2026-10-29--claude-code--vega-voz.md` |
| Central de Comando | o cálculo mora numa função SQL (`central_resumo`), a rota só repassa; "atrasada" é só leitura (2× o intervalo) | `notify_change()` exige coluna `id`; `verifica.sql` conta tabelas e funções a cada migration | `2026-10-30--claude-code--central-de-comando.md` |
| Distilla: entrega de peça | download pelo link compartilhado do ChatGPT por script (`scripts/pecas/baixar_link_compartilhado.py`: original em `public_content/enc/<base64>`) | `cargo fmt -p painel-api` reformata arquivo de ninguém: desfazer | `2026-10-30--claude-code--distilla.md` |
| Transição entre ambientes | `viajar({de,para,foco})` em `lib/viagem/`, dobra em canvas com `tunel.webp` e `moldura.webp`, `ViagemDoShell` com View Transition e prefetch; novo portal chama `viajar` e marca `pronto:true` em `lib/viagem/ambientes.ts` | o navegador de pré-visualização roda a rAF devagar: não é medida de fps | `2026-10-31--claude-code--transicoes-jogo.md` |

**Corpo novo da galáxia sem deploy (máquina viva, 31/10).** Um corpo que nasce de dado novo (seção de projeto, estação de projeto novo) não entra pelo catálogo estático: a máquina da VPS publica a pirâmide no bucket `galaxia-lod` (contrato `docs/integracoes/niveis-de-detalhe.md`) e grava `indice.json`; a tela só precisa desenhar `CorpoEmNiveis corpo="secoes/<projeto>--<secao>"`, que cai no desenho próprio enquanto o manifesto não existe. O brief da peça sai do dado real (metáfora pelo que a seção faz, `services/maquina-viva/src/brief.mjs`) e os outros 7 blocos PromptLens são fixos na família da fábrica. Memória `2026-10-31--claude-code--maquina-viva-galaxia.md`. O que a seção faz de verdade vem de uma leitura do repositório pelo Cursor, só pela CLI via fila `cursor-leitura` (resumo de até 700 caracteres, em inglês, que entra no SUBJECT), não de arquivos puxados para o prompt. Processo completo: `docs/integracoes/maquina-viva.md`.

## 15. SVG grande com câmera no celular: o que não pôr no toque
Lição da galáxia (`GalaxiaDaFrota.tsx`, `PecaVisual.tsx`, `galaxia.module.css`): com `pointer: coarse`, (1) nada de `will-change: transform`
na camada que leva o mundo inteiro (vira uma textura acima do limite da GPU do celular e some, sobrando só o que é canvas);
(2) nada de `<video>` dentro de `foreignObject` num grupo transformado (no Chrome do Android e no WebView o vídeo é camada própria e
fica parado enquanto o resto anda): usar o pôster como `<image>`; (3) durante o arraste, `filter: none; transition: none` em
tudo dentro do SVG, voltando ao soltar. O emulador do desktop não mostra nenhum dos três: conferir por propriedade e no aparelho. Memória `2026-10-31--claude-code--galaxia-toque-android.md`.
(4) O que resolve de vez: durante o gesto, não repintar o SVG. Guardar a câmera do começo, mover o `<svg>` inteiro com
`transform: translate3d(tx,ty,0) scale(s)` (origem `0 0`, `s = zoom/zoomBase`, `t = (centro − x·zoom − s·(centro − xBase·zoomBase))·k`) e só
gravar a câmera no `<g>` ao soltar; o render do React no meio do gesto usa a câmera do começo; `overflow: hidden` no `<svg>`. É o
mesmo motivo de o canvas (céu, mapa do Spider) andar liso no aparelho.
(5) A causa de fundo, achada no Android de verdade: o Chrome e o WebView do Android decodificam imagem em segundo plano e
mostram o quadro sem ela; num SVG que muda a cada quadro ela não entra nunca. Todo `<image>` de SVG que se move leva
`{...DECODIFICAR_NA_HORA}` (`components/pecas/decodificar.ts`, `decoding="sync"`). Conferência: `scripts/android-na-vps/`.

## 16. Partes reais de um corpo como estruturas vivas no chão (galáxia viva, frente 2; memória `2026-10-31--claude-code--gvi-projetos-dos-planetas.md`)
Gabriel, 31/10: "tudo dentro do planeta, dentro da estrutura viva da narrativa... ALTO NÍVEL SEMPRE". Nada de selo ou bolinha por cima do corpo.
- **No chão que gira:** a parte vai dentro do mesmo grupo que gira a textura (senão escorrega do terreno); a luz do planeta cai sobre ela.
- **Forma pelo tamanho real:** região (núcleo, a maior), cidade, complexo de prédios, obra (sem código). Posição estável: núcleo no centro e anéis na ordem fixa dos tipos (`secoesNoPlaneta`).
- **Desenho provisório na paleta da superfície:** luzes de cidade finas, avenidas, território tracejado, prédios; `mix-blend-mode: screen`; `hash` só escolhe a arte. Envolvido em `CorpoEmNiveis desdeZero` para a pirâmide cobrir sozinha.
- **Arte coesa:** img2img do recorte da própria textura do corpo, com a borda em alfa; o recorte vem da posição (`u = 0,5 + (x/R)/(2 × 0,97 × 1,45)`).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## 19. Peça 4K coesa para o zoom (fábrica de peças, GVI, 31/10)
Quando uma tela precisa de arte que aguenta zoom: não peça a peça grande, nem ladrilho por prompt solto. Peça a vista, amplie e detalhe cada recorte **a partir dele**:
```bash
python3 scripts/pecas/fabrica.py novo --id estacao-x --corpo secoes/projeto--secao --sujeito "<SUBJECT do PromptLens>" --porque "<dado real>"
python3 scripts/pecas/fabrica.py tudo estacao-x        # vista → ladrilhos → detalhe guiado → mescla → alfa → pirâmide → bucket
```
- Coesão: baixa frequência da vista + alta frequência do detalhe (`e_mesclar`); recusa o ladrilho que muda a forma.
- Alfa de estação/nave: modo `misto` (conferir sobre magenta: `conferir-magenta.jpg` na pasta da peça).
- A tela não muda: o corpo entra pelo manifesto do contrato (`docs/integracoes/niveis-de-detalhe.md`).

## 20. Personagem que age sobre um corpo: fio, gesto e desenho por papel (galáxia viva, frente 6; memória `2026-10-31--claude-code--gvi-spiders-na-galaxia.md`)
Gabriel, 31/10: "se elas estão interagindo com algo, temos que ver de fato interação!".
- **Uma fonte para as duas telas:** quem existe, o que faz e onde vêm de um módulo puro (`features/spider/aranhas/`). O canvas do mapa e o SVG da galáxia só desenham, então mostram o mesmo personagem pelo mesmo dado.
- **Gesto puro e testável:** `gestoNoCorpo(acao, corpo, base, t)` devolve a posição, a direção, a pose e o efeito (lente, costura, tecido, casulo). O efeito é desenhado no corpo, não na aranha: assim a interação aparece no alvo.
- **Ligação visível:** o fio de teia em vetor (`vector-effect: non-scaling-stroke`) vai da casa até o personagem e o segue enquanto ele anda. O fio diz de onde ele veio e enquanto o caso estiver aberto.
- **Desenho por papel:** tabela com proporção, cor de destaque e um equipamento que diz a função (olho, antena, lupa, presas, carga, maçarico, anel). A peça raster (tronco) leva o detalhe; as pernas são vetor animado por CSS (`transform-box: view-box` e `transform-origin` em unidades do corpo).
- **Pousar na borda que se vê:** a arte ocupa ~80% da caixa da peça; use esse raio, senão o personagem flutua.
- **Custo:** animação contínua só de perto e só para quem está na tela (medição de `getBoundingClientRect` a cada 500 ms). De longe fica um ponto e a luz. Relógio de reserva com `setInterval` para quando `requestAnimationFrame` para.

## 21. Cartão de quem é e painel da parte, sem mexer na câmera (galáxia viva, 31/10; memória `2026-10-31--claude-code--gvi-secao-abre-projeto.md`)
Visualização com corpos dentro de corpos (seção no planeta, agente na seção):
- **Nada de `<title>` nativo nem caixa genérica**: um cartão só (`CartaoDoCorpo`) no vidro do painel, com quatro faixas fixas: cabeça (ícone, nome, o que é e de quem é, estado), **Agora** (teal/violeta; "Nada em execução agora" apagado), **Por último** (luz quente `#ffd9a8`, com "há quanto"), porquê e linhas de dado.
- **Clique na parte** abre o painel dela no mesmo lugar do painel do projeto, com voltar (`ChevronLeft`) e fechar; a câmera não anda. A lista de partes no painel também abre cada uma (botão, não `<details>`).
- **Rolagem dentro do painel lateral**: filhos com `flex-shrink: 0`, senão as faixas com `-webkit-line-clamp` encolhem até sumir o texto.
- Ícone por tipo de parte (lucide): admin `LayoutDashboard`, app `Smartphone`, site `Globe`, API `Server`, portal `DoorOpen`, agente `Bot`, pacote `Package`, infra `Cpu`, obra `Construction`.

## 22. Arte de seção de projeto: estrutura no terreno com o dado real (fábrica de peças, GVI, 1/11)
O Gabriel reprovou "bolinha de projeto": a construção de cada seção tem de ter ligação com o projeto, a empresa e o que a Sintetica faz. Receita:
```bash
python3 scripts/pecas/fabrica.py novo --id secao-<p>--<s> --corpo secoes/<p>--<s> --familia terreno --projeto <p>   --caixa x0,y0,x1,y1 --escala regiao|cidade|complexo|obra --elemento secao --sujeito "<estrutura com o dado real>" --porque "..."
sh scripts/pecas/fabrica_lote.sh secao-<p>--<s>      # vista por img2img do recorte da superfície → detalhe → mescla → alfa borda → bucket
```
- O sujeito sai de `painel.project_sections` (resumo, porquê, pastas) e de `contexto/projetos/<projeto>.md` (números reais: 350 visitantes, ~4.700 associados, quatro tipos de parceiro), e termina com o farol da Sintetica (pilar triangular violeta, sem letras). Sem dado, a metáfora por tipo só entra como último recurso. Exemplos prontos: `scripts/pecas/secoes_com_dado_real.py`.
- Escala pelo tamanho da seção: região, cidade (150+ arquivos), complexo, obra (planejada, sem código: terreno nivelado, fundações, guindastes apagados).
- Conferência: folha de contato sobre magenta (`conferir-magenta.jpg` de cada peça) e a tela com a busca da galáxia (voa até a seção).

## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
