# Cena de Entrada (Login)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Arquivos de animação e posters estáticos para a tela de autenticação do Painel A2A.

## Arquivos
- `login-lattice-loop.mp4` / `login-lattice-loop.webm`: Loop contínuo (8s) em 1080p desktop (≤ 2,5 MB).
- `login-lattice-loop-mobile.mp4` / `login-lattice-loop-mobile.webm`: Loop contínuo vertical para dispositivos móveis (720x1280).
- `login-lattice-poster.webp` / `login-lattice-poster.avif`: Poster de primeiro quadro para carregamento instantâneo.
- `login-lattice-mobile-poster.webp` / `login-lattice-mobile-poster.avif`: Poster mobile.

## Conexões
- Consumido pela rota `/login` do front-end (`apps/painel/app/login/page.tsx`): até 768 px de largura, o vídeo e o pôster mobile; acima disso, os de desktop.
- Registro fonte: `assets-src/painel/cena-login.json` e `cena-login-mobile.json`.
