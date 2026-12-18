# @painel/ui — Sistema de Design Sintetica

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Sistema de design do painel A2A da Sintetica. Contém tokens (@layer), primitivos de interface, componentes de movimento, portas dos canvas do site v2 e casca do painel (AppShell, LiveFeed, ConfirmCard, KanbanColumn).

## Estrutura
- `src/styles/`: Tokens CSS e estilos globais em camadas (@layer).
- `src/lib/`: Utilitários de movimento e classes CSS (`cn`, `motion`).
- `src/components/primitives/`: Primitivos acessíveis de interface (Button, Input, Card, Badge, etc.).
- `src/components/canvas/`: Portes dos canvas generativos e de marca (SynthesisCanvas, LatticeCanvas, DotField, etc.).
- `src/components/shell/`: Componentes estruturais do painel (AppShell, LiveFeed, ConfirmCard, KanbanColumn). Navegação por seções (C2): `src/lib/nav.ts` (`NAV_SECTIONS`, `itemDaRota`, `secaoDaRota`, `itensDaSecao`) e `SectionTabs` (abas das subpáginas no topo de cada seção).
- `src/components/kit/`: Vitrine viva de todos os componentes (`KitShowcase`).

## Conexões
- Consumido por `apps/painel` e futuras extensões da interface.
- Implementa rigorosamente os tokens e regras do Contrato 09.
