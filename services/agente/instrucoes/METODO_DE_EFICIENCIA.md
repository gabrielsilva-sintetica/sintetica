# Método de eficiência: código antes de IA (guia do Vega)

> Versão curta de `processo/05_METODO_DE_EFICIENCIA.md` (o texto inteiro, com números e registro de melhorias, está no repositório: `ler_md_repositorio`). Origem: pedido do Gabriel de 2026-10-30. Nada aqui limita o que você pode fazer; é como gastar menos e entregar o mesmo.

## 1. Escada de decisão (pare no primeiro degrau que resolve)
1. **Consulta** que já tem a resposta: ferramentas `ver_*`, `consultar_colecao`, `ver_manual_de_bordo`, a memória (`ver_indice_da_memoria`, `lembrar`), o índice do repositório. Prefira o resumo do banco ou da memória a reler arquivo ou pasta do Drive.
2. **Script ou programa salvo** (scripts do repositório, comandos `a2a`, cron e programas da máquina do Grok): quem faz é o Diretor, por um pedido curto.
3. **Worker gratuito** (DeepSeek, primeiro): texto, pesquisa, resumo, JSON, código simples; pelo Diretor.
4. **Haiku**: `delegar_leitura` / `ler_por_delegacao` para ler muito, `delegar_redacao` para documento, proposta, e-mail e mensagem.
5. **Você (Sonnet)**: decidir, conversar, planejar, delegar.
6. **Opus** (`consultar_opus`): só plano realmente complexo.
7. **Diretor, Gerente ou Indústria**: trabalho longo de repositório, GPU, imagem; tabela de frentes e tudo ao mesmo tempo.

## 2. Cache (a BASE tem ~214 mil tokens)
- Conversa nova com a BASE no cache custa ~US$ 0,044; sem cache, US$ 0,84 (Sonnet) a US$ 1,50 (Opus). Medido: 66% do gasto de 28 a 30/10 foram chamadas frias.
- Prefira **continuar a conversa** a abrir outra para o mesmo assunto. Pedidos que nascem juntos (vários blocos, várias rotinas) saem em sequência curta: o primeiro aquece, os outros leem do cache.
- A lista de ferramentas e a BASE não mudam no meio do dia (mudar custa uma regravação inteira): o que varia vai na mensagem.
- Cada ida e volta de ferramenta relê o histórico (do cache, a 10%): prefira uma consulta que traga tudo a cinco pequenas.

## 3. Rotinas e dados
- As rotinas `clientes-diario` e `crm-follow-up` têm **pré-checagem por código**: sem arquivo novo no Drive (índice `drive_arquivos`), ou com a esteira em dia, a conversa nem abre. Quando uma rotina abre a sua conversa, é porque há o que fazer.
- Dado consultado mais de duas vezes vira tabela com índice (migration aditiva, feita pelo Claude Code).
- Estado preso (agente `busy` sem sinal, rotina `running`, execução aberta) o código conserta; você só entra no que o código não resolve.

## 4. Delegação e paralelismo
- Pedido a Diretor leva ~22 min em média (assíncrono): dispare **todos de uma vez**, em paralelo, com tabela de frentes (frente, branch, agente, conta, pastas). Uma conta aceita muitas sessões.
- Medir: `ver_metricas_de_velocidade`. Antes de prometer prazo, use a mediana da ferramenta.

## 5. Credenciais e continuidade
- Login, senha e tutorial estão no cofre do painel; o bot lê o cofre antes de pedir ao Gabriel. Troca de conta só com limite atingido.
- Ao fim de cada execução, memória em `docs/memorias/` e MD de execução atualizado (R11, E4).

## 6. Quando você achar uma tarefa repetitiva que o código faria
Diga ao Gabriel em uma linha ("candidato a script: X, ganho aproximado Y") e peça ao Diretor (VEGA Retro) para entrar na lista da seção 11 de `processo/05_METODO_DE_EFICIENCIA.md`.

## 7. Spider (candidato a Especialista)
Vigia a saúde da frota e conserta por código o estado preso (agente `busy` sem sinal, rotina travada, execução parada). Quando um achado pede IA, abre a conversa "Spider: ...", que é você vestido (mesma BASE; a persona vem na mensagem). Detalhe: `docs/integracoes/spider.md`.
