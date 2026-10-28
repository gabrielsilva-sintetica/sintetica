# ADR-005 — BFF: o navegador só fala com o domínio da Vercel

**Status:** adotada no plano mestre (decisão do arquiteto, sem pedido de confirmação). **Data:** 2026-10-28. **Origem:** D5.

## Contexto
A API Rust fica no Fly e a interface na Vercel. Se o navegador falasse direto com o Fly, seria preciso abrir CORS, usar cookie entre domínios e expor a URL interna.

## Decisão
- As rotas do Next.js repassam as chamadas para o Fly (padrão BFF). O navegador conhece **um domínio só**.
- A Vercel guarda `PAINEL_API_URL` e `PAINEL_PROXY_KEY` como env sensível; nenhuma variável `NEXT_PUBLIC_*` carrega segredo ou URL interna.
- Toda escrita confere o cabeçalho `Origin` (igual ao domínio do painel) e o cabeçalho próprio `X-Painel-CSRF`.
- CSP restrita com nonce, `X-Frame-Options: DENY`, `Referrer-Policy` e `Permissions-Policy`.

## Consequências
- Cookie seguro sem CORS aberto, e a URL do Fly fica escondida.
- Toda rota nova da API precisa de uma rota correspondente no BFF.
- Validação com Ajv acontece no servidor do Next, onde o `new Function` é permitido.
- O tempo real (ADR-008) também passa pelo BFF.
