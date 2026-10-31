# `lib/viagem/` — viajar entre ambientes (contrato com o Universo)

`viajar({ de?, para, foco?, rota? })` é o evento único de viagem. Quem cruza um portal ou clica em "Viajar para…" chama `viajar`; o `components/viagem/ViagemDoShell.tsx` (montado no layout do painel) toca a dobra, navega no ponto de maior velocidade e avisa os ouvintes. Sem o shell montado, navega direto.

| Arquivo | Para quê |
|---|---|
| `index.ts` | a porta única: `viajar`, `aoViajar(ouvinte)`, `estadoDaViagem`, `viagemAtiva`, ambientes |
| `ambientes.ts` | a lista dos ambientes (`galaxia`, `spider`, `universo`), cor, rota, tecla (Alt+número) e `pronto`. O chat do Universo vira `pronto: true` do `universo` quando `/universo` existir |
| `barramento.ts` | estado (`parada`, `partida`, `cruzeiro`, `chegada`), ouvintes e o registro do shell |
| `dobra.ts` | o efeito (canvas 2D): estrelas em fuga, anéis, clarão e as peças de arte (`public/painel/viagem/tunel.webp`, `moldura.webp`) |

Ouvintes de fora: `aoViajar(({fase, de, para, foco}) => ...)` ou o evento `sintetica:viagem` no `window`.

## Usar
```ts
import { viajar } from '../../lib/viagem';
void viajar({ de: 'spider', para: 'galaxia', foco: 'spider' }); // abre /?foco=spider com a dobra
```

## Elemento compartilhado entre páginas
Em qualquer link, um filho com `data-viagem-compartilha="nome"` e, na tela de destino, um elemento com `data-viagem-destino="nome"`: na View Transition o primeiro viaja e vira o segundo (hoje: o rótulo do menu vira o título da tela).
Link que não deve ser interceptado: `data-sem-viagem`.

## Movimento reduzido
Com `prefers-reduced-motion`, a dobra vira cortina que esmaece e as páginas só esmaecem; a navegação e os sons continuam.
