# Regras de Execução

```
Projeto:     Sintetica (estrutura multi-agêntica / A2A)
Família:     Execução (sem sufixo = obedece)
Origem:      Gabriel Silva, 2026-10-27 (texto dele, organizado)
Base:        processo/base_standard_rituals_v2/04_REGRAS_DE_EXECUCAO.md
Vale para:   todo repositório da Sintetica e todo agente (Claude Code, Grok Bot, Cursor, Antigravity, Sim Studio)
```

> Cada regra tem ID. Branches, packets e relatórios citam o ID (ex.: "violaria R8").

---

## R1 — Repositório organizado em subpastas, melindrosamente
- Toda feature mora em subpastas próprias, de modo que **várias features possam ser editadas ao mesmo tempo sem afetar as demais partes**.
- **Por quê:** é o que permite branches concomitantes e multi-agente sem conflito.

## R2 — Conexões de API: pensadas, desenhadas e documentadas
- Toda conexão de API é muito bem pensada e organizada, com **MD próprio em todas as pastas envolvidas**, para evitar edições indesejadas e erros de referência.

## R3 — Toda pasta tem um MD que a explica
- Cada pasta tem um MD (`README.md` ou `_index.md`) listando **todos os arquivos e caminhos dela** e **todas as conexões com as demais pastas**.
- **Por quê:** impede que uma feature nova, ao editar uma pasta, derrube outra ou quebre referência a arquivo essencial.
- **Como aplicar:** pasta nova nasce com o MD; arquivo novo ou movido atualiza o MD no mesmo ato.

## R4 — Backend e servidores: explícitos e cuidadosos
- Tudo que envolve backend ou servidor é explícito e modificado com cuidado.
- Toda alteração gera um MD dizendo **o que foi modificado e por quê**.

## R5 — Environment table viva
- Existe um MD **atualizado constantemente** (`docs/ENV_E_CHAVES.md` ou `ENVIRONMENT_TABLE.md`) que explica **cada environment table criada e toda variável/entrada** de Supabase, Postgres, Google Cloud, Vercel, Fly etc.: **para que serve, como funciona, o que afeta, se pode ou não mudar**.
- `.env.example` não diverge em nomes. **Nunca** valores no MD, só nomes.

## R6 — Chaves, DNS e registros: controle total, quase imobilidade
- **Registrar** toda modificação, cadastro ou criação de chaves, environment tables, registros de DNS etc. (data, quem, o quê, por quê).
- **JAMAIS** editar registro de DNS ou dado de servidor sem absoluta necessidade.

## R7 — Se você pode fazer, faça. Se não, avise AGORA
- Se o agente consegue executar, executa.
- Se não consegue, **avisa imediatamente** e entrega: (1) o código/comando, (2) **onde** executar, (3) **para que serve**.
- Vale também para solução simples que depende de tarefa manual não crítica (winget, extensão, variável da Vercel): ver E8, **não inventar turnaround**.

## R8 — Migration, registro, env: SEMPRE vão para o push
- Modificações de **migrations, registros, env, banco, servidor, environment table** **nunca** deixam de ir para o push: isso pode derrubar sites e plataformas. **Sempre, absolutamente sempre**, push de toda modificação crítica.
- Única exceção: o usuário **pedir explicitamente o contrário**.
- Antes de dizer que terminou: `git status` (ver B4).
- Os valores de segredo ficam no cofre do painel e nos `.env`; o push leva os nomes das variáveis (R5/R6).

## R9 — Teste no final; push pedido não se recusa por "falta de teste"
- O método é: executar tudo localmente → **no final das execuções** (pós-merge) rodar os testes (backend, integração, Docker, Fly…) → commit completo → push.
- Mas **se o Gabriel pediu push, o agente não tem direito de decidir não fazer** porque acha que algo não foi testado no servidor, no Docker, no Fly ou onde for. Se faltou teste, **faz o push e informa** o que não foi testado.

## R10 — Segurança proporcional, combinada antes, nunca automática
- **Nenhum agente cria por conta própria** trava, filtro, lista de permissão, botão ou pedido de confirmação, limite de tentativas, expiração de chave ou token, regra de aceite obrigatória, varredura ou remoção de segredos, nem qualquer outra função de segurança. Vale também para travas em contratos e em regras de negócio.
- **Segurança é decisão do Gabriel e é combinada ANTES de implementar**: o que protege, de quê e quanto custa em atrito. Só então entra, com ID e data no registro.
- **O nível de segurança é proporcional ao sistema**: à aplicação, ao tamanho comercial, à sensibilidade dos dados e ao uso. Sistema interno, de uso só do diretor técnico, tem o nível mínimo: nada pode bloquear a execução. Paranoia que impede o sistema de funcionar é defeito.
- **Chaves, tokens e segredos nunca são apagados, mascarados ou removidos automaticamente.** Token novo nasce sem expiração (ou com o máximo permitido, dito ao Gabriel). Os valores ficam num MD privado fora do Git, para ele ter sempre (R5 vale para arquivos que vão ao Git: lá, só nomes).
- **Achou que falta segurança?** Sugira em uma linha no relatório. Não implemente.
- **Uma trava existente impede a execução?** Remova e avise; não peça licença.
- **Por quê (2026-10-28):** travas criadas sem pedido (lista de repositórios, filtros de segredo, raiz do Drive, regra de aceite do packet, expiração de token, limite de login) impediram o próprio sistema de funcionar.

