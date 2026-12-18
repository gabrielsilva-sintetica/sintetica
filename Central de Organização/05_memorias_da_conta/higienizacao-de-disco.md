---
name: higienizacao-de-disco
description: "Rotina de higienização de disco pedida pelo Gabriel (06/11): onde o peso se esconde e o que é seguro apagar"
metadata:
  node_type: memory
  type: project
  originSessionId: 2e6df571-3f06-4179-ab90-6a8f05f2e382
  modified: 2026-11-07T01:03:07.656Z
---

Gabriel chama de HIGIENIZAÇÃO a limpeza de disco em todos os repositórios de `C:\dev`: worktrees soltas, caches de Rust/Node/Docker. Em 06/11/2026 liberou 20,9 GB (55 → 76 GB livres). Relatório completo em `docs/memorias/2026-11-06--claude-code--higienizacao-de-disco.md`.

**Why:** o disco C: (477 GB) chegou a 55 GB livres. O peso estava em coisas regeneráveis.

**How to apply:**
- Primeiro olhar `%TEMP%\claude\*\*\tasks\*.output`: um loop de erro do Python gerou 5,1 GB.
- Worktree só sai se estiver limpa e com o HEAD num branch remoto, e sem processo vivo (`Get-CimInstance Win32_Process` filtrando o caminho). Sobras sem `.git` conferir por hash (`git hash-object` + `git cat-file -e`) antes de apagar.
- Em PowerShell não nomear função `Rm` (colide com o alias); em Windows usar `cmd /c rd /s /q` e, se falhar por caminho longo, `robocopy vazio alvo /MIR`.
- Docker: `builder prune`, `image prune -a`, `volume prune` (só anônimos); volumes nomeados do Supabase do IOCUS e containers de Postgres de dev ficam. O `.vhdx` só encolhe com `Optimize-VHD -Mode Full` elevado: o agente roda `Start-Process powershell -Verb RunAs -Wait` com um .ps1 (wsl --shutdown + Optimize-VHD) e o Gabriel clica Sim no UAC. Feito em 06/11: 21,2 → 14,4 GB (total livre 83,7 GB).
- Não há pasta `target` de Rust em `C:\dev`; o cache de Rust é `~/.cargo/registry`.
- Cuidado: `Temp\claude` guarda scratchpads de sessões; só apagar o que tem mais de 5 dias.
