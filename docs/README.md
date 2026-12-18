# docs/

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Documentação viva do painel A2A.

| Pasta | O que tem | MD |
|---|---|---|
| `ambiente/` | variáveis e chaves (só nomes), infraestrutura, registro de mudanças | `ambiente/README.md` |
| `arquitetura/` | ADRs 001 a 008 | `arquitetura/README.md` |
| `comercial/` | método de propostas e contratos, inventário e gerador dos modelos | `comercial/README.md` |
| `diario/` | MDs de execução por branch | `diario/README.md` |
| `integracoes/` | um MD por conexão externa | `integracoes/README.md` |

Outros lugares do repositório: `painel/` (plano mestre, contratos e prompts por branch), `a2a/` (conceito), `contexto/` (empresa e clientes), `processo/` (regras de execução), `continuidade/`.

Regras desta pasta: PT-BR; nenhum valor de segredo; toda pasta tem um MD de arquivos e conexões; variável nova entra em `ambiente/ENV_E_CHAVES.md` no mesmo tópico do código que a lê.
