# Organização de repositório

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Regras de Execução · Repositórios Conceituais (passo 2)
```

---

## 1. Objetivo da árvore

Permitir edição concomitante de features sem uma pasta derrubar a
outra, e permitir que o MD da pasta substitua a varredura de `src/`.

Um agente novo reconhece a árvore em qualquer Repositório Conceitual
sem aprender nomenclatura nova.

---

## 2. Árvore canônica (Rust + Next.js + rituais)

Esta é a árvore-alvo dos Repositórios Conceituais. Produto real adapta
o miolo, não os lugares de ritual, crate Rust, app Next e ambiente.

```
/
  README.md
  AGENTS.md                         ← papel dos agentes neste repo
  docs/
    diario/
      PADRAO_OPERACIONAL_DIARIO.md
      RITUAL_DE_SESSAO.md
      RITUAL_DE_SESSAO_RESUMO.md
      AAAA-MM-DD/
        LEITURA_REPOSITORIO_*.md
        VERSION_COMPARISON_*.md     (ou o VC append-only na raiz de diario)
        CRITICAL_DEBUGS.md
        PRIMEIRAS_ACOES_DO_DIA.md
      execucoes/
        <branch>--MD_EXECUCAO.md
        arquivo/
    ambiente/
      ENVIRONMENT_TABLE.md
      MUDANCAS_INFRA.md
    integracoes/
      <nome>/CONTRATO.md
    conceitos/
      CONCEITO.md                   ← o que este repo ensina
    pastas/
      <espelho-da-árvore>.md        ← se o time preferir MD fora da pasta
  src/
    app/                            ← rotas, sem regra de negócio gorda
    modules/
      <dominio>/
        PASTA.md
        domain/
        application/
        infra/
        ui/
    shared/
      PASTA.md
      ui/
      lib/
      contracts/
  supabase/ ou db/
    PASTA.md
    migrations/
  crates/                           ← Rust (cargo). Um crate por frente nativa
    PASTA.md
    <bin-ou-lib>/
  package.json                      ← npm / Next.js
  Cargo.toml                        ← workspace Rust, quando houver mais de um crate
  Dockerfile                        ← só se o alvo pedir
  installer/                        ← InnoSetup (.iss), só se houver .exe/.sys Windows
  tests/
    PASTA.md
```

Não é obrigatório usar a palavra `modules`. É obrigatório que cada
domínio tenha casa própria + `PASTA.md`.

---

## 3. O que vai em `shared/contracts`

Tipos e eventos que **mais de uma pasta** importa. Mudança aqui é
packet próprio. Feature de UI não "já acrescenta um campo no contrato
global".

---

## 4. MD da pasta — conteúdo mínimo

Ver `04_REGRAS_DE_EXECUCAO.md` §2. Sem esse MD, a pasta não está
pronta para um segundo agente.

Quando criar a pasta, criar o MD no mesmo tópico. Pasta sem MD é
violação, não dívida.

---

## 5. O que não vive no repositório

- `.env` com valor real
- `node_modules`, `.next`, dumps
- token em artefato
- cópia de Modelo/Exemplo da Áurea aplicada como se fosse o produto
- segunda árvore `src2/` para "não mexer na primeira"

---

## 6. Monorepo versus multi-repo

Default dos Conceitos: um repo por conceito, para um agente não
carregar estoque quando o packet é financeiro.

Quando o produto real unificar conceitos (painel admin que vê
estoque e financeiro), a união é um repo de produto com `modules/`
lado a lado — cada módulo ainda é um conceito com MD próprio.
Não fundir as regras de negócio dos módulos num `utils/`.

---

## 7. Teste de pronto

Dado só o `README.md` + os `PASTA.md` um nível abaixo de `src/`,
um agente aponta onde nasce uma feature nova sem abrir arquivo de
código.
