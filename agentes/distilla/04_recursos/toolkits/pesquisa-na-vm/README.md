# Pesquisa de sites, apps e links com computação terceirizada (VM do Colab)

> Sobe para: [04_recursos/toolkits/](../README.md).

```
criado em:   2026-10-24, rodada 8 (doc 32), a pedido do humano: "estude o modelo [...] do Prompt-Lens, que usa máquina
             virtual do Colab + scripts inteligentes para terceirizar a computação [...] para diminuir ao máximo o uso de
             computação local"
modelo:      C:\dev\VELUNA-wt-main\tools\colab (README.md, VM_COMO_USAR_NO_METODO.md, colab-vm.sh) e o kit irmão
             04_recursos/toolkits/estudo-de-videos/ (vídeos). Este kit cobre a outra metade da rodada: SITES, APPS e LINKS.
substitui:   04_recursos/ferramentas/capturar-telas.mjs (Chrome local) quando a VM está disponível; o navegador embutido fica só
             para o que a VM não alcança (site que bloqueia o IP do Colab) e para ler o que exige olho humano
estado:      testado de ponta a ponta em 2026-10-24 [MEDIDO]: 20 alvos × 2 larguras, 10 links, 1 aperto de mão de MCP
```

## 1. O modelo do Prompt-Lens, reduzido ao essencial

| Regra do Prompt-Lens | Como fica aqui |
|---|---|
| "Use o **máximo** da VM e o **mínimo** do navegador e do disco local" | a VM abre as páginas (Chromium headless), captura, mede imagem/ícone/vetor, confere links, extrai texto e faz aperto de mão de MCP; o local **lê** JSON e texto, escreve MD e organiza |
| Colab CLI no WSL, chamada **por arquivo** (o PowerShell 5.1 mutila aspas) | `wsl -e bash -l .../vm.sh <ação> <sessão> ...`; no Git Bash, prefixar `MSYS_NO_PATHCONV=1` (senão `/mnt/c` vira `C:/Program Files/Git/mnt/c`) |
| Uma sessão **nomeada** por frente; cada agente só desliga a sua | `fe-r<RR>-<doc>` (aqui `fe-r08-32`); `colab sessions` mostra as outras, que não se tocam |
| O que demora roda **destacado**; `--timeout 170`; ferramenta ≥ 180 s | `paginas` e `links` voltam na hora (`DISPAROU ... pid`); `estado` confere |
| **O agente não espera a VM**: encadeia tarefas | enquanto a VM capturava 40 páginas (≈ 15 min), este agente escreveu o auditor de SVG, o kit de ilustração e o MD de execução |
| "O que só existe na VM se perde" | `traz` antes de `para`; resultado em `.tmp` renomeado no fim (arquivo pela metade nunca vira pronto) |
| Erro na ferramenta vira **regra no script**, não só nota | ver §4 |

## 2. Fluxo de uma rodada

> **Linux nativo** (adaptado em 2026-10-28, frente G): `bash 04_recursos/toolkits/pesquisa-na-vm/vm.sh <ação> <sessão> ...` direto; o
> `vm.sh` põe `~/.local/bin` (Colab CLI) no PATH e só chama `wslpath` se ele existir, então o uso em WSL não muda.
> Ação nova `alinha <s> <lista.tsv>` (script `vm_alinhamento.py`, conceito 06); resultado em `medidas/alinhamento-2026-10-28.tsv`
> (testado de ponta a ponta: sessão `fe-g-06`, 12 marcas × 2 larguras em ≈ 6 min, `PREP_OK` em ≈ 2 min) [MEDIDO].

```bash
V=/mnt/c/dev/aprendizado_frontend/toolkits/pesquisa-na-vm/vm.sh      # no Git Bash: MSYS_NO_PATHCONV=1 wsl -e bash -l $V ...
wsl -e bash -l $V abre fe-r08-32                       # VM de CPU + playwright 1.63.0 + Chromium (destacado, ~3 min)
wsl -e bash -l $V estado fe-r08-32                     # até "PREP_OK"
wsl -e bash -l $V paginas fe-r08-32 <lista.tsv> 08     # "<slug>\t<url>" → capturas 1440/375 + auditoria/<slug>-<largura>.json
wsl -e bash -l $V links fe-r08-32 <links.txt>          # status, URL final, Last-Modified, /llms.txt, /llms-full.txt, robôs de IA
wsl -e bash -l $V estado fe-r08-32                     # contagens; RODANDO ou PARADO (o agente segue trabalhando)
wsl -e bash -l $V traz fe-r08-32 <scratchpad>/vm       # um .tar só: capturas/*.png, auditoria/*.json, _resumo.tsv, links.tsv
wsl -e bash -l $V para fe-r08-32                       # no fim de tudo
```

Depois: as capturas **sem bloqueio** vão para o Drive (`capturas/`, METODO §8 e §16); o JSON e o `_resumo.tsv` ficam no
scratchpad e só os números entram no doc. Para o que a VM não alcançou, o navegador embutido roda o **mesmo** script
de auditoria (copiar `AUDITORIA_JS` de `vm_paginas.py`), assim os números continuam comparáveis.

## 3. O que a auditoria mede (por página e largura)

