---
name: galaxia-posicoes-com-porque
description: Galáxia sem posição sorteada: cada corpo no lugar de um dado real e com campo porque mostrado na tela; critério em frota/POSICOES.md
metadata:
  type: project
---

Pedido do Gabriel (30/10/2026): "cada lugar tem que ter um porquê, não é pra ser aleatório". Implementado em `apps/painel/features/agentes/frota/galaxia.ts`: VEGA Retro de frente para a sede; planeta com agente do lado do diretor que o comanda; sem agente no cinturão na fila do Task Giver por tarefas em aberto (`GET clients`, `tasks.open`); cantos da sede e dos especialistas reservados; relés do Vega no vão entre planetas com tráfego; luas giram pelo peso do corpo. Cada corpo tem `porque` (cartão, painel do projeto, title). Critérios e o que NÃO vem de dado: `frota/POSICOES.md`.

**Why:** "Tudo tem que encaixar em narrativas lógicas, as naves, os rádios, as interconexões". Todos os clientes têm o mesmo `created_at` (import de 28/10), então chegada não ordena.
**How to apply:** posição nova na galáxia só com dado real e `porque`; atualizar o `POSICOES.md`. Retomar por `docs/memorias/2026-10-30--claude-code--galaxia-posicoes.md`. Ver [[galaxia-pagina-inicial]].

31/10: estações dos serviços (Supabase, Fly, Vercel, GitHub, Drive) no anel de fora da sede, nave pela conexão real (`GET connections`, latência = velocidade, caída = doca vermelha). No ar (main `1c293af`). Conferência com dado real sem login: espelho só-leitura local + `next start` na VPS por túnel; detalhes em `docs/memorias/2026-10-31--claude-code--galaxia-posicoes-conexoes.md`.
