# B8-3 — O que NÃO modificar (feat/painel-vega)

> Para o Antigravity na terceira passada. Em 2026-10-28 o Claude Code verificou a B8-2 e corrigiu o que estava errado. **Isto aqui não se desfaz.** Se você discordar de algum item, pare e pergunte ao Gabriel antes de mexer. O que melhorar está em `B8-3_MELHORAR.md`.

## 1. Decisões de identidade (contrato 10, valem pela `main`)
| Não pode | Por quê |
|---|---|
| Pôr a estrela de seis pontas como rosto, avatar, ícone da aba ou centro de cena | O Gabriel pediu: em destaque, ela lembra o símbolo do Claude. A estrela é só detalhe (constelação, marcador de norte) |
| Desenhar o monograma como traço roxo chapado, opaco ou com contorno | Decisão do Gabriel: o monograma é **luz branca** com brilho lilás e halo violeta, como a logo BW da Sintetica |
| Redesenhar as letras do monograma | A geometria é a oficial do `Emblem` (poses `k0`, `k1`, `k2`) |
| Gerar com IA logo, letra, monograma, máscara final ou texto | Contrato 09 e adendo da B8-2: o personagem é sempre código (SVG ou canvas) |
| Usar imagem, sprite, som, fonte ou captura do Street Fighter, inclusive como referência enviada a gerador | É material da Capcom. A garra e a máscara são desenho próprio no traço da marca |

## 2. Correções do Claude Code que ficam (não reverta)
| Onde | O que ficou | Como conferir |
|---|---|---|
| `packages/vega/src/contexto.tsx` | O modo padrão do provedor é `'monograma'` nos três lugares (era `'estrela'` e por isso a estrela aparecia no centro) | `grep -n "'estrela'" contexto.tsx` só acha o som |
| `packages/vega/src/VegaMarca.tsx` | O arquivo inteiro: <br>• camadas **halo, brilho, núcleo branco e luz**; <br>• poses animadas em `requestAnimationFrame` (nascimento oficial k0→k1→k2, monograma ↔ garra, desmanche no erro); <br>• luz correndo ao longo dos traços (`pathLength` 100); <br>• enquadramento `177 170 900 900`; <br>• a estrela separada em `VegaEstrelaSvg` | Pode **ajustar valores** (desfoque, larguras, cores nas variáveis `--vm-*`). Não pode voltar a traço chapado nem tirar a transformação |
| `packages/vega/src/estilos.tsx` | O bloco "Monograma (VegaMarca)", com as variáveis `--vm-centro`, `--vm-meio`, `--vm-borda`, `--vm-brilho`, `--vm-halo`, `--vm-forca-*` e as regras por estado | Idem: ajuste de valor sim, troca de linguagem não |
| `packages/vega/package.json` | `exports` com `./nucleo`, `./mapa` e `./abertura` | As três cenas carregam sob demanda |
| `apps/painel/app/(painel)/vega/vega-pagina.tsx` | Núcleo, mapa e abertura importados com `next/dynamic` (`ssr: false`) pelos caminhos acima, com `CenaCarregando` (a máscara) no lugar enquanto carregam | **Nunca** importe essas três cenas de forma estática do `@painel/vega` |
| Mesma página | A aba inicial é lida num efeito, depois de montar, e nunca durante a renderização (erro de hidratação #418) | Sem `window` nem `localStorage` dentro de `useState(() => …)` |
| Mesma página | Sem o alvo urgente escondido no cabeçalho (`#item-urgente-demo`), que roubava o Barcelona | `grep item-urgente-demo` vazio |
| Mesma página | Textos de produto em vez de jargão: "agente do painel", "Simulador de eventos (demonstração)", "Evento → reação", títulos com só a primeira letra maiúscula, estado traduzido (`NOME_DO_ESTADO`) | Nada de "v2 · Monograma Oficial", "SSE (Contrato 02)" nem Título Com Maiúsculas |
| Mesma página, aba Estados | A ordem dos modos é Monograma (rosto), Garra (brincadeira), Estrela (secundária) | A estrela nunca aparece como "oficial" |
| `packages/vega/src/VegaNucleo.tsx` | O terminal mostra a fala do momento ou a linha do estado (`LINHA_DO_ESTADO`), nunca uma piada fixa. Monograma em 232 px. `data-testid="vega-nucleo-marca"` | Sem `fala = 'Garra limpa.'` como padrão (isso quebrava o orçamento de piada) |
| `apps/painel/public/painel/vega/` e `assets-src/painel/vega/` | Sem os AVIF (eram maiores que os WebP em todos os tamanhos) e sem os estudos `mascara-estudo` e `abertura-corte` no `public`. Os descritores foram atualizados | Só volte a pôr AVIF se ele sair **menor** que o WebP, medido |

## 3. O que vem da passada 1 e fica
- A lógica pura e a API: `reacoes`, `maquina`, `piadas`, `preferencias`, `segredos`, `som`, os utilitários de `aba`, o `VegaProvider` e o `useVega()`.
- A linha do contrato 10 na BASE do agente (`services/agente/src/base-build.ts`) e o caso em `fundacao.test.ts`.
- Os testes: 60 de lógica, 88 do agente, typecheck dos 5 workspaces. Pode adaptar teste de navegador quando o desenho mudar, mas **não apague teste para ele passar**.

## 4. Pastas e processo
- **Do not touch:** o mesmo da B8: `packages/ui/**`, layout, loading, error e not-found do grupo `(painel)`, telas de B1–B3, `login/`, `%5Fkit/`, ícones e manifest do app, `apps/painel/lib/**`, o resto de `public/painel/**` (fora `vega/`), `next.config.ts`, o resto de `services/agente/**`, `crates/`, `supabase/`, `agentes/`, `painel/contratos/`. O site e o repositório de front-end são só leitura.
- **Sem commit**, sem worktree novo e sem apagar o worktree (quem commita é o merge da onda B).
- **Subagente só com autorização expressa do Gabriel.**
- **Relatório honesto:** cada item de aceite marcado como "passou" leva a saída colada do comando ou a medida. A verificação da B8-2 achou afirmações que não conferiam:
  - "18/18 testes de navegador verdes", com 6 falhando;
  - "monograma é o rosto", com a estrela no centro;
  - "~7–8 KB gz", com 23,5 KB;
  - "60 fps", sem medição;
  - "cenas sob demanda", que iam na carga inicial.
