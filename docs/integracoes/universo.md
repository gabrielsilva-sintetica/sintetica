# Universo: o contrato de ambiente e de portal

> Chat "Universo" (31/10/2026). Visão do Gabriel e mapa dos chats: `docs/diario/execucoes/UNI-universo-visao-e-chats.md`. Execução: `docs/diario/execucoes/UNI-universo-motor--MD_EXECUCAO.md`. Código: `apps/painel/lib/universo/` (o motor), `apps/painel/features/universo/` (a página `/universo`).

## 1. A ideia em uma frase
Uma página só com todos os ambientes criativos num mundo contínuo: dar zoom num planeta da galáxia leva ao projeto dele no mapa do Spider, e afastar o zoom volta. **Toda passagem é um dado real que existe nos dois lados**; nada decorativo.

## 2. Ambiente
Um ambiente (galáxia, mapa do Spider, os próximos) é um componente com câmera própria, exposto ao Universo por um `ref` do tipo `AmbienteHandle` (`lib/universo/tipos.ts`). O Universo só fala com ele por aqui:

| Método | O que é |
|---|---|
| `camera()` | a câmera atual, nas coordenadas do mundo do próprio ambiente (`lib/universo/camera.ts`: `x`, `y`, `zoom`) |
| `aplicarCamera(c, {suave?})` | põe a câmera; `suave` voa, sem `suave` é corte seco (a chegada de outro ambiente) |
| `tamanho()` | o palco em px (`w` e `h` 0 enquanto escondido ou sem medir) |
| `corpo(chave)` | onde está, em **px de tela**, o corpo do dado: `{x, y, raio}`; `null` se o ambiente não tem esse dado |
| `cameraDoCorpo(chave, ocupacao=0.8)` | a câmera que enquadra o corpo ocupando `ocupacao` do menor lado do palco |
| `cameraDeTudo()` | o quadro que mostra o ambiente inteiro |
| `limites()` | `{min, max}` de zoom |

Props opcionais que o ambiente pode aceitar quando hospedado (o mapa aceita; a galáxia dispensa): `embutida` (sem cabeçalho de página nem tela cheia própria; não lê o `?foco=` da URL) e `aoViajarPara(chave)` (o botão "Ver no outro ambiente" viaja pelo portal em vez de trocar de página).

**Chave de dado** (`ChaveDeDado`): `projeto:<slug do projeto>` (o planeta, a estação ou a sede da galáxia; o cluster do projeto no mapa), `agente:<slug do agente>` (o corpo do agente; `agente:spider` é a estação do Spider na galáxia e a estação no fim da teia do mapa), `empresa:<slug>` (reservado).

O Universo **lê** `camera()` e `corpo()` a cada quadro (rAF, sem callback). Cada ambiente continua dono do próprio desenho, dos próprios dados e dos próprios controles (todos retráteis, sem texto fixo).

### Quem implementa o quê
| Ambiente | Handle | Onde |
|---|---|---|
| Mapa do Spider | feito | `features/spider/mapa/MapaDoSpider.tsx` (`forwardRef`, `embutida`, `aoViajarPara`); `projeto:` é o cluster, `agente:spider` a estação, `agente:<slug>` o nó da frota (raio = a área dos núcleos de processo, `rm × 5`, porque o nó sozinho não enche a tela nem no zoom máximo) |
| Galáxia | feito (patch aditivo de ~60 linhas em `GalaxiaDaFrota.tsx`, combinado com o chat da galáxia) | `forwardRef<AmbienteHandle>`; `projeto:` resolve por `planetaPorChave` (planeta, estação, sede, estação de especialista; o raio é 1,5 × o raio do corpo); `agente:` só para especialistas e diretores centrais (as luas giram por CSS e não têm posição fixa, então não são portal). Sem `embutida` nem `aoViajarPara`: os links `/spider?foco=` da galáxia são interceptados pelo Universo (`aoClicarNaGalaxia`) e viram viagem pelo portal |

## 3. Portal
Um portal liga dois corpos que representam o MESMO dado (`lib/universo/portais.ts`):

```ts
interface Portal { id; dado: { tipo; slug; nome }; a: { ambiente; chave }; b: { ambiente; chave }; porque: string }
```
`a` é o ambiente de **fora** (a galáxia) e `b` o de **dentro** (o mapa): dar zoom no corpo `a` entra em `b`; afastar de `b` volta a `a`. `porque` é a frase que a tela mostra quando o portal está em foco.

Os portais saem de `montarPortais(galaxia, mapa)`, **só** onde o dado existe nos dois ambientes (função pura, testada):
- **projeto**: `frota.projetos` (galáxia: planeta, estação, sede ou estação de especialista) ∩ clusters de projeto do mapa;
- **agente**: agentes da frota (mais o Spider) ∩ nós da teia do mapa.
Além disso, na hora, o corpo só vira alvo se `corpo(chave)` do ambiente devolve algo: o portal fantasma não existe.

## 4. A viagem
- **Entrar** (zoom para dentro): o portal ocupa mais de 36% do menor lado do palco (raio) e está perto do centro → a câmera atravessa. O destino é enquadrado no mesmo dado (corte seco, o corpo ocupa 80% do palco) e a cena roda ~1,1 s: quem sai cresce em cima do portal e esmaece, o destino nasce pequeno do centro e cresce (`cenaDaViagem` em `lib/universo/viagem.ts`).
- **Sair** (zoom para fora): no ambiente de dentro, ao afastar além do quadro que mostra tudo (`zoom ≤ 0,8 × quadro de tudo`), a câmera volta ao ambiente de onde se veio, com o corpo de origem no centro ocupando 50%.
- **Saltar**: pelo menu ou por `?ambiente=`/`?foco=`, sem portal (fusão suave).
- Pelo botão "Entrar" do cartão de foco, pela lista de portais do menu ou por "Ver no mapa do Spider" / "Ver na galáxia": a câmera voa até o corpo e, ao encher a tela, atravessa.
- Depois de uma viagem há uma pausa de 0,9 s sem nova viagem automática (não há histerese a esconder: as entradas e saídas são em tamanhos diferentes, 36% para entrar e 25% ao voltar).
- Movimento reduzido: a passagem vira um esmaecer de 180 ms, sem escala.

