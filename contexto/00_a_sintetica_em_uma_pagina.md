# A Sintetica em uma página

> Resumo do que os repositórios dizem sobre a empresa. O detalhe, com a fonte de cada item, está em [_insumos/empresa_veluna_memorias.md](_insumos/empresa_veluna_memorias.md). O repositório **não** traz sócios, tabela de preços nem posicionamento escrito (o PDF institucional tem 0 byte).

## O que a Sintetica faz
- Produção de software e consultoria para clientes pessoa jurídica, com **IA e agentes** como diferencial ("Anti-SaaS, Anti-Coach" no site).
- Quatro frentes visíveis: (1) **marketing e criativos** (Veluna, Prompt-Lens), (2) **dados e leads B2B** (Finder, OSINT), (3) **agentes conversacionais operacionais** de WhatsApp (Zombee), (4) **sistemas sob medida** (Áurea Custódia, IOCUS, plataformas próprias).
- Pergunta que a empresa quer responder sobre si mesma: *"quanto da nossa operação acontece sem ninguém tocar?"*.
- Sistemas internos planejados (federação da Máquina de Vendas): **Máquina de Vendas**, **Demandas**, **Financeiro**, **CRM interno**. Nenhum dos três últimos existe ainda — é exatamente o que este repositório pode construir.

## Sócios e time (confirmado pelo Gabriel em 2026-10-27)
- **Sócios:** Gabriel Silva e Bruno Sabino. **Colaboradores:** Guilherme e Anderson. **Parceiro:** Adriano (Laks).
- Fonte das promessas e serviços: **sinteticasolutions.com.br** (sistemas sob medida, agentes de IA Zombee, mídia de performance e criativos com IA, auditoria e otimização de processos).

## Clientes (atualizado em 2026-10-27 — ver `06_respostas_do_gabriel_2026-10-27.md`)
Publicamente, todos aparecem como clientes e prova social da Sintetica. Na prática, **só o IOCUS tem fluxo real e formalizado para a Sintetica**; os demais são contratos do Gabriel, com Bruno e Gabriel posicionados como sócios.

| Nome | Situação | O que é | Trabalho |
|---|---|---|---|
| **IOCUS** | ativo, **formal com a Sintetica** | parque indoor (Buritis); repositório é do cliente (`iocusapp`) | plataforma completa em produção; agente de WhatsApp |
| **FENSOR** | ativo (do Gabriel) | serviço de **geração de criativos e gestão de tráfego** | — |
| **Via Permuta** | ativo (do Gabriel) | rede de permuta (~4.700 associados) | agente Zombee de WhatsApp em produção |
| **K2CON** | ativo (do Gabriel), **acabou de começar** | consórcios/financeiro | sistema de parcerias, social selling, LPs e automações, marketing e administrativo: ver `projetos/k2con.md` |
| **Áurea Custódia** | ativo (do Gabriel; Gabriel é sócio com 16%) | marketplace e custódia de moedas olímpicas | plataforma em produção + contrato de Marketing (Test-Run 3 do Prompt-Lens) |
| São José Viagens | ex-cliente, case no site | viagens rodoviárias de BH | copy, vídeo com IA, agente de WhatsApp (776 contatos → 40 vendas, ROI citado ~50) |
| BrainTune | **negócio do Gabriel**, não cliente | aulas de piano para adultos 40+ | copy e anúncios (set/2025–abr/2026) |
| **Prospects em desenvolvimento** | para fechar contrato | DOIZ Life (casas no Nordeste: catálogo 702 IDs + SDR), Mercure Hotels, Piemonte Hotel, Grupo All Hands, Grupo Colabor, Grupo Azzas, FAENOL | |

**Track n Field não é mais cliente** (histórico). **AEON é só prospect.** **Adriano (Laks) não é sócio, é parceiro** (infraestrutura de CRM/UAZAPI).

## Como o Gabriel trabalha (regras que valem para qualquer agente aqui)
- Ele é "o diretor": **não digita comandos de terminal** — o agente propõe, ele confirma, o agente executa.
- **Completude acima de rapidez**; escopo exato (pergunta simples não vira análise extra, diff ou commit); **não inventar regra** (opinião do agente vem rotulada).
- **Reportar falha na hora**, em mensagem própria; nunca enterrar no relatório final. Trabalho que não puder ser feito por inteiro: dizer isso na primeira linha, em negrito.
- **Ler MDs primeiro** (CLAUDE.md, README, índices → logs → código por último); não reler o repositório se um MD de execução já responde.
- **Git:** `git add -- <caminhos>` explícitos, nunca `git add -A`; toda resposta de fechamento começa pelo `git status`; em sistemas/sites/plataformas **não rodar typecheck/lint/testes/commit antes de terminar a execução completa**; em treino com VM, commitar de pouco em pouco.
- **Contas externas** (Vercel, GitHub, nuvem): sempre perguntar a conta e confirmar a ação; CLI autenticada é acesso, não permissão.
- **Dado de cliente** nunca entra no núcleo de método (`[SLOT]`); mídia de terceiros e exports brutos de conversa não são versionados; segredos só em variável de ambiente.
- **Preservação:** nunca excluir arquivo de método sem aviso; nunca renomear pasta conhecida; acervo nunca vira resumo.
- **Estrutura multiagente da conta:** Diretor → Sessão de controle → Agente A (executa uma branch) → Agente B (verifica) → agente de merge separado; uma frente = uma branch = um agente; canal "Double Agent" com entradas A-0NN/B-0NN. **Subagentes: a regra "sem subagentes" vale também neste ambiente (confirmado em 2026-10-27). Sempre perguntar antes; sem autorização expressa do Gabriel, presumir que não.**

## Identidade visual
- Roxo SINTETICA `#B1AAE4`, branco e cáqui; **"roxo é a máquina, branco é uma pessoa"**. Logos e animação em `C:\dev\Maquina_de_Vendas\visual_id\` e `C:\dev\sintetica_site\public\`.
- Vocabulário proibido nos produtos: *chatbot, bot, FAQ, dashboard*.
