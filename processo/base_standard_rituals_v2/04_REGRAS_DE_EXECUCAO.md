# Regras de Execução

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Standard Rituals for Development · bloco Regras de Execução
```

> Estas regras valem em todo repositório da stack canônica
> (Rust + Next.js + Supabase + Vercel + GitHub + npm; Docker/InnoSetup se couber).
> Quebra só com verbalização direta do humano nomeando a regra.

---

## 1. Organização melindrosa em subpastas

Todo repositório é desenhado para **várias features concomitantes** sem
uma derrubar a outra.

Consequências práticas:

- Feature nova vive na pasta da feature, não no arquivo-deus da raiz.
- Contrato compartilhado vive numa pasta de contrato, com MD que lista
  quem depende dela. Quem precisa mudar o contrato abre packet específico.
  Quem está fazendo tela não "já ajusta" o contrato.
- Backend, jobs, webhooks, UI e scripts de operação não dividem o mesmo
  diretório só porque "é mais rápido achar".
- A árvore é previsível entre Repositórios Conceituais (`09` e `15`)
  para um agente que já viu um conceito reconhecer o próximo.

Anti-padrão: pasta `utils/` que vira depósito de tudo que não se soube
onde pôr. Se não tem dono, não tem feature concomitante segura.

---

## 2. Toda pasta declara a si mesma

Cada pasta de produto tem um `README.md` ou `PASTA.md` (nome único por
repo, escolhido no Ritual de Sessão do produto e não misturado) que
lista:

1. Para que a pasta existe
2. Todos os arquivos e o papel de cada um
3. Caminhos que ela exporta (API interna, componentes, tabelas, eventos)
4. Caminhos que ela importa — **todas as conexões com outras pastas**
5. O que é proibido fazer aqui (ex.: "não importar UI", "não falar com
   Stripe direto, usar `billing/`")
6. Qual agente/frente costuma tocar esta pasta

Este MD existe para impedir o acidente clássico: feature nova edita um
arquivo "inofensivo" e derruba referência de outra pasta.

Quando o arquivo novo entra na pasta, o MD da pasta é atualizado **no
mesmo tópico**, não "depois na higiene". Pasta com MD velho é pasta
mentindo.

---

## 3. Conexões de API são desenhadas, não descobertas

Toda integração (HTTP de saída, webhook de entrada, SDK, OAuth, banco
externo, fila) tem documento próprio na pasta da integração:

```
docs/integracoes/<nome>/
  CONTRATO.md        o que entra e o que sai
  AUTH.md            como autentica, onde mora o secret, rotação
  FALHAS.md          timeouts, retry, o que o usuário vê
  MAPA.md            quem chama, quem é chamado
