# VM do Colab: nunca desligar quando a execução para no meio

```
regra do diretor:  15/10/2026
vale para:         toda branch e todo agente que use VM do Colab (Prompt-Lens L10–L16 e as que vierem), em qualquer conta
substitui:         a instrução antiga "parada longa à vista = trazer o medido, limpar e desligar com `para`"
                   (prompts das branches e GUIA_VM_COLAB_WSL_E_RETOMADA.md §4 e §11)
para quê:          a execução continua sem quebra quando muda o agente ou a conta (créditos acabaram, limite de uso,
                   chat travado, tarefa interrompida)
```

## 1. A regra

**A VM só se desliga quando a fila da branch ACABOU (depois do último commit e push) ou quando o Gabriel mandar
desligar.** Em qualquer outra parada, **a VM fica no ar, com o ciclo e o serviço rodando**:

- créditos da conta do Claude acabando ou limite de uso à vista;
- tarefa interrompida de forma abrupta (erro, chat travado, sessão fechada, troca de agente);
- pausa pedida pelo Gabriel sem a palavra "desligar".

Motivo: a VM é da conta do Google Colab, não do agente. Outro agente (no mesmo chat depois do reset, em outro chat
ou em outra conta do Claude nesta máquina) encontra a VM com o mesmo nome em `colab sessions` e continua de onde
parou, sem subir toolkit, sem esperar `PREP_OK` e sem medir de novo o que já foi medido.

## 2. O que fazer quando a parada é previsível (créditos ou limite à vista)

Nesta ordem, e **nada além disso**:

1. **RETOMADA em dia** (`EXECUCAO_Lnn.md`, seção "## RETOMADA"; na L10, `CONTINUIDADE_L10.md`): data e hora; último
   item lido e escrito; item em andamento e o passo; **"VM `<sessão>` DEIXADA NO AR DE PROPÓSITO"**, GPU ou CPU, as
   listas lançadas, os itens medidos e não trazidos (`prontos`), o serviço de quadros rodando ou não; o hash do último
   commit; os próximos passos com os comandos exatos.
2. **Commit e push** por caminhos do que estiver escrito (o regime normal: `git add -- <caminhos>`,
   `git commit -m "..." -- <os mesmos caminhos>`, `git push origin prompt-lens/lote2-branchA`).
3. **Não** rodar `colab-vm.sh para`, `colab stop`, `pkill` do ciclo ou do serviço, nem `limpa_pacote.sh` de item
   que ainda não foi lido e escrito. Item medido e não lido **fica na VM** para o próximo agente.
4. Uma linha no chat: "Parei por <motivo>; a VM `<sessão>` ficou no ar; a RETOMADA está em dia; último commit `<hash>`."

Se a parada for abrupta, nada disso dá tempo: vale o que já está no disco, no Git e na VM. Por isso a RETOMADA é
regravada **a cada item** e o push é feito **a cada bloco**.

## 3. O que o agente que assume faz primeiro

1. Lê a RETOMADA e confere o Git (`git status -sb`, `git log --oneline -5 -- <caminhos da branch>`). O que estiver
   escrito e não commitado é do agente anterior: confere e faz o commit e push do bloco, dizendo isso na mensagem.
2. `wsl -e bash -lc 'colab sessions'`:
   - **a VM da branch está no ar** → **reaproveitar**: `colab-vm.sh prontos <sessão> <media_dir>`, trazer e ler o
     que já está medido (`baixa_pacote.sh` ou `item`), e seguir; o ciclo e o serviço continuam de onde estavam;
   - **a VM sumiu** (o Colab recicla VM ociosa ou derrubada) → `colab new -s <sessão>` (o mesmo nome, `--gpu T4` se
     era GPU), `toolkit`, `PREP_OK`, o `pip_tf` quando for o caso, e relançar a lista em andamento: o `ciclo` pula
     o que já está feito no disco local.
3. Se a sessão do Colab pedir login de novo (`colab whoami` com 401), o login é do Gabriel: `tools/colab/README.md` §3.
4. Segue a fila com o mesmo método.

## 4. Quando desligar, então

- **Fila acabou:** `prontos` sem nada medido e não trazido, limpar os dois lados, RETOMADA, Double Agent ("RODADA
  ENCERRADA") e CONCLUSIVO em dia, commit e push, `git status -sb` sem "ahead", e só então
  `wsl -e bash -l /mnt/c/dev/VELUNA/tools/colab/colab-vm.sh para <sessão>` até `PAROU`.
- **O Gabriel mandou desligar** (com essa palavra): mesma sequência, até onde der.
- **Nunca** desligar VM de outra branch.

## 5. Custo

VM no ar parada custa pouco (CPU ≈ 0,08 compute unit por hora; T4 ≈ 1 a 2 por hora): é o preço de não perder o
estado. Quem assume e vê que a branch não vai continuar tão cedo **pergunta ao Gabriel** se desliga; não desliga sozinho.
