# Cena de Entrada (Login)

Arquivos de animação e posters estáticos para a tela de autenticação do Painel A2A.

## Arquivos
- `login-lattice-loop.mp4` / `login-lattice-loop.webm`: Loop contínuo (8s) em 1080p desktop (≤ 2,5 MB).
- `login-lattice-loop-mobile.mp4` / `login-lattice-loop-mobile.webm`: Loop contínuo vertical para dispositivos móveis (720x1280).
- `login-lattice-poster.webp` / `login-lattice-poster.avif`: Poster de primeiro quadro para carregamento instantâneo.
- `login-lattice-mobile-poster.webp` / `login-lattice-mobile-poster.avif`: Poster mobile.

## Conexões
- Consumido pela rota `/login` do front-end (`apps/painel/app/login/page.tsx`): até 768 px de largura, o vídeo e o pôster mobile; acima disso, os de desktop.
- Registro fonte: `assets-src/painel/cena-login.json` e `cena-login-mobile.json`.
