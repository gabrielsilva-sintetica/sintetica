# Rituais de sessão, eficiência e branches — Claude Code, Antigravity e VM do Colab

```
criado em:  2026-10-24, sessão 7B, a pedido do humano ("é importante ter os nossos rituais de sessão, regras de
            eficiência, etc, e junto deles, explicações de como melhorar o uso das branches, como recomendar uso de
            branches no Antigravity quando houver criação de imagens")
herda de:   C:\dev\Standard Process\Standard_Rituals_v2 — 02.5 (ritual resumido), 05 (Efficiency Rules E1–E9),
            06 (branch e segmentação), 07 (MD de execução), 08 (higiene); VM do Prompt-Lens
            (C:\dev\VELUNA\agents\prompt-lens\TREINO_PL4.0\_treino\GUIA_VM_COLAB_WSL_E_RETOMADA.md)
vale para:  este repositório e qualquer projeto que use o kit de front-end daqui (qualquer produto)
integra:    anexo do RITUAIS.md (raiz), que é a versão canônica e obrigatória; aqui fica o detalhe de branches e Antigravity
```

## 1. A unidade de trabalho

```
uma frente  =  uma branch  =  um agente  =  um conjunto de pastas (touch)  =  um ambiente
```

O "ambiente" é o que este método acrescenta ao Standard Rituals 06. Cada frente roda onde sua ferramenta rende mais:

| Ambiente | O que faz bem | Frentes típicas |
|---|---|---|
| **Claude Code** (desktop) | pesquisa, código, testes, Git, MD, integração, medição (axe, LCP, Playwright) | `feat/*`, `fix/*`, `docs/*`, `rodada-0R` |
| **Antigravity** (com a conta Google, **sem chave de API**) | gerar e editar **imagem, vetor-base, textura, maquete de UI, diagrama** com o Nano Banana (até 4K), direto no agente | `assets/<frente>-<recorte>` |
| **Navegador logado no ChatGPT e no Grok** (Claude Code, Antigravity ou Grok Bot; desde 2026-10-28) | **GPT** para peça elaborada e artística; **Grok Imagine** para peça simples em volume, imagem e vídeo ([navegador.md](../../04_recursos/toolkits/geracao-de-imagens/navegador.md)) | `assets/<frente>-<recorte>` |
| **VM do Colab** (CLI `colab` no WSL; o Claude Code ou o Antigravity a dirigem) | computação pesada ou de outro IP: legenda bloqueada, quadros de trecho, ASR, medir ou converter imagem em lote | não é frente: é um **recurso** da frente que a chamou, com sessão nomeada |
| **Drive** | arquivos > 5 MB, capturas, mídia, originais 4K | não é frente: é o destino do peso |

