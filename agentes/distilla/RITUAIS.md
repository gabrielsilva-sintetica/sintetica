# RITUAIS — sessão, eficiência e estudo neste repositório

> **Antes de tudo:** o [índice mestre](INDICE_MESTRE.md) e o [método principal](01_metodo/METODO_PRINCIPAL.md).

> **Leitura obrigatória de todo agente**, antes de qualquer ação, em qualquer ferramenta (Claude Code, Antigravity,
> Cursor, Codex, Grok). Vale para pesquisa, integração, código e revisão. Herda do *Standard Rituals v2*
> (`C:\dev\Standard Process\Standard_Rituals_v2`: 02.5, 03, 05, 06, 07, 08), do modelo de VM do Prompt-Lens
> (`C:\dev\VELUNA-wt-main\tools\colab\`) e do que deu certo e errado nas rodadas 1–8 deste repositório (2026-10-23/24).
> Detalhe de branches no Antigravity e imagem gerada: [instrucoes/rituais-eficiencia-e-branches.md](01_metodo/instrucoes/rituais-eficiencia-e-branches.md).
> Explicação do método inteiro: [continuidade/](01_metodo/continuidade/README.md).

> **Objetivo que todo ritual serve:** [MANIFESTO.md](MANIFESTO.md). Antes de estudar ou escrever, pergunte: isto alimenta
> o índice de conceitos, conecta uma peça ao índice ou aproxima o agente de polimento? Se não, não é trabalho daqui.

---

## 0. A unidade de trabalho

```
uma frente = uma branch = um agente = um conjunto de arquivos (touch) = um MD de execução = um ambiente
```

- **Ambiente**: Claude Code (pesquisa, código, Git, integração, medição) · Antigravity (imagem, maquete, vetor-base com
  Nano Banana; branch `assets/*`) · navegador logado no ChatGPT e no Grok (GPT para peça elaborada, Grok para volume;
  branch `assets/*`, rotina `04_recursos/toolkits/geracao-de-imagens/navegador.md`) · VM do Colab (computação pesada; recurso da frente, não frente) · Drive (peso).
- **Quem commita**: um agente só — o orquestrador (chat dono dos arquivos gerais). Sessões de pesquisa não rodam git
  que mude estado e não trocam de branch.
- **O repositório é método geral.** Aplicações são para *qualquer* site ou app. Não leia projetos de produto para
  escrever aplicações; os chats de cada produto leem esta base e escolhem.

---

## 1. Abertura — pare no primeiro passo que falhar

```bash
# 1. Onde estou e o que mudou
git status -sb && git log --oneline -5 && git branch -vv

# 2. A frente é minha?
#    ler o MD de execução da frente (docs/diario/execucoes/NN-*--MD_EXECUCAO.md); se não existe, criá-lo AGORA (ato 1)

# 3. Alguém mais está nesta pasta?
#    listar sessões vivas; se houver: escrever só nos meus arquivos, sem git de estado, avisar o orquestrador

# 4. O que eu leio — e só isto
#    AGENTS.md → este arquivo → METODO §§ da tarefa → PLANO (rodada) → o "Ler (e só isto)" do MD

# 5. Vou precisar de VM?
wsl -e bash -lc 'colab whoami; colab sessions'   # nunca tocar sessão de outra frente

# 6. Onde o trabalho vai morar
#    número do doc (PLANO), arquivos de touch, pasta do Drive; declarar no MD antes de escrever
```

**Primeiros dois atos, sempre:** (1) MD de execução com Aceite, Ler, Touch, Do not touch e Tópicos; (2) conferir que o
item ainda não está na base (`grep -ril "<item>" *.md 03_conhecimento/topicos/ 04_recursos/links/ 03_conhecimento/design/` e `05_terceiros/repos_ref/MANIFESTO.md`).

---

## 2. Durante — regras de eficiência

### 2.1 As nove do Standard (inquebráveis salvo pedido verbal do humano)
| | Regra | Em uma linha |
|---|---|---|
| E1 | Pedido exato é pedido fechado | fazer exatamente o pedido; nada de análise, commit ou "próximos passos" extras |
| E2 | MD existe para não reler o repositório | a dúvida tem resposta num MD? abra o MD; nada de varredura |
| E3 | Teste no chunk, não no parágrafo | testar o tópico ou a rodada inteira, não cada arquivo |
| E4 | MD de execução nasce no ato 1 e vive até o merge | atualizar por unidade de significado (tópico fechado, bloqueio, fim de sessão) |
| E5 | Revisão/melhoria só depois do merge | polish é a última branch, com base na `main` já mesclada |
| E6 | Commit em chunk funcional | um commit por rodada/tarefa terminada, por um agente só |
| E7 | O documento executivo lista exatamente o que ler | brief sem "Ler (e só isto)" é brief inválido |
| E8 | Caminho fácil + manual não crítico = pedir ao humano | login, chave, permissão, instalação: pedir na hora, sem gambiarra |
| E9 | Dividir quando ficar árduo | dois aceites na cabeça = outra frente (com touch disjunto) |

### 2.2 As aprendidas aqui
| | Regra | Origem |
|---|---|---|
| F1 | **Leve antes de pesado**: metadados → legenda → texto oficial → quadros de um trecho → vídeo inteiro (quase nunca) | rodadas de vídeo |
| F2 | **Um pedido só a quem bloqueia**: 429/`IpBlocked`/403 de robô → muda de rota (VM, navegador, texto-base), não insiste | YouTube, varejistas |
| F3 | **Máximo na VM, mínimo local**: clonar, medir, baixar, extrair texto, legendas, quadros, capturas e fichas em lote vão para o Colab; local = ler, escrever MD, Git | pedido do humano 2026-10-24 |
| F4 | **Não esperar a VM**: disparar em segundo plano e trabalhar no que já chegou; conferir ao fim de cada tarefa; nada de laço de `sleep` | Prompt-Lens |
| F5 | **Um item por vez** quando há mídia: baixar → analisar → escrever → apagar | Prompt-Lens |
| F6 | **Antes de criar pasta, kit ou doc, perguntar** às sessões vivas e ao orquestrador (em 2026-10-24 nasceram dois kits iguais) | rodada 7 |
| F7 | **Medir antes de afirmar**: nada vira fato sem marca; afirmação sem medida é [INFERÊNCIA]; corrigir na hora o que se escreveu sem medir | malha de design |
| F8 | **Corrigir na raiz e formalizar**: falha que se repete vira correção no script + linha no "Se travar" deste arquivo | Prompt-Lens |
| F9 | **Falta de recurso = parar e avisar** (RAM, disco, cota de VM, chave), com o número medido | Prompt-Lens |
| F10 | **Ligar tudo à malha**: todo estudo novo cita o conceito de `03_conhecimento/design/` que realiza ou viola; ligação nova no YAML do conceito | rodada 7 |
| F11 | **O que se aprende vira artefato reutilizável** (script em `04_recursos/ferramentas/`, kit em `04_recursos/toolkits/`, regra em tópico) — não fica só no doc | pedido do humano |
| F12 | **Gabriel não roda comandos**: o agente executa e relata; quando depende dele (login, chave, clique), um passo manual curto | memória do projeto |

---

## 3. Rituais de estudo (um por tipo de item)

Cada ritual termina com: **marca de evidência + data**, **lição aplicável em palavras próprias**, **ligação à malha de
design** e, se couber, **artefato** (script, kit, linha de catálogo). Detalhe: `METODO_DE_PESQUISA.md` §5–§10.

| Tipo | Ritual curto | Onde roda | Onde salva |
|---|---|---|---|
| **Repositório** | API do GitHub (estrelas, licença, push) → clone raso/sparse (VM se grande) → `medir-repo.py` → `inventariar-biblioteca.py` se for biblioteca de componentes → ler README, LICENSE × package.json, AGENTS/skills/llms.txt → commit e data no doc | VM (ou local se pequeno) | doc da rodada; `05_terceiros/repos_ref/` + manifesto |
| **Link** | abrir, data, status, `llms.txt`, licença do conteúdo, resumo próprio, lição | local (WebFetch) ou VM | `04_recursos/links/<tema>.md` + doc |
| **Site de grande marca** | navegador embutido 1440 e 375 px → `04_recursos/ferramentas/detectar-pilha.js` → grade do METODO §8 → captura (`capturar-telas.mjs` ou `04_recursos/toolkits/pesquisa-na-vm`) → Drive → **pilha → onde aprender** → conceito de design | navegador + VM | doc + `04_recursos/links/grandes-marcas.md` + `DRIVE.md` |
| **App** | ficha da loja na VM (`04_recursos/ferramentas/fichas-google-play.py`; conferir o desenvolvedor — cópias!) + web pública + doc oficial; nada instalado, nenhuma conta | VM | doc + `04_recursos/links/grandes-marcas.md` |
| **Vídeo** | metadados → legenda (VM se bloquear) → texto oficial → quadros só de um trecho → resumo próprio (≤ 1 citação < 15 palavras) → apagar transcrição | VM (`04_recursos/toolkits/estudo-de-videos`) | doc de vídeos + `04_recursos/links/videos-ux.md` (gerado) |
| **Apostila / livro** | só fonte legal (aberta ou gratuita); baixar e extrair na VM → índice capítulo → conceito → ler os capítulos úteis → **conectar** (não reescrever) → tensões com o repositório → atribuição se CC | VM | `03_conhecimento/design/fontes.md` + conceitos |
| **Biblioteca de componentes** | site + docs (CLI, registry, MCP) + repositório na VM + leitura dos pacotes de agente (skills, AGENTS, MCP) → o que absorver vira toolkit | VM + local | doc + `04_recursos/mcp/` + `04_recursos/toolkits/` |
| **MCP / CLI** | versão ≥ 2 semanas (`npm view <p> time --json`) → flags de coleta lidas → aperto de mão (`mcp-aperto-de-mao.mjs`, na VM se precisar baixar) → licença | VM ou local | `04_recursos/mcp/catalogo.md` + `mcp.json.exemplo` |
| **Geração de imagem** | faixa do gerador (`04_recursos/toolkits/geracao-de-imagens/README.md` §0: Gemini 4K e animação complexa, GPT elaborado, Grok volume simples; resolução máxima sempre, conferida no arquivo) → branch `assets/*` no Antigravity (sem chave) ou no navegador logado (ChatGPT, Grok) → `.json` "com o quê" → pós-processo (AVIF/WebP, vetorizar, SVGO, `auditar_svg.py`) | Antigravity / navegador / VM | `public/` do projeto ou Drive; nunca tentativas no Git |

**Direitos e ética em todos:** resumo com palavras próprias; nada de transcrição, vídeo, código de site alheio ou texto
de livro no Git ou no Drive; sites sem login, conta, compra, CAPTCHA ou contorno de antirrobô; cookies só essenciais.

---

## 4. Ritual da VM do Colab

```bash
# abrir (uma sessão com nome próprio por frente: fe-<rodada>-<frente>)
wsl -e bash -lc 'colab sessions'                                  # ver as vivas (até 5 por conta)
wsl -e bash -l /mnt/c/dev/aprendizado_frontend/toolkits/pesquisa-na-vm/vm.sh <ação> <sessão> …   # sites, apps, links, MCP
wsl -e bash -l /mnt/c/dev/aprendizado_frontend/toolkits/estudo-de-videos/vm.sh <ação> <sessão> … # vídeos
# sempre: script em ARQUIVO (o PowerShell 5.1 mutila aspas); tempo da ferramenta ≥ 180 s; disparo longo em segundo plano
# fechar: trazer só texto/JSON → conferir no disco local → desligar SÓ a minha
wsl -e bash -lc 'colab stop -s <minha-sessão>' && wsl -e bash -lc 'colab sessions'
```
Explicação completa: [continuidade/03-computacao-terceirizada-vms.md](01_metodo/continuidade/03-computacao-terceirizada-vms.md).

---

## 5. Ritual de sessões paralelas (orquestrador + sessões)

1. O orquestrador abre a sessão com brief (modelo em `instrucoes/`), número do doc, touch e do-not-touch.
2. Cada sessão escreve **só** os seus arquivos (doc NN, MD NN, kit próprio declarado), sem git de estado.
3. Pedido novo do humano direto a uma sessão: a sessão **avisa o orquestrador antes de escrever** (F6).
4. Ao terminar: a sessão manda lista de arquivos, o que ficou [NÃO TESTADO], e confirma scratchpad e VM limpos.
5. O orquestrador revisa (por último, R11), integra os arquivos gerais, regenera índices e faz o commit único.

---

## 6. Fechamento — nesta ordem

```bash
# 1. MD de execução com o estado REAL: Feito / Não feito (motivo) / Teste rodado / Próximo ato (um)
# 2. Integração (orquestrador): README, 03_conhecimento/topicos/30, tópico-guia, 04_recursos/links/, 04_recursos/mcp/, 04_recursos/toolkits/ e 04_recursos/ferramentas/ README, DRIVE,
#    PLANO, METODO se o método mudou; malha:
node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes     # 0 pendências
node 04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs                      # se houve clone
node 04_recursos/ferramentas/gerar-lista-videos.mjs                             # se houve vídeo
node 04_recursos/ferramentas/conferir-links.mjs 04_recursos/links/<arquivo>.md              # links novos
# 3. Segredos e peso
git ls-files -o -m --exclude-standard | xargs grep -lE "gho_|ghp_|github_pat_|sk-[A-Za-z0-9]{20}|AKIA[0-9A-Z]{16}|PRIVATE KEY|AIza"
#    nenhum arquivo > 5 MB no Git (vai para o Drive)
# 4. VM desligada (só a minha); scratchpad limpo (transcrições, textos de livro, mídia, venv)
# 5. Commit único por caminhos → merge --no-ff na main → push
git add -- <caminhos da rodada> && git commit -m "docs: rodada R — <tema> (docs NN e NN+1)" && \
git checkout main && git merge --no-ff rodada-0R && git push origin main
# 6. git status -sb  → a mensagem final começa pelo estado do Git e traz "Higiene: <antes> GB → <depois> GB"
```

---

## 7. Nunca

- Commitar token, senha, chave, `.env`, dado pessoal real
- Salvar transcrição, vídeo baixado, texto de livro ou código de site de terceiros no Git ou no Drive
- Login, conta nova, compra, CAPTCHA, contorno de antirrobô, instalar app sem pedido
- Mexer em VM, branch ou arquivo de outra frente
- Apagar sem o humano pedir (higiene só com pergunta e resposta)
- Escrever aplicação específica de produto aqui (o repositório é método geral)
- Afirmar sem medir (sem marca de evidência)

---

## 8. Se travar (só o que já aconteceu)

| Sintoma | Causa provável |
|---|---|
| `IpBlocked` / 429 ao buscar legenda | IP local barrado pelo YouTube — usar a VM |
| 403 em `curl`/WebFetch num varejista ou galeria | antirrobô (Akamai, DataDome, Cloudflare) — navegador embutido ou trocar o item |
| "Realizando verificação de segurança" no navegador embutido | desafio da Cloudflare — não contornar; trocar o site |
| "not allowed due to safety restrictions" | o navegador embutido recusa o domínio — captura headless ou trocar |
| Captura headless com `ERR_HTTP2_PROTOCOL_ERROR` | antirrobô no HTTP/2 — observar no navegador embutido |
| Laço na VM roda e nada sai | `colab upload` para pasta inexistente falhou em silêncio |
| `TimeoutError` com a VM trabalhando | `colab exec` desiste em 30 s — usar `--timeout 170` e disparo em segundo plano |
| Traceback de conexão do kernel ao ler log | queda conhecida da CLI — repetir a chamada; o disparo continua |
| `syntax error near '('` no `wsl` | faltou `-e` ou aspas internas no PowerShell — script em arquivo |
| Caminho vira `C:/Program Files/Git/mnt/c/…` | Git Bash converteu o caminho — `MSYS_NO_PATHCONV=1` |
| `$'\r': command not found` | script com CRLF — `sed -i 's/\r$//'` |
| Heredoc do Bash quebra com aspas | apóstrofo no texto — gravar o script com a ferramenta de escrita |
| `UnicodeEncodeError` em Python no Windows | `-I` ignora `PYTHONIOENCODING` — `sys.stdout.reconfigure(encoding='utf-8')` |
| `du` de `05_terceiros/repos_ref/` demora minutos | 140+ clones no NTFS — rodar em segundo plano |
| Busca na loja devolve app com o mesmo nome | cópia: a marca não tem app oficial ali — conferir o desenvolvedor |
| Dois kits iguais no repositório | sessões paralelas sem consulta (F6) |
| Exclusão de pasta recusada | o ambiente bloqueia ação irreversível — perguntar ao humano |

---

## 9. Teste de pronto
Um agente novo, lendo **só** `AGENTS.md`, este arquivo e o MD da frente, abre a sessão, escolhe onde rodar cada passo,
estuda um item, liga à malha, fecha e entrega o próximo ato — sem reler o repositório e sem perguntar o que a frente é.
