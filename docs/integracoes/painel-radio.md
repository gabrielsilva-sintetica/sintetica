# Contrato: rádio da galáxia

> Ao chegar muito perto de um corpo da galáxia (agente, bot de tarefa, bot central ou a estação do Vega), o painel toca o "rádio" dele: o resumo executivo dos últimos minutos e a conversa entre os personagens reais, no estilo de rádio de operação espacial. Pedido do Gabriel em 2026-10-30. Backend no ar na branch `claude/radio-da-frota`. **Custo zero:** só o nível gratuito da `GEMINI_API_KEY`, nada de crédito nem cartão.

## 1. Rota
| Rota | Para quê |
|---|---|
| `GET /v1/painel/radio/{slug}?minutes=5` | interface (pelo BFF: `/api/painel/radio/{slug}`) |
| `GET /v1/interno/radio/{slug}?minutes=5` | o Vega |

- `slug`: o slug de qualquer agente da frota (bot central, bot de tarefa, agente hospedado, worker), ou `vega` para a estação do Vega (o sol).
- `minutes`: janela de 1 a 60 minutos (padrão 5).
- Erros: slug desconhecido → 404; `minutes` fora de 1..60 ou slug malformado → 422.

## 2. Resposta
```json
{ "slug": "painel-a2a-testes-frota",
  "gerado_em": "2026-10-30T03:30:00Z", "proximo_em": "2026-10-30T03:35:00Z", "janela_min": 5,
  "novidade": true,
  "resumo": "Testes da frota registrou a VM e respondeu ao Vega.",
  "falas": [
    { "quem": { "slug": "painel-a2a-testes-frota", "nome": "Testes da frota", "papel": "task_bot" },
      "texto": "Estação Testes da frota para Vega, VM registrada, câmbio." },
    { "quem": { "slug": "vega", "nome": "Vega", "papel": "vega" }, "texto": "Vega na escuta, recebido." } ],
  "audio_url": "https://<supabase>/storage/v1/object/public/radio/<slug>/<id>.wav",
  "audio_duracao_s": 8.5,
  "modelo": "gemini-3.5-flash-lite" }
```
| Campo | O que é |
|---|---|
| `novidade` | `true` = transmissão nova desta janela; `false` = nada mudou desde a última (o front pode tocar de novo ou só mostrar o texto) |
| `proximo_em` | quando vale pedir de novo (`gerado_em` + 5 min). Antes disso, a rota devolve a mesma transmissão (cache) |
| `resumo` | 1 a 2 frases executivas: o que o corpo fez e está fazendo agora |
| `falas` | 0 a 6 falas; `quem` traz `slug`, `nome` real e `papel` (`vega`, `machine`, `task_giver`, `vega_chat`, `vega_retro`, `task_bot`, `legacy`, `hosted`, `humano`…) |
| `audio_url` | WAV público (PCM 16 bits, 24 kHz, mono) com as falas em até 2 vozes. `null` quando não houve áudio (sem falas, cota gratuita acabou ou erro): use a voz do navegador com `falas` |
| `audio_duracao_s` | duração do áudio (s) ou `null` |
| `modelo` | modelo de texto usado; `sem_ia` = transmissão montada direto dos dados (Gemini fora ou sem chave) |

## 3. Como é gerado
1. **Cache:** se há transmissão do slug com menos de 5 min, ela volta como está.
2. **Dados reais** (`painel.radio_contexto`), só da janela:
   - eventos, execuções, mensagens de e para o corpo e para os agentes que ele hospeda;
   - comandos e packets;
   - no Vega, também os avisos do painel e toda a conversa com a frota.
   Cada participante vem com nome e papel, e links são trocados por "[link]".
3. **Sem tráfego, ou o mesmo conteúdo da última:** volta a última transmissão com `novidade: false`, sem gerar de novo. Se nunca houve, volta "Sem tráfego de rádio de X nos últimos N minutos".
4. **Texto:** Gemini `gemini-3.5-flash-lite`, com o `gemini-3.5-flash` de reserva (`GEMINI_RADIO_MODELOS`).
   - Sai em JSON obrigatório: `resumo` e `falas`, e `quem` só aceita os slugs dos participantes reais.
   - O prompt de "rádio da frota" segue estas regras: PT-BR, frases curtas de chamada e resposta, só fatos dos dados, nada de URL, id longo ou segredo.
5. **Voz:** `gemini-2.5-flash-preview-tts` (`GEMINI_RADIO_VOZ`), com até 2 vozes.
   - Uma voz é a do corpo. A outra é a do outro personagem principal ou, quando há mais de dois personagens, a do narrador.
   - Voz por papel: Vega Kore, Grok Machine Charon, Task Giver Puck, VEGA Chat Aoede, VEGA Retro Fenrir, bot de tarefa Orus, Gabriel Iapetus, agente Leda, narrador Zephyr.
6. **Áudio:** WAV no bucket público `radio` do Storage do Supabase (`radio/<slug>/<id>.wav`).
7. **Falhas:** Gemini fora → `modelo: "sem_ia"`, com as últimas mensagens como falas. Voz fora → `audio_url: null`. Nenhuma das duas derruba a rota.

## 4. Variáveis (só nomes)
`GEMINI_API_KEY` (já no Fly), `GEMINI_RADIO_MODELOS` e `GEMINI_RADIO_VOZ` (opcionais; padrões acima), `GEMINI_API_URL` (só testes), `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` (ou `SUPABASE_URL` e `SUPABASE_SERVICE_KEY`) para o Storage.

## 5. Conexões
- Banco: migration `20261030110000_painel_radio.sql` (`radio_contexto`, `radio_transmissions`, bucket `radio`).
- API: `services/painel-api/src/radio.rs` e `src/rotas/radio.rs`.
- Teste: `services/painel-api/tests/radio.rs`, com Gemini e Storage falsos.
- Front: a galáxia (`apps/painel/features/agentes/frota/**`) pede só para o corpo em que o Gabriel chegou muito perto.
