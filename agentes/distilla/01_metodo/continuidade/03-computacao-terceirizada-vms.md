# 03 — Computação terceirizada: VM do Colab (e Managed Agents, Antigravity)

> Pedido do humano em 2026-10-24: usar o modelo do Prompt-Lens — "máquina virtual do Colab + scripts inteligentes
> para terceirizar a computação… para diminuir ao máximo o uso de computação local". Fonte do modelo:
> `C:\dev\VELUNA-wt-main\tools\colab\README.md` e `VM_COMO_USAR_NO_METODO.md` (máquina original).

## 1. Por que
A máquina local é compartilhada por várias sessões e projetos; no VELUNA faltou RAM no meio de transcrições. Além disso,
o IP local é bloqueado por serviços (YouTube). A VM do Colab dá CPU/RAM/disco descartáveis e outro IP, por centavos de
compute unit (≈ 0,08 UC/h por VM de CPU).

## 2. O que vai para a VM e o que fica local
| Na VM | Local |
|---|---|
| clonar e medir repositórios grandes; inventariar bibliotecas | ler o resultado em texto/JSON |
| baixar PDF/HTML de apostila e extrair texto (`pdftotext`, crawler educado) | ler os capítulos, escrever conceitos |
| legendas do YouTube, quadros de um trecho, ASR (faster-whisper) | estudar o texto, escrever a ficha |
| capturas em lote 1440/375, auditoria de imagem, `llms.txt`, status de links | olhar os PNGs trazidos, escrever |
| fichas da Google Play (`fichas-google-play.py`) | conferir desenvolvedor, escrever |
| aperto de mão de MCP que exige baixar pacote | registrar no catálogo |
| **nunca**: login, conta, compra, contorno de antirrobô | Git, MD, orquestração, navegador embutido (observação) |

Regra de ouro: **da VM só volta texto, JSON e imagem nossa** (captura). Mídia e texto de terceiros ficam lá e morrem com
ela; o que voltar ao scratchpad é apagado na higiene.

## 3. Instalação (uma vez por máquina)
```bash
# Linux/macOS (nativo)          # Windows: o mesmo dentro do WSL (Ubuntu), usuário root
curl -LsSf https://astral.sh/uv/install.sh | sh
uv tool install google-colab-cli && colab version     # testado: 0.7.4 (0.7.5 disponível em 2026-10-24)
colab whoami                                          # conta Google do Colab (oauth2)
```
Login sem TTY (agente): o processo de login precisa ficar vivo até o código chegar — no VELUNA há
`tools/colab/colab-login.sh` (em segundo plano, grava a URL em `/tmp/colab_auth.log`) e `colab-login-code.sh <código>`.
O humano aprova no navegador e cola o código **no terminal**, nunca no chat.

## 4. Operar
```bash
colab sessions                         # quem está no ar (limite prático: 5 por conta; a 6.ª é recusada)
colab new -s fe-<rodada>-<frente>      # CPU basta; --gpu T4 só para ASR/visão pesada
colab upload -s <s> <local> <remoto>   # a pasta remota PRECISA existir (senão falha em silêncio)
colab exec -s <s> --timeout 170 -f script.py   # o padrão é 30 s; o cliente desiste antes da VM
colab download -s <s> <remoto> <local>
colab stop -s <s>                      # só a SUA sessão; confira com colab sessions
```
Kits prontos que embrulham isso (preferir a escrever de novo):
- `04_recursos/toolkits/pesquisa-na-vm/vm.sh` — sites, apps, links, capturas, auditoria de imagem, `llms.txt`, aperto de mão de MCP.
- `04_recursos/toolkits/estudo-de-videos/vm.sh` — busca, legendas, quadros de trecho, ASR (upload blindado: sobe para `/content`,
  move com `makedirs`, confere o tamanho).
- `04_recursos/ferramentas/yt-legendas/` — variante da sessão 7B (legendas, quadros, leitura visual com GPU); a fundir com o anterior.

Padrões que funcionam:
- **Script em arquivo** sempre (o PowerShell 5.1 mutila aspas internas); no Windows, `wsl -e bash -l /mnt/c/…/x.sh`.
- **Disparo destacado** para o que passa de ~2 min: `Popen(..., start_new_session=True)` com log e arquivo `.fim`; ler o
  log depois. O agente **não espera**: trabalha no que já chegou e confere ao fim de cada tarefa.
- **Trazer em um `.tar.gz`** só os textos; nunca o clone inteiro.
- **VM caiu** (`Session not found`): recriar com o mesmo nome e seguir, avisando em uma linha.

## 5. Falhas medidas
| Sintoma | Causa |
|---|---|
| upload "ok" e o script não acha o arquivo | pasta remota inexistente |
| `TimeoutError` | `--timeout` padrão de 30 s |
| traceback de conexão do kernel ao ler log | queda da CLI; repetir; o disparo continua |
| `yt-dlp` pede cookies na VM | IP do Colab barrado para vídeo; quadros locais (sem cookies) |
| 403 em 7 de 20 sites/apps a partir da VM | antirrobô; navegador embutido como reserva |
| `Allocation refused` | 6.ª sessão; esperar uma ser desligada |

## 6. Managed Agents (Gemini) e Antigravity — quando usar
- **Managed Agents** (notebook `quickstarts/Get_started_managed_agents.ipynb` do Gemini cookbook): agente
  `antigravity-preview-05-2026` num sandbox Linux remoto pela Interactions API (`client.interactions.create(agent=…,
  environment="remote")`, ferramentas bash/busca/arquivos, reuso por `environment_id`, saída por snapshot tar). É outra
  forma de terceirizar — com raciocínio junto. **Exige `GEMINI_API_KEY`** (Colab Secret ou variável; nunca no chat/Git);
  marcado experimental. Esqueleto em `04_recursos/toolkits/geracao-de-imagens/agente_gerenciado.py` [NÃO TESTADO: sem chave].
- **Antigravity** (IDE do Google): gera imagem/maquete com Nano Banana **sem chave de API** (conta Google). Use para a
  branch `assets/*` (ver `instrucoes/rituais-eficiencia-e-branches.md`). Skills do workspace em `.agents/skills/`.

## 7. Ritual curto
Abrir → `colab sessions` → `new -s <nome>` → disparar → trabalhar em outra coisa → trazer texto → apagar mídia → `stop`
da minha → registrar no MD (sessão, saldo, o que rodou, o que falhou).
