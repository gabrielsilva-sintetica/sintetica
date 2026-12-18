# scripts/painel/ — publicar e testar o painel sem gastar token

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Script | O que faz |
|---|---|
| `publicar.sh` | Junta a `origin/main` (conflito em arquivo gerado, como a BASE do Vega, é resolvido sozinho), roda os testes, empurra para a `main` (Vercel) e, com `--fly`, publica no Fly e confere `/readyz`, a release e a tela. `--tudo` roda também API Rust e painel; `--sem-push` não envia. |
| `testar-local.sh` | Testes locais da área Proposta (agente, painel e API Rust). Sem rede, sem crédito de API. |

O teste no ar da área Proposta, sem modelo, é `docs/comercial/modelos/ferramentas/teste_no_ar.py`.
Conexões: `infra/deploy.sh`, `services/agente/`, `services/painel-api/`, `apps/painel/`. Variáveis (só nomes): `PAINEL_TESTE_DB`.
