# APIs de mídia (vídeo, imagem, upscaling, áudio) — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** main (só documentação)

## 1. Estado em uma tela
Compilado pronto em `docs/integracoes/apis-de-midia-compilado.md`: catálogo da Higgsfield API com preços, vídeo, imagem, upscaling e áudio, acesso, conflitos de preço e ordem de contratação. Nenhuma chave criada, nenhuma compra feita.

## 2. Decisões e o porquê
- Gabriel quer sair do Higgsfield (app) para modelos fora de GPT, Grok e Gemini; só o Soul vale a pena (2026-10-30).
- Recomendação: fal.ai como agregador principal, Runway API como segundo (hoje roteia Kling, Seedance, Veo, Wan, Magnific com crédito único de US$ 0,01), Higgsfield API só para Soul e exclusivos.
- Regra de uso: rascunhar barato, finalizar caro.

## 3. O que aprendi
- Preço de IA em blog diverge; só `docs.dev.runwayml.com/guides/pricing`, ElevenLabs, Google, Topaz, Luma e Higgsfield foram lidos direto. Tudo marcado como [oficial] ou [terceiro] no MD.
- Higgsfield API: `Authorization: Key ID:SECRET`, base `https://api.higgsfield.ai`, status em `/requests/{id}/status`, arquivos por 7 dias, falha reembolsada.
- Variáveis previstas (só nomes): `FAL_KEY`, `RUNWAY_API_SECRET`, `HF_API_KEY_ID`, `HF_API_KEY_SECRET`, `ELEVENLABS_API_KEY`, `BFL_API_KEY`, `TOPAZ_API_KEY`, `BYTEPLUS_ARK_API_KEY`, `GEMINI_API_KEY`.

- Adicionado no mesmo dia: seção 6.1 (upscalers ByteDance: Video Upscaler e SeedVR2, via fal `fal-ai/bytedance-upscaler/upscale/video` e `fal-ai/seedvr/upscale/*`) e `docs/integracoes/recraft.md` (preços oficiais, limites 100 img/min, MCP `mcp.recraft.ai/mcp`, skill `recraft-api`, encaixe na Distilla). Variável nova: `RECRAFT_API_TOKEN`.

## 4. Como continuar
1. Conferir os conflitos da seção 9 do MD com uma geração de teste barata antes de orçar.
2. Quando o Gabriel pedir, criar as chaves pelo navegador e gravar no env local e no Fly (nunca no Git).
3. Aplicar o roteamento por necessidade no painel, na Veluna e no Prompt-Lens.

## 5. Pendências e riscos
- Veo 3.1 tem descontinuação anunciada para 2026-11-17 (fal); conferir o sucessor.
- Kling 4.0 com desconto até 2026-11-30.

## 6. Ligações
`docs/integracoes/apis-de-midia-compilado.md`, `docs/integracoes/geracao-de-midia.md`, `docs/ambiente/ENV_E_CHAVES.md`.
