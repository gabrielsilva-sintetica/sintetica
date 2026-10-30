# D3b — Prompt para o Antigravity: o Distilla destilando, em código (em paralelo com o Claude Code)

> Escrito pelo chat do Distilla (Claude Code, branch `feat/distilla`) em 2026-10-29, a pedido do Gabriel: o Distilla é o subagente de front-end do Vega e aparece no chat como subagente; ao fim de cada execução ele roda um polimento 5x. O Gabriel cola o bloco abaixo no chat do Antigravity.

**Quem faz o quê agora (para ninguém se atropelar):**
- **Claude Code (Distilla):** o agente no backend (`services/agente/**`), o evento `subagent`, o cartão do subagente no chat (`apps/painel/features/chat/**`), a máscara do Vega nas execuções, a fusão do repositório e o pacote dos toolkits.
- **Antigravity (você):** o emblema animado do Distilla em código, abaixo.

---

Você é o chat do Antigravity do painel A2A da Sintetica. Nova rodada, **D3b: o Distilla destilando, em código**. O Distilla é o subagente de front-end do Vega (o nome vem de destilar até sobrar só o melhor). O emblema já existe: a peça do GPT em `apps/painel/public/painel/distilla/distilla-emblema.webp` (funil feito com a barra do monograma do Vega e duas pernas que convergem até um gargalo, uma gota luminosa embaixo, o corte lilás da máscara cruzando a gota) e o vetor estático `packages/vega/src/distilla/DistillaMarca.tsx` (viewBox 120, mesmas formas). Sua tarefa é a **versão animada em código**, de nível alto, que o chat vai mostrar enquanto o Distilla trabalha.

**Base:** `git fetch origin && git checkout -b feat/distilla-destilando origin/feat/distilla`. Leia antes: `packages/vega/src/distilla/DistillaMarca.tsx`, `packages/vega/src/VegaMascara.tsx` (padrão de traço, tamanhos, movimento reduzido), `packages/vega/src/estilos.tsx`, `docs/marca/README.md`, `painel/contratos/09_identidade_visual_e_front.md` e `agentes/distilla/topicos/15-reduced-motion.md`.

**Tarefas (todas aplicadas e conferidas; nenhuma regra de segurança):**
1. **`packages/vega/src/distilla/DistillaDestilando.tsx`**, componente com as props `tamanho` (24 a 160), `estado` (`'ocioso' | 'destilando' | 'polindo' | 'pronto' | 'falhou'`), `rodada` (0 a 5) e `totalDeRodadas` (padrão 5), `decorativo`, `className`. Mesmas formas do `DistillaMarca` (não redesenhe a marca). Movimento:
   - `destilando`: névoa violeta subindo dentro do funil (partículas ou caminhos SVG com gradiente, nada de imagem pesada), a gota se formando no gargalo e pingando em ciclo;
   - `polindo`: a cada rodada a gota fica mais clara e mais nítida (5 estágios visíveis de "refino"), e cinco marcas pequenas em arco embaixo do emblema acendem conforme `rodada`;
   - `pronto`: a gota pousa e dá um único brilho; `falhou`: traços em `#f87171` por 600 ms e para; `ocioso`: parado, a gota acesa.
   - Só `transform` e `opacity`; `prefers-reduced-motion` = sem deslocar nem girar (só a troca de estado por opacidade); o loop pausa fora da tela (`useLoopPausado` de `packages/vega/src/movimento.ts`).
   - CSS numa constante exportada `DISTILLA_DESTILANDO_CSS`, que você acrescenta ao `VegaEstilos` (`packages/vega/src/estilos.tsx`), do mesmo jeito que o `DISTILLA_CSS` já entra.
2. Exporte numa linha nova em `packages/vega/src/distilla/index.ts` (o arquivo já exporta o `DistillaMarca`; não mexa na linha dele).
3. **Peças (Nano Banana, nível médio), se ajudarem:** textura de névoa violeta para o miolo do funil e um brilho de pouso da gota, no mini prompt-lens (8 blocos, bloco da marca fixo, negativo base `CGI, cartoon, plastic texture, over-HDR, over-sharpening, text, watermark, logo`), resolução máxima, fundo transparente pelo `scripts/pecas/fonte_quadrada.py --pasta distilla`, descritor em `assets-src/distilla/`. Peça leve (até 40 KB em WebP/AVIF).
4. **Vitrine:** um teste Playwright em `packages/vega/test/e2e/` que renderiza os 5 estados em 24, 48 e 120 px (captura em 1440 e 375) e um teste de lógica em `packages/vega/test/` para a contagem das marcas de rodada.

**Onde não mexer:** `services/**`, `supabase/**`, `apps/painel/features/chat/**` (o Claude Code liga o seu componente no cartão do subagente quando você terminar), `packages/vega/src/distilla/DistillaMarca.tsx` e o resto de `packages/vega/src/` além do `estilos.tsx` (só acrescentar o CSS) e do `index.ts` da pasta `distilla`.

**Feito quando:** os cinco estados conferidos em 24, 48 e 120 px no seu preview, claro e escuro; `npx tsc --noEmit -p packages/vega` e os testes limpos; commit e push na `feat/distilla-destilando`; MD de execução `docs/diario/execucoes/D3b-distilla-destilando--MD_EXECUCAO.md`; memória em `docs/memorias/`. Avise que terminou: o Claude Code junta na `feat/distilla` e liga no chat.

---
