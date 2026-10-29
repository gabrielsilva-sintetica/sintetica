# `components/avisos/` — avisos do painel inteiro

| Arquivo | Para quê |
|---|---|
| `AvisoDeAtualizacao.tsx` | faixa do VEGA Retro no topo de todas as telas (montada em `app/(painel)/layout.tsx`): `update_started` (atualização em andamento, trilho de luz), `update_done` (publicada: recarrega sozinha em 10 s, botão "Atualizar agora"; depois de recarregar, o mesmo aviso não volta), `update_failed` (vermelha). `mapearAvisos` e `avisoDaVez` são testados em `tests/unit/frota.test.tsx` |
| `aviso-de-atualizacao.module.css` | visual da faixa (identidade do contrato 09; movimento reduzido respeitado) |

## Conexões
Lê `GET /api/notices` (BFF → `GET /v1/painel/notices`, função `painel.list_system_notices`) e o evento `notice` do canal ao vivo (`lib/stream-hub.ts`). Quem cria os avisos: o VEGA Retro (`a2a aviso …`) e o Vega (`avisar_painel`).
