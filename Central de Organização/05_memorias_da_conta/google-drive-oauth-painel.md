---
name: google-drive-oauth-painel
description: "Estado do OAuth do Google Drive do painel (projeto Google Cloud, conta, onde ficam as variáveis) e o cuidado com pastas de clientes no mesmo Drive"
metadata:
  node_type: memory
  type: reference
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-28T20:41:41.443Z
---

Configurado em 2026-10-28 (branch B6, painel A2A):
- Conta Google: `silva.gab.music539@gmail.com` (consumidor, sem organização; o Drive tem ~711 GB de 5,5 TB). Projeto Google Cloud `sintetica-painel-a2a`, Drive API ativada.
- Tela de permissão: tipo Externo, app "Painel A2A Sintetica", **em produção, sem verificação e sem logo** (subir logo exigiria verificação do Google). Escopo `https://www.googleapis.com/auth/drive` (restrito). O consentimento mostra "app não verificado" (vale até 100 usuários). Página inicial `https://www.sinteticasolutions.com.br`; domínio autorizado `sinteticasolutions.com.br`. O site ainda não tem páginas de privacidade nem termos (404).
- Cliente OAuth "Drive CLI Painel" (aplicativo para computador). `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET` e `GOOGLE_DRIVE_REFRESH_TOKEN` estão em `C:\Users\Gabriel\.sintetica\painel-drive-b6.env.local` e no `painel-prod.env` da mesma pasta (fora do Git; o worktree da B6 saiu na limpeza de 2026-10-28). No Fly já estão como segredos. Reemitir token: script `drive_oauth_local.py` (estava no scratchpad da sessão; a B6 pode adotar).
- O Drive dessa conta tem **pastas de clientes** na raiz (DOIZ, FENSOR, FAENOL, São José Viagens, Veluna…). O escopo `drive` enxerga tudo.

**Why:** o painel é só da Sintetica e não pode misturar clientes (ver [[nao-misturar-clientes-no-painel]]).
**How to apply:** o conector do Drive (B6) deve operar só dentro de uma pasta raiz permitida (ex.: `SINTETICA SOLUTIONS › painel-a2a`, criada só com OK do Gabriel) e recusar qualquer ID fora dela. Relacionado: [[contas-fly-vercel-colab]], [[painel-plano-de-construcao]].

**Decisão do Gabriel (03/11/2026):** o refresh token do Drive ser da conta pessoal (silva.gab.music539@gmail.com) é intencional ("é pra ser minha conta pessoal mesmo"). Não apontar como pendência nem risco; os bots não precisam avisar sobre isso.
