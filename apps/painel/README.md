# apps/painel — Painel Web A2A Sintetica

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Aplicação Next.js 16 (App Router) que atua como casca de interface e BFF (Backend for Frontend) do Painel A2A da Sintetica.

## Arquivos e Estrutura
- `app/layout.tsx`: Layout raiz com importação dos tokens e estilos de `@painel/ui`.
- `app/login/`: Rota de login com cena de marca interativa, validação e bloqueio por tentativas.
- `app/(painel)/`: Rotas protegidas da área logada (centro de comando e layout estrutural).
- `app/api/`: BFF que realiza o proxy seguro e autenticado para a API Rust e rotas de sessão / stream SSE.
- `lib/`: Cliente de API tipado, autenticação de sessão e modo de demonstração (`PAINEL_MOCK`).
- `middleware.ts`: Proteção e redirecionamento de rotas com base em cookies de sessão `HttpOnly`.

## Conexões
- Consome o sistema de design `@painel/ui` via workspace local.
- Conecta-se à API Rust (`PAINEL_API_URL`) em produção, ou opera em modo de demonstração com fixtures em memória (`PAINEL_MOCK=1`).
