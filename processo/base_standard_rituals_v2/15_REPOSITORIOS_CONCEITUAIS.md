# Repositórios Conceituais — passo 2 (ainda não executar o repo)

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Estado:      Mapa. Não clonar, não scaffoldar Next.js, não commitar
             produto neste passo. Os MDs em conceitos/ já nascem
             para o passo 2 começar sem rediscutir o método.
```

---

## 1. O que é um Repositório Conceitual

Uma organização git pronta na **stack canônica** (Rust + Next.js +
Supabase + Vercel + GitHub + npm; Docker/InnoSetup se o alvo pedir)
que **ensina um conceito de produto** com os Standard Rituals já
plantados: rituais em `docs/diario/`, crate Rust, app Next, MD por
pasta, ENVIRONMENT_TABLE, packet de exemplo vazio, árvore que isola
frentes.

Não é o produto do cliente. Não traz regra de Áurea, Track n Field
ou Via Permuta. Traz o **esqueleto + os invariantes daquele conceito**
(o que um estoque precisa ser para dois agentes não se derrubarem;
o que um financeiro precisa declarar; o que um admin não pode fazer
sem packet).

---

## 2. Por que Rust + Next.js (linguagem + superfície JS)

Next.js (JavaScript/TypeScript, `npm install`) é a superfície web
previsível. Rust é a linguagem padrão da camada nativa — CLI, wasm,
serviço, driver, binário — com `cargo test` / `clippy` / `fmt` no
ritmo das Efficiency Rules.

Supabase persiste. Vercel publica o Next. GitHub versiona. Docker
só quando o runtime precisar de isolamento. InnoSetup só quando
houver instalador ou driver Windows.

O ritual desta pasta não substitui a stack. Garante que todo
conceito nasce **na mesma base**, para um HTML de IA ou um script
virar repo sem escolher ferramenta de novo.

Detalhe da árvore: `conceitos/CONCEITO_ESTRUTURA_NEXTJS_RUST.md`.

---

## 3. Conceitos da primeira leva

| Conceito | Arquivo | Frente que isola |
|---|---|---|
| Organização de Estoques | `conceitos/CONCEITO_ORGANIZACAO_DE_ESTOQUES.md` | `modules/estoque` |
| Sistema Financeiro | `conceitos/CONCEITO_SISTEMA_FINANCEIRO.md` | `modules/financeiro` |
| Painel Administrativo | `conceitos/CONCEITO_PAINEL_ADMINISTRATIVO.md` | `modules/admin` |

Três repos separados no passo 2. Um quarto repo de produto só nasce
quando um cliente real unificar os três — e mesmo então os módulos
continuam isolados.

Não acrescentar "Conceito de CRM", "Conceito de Auth" nesta leva.
Auth é infraestrutura compartilhada mínima dentro de cada repo,
não um conceito desta leva.

---

## 4. O que cada repo conceitual já traz no dia em que nascer

Checklist de nascimento (ritual 1-N aplicado ao conceito):

- [ ] `README.md` diz o conceito em uma frase e o que **não** é
- [ ] `AGENTS.md` aponta para esta pasta normativa e lista frentes
- [ ] `docs/diario/` com Padrão + Ritual (execução, sem sufixo) vazios
      de fato de cliente, preenchidos de estrutura
- [ ] `docs/conceitos/CONCEITO.md` copiado do arquivo desta pasta
- [ ] `docs/ambiente/ENVIRONMENT_TABLE.md` com as env do conceito
      (nomes, sem valores reais)
- [ ] `package.json` + `npm install` documentado no Ritual
- [ ] `Cargo.toml` + `crates/` (mesmo que o crate inicial seja um bin
      `hello` — a linguagem já está no repo)
- [ ] `PASTA.md` em cada pasta de `src/modules/<dominio>` e em `crates/`
- [ ] Packet de exemplo `docs/diario/execucoes/_EXEMPLO-PACKET.md`
      marcado como **não executar** (família exemplo interna do
      conceito, não da Áurea)
- [ ] Tabela de frentes com uma linha só (o próprio conceito)
- [ ] Zero regra de negócio de outro domínio
- [ ] Zero secret

---

## 5. O que o passo 2 ainda não é

- Não é publicar na Vercel o conceito.
- Não é ligar Stripe de verdade no financeiro.
- Não é importar SKU de cliente no estoque.
- Não é dashboard da Máquina de Vendas.
- Não é MCP.

O passo 2 é o repo existir com o método dentro, para o passo 3 ser
um packet `MS-…` que implementa o primeiro aceite do conceito.

---

## 6. Como nasce, quando o humano autorizar o passo 2

Um packet por conceito, assignee Claude Code (scaffold + commit) ou
o braço que o humano nomear. Grok redige o packet a partir dos
arquivos em `conceitos/` e **não** scaffolda o app grande daqui,
salvo o humano verbalizar o contrário.

Ordem sugerida: Estoque → Financeiro → Admin. Admin depende de ter
pelo menos um módulo para administrar.

---

## 7. Teste de pronto do mapa (este arquivo)

Outra IA, lendo este arquivo + os três conceitos + a estrutura
Next.js, consegue redigir o packet de nascimento do primeiro repo
sem perguntar se Rust é acrônimo, sem omitir `cargo`/`npm`, e sem
puxar CD da Áurea.
