# assets-src/videos-teste/abertos

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Peças e resultados da comparação de vídeos abertos no Colab (HunyuanVideo 1.5, LTX 2.5, Mochi 1 e Wan 2.2 de referência), 03/11/2026. Receita e números: `agentes/colab/receitas/VIDEOS_ABERTOS.md`. MD de execução: `docs/diario/execucoes/VIDA-videos-abertos-colab--MD_EXECUCAO.md`.

Arquivos desta pasta (R3):

- `gerar_pecas.py`: gera os `*.pecas.json` a partir de UM prompt PromptLens (8 blocos, "still animado" do Prompt-Lens); só o bloco de composição muda entre texto e imagem.
- `hunyuan15.pecas.json`, `mochi.pecas.json`, `ltx25.pecas.json`, `wan22.pecas.json`: as peças de cada modelo (um texto-para-vídeo e um imagem-para-vídeo; Mochi só texto).
- `resultados/`: `comparacao.jpg` (primeiro, meio e último quadro de cada vídeo), `comparacao.json` (medidas de `scripts/pecas/comparar_videos.py`) e um `<peca>.resultado.json` por peça (tempos, VRAM e RAM de pico).

Os MP4 não estão no Git: ficam no Drive `pecas-videos/abertos`. A imagem de entrada é `apps/painel/public/painel/galaxia/fontes/fundicao.jpg`.

Conexões: Colab (`agentes/colab`, pelo Grok) e Drive (`scripts/pecas/drive_subir.py`); as do projeto estão em `docs/ambiente/MAPA_DAS_CONEXOES.md`.
