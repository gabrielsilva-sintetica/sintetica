# Memória: chat do Vega com anexos e as opções da API do Claude (2026-10-30)

Chat do controle do painel (`feat/frota-galaxia`), pedido do Gabriel: "no chat do VEGA não consigo enviar anexos, preciso de todas as opções possíveis da API do Claude". Ele escolheu "fazer aqui".

## 1. O que ficou pronto
- **Anexos** no Chat e no Vega flutuante: clipe, arrastar e colar; até 20 por mensagem, 50 MB cada; progresso por arquivo; imagens e arquivos aparecem na mensagem e na conversa reaberta.
- **Caminho:** `POST /v1/painel/chat/anexos` assina a subida → navegador sobe direto no Storage (bucket público `anexos-vega`, criado por REST em 30/10) → a mensagem leva só as URLs → o agente monta os blocos do Claude (`services/agente/src/anexos.ts`).
- **Opções:** Web (pesquisa e leitura), Código (execução de código; liga sozinha com planilha, Word, zip...) e esforço de Automático a Máximo, lembradas no navegador.
- Testes: agente 151/151, painel-api ok, front 441/441 (inclui `tests/unit/anexos-do-chat.test.ts`).
- Commit `e66c34f` na `main`; Fly v34 a partir da `main`; Vercel pronta. Conferido no ar pela API: nota em markdown e imagem lidas pelo Vega (conversa "Teste de anexos (Claude Code)").

## 2. O que aprendi
- A Vercel corta o corpo em ~4,5 MB e o proxy do BFF lê o corpo como texto: arquivo nunca passa por lá; vai direto ao Storage com URL assinada.
- Com execução de código ligada, a web tem de ir nas variantes básicas (`20250305`/`20250910`); as de filtragem dinâmica já rodam código e não combinam.
- Histórico com bloco de ferramenta do servidor ou `container_upload` exige a ferramenta declarada de novo nos turnos seguintes (`ferramentasJaUsadas` no laço).

## 3. Como continuar
- Conferir a tela com o Gabriel logado: anexar um PDF, uma imagem colada e uma planilha; ligar Web e Código.
- Documentação: `docs/integracoes/painel-chat.md` §8, `agente.md` §15, `painel-api.md` (rota de anexos).