## 5. Estado compartilhado
`?ambiente=galaxia|spider` (onde abre) e `?foco=<projeto:slug | agente:slug | slug>` (voa até o dado), igual às telas isoladas (`/?foco=` e `/spider?foco=`). A URL é atualizada ao fim de cada viagem (`history.replaceState`).

## 6. Ganchos para quem anima (o chat Transições)
- **Eventos em `window`**: `universo:viajar` (`DetalheDaViagem`: `fase` início/fim, `direcao` entrar/sair/saltar, `de`, `para`, `portal`, `duracaoMs`) e `universo:aproximando` (`DetalheDaAproximacao`: `portal`, `de`, `progresso` de 0 a 1, enquanto um portal vai chegando ao centro). Nomes em `lib/universo/tipos.ts` (`EVENTO_DE_VIAGEM`, `EVENTO_DE_APROXIMACAO`).
- **Barramento do shell (no ar desde 71fa9a8)**: cruzar portal ou saltar de ambiente chama `viajar({de, para, foco, corpo, trocar})` de `lib/viagem`. O shell (`ViagemDoShell`) toca a dobra (hiperespaço) e os sons (`viagemParte`, `viagemCruza`, `viagemChega`, `ambiente*`), leva o corpo do portal do lugar dele ao centro e, no cruzeiro, chama `trocar`: o Universo devolve o corte (destino já enquadrado no mesmo dado) e o shell corta dentro de uma View Transition; depois o Universo diz onde o corpo pousa (`declararDestino`). O HUD de ambientes mostra o ambiente de dentro e viaja por ele (`hospedarAmbientes`). Sem o shell montado, fica a cena própria (escala e opacidade em volta do portal) e o Universo mesmo chama `definirEstado`.
- **No palco** (`.palco`): `data-viagem="parado|entrando|saindo|saltando"`, `data-ambiente="galaxia|spider"` e as variáveis CSS `--aproximacao` (0–1) e `--viagem` (0–1) para estilizar sem tocar no código.
- **Peças**: `public/painel/universo/portal-anel.webp` e `nebulosa-passagem.webp` (alfa de verdade, geradas no Gemini Pro; `scripts/pecas/universo.py`).

## 7. O que é compartilhado hoje (motor) e o que ainda é de cada ambiente
Compartilhado em `lib/universo/`: `camera.ts` (câmera pura: zoom sob o ponteiro, arrastar, enquadrar, voo suave `aproximar`, `rampa`; o mapa e a galáxia importam daqui, e `features/spider/mapa/camera.ts` virou re-export), `Retratil.tsx` (grupo retrátil com estado lembrado; o do mapa é um invólucro com o prefixo antigo, então o que a pessoa já recolheu continua valendo), `tipos.ts`, `portais.ts`, `viagem.ts` (limites e coreografia).
Ainda é de cada ambiente: a proximidade que abre painel e rádio (`features/spider/mapa/proximidade.ts` depende de aranhas e do mundo do mapa), os pulsos de rádio, os níveis de detalhe por zoom e o desenho. A extração desses três só entra quando o terceiro ambiente existir e mostrar o que é de fato comum.

## 8. Como entra um ambiente novo
1. Dar a ele um `forwardRef<AmbienteHandle>` com as sete funções acima, `embutida` e `aoViajarPara`.
2. Acrescentar o id em `IdDoAmbiente` e a descrição em `AMBIENTES` (`lib/universo/tipos.ts`); o par em `lib/viagem/ambientes.ts` (rota, cor, tecla).
3. Dizer, em `montarPortais`, quais dados ele compartilha com quem (e de que lado fica: fora ou dentro).
4. Hospedar em `features/universo/Universo.tsx` (uma camada) e `ambientes.tsx` (o adaptador).

### 8.1 O terceiro ambiente: a carta comercial (`comercial`)
- Handle: `CartaComercial` (`features/clientes/comercial/`), com `embutida`, `empresasComPortal` e `aoViajarPara`; hospedada em `ambientes.tsx` como `AmbienteComercial`. Dados vêm de `useCartaComercial`, chamado em `UniversoPagina`.
- Id e descrição: `IdDoAmbiente` e `AMBIENTES` (`lib/universo/tipos.ts`); `?ambiente=comercial` abre nela.
- Portais `empresa:<slug>` (`montarPortaisDaCarta`, `lib/universo/portais.ts`): fora = planeta do projeto do cliente na galáxia (`projeto:<slug do projeto>`), dentro = a empresa na carta (`empresa:<slug>`). Só nasce onde a empresa é cliente ativo, tem projeto na galáxia (`empresasComPortal`) e existe na carta (`corpoDoPortalDaEmpresa`): negócio ganho = planeta do cliente.
- Aproximar o planeta de um cliente entra na carta naquela empresa; afastar da carta (ou "↩" ou "Ver na galáxia") volta à galáxia. O portal do projeto para o mapa do Spider continua no menu de portais e nos links "Ver no mapa do Spider"; na aproximação por zoom, o da carta vem primeiro (mesma posição, empate decidido pela ordem).
- O shell (HUD e dobra) conhece só `galaxia | spider | universo`: a carta viaja com a luz e o som do `universo` (`idNoShell` em `Universo.tsx`).
