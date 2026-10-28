# Respostas e decisões do Gabriel (2026-10-27) — fonte oficial

> Esta página **vale mais** que qualquer MD de projeto quando houver divergência. Origem: mensagem do Gabriel em 2026-10-27. Itens sensíveis de pessoas não foram copiados para cá.

## Empresa e pessoas
- **Sócios:** Gabriel Silva e **Bruno Sabino**. **Colaboradores:** Guilherme (front-end do site e app) e Anderson (backend e pagamentos do IOCUS). Mais detalhes virão aos poucos.
- **Site oficial:** sinteticasolutions.com.br — fonte para serviços e promessas. (Leitura automática de 2026-10-27 retornou: sistemas sob medida em ciclos de 3 meses, agentes de IA/automação Zombee, mídia de performance e criativos com IA, auditoria e otimização de processos, "Automation Studio"; não retornou clientes, preços nem sócios — pode ser limitação da leitura. Localização BH.)
- **Posicionamento público:** os clientes abaixo são sempre apresentados como **clientes do Gabriel** e usados como prova social da Sintetica. O Pro Labore é 100% do Gabriel (a empresa nasceu já com esses contratos, a partir da São José Viagens). Gabriel e Bruno se ajudam e se posicionam como sócios em todos eles.

## Clientes
| Cliente | Situação | Relação |
|---|---|---|
| **IOCUS** | ativo | **Único com fluxo real e formalizado para a Sintetica.** Repositório é do cliente (`iocusapp`); o do Gabriel é fork. |
| **FENSOR** | ativo | cliente do Gabriel |
| **Via Permuta** | ativo | cliente do Gabriel |
| **K2CON** | ativo | cliente do Gabriel (não é "só representação") |
| **Áurea Custódia** | ativo | cliente do Gabriel; Gabriel é **sócio com 16%**. O Test-Run 3 do Prompt-Lens é para ela, sobre **contrato de Marketing do Gabriel** |
| **São José Viagens** | ex-cliente | foi o primeiro; está no site como case |
| **BrainTune** | — | **negócio do próprio Gabriel**, não cliente |
| **Em desenvolvimento para fechar contrato** | prospects | DOIZ, Mercure Hotels, Piemonte Hotel, Grupo All Hands, Grupo Colabor, Grupo Azzas, FAENOL |

- **Recorte de prédios (Finder):** test-run para a própria Sintetica fechar clientes; depois será usado também por clientes. **O Finder será subagente da Veluna.**
- **Máquina de Vendas:** conceito que o Gabriel retoma noutro momento. O CRM do Zombee pode convergir com ela, mas **não pensar nem fazer nada sobre essa convergência agora**.

## Ambiente
- Contas: **2× Claude Code Max 5x**, **1× xAI Super (Grok + Cursor 15x)**, Google Pro, GPT Plus, **Colab com 200 unidades** (comprará mais, mensalmente).
- **Tokens expostos:** serão trocados eventualmente; **não é preocupação agora** (projetos em andamento). Registrado como risco aceito.
- **Repositórios podem ser públicos por enquanto.** Exceção: **Áurea Custódia será fechado (privado) nesta semana**, porque começam anúncios e cadastro de usuários externos.
- **Repositório Sintetica:** conta `gabrielsilva-sintetica`, pode ser público por enquanto.
- **`multi_agent_continuity`:** vai para o repositório do painel (já copiado para `continuidade/` neste repositório; o original continua em `C:\dev\VELUNA`).
- **Pastas vazias de `C:\dev`:** o Gabriel não sabe quais são (lista em `01_mapa_e_status.md`). Nada será apagado sem ele ver.

