# Rotina: Amostra da Central de Comando

> **Nome da tarefa (R12):** "Amostra da Central de Comando" (pulso `central-amostra` na página `/comando`, seção "Rodando sozinho").
> **Quem executa:** o Grok Machine **instala** e mantém; quem roda é **código** (cron da máquina), sem IA. Gasta zero cota de IA do Vega e zero do Grok.
> **Periodicidade:** a cada 5 minutos.
> **O que faz:** mede, em SQL puro, a fila de comandos, os agentes por camada e estado, a latência por Diretor, o custo e o cache do Vega no dia e as rotinas atrasadas, e grava a série (`painel.central_amostras`) que a Central de Comando desenha. Cada execução bate o pulso `central-amostra` (última vez, resultado).

---

## 1. Instalação (uma vez; intenção `machine_job` para o Grok Machine)
1. Atualizar a CLI `a2a` da main (a que traz `a2a central`): `git pull` do repositório da Sintetica na máquina e reinstalar `agentes/grokbot/cli` (`npm install -g .` na pasta). Conferir: `a2a ajuda | grep central`.
2. Criar a tarefa do cron do usuário que roda a CLI (a CLI lê `~/.a2a/env`, nada de segredo na linha):
   ```cron
   */5 * * * * a2a central amostrar --por cron-grok-machine >> ~/.a2a/central-amostra.log 2>&1
   ```
   Com `crontab -e` ou, se a máquina usar systemd, um timer equivalente.
3. Rodar uma vez na mão (`a2a central amostrar --por grok-machine`) e conferir que volta `amostras` maior que zero.
4. Gravar no cofre o que foi instalado (`a2a acesso gravar` só se houver login novo; aqui não há) e registrar o que foi feito: `a2a central pulso central-amostra --resumo "cron instalado na máquina do Grok (*/5)"`.

## 2. Verificação (o Grok Machine faz na rotina diária, sem gastar IA)
- `a2a central ver --curto` e olhar `pulsos`: se `central-amostra` tem `ultima_em` com mais de 15 minutos, o cron parou. Religar (`crontab -l`; reinstalar a linha) e avisar o Vega pelo `a2a responder`.
- Se `a2a central amostrar` falhar por rede, a escrita vai para a fila local (`a2a fila reenviar`), como todo comando de escrita do CLI.

## 3. O que não é desta rotina
- Escrever texto (nota do dia) é da rotina `central_nota_do_dia.md`.
- A decisão sobre o que fazer com os números continua do Vega e do Gabriel.
