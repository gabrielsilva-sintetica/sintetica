# continuidade/ — o método inteiro, para outro agente continuar de outro lugar

> Escrito em 2026-10-24 pelo chat orquestrador, ao fim das rodadas 1–8 (docs 01–35). Objetivo: qualquer agente, em
> qualquer máquina, retomar o trabalho **sem a conversa original** e sem reler o repositório. Leia nesta ordem:
> [MANIFESTO.md](../../MANIFESTO.md) (o objetivo) → [RITUAIS.md](../../RITUAIS.md) (obrigatório) → este README → o arquivo da tarefa.
> Prompt pronto para um agente novo: [instrucoes/prompt-agente-novo.md](../instrucoes/prompt-agente-novo.md).

| # | Arquivo | Responde |
|---|---|---|
| 01 | [01-visao-e-arquitetura.md](01-visao-e-arquitetura.md) | o que é este repositório, para onde vai e como as camadas de conhecimento se encaixam |
| 02 | [02-metodo-de-pesquisa-explicado.md](02-metodo-de-pesquisa-explicado.md) | como pesquisamos, medimos, marcamos e salvamos — e por quê; histórico das rodadas e lições |
| 03 | [03-computacao-terceirizada-vms.md](03-computacao-terceirizada-vms.md) | como e quando usar a VM do Colab (e Managed Agents / Antigravity) para não pesar a máquina local |
| 04 | [04-design-indices-e-conexoes.md](04-design-indices-e-conexoes.md) | o foco em design: malha de conceitos, índices, conexões, explicativos e contextos — como manter e ampliar |
| 05 | [05-do-repositorio-ao-agente.md](05-do-repositorio-ao-agente.md) | o caminho para virar agente de otimização de front-end/UX: o que já existe, o que falta, em que ordem |

---

## 1. Estado em 2026-10-28 (fonte: Git `main` e os índices gerados)

| Peça | Quantidade | Onde |
|---|---|---|
| Docs de estudo com evidência | 35 (01–35) | raiz `NN_*.md`; tabela no [README](../../README.md) |
| Guias práticos | 36 tópicos | [03_conhecimento/topicos/](../../03_conhecimento/topicos/) — índice no tópico 30 |
| Índice de conceitos | 64 conceitos em 8 famílias (63 prontos, 1 rascunho: 17); 36/36 tópicos, 35/35 docs e 142/142 clones ligados; 1437 ligações; 0 pendências e 0 lacunas de cobertura | [03_conhecimento/design/](../../03_conhecimento/design/README.md), por família em [03_conhecimento/design/familias/](../../03_conhecimento/design/familias/README.md) |
| Repositórios de referência | 142 clones (fora do Git) + 10 estudados só na VM | [05_terceiros/repos_ref/MANIFESTO.md](../../05_terceiros/repos_ref/MANIFESTO.md), doc 33 |
| Vídeos estudados | 171 | [04_recursos/links/videos-ux.md](../../04_recursos/links/videos-ux.md) (gerado) |
| Links com status | ~320 em 11 arquivos temáticos (fora a lista de vídeos) | [04_recursos/links/](../../04_recursos/links/README.md) |
| MCPs | 21 linhas no catálogo (testados + lidos) | [04_recursos/mcp/](../../04_recursos/mcp/catalogo.md) |
| Capturas no Drive | 130 (rodadas 5–8) | [DRIVE.md](../DRIVE.md) |
| Ferramentas (scripts) | 18 + `yt-legendas/` | [04_recursos/ferramentas/](../../04_recursos/ferramentas/README.md) |
| Toolkits | 6 kits (1 só de referência) + 2 kits de partida | [04_recursos/toolkits/](../../04_recursos/toolkits/README.md) |
| MDs de execução | um por frente | [docs/diario/execucoes/](../docs/diario/execucoes/README.md) |

Git: privado em https://github.com/gabrielsilva-sintetica/aprendizado-frontend, branch `main`; rodadas entram por
`rodada-0R` com `merge --no-ff`. Próximo número livre de doc: **36**.

