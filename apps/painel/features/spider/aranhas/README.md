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

## Toda aranha desenhada tem log e conexão reais (ordem do Gabriel, 03/11/2026)
"Garanta que toda aranha que aparece de fato tem log, conexão, etc." Regra: sem os dois, a aranha não existe (nada inventado). Vale para as quatro origens: aranha de **caso**, de **agente**, **programa em casa** (e a Ronda) e o **Spider mestre**; o mapa da `/spider`, o `/universo` (que hospeda o mapa e a galáxia) e a galáxia leem daqui, então mostram o mesmo log e a mesma conexão.

| Arquivo | O que faz |
|---|---|
| `ligacoes.ts` | `ligarCaso`, `ligarAgente`, `ligarPrograma`, `ligarMestre`: devolvem a **ligação** (logs reais com hora e texto, conexão real com link, o que é e por quê, próximo passo) ou o motivo de não haver (`sem log` / `sem conexão`). Log = execução do Spider (`spider_execucoes`), mensagem, erro, evento ou pedido do agente (dossiê), checagem da conexão ou a evidência do caso. Conexão = agente da teia (`/agentes?agente=<slug>`), conexão da tela Conexões (`/conexoes?busca=<slug>`), projeto ou a máquina (`spider-vps`). O alvo do caso nem sempre diz isso (`<uuid>` de comando, `llm_usage`, `papeis.ts#MANAGER`): então o check diz qual conexão ele mede (`CONEXAO_DO_CHECK`) e o detalhe diz o agente. |
| `reorganizado.ts` | O que foi reorganizado, com estado vivo e porquê (`seloVivoDoAgente`): agentes gerenciados da Claude Platform (dormindo, trabalhando, degradado), Atlas (pela conexão `atlas`), contas do Grok (a ativa dos diretores vem de `painel.contas_ativas`; a outra aparece "sem créditos até <data>" com o motivo gravado na troca), custo por conta e registro de tarefas. Dado de `GET spider/reorganizado`. |
| `useBaseDasLigacoes.ts` | A base ao vivo: conexões (`GET connections`), execuções do Spider (`GET spider/execucoes`), dossiê, teia e `spider/reorganizado`. Na demonstração não chama a API (as aranhas ficam em casa). |

`tripulacao()` agora recebe a base e devolve `semLigacao` (cada caso que ficou sem aranha, com o motivo) e `programas` (a ligação de cada programa que pode ficar em casa); o corpo onde a aranha age vem da conexão real quando o alvo do caso não diz nada (`alvoPelaConexao`: antes, 30 de 31 casos paravam no corpo do Vega por omissão).

Trava: `tests/unit/spider-ligacoes.test.ts` enumera as aranhas a partir de dado real de produção (`tests/fixtures/spider-producao-2026-11-03.json`) e falha se alguma não tiver log e conexão; `scripts/spider/aranhas-ao-vivo.sh` roda o mesmo sobre um instantâneo novo do banco, na VPS.
