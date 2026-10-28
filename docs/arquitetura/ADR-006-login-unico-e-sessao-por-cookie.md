# ADR-006 — Login e senha únicos, sessão por cookie

**Status:** aceita (decisão do Gabriel: sem Google, sem e-mail). **Data:** 2026-10-28. **Origem:** D6 e contrato de segurança, seção 1.

## Contexto
O painel tem um único usuário humano hoje. Provedores de login e e-mail aumentam superfície e custo sem benefício agora. O K2CON usa Supabase Auth, mas o painel não precisa disso.

## Decisão
- **Uma linha** em `panel_users`, senha com **argon2id**, sem cadastro público, sem Google, sem e-mail.
- O primeiro usuário nasce de um comando de linha (`painel-api criar-usuario`) que pede a senha no terminal: ela nunca passa por arquivo, MD ou chat.
- Sessão: token aleatório de 256 bits em cookie `HttpOnly; Secure; SameSite=Lax; Path=/`, validade de 12 h com renovação. No banco fica só o **hash** do token. Logout apaga a sessão no servidor.
- Tentativas de login limitadas. Todo acesso e toda ação gravam em `audit_log`.

## Consequências
- Não há recuperação de senha por e-mail; como a senha é trocada fica para a branch da API (A3) definir, sem passar por arquivo, MD ou chat.
- Mais de um usuário humano exige nova decisão (e provavelmente novo ADR).
- `PAINEL_SESSION_SECRET` fica só no Fly (`fly secrets`).
- Mensagens de erro ao usuário em PT-BR e sem vazar detalhe interno.
