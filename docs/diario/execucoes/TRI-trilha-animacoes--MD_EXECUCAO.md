# TRI — Trilha e animações (MD de execução)

```
Chat:        Trilha e animações (filho do chat Universo, 31/10/2026)
Branch:      claude/trilha-animacoes-0c3ba8 (worktree .claude/worktrees/trilha-animacoes-0c3ba8)
Pedido:      Gabriel, 31/10/2026 — "mais músicas novas na plataforma inteira (vai usando o Gemini), mais no estilo excêntrico e
             conectado com cada página, sempre música nova rolando, nunca quero ouvir uma música repetida em menos de 2 horas,
             tudo na vibe de cada área, de cada página e de tudo que estamos criando. E mais animações legais em tudo."
```

## RETOMADA
- Estado: em andamento (abertura). Nada commitado ainda.
- Próximo ato: gerar a leva nova de faixas (12 famílias excêntricas × 4) com `scripts/pecas/musica_em_lote.py`, ligar rota → família em `apps/painel/lib/trilha-areas.ts`, teste da janela, animações.

## Ler / Touch / Do not touch
- Ler: `lib/trilha.ts`, `components/sons/*`, `scripts/pecas/musica_*.py`, `components/viagem/README.md`, `app/(painel)/ambiente.css`.
- Touch: `lib/trilha.ts`, novo `lib/trilha-areas.ts` (+ teste), `components/sons/*`, `scripts/pecas/musica_em_lote.py`, `lib/trilhas-geradas.json`, CSS de animação em `apps/painel` e `packages/ui`.
- Do not touch: `lib/universo/`, `features/universo/`, `features/agentes/frota/`, `features/spider/mapa/` (só ganchos pequenos combinados por mensagem com os chats donos).

## Decisões de método
- Janela sem repetir: o código já vale 4 h (mais que as 2 h pedidas). Mantida em 4 h; o conjunto cobre bem mais que isso.
- Tudo gerado aqui: Lyria pelo script (GEMINI_API_KEY do plano gratuito), nada de frota do Grok nem Vega.

## Andamento
| Tópico | Estado |
|---|---|
| Abertura e leitura | feito |
| Leva nova de faixas | a fazer |
| Mapa rota → família + troca por área | a fazer |
| Teste da janela | a fazer |
| Animações | a fazer |
| Conferido no ar (1440 e 375) | a fazer |
| Memória + push | a fazer |
