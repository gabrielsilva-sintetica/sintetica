# 04_recursos/starter_kit/nextjs/app/api/contact — rota do formulário de contato

> Sobe para: [api/](../README.md).

| Item | O que é | Quando ler ou usar |
|---|---|---|
| [route.ts](route.ts) | `POST /api/contact`: valida no servidor (fonte da verdade), limita tamanho, rate limit simples em memória | ao trocar o envio por um serviço real; segredos só por variável de ambiente |

**Conexões:** validação compartilhada com o formulário em `../../../lib/contact.ts`; componente
`../../../components/ui/ContactForm.tsx`; guia de formulários: [tópico 23](../../../../../../03_conhecimento/topicos/23-formularios-e-upload.md).
