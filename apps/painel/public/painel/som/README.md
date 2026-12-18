# `public/painel/som/` — trilhas da plataforma

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Música gerada no Gemini (Lyria RealTime, `models/lyria-realtime-exp`, plano gratuito da `GEMINI_API_KEY`, sem cobrança) por `scripts/pecas/musica_lyria.py` e finalizada por `scripts/pecas/trilha.sh` (nível −20 LUFS, AAC 112 kbps). O universo: o futuro de um mundo de videogame no meio do espaço. Toca por `lib/trilha.ts` (`components/sons/Trilha.tsx`). WAV originais em `C:\dev\_painel_assets_originais\som\` (fora do Git). Descritor: `assets-src/som/trilhas.json`.

| Arquivo | O que é | Duração |
|---|---|---|
| `cantina.m4a` | Cantina da nave: jazz-funk lounge, Rhodes, baixo acústico, percussão alienígena | 160 s |
| `hangar.m4a` | Hangar lo-fi: chillhop com melodia de chip 8 bits e servos ao longe | 150 s |
| `hiperespaco.m4a` | Cruzeiro no hiperespaço: synthwave calmo, arpejo analógico | 150 s |
| `ponte.m4a` | Ponte no turno da noite: eletrônica ambiente, sinos FM, bipes de computador | 150 s |
| `fliperama.m4a` | Fliperama orbital: chiptune funk relaxado, baixo slap | 150 s |
| `galaxia.m4a` | Tema da galáxia (página inicial): orquestra e sintetizadores, coro celeste, mapa de mundo de videogame; em repetição sem emenda | 144 s |

## Mais 4 horas de trilha (2026-10-30)

Para nunca repetir uma música em menos de 4 horas, 48 faixas novas de 5 minutos (12 estilos × 4 variações: cantina, hangar, hiperespaço, ponte, fliperama, bossa estelar, deriva na nebulosa, estação dub, cidade orbital, viagem longa, porão de carga, lounge de vapor) ficam **fora desta pasta**: no bucket público `trilhas` do Supabase Storage, com cache de 1 ano no navegador. A lista (id, nome, endereço, duração) é `apps/painel/lib/trilhas-geradas.json`, gerada por `scripts/pecas/musica_em_lote.py`. O tocador (`lib/trilha.ts`) sorteia só entre as que não tocaram nas últimas 4 horas no aparelho.
