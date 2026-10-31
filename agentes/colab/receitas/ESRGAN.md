# Receita: ampliar as peças da galáxia com Real-ESRGAN na T4 (troca pelo Drive)

> Pedido da máquina viva (frente 5 da galáxia viva, 31/10/2026): na VPS cada ampliação de 1024 para 4096 leva ~6 min de CPU e várias juntas levaram a carga a 27. Na T4 do Colab a mesma conta sai em segundos. Custo: só as CU que a conta já tem.

## Peças
| Arquivo | Faz |
|---|---|
| `ampliar_esrgan.py` | roda na VM: Real-ESRGAN x4plus (`spandrel`), ladrilhos 256 com sobra 16 (a mesma conta do `~/upscale/up.py` da VPS), fp16 na GPU, reduz com Lanczos ao `--lado` (4096); retomável por imagem; `resultado.json` com os segundos |
| `ampliar_pelo_drive.sh` | roda no computador do operador (Git Bash): baixa `pecas-ampliacao/entrada` do Drive, monta o job, dispara, espera, traz, sobe a saída em `pecas-ampliacao/saida`, move só as processadas para `pecas-ampliacao/feitas` e desliga a VM |
| `scripts/pecas/drive_baixar.py` / `drive_subir.py` | a troca pelo Drive do painel (OAuth em `~/.sintetica/painel-drive-b6.env.local`) |

## Contrato de troca (VPS ↔ VM)
1. A VPS sobe `pecas-ampliacao/entrada/<id>.png` (`python scripts/pecas/drive_subir.py pecas-ampliacao/entrada <id>.png`).
2. A VPS pede ao Colab por `talk_to_agent` com `agent: "colab-vm"` (a VM de processamento pesado em `list_compute`) e `intent: "machine_job"`; texto do pedido:
   `Ampliar as peças da galáxia que estão em pecas-ampliacao/entrada do Drive: bash agentes/colab/receitas/ampliar_pelo_drive.sh 4096 (receita agentes/colab/receitas/ESRGAN.md). Ao terminar, registre com a2a colab job upsert ampliar-pecas.`
3. O operador roda o script; a saída aparece em `pecas-ampliacao/saida/<id>.png` (mesmo `<id>`, sempre PNG). A entrada que falhar fica em `entrada` para a próxima rodada.
4. A VPS espera `saida/<id>.png` no Drive; sem resposta no prazo, amplia na própria CPU como antes.

## Números medidos (T4)
Teste de ponta a ponta em 31/10 (sessão `ampliar-pecas`, criada e desligada pelo script): `fundicao.jpg` e `estaleiro.jpg` (1080 px) subidos à entrada do Drive, ampliados a 4096 e devolvidos em `pecas-ampliacao/saida`.

| Etapa | Tempo |
|---|---|
| Carga do modelo (download dos pesos + GPU) | 10,5 s |
| Ampliação por peça, 1080 → x4 → 4096, fp16 | 11,8 s e 13,3 s (na CPU da VPS: ~6 min) |
| Job inteiro no runner (clone, pip do spandrel, as duas peças, log no GitHub) | 53 s |
| Rodada inteira do script (criar a VM T4, enviar, esperar, trazer, Drive, desligar) | ~4 min |

O custo fixo é criar a VM (~1 a 2 min). Para várias peças, junte-as numa rodada só ou use `MANTER=1` entre rodadas próximas (a VM parada gasta CU).
