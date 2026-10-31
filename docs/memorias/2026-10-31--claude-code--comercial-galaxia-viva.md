# Comercial: galáxia viva de negociações (CGV), 31/10/2026

**O que está na main (`6932339`, build da Vercel READY):** `/clientes/comercial` com a carta em níveis de zoom, só com dado real do CRM, propostas, Edwin e WhatsApp:
- L0 carta inteira (portais das etapas, naves = negócios, porto = ganhos, planetas = carteira, constelações só com relação real).
- L1 portal como estação com doca (porta abre com passagem nos últimos 7 dias).
- L2 interior do negócio: a empresa vira planeta; proposta, contrato, contatos, reuniões, atividades e próximo passo como partes em anel.
- L3 equipe (Vega, Edwin, workers, comercial humano) em anel entre o planeta e as partes.
- Nome, cartão e rádio só no foco; cartão com "Por que aqui" (o `porque` da posição); dica de uso some em 7 s.

**Onde mexer:** `apps/painel/features/clientes/comercial/` (`mundo.ts` = puros e constantes de nível; `CartaComercial.tsx`; `useCartaComercial.ts`; CSS do módulo). Testes: `tests/unit/comercial-mundo.test.ts` e `comercial.test.ts` (38 passando).

**Geometria (para não repetir o erro):** limiares `l1 1,8 · l2 4,4 · l3 6,2`, zoom máximo 12; partes a 0,62 nave, equipe a 0,42 nave. Com a equipe a 1,0 nave e L3 em 9×, ela ficava fora do quadro.

**Como conferir sem compilar no computador do Gabriel:** clone de trabalho na VPS (`git worktree add ~/build/<nome>` a partir de `~/build/sintetica`), `npm ci --ignore-scripts`, `npx tsc --noEmit` e `npx vitest run` lá; `next dev -H 127.0.0.1 -p <porta>` na VPS e túnel `ssh -L <porta>:127.0.0.1:<porta>`. Página demo com dado de exemplo só no clone da VPS (e liberada no `middleware.ts` só lá); não vai para o Git. Remover o worktree ao fim.

**Falta:** conferir no ar logado em 1440 e 375 (o navegador do app não tem sessão e o Chrome não estava conectado); ambiente `comercial` no `/universo` (handle já existe na carta); peças com alfa para as partes do L2 (hoje ícones em disco). MD: `docs/diario/execucoes/CGV-comercial-galaxia-viva--MD_EXECUCAO.md`.
