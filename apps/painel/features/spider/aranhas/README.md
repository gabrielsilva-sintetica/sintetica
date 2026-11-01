# `features/spider/aranhas/` — as aranhas do Spider (fonte única)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Galáxia viva, frente 6 (31/10/2026). Pedido do Gabriel: "tem que ter os spiders também na galáxia viva! Pensa como fazer isso e conectar eles com a estação de spiders deles". Depois: "aproveita esse nível de melhorias para aplicar no próprio Mapa do Spider" e "essas aranhas têm que ter designs diferentes e mais legais, com animações lógicas em cada caso. Se elas estão interagindo com algo, temos que ver de fato interação!".

O mapa da `/spider` (`../mapa/aranhas.ts`) e a galáxia (`../../agentes/frota/AranhasDaGalaxia.tsx`) leem daqui. Por isso mostram as mesmas aranhas, com o mesmo dado, o mesmo desenho e o mesmo gesto. Nada aqui sabe de geometria de tela.

| Arquivo | O que faz |
|---|---|
| `casos.ts` | **A tripulação.** Uma aranha por caso aberto em `painel.spider_casos`, a mais grave primeiro (conserto em curso, alerta, aviso, info; depois as repetições). `moduloDoCheck` diz qual programa do Spider achou o caso, pelo nome do check como está em `services/spider/src` e nas migrations: ronda, sondas, auditor, caça, capacidade, conserto ou ciclo. `acaoDoCaso` dá a ação: soldar (`em_ia` ou proposta de conserto), capturar (alerta), inspecionar (aviso) ou tecer (info). `alvoDoCaso` liga o texto do alvo a um corpo: agente (pelo slug ou pelo nome de exibição), projeto com seção, serviço da sede, sede (máquina, worktree, VPS) ou Vega (tabelas, prompts, BASE, cache). `casosRenovados` diz quando o rádio pulsa (a varredura viu o caso de novo). |
| `quem.ts` | Quem vira aranha de agente (atividade nos logs, tarefa em execução, agente ocupado) e a fila do Spider mestre (casos abertos, nós presos, quem mais erra). |
| `mudancas.ts` | O que mudou de verdade entre duas leituras (tarefa ou nó): é isso que despacha a aranha no mapa. |
| `ronda.ts` | A volta de varredura: ordem horária em volta da estação, no ritmo da última ronda real da VPS (`teia.ronda.em`, ciclo de 5 min). Sem ronda, não anda. |
| `desenho.ts` | **O desenho de cada programa:** proporção das pernas e do tronco, cor de destaque e o equipamento no dorso. Ronda tem olho grande, Sondas antena, Auditor lupa, Caça presas, Capacidade carga, Conserto maçarico, Ciclo anel. |
| `gestos.ts` | **O gesto no corpo:** onde a aranha está a cada instante e o que faz com o corpo. Inspecionar: anda pela borda com a lente varrendo. Soldar: a costura abre na borda e esfria. Tecer: dá voltas deixando fio. Capturar: persegue o erro, enrola no casulo e o leva pendurado. |
| `useCasosDoSpider.ts` | `GET spider/casos` a cada 30 s (a galáxia; a página `/spider` usa o `useSpider`). |

Medidas de desenho (não vêm de dado):
- ciclos do gesto: solda 7 s, captura 9 s, uma volta de tecedura 20 s;
- até 32 aranhas fora ao mesmo tempo;
- as cores de destaque de cada programa.

Testes: `tests/unit/spider-aranhas.test.ts`.
