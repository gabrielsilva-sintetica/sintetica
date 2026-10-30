# Contrato: rádio da galáxia (versão 2)

> Ao chegar muito perto de um corpo da galáxia, ou ao clicar numa **nave** que leva informação de um ponto a outro, o painel toca o "rádio": falas curtas de personagens conversando, com conteúdo real "já traduzido" de gente para gente.
>
> Versão 2, de 2026-10-30, pedida pelo Gabriel depois de ouvir a primeira:
> - falas bem resumidas e humanas, em pt-BR e em inglês;
> - o diálogo das naves;
> - o Grok escrevendo os diálogos o tempo todo numa tabela própria.
>
> **Custo zero:** o texto sai do próprio Grok, e a voz do Gemini TTS no nível gratuito. Nada de crédito nem cartão.

## 1. Rotas (só leitura do banco)
| Rota | O que toca |
|---|---|
| `GET /v1/painel/radio/{slug}?minutes=5` | boletim do corpo: agente, bot de tarefa, bot central, ou `vega`, a estação do Vega. Sem boletim próprio na janela, toca a conversa de rota em que o corpo aparece |
| `GET /v1/painel/radio/rota/{projeto}?minutes=5` | o diálogo da nave do projeto: a estação do Vega ou um bot central com os bots do projeto |
| `GET /v1/interno/radio/…` | as mesmas, para o Vega |

- Pelo BFF: `/api/painel/radio/{slug}` e `/api/painel/radio/rota/{projeto}`.
- `minutes`: 1 a 60 (padrão 5).
- Erros: corpo ou projeto desconhecido → 404; `minutes` fora da faixa ou slug malformado → 422.
- Sem diálogo gravado na janela → **200** com `falas: []` e `novidade: false`.

## 2. Resposta
```json
{ "id": "…", "slug": "painel-a2a-testes-frota", "gerado_em": "2026-10-30T04:10:00Z", "proximo_em": "2026-10-30T04:15:00Z",
  "janela_min": 5, "novidade": true, "projeto": "painel-a2a", "autor": "grok-vega-chat",
  "resumo": "Testes da frota terminou a rodada 7.", "resumo_en": "Fleet tests finished round 7.",
  "de":   { "slug": "vega", "nome": "Vega", "papel": "vega" },
  "para": { "slug": "painel-a2a-testes-frota", "nome": "Testes da frota", "papel": "task_bot" },
  "falas": [
    { "quem": { "slug": "vega", "nome": "Vega", "papel": "vega" },
      "texto": "Testes da frota, como foi a rodada de hoje?", "texto_en": "Fleet tests, how did today's round go?" },
    { "quem": { "slug": "painel-a2a-testes-frota", "nome": "Testes da frota", "papel": "task_bot" },
      "texto": "Só a CLI do Cursor funcionou; o resto caiu com o Cursor.", "texto_en": "Only the Cursor CLI worked; the rest went down with Cursor." } ],
  "audio_url": "https://<supabase>/storage/v1/object/public/radio/<pasta>/<id>.wav", "audio_duracao_s": 7.9, "audio_url_en": null }
```
| Campo | O que é |
|---|---|
| `falas[]` | 0 a 4 falas; `texto` em pt-BR e `texto_en` em inglês, as duas com **até 110 caracteres**, sem link, markdown nem id; `quem` = `{slug, nome curto, papel}` |
| `de`, `para` | na rota: quem chamou e quem respondeu. No boletim, `de` é o corpo e `para` não vem |
| `novidade` | `true` = há diálogo na janela; `false` = nada gravado na janela (`falas: []`) |
| `proximo_em` | quando vale pedir de novo (`gerado_em` + 5 min) |
| `audio_url` | WAV em **pt-BR** (24 kHz, mono), em até 2 vozes. É gerado uma vez, na primeira leitura do diálogo, pelo Gemini TTS gratuito, e fica guardado. `null` quando não houve voz (cota ou erro): o front usa a voz do navegador **no idioma do texto** (`texto_en` com voz inglesa, `texto` com voz pt-BR) |
| `audio_url_en` | reservado (hoje `null`) |
| `autor` | o bot que escreveu (normalmente `grok-vega-chat`) |

## 3. Quem escreve: o Grok (VEGA Chat), a cada 5 minutos
1. `a2a radio pendentes --minutos 5` (função `painel.radio_pendentes`) devolve:
   - os **corpos** com tráfego novo (mensagem, evento ou execução) desde o último boletim;
   - as **rotas**: projetos com conversa entre o Vega ou os centrais e os bots do projeto.
   Cada item já vem com os dados reais e as `regras` de estilo.
2. O VEGA Chat escreve 2 a 4 falas por item: frase falada do dia a dia, nome curto do personagem, só fatos dos dados.
3. `a2a radio gravar --json '{…}'` (função `painel.radio_gravar`) valida e enxuga:
   - corta em 110 caracteres e tira link, markdown e id longo;
   - recusa fala sem `texto_en`;
   - troca o slug de `quem` pelo nome curto e pelo papel.
4. Tabela: `painel.radio_falas`, com `id, criado_em, projeto_slug, de_slug, para_slug, falas, resumo, resumo_en, fonte, autor, audio_url, audio_duracao_s, audio_url_en, audio_erro` e índices por `de_slug`, `para_slug`, `projeto_slug` e `criado_em`.

## 4. Voz
O modelo é o `gemini-2.5-flash-preview-tts` (`GEMINI_RADIO_VOZ`), com até 2 vozes: a de quem abre o diálogo e a do outro personagem (ou a do narrador, quando há mais de dois).
- Voz por papel: Vega Kore, Grok Machine Charon, Task Giver Puck, VEGA Chat Aoede, VEGA Retro Fenrir, bot de tarefa Orus, Gabriel Iapetus, agente Leda, narrador Zephyr.
- Uma tentativa por diálogo: se falhar, o erro fica em `audio_erro`, e a rota segue com `audio_url: null`.

## 5. Variáveis (só nomes)
`GEMINI_API_KEY`, `GEMINI_RADIO_VOZ` (opcional), `GEMINI_API_URL` (só testes), `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` (Storage). A `GEMINI_RADIO_MODELOS` era da versão 1 (texto gerado pela API) e deixou de ser usada.

## 6. Conexões
- Banco: migrations `20261030110000_painel_radio.sql` (bucket `radio`; `radio_transmissions` da versão 1, sem uso) e `20261030120000_painel_radio_falas.sql`.
- API: `services/painel-api/src/radio.rs` e `src/rotas/radio.rs`; teste em `tests/radio.rs`.
- CLI: `a2a radio pendentes|gravar` (1.5.0).
- Prompt do VEGA Chat: `agentes/grokbot/frota/03_PROMPT_VEGA_CHAT.md`; método: `00_METODO_DA_FROTA.md` 7b2.
- Front: a galáxia (`apps/painel/features/agentes/frota/**`), no chat do front.
