# Chat "IOCUS Admin · Integração e conferência" (onda 3)

Leia antes `/home/sintetica/build/iocus-admin/briefs/_comum.md` (inclusive o adendo de alto nível e registro).

## 1. Papel
Você está na worktree da branch `feat/admin-remodelagem`, onde o orquestrador já mesclou a Fundação, o Ateliê, os três chats de telas (Operação, Festas e Atendimento, Gestão e Resultados) e a Bancada. Você entrega o conjunto em alto nível, coeso, e prova que **nenhuma função parou**.

## 2. Passos
1. `git log --oneline origin/main..HEAD`, os MDs em `admin/docs/remodelagem/*.md` e `/home/sintetica/build/iocus-admin/REGISTRO_ORQUESTRADOR.md`. Se houver `/home/sintetica/build/iocus-admin/CONFLITOS.md`, mescle essas branches primeiro e resolva combinando os dois lados.
2. Traga a `main` mais nova: `git fetch origin main && git merge origin/main` (outras pessoas commitam no Admin todo dia). Função nova da `main` entra no visual novo.
3. Base: promova os "candidatos à base" repetidos; tire duplicação. Peças marcadas "pedido ao Ateliê" nos MDs: gere-as pelo método do brief do Ateliê (`/home/sintetica/build/iocus-admin/briefs/atelie.md`) e aplique.
4. **Polimento final em alto nível**, tela por tela, com a bancada aberta (capturas 1440/768/375, claro e escuro): mesma linguagem em tudo (cabeçalhos, espaçamento, tabelas, badges, vazios ilustrados, movimento), nada desalinhado, nada estourando em 375, contraste AA, foco visível, `prefers-reduced-motion`.
5. Verificação: `npx tsc --noEmit`, `npm test`, `npm run lint` (sem erro novo), `next build` (comando no comum). Bancada: roteiro com rótulo `depois` e comparação com `antes` (rotas, erros de console, HTTP >= 400, fluxos). Toda diferença de função é defeito: conserte e rode de novo até zerar.
6. **Registro de reversão**: junte todos os `admin/docs/remodelagem/REGISTRO_*.md` e o `REGISTRO_ORQUESTRADOR.md` em `admin/docs/remodelagem/REGISTRO_DE_MUDANCAS.md`, nesta ordem: (a) como voltar tudo (o commit da `main` de partida, o merge da remodelagem, `git revert -m 1 <merge>`; para a produção (Vercel, projeto iocus-admin-alpha, publica a main sozinha): Instant Rollback para o deploy anterior ao merge); (b) como voltar por área (cada branch de chat e seu merge); (c) a tabela completa de commits com arquivos e "como voltar".
7. Escreva `admin/docs/remodelagem/README.md`: resumo, tabela de todas as rotas com a conferência antes × depois, o que foi visto na bancada e o que só por código, e as capturas principais (caminho na VPS). Commite tudo.

## 3. Evitar
Push, PR e merge na `main` (o orquestrador e o Gabriel fazem). Apagar o trabalho de um chat para resolver conflito.

Slug do MD de entrega: `README`.
