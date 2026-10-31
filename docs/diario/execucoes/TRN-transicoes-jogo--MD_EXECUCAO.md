# TRN — Transições de software e videogame (MD de execução)

Pedido do Gabriel (31/10/2026): painel com cara de software/videogame, transições entre páginas e ambientes, som e HUD; "usa os workers, gera todo elemento, upscaling máximo, funcionalidades reais e transições limpas". Visão: `UNI-universo-visao-e-chats.md`.

## Feito
1. **Páginas:** `components/viagem/ViagemDoShell.tsx` intercepta links internos, usa View Transition (barra lateral, topo e barra do celular ficam parados; o conteúdo dobra; o rótulo do menu viaja até o título), prefetch ao pairar, barra de carga em segmentos. Sem a API: entrada com esmaecer e blur; com movimento reduzido: só esmaecer.
2. **Viagem entre ambientes:** `lib/viagem/` com `viajar({de, para, foco})`, ouvintes e a dobra em canvas (60 fps: menos estrelas e dpr limitado no celular). A viagem Spider → galáxia do mapa usa `viajar`.
3. **Sons (lib/sons.ts):** `viagemParte`, `viagemCruza`, `viagemChega`, `ambienteGalaxia/Spider/Universo` (um toque na chegada, sem loop), `hudAbre/hudFecha`. Respeitam chave e volume. `SonsDaPlataforma` não toca o salto de rota durante uma viagem.
4. **HUD:** bússola retrátil de ambientes, sem texto fixo; Alt+1…3 e Alt+H.
5. **Arte (Gemini Pro, 2048 px, alfa de verdade por `scripts/pecas/viagem.py`):** `public/painel/viagem/tunel.webp` e `moldura.webp`; originais em `C:\dev\_painel_assets_originais\viagem\`.

## Contrato com os outros chats
Universo: `AMBIENTES` em `lib/viagem/ambientes.ts` (`universo.pronto` vira true com a rota) e `viajar` para cruzar portais. Galáxia: `viajar({de:'galaxia', para:'spider', foco})`.

## Estado
Ver o final deste arquivo para a conferência no ar.

### Conferência no ar (31/10, https://sintetica-painel-olive.vercel.app)
- HUD no ar na borda direita (a esquerda é da barra lateral); abre e recolhe; 2 ambientes prontos (galáxia e Spider).
- Viagem Spider → galáxia: fases partida, cruzeiro, chegada, parada; túnel e moldura com alfa visíveis na captura; chegou em `/`. Conferido em 1024 px e 375 px.
- Troca de página pelo menu (`/` → `/tarefas`): uma View Transition, sem recarregar; o título é o elemento compartilhado.
- O painel de pré-visualização roda a ~18 quadros por segundo (aba em segundo plano), então a dobra ali parece mais lenta que no aparelho. Fps real do celular não medido.
- Ocorrência: o build da Vercel estava quebrado por outro chat (`CinturaoDeAsteroides.tsx`); corrigido por ele (6b965f5).
- Pendente: tunel.webp tem 2,5 MB (carrega só na primeira viagem); sem botão "Viajar para a galáxia" da estação do Spider (do outro chat); `/universo` ainda não existe.

### Rodada 2 (31/10): corpo viajante, som e 375 conferidos no ar
- **Corpo viajante** (`viajar({corpo})`, `declararDestino`, `data-viagem-corpo`): o corpo sai do ponto clicado, cruza a dobra e pousa no destino. Qualquer link para outro ambiente já vira dobra. A estação do Spider parte do lugar dela na tela com a peça `estacao-spider.webp` (substituiu `viagem-minima.ts`, removido). Conferido no ar: link com `data-viagem-corpo` de `/spider` para `/?foco=spider` passou pelas quatro fases e o canvas do corpo teve pixels.
- **Som:** com gesto real do usuário, a viagem Galáxia → Spider agendou 19 osciladores e 6 ruídos; sem gesto, o navegador mantém o áudio mudo (é o desenho). Não ouvi com ouvido humano.
- **375 px:** a dobra cobre a tela e a moldura gira em pé; chegada na galáxia conferida.
- **Não feito aqui:** zoom interno de cada ambiente (é dos donos: o Spider já tem; galáxia e `/universo` ficam com os chats deles) e a ligação do planeta/estação da galáxia ao `corpo` (mensagem enviada ao chat da galáxia). `data-viagem-corpo` ainda não foi posto em linhas de tabela de tarefas.
