# Tokens de cor dos status de Eventos

Arquivo: [`tokens-status.css`](tokens-status.css). Seis status, cada um com `-bg` (fundo da pílula, do chip ou da linha) e `-fg` (texto e ícone sobre esse fundo). Claro em `:root`, escuro em `.dark` e `[data-theme="dark"]`. Uso: `background: var(--status-pendente-bg); color: var(--status-pendente-fg);`.

Os nomes de status vêm do pedido do Gabriel (confirmada, pendente, cancelada, no-show, entrou, aguardando). Os briefs só citam "já entrou" (`checkin.md`) e o cancelamento (`reservas-mapa.md`); os outros são vocabulário comum de reserva e check-in. Se o backend usar outros nomes, mapeie para estes tokens no front, sem mudar `src/api`.

## Contraste (`-fg` sobre `-bg`, WCAG 2.x)
| Token (base) | Claro | Escuro |
|---|---|---|
| `confirmada` | `#0f5b2e` / `#e3f5ea` = 7,24 | `#7ee2a1` / `#10321e` = 8,87 |
| `pendente` | `#6b4500` / `#fff1cc` = 7,55 | `#ffd36e` / `#3b2a00` = 9,75 |
| `cancelada` | `#9b1c1c` / `#fde4e4` = 6,75 | `#ffa3a3` / `#431414` = 8,17 |
| `no-show` | `#4a3a86` / `#edeaf5` = 7,89 | `#c4b5fd` / `#2a2347` = 7,96 |
| `entrou` | `#0b5368` / `#ddf1f7` = 7,34 | `#7dd3ea` / `#0b2e3a` = 8,44 |
| `aguardando` | `#3b4553` / `#e9ecf1` = 8,20 | `#b9c2d0` / `#272d38` = 7,70 |

Todos passam o AA (4,5:1) para texto normal. Os valores foram calculados com a fórmula de luminância do WCAG; não foram conferidos contra o fundo real da página do Admin nem em tela. O contraste do `-bg` contra o fundo da página (3:1 para componente) não foi medido: se a pílula ficar quase invisível, ponha uma borda de `-fg` a 40% de opacidade.

## Onde usar
**Reservas** (`/parties/reservations`, Lista e Agenda)
- `confirmada`, `pendente`, `cancelada`, `no-show`: pílula de status na linha da reserva, no detalhe e no bloco da Agenda.
- `cancelada` na Agenda: fundo `-bg` com texto riscado, para não competir com as festas ativas.

**Check-in** (`/parties/checkin`)
- `aguardando`: convidado ainda não entrou (estado inicial do resultado da busca).
- `entrou`: convidado que já fez check-in; o botão "entrar" some ou fica desabilitado.
- `confirmada`/`pendente`/`cancelada`: status da festa no cabeçalho do resultado, com o mesmo token das Reservas, para a equipe ler igual nas duas telas.

**Mapa** (`/parties/mapa`, foco Salões e Mesas)
- Blocos de festa na linha do tempo e ficha do salão: `-bg` como preenchimento, `-fg` no texto do bloco, com a mesma correspondência das Reservas.
- Mesas: `aguardando` (livre ou convidados por entrar) e `entrou` (mesa ocupada), se o dado existir.
- Em SVG use `fill: var(--status-…-bg)` e `stroke`/texto com `-fg`; a planta herda o tema porque as variáveis mudam com `.dark`.

## Regras de uso (boas práticas, não obrigações)
- Cor não é o único sinal: acompanhe com o texto do status e, onde couber, um ícone (WCAG 1.4.1).
- Use sempre o par `-bg`/`-fg` do mesmo status; misturar pares perde o contraste medido.
- Cores de status ficam fora dos tokens da marca: não reaproveite o `-fg` como cor de botão ou link.
