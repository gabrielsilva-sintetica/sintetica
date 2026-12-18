# Pasta 05 do Drive: cópias locais por empresa (scripts)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Mantêm a subpasta `05 Agentes e execução (cópias locais)` de cada empresa em `SINTETICA SOLUTIONS › Clientes|CRM › <EMPRESA>` com as últimas cópias dos arquivos locais úteis (JSON de agente, MDs de execução e de contexto), como pediu o Gabriel em 28/10 (memória `drive-pastas-com-copias-locais`). Credenciais: `~/.sintetica/painel-drive-b6.env.local` (nomes `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`; valores fora do Git).

- `gd.mjs`: cliente REST do Drive (token por refresh token).
- `sobe.mjs [--seco]`: sobe ou atualiza as cópias (idempotente: compara md5 e só grava o que mudou). A lista de arquivos e os ids das pastas estão no topo do arquivo; ajuste quando surgir arquivo novo.
- `indice.mjs`: acrescenta ao Doc `01 Índice de arquivos (gerado pelo agente)` da empresa a seção "adicionado em <data>" com os arquivos novos (não repete).

Estado em 02/11/2026: ÁUREA, IOCUS, K2CON e DOIZ ganharam os MDs de execução e de contexto novos; JSON de agentes (Via Permuta v13/v12/export 11, IOCUS MVP-1 (5), DOIZ v1/spec/v2) já eram as últimas versões; FENSOR sem novidades; as empresas do CRM sem material local não têm pasta 05.
