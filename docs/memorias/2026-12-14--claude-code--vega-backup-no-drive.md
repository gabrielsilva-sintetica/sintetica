# Backup do VEGA no Google Drive (14/12/2026)

- Pasta `VEGA Backup` na conta silva.gab.music539@gmail.com: https://drive.google.com/drive/folders/1q1B522WKQS3ak5UeZyQDR_1mwLuBPEka
- 95 arquivos + `MANIFESTO.md` (o que há, como restaurar, o que ficou de fora) e `MD5SUMS.txt`; 11,35 GiB; conferido por `rclone check`.
- Segundo envio (a pedido): Vault (33), `painel.acessos` (49), secrets do Fly, variáveis da Vercel e Claude Platform. Rotinas dos Grok Bots (23 bots, 21 rotinas; as 18 da frota VEGA foram excluídas do grok.com em 16/12, as 3 da Franco ficaram) e SKILL.md das skills salvos em `07-servicos-externos/`; ficaram de fora os arquivos de apoio de 4 skills, as conversas dos bots e outras contas do Grok. `ANTHROPIC_API_KEY` responde 401.
- `aprendizado-frontend` está inteiro em `agentes/distilla` e marcado para exclusão (nada apagado).
- O banco tem também o schema `eco` (722 MB), salvo em dump à parte.
- Nada foi apagado nas origens e nada foi commitado.
