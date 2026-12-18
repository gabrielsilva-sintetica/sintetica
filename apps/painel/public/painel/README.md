# Ativos Visuais do Painel A2A (Sintetica)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Pasta contendo os arquivos finais estáticos e dinâmicos de alta fidelidade compilados para a interface web do Painel A2A (branch `assets/painel-identidade-4k`).

## Estrutura
- `login/`: Vídeos e posters da tela de entrada/login em 16:9 e 9:16 (mobile).
- `agent/`: Núcleo interativo do agente com fundo transparente em 3 estados (idle, thinking, dispatching).
- `textures/`: Grão, ruído, grades geométricas em SVG e iluminação atmosférica.
- `icons/`: Ícones em SVG minimalistas de agentes (8), status (6) e rotas (6).
- `illustrations/`: Ilustrações vetoriais geométricas para estados vazios e erros (6).
- `brand/`: Emblema oficial, favicons e imagem de compartilhamento Open Graph.
- `vega/`: Ativos do Vega (B8): camadas da Visão, sprites de luz, loops em vídeo e texturas. Inventário próprio em `vega/README.md`.
- `MANIFEST.md`: Inventário detalhado com tamanho, uso e descrição de cada arquivo.

## Conexões
- Consumido por: `apps/painel` (branches A5, B1, B2, B3).
- Metadados e prompts fonte: `assets-src/painel/*.json`.
- Guia de integração: `docs/integracoes/assets-painel.md`.
