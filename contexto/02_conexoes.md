# Como os projetos se conectam

## Diagrama (Mermaid)

```mermaid
flowchart LR
  subgraph METODO[Método e agentes]
    SP[Standard Process\nrituais p/ agentes]
    VEL[Veluna\nsuperagente]
    PL[Prompt-Lens]
    FIN[Finder]
    ZB[Zombee\nagente]
  end
  subgraph PLAT[Plataformas]
    VP[Veluna-Plataforma\n/chat /admin]
    ZP[Zombee-Plataforma\nCRM]
    MV[Máquina de Vendas\nPoC]
    SITE[Site Sintetica]
  end
  subgraph CLI[Clientes]
    AUR[Áurea Custódia]
    IOC[IOCUS Park]
    DOIZ[DOIZ Life]
    SJV[São José Viagens]
    VPM[Via Permuta / Track n Field]
    BT[BrainTune]
  end
  SP -. convenções .-> VEL & AUR & MV & VP & ZP
  VEL --> PL & FIN & ZB
  VEL <--> VP
  VP --> SIM[(Sim Studio)]
  ZB --> SIM
  ZB --> WA[Periskope / UAZAPI\nWhatsApp]
  ZB --> ZP
  ZP -. mesma lógica .- MV
  FIN -. leads (sem integração em código) .-> MV
  FIN -. "invocar, não construir" .-> ZB
  PL -- Test-Run_3 --> AUR
  ZB --> DOIZ & IOC & SJV & VPM
  VEL -. casos de copy .-> SJV & BT
  SITE -. divulga .-> ZB & MV
  AF[aprendizado_frontend] -. receitas .-> SITE & AUR
```

## Ligações confirmadas nos documentos
- **Veluna → subagentes:** Prompt-Lens (mídia), Finder (leads), Zombee (agentes conversacionais). Mesmo monorepo, mesma `main`.
- **Veluna ↔ Veluna-Plataforma:** a plataforma fala com o fluxo da Veluna no Sim Studio. A spec citada pela plataforma (`agents/veluna/PLANOS/EXECUTIVO_plataforma_veluna.md`) **não existe** em nenhuma branch — a ligação está documentada só de um lado.
- **Zombee agente → Zombee-Plataforma:** CRM construído por API para receber eventos e conversões do agente (`/api/v1/crm/ingest-event`, `/conversion`); trava "ganho/perdido só com confirmação humana" (HTTP 403). **Ainda não está ligado ao DOIZ-SDR.**
- **Máquina de Vendas ↔ Zombee:** a Máquina de Vendas declara o ator `agente_zombee` e o contrato `ZombeeOutput`; o CRM da Zombee-Plataforma foi **extraído da Máquina de Vendas** (duas vezes, após ser construído no repo errado). Mesma regra visual: roxo = máquina, branco = pessoa.
- **Finder → Zombee / Máquina de Vendas:** Zombee decidiu "invocar o Finder, não construir coleta". A Máquina de Vendas seria o destino natural das listas, mas hoje só tem seed `MOCK` — não há integração em código nem contrato de importação.
- **Prompt-Lens → Áurea:** o `Test-Run_3` (peças UGC e animação, 20/10) é para a Áurea; não vi contrato/escopo comercial além desse arquivo.
- **Clientes ↔ Zombee:** agentes de WhatsApp em produção para Via Permuta (e antes Track n Field); IOCUS e SJV com agentes de WhatsApp citados; DOIZ-SDR em preparação.
- **IOCUS → Áurea:** o painel admin da Áurea foi desenhado a partir do documento de transferência do IOCUS (único projeto da Sintetica citado dentro do repo da Áurea).
- **Standard Process → todos:** convenções de AGENTS.md/CLAUDE.md, `EXECUCAO_*.md`, diário, riscos assumidos. A Áurea é a fonte dos "Exemplos Projeto Real".
- **sintetica_site ↔ aprendizado_frontend:** o site é o "site estudado B"; o aprendizado devolve receitas e kits.

## Ligações que **não** existem (ainda) — oportunidades
- Finder → Máquina de Vendas / Zombee-Plataforma (importar leads com procedência por campo).
- Zombee-Plataforma ↔ DOIZ-SDR (e demais agentes em produção) para centralizar leads/negócios.
- Um **cadastro único de clientes/demandas** da Sintetica (o ZCTX planeja "CRM interno", "Demandas" e "Financeiro" como sistemas federados da Máquina de Vendas; nenhum existe).
- Veluna ↔ clientes: casos (BrainTune, SJV) estão em `agents/veluna/TREINO_V1.0/casos`, mas não ligados a um registro de cliente.

## Identidades repetidas (para o futuro cadastro)
- **Gabriel**: aparece como "o diretor" na Veluna, dono da Sintetica e titular de contas GitHub `gabrielsilva-sintetica` e `gabrielsilva-aureacustodia`. A conta `iocusapp` também está autenticada nesta máquina e já causou `Repository not found` em push.
- **Guilherme**: citado como autor do front-end do site da Sintetica e como responsável pelo app no IOCUS — provavelmente a mesma pessoa; **não confirmado**.
- **Anderson Carvalho**: backend e pagamentos do IOCUS.
- **Sócios da Áurea** (papéis não documentados num lugar só; há menções a Rogério, Sidnei e outros).
