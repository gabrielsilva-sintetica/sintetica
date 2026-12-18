---
name: galaxia-motor-lod
description: "Motor de níveis de detalhe da galáxia (GVI frente 1): pirâmide por corpo no bucket galaxia-lod, limite de zoom pela peça; contrato niveis-de-detalhe.md"
metadata:
  node_type: memory
  type: project
  originSessionId: f17220bd-5477-4c1b-bb62-1f92bae4cb16
  modified: 2026-10-31T19:51:21.070Z
---

Na main em 31/10/2026 (1753f173). Contrato `docs/integracoes/niveis-de-detalhe.md`, código `apps/painel/features/agentes/frota/lod/`, cortador `scripts/pecas/piramide.py` (cortar/enxertar/publicar/catalogo), bucket público `galaxia-lod` (índice + manifesto por corpo, a galáxia lê sem deploy).

**Why:** o Gabriel pediu zoom total sem borrar; a câmera para no fim da pirâmide de cada corpo, então a nitidez real depende dos pedaços 4K da fábrica (frente 4).

**How to apply:** peça nova = cortar + publicar no formato do contrato, sem código. A máquina viva (frente 5) criou o bucket `galaxia-pecas` por conta própria; foi avisada de que a galáxia só lê `galaxia-lod`. Servidor local: `gvi-motor-lod-web` (porta 3193), com o node_modules por junção do worktree central-de-comando. Ligado a [[galaxia-polimento-nivel-spider]] e [[universo-motor-e-rota]].
