# features/guia — o Guia do painel (`/guia`)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

A tela que explica o painel a quem nunca o viu: tour de cada tela do menu, como ler cada visualização criativa, como a plataforma funciona, atalhos, o que há de novo e o que está em construção. Item "Guia" na seção Painel do menu (`packages/ui/src/lib/nav.ts`), para todos os usuários (o foco `crm` também o vê).

## Arquivos
| Arquivo | Para quê |
|---|---|
| `GuiaPagina.tsx`, `guia.module.css` | a tela: busca (sem acento, todos os termos; `/` foca), índice lateral (gaveta "Índice" no celular) com a seção em foco, cartões de tela e de tópico |
| `TourNaTela.tsx` | o tour sobre a tela real: "Ver na tela" leva a `<rota>?guia=<id>` e este cartão, montado em `app/(painel)/layout.tsx`, mostra os passos por cima; fechar tira o parâmetro |
| `dados.ts` | junta os arquivos de `conteudo/`, ordena o tour pelas seções do menu e oferece a busca |
| `types.ts` | formatos dos dados |
| `conteudo/telas-*.ts` | uma explicação por tela do menu (`id` = id do item de `NAV_ITEMS`) |
| `conteudo/visualizacao-*.ts` | uma por visualização: galáxia, mapa do Spider, Universo, carta comercial, transições e trilha |
| `conteudo/plataforma-*.ts` | uma por assunto da plataforma (Vega, frota, fila da VPS, Spider, Distilla, Edwin, Central, Clientes/CRM, WhatsApp, propostas, cofre, custos, apps) |
| `conteudo/em-construcao.ts`, `novidades.ts`, `atalhos.ts` | o que falta, o que há de novo, os atalhos que existem |

## Como atualizar a cada versão
1. Tela nova no menu: acrescente a explicação em um `conteudo/telas-*.ts`. O teste `tests/unit/guia.test.ts` falha se um item do menu ficar sem ela.
2. Visualização ou assunto novo: arquivo novo em `conteudo/` e entrada em `dados.ts`.
3. Linha nova em `novidades.ts`; revise `em-construcao.ts` contra os MDs `docs/diario/execucoes/*--MD_EXECUCAO.md`.
Cada item traz o campo `fonte`; só escreva o que existe de verdade.

## Conexões
`packages/ui/src/lib/nav.ts` (menu e foco), `packages/ui/src/components/shell/AppShell.tsx` (atalho `g h`), `lib/trilha-areas.ts` (música da área "arquivo"), `docs/diario/execucoes/GUIA-tutorial--MD_EXECUCAO.md`.
