# Vídeos grátis e Wan: MD de execução

- **Chat:** `videos-gratis-wan` (iniciado pelo chat `propostas-sintetica`/`galaxia-posicoes` a pedido do Gabriel, 2026-10-31). **Branch:** `claude/videos-gratis-wan-1cdfbf`.
- **Pedido (palavras do Gabriel):** estudar workers gratuitos e geradores de navegador, baixar o Wan 2.2 numa VM do Colab para as animações simples e estáticas, usar o Omni para as complexas, e salvar o que funcionar para a Spider e os demais chats. Nada de compra de API.
- **Entregáveis:** `docs/integracoes/videos-gratis-e-wan.md` (continuidade), `scripts/pecas/wan_colab.sh` + `wan_colab_vm.py` (+ README da pasta), exemplos em `assets-src/videos-teste/`, avisos aos chats.

## Linha do tempo
1. Lidos: processo, `painel-vms-e-workers.md`, `colab.md`, `pecas-visuais.md`, `apis-de-midia-compilado.md`. Achado: o CLI `colab` do WSL já está logado (267 CU, T4 a ~1,57 CU/h) e cria VM por comando.
2. Sessão T4 high-mem criada (`wan-teste`); T1 a T3 falharam por `ftfy` (ver MD de continuidade, T1-T3).
3. Omni no navegador testado ponta a ponta (T5): vídeo 1280x720, 10 s, com naves entrando e saindo; alfa gerado e conferido.
4. VPS e `agy` verificados (T6); DeepSeek e Wan Create exigem login (T7).
5. (em andamento) Wan 2.2 5B na T4: tempo, VRAM, loop.

## Estado
Ver `docs/integracoes/videos-gratis-e-wan.md` §9. Sessão do Colab `wan-teste` aberta durante os testes; **desligar ao fim** (`colab stop -s wan-teste`).