**Regra de ouro:** a frente que gera imagem é uma **branch própria** (`assets/*`), separada da branch de código. Ela
roda no Antigravity (Gemini) ou num agente com o navegador logado (GPT e Grok). **Qual gerador para quê:**
[04_recursos/toolkits/geracao-de-imagens/README.md §0](../../04_recursos/toolkits/geracao-de-imagens/README.md#0-qual-gerador-para-quê): Gemini
para 4K e animação complexa, GPT para peça elaborada, Grok para volume simples. Sempre na resolução máxima de cada
gerador, conferida no arquivo (depois, upscaling no Gemini Pro depois (regra do Gabriel, 2026-10-30)).
Assim, no código chegam só os arquivos finais (AVIF/WebP, SVG limpo) e o registro "com o quê" (`.json`), nunca as
tentativas.

## 2. Quando abrir uma branch no Antigravity

Abra uma `assets/<frente>-<recorte>` no Antigravity quando a tarefa pedir **qualquer** destes:
- foto ou ilustração de herói, editorial, `og:image` ou textura;
- ícone ou ilustração que vai virar SVG (gera o bitmap preto e branco no Antigravity, vetoriza e limpa);
- **variações de direção de arte** de uma página, para escolher antes do código (doc 30 M01, M05);
- **maquete de tela** para o humano reagir antes de o código existir (é o uso n.º 1 do Antigravity);
- diagrama de explicação (rascunho; o final é SVG/HTML com texto real).

Não abra quando: o texto, o dado ou o botão podem ir em HTML (sempre podem); o ativo é logo ou marca oficial (é
arquivo da marca, nunca gerado); é foto de pessoa real ou "depoimento" (prova social só autêntica).

**Passagem de bastão** (Antigravity → Claude Code):
1. O brief da branch de ativos traz os modelos de `04_recursos/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md` (kit fundido da
   5B com as peças da 7B), o bloco de marca, as proporções e os tamanhos.
2. A entrega: os arquivos finais em `public/…` (≤ 5 MB cada) ou no Drive (originais 4K), mais um `.json` por imagem
   (modelo, data, proporção, tamanho, prompt, referências).
3. O Claude Code integra na branch de código e **mede**: LCP (`fetchpriority`, sem lazy no herói), contraste do texto
   sobre a imagem no pior ponto, `alt`, peso — e roda a skill `revisao-de-design`
   (`04_recursos/toolkits/direcao-de-design/skills/`), que confere a peça contra os conceitos de `03_conhecimento/design/` e o brief do projeto.
4. Se o Antigravity precisar de computação (converter 40 imagens para AVIF, por exemplo), ele usa a mesma VM do Colab,
   com sessão nomeada `<frente>`.

## 3. Ritual de sessão — resumo (para executar)

```bash
# 1. Onde estou e o que mudou
git status -sb && git log --oneline -3
# 2. A frente é minha?
#    ler o MD de execução da frente (docs/diario/execucoes/NN-*--MD_EXECUCAO.md) e as notas compartilhadas da rodada
# 3. Alguém usa a mesma pasta?
#    se sim: só os meus arquivos; nada de git que mude estado; nada de pasta nova sem perguntar ao orquestrador
# 4. Vou precisar de VM?
wsl -e bash -lc 'colab sessions'     # ver as que já estão no ar (NUNCA mexer nas de outra frente)
# 5. Onde o trabalho vai morar
#    criar o MD de execução no ato 1 (aceite, ler e só isto, touch, do-not-touch)
```

**Fechamento:**
```bash
# 1. Trazer tudo da VM, depois desligar SÓ a minha
wsl -e bash -lc 'colab stop -s <minha-sessao>' && wsl -e bash -lc 'colab sessions'
# 2. Scratchpad vazio (transcrição, vídeo, venv) — nada disso vai para o Git nem para o Drive
# 3. Segredos?
grep -rnE "gho_|ghp_|github_pat_|sk-|AKIA|PRIVATE KEY|AIza" <arquivos da frente>
# 4. MD de execução: "Sessões" com Feito / Não feito (motivo) / Teste rodado / Próximo ato
git status --short
```

## 4. Regras de eficiência (E1–E9 do Standard, mais as aprendidas aqui)

| Regra | Em uma linha |
|---|---|
| E1 | Pedido exato é pedido fechado: faça o que foi pedido, nem fase nem relatório a mais |
| E2 | O MD existe para não reler o repositório: abra só o que o MD aponta |
| E3 | Teste no chunk (o script roda de ponta a ponta), não no parágrafo |
| E4 | MD de execução nasce no ato 1 e vive até o merge |
| E5 | Branch de melhoria só depois do merge |
| E6 | Commit em chunk funcional, por um agente só (aqui: o orquestrador) |
| E8 | Caminho fácil e não crítico que depende do humano (login, permissão): pedir na hora |
| E9 | Ficou árduo ou com dois modelos mentais: dividir em outra frente |
| **F1** | **Leve antes de pesado:** metadados → legenda → texto oficial → quadros **de um trecho** → vídeo inteiro (quase nunca). No visual, cada lado faz o que consegue: a VM marca os trechos pela legenda, os quadros saem aqui, e um modelo de visão pequeno na VM com GPU os lê e devolve texto; quem estuda lê o texto e só abre a imagem se precisar (`04_recursos/ferramentas/yt-legendas/README.md` §1) |
| **F2** | **Um pedido só ao serviço que bloqueia** (YouTube local): se vier `IpBlocked`/429, terceirize para a VM e não insista |
| **F3** | **O máximo na VM, o mínimo local:** download, ffmpeg, ASR e lote de imagens rodam na VM; local fica a leitura, a escrita e o Git |
| **F4** | **Um nome de sessão por frente** (`fe-r07-30`, `assets-hero`); quem cria desliga; quem reaproveita não desliga |
| **F5** | **Corrigir na raiz e formalizar:** falha de ferramenta que se repete é corrigida no script e vira linha no "Se travar" (memória do Prompt-Lens) |
| **F6** | **Antes de criar pasta ou kit, perguntar:** as notas compartilhadas e o orquestrador dizem se outra sessão já faz (em 2026-10-24 nasceram dois kits iguais em paralelo) |
| **F7** | **Imagem gerada vai por branch de ativos**, nunca misturada com o commit de código (§2) |
| **F8** | **Ativo gerado nunca leva texto que alguém precise ler:** o texto vai em HTML ou SVG por cima |

## 5. Branches — nomes e coordenação

```
feat/<frente>-<recorte>          código de produto
fix/<id>-<recorte>
docs/<recorte> · rodada-0R       pesquisa e integração (este repositório)
assets/<frente>-<recorte>        ativos visuais gerados (Antigravity, ou navegador logado no ChatGPT e no Grok)
polish/pos-merge-<data>          só depois do merge
```

- **Sessões em paralelo na mesma pasta** (como as rodadas daqui): cada sessão escreve só nos próprios arquivos, não
  roda git que mude estado, não troca de branch e deixa notas na pasta compartilhada da rodada. Quem commita é o
  orquestrador.
- **Antigravity e Claude Code no mesmo repositório:** cada um em **sua branch e sua cópia de trabalho** (worktree ou
  checkout próprio). Dois agentes de ferramentas diferentes na mesma pasta e na mesma branch é o conflito mais caro,
  porque só aparece no merge [INFERÊNCIA, a partir do Standard 06 §1].
- **Ordem do merge** quando há ativos: `assets/*` entra primeiro (arquivos e `.json`), depois a `feat/*` que os usa.
  A `feat/*` puxa a base atualizada; ninguém "copia a imagem para a outra branch".

## 6. Nunca

- Mexer em VM, branch ou arquivo de outra frente
- Salvar transcrição, vídeo baixado ou quadro de terceiros no Git ou no Drive
- Gerar logo, marca, pessoa real ou depoimento
- Commitar chave, token ou `.env`
- Criar pasta ou kit novo sem conferir as notas compartilhadas
- Deixar VM ligada sem dono no fim (exceção: parada abrupta, com a retomada escrita no MD)

## 7. Se travar

| Sintoma | Causa provável |
|---|---|
| `IpBlocked` / 429 ao buscar legenda | IP local bloqueado pelo YouTube: usar a VM (`04_recursos/ferramentas/yt-legendas/`) |
| O laço na VM roda e não sai nenhum `OK` | `colab upload` para uma pasta inexistente falhou em silêncio |
| O `colab exec` com heredoc não faz nada | `< /dev/null` dentro da função anulou o heredoc |
| `TimeoutError` com a VM trabalhando | o `exec` desiste em 30 s: use `--timeout 170` e lotes de < 140 s |
| `yt-dlp` na VM pede cookies ("não é um robô") | o IP do Colab é barrado para vídeo: extrair quadros localmente (nunca passar cookies) |
| `Connection was lost` logo depois de criar a VM com GPU | a VM ainda está subindo: esperar responder e repetir (não desligar) |
| A sua sessão da VM sumiu | outra frente com o mesmo nome, ou o `trap` de um disparo interrompido rodou `colab stop` |
| Dois kits iguais no repositório | sessões paralelas sem consultar as notas compartilhadas (F6) |
| A imagem saiu em proporção errada | proporção pedida no texto, não no parâmetro da ferramenta |
| Texto ilegível dentro da imagem | texto longo pedido ao gerador: tirar e pôr em HTML ou SVG |