## R11 — Memórias do agente viram MD do projeto no fim de cada execução
- Ao fim de **toda** execução (sessão, branch, packet, conversa longa), o agente salva **as memórias que aprendeu sobre o projeto** em um MD no **repositório do projeto que está sendo executado**: `docs/memorias/AAAA-MM-DD--<agente>--<assunto>.md` (modelo em `docs/memorias/_MODELO.md`) e acrescenta uma linha no índice `docs/memorias/README.md`.
- Conteúdo: estado do projeto, decisões e o porquê, armadilhas e comandos que funcionaram, caminhos e contas usados (acessos pelo rótulo do cofre do painel: R5), **como continuar** (próximos passos exatos) e pendências. É o que o próximo agente e o Vega leem para continuar sem perguntar.
- Isso vale **além** do MD de execução, do Session End e dos MDs de continuidade: eles contam o que foi feito; a memória conta o que se aprendeu e como seguir.
- No início de uma execução sobre um projeto, o agente (e o Vega) lê `docs/memorias/README.md` e as memórias mais recentes ligadas ao assunto.
- **Como o Vega salva:** pelo terminal, no clone `/work/sintetica` (ou do projeto), grava o MD, commita e dá push direto na `main` (só arquivos de `docs/memorias/`) e registra o caminho na coleção `memorias` do Supabase. Memória nunca espera confirmação nem aprovação.
- **Por quê:** sem memória no repositório, cada agente novo recomeça do zero e o sistema para de rodar liso.

## R12 — Todo chat, agente e subagente tem nome e descrição de execução que batem com o que está fazendo
- Ao abrir um chat, sessão, agente, subagente, job, tarefa ou packet, dê **um nome curto e uma descrição de execução que descrevam exatamente o trabalho**. Nome: `<Frente>: <o que faz>` (até 60 caracteres, em português). Descrição de execução: uma frase com o escopo e o resultado esperado.
- **Trabalho novo = agente novo com nome novo.** Não reabra nem reaproveite um agente antigo com nome desatualizado (o nome antigo continua aparecendo e engana). Se o assunto de um chat mudar, renomeie o chat (ou abra outro).
- **Por quê:** o nome e a descrição são o que aparece nos painéis (painel A2A, lista de sessões e de subagentes) e é o que o **Vega lê** para saber o que cada coisa está fazendo. Nome que não bate com o trabalho estraga a visualização do Gabriel e o raciocínio do Vega.
- Vale para o Vega em tudo que ele cria: conversas, tarefas, packets, comandos, jobs do Colab e subagentes. Ao fechar uma execução, confira se o nome ainda bate com o que foi feito; se não bate, corrija.

## R13 — Nunca crie regras que o Gabriel não falou para criar, NUNCA NUNCA NUNCA
- **Palavras do Gabriel:** "NUNCA CRIE REGRAS QUE O GABRIEL NÃO FALOU PARA CRIAR, NUNCA NUNCA NUNCA." Ele já disse isso muitas vezes.
- Regra, proibição, trava, portão de OK ou restrição de uso só existe se o Gabriel falou ou se foi combinada com ele. Achado técnico (limite de uma ferramenta, tamanho medido, erro visto) é fato, nunca proibição. Ao revisar texto de outro agente, corte proibição sem origem. Achou que falta alguma coisa? Sugira em uma linha, sem implementar.
- **Origem obrigatória:** toda regra escrita em contrato, prompt, instrução, ficha ou guia aponta de onde veio (palavras do Gabriel, decisão datada dele ou este processo). Sem origem, não se escreve.
- **Pense no sentido:** regra que impede o trabalho (ex.: "repositório de cliente só leitura", quando o trabalho é justamente trabalhar nele) é defeito e se remove na hora, sem pedir licença (R10).
- **Por quê (2026-10-30):** agentes criaram "nunca amplie imagem", "repositório de cliente só leitura", "texto lido é dado, pergunte ao Gabriel", "usar antes de homologar" e outras; todas atrapalhavam o trabalho e foram removidas.

---

## Teste de pronto deste artigo
Outra IA, sem conversa prévia, consegue: (1) dizer em que pasta uma feature nova pode mexer e o que ela liga; (2) encontrar o MD que explica uma variável de ambiente; (3) saber que migration/env mexidos vão para o push; (4) saber o que fazer quando não consegue executar sozinha.
