# Chat "IOCUS Admin · Regressão de integrações (pagamento, telas × APIs, totem Avatar, NFC)" (onda 3, porta 3124)

## 1. Contexto
Você é um chat do Claude Code na VPS da Sintetica. Na branch `feat/admin-eventos` (worktree `/home/sintetica/build/iocus-admin/eventos2/wt-integracao`) o Admin da IOCUS Park foi reorganizado (Eventos em 6 páginas), checado e polido. Pedido do Gabriel (dono), na frase dele: "E testa sempre se mexeu em algo de rota de API ou integração ou qualquer coisa do tipo; e sempre testa as integrações de pagamento se ainda recebem dados normalmente, se toda tela recebe de onde deve de cada API, se as APIs do totem de Avatar continuam funcionais, se o NFC continua, etc". Você é o chat que **prova** isso, antes da publicação.

## 2. Fontes
`AGENTS.md` da raiz e `admin/AGENTS.md`; `admin/src/api/**` (toda chamada que o Admin faz); `backend/src/modules/**` (rotas e SPECs: `payments`, `parties`, `bookings`, `visits`, `checkins`, `wristbands`, `identity` e o que servir ao totem de Avatar: ache pela migration `*avatar_totem_slots_and_consent*` e por `grep -ri avatar backend app`); `NFC_CONTRACT.md`; `/home/sintetica/build/iocus-admin/bancada/LEIA.md`; `admin/e2e/bancada/` (varredura, comparar); `admin/docs/remodelagem/CHECKUP_2026-10-31.md`; `admin/docs/eventos/`.

## 3. Tarefas
A. **Contrato Admin × backend (toda tela recebe de onde deve).** Escreva `admin/e2e/contrato/rotas.mjs`: extrai de `admin/src/api/**` cada chamada (método + caminho + corpo/consulta quando dá) e de `backend/src/modules/**/router|handlers` (ou do OpenAPI que o backend gera, se houver) a tabela de rotas; compara. Saída `admin/docs/eventos/CONTRATO_ROTAS.md`: toda chamada do Admin tem rota no backend com o mesmo método; nenhuma chamada nova ou removida em relação à `main` publicada sem motivo (compare `git diff origin/main -- admin/src/api` e liste cada mudança). Depois, **toda tela** (as rotas de `admin/src/app/**/page.tsx`) abre na bancada e cada requisição que ela faz volta 2xx (ou o 4xx esperado por permissão/vazio), nenhuma 404/405/5xx, nenhuma tela mostrando "erro" ou vazia onde o banco tem dado de semente: use `varredura.mjs` e o relatório de requisições.
B. **Pagamentos recebem dados normalmente.** Na bancada (provedor simulado, sem chave real): venda no PDV em dinheiro, Pix simulado, cartão simulado; pagamento de festa (sinal e total, dinheiro e Pix); webhook de pagamento do provedor (simule o POST do webhook com a assinatura de teste da bancada, nos formatos Asaas e Pagar.me que o código aceita) → o pagamento muda de estado, a reserva e o financeiro refletem (Faturamentos, Financeiro, DRE, Resultados batem com o que foi pago, em centavos); reembolso; estorno; taxa. Rode `cargo test` dos módulos `payments` e `parties` (pagamentos, reembolsos) e confirme que passam como na `main`. Em **produção, só leitura e sem login**: as rotas de webhook existem e rejeitam sem assinatura (4xx, nunca 404/5xx), `GET /health` e `/ready` ok. **Nada de POST em produção.**
C. **Totem de Avatar.** Identifique as rotas e o fluxo do totem de Avatar (slots, consentimento, geração/retorno), exercite todas na bancada com chamadas HTTP reais (lista de slots, reserva do slot, consentimento, fluxo feliz e os erros esperados) e prove que respondem igual na `main` publicada (worktree temporária, porta 3125) e na sua branch. Registre as rotas e os resultados.
D. **NFC continua.** Suba o **agente fictício** (`admin/e2e/nfc/agente-ficticio.mjs`; se ainda não existir na sua branch, crie um mínimo que fale o protocolo do `NFC_CONTRACT.md` em `127.0.0.1:47811`: detectar, ler, gravar, erro, desconexão) e exercite `/wristbands` e `/nfc-test` e o vínculo de pulseira no PDV e no check-in: leitura, gravação, vínculo, erro, reconexão. `npm test` (testes de `src/lib/nfc` e `wristband-*`) e `cargo test` do `nfc-agent` e do módulo `wristbands`. O que exige leitor físico vai para a lista "conferir no balcão".
E. **Outras integrações**: e-mail/notificações (módulo `notifications`: fila e envio simulado), push, Supabase Auth (login, refresh, reset de senha só até abrir a tela), CORS da origem do Admin, permissões (um usuário sem permissão de Eventos não vê as páginas novas e recebe 403 nas chamadas), WhatsApp/links externos das telas.
F. **Achados na hora**: uma linha por achado em `/home/sintetica/build/iocus-admin/checkup/ACHADOS3.md` (`| hora UTC | gravidade | onde | o que acontece | prova | causado por esta entrega? |`), antes de seguir; para saber se é pré-existente, reproduza na `main` publicada. Causado por esta entrega ou trivial e seguro: corrija na branch (commit pequeno, `admin/docs/eventos/REGISTRO_regressao.md`), reproduza que ficou bom. Achado de backend: só registre.

## 4. Entrega
`admin/docs/eventos/REGRESSAO.md`: o que foi provado (tabelas de rotas, pagamentos, totem, NFC, integrações), os achados, o que ficou para conferir no balcão. `npx tsc --noEmit`, `npm test` e o `next build` verdes. Escreva `FIM` na última linha do `ACHADOS3.md`.

## 5. Painel (Vega)
A cada bloco: `node /home/sintetica/build/sintetica/agentes/grokbot/cli/bin/a2a.js progresso --current-step "Regressão: <bloco>" --state working --tool claude_code` (ambiente: `set -a; . ~/.a2a/env; set +a; export A2A_AGENT_SLUG=claude-code-vps`).

## 6. Fronteira
Produção só leitura e sem login. Escrita só na bancada local. Sem push e sem PR. Bancada compartilhada: não pare nem resete o Supabase e o backend da 8090.

## 7. Execução
Sem parar e sem perguntar.

## 8. Evitar
Marcar como ok o que não foi exercitado de verdade; mexer em backend além do registro de achados; criar trava, confirmação ou regra nova; usar chave real de pagamento.
