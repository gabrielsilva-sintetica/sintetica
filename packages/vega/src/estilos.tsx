// Estilos do Vega. Vão num <style> com `precedence` (React 19 içado e sem duplicar), então quem adota
// o pacote não precisa importar CSS. Movimento: só transform e opacity; reduzido = sem deslocar, girar ou escalar.

import { AFASTAMENTO_DA_GARRA as G, AFASTAMENTO_EMPILHADO as E, INCLINACAO_DA_GARRA as I } from './geometria';
import { DISTILLA_CSS } from './distilla/DistillaMarca';
import { ATLAS_CSS } from './atlas/AtlasMarca';

const CSS = `
:root{--vega-cor:#B1AAE4;--vega-humano:#F4F3F0;--vega-decisao:var(--warm,#c9a38a);--vega-erro:var(--danger,#f87171);--vega-curva:var(--easing-fluid,cubic-bezier(.16,1,.3,1));--vega-dur-rapida:var(--dur-fast,.25s);--vega-dur:var(--dur,.6s);--vega-dur-lenta:var(--dur-slow,1.1s)}
.vega{display:inline-block;flex:none;overflow:visible}
.vega .vg-b{fill:var(--vega-cor);transform-box:fill-box;transform-origin:center;transition:transform var(--vega-dur-lenta) var(--vega-curva),fill var(--vega-dur) ease,opacity var(--vega-dur) ease}
.vega .vg-corpo{transform-box:fill-box;transform-origin:center}
.vega .vg-orbita{opacity:0;transition:opacity var(--vega-dur) ease}
.vega .vg-orbita circle{fill:none;stroke:var(--vega-cor);stroke-width:1;opacity:.35}
.vega .vg-orbita .vg-no{fill:var(--vega-humano);stroke:none;opacity:1}
.vega[data-modo=estrela] .vg-b2{transform:rotate(60deg)}
.vega[data-modo=estrela] .vg-b3{transform:rotate(120deg)}
.vega[data-modo=estrela][data-estado=erro] .vg-b1{transform:translateY(-${E}px)}
.vega[data-modo=estrela][data-estado=erro] .vg-b2{transform:none}
.vega[data-modo=estrela][data-estado=erro] .vg-b3{transform:translateY(${E}px)}
.vega[data-modo=garra] .vg-b1{transform:translate(-${G}px,0) rotate(${I}deg)}
.vega[data-modo=garra] .vg-b2{transform:rotate(${I}deg)}
.vega[data-modo=garra] .vg-b3{transform:translate(${G}px,0) rotate(${I}deg)}
.vega[data-modo=garra][data-estado=erro] .vg-b1{transform:translate(-30px,40px) rotate(10deg)}
.vega[data-modo=garra][data-estado=erro] .vg-b2{transform:translate(2px,46px) rotate(-6deg)}
.vega[data-modo=garra][data-estado=erro] .vg-b3{transform:translate(30px,38px) rotate(16deg)}
.vega[data-estado=esperando_voce] .vg-b{fill:var(--vega-decisao)}
.vega[data-estado=erro] .vg-b{fill:var(--vega-erro)}
.vega[data-modo=garra][data-estado=erro] .vg-b{opacity:.5}
.vega[data-estado=roteando] .vg-orbita{opacity:1}
.vega[data-estado=nascendo] .vg-b1{animation:vg-nasce-1 var(--vega-dur-lenta) var(--vega-curva) both}
.vega[data-estado=nascendo] .vg-b3{animation:vg-nasce-3 var(--vega-dur-lenta) var(--vega-curva) both}
.vega[data-estado=nascendo] .vg-b2{animation:vg-nasce-2 var(--vega-dur-lenta) var(--vega-curva) both}
.vega[data-modo=estrela][data-estado=repouso] .vg-corpo{animation:vg-respira 4s ease-in-out infinite}
.vega[data-modo=garra][data-estado=repouso] .vg-corpo{animation:vg-guarda 3s ease-in-out infinite}
.vega[data-estado=pensando] .vg-b{animation:vg-acende 1.5s ease-in-out infinite}
.vega[data-estado=pensando] .vg-b2{animation-delay:.5s}
.vega[data-estado=pensando] .vg-b3{animation-delay:1s}
.vega[data-modo=estrela][data-estado=roteando] .vg-corpo{animation:vg-gira 14s linear infinite}
.vega[data-modo=garra][data-estado=roteando] .vg-corpo{animation:vg-gira 1.1s linear infinite}
.vega[data-estado=esperando_voce] .vg-corpo{animation:vg-pulsa 2.4s ease-in-out infinite}
.vega[data-estado=ouvindo] .vg-b{animation:vg-ouve .9s ease-in-out infinite}
.vega[data-estado=ouvindo] .vg-b2{animation-delay:.15s}
.vega[data-estado=ouvindo] .vg-b3{animation-delay:.3s}
.vega[data-modo=estrela][data-estado=concluido] .vg-b{animation:vg-brilho .9s ease-out both}
.vega[data-modo=garra][data-estado=concluido] .vg-corpo{animation:vg-investida .6s var(--vega-curva) both}
.vega[data-pausado] .vg-corpo,.vega[data-pausado] .vg-b{animation-play-state:paused!important}
.vega[data-reduzido] .vg-b{transition:fill var(--vega-dur) ease,opacity var(--vega-dur) ease}
.vega[data-reduzido] .vg-corpo{animation:none!important}
.vega[data-reduzido][data-estado=nascendo] .vg-b{animation:vg-surge var(--vega-dur) ease both}
@media (prefers-reduced-motion:reduce){.vega .vg-corpo{animation:none!important}.vega .vg-b{transition:fill .6s ease,opacity .6s ease}}
@keyframes vg-nasce-1{from{transform:translateY(-${E}px)}}
@keyframes vg-nasce-2{from{transform:none}}
@keyframes vg-nasce-3{from{transform:translateY(${E}px)}}
@keyframes vg-surge{from{opacity:0}}
@keyframes vg-respira{50%{transform:scale(1.05)}}
@keyframes vg-guarda{50%{transform:rotate(4deg)}}
@keyframes vg-acende{0%,100%{opacity:.3}20%,45%{opacity:1}}
@keyframes vg-gira{to{transform:rotate(360deg)}}
@keyframes vg-pulsa{50%{opacity:.5}}
@keyframes vg-brilho{30%{fill:var(--vega-humano)}}
@keyframes vg-investida{40%{transform:translateX(10px) scale(1.08)}}

/* Monograma (VegaMarca): núcleo branco luminoso, brilho lilás, halo violeta; o halo muda pelo estado */
.vega-marca{--vm-centro:#ffffff;--vm-meio:#f4f1ff;--vm-borda:#cfc8f5;--vm-brilho:#c4b5fd;--vm-halo:#a855f7;--vm-forca-halo:.55;--vm-forca-brilho:.7}
.vega-marca[data-estado=esperando_voce]{--vm-meio:#fbf3ec;--vm-borda:#e3c7b2;--vm-brilho:#e2c2aa;--vm-halo:#c9a38a}
.vega-marca[data-estado=erro]{--vm-meio:#ffecec;--vm-borda:#fcb4b4;--vm-brilho:#fca5a5;--vm-halo:#f87171;--vm-forca-halo:.6}
.vega-marca[data-estado=ouvindo]{--vm-brilho:#e9d5ff;--vm-halo:#d946ef;--vm-forca-halo:.75;--vm-forca-brilho:.9}
.vega-marca[data-modo=garra]{--vm-borda:#ddd6fe;--vm-brilho:#d8b4fe;--vm-halo:#9333ea}
.vega-marca[data-estado=mascarado]{--vm-forca-halo:.18;--vm-forca-brilho:.3}
.vega-marca[data-pequeno]{--vm-forca-halo:.45}
.vega .vg-marca__corpo{transform-box:fill-box;transform-origin:center}
.vega .vg-marca__orbita{stroke:rgba(177,170,228,.22)}
.vega .vg-marca__halo{stroke:var(--vm-halo);opacity:var(--vm-forca-halo);transition:stroke var(--vega-dur) ease,opacity var(--vega-dur) ease}
.vega .vg-marca__brilho{stroke:var(--vm-brilho);opacity:var(--vm-forca-brilho);transition:stroke var(--vega-dur) ease,opacity var(--vega-dur) ease}
.vega .vg-marca__luz{stroke:#ffffff;opacity:0;stroke-dasharray:16 100;stroke-dashoffset:116}
.vega-marca[data-estado=repouso] .vg-marca__camada-halo{animation:vg-halo-respira 4.6s ease-in-out infinite}
.vega-marca[data-estado=pensando] .vg-marca__luz{opacity:1;animation:vg-luz-corre 1.4s cubic-bezier(.65,0,.35,1) infinite}
.vega-marca[data-estado=pensando] .vg-marca__luz--mid-left,.vega-marca[data-estado=pensando] .vg-marca__luz--mid-right{animation-delay:.35s}
.vega-marca[data-estado=pensando] .vg-marca__luz--top{animation-delay:.7s}
.vega-marca[data-estado=pensando] .vg-marca__camada-brilho{animation:vg-brilho-pulsa 1.4s ease-in-out infinite}
.vega-marca[data-estado=roteando] .vg-marca__luz{opacity:1;animation:vg-luz-corre 1s linear infinite}
.vega-marca[data-estado=roteando] .vg-marca__luz--top{animation-delay:.5s}
.vega-marca[data-estado=esperando_voce] .vg-marca__halo--top,.vega-marca[data-estado=esperando_voce] .vg-marca__brilho--top{animation:vg-decisao-pulsa 2.2s ease-in-out infinite}
.vega-marca[data-estado=concluido] .vg-marca__camada-halo,.vega-marca[data-estado=concluido] .vg-marca__camada-brilho{animation:vg-conclui-lampejo .9s ease-out both}
.vega-marca[data-estado=ouvindo] .vg-marca__camada-halo{animation:vg-ouve .9s ease-in-out infinite}
.vega-marca[data-estado=ouvindo] .vg-marca__camada-brilho{animation:vg-ouve .9s ease-in-out .2s infinite}
.vega-marca[data-modo=garra][data-estado=roteando] .vg-marca__corpo{animation:vg-gira 1.1s linear infinite}
.vega-marca[data-pausado] *{animation-play-state:paused!important}
.vega-marca[data-rosto] .vg-marca__seg--mid-right{stroke:#b1aae4}
.vega-marca[data-rosto] .vg-marca__brilho--mid-right{stroke:#c4b5fd}
.vega-marca[data-reduzido] .vg-marca__corpo{animation:none!important}
.vega-marca[data-reduzido] .vg-marca__luz{animation:none!important;opacity:0}
.vega-marca[data-reduzido][data-estado=pensando] .vg-marca__camada-brilho{animation:vg-brilho-pulsa 2.4s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.vega-marca .vg-marca__luz{animation:none!important;opacity:0}.vega-marca .vg-marca__corpo{animation:none!important}}
@keyframes vg-luz-corre{0%{stroke-dashoffset:116}100%{stroke-dashoffset:0}}
@keyframes vg-halo-respira{0%,100%{opacity:1}50%{opacity:.72}}
@keyframes vg-brilho-pulsa{0%,100%{opacity:1}50%{opacity:.6}}
@keyframes vg-decisao-pulsa{50%{opacity:.25}}
@keyframes vg-ouve{0%,100%{opacity:1}35%{opacity:.45}60%{opacity:.9}80%{opacity:.6}}
@keyframes vg-conclui-lampejo{0%{opacity:1}25%{opacity:1;filter:brightness(1.8)}100%{opacity:1}}

/* Máscara, Carregando e Lockup */
.vega-mascara{display:inline-block;flex:none;overflow:visible}
.vega-mascara[data-animado] .vg-mascara__corte{animation:vg-corte-loop 2.4s ease-in-out infinite}
@keyframes vg-corte-loop{0%,100%{opacity:0.3;stroke-dasharray:40;stroke-dashoffset:40}50%{opacity:1;stroke-dasharray:40;stroke-dashoffset:0}}
.vega-cursor{display:inline-block;width:7px;height:14px;background:var(--vega-cor);animation:vg-cursor 1s steps(2,start) infinite}
@keyframes vg-cursor{0%,100%{opacity:1}50%{opacity:0}}

/* Golpe da Garra */
.vega-golpe{position:fixed;inset:0;z-index:2147483000;pointer-events:none}
.vega-golpe line{stroke:var(--vega-humano);stroke-width:3;stroke-linecap:round;stroke-dasharray:1400;stroke-dashoffset:1400;opacity:0;animation:vg-risco .7s var(--vega-curva) forwards}
.vega-golpe line:nth-child(2){animation-delay:.06s}
.vega-golpe line:nth-child(3){animation-delay:.12s}
.vega-golpe[data-reduzido] line{stroke-dashoffset:0;animation:vg-lampejo .5s ease forwards}
@keyframes vg-risco{0%{stroke-dashoffset:1400;opacity:1}55%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
@keyframes vg-lampejo{30%{opacity:.6}100%{opacity:0}}

.vega-voo{position:fixed;left:0;top:0;z-index:2147483001;pointer-events:none}
[data-vega-destacado]{outline:2px solid var(--vega-cor)!important;outline-offset:4px;transition:outline-color .6s ease}
.vega-ao-vivo{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
.vega-avatar{position:relative;display:inline-flex}
.vega-avatar>button{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:4px;border:0;border-radius:var(--radius-md,10px);background:transparent;color:inherit;cursor:pointer;touch-action:none}
.vega-avatar>button:focus-visible,.vega-menu button:focus-visible,.vega-menu a:focus-visible,.vega-botao:focus-visible{outline:2px solid var(--vega-cor);outline-offset:2px}
.vega-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:50;min-width:220px;padding:6px;border-radius:var(--radius-md,10px);background:var(--bg-raised,#17171c);border:1px solid var(--border-strong,rgba(255,255,255,.16));display:flex;flex-direction:column}
.vega-menu button,.vega-menu a{all:unset;box-sizing:border-box;min-height:44px;padding:10px 12px;border-radius:var(--radius-sm,4px);font:inherit;font-size:14px;color:var(--text-primary,#fff);cursor:pointer;display:flex;align-items:center}
.vega-menu button:hover,.vega-menu a:hover{background:var(--accent-a10,rgba(168,85,247,.1))}
.vega-fala{font-size:14px;color:var(--text-soft,#c9c9d1)}
.vega-botao{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:var(--radius-md,10px);border:1px solid var(--border-accent,rgba(168,85,247,.45));background:transparent;color:var(--text-primary,#fff);font:inherit;font-size:14px;cursor:pointer}
.vega-garra-caida{display:flex;align-items:center;gap:13px;flex-wrap:wrap;padding:13px;border-radius:var(--radius-md,10px);border:1px solid var(--danger-a15,rgba(248,113,113,.15));background:var(--bg-card,#111114)}
.vega-garra-caida p{margin:0;flex:1 1 200px;color:var(--text-primary,#fff);font-size:14px}
.vega-grade{display:flex;flex-direction:column;align-items:center;gap:13px;text-align:center;color:var(--text-soft,#c9c9d1)}
.vega-grade svg{width:min(240px,100%);height:auto}
.vega-grade .vg-cerca{stroke:var(--text-faint,#5c5c63);stroke-width:1.2;fill:none}
.vega-grade .vg-escalador{transform-box:view-box;animation:vg-escala 2.8s var(--vega-curva) both}
.vega-grade[data-reduzido] .vg-escalador{animation:none;transform:translateY(-92px)}
@keyframes vg-escala{0%{transform:translateY(0)}25%{transform:translateY(-30px)}50%{transform:translateY(-52px)}75%{transform:translateY(-80px)}100%{transform:translateY(-92px)}}
.vega-vida{display:flex;flex-direction:column;gap:8px;min-width:0}
.vega-vida-barras{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.vega-vida-seg{height:10px;border-radius:5px;background:var(--bg-raised,#17171c);overflow:hidden}
.vega-vida-seg>span{display:block;height:100%;border-radius:5px;background:var(--vega-cor);transform-origin:left;transition:transform var(--vega-dur) var(--vega-curva),background-color var(--vega-dur) ease}
.vega-vida[data-nivel=perto] .vega-vida-seg>span{background:var(--vega-decisao)}
.vega-vida[data-nivel=fim] .vega-vida-seg>span{background:var(--vega-erro)}
.vega-vida-rotulo{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:var(--text-soft,#c9c9d1);font-variant-numeric:tabular-nums}
.vega-selo{display:inline-flex;align-items:center;gap:6px;padding:2px 10px;min-height:24px;border-radius:999px;border:1px solid var(--border-accent,rgba(168,85,247,.45));font-size:12px;color:var(--vega-cor);font-variant-numeric:tabular-nums}
.vega-cena{position:fixed;inset:0;z-index:2147482999;display:grid;place-items:center;pointer-events:none;background:rgba(0,0,0,.72);animation:vg-cena 3.2s ease both}
.vega-cena>div{display:flex;flex-direction:column;align-items:center;gap:13px;text-align:center;color:var(--text-primary,#fff);padding:21px}
.vega-cena strong{font-size:clamp(22px,4vw,40px);font-weight:500;letter-spacing:.02em}
.vega-cena span{color:var(--vega-cor);font-size:16px}
@keyframes vg-cena{0%{opacity:0}12%{opacity:1}80%{opacity:1}100%{opacity:0}}
.vega-ramos{width:100%;height:auto;display:block}
.vega-ramos text{font-size:11px;fill:var(--text-muted,#8e8e93);font-family:inherit}
`;

export function VegaEstilos() {
  return <style precedence="vega">{CSS + DISTILLA_CSS + ATLAS_CSS}</style>;
}
