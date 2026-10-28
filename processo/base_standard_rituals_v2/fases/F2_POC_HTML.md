# F2 — Prova de conceito em HTML

```
Fase:        F2
Quem:        um agente · pasta única
Automatizar: sim
Entrada:     00_OBJETIVOS + features poc:sim + 02_REGRAS
Saída:       poc-html/
Aprovação:   humano clica e diz “pode virar repo”
Pesquisado:  17/09/2026
```

## 1. Pasta (só esta)

```
poc-html/
  PASTA.md
  index.html
  styles.css
  app.js
  README.md
```

Abrir: arquivo no navegador ou `npx --yes serve poc-html`.

## 2. Proibido

- `create-next-app`, `cargo new`, Vercel, Supabase real
- `npm` de monorepo Next
- lint, git, “já deixa pronto para Next”

## 3. Permitido

JS vanilla. Mock em memória. Feio. Três arquivos.

## 4. Trabalho

1. Ler só F0 + features `poc: sim` + regras.
2. Criar a pasta e o PASTA.md.
3. Implementar o aceite clicável no README.
4. Parar. Pedir aprovação.

“Muda o fluxo X” = continua F2. “Pode virar repo” = F3a.

## 5. Pronto

Humano clicou o aceite escrito no F0.


---

## Passo a passo de pessoa

1. Windows+E -> pasta do projeto (ainda pode ser so uma pasta de trabalho, sem git).
2. Dentro, Nova pasta `poc-html`. Dois cliques.
3. Clique direito no vazio -> Novo -> Documento de Texto. Renomear para `index.html` (Windows avisa sobre extensao: Sim). Repetir para styles.css, app.js, README.md, PASTA.md.
   Se a extensao .txt ficar grudada: Exibir -> Extensoes de nome de arquivo (ligar) e corrigir o nome.
4. Clique direito em index.html -> Abrir com -> Bloco de Notas ou VS Code. Colar o HTML. Salvar Ctrl+S.
5. Para ver: clique direito index.html -> Abrir com -> Chrome. Ou arrastar o arquivo para uma aba do Chrome.
6. Cada mudanca: salvar no editor, no Chrome F5.
7. Nao precisa de Live Server. Nao rodar npm. Nao criar src/.
8. Quando o humano clicar o aceite do F0 e disser "pode virar repo": parar. F3a.