## 2. Retomar de outra máquina ou outro ambiente

```bash
# 1. Código e texto
gh auth status                       # conta gabrielsilva-sintetica (nunca iocusapp nem gabrielsilva-aureacustodia)
gh repo clone gabrielsilva-sintetica/aprendizado-frontend && cd aprendizado-frontend
git log --oneline -5

# 2. Clones de referência (opcional; ~2,5 GB; fora do Git)
node 04_recursos/ferramentas/clonar-repos-ref.mjs            # raso/sparse pelo manifesto; --fixar = commit exato
#    (ou só os que a tarefa pede: node 04_recursos/ferramentas/clonar-repos-ref.mjs <nome> <nome>)

# 3. Conferir que a malha e os índices estão sãos
node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir   # 0 pendências esperadas

# 4. VM do Colab (computação pesada) — ver 03-computacao-terceirizada-vms.md
#    Linux/macOS: uv tool install google-colab-cli && colab whoami
#    Windows: dentro do WSL (Ubuntu), chamado por wsl -e bash -l <script>.sh

# 5. Drive (capturas, mídia) — conta silva.gab.music539@gmail.com, pasta "SINTETICA SOLUTIONS › aprendizado-frontend"
#    Windows com Drive para Desktop: G:\Meu Drive\SINTETICA SOLUTIONS\aprendizado-frontend\
#    Sem Drive local: conector do Google Drive (search_files para achar links; não serve para subir imagem)
```

Dependências locais mínimas: Git, `gh`, Node 20+, Python 3.12+ (sempre `python -I` para ler material baixado), Chrome
(para `capturar-telas.mjs`). Nada instalado globalmente além disso; venv e `npx` no scratchpad.

**Caminhos que só existem na máquina original** (referência, não dependência): `C:\dev\Standard Process\Standard_Rituals_v2`
(rituais-base, já resumidos em `RITUAIS.md`), `C:\dev\VELUNA-wt-main\tools\colab` (modelo de VM, já resumido no 03),
o repositório de um produto que usou esta base (só leitura, e não é foco daqui).

## 3. Próximos atos (em ordem de valor)
0. **Tarefa nº 1 do MANIFESTO (§5):** revisar o índice `03_conhecimento/design/` para a melhor leitura por agente e criar as famílias
   que faltam (layout de página, UX, qualidade e performance, branding, copywriting, conversão e posicionamento) a
   partir da evidência que já existe; ligar retroativamente docs 01–28, toolkits e clones.
1. **Retroaplicar `detectar-pilha.js`** aos 40 sites das rodadas 5–6 e ligar os achados aos conceitos de `03_conhecimento/design/`.
2. **Fundir** `04_recursos/ferramentas/yt-legendas/` (sessão 7B) com `04_recursos/toolkits/estudo-de-videos/` (sessão 5B) num kit só, testado.
3. **Aperto de mão na VM** dos MCPs do doc 33 (Chakra, Flowbite, Nuxt UI por POST HTTP).
4. **Rodada 9** a partir do doc 36 (o PLANO tem cotas e formato; escolher tema que a malha mostre fraco — ex.: cor e
   textura têm menos ligações que hierarquia e movimento; ver `03_conhecimento/design/mapa.md`).
5. **Testar a skill `revisao-de-design`** num projeto real e registrar o resultado.
6. **Passos do agente** (arquivo 05): harness mínimo que lê `03_conhecimento/design/grafo.json` + catálogo de MCP + checklist.

## 4. Decisões já tomadas (não reabrir sem o humano)
- Repositório **privado**; Git guarda texto, Drive guarda peso; `05_terceiros/repos_ref/` fora do Git.
- **Método geral**, não um produto (pedido de 2026-10-24).
- **Máximo na VM, mínimo local** (pedido de 2026-10-24).
- Sem subagentes para pesquisa: frente grande = sessão própria com MD de execução; commit por um agente só.
- Português do Brasil, frases curtas, marcas de evidência, fontes datadas, erratas quando o novo contradiz o antigo.