| Grupo | Campos |
|---|---|
| imagem | total, visíveis, formato real (`currentSrc`), em `<picture>`, `srcset`, `sizes`, `loading=lazy`, `fetchpriority=high`, `decoding=async`, sem `width`/`height` (risco de CLS), sem `alt`, `alt=""`, `<source type>` por tipo |
| vetor | SVG inline, `aria-hidden`, com `<title>`/`aria-label`, `role="img"`, `<use>` (sprite), SVG por `<img>` |
| CSS | fundos com `url()`, gradientes, **fontes de ícone** (Material Symbols, fontes próprias), regras de `prefers-reduced-motion` |
| mídia | vídeo, canvas (WebGL), Lottie, iframe, `<model-viewer>` |
| desempenho | **elemento do LCP** (tag, URL, instante), bytes de imagem declarados (`content-length`; servidores sem o cabeçalho somam 0) |
| estrutura e texto | `h1`, landmarks, "pular para o conteúdo", rótulos de ação (30), botões sem nome, amostra de `alt`, 1.500 caracteres de texto, `og:image`, JSON-LD |
| bloqueio | status 401/403/429 ou título de desafio ("Access Denied", "Just a moment") → `bloqueado: true` |

## 4. Medido nesta rodada (2026-10-24) e regras que nasceram dos erros

- **VM:** CPU, Python 3, Chromium headless 153; `PREP_OK` em ≈ 3 min; 20 alvos × 2 larguras em ≈ 15 min; saldo da conta
  268,69 UC a 0,16 UC/h com 2 sessões de outras frentes no ar.
- **O IP do Colab também é bloqueado:** 7 de 20 alvos deram 403 na VM (Calm, LEGO, Itaú, Vivo, Adobe Firefly, Ideogram,
  Freepik/Magnific). No navegador embutido, 6 abriram; o Calm abriu a 1440 e negou a 375. **Regra:** a VM é a primeira
  rota, o navegador embutido é a reserva, e o motivo fica registrado.
- **Página pesada em WebGL** (Spline a 375): `Page.screenshot: Timeout 30000ms`. O JSON da largura registra o erro e o
  resto da lista segue; não repetir na mesma rodada.
- **`colab upload` para pasta inexistente falha em silêncio** (sessão 7B): `abre` cria `/content/pv/capturas` e
  `/auditoria` antes de qualquer envio.
- **Relançar com script novo:** `pkill -f vm_paginas.py`, apagar as saídas e disparar de novo; o script pula slug que
  já tem `<slug>-375.json`, então um relançamento sem apagar retoma de onde parou.
- **MCP também roda na VM:** `04_recursos/ferramentas/mcp-aperto-de-mao.mjs` subido para a VM e rodado com o Node 20 de lá (cache
  do npm em `/content/pv/npmcache`): nenhum pacote baixado na máquina local.

## 5. Rota alternativa: agente gerenciado do Gemini

O notebook `google-gemini/cookbook/quickstarts/Get_started_managed_agents.ipynb` (lido em 2026-10-24) mostra um agente
(`antigravity-preview-05-2026`) que roda numa **sandbox Linux do Google** com `bash`, busca, `url_context` e arquivos,
recebe arquivos por `sources` (inline até 75 KB, GCS, repositório do GitHub), pode virar **agente nomeado** com
`AGENTS.md`, `skills/` e `workspace/`, tem rede com allowlist e injeção de chave, e devolve um **snapshot `.tar`**.
É a mesma ideia da VM, sem gerenciar sessão. Aqui ficou pronta só a tarefa (`06_agente/tarefa-pesquisa.md`); rodar exige
`GEMINI_API_KEY` (não existe nesta máquina) e rede liberada para os sites da lista [NÃO TESTADO].

## 6. Arquivos

| Arquivo | Onde roda | Faz |
|---|---|---|
| `vm.sh` | WSL | ações `abre`, `paginas`, `links`, `estado`, `traz`, `para`; o cabeçalho é a ajuda |
| `vm_paginas.py` | VM | Chromium 1440×900 e 375×812, captura da primeira dobra, `AUDITORIA_JS`, rede de imagens, `_resumo.tsv` |
| `vm_links.py` | VM | status, URL final, `Last-Modified`, tamanho, `/llms.txt` (descarta HTML servido como 200), `/llms-full.txt`, robôs de IA bloqueados no `robots.txt` |
| `vm_medir.py` | VM | medidas de layout só por DOM, a partir de `tarefas.json` (`slug`, `url`, `largura`, `modo`): `form` = px rótulo→campo e campo→próximo rótulo (Gestalt, conceito 11); `heroi` = posição do `h1`, da maior mídia e do 1º CTA na 1ª tela (equilíbrio, conceito 13). Sem `vm.sh` próprio: subir com `colab upload` e disparar destacado (ver `docs/diario/execucoes/indice-A-formato--MD_EXECUCAO.md`, auditoria 2) |
| `vm_alinhamento.py` | VM | bordas esquerdas (início) por seção de `<main>` em 1440 e 375 px, tolerância de 2 px, com "bordas principais" (≥ 15% dos elementos); disparado por `vm.sh alinha`; alimenta o conceito 06 |
| `06_agente/tarefa-pesquisa.md` | sandbox do Gemini | a mesma pesquisa como tarefa de agente gerenciado |

Versões fixas, todas com mais de 2 semanas: `playwright` 1.63.0 (PyPI, 2026-09-15), `requests` 2.34.2 (2026-05-14),
Colab CLI 0.7.4.
