# UNI — Universo: motor compartilhado e a rota `/universo`

Branch `claude/universo-motor-2e8d36` (worktree `universo-motor-2e8d36`). Pedido do Gabriel (31/10/2026): uma página só com todos os ambientes criativos num mundo contínuo, viagem por zoom, arrasto e clique, conexões 100% lógicas e verdadeiras. Visão e mapa dos chats: `UNI-universo-visao-e-chats.md`. Contrato: `docs/integracoes/universo.md`.

## Decisões (e por quê)
| Tema | Decisão |
|---|---|
| Como é o "mundo contínuo" | Cada ambiente continua com a própria câmera e o próprio desenho (a galáxia é SVG, o mapa é canvas); o Universo hospeda um por camada e **lê a câmera de quem está na tela**. Quando um portal enche a tela, a câmera atravessa: o destino já nasce enquadrado no mesmo dado e a cena (escala e opacidade em volta do portal, mais um véu de nebulosa) é contínua. Não reescrevi nenhum ambiente |
| Portais | Só onde o dado existe nos dois lados (`montarPortais`): projeto (planeta/estação ↔ cluster) e agente (`agente:spider` ↔ estação do Spider no fim da teia). Fora (a) e dentro (b): zoom para dentro entra, zoom para fora do quadro de tudo volta |
| Histerese | entra com o raio a 36% do menor lado, chega com 40%, sai abaixo de 0,8 × o quadro de tudo, volta com 25%: nunca atravessa duas vezes seguidas; pausa de 0,9 s |
| Galáxia | patch aditivo de ~60 linhas em `GalaxiaDaFrota.tsx` (handle por `forwardRef`), avisado ao chat GAL; os links `/spider?foco=` dela são interceptados por fora |
| Transições | o Universo chama `definirEstado` de `lib/viagem` (HUD, sons e `sintetica:viagem` acompanham) e dispara `universo:viajar` e `universo:aproximando`; `data-viagem`, `--aproximacao` e `--viagem` no palco |
| Peças | `portal-anel` e `nebulosa-passagem`, geradas aqui no Gemini Pro (prompts no método PromptLens), alfa por `scripts/pecas/universo.py` |

## Tópicos
- [x] 1. Ler MDs, mapa do Spider e galáxia; combinar contrato com o chat da galáxia.
- [x] 2. Motor: `lib/universo/` (câmera movida com re-export, Retratil, tipos, portais, viagem), testes.
- [x] 3. Mapa do Spider como ambiente (handle, `embutida`, `aoViajarPara`, estação do Spider = `agente:spider`).
- [x] 4. Galáxia como ambiente (handle).
- [x] 5. Rota `/universo`, item no menu, menu retrátil, foco por `?foco=` e `?ambiente=`.
- [x] 6. Peças de arte (anel do portal, nebulosa de passagem).
- [x] 7. Contrato `docs/integracoes/universo.md`.
- [x] 8. Publicado e conferido no ar em 1440 e 375 (capturas na sessão).
- [x] 9. Memória em `docs/memorias/2026-10-31--claude-code--universo-motor.md` e no índice de memória.
- [x] 10. Portais ligados às Transições (31/10, 71fa9a8 na main, deploy READY): entrar, sair e saltar passam por `viajar` com `trocar` (dobra, sons, corpo do portal viajando, corte em View Transition no cruzeiro, `declararDestino`); HUD mostra o ambiente de dentro (`hospedarAmbientes`). Sem shell, a cena própria. Tipos conferidos na VPS (`~/build/universo-motor`, só o erro antigo de `spider-mapa.test.ts`), 14 testes do Universo passam.
- [x] 11. Conferido no dev server local (porta 3163, dados do Fly) em 1440 e 375: galáxia → Spider pelo portal da Áurea Custódia (partida, cruzeiro, View Transition, chegada, parada; URL `?ambiente=spider&foco=projeto:aurea-custodia`), volta pelo "↩" com a dobra e o corpo do portal na captura, Alt+2 viajando dentro do `/universo`, e o HUD marcando o ambiente de dentro. O painel do navegador em segundo plano roda 1 quadro/s (parece travado na partida); com a aba na frente, a viagem completa em ~3 s.
- [x] 12. Receita no Spider (`agentes/spider/TREINAMENTO.md` §7.x) e na Distilla (`04_receitas_e_snippets.md` §12).
- [x] 13. Elemento anel de chegada (`vps/uni-anel-chegada`, Antigravity/Distilla, 31/10): peça gerada com prompt PromptLens em linha única (subagente `image-generator`, 2048 px sobre `#000000` sem texto), alfa real extraído por `scripts/pecas/universo.py` (`apps/painel/public/painel/universo/chegada-anel.webp`, 1024 px RGBA VP8X+ALPH, bordas e centro vazado alfa=0), desenhada em `pintarCorpo` (`apps/painel/lib/viagem/dobra.ts`, `IMAGEM_ANEL_DE_CHEGADA`) fechando-se sobre o corpo (`raioAnel = c.r * (1.15 + 1.35 * c.alfa)`) quando `alfa` cai no pouso (`declararDestino`), e coberta por testes em `apps/painel/tests/unit/universo.test.ts` (19/19 passando).
- [x] 14. Peça do corpo do portal (`vps/uni-portal-corpo`, Antigravity/Distilla, 31/10): gerada com prompt PromptLens em linha única (subagente `image-generator`, 2048 px sobre `#000000` sem texto), alfa real extraído por `scripts/pecas/universo.py` (`apps/painel/public/painel/universo/corpo-portal.webp`, 1024 px RGBA VP8X+ALPH, bordas alfa=0), ligada em `corpo.imagem` (`IMAGEM_CORPO_DO_PORTAL`) no `iniciarViagem` de `apps/painel/features/universo/Universo.tsx` e coberta por teste em `apps/painel/tests/unit/universo.test.ts` (18/18 passando).

