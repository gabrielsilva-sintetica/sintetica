# Rotina: Nota do dia da Central de Comando

> **Nome da tarefa (R12):** "Nota do dia da Central de Comando" (pulso `central-nota-do-dia` na página `/comando`, seção "Rodando sozinho").
> **Quem executa:** o Grok Machine (rotina do app Grok, em Automações). Gasta a cota do Grok, **nunca a do Vega**.
> **Periodicidade:** a cada 4 horas (e quando o Vega pedir pelo `a2a`).
> **O que faz:** lê os números reais da Central e escreve, em linguagem simples, de 2 a 4 frases: o que mudou e o que merece atenção. A nota aparece no topo da Central.

---

## 1. Passo a passo
1. `a2a central ver --curto` (números reais: camadas, fila, Diretores com a latência, custo e cache do Vega hoje, rotinas, contas em limite, pulsos e, se existir, os achados de saúde).
2. Escrever a nota **só com o que está nesses números**:
   - cite o número (ex.: "fila com 3 pedidos, o mais antigo parado há 40 min", "cache do Vega em 82%, 2 chamadas frias", "claude-max-1 em limite até 18h");
   - nada de número que não veio do comando; se um dado veio vazio, diga "sem dado" em vez de supor;
   - se está tudo em dia, diga isso numa frase.
3. Gravar: `a2a central nota --texto "<a nota>"` (ou `--arquivo nota.md` se for longa). O comando bate o pulso `central-nota-do-dia` (última vez, quem escreveu).
4. Sem comando novo do Vega e sem mudança relevante desde a última nota, a rotina grava mesmo assim a frase "sem mudança relevante desde a nota anterior", para a Central mostrar que a rotina está viva.

## 2. Instalação (uma vez; intenção `machine_job`)
- Criar em Automações a rotina **"Nota do dia da Central de Comando"**, a cada 4 horas, com a instrução do passo a passo acima. A CLI `a2a` da main (com `a2a central`) precisa estar instalada na máquina (ver `central_amostra.md`, item 1).
- Conferir depois de uma execução: `a2a central ver --curto` mostra `central-nota-do-dia` com `ultima_em` recente.

## 3. O que não é desta rotina
- Medir e gravar a série é da rotina `central_amostra.md` (por código, sem IA).
- Decidir, aprovar ou mandar trabalho a outro agente é do Vega.
