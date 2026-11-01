# `apps/painel/components/` — peças de interface do painel que não são de uma tela só

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Pasta | O que tem |
|---|---|
| `vega/` | O Vega nas telas: `IconeDoAgente` / `IconeDoEstado` (ícones do A6 pintados por máscara), `VazioDesenhado` (estados vazios com as ilustrações do A6), `PalcoDoAgente` (núcleo animado no chat), `useVegaDoChat` (liga o turno do chat ao humor do Vega), o estilo `vega-no-painel.module.css` e o **`VegaFlutuante`** (botão do Vega em todas as telas, menos o Chat: abre a mesma conversa do Chat já com a tela atual e o card aberto, registrado pelas telas com `useFocoDoVega` de `lib/foco-do-vega.ts`; sugestões, mudo dos sons e "Abrir no Chat"; desde a D1 também a **conversa focada num agente da frota do Grok**: o evento `falarComAgente` abre conversa nova com o foco, o Vega leva os pedidos pelo bot que hospeda o agente e as respostas dele entram na conversa ao vivo) |
| `voz/` | A voz do Vega (D2): `Voz.tsx` (microfone com o estado "ouvindo", onda ao vivo, faixa do ditado, "Ouvir" em cada resposta, botão "Voz" que lê toda resposta) e `CartaoDaVoz` (preferências na página do Vega). Usados no compositor do Chat e no Vega flutuante. Ver `voz/README.md` |
| `avisos/` | `AvisoDeAtualizacao` (layout do painel): faixa do VEGA Retro em todas as telas. "Atualização em andamento" enquanto o Vega ou o painel são atualizados; "Atualização publicada" recarrega o painel sozinho em 10 s (botão "Atualizar agora"); "falhou" em vermelho. Lê `GET notices` e o canal ao vivo `notice`. Ver `avisos/README.md` |
| `pecas/` | Peças visuais geradas por IA para qualquer tela: `catalogo.ts` (catálogo único: imagem parada, loop, gerador, marcas do Vega) e `PecaNoSvg` (loop WebM com alfa ou imagem parada, pausa fora da tela, movimento reduzido). Peça nova entra só no catálogo. Ver `pecas/README.md` e `docs/integracoes/pecas-visuais.md` |
| `pwa/` | O painel como aplicativo instalado: `PwaDoPainel` (service worker, evento de instalação e cartão "Instale o Painel A2A" no celular e no tablet). Ver `pwa/README.md` |

Componentes de uma tela só ficam em `features/<tela>/`; primitivos e casca ficam em `packages/ui`.
| `sons/` | `SonsDaPlataforma` (layout raiz): liga os sons de `lib/sons.ts` (videogame + espaço, sintetizados) a cliques, troca de tela, diálogos, avisos e pedidos das telas (`pedirSom`); `Trilha.tsx`: a música da plataforma (trilhas do Gemini se revezando, tema próprio na galáxia) e o controle no cabeçalho. Ver `sons/README.md` |
