# D2 · Voz do Vega — MD de execução

```
RETOMADA
Branch:     claude/vega-voz-bd00af (worktree vega-voz-bd00af) → main por fast-forward
Pedido:     "quero um whisper no meu chat do VEGA também, ou seja, posso falar com ele por voz" (Gabriel, 2026-10-29)
Estado:     no ar (main 67e25c7 + correção da transcrição), conferido em https://sintetica-painel-olive.vercel.app
Próximo ato: o Gabriel abre o Chat no Chrome ou no Edge, toca no microfone, permite o microfone e fala; se a
            frase sair errada, ver "Riscos" abaixo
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
10. **Publicado e conferido no ar (feito).** Push na main `67e25c7` (fast-forward de `46d8345`), deploy de Production da Vercel Ready. Conferido no navegador do Claude, logado no painel:
    - Chat: "Voz" e o microfone no compositor; tocar no microfone mostra o erro certo ("O navegador bloqueou o microfone…", porque o painel do navegador do Claude bloqueia captura) e o Vega fica vermelho por 2,5 s; "Ouvir" na resposta do Vega lê e vira "Parar".
    - Vega flutuante (Tarefas): microfone ao lado do enviar, "Voz" no topo. Com "Voz" ligada, mensagem de teste "Teste de voz do painel: responda só 'Ouvi você.'" → o Vega respondeu "Ouvi você." e a leitura começou sozinha em 3,6 s. (Ficou uma conversa "Vega · Tarefas" no Chat por causa do teste.) "Voz" desligada de novo.
    - Página do Vega → Preferências: cartão "A voz do Vega" com microfone, enviar ao parar, ler tudo, voz e velocidade.
    - Rota no ar: `POST /api/voz/transcrever` com a sessão respondeu 200 em ~2 s com a chave da Vercel.
11. **Correção achada no ar (feito).** Num áudio sem voz (tom de 440 Hz) o modelo leve **inventou uma frase** com as palavras da lista que o pedido levava. O pedido agora é neutro (sem lista nem contexto) e manda responder `[sem fala]`, que a rota devolve como texto vazio; testado direto no Gemini (tom → `[sem fala]` duas vezes) e no `voz.test.tsx` (14).

## Riscos
- O microfone de verdade não pôde ser testado aqui (o navegador do Claude bloqueia captura). O caminho do Chrome/Edge (reconhecimento do navegador) não passa pelo Gemini; o do Safari/iPhone passa.
- O modelo leve do Gemini erra mais em fala difícil; se errar muito, trocar a ordem em `MODELOS_DE_TRANSCRICAO` (o flash acerta mais, mas levou 20 a 85 s sob demanda alta em 2026-10-29).
- Camada gratuita do Gemini tem limite por minuto e por dia; passando dele a rota responde 502 com o motivo.

## Resultado dos testes
- `apps/painel`: `npm run typecheck` sem erro; `npx vitest run` 28 arquivos, 333 testes, todos passando; `npm run build` ok (rota `ƒ /api/voz/transcrever`).
- `packages/vega`: `npm test` 64/64 (inclui o estado `ouvindo`).
- Não testado em automático: microfone e fala de verdade (dependem do navegador e da permissão); conferência na tela publicada abaixo.
