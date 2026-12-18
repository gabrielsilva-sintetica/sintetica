# 04_recursos/starter_kit/nextjs/lib — configuração e lógica sem interface

> Sobe para: [kit Next.js](../README.md).

| Item | O que é | Quando ler ou usar |
|---|---|---|
| [site.ts](site.ts) | configuração central: marca, textos globais, navegação; URL base de `NEXT_PUBLIC_SITE_URL` | primeiro arquivo a trocar num projeto novo |
| [contact.ts](contact.ts) | regras de validação do contato, compartilhadas entre cliente e servidor (o servidor é a fonte da verdade) | ao mudar campos do formulário |
| [dotField.ts](dotField.ts) | campo de pontos sem React, carregado sob demanda por `DotField.tsx` | ajuste do efeito |
| [useReveal.ts](useReveal.ts) | hook do revelar ao rolar | usado por `Reveal.tsx` |

**Conexões:** lido por `../app/` e `../components/`. Variáveis de ambiente documentadas no [README do kit](../README.md).
