---
name: gvi-fabrica-de-pecas
description: "Fábrica de peças 4K da galáxia viva (31/10-1/11) — fabrica.py, fila pecas-gvi.json, 74 peças no bucket galaxia-lod, seções no terreno com dado real"
metadata:
  node_type: memory
  type: project
  originSessionId: e7732b95-1fb9-4478-91ef-bd1a4eeb4383
  modified: 2026-11-01T15:46:54.154Z
---

Fábrica de peças 4K (GVI frente 4): `scripts/pecas/fabrica.py` (vista → ladrilhos → detalhe img2img guiado na Oficina GPT → mescla coesa → alfa → piramide.py → bucket galaxia-lod), fila `assets-src/galaxia/pecas-gvi.json`; cópia viva na VPS em `~/fabrica-repo`. Em 1/11: 74 peças publicadas (19 seções no terreno com o dado real do projeto, 7 aranhas, ações, camadas, catálogo por ESRGAN) e 14 peças de ação/camada no catálogo. A máquina viva chama `fabrica.py novo --familia terreno` + `tudo` para seção nova.

**Why:** Gabriel pediu zoom total sem perder definição, coesão ao aproximar e construções com ligação real ao projeto e à empresa (nada genérico, nada de "bolinha de projeto").

**How to apply:** peça nova ou refeita vai pela fábrica, nunca por prompt solto por ladrilho; sujeito de seção sai do dado real (banco + contexto/projetos) e termina com o farol da Sintetica; retomar pelo `docs/diario/execucoes/GVI-fabrica-de-pecas--MD_EXECUCAO.md`. Ver [[oficina-gpt-na-vps]], [[geradores-em-tres-faixas]], [[feedback-compilar-fora-do-pc]], [[feedback-nada-de-controle-padrao]].
