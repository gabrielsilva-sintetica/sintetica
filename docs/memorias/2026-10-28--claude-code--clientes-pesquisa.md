# Pesquisa e enriquecimento dos 12 clientes (C2g) — memória do agente

- **Data:** 2026-10-28 · **Agente:** claude-code (chat "Painel | Pesquisa e enriquecimento dos clientes", aberto pelo "Painel A2A | Controle") · **Projeto/branch:** painel-a2a, `claude/clientes-pesquisa-26c849`

## 1. Estado em uma tela
- **Em produção (Supabase, conferido por consulta):** pesquisa com fonte (`research_md`) nas 12 empresas; `summary` novo nos 7 prospects; `context_md` em 11 (a IOCUS ficou com o texto que o Vega escreveu às 23h15 UTC); dores, oferta com ticket de referência (estimativa) e próximo passo nos 7 negócios do CRM; 37 atividades novas (`pesquisa-c2g-*` e `tarefa-c2g-*`, 25 tarefas com prazo até 09/11). Registro `INFRA-C2g-001`.
- **No Drive:** seção "Pesquisa (gerada pelo agente, 28/10/2026)" no fim dos 12 Docs "00 Contexto" (entre os marcadores `[inicio da pesquisa do agente 28/10]` e `[fim ...]`).
- **Proposta para o Gabriel (não implementada):** `docs/integracoes/clientes-pesquisa-oportunidades.md` (integrações, campos, rotinas do Vega).
- **NÃO conferido na tela:** o navegador do app abriu no login; falta o Gabriel entrar para as capturas de `/clientes` e `/clientes/crm`.

## 2. Decisões e o porquê
- **Modo `pesquisa` no script só acrescenta** — re-rodar a carga inteira desfaria o que o Gabriel arrastou no CRM e o que o Vega reescreveu (etapa, temperatura, posição, tarefas, contexto da IOCUS).
- **Ticket de referência só no texto da oferta, marcado como estimativa** — `ticket_cents` fica para valor combinado (regra da carga C2: nada de ticket inventado).
- **Nada novo do Gabriel no Drive depois da organização (22h46 UTC)**: o "material de todos" é o que o chat do Drive organizou, mais "CRM SINTETICA" e "Sintetica Fast Attack Comercial" (este traz as notas do caso Colabor).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Achados que mudam a leitura:**
  - a Allhands do Tiago Patrício é uma comunidade de cerca de 100 empresários mineiros (os "100 clientes" são os membros: é canal, não cliente único);
  - o Grupo Colabor é de Nova Lima, dá treinamentos NR, tem o "CTM Móvel" e é associado ao IBRAM;
  - o CNPJ da FAENOL no Doc (64.269.898/0001-80) diverge do cadastro público (12.924.456/0001-27);
  - a Accor migra a rede para o OPERA Cloud;
  - o Dito atende Animale e Farm;
  - a Azzas teve a cisão aprovada pelo Cade em 14/10;
  - a FENSOR foi adotada pela rede Meninos da Vila (Santos);
  - o site da IOCUS ainda diz "inauguração em breve";
  - o concorrente da Via Permuta é o Clube de Permuta (BH), com cerca de 2 mil associados.
- **Sem `psql` na máquina:**
  - usar `MSYS_NO_PATHCONV=1 docker exec crm-api-pg psql "$PAINEL_DATABASE_URL" ...` (o contêiner local tem o cliente);
  - a leitura e a escrita em produção passaram sem bloqueio desta vez.
- **Drive por REST** (variáveis em `~/.sintetica/painel-drive-b6.env.local`), com o cliente `gd.py` do scratchpad:
  - export em `text/html`, acrescentar a seção antes de `</body>` e `PATCH upload?uploadType=media`;
  - **armadilha:** o export troca "í" por `&iacute;`; por isso o marcador da seção é sem acento, senão a nova rodada duplica.
- Não há conector Google Drive carregado nesta sessão: só a API REST.

## 4. Como continuar (próximos passos exatos)
1. Com o Gabriel logado no navegador do app: abrir `/clientes/crm` (cartões com o próximo passo novo; abrir a gaveta da Allhands, Colabor e Piemonte), `/clientes/grupo-colabor` (abas Pesquisa e Atividades) e `/clientes/iocus` (aba Pesquisa); capturas 1440×900 por SendUserFile; marcar T8 no MD C2g.
2. O Gabriel decide o que entra de `clientes-pesquisa-oportunidades.md` (campos `cnpj`, `tools`, `sources`, `ticket_ref_*`; rotinas `crm-noticias`, `crm-follow-up`).
3. Para nova pesquisa: editar `PESQUISA` no script, `python supabase/scripts/clientes_crm_dados.py pesquisa > pesquisa.sql`, aplicar com `psql -v ON_ERROR_STOP=1 -q -o /dev/null -f`, e rodar `drive_pesquisa.py` (troca a seção do Doc).

## 5. Pendências e riscos
- Ainda não conferido na tela (espera o login do Gabriel).
- Fatos "a confirmar" na própria pesquisa: unidade do Mercure, cargo da Luciana, CNPJ da FAENOL e do Colabor, loja da Azzas que usa o Dito.
- O Vega (rotina `crm-semanal`) pode reescrever pesquisa, dores e oferta; é o comportamento esperado.

## 6. Ligações
`[[2026-10-28--claude-code--clientes-crm]]`, `[[2026-10-28--claude-code--drive-clientes]]`, `docs/diario/execucoes/C2g-clientes-pesquisa--MD_EXECUCAO.md`, `docs/integracoes/clientes-pesquisa-oportunidades.md`, `docs/ambiente/MUDANCAS_INFRA.md` (INFRA-C2g-001).