## Estado
No ar em `https://sintetica-painel-olive.vercel.app/universo` (push na `main`, 31/10/2026). Conferido em 1440 e 375:
- galáxia → mapa do Spider por zoom puro (`?foco=projeto:aprendizado-frontend`, roda no centro: `parado → entrando → parado/spider`), pela lista de portais (voo e travessia) e de volta por zoom para fora (`saindo → parado/galaxia`), com a URL registrando `?ambiente=` e `?foco=`;
- `?ambiente=spider&foco=agente:spider` abre o mapa na estação do Spider; menu em barra retrátil acima do palco (recolhida no celular); `/` e `/spider` seguem iguais (testes de frota, galáxia e Spider passam: 96).
Limites honestos: a conferência foi com o navegador do painel (800 px de painel, emulando 1440 e 375); a coreografia da travessia foi vista por estado (data-viagem) e por capturas antes e depois, não por vídeo. O typecheck tem erros que já existiam fora do Universo (ver "Para quem continuar").

## Para quem continuar
- Ambiente novo: `docs/integracoes/universo.md` §8.
- Testes: `apps/painel/tests/unit/universo.test.ts`.
- Pré-existentes no typecheck (não são do Universo): `ditado`, `layout.tsx` (VegaMarca), `vega-pagina`, `SubagenteCard`, `CinturaoDeAsteroides` (`loading`).

## Para a VPS (pedidos que o controle enfileira ao Claude e ao Antigravity da VPS)
Cada item numa branch própria a partir da `main` (`vps/uni-<item>`), publicada por push na `main` e conferida em 1440 e 375.

1. **Peça: corpo do portal (Antigravity, peça perfeccionista) — FEITO (`vps/uni-portal-corpo`, 31/10).** Hoje a dobra leva uma esfera de luz no lugar do planeta. Brief PromptLens: `planeta-portal isolado, esfera de energia translúcida com anéis finos de dados orbitando | estilo arte de jogo sci-fi limpa, vetorial-pintado | luz interna ciano 90,230,255 misturando com violeta 168,120,255 | centro brilhante, borda em halo suave | fundo transparente (alfa real), sem chão nem sombra projetada | 2048 px quadrado, upscaling no Gemini | composição centrada, nada encostando na borda | evitar texto, logotipo, estrelas de fundo, moldura`. Destino `apps/painel/public/painel/universo/corpo-portal.webp` (alfa por `scripts/pecas/universo.py`); usado em `corpo.imagem` (`IMAGEM_CORPO_DO_PORTAL`) no `iniciarViagem` de `features/universo/Universo.tsx`.
2. **[FEITO 31/10, vps/uni-tunel-leve] Transformação de código (Claude da VPS): túnel mais leve.** Geradas `tunel-1024.webp` (706 KB) e `tunel-1536.webp` (1,4 MB); `carregar` escolhe pela largura em px; pré-carga em `universo:aproximando` com progresso > 0,3. `tunel.webp` original mantido. tsc limpo. `public/painel/viagem/tunel.webp` tem 2,5 MB e só carrega na primeira viagem (no dev levou 4,4 s). Gerar versões de 1024 e 1536 (`method=4`), escolher pela largura em `ViagemDoShell.tsx` (`carregar`) e fazer o pré-carregamento quando um portal começar a se aproximar (`universo:aproximando`, progresso > 0,3).
3. **Melhoria (Claude da VPS): aproximação com som e HUD.** `universo:aproximando` já sai a cada passo: tocar um zumbido crescente em `lib/sons.ts` (um oscilador cuja frequência acompanha o progresso, desligado em < 0,05) e acender no HUD o glifo do ambiente de destino com a mesma intensidade. Arquivos: `lib/sons.ts`, `components/viagem/HudDeAmbientes.tsx`.
4. **Melhoria (Claude da VPS): a URL da volta.** Ao sair de um portal, a URL mantém `?foco=` do portal; conferir se deve virar o foco do corpo na galáxia (hoje é o mesmo dado, então está certo) e cobrir com teste em `tests/unit/universo.test.ts` (`urlDoEstado`).
5. **Elemento (Antigravity): anel de chegada — FEITO (`vps/uni-anel-chegada`, 31/10).** Um anel de luz que se fecha sobre o corpo no instante do pouso (`declararDestino`), como peça com alfa (`chegada-anel.webp`, mesmas regras do item 1, sem texto) desenhada em `pintarCorpo` (`lib/viagem/dobra.ts`) quando `alfa` cai.


