# Módulo de Projetos e Demandas (`features/projetos`)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Responsável pela visualização consolidada dos projetos da Sintetica, suas demandas filhas, progresso agregado e indicadores de saúde operacional (T1 da branch B2).

## Arquivos
- `types.ts` — Definições TypeScript alinhadas ao contrato SQL `painel.projects` e `painel.demands`.
- `fixtures.ts` — Conjunto inicial e seguro de projetos e demandas internas (sem referências a clientes).
- `useProjects.ts` — Hook com sincronização via BFF (`/api/projects`, `/api/demands`) e SSE (`useLiveStream`).
- `ProjectCard.tsx` — Cartão de projeto com indicador de saúde, progresso agregado e contagem de demandas.
- `ProjectDetailModal.tsx` — Modal com visão detalhada do projeto, repositório e lista de demandas.
- `ProjectList.tsx` — Lista completa com busca, filtros conceituais e estados vazios/carregando.
- `index.ts` — Ponto de exportação do módulo.

## Conexões
- Consome primitivos de `@painel/ui` (`Card`, `Badge`, `StatusDot`, `Dialog`, `Button`, `Skeleton`, `EmptyState`).
- Conecta-se ao fluxo de eventos em tempo real (`apps/painel/lib/use-live-stream.ts`).
