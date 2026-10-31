# Tokens de cor dos status de Eventos

Arquivo: [`tokens-status.css`](tokens-status.css). Seis status, cada um com `-bg` (fundo da pílula, do chip ou da linha) e `-fg` (texto e ícone sobre esse fundo). Claro em `:root`, escuro em `.dark` e `[data-theme="dark"]`. Uso: `background: var(--status-pendente-bg); color: var(--status-pendente-fg);`.

Os briefs só citam "já entrou" (`checkin.md`) e o cancelamento (`reservas-mapa.md`); os outros nomes (confirmada, pendente, no-show, aguardando) são vocabulário comum de reserva e check-in. Se o backend usar outros nomes, mapeie para estes tokens no front, sem mudar `src/api`.

## Os tokens
| Token (base) | Significa | Claro (`-fg` / `-bg`) | Escuro (`-fg` / `-bg`) |
|---|---|---|---|
| `confirmada` | reserva confirmada | `#0f5b2e` / `#e3f5ea` = 7,24 | `#7ee2a1` / `#10321e` = 8,87 |
| `pendente` | reserva aguardando confirmação ou pagamento | `#6b4500` / `#fff1cc` = 7,55 | `#ffd36e` / `#3b2a00` = 9,75 |
| `cancelada` | reserva cancelada | `#9b1c1c` / `#fde4e4` = 6,75 | `#ffa3a3` / `#431414` = 8,17 |
| `no-show` | cliente não compareceu | `#4a3a86` / `#edeaf5` = 7,89 | `#c4b5fd` / `#2a2347` = 7,96 |
| `entrou` | convidado que já fez check-in | `#0b5368` / `#ddf1f7` = 7,34 | `#7dd3ea` / `#0b2e3a` = 8,44 |
| `aguardando` | convidado que ainda não entrou | `#3b4553` / `#e9ecf1` = 8,20 | `#b9c2d0` / `#272d38` = 7,70 |

As razões são de `-fg` sobre `-bg`, pela fórmula de luminância do WCAG 2.x. Todas passam o AA (4,5:1). Não foram conferidas em tela nem contra o fundo real do Admin; o contraste do `-bg` contra o fundo da página (3:1 para componente) não foi medido. Se a pílula ficar apagada, uma borda de `-fg` a 40% de opacidade resolve.

## Onde usar
**Reservas** (`/parties/reservations`, Lista e Agenda)
- `confirmada`, `pendente`, `cancelada`, `no-show`: pílula de status na linha da reserva, no detalhe e no bloco da Agenda.
- `cancelada` na Agenda: fundo `-bg` com texto riscado, para não competir com as festas ativas.

**Check-in** (`/parties/checkin`)
- `aguardando`: estado inicial do convidado no resultado da busca por nome.
- `entrou`: convidado que já entrou; o botão "entrar" some ou fica desabilitado.
- `confirmada`, `pendente`, `cancelada`: status da festa no cabeçalho do resultado, com os mesmos tokens das Reservas, para a equipe ler igual nas duas telas.

**Mapa** (`/parties/mapa`, foco Salões e Mesas)
- Blocos de festa na linha do tempo e ficha do salão: `-bg` como preenchimento e `-fg` no texto, com a mesma correspondência das Reservas.
- Mesas: `aguardando` (convidados por entrar) e `entrou` (mesa ocupada), se o dado existir.
- Em SVG, `fill: var(--status-…-bg)` e `stroke` ou texto com `-fg`; a planta acompanha o tema porque as variáveis mudam com `.dark`.

## Sugestões de uso (não são obrigações)
- A cor não deve ser o único sinal: junte o texto do status e, onde couber, um ícone (WCAG 1.4.1).
- Use o par `-bg`/`-fg` do mesmo status; misturar pares perde o contraste medido.
- As cores de status ficam fora dos tokens da marca; evite reaproveitar o `-fg` como cor de botão ou link.
