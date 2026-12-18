# Voz do Vega — memória do agente

- **Data:** 2026-10-29 · **Agente:** claude-code · **Projeto/branch:** painel / `claude/vega-voz-bd00af` → main (D2)

## 1. Estado em uma tela
- No ar: microfone no compositor do Chat e no Vega flutuante, estado `ouvindo` do Vega, onda ao vivo, sons `ouvir`/`ouvido`, "Ouvir" em cada resposta, "Voz" (lê toda resposta ao fim do turno) e o cartão "A voz do Vega" em `/vega` → Preferências.
- Conferido no ar: telas, leitura em voz alta automática (o Vega respondeu e a fala começou sozinha) e a rota `/api/voz/transcrever` (200 em ~2 s).
- Não conferido: captura real do microfone (o navegador do Claude bloqueia). O Gabriel testa no Chrome/Edge.

## 2. Decisões e o porquê
- **A API do Claude não faz áudio** (Messages: texto, imagem, documento). Conferido na skill `claude-api`, não de memória. O Gabriel achava que fazia.
- **Nada pago** (regra do Gabriel, 2026-10-29): OpenAI sem crédito, Whisper fora. Ouvido = `SpeechRecognition` do navegador; reserva = gravação + Gemini camada gratuita; voz = `speechSynthesis`.
- Rota de transcrição no **Next (BFF)**, não na API Rust: sem deploy no Fly, chave só na Vercel.
- Enviar ao parar de falar: **ligado por padrão** (conversa por voz); desligável no cartão.
- Estado `ouvindo` no pacote `@painel/vega` com prioridade 6,5 (acima de esperando você, abaixo do erro).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- `gemini-2.5-flash` e `gemini-2.5-flash-lite` recusam usuário novo. `gemini-flash-lite-latest` ~2 s; `gemini-flash-latest` 20 a 85 s sob demanda alta. `thinkingLevel: minimal` não vale no flash.
- **Contexto no pedido faz o modelo leve inventar fala em áudio sem voz.** Pedido neutro + marca `[sem fala]` resolveu.
- Variável na Vercel sem a CLI (a CLI local é da Áurea): API REST `POST /v10/projects/$VERCEL_PROJECT_ID/env?teamId=$VERCEL_ORG_ID&upsert=true` com o `VERCEL_TOKEN` de `~/.sintetica/painel-prod.env`. Deploy conferido por `GET /v6/deployments?projectId=…&target=production`.
- Android: `continuous` repete frases e dividir o microfone com o `getUserMedia` trava; lá cada toque vale uma fala e a onda segue a fala detectada.
- Chrome corta falas longas: `trechosDaFala` divide em frases de até 220 caracteres.
- Variável: `GEMINI_API_KEY` (só o nome; valor em `~/.sintetica/painel-prod.env` e na Vercel).

## 4. Como continuar (próximos passos exatos)
1. Se a transcrição do Safari/iPhone errar muito: trocar a ordem em `apps/painel/lib/bff/transcrever.ts` (`MODELOS_DE_TRANSCRICAO`).
2. Voz neural melhor que a do navegador custaria dinheiro: só com ordem do Gabriel.

## 5. Pendências e riscos
- Camada gratuita do Gemini tem limite; passando, a rota responde 502 com o motivo.

## 6. Ligações
`docs/diario/execucoes/D2-vega-voz--MD_EXECUCAO.md`, `docs/integracoes/painel-chat.md` §7, `apps/painel/components/voz/README.md`, contrato 10. `[[painel-no-ar-e-vega]]`, `[[frota-do-grok]]`.
