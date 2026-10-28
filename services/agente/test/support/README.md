# test/support — apoio dos testes (sem custo)

| Arquivo | Para quê |
|---|---|
| `claude-falso.ts` | `ClaudeFalso`: respostas roteirizadas no lugar da API do Claude; grava cada chamada (parâmetros enviados) |
| `painel-falso.ts` | servidor HTTP falso da `painel-api` (`/v1/interno/*` e a rota do clique do usuário); grava requisições, pendências e comandos. Só dados da própria Sintetica |
| `cenario.ts` | monta dependências do laço com os dois falsos e coleta os eventos |
