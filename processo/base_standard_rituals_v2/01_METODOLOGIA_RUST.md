# Metodologia RUST — constituição da Máquina de Softwares

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Standard Rituals for Development (Drive) · Padrão Operacional Diário (formato) · AGENTS.md
Versão:      1.2 — stack canônica de uso + ciclo de nascimento (17/09/2026)
```

> Companheiro do `01_METODOLOGIA_RUST_RESUMO.md`. Este diz por quê e até onde.
> Aquele só manda. Se você precisa executar agora, abra o resumo.

---

## 1. O que estamos construindo, em uma frase

Um **sistema operacional de desenvolvimento** que gasta token uma vez na absorção
e no raciocínio, e gasta token de IDE só na execução recortada — de modo que qualquer
projeto com repositório possa ser tocado por vários agentes sem o humano reexplicar
contexto, e sem o agente reler o repositório a cada parágrafo.

Não é documentação de produto. Documentação descreve o que existe. Isto **produz
decisão e entrega**: cada sessão começa com um alvo recortado e termina com
artefato + relatório + critério de pronto.

Não é a Máquina de Vendas. A Máquina de Vendas é superfície. Isto é método.

---

## 2. O que RUST significa neste cérebro

**Rust é a linguagem de programação.** Não é acrônimo. Não é apelido
dos rituais desta pasta. A versão 1.0 deste arquivo inventou quatro
letras (Ritual / Unidade / Segmentação / Teste) — isso está **revogado**.

A ideia é uma **stack canônica igual em todo projeto**, para qualquer
ideia, HTML de IA, script ou artefato virar repositório sem redesenhar
ferramenta. Os rituais (Session Start/End, Efficiency, packet, MD de
branch) vivem **em cima** dessa stack; não a substituem.

### Stack canônica — todo projeto nasce assim

| Peça | Papel | Quando |
|---|---|---|
| **Rust** | Linguagem da camada nativa / CLI / wasm / serviço / driver | Padrão. `cargo` (build, test, clippy, fmt) no ritmo das Efficiency Rules — no tópico fechado ou no fim da branch, não a cada arquivo |
| **Next.js** + JavaScript/TypeScript | Superfície web, App Router, npm | Padrão. `npm install` é o caminho de dependência JS. Não inventar gerenciador paralelo sem pedido |
| **Supabase** | Auth, Postgres, storage, edge quando o conceito persistir | Padrão quando houver dado |
| **Vercel** | Host do Next.js | Padrão da superfície web |
| **GitHub** | Repo, branch, PR, Actions se existirem | Padrão |
| **npm** | Instalar e rodar a parte JS | Padrão |
| **Docker** | Isolar runtime / serviço | Só quando o alvo precisar |
| **InnoSetup** | Instalador / driver / executável Windows | Só quando o alvo precisar entregar binário em máquina |

Mesma base → mesmo Ritual de Sessão, mesmos comandos de baseline,
mesmo jeito de transformar artefato em repo. Conceito novo não
escolhe stack “porque desta vez é mais simples”.

### Leis do método (não são o nome da linguagem)

Continuam valendo, agora com o nome certo — são os Standard Rituals,
não o Rust:

- Toda sessão tem abertura e fechamento escritos.
- Unidade de troca = Task Packet + MD de execução da branch. Sem acceptance, não despacha.
- Uma frente, uma branch, um agente.
- Testa-se o chunk ou a branch (incluindo `cargo test` / `clippy` / `npm run typecheck` / lint do Next), não cada parágrafo. O MD da branch é o handoff.

Commit, lint e teste **existem** nesta stack (`cargo`, `npm`, Actions).
O que as Efficiency Rules proíbem é rodá-los a cada arquivo escrito
e transformar isso em prolixidade. O ecossistema manda ter a ferramenta;
o ritual manda **quando** ela roda.

### Como usar sempre esta stack (não negociar por projeto)

A stack não é um cardápio. É o chão. Qualquer ideia — texto, HTML de
IA, script, planilha, conceito de estoque — entra no mesmo trilho.
Trocar de host ou de framework “só neste” é o que impede o agente
seguinte de executar sem perguntar.

**Ordem de uso, sempre a mesma:**

1. **F0 fala produto, não ferramenta.** O humano define o que o
   sistema é. Grok não oferece Rails. Só marca se vai ter dado
   (Supabase), binário Windows (InnoSetup) ou isolamento (Docker).
2. **F1 nomeia as peças da stack no mapa**, sem instalá-las.
   Rotas → Next. Entidades → tabelas Supabase futuras. Nativo →
   crate. Env → nomes (e valores se o humano já passou).
3. **F2 ignora a stack de propósito.** HTML + JS numa pasta só
   (`poc-html/`). Sem `create-next-app`, sem cargo, sem Vercel.
   Aprova-se o clique, não o deploy.
4. **F3a materializa a stack no disco e no GitHub.** Next +
   `package.json` + `npm`. Rust + `Cargo.toml` + `crates/` mesmo
   que o crate ainda seja hello. Ritual deste slug já com os
   comandos reais. Um commit de nascimento. `gh repo create`.
5. **F3b liga a nuvem padrão.** Supabase = dado. Vercel = web.
   Env e buckets saem do Perfil (Doc ou arquivo local, inclusive
   senha/token se o humano gravou lá). O agente configura. Não
   escolhe Netlify “porque o login da Vercel falhou” — avisa e
   espera o clique.
6. **F3c absorve commodity no GitHub público** para não
   reescrever auth helper, uploader, padrão de server action.
   Pousa no `touch` da árvore já existente. Não puxa outro
   framework junto.
7. **F3d instala a stack na máquina.** winget/rustup/Node/VS Code
   + extensões fixas + `npm i` + `cargo` + auth com o Perfil +
   `code <pasta>` + primeiro `dev`. Quem controla a máquina
   executa. Grok despacha o packet, não finge o winget.

**Papel de cada peça, em uma linha de decisão:**

| Se o problema é… | A peça é… | Não é… |
|---|---|---|
| Tela, rota, form, API JS | Next.js + npm | HTML eterno, outro framework |
| Conta, regra pura, CLI, wasm, driver, .exe | Rust + cargo | JS “porque é mais rápido de gerar” |
| Dado persistido, auth, arquivo | Supabase | SQLite solto, Firebase |
| Publicar a web | Vercel ligado no GitHub | Host improvisado |
| Versionar e absorver código | GitHub | zip no Drive como repo |
| Isolar runtime | Docker, e só então | Docker em todo hello-world |
| Instalador / driver Windows | InnoSetup, e só então | script .bat eterno |

**O que “usar sempre” proíbe, na prática:**

- Começar o produto no Next para pular o HTML.
- Fazer o HTML e nunca promover à stack.
- Ter dois jeitos de persistir no mesmo MVP.
- Instalar a nuvem no F2.
- Pesquisar repo público antes da árvore existir.
- Inventar trava (incluindo trava de secret) que atrasa o
  nascimento. 90% destes projetos não carregam dado perigoso.
  Limpar credencial é pós-MVP.

Cronologia fechada, com runbook e quem executa cada passo:
`16_CICLO_DE_NASCIMENTO.md`.

---

## 3. Os três problemas que esta máquina resolve

### 3.1 Custo de retomada

Todo recomeço queima trinta a noventa minutos redescobrindo onde parou. Com
vários projetos e vários agentes, isso não aparece como linha de timesheet —
aparece como token, como branch divergente e como "deixa que eu olho o repo
de novo".

A cura não é memória de chat. Chat some. A cura é arquivo versionado com nome
previsível: Ritual, MD de branch, Session End, Packet.

### 3.2 Divergência silenciosa

Documento, repositório, painel de hospedagem e memória de conversa divergem.
O perigo não é divergirem. É divergirem **sem ninguém perceber**. Contradição
que não produz erro de tela é a mais cara que existe.

Por isso existem Version Comparison (append-only) e Critical Debugs (reescrito).
Por isso cada pasta de produto leva um MD que declara o que ela contém e com
quem ela se conecta. Por isso environment table tem registro próprio.

### 3.3 Contexto que não escala para vários agentes

Explicar o projeto quatro vezes por dia é o anti-sistema. O contexto tem de
estar escrito. O agente novo lê o packet, o MD da branch e o Session End
anterior. Se ainda assim ele clonar e varrer `src/` por conta própria, ele
está destruindo o motivo de os MDs existirem.

Esta é a frase que o Doc de origem crava e que esta constituição eleva a lei:

> A razão de existirem tantos relatórios e MDs constantes é para **não
> precisar ler o repositório toda hora**.

---

## 4. Relação com o Padrão Operacional Diário (cinco artefatos)

O Padrão Operacional Diário já existia. Ele resolve o **dia de leitura**.
Os Standard Rituals + a stack Rust/Next envolvem o dia de leitura e o
**dia de execução** no mesmo sistema, e proíbem usar o ritual de leitura
como desculpa para varrer o repo numa execução recortada.

Os cinco artefatos continuam sendo exatamente estes, no projeto-alvo:

| Artefato | Vida | Papel |
|---|---|---|
| Ritual de Sessão (+ resumo) | Permanente; muda com estrutura | Como entrar no projeto |
| Leitura do Repositório (+ resumo) | Um por dia | O que o repo é hoje |
| Version Comparison (+ resumo) | Append-only | Memória longa |
| Critical Debugs | Reescrito | O que está aberto agora |
| Primeiras Ações do Dia | Um por dia | O que cabe hoje |

Eles vivem em `docs/diario/` do **repositório de produto**, não nesta pasta.
Esta pasta governa **quando** esses artefatos são gerados e **quando são
proibidos**.

| Tipo de sessão | Cinco artefatos | MD de branch | Packet |
|---|---|---|---|
| GIT ANALYSIS / "leitura" | Obrigatórios. Sem alterar código. | Não | Não, a menos que a leitura termine em dispatch |
| Execução de feature | Proibidos como desculpa para varrer o repo | Obrigatório desde o primeiro ato | Obrigatório se houver outra IA ou branch |
| Pergunta pontual / "me diz X" | Proibidos | Proibido criar | Proibido |
| Session End | Não regenera leitura | Atualiza estado final | Fecha ou devolve |

---

## 5. Os quatro blocos do Doc, elevados a lei

### 5.1 Session Start

Não é um único script. É um **roteador**. O primeiro ato do agente é
classificar o pedido em um de quatro tipos e obedecer só aquele ritual.

Tipos: pergunta pontual · execução recortada · leitura diária · sessão
nova em repo ainda sem artefatos.

Detalhe operacional: `02_SESSION_START.md`.

### 5.2 Session End

Nenhuma sessão de execução morre no último commit. Morre em três
relatórios (execuções, modificações estruturais, features/correções de
negócio) e, quando houve merge, no protocolo de higiene de pastas —
que **pergunta ao humano antes de apagar**.

Detalhe: `03_SESSION_END.md`, `13_RELATORIOS.md`, `08_HIGIENE_DE_PASTAS.md`.

### 5.3 Regras de Execução

O repositório é organizado para várias features concomitantes não se
derrubarem. Toda pasta declara seus arquivos e suas conexões. Backend,
env, DNS e chaves têm MD próprio e são modificados só com necessidade
absoluta. Se o agente puder fazer, faz. Se não puder, avisa na hora e
entrega o comando + o lugar + o para quê. Não inventa turnaround.

Detalhe: `04_REGRAS_DE_EXECUCAO.md`, `09`, `10`.

### 5.4 Efficiency Rules

O bloco que existe porque os agentes estavam destruindo o sistema que
deveria poupá-los.

Proibições centrais, em forma curta (o artigo 05 as justifica uma a uma):

1. Não execute além do que foi pedido quando o pedido foi exato.
2. Não releia o repositório se um MD já responde.
3. Não rode typecheck/lint/suíte a cada arquivo escrito.
4. Abra o MD de execução da branch no primeiro ato; atualize a cada tópico fechado.
5. Branch de "revisar, testar e melhorar" só depois do merge de todas as branches de entrega.
6. Commit em chunk funcional, não a cada edição.
7. Packet e MD executivo listam exatamente o que ler. O resto é fora de escopo.
8. Caminho fácil + tarefa manual não-crítica → pedir ao humano. Sem turnaround.

---

## 6. Unidade de troca

Pedido "mandar para o Claude" vira Task Packet, não parágrafo.

Campos mínimos (sem um deles o packet não sai):

```
id, project, assignee, branch, ref_commit,
touch, do_not_touch, invariants, acceptance, budget_hint,
corpo dual (o que fazer / o que não fazer)
```

Sem `acceptance`, não despacha. Detalhe em `11_TASK_PACKET.md`.

---

## 7. Papéis

| Quem | O que faz nesta máquina |
|---|---|
| Grok (Veluna Orquestra) | F0–F1, HTML de prova neste workspace, árvore/rituais, packet F3, pesquisa F3c. Não finge winget na máquina do humano. |
| Claude Desktop / Code / Cowork local | F3a push, F3b painel/CLI, F3d (VS Code, extensões, npm, cargo, auth com o Perfil). Commita. |
| Codex / Antigravity / Copilot | Braços. Uma frente, uma branch, depois do repo existir. |
| Periskope + Sim Studio | Runtime de fluxo, quando o produto tiver fluxo. |
| Humano | F0 (o produto). Aprovação do HTML. Perfil no Doc/arquivo. 2FA/UAC. Packet de regra de negócio / legado. |

Grok não finge que é o IDE. Claude não finge que precisa redescobrir o
que já está no packet. O braço não escolhe uma segunda frente "já que
está com o repo aberto".

---

## 8. O que vem depois desta formalização

Qualquer projeto novo — não só conceito — entra pelo
`16_CICLO_DE_NASCIMENTO.md` (F0→F3d). Repositórios Conceituais
(`15`) são o mesmo ciclo já aplicado a estoque / financeiro /
admin, para nascerem na stack sem redesenhar a árvore.

Repositórios Conceituais: orgs inteiras na stack canônica (Rust +
Next.js + Supabase + Vercel + GitHub + npm; Docker/InnoSetup se o
alvo pedir), cada uma ensinando um conceito de produto (estoque,
financeiro, painel admin, etc.) com MDs conceituais e os rituais
desta pasta já plantados em `docs/diario/` e `docs/conceitos/`.

Não criar o repo conceitual antes desta pasta estar legível por outra IA.
Não copiar regra de negócio de Áurea, Track n Field ou Via Permuta para
dentro do conceito. O conceito é estrutura + ritual + invariantes
**daquele** domínio, ainda vazias de regra de cliente real.

Mapa: `15_REPOSITORIOS_CONCEITUAIS.md`.

---

## 9. As cinco fases desta máquina

| Fase | Estado | O que acontece |
|---|---|---|
| 1 | Formalização (hoje) | MDs normativos existem. Humano + Grok escrevem. Packet ainda pode ter ponte humana. |
| 2 | Packet atravessa | Um packet de verdade é executado por outra IA sem ela pedir contexto que já estava no arquivo. |
| 3 | Ritual no repo de produto | Todo repo novo nasce com `docs/diario/` e MD por pasta. |
| 4 | Repositórios Conceituais | Estoque, financeiro, admin, etc., como orgs clonáveis. |
| 5 | Orquestração | Veluna Control MCP lista/claim/complete/fail. Não construir o server antes da fase 2. |

A fase 5 da Máquina de Vendas (dashboard de três telas) é outro produto.
Não esperar painel para o método valer.

---

## 10. Regra da honestidade

Seção vazia se escreve "nada nesta sessão" e segue. Inventar item para
o relatório parecer completo destrói a confiança no dia em que o item
for real.

Fato não verificado se escreve **não verificado** e vira ação, não
afirmação.

---

## 11. Como uma regra desta constituição quebra

Só com verbalização direta do humano, nomeando a regra.

Exemplos que **não** quebram regra:

- "pode seguir"
- "usa teu critério"
- "não precisa ser tão burocrático" (isso é pedido para ser mais curto na prosa, não para pular Session End)
- silêncio

Exemplos que quebram:

- "nesta sessão não escreva MD de branch"
- "pode lintar cada arquivo, eu quero"
- "releia o repositório inteiro mesmo tendo o MD"

O agente registra no Session End qual regra foi suspensa, por quem, e
até quando.

---

## 12. Teste de pronto desta constituição

Um agente que nunca viu o projeto, lendo só este arquivo e o índice,
consegue responder:

1. O que é a stack canônica (Rust linguagem, Next.js/JS, Supabase,
   Vercel, GitHub, npm, Docker/InnoSetup quando couber) e que RUST
   **não** é acrônimo dos rituais.
2. Quando é proibido ler o repositório.
3. Qual é a unidade de troca com outra IA.
4. O que fazer no fim da sessão.
5. Qual a diferença entre esta máquina e a Máquina de Vendas.
6. A cronologia F0→F3d e em que fase cada peça da stack entra.
7. O que precisa existir antes de nascer um Repositório Conceitual.