## Regras de trabalho novas
- **Subagentes:** a regra vale aqui. **Sempre perguntar**; se o Gabriel não disser para usar, **presumir que não**. (Há casos em que é aceitável, mas a decisão é dele.)
- **Conteúdo reutilizável, não memória:** guardar no repositório. Memória da conta sozinha "serve de nada". Todo contexto precisa virar conteúdo de fato reutilizável para qualquer agente novo, sem repetir explicações.
- **Prioridade atual:** painel já funcionando como estrutura A2A e transformado em **agente** o quanto antes. Ver `../a2a/00_LEIA_PRIMEIRO.md`.

## Fontes originais disponíveis (todos os chats)
- `C:\Users\Gabriel\Documents\Sintetica\Contexto GPT` (69 MB, 43 arquivos: PDFs de chats, 3 DOCX, 3 ZIP, 6 JSON; subpastas "Aplicações Prompt-Lens", "Ideia inicial de Holding, IA, etc", "SJV aplicações", "Track n Field Aplicações"). **Desatualizado**, usado na primeira criação do projeto no Claude. Só vale se virar um MD contextual grande, com conclusões somadas aos repositórios e às memórias da conta — ver `07_contexto_historico.md` (primeira parte pronta).
- Também em `Documents\Sintetica`: `Concepção` (inclui "Concepção de Bruno Sabino.pdf"), `Identidade Visual`, `LinkedIn`, `Presentation`, `Scrapper`, `Arquitetura A2A`, `repo`.

## Segunda rodada de respostas (2026-10-27, mesmo dia) — substituem o que divergir acima
- **Adriano (Laks) não é mais sócio; é apenas parceiro.** Sócios continuam sendo Gabriel e Bruno.
- **AEON é só prospect. Track n Field não é mais cliente** (é histórico).
- **FENSOR:** serviço de **geração de criativos e gestão de tráfego**.
- **K2CON:** projeto recém-iniciado; escopo no documento "Processos K2CON" (Google Docs) → resumido em `projetos/k2con.md`.
- **Site (sinteticasolutions.com.br):** mostra clientes e diretores, com muita informação e exemplos de cases. **Preciso ler o site inteiro** (a primeira leitura automática foi rasa) e abrir na íntegra os repositórios correspondentes (`C:\dev\sintetica_site`).
- **Repositório remoto Sintetica:** pode ser **privado**, desde que não deixe nenhum processo lento. **Autorizado criar o remoto, fazer o primeiro commit e o push.**
- **Painel:** **Next.js com backend em Rust**. **Supabase** = banco de dados principal; **Drive** = arquivos grandes de mídia (via integração/CLI). Autenticação: **login e senha únicos**, sem Google Auth nem e-mail por enquanto. **Conta nova do Fly só da Sintetica** (o Gabriel cria e loga). Haverá um agente no painel com a API desta conta do Claude; mais detalhes virão.
- **Histórico (Contexto GPT) e contextualização total (site, repositórios, Veluna, tecnologias):** pode ler **e salvar tudo em MDs**, em tópicos básicos e contexto, somando com o estado atual dos repositórios. **Nesta tarefa, o uso de subagentes está autorizado** (autorização limitada a isso).
- **Pastas vazias de `C:\dev`:** não importam agora; **não mexer em nenhuma**.
- **Kaggle:** extra opcional, não necessário.

## Divergências entre esta resposta e documentos anteriores
- O **documento mestre de 2026-06-19** (`Contextualização Mestre`) lista como sócio atual **Adriano Bianchini (dono da Laks)** e diz que o Gabriel saiu da K2CON e é só representante comercial. O Gabriel agora diz que os sócios são ele e Bruno e que a K2CON é cliente ativo. **Vale o de hoje.** Falta saber qual é o vínculo atual com a **Laks/Adriano** (CRM, UAZAPI, tarefas) — ver pergunta aberta.
- O repositório **Áurea** diz que a Sintetica "não aparece" nele: coerente com o contrato ser do Gabriel e não da Sintetica.
- O mesmo documento mestre trata **Veluna como nome operacional anterior** (legado) da Sintetica; hoje Veluna é o **superagente** do monorepo. As duas leituras coexistem: marca antiga → produto atual.