## Registro: item 3 da VPS, aproximação com som e HUD (vps/uni-aproximacao-som, 31/10/2026)
- `lib/sons.ts`: `zumbirAproximacao(progresso)` (oscilador dente de serra, frequência 70 a 260 Hz e ganho seguindo o progresso, desligado em < 0,05) e `parametrosDoZumbido` (puro, testado).
- `components/viagem/HudDeAmbientes.tsx` + `viagem.css`: ouve `universo:aproximando`, acende o glifo do ambiente de destino (`portal.b.ambiente`) com `--aprox` = progresso e também um halo no disco.
- `features/universo/Universo.tsx`: achado de código: o evento só saía com portal perto; ao se afastar nada avisava e o zumbido ficaria ligado. Agora sai um último evento com `progresso: 0`.
- Teste: `tests/unit/universo.test.ts` (18 passam); `tsc --noEmit` limpo. Não conferido ao vivo em 1440/375 nem o timbre no ouvido.
- [x] 13. Peça do corpo do portal (`vps/uni-portal-corpo`, Antigravity/Distilla, 31/10): gerada com prompt PromptLens em linha única (subagente `image-generator`, 2048 px sobre `#000000` sem texto), alfa real extraído por `scripts/pecas/universo.py` (`apps/painel/public/painel/universo/corpo-portal.webp`, 1024 px RGBA VP8X+ALPH, bordas alfa=0), ligada em `corpo.imagem` (`IMAGEM_CORPO_DO_PORTAL`) no `iniciarViagem` de `apps/painel/features/universo/Universo.tsx` e coberta por teste em `apps/painel/tests/unit/universo.test.ts` (18/18 passando).
4. **Melhoria (Claude da VPS): a URL da volta.** Ao sair de um portal, a URL mantém `?foco=` do portal; conferir se deve virar o foco do corpo na galáxia (hoje é o mesmo dado, então está certo) e cobrir com teste em `tests/unit/universo.test.ts` (`urlDoEstado`). **Feito (31/10, `vps/uni-url-volta`):** conferido, está certo: o id do portal (`projeto:<slug>`/`agente:<slug>`/`empresa:<slug>`) é o mesmo dado nos dois lados, então o `?foco=` da volta já aponta o corpo na galáxia, sem conversão. Lógica extraída para `lib/universo/url.ts` (`urlDoEstado`), usada por `Universo.tsx`; 4 testes em `tests/unit/universo.test.ts` (entrar, sair, ida e volta fecham o ciclo, zoom puro tira o foco). Vitest 21/21 e `tsc --noEmit` limpos.
5. **Elemento (Antigravity): anel de chegada.** Um anel de luz que se fecha sobre o corpo no instante do pouso (`declararDestino`), como peça com alfa (`chegada-anel.webp`, mesmas regras do item 1, sem texto) desenhada em `pintarCorpo` (`lib/viagem/dobra.ts`) quando `alfa` cai.
- 31/10: merge da origin/main resolvido em `apps/painel/tests/unit/universo.test.ts` (mantidos os describe de urlDoEstado, corpo do portal e zumbido). vitest 23/23 e tsc sem erros.
