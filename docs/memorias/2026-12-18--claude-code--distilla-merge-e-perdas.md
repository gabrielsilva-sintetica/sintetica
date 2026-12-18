# 2026-12-18 — Distilla: merge na main, perdas da reorganização e correções

**Estado:** `main` em `24e3f0cb` no origin. O ramo `chore/arvore-2026-12-18` foi mesclado nela (merge `24e3f0cb`).

**Por que não bastou o fast-forward:** a `main` local estava 408 commits atrás do origin, e o ramo tinha nascido da `main` antiga. Por isso o merge partiu do `origin/main`.

**Auditoria da reorganização**
- Cada arquivo rastreado da Distilla no ancestral (`2e8cc3ff`) foi comparado com a versão reorganizada, descontando só links e caminhos.
- Perda real: `02_estudos/02_fundamentos-e-receitas/04_receitas_e_snippets.md` tinha perdido as seções 19, 20 e 21 (22 linhas). Restauradas a partir do histórico.
- Texto quebrado: a troca de nome de pasta transformou "agente/" em "06_agente/" em duas frases (`02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md` e `03_conhecimento/topicos/36-padroes-de-grandes-marcas.md`). Corrigidas.
- Diferenças esperadas: arquivos gerados regenerados (`MANIFESTO.md` dos clones, `grafo.json`, `mapa.md`, `videos-ux.md`) e código dos scripts adaptado à nova profundidade.

**Conflitos do merge**
- `agentes/colab/receitas/README.md`: as linhas novas dos dois lados, juntas.
- `services/agente/base/`: versão do origin/main, a mais recente. A regeneração que estava no ramo foi descartada.
- Receita de snippets: a seção nova da main (arte de seção de projeto) ficou como 22, porque o 20 já é do GVI.

**Não verificado:** os testes do agente (sem `node_modules` nesta máquina). Rodar na VPS.

**Correção ao registro de 17/12** (`2026-12-17--claude-code--distilla-troca-da-pasta.md`): a frase "não restou nenhum conteúdo sem cópia" valia só para o backup apagado.