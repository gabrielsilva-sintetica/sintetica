# `lib/universo/` — o motor compartilhado dos ambientes criativos

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Contrato completo: `docs/integracoes/universo.md`. Aqui só há conta pura e componentes sem dado de tela (nada importa `features/`).

| Arquivo | O que faz |
|---|---|
| `camera.ts` | a câmera (mundo ↔ tela, zoom sob o ponteiro, arrastar, enquadrar, voo suave `aproximar`, `rampa`); veio de `features/spider/mapa/camera.ts`, que agora só repassa |
| `Retratil.tsx` + `retratil.module.css` | grupo de controles que recolhe, estado lembrado em `localStorage` (prefixo e classes por tela); o do mapa é um invólucro com o prefixo antigo |
| `tipos.ts` | `AmbienteHandle`, `ChaveDeDado`, `Portal`, `AMBIENTES`, nomes e tipos dos eventos de viagem (`universo:viajar`, `universo:aproximando`) |
| `portais.ts` | `montarPortais`: só onde o dado existe nos dois ambientes; `portaisDoAmbiente`, `portalDoDado` |
| `viagem.ts` | os limites da travessia (36% para entrar, 14% do menor lado para sair…), `aproximacaoDoAmbiente`, `deveSair`, `cenaDaViagem` (a coreografia) |

Testes: `tests/unit/universo.test.ts`. A página que usa tudo isto: `features/universo/`.
