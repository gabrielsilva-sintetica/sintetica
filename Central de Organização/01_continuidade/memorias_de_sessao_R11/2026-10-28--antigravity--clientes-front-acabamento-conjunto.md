# Seção Clientes: acabamento conjunto Antigravity + Claude Code — memória do agente

- **Data:** 2026-10-28 · **Agente:** Antigravity (Gemini) · **Projeto/branch:** painel-a2a, `feat/clientes-front-antigravity` (MD `docs/diario/execucoes/C2c-clientes-front-antigravity--MD_EXECUCAO.md`, com base mesclada de `feat/clientes-front-geradores` C2d)

## 1. Estado em uma tela
- **Integrado e aplicado nas três telas (`/clientes`, `/clientes/crm`, `/clientes/<slug>`):**
  - **Ícones unificados:** `IconeDaEtapa` nos 5 degraus do `FunilEsteira` (com a cor de cada etapa) e no título; `IconeDaTemperatura` no cabeçalho do medidor, em cada segmento e na legenda de `DistribuicaoTemperatura`. Lucide `Filter`, `TrendingDown` e `Flame` removidos.
  - **Marca nos gráficos:** `MarcaDoCliente` com `tamanho={20}` no detalhamento de empresas ao selecionar uma etapa do `FunilEsteira`.
  - **Herói do Cliente protegido:** máscara linear suave em `.heroiTexturaImg` mantendo o lado esquerdo em preto puro, garantindo total contraste e nitidez ao anel de 76px de `MarcaDoCliente` em 1440×900 e 375×812.
  - **Loop Veo do vazio da esteira (`empty-pipeline-loop`):** gerado a partir de `empty-pipeline.png` (1120×1120). Movimento harmônico de descida de 145px na 1ª coluna em 4.0s @ 24fps sem emenda, WebM (24.6 KB) e MP4 (24.2 KB) ≤ 1 MB, aplicado no `VazioDaSecao` (`arte="empty-pipeline"` e `compacto={false}`) com `mix-blend-mode: screen`, pausa fora da tela e fallback estático para `prefers-reduced-motion`.
  - **Descritor e Registro:** `assets-src/clientes/empty-pipeline-loop.json` no método Prompt-Lens 4.0 (ordem dos blocos, JSON Lock, Avoid, 5 tags); gravado na coleção `componentes` via CLI `a2a`.
- **Qualidade e testes:**
  - `npm run typecheck` em `apps/painel`: zero erros de compilação.
  - `npx vitest run` em `apps/painel`: 19 arquivos, 274/274 testes passando (100% verde).
  - Capturas registradas em `docs/diario/execucoes/capturas/depois/` em 1440×900 e 375×812.

## 2. Decisões e o porquê
- **Isolamento de território respeitado:** `api.ts`, `hooks.ts`, `types.ts`, `packages/ui` e `Selos.tsx` permaneceram intocados. As modificações foram concentradas estritamente nos gráficos (`graficos/`), no descritor de asset, no suporte ao vídeo loop no `VazioDaSecao.tsx` e no CSS dos gráficos.
- **Harmonia do loop:** A oscilação harmônica $y(t) = y_0 + \Delta y \cdot \frac{1 - \cos(2\pi t / T)}{2}$ garante aceleração suave e velocidade zero nos extremos ($t=0$ e $t=2$s), permitindo um seamless loop sem qualquer tranco visual entre o último e o primeiro quadro.
- **Tamanho ultra-otimizado:** Os derivados WebM e MP4 a 24fps pesam menos de 25 KB cada (muito abaixo do teto de 1 MB), carregando instantaneamente via cache estático do Next.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- Ao usar `IconeDaEtapa` e `IconeDaTemperatura`, o `background-color: currentColor` com `mask-image` exige que estilos de cor inline sejam passados através de um wrapper pai `<span style={{ color: ... }}>`, pois a tipagem da prop é `{ etapa: Etapa; tamanho?: number; className?: string }`.
- No herói com textura, uma máscara CSS linear (`mask-image: linear-gradient(...)`) protege componentes com bordas circulares e sombras complexas (`MarcaDoCliente`) no lado esquerdo sem interferir no brilho do lado direito.
- Gravação na coleção `componentes` do Supabase via CLI `a2a`: usar `node agentes/grokbot/cli/bin/a2a.js registro gravar componentes --chave ... --dados @<json> --tags gemini,painel-a2a,clientes` carregando o arquivo `~/.sintetica/painel-supabase-a2.env.local`.

## 4. Próximos passos
- Avisar o chat "Painel | Clientes e CRM" para realizar o merge da branch `feat/clientes-front-antigravity` (que já inclui `feat/clientes-front-geradores`) na branch principal de lançamento.
