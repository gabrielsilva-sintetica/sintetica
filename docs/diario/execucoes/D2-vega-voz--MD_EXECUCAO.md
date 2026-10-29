# D2 · Voz do Vega — MD de execução

```
RETOMADA
Branch:     claude/vega-voz-bd00af (worktree vega-voz-bd00af) → main por fast-forward
Pedido:     "quero um whisper no meu chat do VEGA também, ou seja, posso falar com ele por voz" (Gabriel, 2026-10-29)
Estado:     código, testes e docs prontos; publicar (push na main) e conferir no ar
Próximo ato: push na main → conferir deploy Ready na Vercel → conferir microfone, onda, "Ouvir" e "Voz" em
            https://sintetica-painel-olive.vercel.app (/chat, Vega flutuante, /vega → Preferências)
```

## Ler / Touch / Do not touch
- **Ler:** `painel/contratos/10_vega_personagem_e_voz.md` (voz), `features/chat/`, `components/vega/VegaFlutuante.tsx`, `lib/sons.ts`, `packages/vega/src/`.
- **Touch:** `apps/painel/lib/voz.ts`, `lib/use-ditado.ts`, `lib/bff/transcrever.ts`, `app/api/voz/transcrever/`, `components/voz/`, `features/chat/ChatReal.tsx`, `ChatComposer.tsx`, `ChatMessageItem.tsx`, `chat.module.css`, `components/vega/VegaFlutuante.tsx` (+ css), `app/(painel)/vega/vega-pagina.tsx`, `lib/sons.ts`, `packages/vega/src/` (estado `ouvindo`), docs.
- **Do not touch:** `features/agentes/` (frota, outra sessão), `services/` (a API Rust não muda: a rota de transcrição ficou no BFF).

## Tópicos
1. **Conferir a documentação da API do Claude (feito).** Skill `claude-api`: a Messages API recebe texto, imagem e documento; não recebe áudio, não transcreve e não fala. Logo, a voz é do navegador.
2. **Chave do Gemini na Vercel (feito).** `GEMINI_API_KEY` (camada gratuita, criada pelo Gabriel) posta no projeto `sintetica-painel` (production e preview, criptografada) pela API da Vercel com o `VERCEL_TOKEN` do `~/.sintetica/painel-prod.env`. Nome registrado em `docs/ambiente/ENV_E_CHAVES.md`. O Fly não precisou: a rota ficou no Next.
3. **Modelos do Gemini testados com a chave (feito).** `gemini-2.5-flash` e `-lite` não aceitam usuário novo. `gemini-flash-lite-latest` (3.5 lite) responde em ~2 s; `gemini-flash-latest` (3.8) acerta mais, mas levou 20 a 85 s sob demanda alta. Ordem na rota: lite, depois flash.
4. **Estado `ouvindo` no `@painel/vega` (feito).** Tipos, máquina (prioridade 6,5: acima de esperando você, abaixo do erro; 60 s de prazo), rótulos, CSS (magenta, halo e brilho no ritmo de voz), contrato 10 e `painel-vega.md`.
5. **Ouvido (feito).** `lib/use-ditado.ts`: SpeechRecognition pt-BR com texto ao vivo; fallback MediaRecorder + `/api/voz/transcrever`; onda com o nível real do microfone (no celular, onda pela fala detectada, porque dividir o microfone trava o Android); sons `ouvir`/`ouvido` em `lib/sons.ts`.
6. **Voz (feito).** `lib/voz.ts`: `speechSynthesis` pt-BR, melhor voz primeiro, markdown limpo, trechos de frase, uma fala por vez no painel.
7. **Telas (feito).** Chat: microfone e "Voz" no compositor, "Ouvir" em cada resposta, leitura ao fim do turno. Vega flutuante: microfone no campo, faixa da onda, "Ouvir", "Voz" no topo. Página do Vega: cartão "A voz do Vega" (Seletor de voz, amostra, velocidade, ler tudo, enviar ao parar).
8. **Testes (feito).** `tests/unit/voz.test.tsx` (13) e o estado no pacote (`packages/vega` 64/64). Suíte inteira, typecheck e build do `apps/painel`: ver abaixo.
9. **Docs (feito).** `docs/integracoes/painel-chat.md` §7, READMEs de `lib/`, `lib/bff/`, `components/`, `components/voz/`.
10. **Publicar e conferir no ar:** pendente.

## Resultado dos testes
- `apps/painel`: `npm run typecheck` sem erro; `npx vitest run` 28 arquivos, 333 testes, todos passando; `npm run build` ok (rota `ƒ /api/voz/transcrever`).
- `packages/vega`: `npm test` 64/64 (inclui o estado `ouvindo`).
- Não testado em automático: microfone e fala de verdade (dependem do navegador e da permissão); conferência na tela publicada abaixo.
