---
name: sintetica-vercel-maquina-standard
description: Obrigatória antes de qualquer deploy, push que gera deploy, criação de projeto ou mudança de configuração na Vercel, pela CLI, pelo MCP, pela API ou pelo painel. Garante máquina de build Standard (nunca Elastic, Enhanced ou Turbo sem ordem) e builds só do que mudou. Use também quando a fatura da Vercel vier alta.
---

# Vercel: máquina Standard e menos builds (Sintetica)

## O que custa

- No plano Pro **todo build é cobrado por minuto de CPU** (cerca de US$ 0,0035). Standard **não é grátis**: é uma máquina menor (4 vCPU). Turbo tem 30 vCPU, cerca de 7 vezes mais por minuto. Elastic sobe de tamanho sozinha.
- Projetos novos de times pagos nascem em **Elastic**.
- A maior economia é **não disparar build** (skill `sintetica-commit-so-no-fim`).
- **Armazenamento de deployments** (`Deployment Storage`) também pesa e pode custar mais que o build: cada deploy guardado ocupa espaço até vencer a retenção. Menos deploys e retenção menor reduzem os dois.

Confira os preços na documentação da Vercel antes de citar um número: eles mudam.

## Regras

1. Todo projeto em `standard`, seleção fixa.
2. **NUNCA** usar `vercel deploy --turbo`, `#VERCEL_BUILD_MACHINE=TURBO` na mensagem de commit ou `--build-machine turbo|enhanced|elastic`.
3. Máquina rápida só quando o dono disser que o deploy é urgente, e só naquele deploy (`--turbo`), sem mudar a configuração do projeto.
4. Nunca fazer `vercel logout` ou `vercel login` por cima de uma conta já logada. Use `--scope <time>`.

## Conferir e configurar (CLI)

```bash
vercel whoami
vercel teams ls
vercel project update <projeto> --build-machine standard --scope <time> -y
vercel api "/v9/projects?limit=50&teamId=<teamId>" --scope <time>   # ver resourceConfig.buildMachineType
```

No Git Bash, rode `export MSYS_NO_PATHCONV=1` antes de `vercel api`.

Padrão do time para projetos novos (só dono do time):

```bash
vercel api "/v2/teams/<teamId>" -X PATCH --input team.json --scope <time>
# team.json: {"resourceConfig":{"buildMachine":{"default":"standard"}}}
```

## Pelo MCP

`update_project` com `resourceConfig: {"buildMachineType": "standard", "buildMachineSelection": "fixed"}`. Antes, confira com `list_teams` se o MCP está no time certo. Se não estiver, use a CLI com `--scope` ou o painel.

## Pelo painel (quando CLI e MCP não têm permissão)

Abrir o navegador interno, pedir à pessoa que entre na conta (nunca digitar senha por ela) e ir em:

- Time: `Settings > Build and Deployment > Build Machines`
- Projeto: `Project Settings > Build and Deployment > Build Machine`

Ao salvar o padrão do time, o painel abre uma confirmação com a caixa "Also apply to existing projects". Deixe marcada quando a ordem for Standard em tudo, clique em `Set as Default` e recarregue a página para conferir.

## Fatura alta: onde olhar (painel, só leitura)

- `vercel.com/<time>/~/usage`: ciclo atual por produto (Build CPU Minutes, Deployment Storage, Functions, assinaturas) e quanto do crédito incluído já foi usado.
- `vercel.com/<time>/~/settings/billing`: orçamento, add-ons e assentos.
- `Settings > Build and Deployment > Deployment Retention Policy`: dias de guarda por tipo de deploy. **Mudar retenção, add-on, assento ou orçamento só com o OK do dono** (apaga deploys antigos ou muda cobrança).

## Builds só do que mudou

- Monorepo: cada projeto com "Root Directory" e um passo de ignorar build.
- O passo deve comparar com o **último deploy**, não com o commit anterior (`HEAD^`), senão um push com vários commits pode pular um projeto que mudou:

```bash
[ -n "$VERCEL_GIT_PREVIOUS_SHA" ] && git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- .
```

- Deixe preview desligado nas branches que ninguém olha.
- Mudança de configuração que não seja a máquina Standard: peça o OK do dono antes.

## Fim

Relate projeto por projeto: máquina antes, máquina depois, e o que ficou sem permissão.
