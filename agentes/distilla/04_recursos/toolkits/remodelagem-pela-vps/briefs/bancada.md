# Chat "IOCUS Admin · Bancada de teste" (onda 1)

Leia antes `/home/sintetica/build/iocus-admin/briefs/_comum.md` (o contexto e as regras de função valem para você também).

## 1. Papel
Você monta a bancada que prova que **nenhuma função parou**: o Admin rodando na VPS contra um backend e um Supabase **locais** com dado de semente, e um roteiro automático que abre todas as telas e faz as ações principais, antes (main) e depois (remodelagem).

## 2. Objetivo
Uma bancada reutilizável em `/home/sintetica/build/iocus-admin/bancada/`, com `LEIA.md` dizendo como subir, como rodar o roteiro contra qualquer worktree do Admin, e onde ficam as capturas.

## 3. Passos
1. Leia `INSTALACAO.md`, `README.md`, `docs/ambiente/` e os scripts `dev-*` do repositório (`/home/sintetica/build/iocus-admin/repo`, que é a `main`; **não** edite nem commite nele: faça `git worktree add ../bancada-wt -b feat/admin-remodelagem-bancada` a partir dele e trabalhe lá).
2. Suba o Supabase local (`npx supabase start` com o `supabase/config.toml` do repo; Docker existe na VPS; use portas que não colidam com nada que já roda na VPS) e aplique migrations e `seed.sql`.
3. Suba o backend Rust. Não há `cargo` na VPS: use Docker (`rust` oficial na versão do `rust-toolchain`/Dockerfile do backend, com cache de alvo num volume) ou instale o rustup no usuário. Variáveis do backend apontando para o Supabase local e provedores de pagamento simulados (o repo tem provedor simulado em dev). Nada de chave de produção.
4. Usuário de teste: use o que a semente cria ou crie um `super_admin` de teste no Supabase local; grave o login de teste em `bancada/.env.teste` (fora do Git).
5. Roteiro em Playwright (`npx playwright` com Chromium, instale só na bancada): login; visitar **todas** as rotas de `admin/src/app/**/page.tsx` (com ids de semente nas dinâmicas); por rota, capturar 1440, 768 e 375, claro e escuro na 1440; registrar erros de console, respostas HTTP >= 400 e texto "erro"; e fluxos-chave: abrir PDV e avançar os passos até antes de pagar, abrir diálogos de criar (ingresso, sala, reserva, cliente), buscar cliente, abrir check-in, trocar abas de resultados, exportar. Saída: `bancada/saidas/<rotulo>/` com `relatorio.json`, `relatorio.md` e as capturas.
6. Rode contra a `main` com rótulo `antes`. Commite na sua branch só o roteiro (ex.: `admin/e2e/bancada/` com o script e um README curto) e as instruções; nada de captura, segredo ou `node_modules`.

## 4. Fronteira
Você não muda nenhum arquivo de `admin/src`. Se a bancada achar erro que já existe na `main`, anote no relatório como "pré-existente".

Slug do MD de entrega: `bancada` (em `admin/docs/remodelagem/bancada.md` na sua branch). Ao terminar, deixe em `bancada/PRONTA` um arquivo vazio.