```

Não é permitido:

- Espalhar `fetch('https://...')` em componente de tela.
- Recriar cliente HTTP em três pastas para o mesmo provider.
- Mudar URL, versão de API ou payload sem atualizar `CONTRATO.md` no
  mesmo tópico.
- "Testar na produção para ver o shape".

Se a API ainda não foi verificada, o contrato registra o campo como
**não verificado** e a ação de verificar. Não inventa o shape.

---

## 4. Backend e servidores são explícitos

Tudo que envolve backend, server action privilegiada, job, cron, edge
function, migration, trigger, RLS, webhook receiver:

- Tem MD na pasta dizendo o que foi modificado e o porquê, no mesmo
  tópico da mudança.
- Não é "refatoração estética" no mesmo packet de uma tela.
- Não se "aproveita" para mudar naming de tabela no meio de uma feature
  de UI.
- Rollback precisa ser pensável. Se não é pensável, o packet está
  grande demais.

Mudança de backend sem MD de porquê é mudança que daqui a três semanas
ninguém ousa tocar.

---

## 5. Environment table e variáveis — registro vivo

Existe **um** MD atualizado constantemente no repo de produto:

```
docs/ambiente/ENVIRONMENT_TABLE.md
```

Ele explica, para cada variável / secret / tabela de config de
Supabase, Postgres, Google Cloud, Vercel, etc.:

| Campo | Obrigatório |
|---|---|
| Nome | sim |
| Onde vive (Vercel / `.env.example` / Secret Manager / dashboard) | sim |
| Para que serve | sim |
| Quem lê (serviço, pasta, job) | sim |
| O que quebra se mudar | sim |
| Pode mudar sem packet? | sim (quase sempre não) |
| Valor de exemplo não-secreto | sim |
| Valor real | nunca no MD, nunca no chat |

Criou variável nova? Atualiza a tabela no mesmo tópico.
Achou variável órfã? Entra no Relatório de Modificações e no CD, não
se apaga "para limpar".

---

## 6. Chaves, DNS, registros de servidor — controle e quase-imobilidade

Registrar **toda** criação ou alteração de:

- chaves e service accounts
- environment tables
- registros DNS
- buckets, filas, projetos de cloud
- webhooks em provider externo
- domínios, certificados, redirects

O registro vive em `docs/ambiente/MUDANCAS_INFRA.md`, append-only,
com data, autor (humano ou assignee), motivo, e como reverter.

Lei do Doc:

> JAMAIS editar registros DNS ou dados de servidores sem absoluta
> necessidade.

Absoluta necessidade não é "ficaria mais bonito o subdomínio". É
"o serviço não resolve sem isso". Mesmo então: o agente **não**
inventa o clique no painel. Pede ao humano com o valor exato, o
provedor, o registro antigo, o registro novo, e o porquê.

Token, chave e secret **nunca** entram em artefato, packet, MD de
branch, relatório ou chat. O MD cita o **nome** da variável.

---

## 7. Se você pode fazer, faça. Se não pode, avise agora

Lei do Doc:

> Se você pode você mesmo fazer uma execução, faça; se não conseguir,
> ME AVISE IMEDIATAMENTE e me dê o código e onde executar e para que
> serve.

Complemento das Efficiency Rules: se o caminho fácil é o humano rodar
um `winget`, baixar extensão, mudar variável na Vercel, clicar num
DNS — e isso **não é crítico** — o agente não constrói turnaround.
Avisa e espera.

Formato do aviso:

```
Não consigo executar daqui.
O que precisa ser feito: [comando ou clique]
Onde: [máquina local / Vercel / Cloudflare / GCP / …]
Para quê: [uma frase ligada ao aceite do packet]
Quando eu puder continuar: [próximo ato]
```

Proibido:

- Ficar tentando três workarounds em silêncio por meia hora.
- Pedir permissão genérica ("posso tentar outra coisa?").
- Escrever um proxy local para evitar um `winget`.

---

## 8. Escrita de código sob estas regras

- O packet define `touch` e `do_not_touch`. Arquivo fora de `touch`
  não é "pequeno demais para contar".
- Uma frente por vez. Se a execução revelou que outra pasta precisa
  mudar, isso vira tópico novo ou packet novo — não um pulo silencioso.
- Comentário no código não substitui o MD da pasta. O MD é para o
  agente seguinte. O comentário é para o compilador humano no diff.
- Gerador, script e arquivo temporário não ficam ao lado do
  entregável do usuário. Nesta conta Grok: temporário em `/tmp`,
  entregável em `artifacts/`.

---

## 9. Segurança proporcional, combinada antes, nunca automática

- Nenhum agente cria por conta própria trava, filtro, lista de permissão,
  confirmação, limite de tentativas, expiração de chave, regra de aceite
  obrigatória, varredura ou remoção de segredos, nem qualquer função de
  segurança. Vale também para travas em contratos e regras de negócio.
- Segurança é combinada com o humano ANTES de implementar (o que protege,
  de quê, quanto custa em atrito) e entra com ID e data.
- O nível é proporcional ao sistema: aplicação, tamanho comercial,
  sensibilidade dos dados e uso. Sistema interno de uso de uma só pessoa
  tem o nível mínimo: nada pode bloquear a execução.
- Chaves, tokens e segredos nunca são apagados, mascarados ou removidos
  automaticamente; token novo nasce sem expiração (ou com o máximo
  permitido, dito ao humano). Valores ficam num MD privado fora do Git.
- Achou que falta segurança? Sugira em uma linha. Não implemente.
- Trava existente impede a execução? Remova e avise.

---

## 10. Todo chat, agente e subagente tem nome e descrição que batem com o que faz

- Ao abrir chat, sessão, agente, subagente, job, tarefa ou packet: nome
  curto (`<Frente>: <o que faz>`, até 60 caracteres) e descrição de execução
  de uma frase com escopo e resultado esperado.
- Trabalho novo = agente novo com nome novo; não reaproveitar agente antigo
  com nome desatualizado. Assunto mudou: renomear o chat ou abrir outro.
- Nome e descrição são o que o humano vê nos painéis e o que o agente
  orquestrador lê. Nome errado estraga a visualização e o raciocínio.
- No fechamento, conferir que o nome ainda bate com o que foi feito.

---

## 11. Teste de pronto deste artigo

Um agente novo, lendo só o MD da pasta e o ENVIRONMENT_TABLE, sabe
o que pode importar, o que não pode mudar, e o que precisa pedir ao
humano. Ele não descobre isso varrendo `src/`.
