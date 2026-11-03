# Pasta 05 do Drive: cópias locais por empresa (scripts)

Mantêm a subpasta `05 Agentes e execução (cópias locais)` de cada empresa em `SINTETICA SOLUTIONS › Clientes|CRM › <EMPRESA>` com as últimas cópias dos arquivos locais úteis (JSON de agente, MDs de execução e de contexto), como pediu o Gabriel em 28/10 (memória `drive-pastas-com-copias-locais`). Credenciais: `~/.sintetica/painel-drive-b6.env.local` (nomes `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`; valores fora do Git).

- `gd.mjs`: cliente REST do Drive (token por refresh token).
- `sobe.mjs [--seco]`: sobe ou atualiza as cópias (idempotente: compara md5 e só grava o que mudou). A lista de arquivos e os ids das pastas estão no topo do arquivo; ajuste quando surgir arquivo novo.
- `indice.mjs`: acrescenta ao Doc `01 Índice de arquivos (gerado pelo agente)` da empresa a seção "adicionado em <data>" com os arquivos novos (não repete).

Estado em 02/11/2026: ÁUREA, IOCUS, K2CON e DOIZ ganharam os MDs de execução e de contexto novos; JSON de agentes (Via Permuta v13/v12/export 11, IOCUS MVP-1 (5), DOIZ v1/spec/v2) já eram as últimas versões; FENSOR sem novidades; as empresas do CRM sem material local não têm pasta 05.
