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

## O corpo que viaja (elemento compartilhado entre ambientes)
`viajar({ ..., corpo: { x, y, r, cor?, imagem? } })`: o corpo clicado (posição em px da janela) sai do lugar em que está, atravessa a dobra como um cometa e **pousa no mesmo corpo da tela seguinte**. A tela de chegada pode dizer onde ele está com `declararDestino({ x, y, r })`; sem isso, ele pousa no centro, para onde a câmera de `?foco=` voa. O mapa do Spider já declara o centro do mapa; a estação do Spider parte do lugar dela na tela com a peça `estacao-spider.webp`.

Qualquer link (`<a>`/`Link`) para outro ambiente vira viagem com dobra sozinho. Para o item clicado ser o corpo (linha de tabela, cartão, agente), ponha no contêiner `data-viagem-corpo` (e, se quiser, `data-viagem-cor="r,g,b"` e `data-viagem-imagem="/caminho.webp"`): o centro do contêiner é a partida.

Rotas que hospedam vários ambientes (o `/universo`): `viajar({..., trocar})` troca a tela sem navegar (o shell corta dentro de uma View Transition no cruzeiro da dobra) e `hospedarAmbientes({atual, hospeda, ir})` faz o HUD mostrar e viajar pelo ambiente de dentro. `viagemEncenada()` diz se o shell está montado.
