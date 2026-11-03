# assets-src/videos-teste/abertos/resultados

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Arquivos desta pasta (R3):

- `comparacao.jpg`

Conexões: nenhuma própria; as do projeto estão em `docs/ambiente/MAPA_DAS_CONEXOES.md`.

Resultados da comparação de vídeos abertos no Colab (03/11/2026); contexto em `../README.md` e `agentes/colab/receitas/VIDEOS_ABERTOS.md`.

Arquivos desta pasta (R3):

- `comparacao.jpg`: primeiro, meio e último quadro de cada um dos 7 vídeos, lado a lado.
- `comparacao.json`: medidas de `scripts/pecas/comparar_videos.py` (SSIM primeiro/último, fundo preto, movimento da peça).
- `<peca>.resultado.json` (7): o que a receita `video_aberto.py` ou `wan_video.py` gravou na VM (tempos de difusão e de VAE, ladrilho, VRAM e RAM de pico).

Conexões: nenhuma própria; os MP4 estão no Drive `pecas-videos/abertos`.
